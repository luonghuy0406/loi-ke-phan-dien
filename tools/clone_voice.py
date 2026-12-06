#!/usr/bin/env python3
"""Tạo giọng riêng cho kênh từ một bản ghi âm (VieNeu v3 Turbo clone giọng).

    npm run clone-voice -- "<tên giọng>" <file ghi âm>

Ở VieNeu v3, mỗi giọng = âm sắc (speaker_emb) + một đoạn tham chiếu 3–8 s (codes). Thử nghiệm cho thấy
độ lên xuống của giọng đi theo âm sắc của người trong bản ghi, nên muốn giọng biểu cảm hơn thì
**ghi âm một người đọc thật biểu cảm**, không phải đổi tham số. Bản ghi tốt: 5–8 s, một người, phòng yên,
không nhạc nền, đọc liền mạch đúng sắc thái mong muốn (hào hứng, kể chuyện vui...).
Chỉ dùng giọng của chính bạn hoặc người đã đồng ý cho clone.

Ghi vào voices/custom.json; dùng như giọng có sẵn: "@Ủa = <tên giọng>" trong script.txt, hoặc npm run audition -- "<tên>".
"""
import json, os, sys
from pathlib import Path
import numpy as np
from vieneu import Vieneu

ROOT = Path(__file__).resolve().parent.parent
STORE = ROOT / "voices" / "custom.json"

def main() -> None:
    if len(sys.argv) < 3:
        sys.exit('Cách dùng: npm run clone-voice -- "<tên giọng>" <file ghi âm> [mô tả]')
    name, src = sys.argv[1], sys.argv[2]
    desc = sys.argv[3] if len(sys.argv) > 3 else ""
    if not Path(src).exists():
        sys.exit(f"Không thấy {src}")
    tts = Vieneu()
    if name in {vid for _l, vid in tts.list_preset_voices()}:
        sys.exit(f'"{name}" trùng tên giọng có sẵn của VieNeu; chọn tên khác.')
    tts.add_voice(name, src, denoise=True)
    v = tts.get_preset_voice(name)
    store = json.loads(STORE.read_text("utf-8")) if STORE.exists() else {}
    store[name] = {
        "description": desc,
        "source": os.path.relpath(src, ROOT),
        "speaker_emb": [round(float(x), 6) for x in np.asarray(v["speaker_emb"]).reshape(-1)],
        "codes": None if v["codes"] is None else np.asarray(v["codes"]).astype(int).tolist(),
    }
    STORE.parent.mkdir(exist_ok=True)
    STORE.write_text(json.dumps(store, ensure_ascii=False) + "\n", "utf-8")
    sys.stderr.write(f'✓ Đã thêm giọng "{name}" vào voices/custom.json\n')

if __name__ == "__main__":
    main()
