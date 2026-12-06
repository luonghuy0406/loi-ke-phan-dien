#!/usr/bin/env node
// Gom mọi thứ để đăng một tập vào exports/<tập>/:
//   youtube/   <tập>.mp4 (16:9), bia.jpg 1280×720, phu-de.srt, mo-ta.txt (mô tả + chương + hashtag), tieu-de.txt
//   ngan/      <tập>-ngan.mp4 (9:16), bia-doc.jpg, phu-de.srt, tiktok.txt, reels.txt, shorts.txt
//   tiktok-dai/ <tập>-doc.mp4 (9:16 bản dài đầy đủ), bia-doc.jpg, phu-de.srt, tiktok.txt
//   npm run export -- <tập> [--cut long|short|doc|long,doc]  (mặc định: tất cả)
//   npm run export -- <tập>        (chạy sau npm run render)
import fs from 'node:fs';
import path from 'node:path';
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import { parseScript } from './script.mjs';

const ep = process.argv[2];
if (!ep) { console.error('Cách dùng: npm run export -- ly-thong-1 [--cut short|long]'); process.exit(1); }
const ci = process.argv.indexOf('--cut'); const only = ci >= 0 ? process.argv[ci + 1] : 'both';
const doLong = only === 'both' || only.includes('long'); const doShort = only === 'both' || only.includes('short'); const doDoc = only === 'both' || only.includes('doc');
const src = `src/episodes/${ep}`;
const cap = JSON.parse(fs.readFileSync(`${src}/caption.json`, 'utf8'));
const script = parseScript(`${src}/script.md`);
const out = path.resolve('exports', ep);
const yt = path.join(out, 'youtube'); const sh = path.join(out, 'ngan'); const dc = path.join(out, 'tiktok-dai');
for (const d of [yt, sh, dc]) fs.mkdirSync(d, { recursive: true });

const ts = (s, ms = true) => {
  const h = Math.floor(s / 3600); const m = Math.floor((s % 3600) / 60); const x = s % 60;
  return ms ? `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${x.toFixed(3).padStart(6, '0').replace('.', ',')}` : `${m}:${String(Math.floor(x)).padStart(2, '0')}`;
};
/** Phụ đề: mỗi khối ≤ 2 dòng × ~42 ký tự, ngắt ở dấu câu. */
function srt(timing) {
  const cues = [];
  for (const sc of timing.scenes) for (const b of sc.beats) {
    let cur = [];
    const flush = () => { if (cur.length) cues.push({ start: cur[0].start, end: cur[cur.length - 1].end, text: cur.map((w) => w.w).join(' ') }); cur = []; };
    for (const w of b.words) {
      cur.push(w);
      const len = cur.map((x) => x.w).join(' ').length;
      if (len > 70 || (len > 28 && /[.!?…,;:]["'”’]*$/.test(w.w))) flush();
    }
    flush();
  }
  return cues.map((c, i) => {
    const words = c.text.split(' '); let l1 = ''; let k = 0;
    while (k < words.length && (l1 + ' ' + words[k]).trim().length <= Math.ceil(c.text.length / 2) + 4) l1 = (l1 + ' ' + words[k++]).trim();
    const text = c.text.length > 42 && k < words.length ? `${l1}\n${words.slice(k).join(' ')}` : c.text;
    return `${i + 1}\n${ts(c.start)} --> ${ts(Math.max(c.end, c.start + 0.8))}\n${text}\n`;
  }).join('\n');
}
/** Chương YouTube: cảnh ★ của bản dài, tên chương = vế đầu của mô tả hình (người viết nên sửa lại cho hay). */
function chapters(timing) {
  const byId = new Map(script.scenes.map((s) => [s.id, s]));
  const list = timing.scenes.filter((s, i) => i === 0 || s.star).map((s, i) => {
    const vis = byId.get(s.id)?.visual ?? s.id;
    const last = s.index === timing.scenes[timing.scenes.length - 1].index;
    const clause = vis.split(/[.:,;]/).map((x) => x.replace(/^(Hồi tưởng|Đêm|Màn đen|Rạng sáng|Cận cảnh|Xen cảnh)\s*/i, '').trim()).find((x) => x.split(/\s+/).length >= 3);
    const name = i === 0 ? 'Mở đầu' : last ? 'Câu hỏi cuối' : clause ?? s.id;
    return `${ts(s.start, false)} ${name}`;
  });
  list[0] = list[0].replace(/^\S+/, '0:00');
  return list.join('\n');
}

const has = (f) => fs.existsSync(f);
const long = JSON.parse(fs.readFileSync(`${src}/timing.json`, 'utf8'));
const short = JSON.parse(fs.readFileSync(`${src}/timing-short.json`, 'utf8'));
if (doLong) fs.writeFileSync(path.join(yt, 'phu-de.srt'), srt(long));
if (doShort) fs.writeFileSync(path.join(sh, 'phu-de.srt'), srt(short));
if (doDoc) fs.writeFileSync(path.join(dc, 'phu-de.srt'), srt(long));
if (doDoc) fs.writeFileSync(path.join(dc, 'tiktok.txt'), `${cap.tiktok.caption}\n\n${cap.tiktok.hashtags.join(' ')}\n\nBình luận ghim: ${cap.pinnedComment}\n`);
if (doLong) fs.writeFileSync(path.join(yt, 'tieu-de.txt'), cap.youtube.title + '\n');
if (doLong) fs.writeFileSync(path.join(yt, 'mo-ta.txt'), `${cap.youtube.description}\n\n${chapters(long)}\n\n${cap.youtube.hashtags.join(' ')}\n`);
fs.writeFileSync(path.join(sh, 'tiktok.txt'), `${cap.tiktok.caption}\n\n${cap.tiktok.hashtags.join(' ')}\n\nBình luận ghim: ${cap.pinnedComment}\n`);
fs.writeFileSync(path.join(sh, 'reels.txt'), `${cap.reels.caption}\n\n${cap.reels.hashtags.join(' ')}\n\nBình luận ghim: ${cap.pinnedComment}\n`);
fs.writeFileSync(path.join(sh, 'shorts.txt'), `${cap.shorts.title}\n\n${cap.tiktok.caption}\n${cap.shorts.hashtags.join(' ')}\n`);

for (const [from, to] of [...(doLong ? [[`renders/${ep}/${ep}.final.mp4`, path.join(yt, `${ep}.mp4`)]] : []), ...(doShort ? [[`renders/${ep}/${ep}-ngan.final.mp4`, path.join(sh, `${ep}-ngan.mp4`)]] : []), ...(doDoc ? [[`renders/${ep}/${ep}-doc.final.mp4`, path.join(dc, `${ep}-doc.mp4`)]] : [])]) {
  if (has(from)) fs.copyFileSync(from, to); else console.warn(`  (chưa có ${from}: chạy npm run render -- ${ep})`);
}
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });
for (const [id, file] of [...(doLong ? [[`${ep}-bia`, path.join(yt, 'bia.jpg')]] : []), ...(doShort ? [[`${ep}-bia-doc`, path.join(sh, 'bia-doc.jpg')]] : []), ...(doDoc ? [[`${ep}-bia-doc`, path.join(dc, 'bia-doc.jpg')]] : [])]) {
  const composition = await selectComposition({ serveUrl, id });
  await renderStill({ serveUrl, composition, output: file, imageFormat: 'jpeg', jpegQuality: 92 });
}
console.log(`→ ${out}`);
for (const d of [yt, sh, dc]) console.log(`  ${path.basename(d)}/: ${fs.readdirSync(d).join(', ')}`);
