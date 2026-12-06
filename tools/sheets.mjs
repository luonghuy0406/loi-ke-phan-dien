#!/usr/bin/env node
// Render các trang kit để duyệt: renders/kit/<tên>.png (khung 1920×1080).
//   node tools/sheets.mjs [tên1,tên2] [--frame 40]
import fs from 'node:fs';
import path from 'node:path';
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition, getCompositions } from '@remotion/renderer';

const args = process.argv.slice(2);
const only = args.find((a) => !a.startsWith('--'))?.split(',');
const fi = args.indexOf('--frame'); const frame = fi >= 0 ? +args[fi + 1] : 40;
const out = path.resolve('renders/kit'); fs.mkdirSync(out, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });
const ids = (await getCompositions(serveUrl)).map((c) => c.id).filter((id) => id.startsWith('kit-') && (!only || only.includes(id)));
for (const id of ids) {
  const composition = await selectComposition({ serveUrl, id });
  const file = path.join(out, `${id}.png`);
  await renderStill({ serveUrl, composition, frame: Math.min(frame, composition.durationInFrames - 1), output: file, imageFormat: 'png' });
  console.log(`  ${file}`);
}
