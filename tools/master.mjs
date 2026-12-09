#!/usr/bin/env node
// Bước cuối: nâng âm lượng chuẩn TikTok (-14 LUFS, đỉnh ≤ -1.5 dBFS), giữ nguyên hình.
//   npm run master -- renders/<tập>.mp4        → renders/<tập>.final.mp4
// KHÔNG dùng loudnorm: bản dựng thường nhỏ (~-26 LUFS) mà có đỉnh, loudnorm không nâng tuyến tính được nên tự chuyển
// sang chế độ dynamic → âm lượng co giãn liên tục (nghe phập phồng, khựng) và vỡ tiếng ở đỉnh.
// Thay bằng: nén rất nhẹ (làm đều giọng) → nâng một mức cố định cho đúng -14 LUFS → chặn đỉnh (chỉ chạm vào vài đỉnh hiếm).
import { execFileSync, spawnSync } from 'node:child_process';
const src = process.argv[2];
if (!src) { console.error('Cách dùng: npm run master -- renders/<tập>.mp4'); process.exit(1); }
const out = src.replace(/\.mp4$/, '.final.mp4');
const TARGET = -14;
const COMP = 'acompressor=threshold=-26dB:ratio=1.8:attack=20:release=250:knee=6:makeup=1';
const LIMIT = 'alimiter=limit=0.84:attack=4:release=60:level=disabled';

const measure = (file, af) => {
  const err = spawnSync('ffmpeg', ['-hide_banner', '-i', file, '-af', `${af ? `${af},` : ''}ebur128=peak=sample`, '-f', 'null', '-']).stderr.toString();
  const tail = err.slice(err.lastIndexOf('Summary:'));
  const I = Number(tail.match(/I:\s+(-?[\d.]+) LUFS/)?.[1]);
  const P = Number(tail.match(/Peak:\s+(-?[\d.]+) dBFS/)?.[1]);
  if (!Number.isFinite(I)) { console.error('Không đo được độ lớn'); process.exit(1); }
  return { I, P };
};

const a = measure(src, COMP);
let gain = TARGET - a.I;
// lượt 2: đo sau khi chặn đỉnh (chặn làm hụt một chút) rồi bù phần hụt
const b = measure(src, `${COMP},volume=${gain.toFixed(2)}dB,${LIMIT}`);
gain += TARGET - b.I;
const af = `${COMP},volume=${gain.toFixed(2)}dB,${LIMIT}`;
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', src, '-c:v', 'copy', '-af', af, '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', out]);
const c = measure(out);
console.log(`Nâng ${gain.toFixed(1)} dB (sau nén nhẹ) → ${c.I.toFixed(1)} LUFS, đỉnh ${c.P.toFixed(1)} dBFS`);
console.log(`→ ${out}`);
