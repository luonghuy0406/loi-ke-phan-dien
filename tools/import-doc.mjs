#!/usr/bin/env node
// Chuyển bảng kịch bản dán từ tài liệu (Google Docs / Claude Docs, mỗi ô một dòng) sang script.md.
//   node tools/import-doc.mjs <file-tài-liệu.md> "<Tập 2 – Miếu chằn tinh>" <id-tập>   → src/episodes/<id-tập>/script.md
// Bảng: cột ★ | Thời gian | Hình ảnh | Lời kể (VO) | Âm thanh. Ô ★ trống thành một dòng trống.
// Phần in đậm (lời bản ngắn) bị mất khi dán thường: tool để `ngắn:` = nguyên lời, kèm dấu TODO để người viết cắt lại.
import fs from 'node:fs';
import path from 'node:path';

const [file, heading, epId] = process.argv.slice(2);
if (!file || !heading || !epId) { console.error('Cách dùng: node tools/import-doc.mjs tai-lieu.md "Tập 2 – Miếu chằn tinh" ly-thong-2'); process.exit(1); }
const lines = fs.readFileSync(file, 'utf8').split('\n').map((l) => l.trim());
const start = lines.findIndex((l) => l === heading);
if (start < 0) { console.error(`Không thấy tiêu đề "${heading}" (phải là một dòng riêng)`); process.exit(1); }
const summary = lines[start + 1];
let i = lines.indexOf('Âm thanh', start) + 1;
const TIME = /^(\d+:\d\d)\s*[–-]\s*(\d+:\d\d)$/;
const rows = [];
while (i < lines.length) {
  // dòng ★ hoặc dòng trống, rồi mốc thời gian
  let star = false;
  if (lines[i] === '★') { star = true; i++; } else if (lines[i] === '' && TIME.test(lines[i + 1] ?? '')) i++;
  const m = TIME.exec(lines[i] ?? '');
  if (!m) break;
  rows.push({ star, from: m[1], to: m[2], visual: lines[i + 1], vo: lines[i + 2], sound: lines[i + 3] });
  i += 4;
}
const tail = lines.slice(i, i + 3).join(' ');
const hook = /Chữ mở đầu:\s*"([^"]+)"/.exec(tail)?.[1] ?? /Ba giây đầu hiện chữ to:\s*"([^"]+)"/.exec(tail)?.[1];

// id cảnh: vài chữ đầu của hình ảnh, bỏ dấu
const used = new Set();
const slug = (s) => {
  const base = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase()
    .replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter((w) => w && !['va', 'la', 'cua', 'mot', 'nhung', 'cac', 'trong', 'tren', 'voi'].includes(w)).slice(0, 3).join('-') || 'canh';
  let id = base; let k = 2; while (used.has(id)) id = `${base}-${k++}`; used.add(id); return id;
};
const unq = (s) => s.replace(/^"(.*)"$/s, '$1').trim();
const next = rows.length && /chữ hiện:\s*"([^"]+)"/.exec(rows[rows.length - 1].visual)?.[1];

let out = `# ${heading}\n<!-- ${summary} -->\n@kể = Đức Trí, tốc độ 0.95\n@mẹ = Mai Anh, tốc độ 0.95\n`;
if (hook) out += `@mở = ${hook}\n`;
if (next) out += `@tiếp = ${next}\n`;
rows.forEach((r, k) => {
  const id = k === 0 ? 'mo-dau' : k === rows.length - 1 ? 'ket' : slug(r.visual);
  out += `\n## ${r.from}–${r.to}${r.star ? ' ★' : ''} ${id}\nhình: ${r.visual}\nlời: ${unq(r.vo)}\n`;
  if (r.star && !/^\(.*\)$/.test(unq(r.vo))) out += `<!-- TODO ngắn: chép phần in đậm của kịch bản gốc vào dòng dưới (đang để nguyên lời) -->\nngắn: ${unq(r.vo)}\n`;
  out += `âm: ${r.sound}\n`;
  if (k === 0) out += 'chờ: 3\ngiữ: 2\n';
  if (k === rows.length - 1) out += 'giữ: 6\n';
});
const dir = path.join('src/episodes', epId);
fs.mkdirSync(dir, { recursive: true });
const dest = path.join(dir, 'script.md');
if (fs.existsSync(dest) && !process.argv.includes('--force')) { console.error(`${dest} đã có; thêm --force để ghi đè`); process.exit(1); }
fs.writeFileSync(dest, out);
console.log(`→ ${dest}: ${rows.length} cảnh (${rows.filter((r) => r.star).length} ★), mở: ${hook ?? '—'}, tiếp: ${next ?? '—'}`);
