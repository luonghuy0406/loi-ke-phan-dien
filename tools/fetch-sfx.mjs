#!/usr/bin/env node
// Lấy hiệu ứng âm thanh THẬT, miễn phí từ Wikimedia Commons: chỉ nhận giấy phép CC0 / Public domain (không cần ghi công,
// nhưng vẫn ghi nguồn vào public/sfx/CREDITS.md). Mỗi tên trong sound.tsx có vài từ khoá tìm; lấy kết quả hợp lệ đầu tiên,
// đổi sang wav 48 kHz stereo, cắt độ dài, fade, chuẩn hoá đỉnh. Âm tổng hợp cũ được cất ở public/sfx-synth/ (dự phòng).
//   node tools/fetch-sfx.mjs            # lấy tất cả tên chưa có nguồn thật
//   node tools/fetch-sfx.mjs bell drum  # chỉ các tên này (ghi đè)
//   node tools/fetch-sfx.mjs --list     # xem ứng viên, không tải
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const UA = 'loi-ke-phan-dien-sfx-fetch/1.0 (open-source video tooling)';
const API = 'https://commons.wikimedia.org/w/api.php';
const OK = /^(cc0|public domain|pd\b|pd-|cc-zero)/i;

/** tên → [từ khoá tìm…], độ dài tối đa (s), loop */
const WANT = {
  bell: [['temple bell', 'bell ring', 'large bell'], 9],
  page: [['page turn', 'paper page', 'turning pages'], 1.5],
  market: [['market ambience', 'marketplace crowd', 'crowd murmur'], 20, true],
  shatter: [['pottery breaking', 'ceramic break', 'glass break', 'smash'], 2.5],
  cough: [['cough', 'coughing'], 2.5],
  coins: [['coins jingle', 'coins', 'coin'], 2.5],
  'coin-drop': [['coin drop', 'coin falling', 'coin'], 1.5],
  wind: [['wind howling', 'wind'], 20, true],
  insects: [['crickets night', 'crickets', 'cicada'], 20, true],
  rooster: [['rooster crowing', 'rooster'], 4],
  knock: [['knocking door', 'knock wood', 'knock'], 2],
  drum: [['bass drum hit', 'taiko', 'drum hit'], 3],
  'drum-roll': [['drum roll', 'timpani roll'], 4],
  thunder: [['thunder', 'thunderclap'], 7],
  heartbeat: [['heartbeat', 'heart beat'], 8, true],
  rocks: [['rocks falling', 'rockfall', 'stones falling'], 4],
  wings: [['wings flapping', 'bird wings', 'flapping'], 2.5],
  roar: [['roar', 'lion roar', 'growl'], 3.5],
  water: [['stream water', 'water flowing', 'creek'], 20, true],
  creak: [['door creak', 'creaking door', 'creak'], 2.5],
  thud: [['thud', 'body fall', 'impact wood'], 1.5],
  cry: [['crying', 'sobbing', 'weeping'], 5],
  tear: [['cloth tear', 'tearing paper', 'paper tear'], 1.5],
  clash: [['sword clash', 'metal clang', 'sword'], 2],
  chains: [['chains rattling', 'chain', 'chains'], 3],
  fanfare: [['gong', 'fanfare'], 4],
  arrow: [['arrow whoosh', 'arrow', 'whoosh'], 1.5],
  rope: [['rope creak', 'rope stretch', 'rope'], 2.5],
  hooves: [['horse hooves', 'horse galloping', 'hooves'], 6],
  footsteps: [['footsteps gravel', 'footsteps dirt', 'footsteps'], 6, true],
  drip: [['water drip', 'dripping', 'drip'], 4, true],
  crackle: [['fire crackling', 'campfire', 'fire crackle'], 20, true],
  slam: [['door slam', 'slam'], 1.5],
  // Mùa 2 (Thủy Tinh): nước, mưa, núi, sính lễ
  rain: [['rain', 'rain ambience', 'rainfall'], 20, true],
  waves: [['surf', 'waves', 'sea shore', 'beach'], 20, true],
  bubbles: [['underwater bubbles', 'bubbles', 'underwater'], 12, true],
  elephant: [['elephant trumpet', 'elephant', 'elephant call'], 4],
  birds: [['birds singing', 'birdsong', 'bird chirp'], 20, true],
  splash: [['splash water', 'water splash', 'plop'], 1.5],
};

/** Tệp đã chọn tay (nghe thử rồi): tên → tiêu đề File: trên Commons. Ưu tiên hơn tìm tự động. */
const PIN = JSON.parse(fs.existsSync('tools/sfx-pins.json') ? fs.readFileSync('tools/sfx-pins.json', 'utf8') : '{}');

const args = process.argv.slice(2);
const listOnly = args.includes('--list');
const only = args.filter((a) => !a.startsWith('--'));
const sfxDir = path.resolve('public/sfx'); const synthDir = path.resolve('public/sfx-synth');
const srcDir = path.resolve('sfx-src'); // bản gốc tải về (không đưa vào bundle)
for (const d of [sfxDir, synthDir, srcDir]) fs.mkdirSync(d, { recursive: true });
const creditsFile = path.join(sfxDir, 'CREDITS.json');
const credits = fs.existsSync(creditsFile) ? JSON.parse(fs.readFileSync(creditsFile, 'utf8')) : {};

const strip = (h) => String(h ?? '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const BAD = /\.(mid|midi)$|^File:LL-|pronunc|\(eng\)|song|music|symphony|sonata|narration|speech|spoken|anthem|march|hymn/i;
async function search(q, tries = 4) {
  await sleep(1500);
  const u = new URL(API);
  Object.entries({
    action: 'query', format: 'json', generator: 'search', gsrnamespace: '6', gsrlimit: '25',
    gsrsearch: `${q} filetype:audio`, prop: 'imageinfo', iiprop: 'url|extmetadata|size|mime',
    iiextmetadatafilter: 'LicenseShortName|Artist|Credit|UsageTerms',
  }).forEach(([k, v]) => u.searchParams.set(k, v));
  const r = await fetch(u, { headers: { 'User-Agent': UA } });
  if (r.status === 429 && tries > 0) { await sleep(8000); return search(q, tries - 1); }
  if (!r.ok) throw new Error(`Commons ${r.status}`);
  const j = await r.json();
  return Object.values(j.query?.pages ?? {}).sort((a, b) => a.index - b.index).map((p) => {
    const ii = p.imageinfo?.[0] ?? {}; const m = ii.extmetadata ?? {};
    return { title: p.title, url: ii.url, page: ii.descriptionurl, size: ii.size, mime: ii.mime,
      license: strip(m.LicenseShortName?.value), artist: strip(m.Artist?.value) };
  }).filter((c) => c.url && OK.test(c.license) && c.size < 25e6 && c.size > 8e3 && !BAD.test(c.title)
    && q.split(' ').some((w) => w.length > 3 && c.title.toLowerCase().includes(w.toLowerCase().slice(0, 5))));
}

async function byTitle(title, tries = 4) {
  await sleep(1500);
  const u = new URL(API);
  Object.entries({ action: 'query', format: 'json', titles: title, prop: 'imageinfo', iiprop: 'url|extmetadata|size|mime', iiextmetadatafilter: 'LicenseShortName|Artist' })
    .forEach(([k, v]) => u.searchParams.set(k, v));
  const r = await fetch(u, { headers: { 'User-Agent': UA } });
  if (r.status === 429 && tries > 0) { await sleep(8000); return byTitle(title, tries - 1); }
  const p = Object.values((await r.json()).query?.pages ?? {})[0]; const ii = p?.imageinfo?.[0]; if (!ii) return null;
  const m = ii.extmetadata ?? {}; const license = strip(m.LicenseShortName?.value);
  if (!OK.test(license)) { console.log(`  ! ${title}: giấy phép ${license} – bỏ`); return null; }
  return { title: p.title, url: ii.url, page: ii.descriptionurl, size: ii.size, license, artist: strip(m.Artist?.value) };
}

function dur(file) {
  return +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]).toString().trim() || 0;
}

for (const [name, [queries, maxLen, loop]] of Object.entries(WANT)) {
  if (only.length && !only.includes(name)) continue;
  if (!only.length && (credits[name] || !PIN[name])) continue; // mặc định chỉ lấy tệp đã chọn tay
  let pick = null;
  if (PIN[name]) pick = await byTitle(PIN[name]);
  for (const q of pick ? [] : queries) {
    const cands = await search(q);
    if (listOnly) { console.log(`${name} ← "${q}":`); cands.slice(0, 5).forEach((c) => console.log(`   ${c.license.padEnd(14)} ${(c.size / 1e3).toFixed(0).padStart(6)} kB  ${c.title}`)); }
    pick = cands[0]; if (pick) break;
  }
  if (listOnly) continue;
  if (!pick) { console.log(`  ✗ ${name}: không có CC0/PD, giữ âm tổng hợp`); continue; }
  const ext = path.extname(new URL(pick.url).pathname) || '.ogg';
  const raw = path.join(srcDir, `${name}${ext}`);
  let r = await fetch(pick.url, { headers: { 'User-Agent': UA } });
  for (let t = 0; r.status === 429 && t < 4; t++) { await sleep(10000); r = await fetch(pick.url, { headers: { 'User-Agent': UA } }); }
  if (!r.ok) { console.log(`  ✗ ${name}: tải lỗi ${r.status}`); continue; }
  fs.writeFileSync(raw, Buffer.from(await r.arrayBuffer()));
  const out = path.join(sfxDir, `${name}.wav`);
  if (fs.existsSync(out) && !fs.existsSync(path.join(synthDir, `${name}.wav`))) fs.copyFileSync(out, path.join(synthDir, `${name}.wav`));
  const d = dur(raw); const len = Math.min(maxLen, d || maxLen); const fade = loop ? Math.min(1, len / 6) : Math.min(0.4, len / 5);
  // bỏ khoảng lặng đầu, cắt, fade, chuẩn hoá đỉnh -1 dBFS
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', raw, '-af',
    `silenceremove=start_periods=1:start_threshold=-45dB,atrim=0:${len.toFixed(2)},afade=t=in:d=${loop ? fade : 0.005},afade=t=out:st=${Math.max(0, len - fade).toFixed(2)}:d=${fade.toFixed(2)},dynaudnorm=p=0.89:m=6`,
    '-ar', '48000', '-ac', '2', out]);
  credits[name] = { file: pick.title, page: pick.page, license: pick.license, artist: pick.artist, seconds: +len.toFixed(2) };
  console.log(`  ✓ ${name.padEnd(10)} ${pick.license.padEnd(14)} ${len.toFixed(1)} s  ${pick.title}`);
}
if (!listOnly) {
  fs.writeFileSync(creditsFile, JSON.stringify(credits, null, 2));
  const md = ['# Nguồn hiệu ứng âm thanh', '', 'Tất cả lấy từ Wikimedia Commons, giấy phép CC0 / Public domain (không bắt buộc ghi công).', '',
    '| tên | tệp gốc | giấy phép | tác giả |', '|---|---|---|---|',
    ...Object.entries(credits).map(([n, c]) => `| ${n} | [${c.file}](${c.page}) | ${c.license} | ${c.artist || '—'} |`)];
  fs.writeFileSync(path.join(sfxDir, 'CREDITS.md'), md.join('\n') + '\n');
}
