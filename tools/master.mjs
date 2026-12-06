#!/usr/bin/env node
// Bước cuối: nâng âm lượng chuẩn TikTok (-14 LUFS, đỉnh ≤ -1 dBTP), giữ nguyên hình.
//   npm run master -- renders/<tập>.mp4        → renders/<tập>.final.mp4
import { execFileSync, spawnSync } from 'node:child_process';
const src = process.argv[2];
if (!src) { console.error('Cách dùng: npm run master -- renders/<tập>.mp4'); process.exit(1); }
const out = src.replace(/\.mp4$/, '.final.mp4');
// lượt 1: đo; lượt 2: chuẩn hoá tuyến tính theo số đo
let m;
try {
  const err = spawnSync('ffmpeg', ['-hide_banner', '-i', src, '-af', 'loudnorm=I=-14:TP=-1:LRA=11:print_format=json', '-f', 'null', '-']).stderr.toString();
  m = JSON.parse(err.slice(err.lastIndexOf('{'), err.lastIndexOf('}') + 1));
} catch (e) { console.error('Không đo được độ lớn', e); process.exit(1); }
const f = `loudnorm=I=-14:TP=-1:LRA=11:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`;
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', src, '-c:v', 'copy', '-af', f, '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', out]);
console.log(`Độ lớn gốc ${m.input_i} LUFS → -14 LUFS`);
console.log(`→ ${out}`);
