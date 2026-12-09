#!/usr/bin/env node
// Đưa một tập sang pyVideoTrans Studio (../translation/pyvideotrans) để chỉnh tay.
// Mỗi cảnh thành một clip trên main track (chỉ hình). Mỗi câu đọc thành một đoạn lồng tiếng (sửa chữ, đổi giọng, âm lượng, tốc độ).
// Mỗi tiếng (nhạc, tiếng nền lặp, hiệu ứng một lần) thành một đoạn riêng trên track "Hiệu ứng âm thanh" của Studio:
// chỉnh được âm lượng, tốc độ, vị trí, độ dài, lặp, mờ vào/ra, né lời đọc, rồi xuất lại video.
//
//   npm run pvt -- <tập> --cut long|doc|short                  render mọi cảnh + giọng từng câu → gói, rồi nhập vào Studio
//   npm run pvt -- <tập> --cut long --scene thap-huong --out D   chỉ render lại một (vài) cảnh vào D/scenes (Studio gọi lệnh này)
//   … --no-import                                                chỉ tạo gói, không nhập
//
// Gói: <out>/manifest.json, <out>/scenes/NN-<id>.mp4 (chỉ hình, tiếng câm: KHÔNG giọng, KHÔNG nhạc / hiệu ứng, KHÔNG phụ đề cứng),
//      <out>/voice/NNN.wav (48 kHz mono, từng câu cắt từ voice.wav), <out>/sound/<loại>-<tên>.wav (file gốc của từng tiếng).
//      Mặc định out = pvt/<tập>-<cut>/.
// Âm lượng: Studio không chuẩn hoá loudness, nên giọng và mọi tiếng được nâng CÙNG một mức để giọng ≈ -15 LUFS
// (giữ đúng tương quan giọng/nền như bản Remotion, tổng gần -14 LUFS như bản master).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';

const args = process.argv.slice(2);
const ep = args.find((a) => !a.startsWith('--') && !args[args.indexOf(a) - 1]?.startsWith('--'));
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
if (!ep) { console.error('Cách dùng: npm run pvt -- <tập> --cut long|doc|short [--scene id,…] [--out thư-mục] [--no-import]'); process.exit(1); }
const cut = opt('cut', 'long');
if (!['long', 'doc', 'short'].includes(cut)) { console.error('--cut phải là long, doc hoặc short'); process.exit(1); }
const only = (opt('scene', '') || '').split(',').filter(Boolean);
const ROOT = path.resolve('.');
const out = path.resolve(opt('out', `pvt/${ep}-${cut}`));
const FPS = 30;
const TARGET_VOICE_LUFS = -15.5;

const timing = JSON.parse(fs.readFileSync(`src/episodes/${ep}/timing${cut === 'short' ? '-short' : ''}.json`, 'utf8'));
const voiceWav = `public/audio/${ep}/${cut === 'short' ? 'voice-short' : 'voice'}.wav`;
const compId = cut === 'short' ? `${ep}-ngan` : cut === 'doc' ? `${ep}-doc` : ep;
const frame = (t) => Math.round(t * FPS);
const total = frame(timing.duration) + 1;

// cửa sổ khung hình của từng cảnh: cảnh đầu từ 0, mỗi cảnh hết ở đầu cảnh sau, cảnh cuối hết ở cuối tập
const scenes = timing.scenes.map((sc, i, a) => ({
  index: sc.index, id: sc.id, star: !!sc.star, visual: sc.visual || '',
  f0: i === 0 ? 0 : frame(sc.start), f1: i + 1 < a.length ? frame(a[i + 1].start) : total,
}));
const pick = only.length ? scenes.filter((s) => only.includes(s.id)) : scenes;
if (only.length && pick.length !== only.length) { console.error(`Không thấy cảnh: ${only.filter((x) => !scenes.some((s) => s.id === x)).join(', ')}`); process.exit(1); }

// mức nâng chung (dB): đo độ lớn toàn bộ giọng đọc
function lufs(file) {
  const err = spawnSync('ffmpeg', ['-hide_banner', '-i', file, '-af', 'loudnorm=print_format=json', '-f', 'null', '-']).stderr.toString();
  return +JSON.parse(err.slice(err.lastIndexOf('{'), err.lastIndexOf('}') + 1)).input_i;
}
const gainFile = path.join(out, 'gain.json');
fs.mkdirSync(path.join(out, 'scenes'), { recursive: true });
const gain = fs.existsSync(gainFile) ? JSON.parse(fs.readFileSync(gainFile, 'utf8')).db : +(TARGET_VOICE_LUFS - lufs(voiceWav)).toFixed(2);
fs.writeFileSync(gainFile, JSON.stringify({ db: gain }));
const LIFT = `volume=${gain}dB,alimiter=limit=0.89:level=false`;

// 1) hình từng cảnh (Episode ở chế độ studio không phát tiếng nào; giữ một track âm câm cho Studio ghép)
console.log(`Render ${pick.length} cảnh (${compId}, ${cut === 'long' ? '16:9' : '9:16'}) · nâng tiếng ${gain >= 0 ? '+' : ''}${gain} dB`);
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });
const inputProps = { studio: true };
const composition = await selectComposition({ serveUrl, id: compId, inputProps });
for (const s of pick) {
  const name = `${String(s.index).padStart(2, '0')}-${s.id}`;
  const raw = path.join(out, 'scenes', `${name}.raw.mp4`);
  const dst = path.join(out, 'scenes', `${name}.mp4`);
  let last = -1;
  await renderMedia({
    serveUrl, composition, inputProps, codec: 'h264', crf: 16, audioBitrate: '320k', outputLocation: raw, enforceAudioTrack: true,
    frameRange: [s.f0, s.f1 - 1], chromiumOptions: { gl: 'angle' },
    onProgress: ({ progress }) => { const p = Math.floor(progress * 10); if (p !== last) { last = p; process.stdout.write(`\r  ${name}: ${Math.round(progress * 100)}%   `); } },
  });
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', raw, '-c:v', 'copy', '-af', LIFT, '-ar', '48000', '-ac', '2', '-c:a', 'aac', '-b:a', '320k', dst]);
  fs.rmSync(raw);
  s.file = path.relative(out, dst);
  console.log(`\r  ✓ ${name} (${((s.f1 - s.f0) / FPS).toFixed(1)} s)          `);
}
if (only.length) process.exit(0); // Studio tự thay clip

// 2) giọng từng câu, cắt đúng mốc từ voice.wav (đã lồng bằng VieNeu, giữ nguyên chất giọng gốc)
fs.rmSync(path.join(out, 'voice'), { recursive: true, force: true });
fs.mkdirSync(path.join(out, 'voice'), { recursive: true });
const cast = {}; // người nói → giọng VieNeu + tốc độ (đọc từ dòng "@kể = Đức Trí, tốc độ 0.95" của script.md)
for (const m of fs.readFileSync(`src/episodes/${ep}/script.md`, 'utf8').matchAll(/^@(\S+)\s*=\s*([^,\n]+?)\s*(?:,\s*tốc độ\s*([\d.]+))?\s*$/gm)) {
  if (timing.voices?.[m[1]]) cast[m[1]] = { voice: m[2].trim(), speed: m[3] ? +m[3] : 1 };
}
for (const [k, v] of Object.entries(timing.voices || {})) cast[k] ??= { voice: v, speed: 1 };
const lines = [];
if (cut === 'short' && timing.hook) { // câu mở (hook) đọc ở đầu bản ngắn, trước cảnh đầu: tìm chỗ có tiếng
  const det = spawnSync('ffmpeg', ['-hide_banner', '-t', String(timing.hookEnd ?? 3), '-i', voiceWav, '-af', 'silencedetect=n=-40dB:d=0.15', '-f', 'null', '-']).stderr.toString();
  const ends = [...det.matchAll(/silence_end: ([\d.]+)/g)].map((m) => +m[1]);
  const starts = [...det.matchAll(/silence_start: ([\d.]+)/g)].map((m) => +m[1]);
  const first = [...det.matchAll(/silence_start: ([\d.]+)/g)].map((m) => +m[1])[0];
  const a = first !== undefined && first < 0.05 ? (ends[0] ?? 0) : 0; // có lặng ở đầu → tiếng bắt đầu khi hết lặng
  const b = starts.find((x) => x > a + 0.3) ?? (timing.hookEnd ?? 3);
  lines.push({ speaker: 'kể', text: timing.hook, start: Math.max(0, a - 0.03), end: Math.min(b + 0.08, timing.hookEnd ?? 3) });
}
for (const sc of timing.scenes) for (const b of sc.beats || []) lines.push({ speaker: b.speaker, text: b.text, start: b.start - 0.03, end: b.end + 0.1 });
lines.forEach((l, i) => {
  l.start = +Math.max(0, l.start).toFixed(3); l.end = +Math.min(timing.duration, l.end).toFixed(3);
  l.file = `voice/${String(i).padStart(3, '0')}.wav`;
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-ss', String(l.start), '-to', String(l.end), '-i', voiceWav,
    '-af', `afade=t=in:d=0.02,areverse,afade=t=in:d=0.04,areverse,${LIFT}`, '-ar', '48000', '-ac', '1', '-c:a', 'pcm_s16le', path.join(out, l.file)]);
});

// 3) từng tiếng: file gốc chép vào gói, thời điểm / độ dài theo giây, âm lượng đã nhân mức nâng chung
const dur = (f) => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString().trim();
const lin = 10 ** (gain / 20);
fs.rmSync(path.join(out, 'sound'), { recursive: true, force: true });
fs.mkdirSync(path.join(out, 'sound'), { recursive: true });
const natural = {};
const sounds = (composition.props.sounds || []).map((e) => {
  const file = `sound/${e.file.replace(/\.wav$/, '').replace('/', '-')}.wav`;
  if (!(file in natural)) { fs.copyFileSync(path.join('public', e.file), path.join(out, file)); natural[file] = dur(path.join(out, file)); }
  const len = e.len !== undefined && e.len !== null ? e.len / FPS : Infinity;
  const d = e.loop ? len : Math.min(len, natural[file]);
  return {
    kind: e.kind, name: e.name, file, src_dur: +natural[file].toFixed(3), start: +(e.from / FPS).toFixed(3),
    dur: +Math.min(d, timing.duration - e.from / FPS).toFixed(3), loop: e.loop, volume: +(e.level * lin).toFixed(4),
    duck: e.duck, fade_in: e.fadeIn, fade_out: e.fadeOut, scene: e.scene || null,
    // tiếng lặp nối tiếp: đọc file từ đúng vị trí (liền pha với đoạn trước)
    src_in: +(e.offset || 0).toFixed(3),
  };
}).filter((x) => x.dur > 0.05);

// tên người nói trong Studio, theo mùa
const NAMES = {
  'ly-thong': { kể: 'Lý Thông (người kể)', mẹ: 'Mẹ Lý Thông' },
  'thuy-tinh': { kể: 'Thủy Tinh (người kể)', vua: 'Vua Hùng', mị: 'Mị Nương' },
};
const names = Object.entries(NAMES).find(([k]) => ep.startsWith(k))?.[1] || {};

const manifest = {
  kind: 'loi-ke-phan-dien', version: 1, project: ROOT, episode: ep, cut, composition: compId,
  title: `${timing.title || ep} · ${{ long: 'YouTube 16:9', doc: 'TikTok dài 9:16', short: 'Ngắn 9:16' }[cut]}`,
  width: composition.width, height: composition.height, fps: FPS, duration: total / FPS, gain_db: gain,
  cast, names, scenes: scenes.map(({ f0, f1, ...s }) => ({ ...s, start: f0 / FPS, end: f1 / FPS })), lines, sounds,
};
fs.writeFileSync(path.join(out, 'manifest.json'), JSON.stringify(manifest, null, 1));
console.log(`→ ${out}/manifest.json · ${scenes.length} cảnh · ${lines.length} câu · ${sounds.length} tiếng`);

// 4) nhập vào Studio
if (args.includes('--no-import')) process.exit(0);
const PVT = path.resolve(process.env.PYVIDEOTRANS_DIR || '../translation/pyvideotrans');
const r = spawnSync(path.join(PVT, '.venv/bin/python'), ['-m', 'studio.remotion_bridge', 'import', path.join(out, 'manifest.json')], { cwd: PVT, stdio: 'inherit' });
process.exit(r.status ?? 1);
