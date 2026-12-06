#!/usr/bin/env python3
"""VieNeu-TTS backend for tools/voice.mjs and tools/audition.mjs.

stdin:  {"out_dir": "...", "segments": [{"voice": "Hải Đăng", "text": "...", "temperature": 0.7}, ...]}
stdout: {"files": ["<out_dir>/0.wav", ...]}

Install once: python3 -m venv ~/.venvs/vieneu && ~/.venvs/vieneu/bin/pip install vieneu
"""
import json
import os
import sys
from pathlib import Path

try:
    from vieneu import Vieneu
except ImportError:
    sys.stderr.write("Missing vieneu. Install: python3 -m venv ~/.venvs/vieneu && ~/.venvs/vieneu/bin/pip install vieneu\n")
    sys.exit(3)


def main() -> None:
    job = json.load(sys.stdin)
    out_dir = job["out_dir"]
    os.makedirs(out_dir, exist_ok=True)
    tts = Vieneu()
    known = {vid for _label, vid in tts.list_preset_voices()}
    # giọng riêng của kênh (npm run clone-voice) nằm ở voices/custom.json
    custom = {}
    store = Path(__file__).resolve().parent.parent / "voices" / "custom.json"
    if store.exists():
        import numpy as np
        for name, v in json.loads(store.read_text("utf-8")).items():
            custom[name] = {"speaker_emb": np.asarray(v["speaker_emb"], dtype=np.float32),
                            "codes": None if v.get("codes") is None else np.asarray(v["codes"], dtype=np.int64)}
        known |= set(custom)
    files = []
    for i, seg in enumerate(job["segments"]):
        voice = seg["voice"]
        if voice not in known:
            sys.stderr.write(f"Unknown voice '{voice}'. Available: {', '.join(sorted(known))}\n")
            sys.exit(4)
        audio = tts.infer(seg["text"], voice=custom.get(voice, voice), temperature=float(seg.get("temperature", 0.7)))
        path = os.path.join(out_dir, f"{i}.wav")
        tts.save(audio, path)
        files.append(path)
        sys.stderr.write(f"  [{i + 1}/{len(job['segments'])}] {voice}: {seg['text'][:50]}\n")
    print(json.dumps({"files": files}))


if __name__ == "__main__":
    main()
