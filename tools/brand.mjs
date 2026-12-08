#!/usr/bin/env node
// Render avatar kênh: brand/<id>.png (1024×1024) và bản xem thử cắt tròn brand/<id>-tron.png.
//   node tools/brand.mjs [avatar-a,avatar-b]
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition, getCompositions } from '@remotion/renderer';

const only = process.argv.slice(2).find((a) => !a.startsWith('--'))?.split(',');
const out = path.resolve('brand'); fs.mkdirSync(out, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });
const ids = (await getCompositions(serveUrl)).map((c) => c.id).filter((id) => id.startsWith('avatar-') && (!only || only.includes(id)));
for (const id of ids) {
  const composition = await selectComposition({ serveUrl, id });
  const file = path.join(out, `${id}.png`);
  await renderStill({ serveUrl, composition, frame: 40, output: file, imageFormat: 'png' });
  // xem thử cắt tròn như YouTube/TikTok hiển thị (khử răng cưa viền ngoài)
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', file, '-vf', "format=rgba,geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='clip((W/2-1-hypot(X-W/2,Y-H/2))*255,0,255)'", path.join(out, `${id}-tron.png`)]);
  console.log(`  ${file}`);
}
