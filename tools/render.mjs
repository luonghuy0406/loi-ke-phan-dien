#!/usr/bin/env node
// Render một tập: bản dài 16:9 và bản ngắn 9:16, rồi chuẩn âm lượng -14 LUFS.
//   npm run render -- <tập> [--cut long|short|doc|both|all|long,doc]   → renders/<tập>/<tập>.final.mp4, <tập>-ngan.final.mp4, <tập>-doc.final.mp4 (bản dài khung dọc)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';

const args = process.argv.slice(2);
const ep = args.find((a) => !a.startsWith('--'));
if (!ep) { console.error('Cách dùng: npm run render -- ly-thong-1 [--cut long|short|both]'); process.exit(1); }
const i = args.indexOf('--cut'); const which = i >= 0 ? args[i + 1] : 'both';
const cuts = which === 'both' ? ['long', 'short'] : which === 'all' ? ['long', 'short', 'doc'] : which.split(',');
const dir = path.resolve('renders', ep); fs.mkdirSync(dir, { recursive: true });

const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });
for (const cut of cuts) {
  const id = cut === 'short' ? `${ep}-ngan` : cut === 'doc' ? `${ep}-doc` : ep;
  const composition = await selectComposition({ serveUrl, id });
  const out = path.join(dir, `${id}.mp4`);
  let last = -1; const t0 = Date.now();
  await renderMedia({
    serveUrl, composition, codec: 'h264', outputLocation: out, crf: 18, audioBitrate: '192k', chromiumOptions: { gl: 'angle' },
    onProgress: ({ progress }) => { const p = Math.floor(progress * 20); if (p !== last) { last = p; process.stdout.write(`\r  ${id}: ${Math.round(progress * 100)}%   `); } },
  });
  console.log(`\n  ${id}: ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  execFileSync('node', ['tools/master.mjs', out], { stdio: 'inherit' });
}
