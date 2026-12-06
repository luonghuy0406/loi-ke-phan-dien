// Ảnh soát nhanh: mỗi cảnh một ảnh (giữa cảnh, hoặc các mốc tuỳ chọn), cả bản dài và bản ngắn, ghép thành tờ tiếp xúc.
//   node tools/stills.mjs <tập> [--cut long|short|both] [--at 0.5] [--only id1,id2] [--out thư-mục]
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';

const args = process.argv.slice(2);
const ep = args.find((a) => !a.startsWith('--'));
if (!ep) { console.error('Cần tên tập: node tools/stills.mjs ly-thong-1'); process.exit(1); }
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const cuts = opt('cut', 'both') === 'both' ? ['long', 'short'] : opt('cut').split(',');
const ats = opt('at', '0.5').split(',').map(Number);
const only = opt('only', '')?.split(',').filter(Boolean);
const out = path.resolve(opt('out', `renders/${ep}/stills`));
fs.mkdirSync(out, { recursive: true });

const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });
for (const cut of cuts) {
  const timing = JSON.parse(fs.readFileSync(`src/episodes/${ep}/timing${cut === 'short' ? '-short' : ''}.json`, 'utf8'));
  const id = cut === 'short' ? `${ep}-ngan` : cut === 'doc' ? `${ep}-doc` : ep;
  const composition = await selectComposition({ serveUrl, id });
  const files = [];
  for (const sc of timing.scenes) {
    if (only?.length && !only.includes(sc.id)) continue;
    for (const a of ats) {
      const frame = Math.round((sc.start + (sc.end - sc.start) * a) * 30);
      const file = path.join(out, `${cut}-${String(sc.index).padStart(2, '0')}-${sc.id}-${Math.round(a * 100)}.jpg`);
      await renderStill({ serveUrl, composition, frame, output: file, imageFormat: 'jpeg', jpegQuality: 80, scale: cut === 'long' ? 0.4 : 0.3 });
      files.push(file);
      process.stdout.write(`  ${path.basename(file)}\n`);
    }
  }
  // tờ tiếp xúc
  if (files.length > 1) {
    const cols = cut === 'long' ? 4 : 6;
    const sheet = path.join(out, `_${cut}.jpg`);
    try {
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...files.flatMap((f) => ['-i', f]), '-filter_complex',
        `${files.map((_, i) => `[${i}:v]`).join('')}xstack=inputs=${files.length}:layout=${files.map((_, i) => `${(i % cols) ? Array.from({ length: i % cols }, () => 'w0').join('+') : '0'}_${Math.floor(i / cols) ? Array.from({ length: Math.floor(i / cols) }, () => 'h0').join('+') : '0'}`).join('|')}:fill=black`,
        '-frames:v', '1', sheet]);
      console.log(`→ ${sheet}`);
    } catch (e) { console.warn('Không ghép được tờ tiếp xúc:', e.message); }
  }
}
