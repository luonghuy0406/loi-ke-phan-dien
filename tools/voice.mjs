#!/usr/bin/env node
// Lồng tiếng một tập bằng VieNeu, ra HAI bản từ cùng kịch bản, kèm mốc thời gian từng cảnh, từng câu, từng chữ.
//   npm run voice -- <tập>            (ví dụ: npm run voice -- ly-thong-1)
//
// Vào:  src/episodes/<tập>/script.md   (định dạng: tools/script.mjs)
// Ra:   public/audio/<tập>/voice.wav        + src/episodes/<tập>/timing.json        bản dài 16:9 (mọi cảnh, `lời`)
//       public/audio/<tập>/voice-short.wav  + src/episodes/<tập>/timing-short.json  bản ngắn 9:16 (cảnh ★, `ngắn`)
//
// Bố cục thời gian
//   bản dài:  mỗi cảnh dài ít nhất bằng mốc giờ trong kịch bản (0:20–0:45 → 25 s). Lời bắt đầu sau `chờ` (mặc định 0,6 s);
//             nếu lời dài hơn ô thời gian thì cảnh tự dài ra (và mọi cảnh sau lùi theo). Cảnh không lời giữ đúng ô thời gian.
//   bản ngắn: @mở hiện 3 s, rồi các cảnh ★ nối sát nhau (đệm 0,25 s đầu, 0,5 s cuối); cảnh ★ không lời dài tối đa 2,5 s.
// Mỗi câu là một nhịp lồng tiếng riêng (cache .cache/voice theo giọng + câu: sửa một câu chỉ tổng hợp lại câu đó,
// bản ngắn dùng lại câu đã có của bản dài).
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, writeFileSync, copyFileSync, mkdtempSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir, homedir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { normalizeVi } from './vi-normalize.ts';
import { MOOD, NONVERBAL, NONVERBAL_SPLIT, parseLine } from './script-tags.mjs';
import { parseScript, sceneLines, sentences } from './script.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PY = process.env.VIENEU_PYTHON || join(homedir(), '.venvs/vieneu/bin/python');
// người kể (Lý Thông): Đức Trí, giọng nam Nam bộ đọc truyện, chậm và trầm. Hỏi người dùng chọn giọng trước khi chạy (đổi bằng "@kể = …, tốc độ …" trong script.md)
const CAST = { 'kể': process.env.LKPD_VOICE || 'Đức Trí' };
const SPEED = { 'kể': 1.0 };
const TEMP = 0.7;
const BEAT_LUFS = -20;
// lead = lặng đầu cảnh; hold = giữ hình sau lời: ít nhất holdMin, nhiều nhất holdMax (trong ô thời gian của kịch bản)
const LONG = { lead: 0.45, holdMin: 0.8, holdMax: 2.0, pause: 0.45 }; // nhịp vừa: nhanh hơn bản đầu (0.7/1.0/3.0/0.55, tempo 0.95) một chút, chừa thời gian cho chuyển cảnh (người dùng 2026-12-06)
let FULL_SLOT = false; // @nhịp = ô → mọi cảnh dài đúng ô thời gian của kịch bản
const SHORT = { hook: 3.0, lead: 0.2, tail: 0.4, pause: 0.3, silentMax: 2.0 };

const ep = process.argv[2];
if (!ep) { console.error('Cách dùng: npm run voice -- <tập>'); process.exit(1); }
const epDir = join(ROOT, 'src/episodes', ep);
const scriptPath = join(epDir, 'script.md');
if (!existsSync(scriptPath)) { console.error(`Không thấy ${scriptPath}`); process.exit(1); }
const { meta, scenes } = parseScript(scriptPath);
if (!scenes.length) { console.error('Kịch bản không có cảnh nào (## 0:00–0:20 …)'); process.exit(1); }
Object.assign(CAST, meta.cast); Object.assign(SPEED, meta.speed);
if (meta.pause) LONG.pause = meta.pause;
if (meta.pace === 'ô') FULL_SLOT = true;

// ---- tách câu → nhịp ----
const speakers = Object.keys(CAST);
const mkBeats = (scene, cut) => {
  const out = [];
  for (const line of sceneLines(scene, cut)) {
    const head = parseLine(line, speakers); // thẻ đầu dòng áp cho mọi câu của dòng
    for (const p of head.problems) {
      const msg = `cảnh ${scene.index} (${scene.id}, dòng ${scene.line}): ${p.msg}`;
      if (p.fatal) { console.error(`✗ ${msg}`); process.exit(1); } else console.warn(`⚠ ${msg}`);
    }
    for (const sent of sentences(head.text)) {
      const text = sent;
      const shown = text.replace(NONVERBAL, ' ').replace(/\s+/g, ' ').replace(/\s+([,.!?…])/g, '$1').trim();
      if (!shown) continue;
      const spoken = text.split(NONVERBAL_SPLIT).map((x, i) => (i % 2 ? x : normalizeVi(x))).join(' ').replace(/\s+/g, ' ').trim();
      const sp = head.speaker; const mood = head.mood;
      if (!CAST[sp]) { console.error(`Chưa gán giọng cho "${sp}": thêm "@${sp} = <giọng>" ở đầu script.md`); process.exit(1); }
      const m = MOOD[mood] || { t: 0, tempo: 1, gain: 0 };
      out.push({ speaker: sp, mood, take: head.take, text: shown, raw: text, spoken, cues: (text.match(NONVERBAL) || []).length,
        voice: CAST[sp], temperature: +Math.min(1.1, Math.max(0.4, TEMP + m.t)).toFixed(2), tempo: +(m.tempo * (SPEED[sp] ?? 1)).toFixed(3), gain: m.gain });
    }
  }
  return out;
};
const plan = { long: scenes.map((s) => mkBeats(s, 'long')), short: scenes.map((s) => (s.star ? mkBeats(s, 'short') : [])) };

// ---- tổng hợp (có cache) ----
const cacheDir = join(ROOT, '.cache/voice');
mkdirSync(cacheDir, { recursive: true });
const rawKey = (b) => createHash('sha1').update(`${b.voice}|${b.temperature}|${b.take}|${b.spoken}`).digest('hex').slice(0, 16);
const key = (b) => `${rawKey(b)}-${b.tempo}`;
const all = [...plan.long.flat(), ...plan.short.flat()];
all.forEach((b) => { b.wav = join(cacheDir, `${key(b)}.wav`); b.rawWav = join(cacheDir, `raw-${rawKey(b)}.wav`); });
const todo = [...new Map(all.filter((b) => !existsSync(b.wav)).map((b) => [b.wav, b])).values()];
console.log(`Giọng: ${Object.entries(CAST).map(([k, v]) => `${k} = ${v}${SPEED[k] ? ` ×${SPEED[k]}` : ''}`).join(', ')} · ${scenes.length} cảnh · ${all.length} câu · cần tổng hợp ${todo.length}`);

const probe = (f) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString().trim());
const syllCount = (spoken) => Math.max(1, spoken.replace(NONVERBAL, ' ').replace(/[^\p{L}\p{N}\s]/gu, ' ').trim().split(/\s+/).filter(Boolean).length);
const rateOk = (b, d) => { const r = (d - b.cues * 0.4) / syllCount(b.spoken); return r > 0.11 && r < 0.42; };

function synth(list, attempt) {
  const tmp = mkdtempSync(join(tmpdir(), 'lkpd-voice-'));
  const BATCH = 12; // báo tiến độ theo lô (cả tập ~80 câu)
  const need = [...new Map(list.filter((b) => attempt > 0 || !existsSync(b.rawWav)).map((b) => [b.rawWav, b])).values()];
  for (let k = 0; k < need.length; k += BATCH) {
    const part = need.slice(k, k + BATCH);
    const res = JSON.parse(execFileSync(PY, [join(ROOT, 'tools/vieneu_synth.py')], {
      input: JSON.stringify({ out_dir: join(tmp, String(k)), segments: part.map((b) => ({ voice: b.voice, text: b.spoken, temperature: b.temperature })) }),
      stdio: ['pipe', 'pipe', 'inherit'], maxBuffer: 1 << 24,
    }));
    res.files.forEach((f, i) => copyFileSync(f, part[i].rawWav));
    console.log(`  … ${Math.min(need.length, k + BATCH)}/${need.length}`);
  }
  const bad = [];
  for (const b of list) {
    const af = [
      'silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.04',
      'areverse', 'silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.04', 'areverse',
      'silenceremove=stop_periods=-1:stop_duration=0.6:stop_threshold=-45dB:stop_silence=0.6',
      'highpass=f=60',
      ...(b.tempo !== 1 ? [`atempo=${b.tempo}`] : []),
    ].join(',');
    const out = attempt < 2 ? join(tmp, `${key(b)}.p.wav`) : b.wav;
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', b.rawWav, '-af', af, '-ar', '24000', '-ac', '1', out]);
    const d = probe(out);
    if (attempt < 2 && !rateOk(b, d * b.tempo)) { bad.push(b); console.log(`  ↻ câu nghe bất thường (${d.toFixed(1)}s / ${syllCount(b.spoken)} âm tiết), đọc lại: ${b.text.slice(0, 50)}`); }
    else copyFileSync(out, b.wav);
  }
  if (bad.length) synth(bad, attempt + 1);
  rmSync(tmp, { recursive: true, force: true });
}
if (todo.length) synth(todo, 0);

// ---- mốc từng chữ trong một câu (chia theo âm tiết + ngắt ở dấu câu) ----
const syllables = (word) => { const s = normalizeVi(word).replace(/[^\p{L}\p{N}\s]/gu, ' ').trim(); return Math.max(1, s ? s.split(/\s+/).length : 1); };
function wordTimes(raw, start, end) {
  const tokens = raw.replace(NONVERBAL, ' \u0001 ').split(/\s+/).filter(Boolean);
  const parts = tokens.map((w) => (w === '\u0001' ? { cue: true, s: 0, gap: 2 }
    : /^[\p{P}]+$/u.test(w) ? { cue: true, s: 0, gap: 0.7 }
    : { w, s: syllables(w), gap: /[.!?…]["'”’]*$/.test(w) ? 1.4 : /[,;:]["'”’]*$/.test(w) ? 0.7 : 0 }));
  const lastWord = parts.findLastIndex((p) => !p.cue);
  parts.forEach((p, i) => { if (i > lastWord && p.gap !== 2) p.gap = 0; });
  if (lastWord >= 0) parts[lastWord].gap = 0;
  const unit = (end - start) / parts.reduce((a, p) => a + p.s + p.gap, 0);
  let t = start; const out = [];
  for (const p of parts) { if (!p.cue) out.push({ w: p.w, start: +t.toFixed(3), end: +(t + p.s * unit).toFixed(3) }); t += (p.s + p.gap) * unit; }
  return out;
}
const loud = new Map();
const loudness = (f) => {
  if (!loud.has(f)) {
    // câu rất ngắn (< 0,4 s) làm loudnorm trả NaN: đệm lặng cho đủ dài (lặng bị gating bỏ qua, không đổi kết quả)
    const err = spawnSync('ffmpeg', ['-hide_banner', '-i', f, '-af', 'apad=whole_dur=1.5,loudnorm=print_format=json', '-f', 'null', '-']).stderr.toString();
    const v = Number(JSON.parse(err.slice(err.lastIndexOf('{'), err.lastIndexOf('}') + 1)).input_i);
    loud.set(f, Number.isFinite(v) ? v : BEAT_LUFS);
  }
  return loud.get(f);
};
const pauseAfter = (b, base) => (/[?]["'”’]*$/.test(b.text) ? base + 0.1 : /(…|\.\.\.)["'”’]*$/.test(b.text) ? base + 0.3 : base);

// ---- xếp thời gian + ghép âm ----
function layout(cut) {
  const C = cut === 'long' ? LONG : SHORT;
  let t = cut === 'short' ? SHORT.hook : 0;
  const placed = []; const outScenes = [];
  scenes.forEach((sc, i) => {
    if (cut === 'short' && !sc.star) return;
    const beats = plan[cut][i];
    const start = t;
    const lead = sc.lead ?? C.lead;
    let v = start + lead; const outBeats = [];
    beats.forEach((b, k) => {
      const d = probe(b.wav);
      outBeats.push({ speaker: b.speaker, text: b.text, start: +v.toFixed(3), end: +(v + d).toFixed(3), words: wordTimes(b.raw, v, v + d), ...(b.mood ? { mood: b.mood } : {}) });
      placed.push({ wav: b.wav, at: v, gain: Math.max(-12, Math.min(12, BEAT_LUFS + b.gain - loudness(b.wav))) });
      v += d + (k < beats.length - 1 ? pauseAfter(b, C.pause) : 0);
    });
    let end;
    if (cut === 'long') {
      if (!beats.length || FULL_SLOT) end = Math.max(start + sc.slot, v + LONG.holdMin);
      else if (sc.hold != null) end = v + sc.hold;
      else end = Math.max(v + LONG.holdMin, Math.min(start + sc.slot, v + LONG.holdMax));
    }
    else end = beats.length ? v + C.tail : start + Math.min(sc.slot, SHORT.silentMax);
    outScenes.push({ index: sc.index, id: sc.id, star: sc.star, start: +start.toFixed(3), end: +end.toFixed(3), sound: sc.sound, visual: sc.visual, beats: outBeats });
    t = end;
  });
  return { scenes: outScenes, duration: +t.toFixed(3), placed };
}

const audDir = join(ROOT, 'public/audio', ep);
mkdirSync(audDir, { recursive: true });
function mix(placed, duration, out) {
  // ghép tuần tự: lặng → câu → lặng … (các câu không chồng nhau); mỗi câu mờ vào 8 ms / ra 12 ms cho khỏi tiếng "tách" ở đầu câu
  const inputs = []; const filt = []; const pre = []; let t = 0; let n = 0;
  const silence = (d) => { inputs.push('-f', 'lavfi', '-t', String(Math.max(0.001, d)), '-i', 'anullsrc=r=24000:cl=mono'); filt.push(`[${n}:a]`); n++; };
  for (const p of placed) {
    silence(p.at - t);
    inputs.push('-i', p.wav); filt.push(`[v${n}]`); pre.push(`[${n}:a]volume=${p.gain.toFixed(2)}dB,afade=t=in:d=0.008,areverse,afade=t=in:d=0.012,areverse[v${n}]`); n++;
    t = p.at + probe(p.wav);
  }
  silence(duration - t);
  const graph = `${pre.map((x) => `${x};`).join('')}${filt.join('')}concat=n=${n}:v=0:a=1,acompressor=threshold=-24dB:ratio=2:attack=8:release=150:makeup=1,alimiter=limit=0.89:level=false[a]`;
  // danh sách input dài: ghi đồ thị ra file cho khỏi vượt giới hạn dòng lệnh
  const gf = join(cacheDir, `${ep}-graph.txt`); writeFileSync(gf, graph);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...inputs, '-filter_complex_script', gf, '-map', '[a]', out]);
}

for (const cut of ['long', 'short']) {
  const L = layout(cut);
  if (cut === 'short' && !L.scenes.length) { console.log('(không có cảnh ★ → bỏ qua bản ngắn)'); continue; }
  const suffix = cut === 'long' ? '' : '-short';
  const wav = join(cacheDir, `${ep}${suffix}-full.wav`);
  mix(L.placed, L.duration, wav);
  copyFileSync(wav, join(audDir, `voice${suffix}.wav`));
  const timing = { title: meta.title, cut, voices: CAST, duration: L.duration, ...(cut === 'short' ? { hook: meta.hook, hookEnd: SHORT.hook } : {}), next: meta.next, scenes: L.scenes };
  writeFileSync(join(epDir, `timing${suffix}.json`), `${JSON.stringify(timing, null, 1)}\n`);
  const mm = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
  console.log(`\n→ ${cut === 'long' ? 'BẢN DÀI 16:9' : 'BẢN NGẮN 9:16'}: ${mm(L.duration)} (${L.duration.toFixed(1)} s) · public/audio/${ep}/voice${suffix}.wav · timing${suffix}.json`);
  L.scenes.forEach((s) => {
    const sc = scenes[s.index]; const dur = s.end - s.start;
    const vo = s.beats.length ? s.beats[s.beats.length - 1].end - s.beats[0].start : 0;
    const over = cut === 'long' && dur > sc.slot + 0.05 ? `  ⚠ dài hơn ô ${sc.slot}s` : '';
    console.log(`  ${String(s.index).padStart(2)} ${s.star ? '★' : ' '} ${mm(s.start).padStart(5)} ${dur.toFixed(1).padStart(5)}s (lời ${vo.toFixed(1)}s) ${s.id}${over}`);
  });
}
