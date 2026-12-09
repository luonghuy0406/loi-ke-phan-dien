// Chuẩn bị tệp âm thanh cho cả series (chạy lại sau `npm run sound` hoặc `node tools/fetch-sfx.mjs`):
//  1) Nhạc + tiếng nền LẶP: bỏ phần mờ vào/ra có sẵn trong tệp, san phẳng độ to (tiếng nền), rồi nối vòng lặp liền
//     (đuôi crossfade vào đầu) để chỗ nối không hụt tiếng. Bản gốc giữ ở .cache/audio-orig/. Tệp đã xử lý được nhớ theo md5
//     (chạy lại không xử lý chồng).
//  2) Đo độ to (LUFS tích hợp) + độ dài MỌI tệp public/music, public/sfx → src/kit/audio-meta.json.
//     sound.tsx dùng số đo này để bù mức: LEVEL = 0.3 nghĩa là thật sự thấp hơn giọng ~10 dB, bất kể tệp gốc to hay nhỏ.
//   node tools/audio-prep.mjs [--force]
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const META = path.join(ROOT, 'src/kit/audio-meta.json');
const ORIG = path.join(ROOT, '.cache/audio-orig');
const force = process.argv.includes('--force');

/** Tệp lặp: 'music' = nhạc (chỉ cắt mờ sẵn có + nối vòng), 'bed' = tiếng nền (thêm san phẳng độ to). */
const LOOPS = {
  'music/bed-soft.wav': 'music', 'music/sao-sad.wav': 'music', 'music/sao-warm.wav': 'music', 'music/drone-dark.wav': 'music',
  'sfx/rain.wav': 'bed', 'sfx/waves.wav': 'bed', 'sfx/water.wav': 'bed', 'sfx/wind.wav': 'bed', 'sfx/birds.wav': 'bed', 'sfx/bubbles.wav': 'bed',
};

const md5 = (f) => crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex');
const probe = (f) => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString().trim();
/** RMS (dB) từng khung `win` giây. */
const envelope = (f, win = 0.25) => execFileSync('ffmpeg', ['-hide_banner', '-v', 'error', '-i', f, '-af',
  `aresample=48000,asetnsamples=n=${Math.round(48000 * win)},astats=metadata=1:reset=1,ametadata=print:key=lavfi.astats.Overall.RMS_level:file=-`, '-f', 'null', '-'])
  .toString().split('\n').filter((l) => l.includes('RMS_level')).map((l) => { const v = Number(l.split('=')[1]); return Number.isFinite(v) ? v : -120; });
const lufs = (f) => {
  // tệp rất ngắn: đệm lặng cho đủ cửa sổ đo (lặng bị gating bỏ qua, không đổi kết quả)
  const err = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', f, '-af', 'apad=whole_dur=3,ebur128', '-f', 'null', '-']).stderr.toString();
  const m = [...err.matchAll(/^\s+I:\s+(-?[\d.]+) LUFS/gm)].pop();
  return m ? Number(m[1]) : -70;
};

const meta = fs.existsSync(META) ? JSON.parse(fs.readFileSync(META, 'utf8')) : {};
fs.mkdirSync(ORIG, { recursive: true });

for (const [rel, kind] of Object.entries(LOOPS)) {
  const f = path.join(ROOT, 'public', rel);
  if (!fs.existsSync(f)) continue;
  if (!force && meta[rel]?.loopMd5 === md5(f)) continue;
  const bak = path.join(ORIG, rel.replace('/', '-'));
  if (!fs.existsSync(bak) || force) { if (!fs.existsSync(bak)) fs.copyFileSync(f, bak); }
  const src = fs.existsSync(bak) ? bak : f;
  // 1) cắt phần mờ vào/ra có sẵn: bỏ các khung đầu/cuối thấp hơn trung vị > 8 dB (tối đa 3 s mỗi đầu)
  const W = 0.25; const env = envelope(src, W); const sorted = [...env].sort((a, b) => a - b); const med = sorted[Math.floor(sorted.length / 2)];
  let a = 0; while (a < env.length && a * W < 3 && env[a] < med - 8) a++;
  let b = env.length; while (b > a && (env.length - b) * W < 3 && env[b - 1] < med - 8) b--;
  const t0 = a * W; const t1 = Math.min(probe(src), b * W);
  const tmp1 = path.join(ORIG, '_t1.wav'); const tmp2 = path.join(ORIG, '_t2.wav');
  const flat = kind === 'bed' ? ',dynaudnorm=f=200:g=13:m=40:p=0.7' : '';
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', src, '-af', `atrim=${t0.toFixed(3)}:${t1.toFixed(3)},asetpts=PTS-STARTPTS${flat}`, tmp1]);
  // 2) nối vòng: [đuôi X giây crossfade vào đầu X giây] + thân → hết tệp chạy liền sang đầu tệp
  const L = probe(tmp1); const X = Math.min(kind === 'music' ? 2 : 1.5, L * 0.15);
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', tmp1, '-filter_complex',
    `[0]asplit=3[x][y][z];[x]atrim=0:${X.toFixed(3)},asetpts=PTS-STARTPTS[h];[y]atrim=${X.toFixed(3)}:${(L - X).toFixed(3)},asetpts=PTS-STARTPTS[m];` +
    `[z]atrim=${(L - X).toFixed(3)},asetpts=PTS-STARTPTS[t];[t][h]acrossfade=d=${(X - 0.01).toFixed(3)}:c1=qsin:c2=qsin[j];[j][m]concat=n=2:v=0:a=1[o]`,
    '-map', '[o]', tmp2]);
  fs.copyFileSync(tmp2, f); fs.rmSync(tmp1); fs.rmSync(tmp2);
  const e2 = envelope(f, 1);
  console.log(`↻ ${rel}: cắt ${t0.toFixed(2)}–${t1.toFixed(2)} s, nối vòng ${X.toFixed(1)} s → ${probe(f).toFixed(1)} s · độ to theo giây ${Math.min(...e2).toFixed(0)}…${Math.max(...e2).toFixed(0)} dB`);
  meta[rel] = { ...(meta[rel] || {}), loopMd5: md5(f) };
}

for (const dir of ['music', 'sfx']) {
  for (const name of fs.readdirSync(path.join(ROOT, 'public', dir)).filter((n) => n.endsWith('.wav')).sort()) {
    const rel = `${dir}/${name}`; const f = path.join(ROOT, 'public', rel); const h = md5(f);
    if (!force && meta[rel]?.md5 === h && meta[rel].lufs !== undefined) continue;
    meta[rel] = { ...(meta[rel] || {}), md5: h, dur: +probe(f).toFixed(3), lufs: +lufs(f).toFixed(1) };
    console.log(`  ${rel.padEnd(24)} ${String(meta[rel].dur).padStart(6)} s  ${String(meta[rel].lufs).padStart(6)} LUFS`);
  }
}
const sortedMeta = Object.fromEntries(Object.entries(meta).sort(([x], [y]) => x.localeCompare(y)));
fs.writeFileSync(META, `${JSON.stringify(sortedMeta, null, 1)}\n`);
console.log(`→ ${path.relative(ROOT, META)}`);
