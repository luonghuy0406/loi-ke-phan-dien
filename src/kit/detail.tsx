// Chi tiết làng quê Bắc Bộ kiểu tranh Đông Hồ: các mảnh nhỏ ghép vào phông (sets.tsx).
// Mọi chi tiết sinh theo hạt giống cố định (seed) nên khung nào cũng giống nhau, không nhấp nháy.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C, STROKE, mixHex } from './theme';

const ink = C.ink;
const SW = STROKE.regular;
/** Số ngẫu nhiên tất định 0..1 theo hạt giống. */
export const rnd = (seed: number) => { const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------------- xa ----------------

/** Dãy núi xa kiểu sơn thuỷ: 2–3 lớp sống núi, nét gạch khắc theo sườn. */
export const Mountains: React.FC<{ y: number; x0?: number; x1?: number; color?: string; seed?: number; layers?: number; height?: number }> = ({
  y, x0 = -300, x1 = 2220, color = '#8FA08A', seed = 1, layers = 2, height = 220,
}) => (
  <g>
    {Array.from({ length: layers }, (_, L) => {
      const c = mixHex(color, C.paper, 0.45 - L * 0.2); const h = height * (1 - L * 0.25); const base = y + L * 40;
      const n = 7 + L * 2; const step = (x1 - x0) / n;
      let d = `M ${x0},${base}`;
      const peaks: [number, number][] = [];
      for (let i = 0; i <= n; i++) {
        const px = x0 + i * step + (rnd(seed + L * 10 + i) - 0.5) * step * 0.5; const py = base - h * (0.45 + rnd(seed + L * 30 + i * 3) * 0.55);
        const mx = px - step / 2; const my = base - h * 0.15 * rnd(seed + i * 7);
        d += ` Q ${mx},${my} ${px},${py}`; peaks.push([px, py]);
      }
      d += ` L ${x1},${base + 400} L ${x0},${base + 400} Z`;
      return (
        <g key={L}>
          <path d={d} fill={c} stroke={ink} strokeWidth={SW * 0.8} strokeLinejoin="round" />
          {peaks.map(([px, py], i) => Array.from({ length: 5 }, (_, j) => (
            <path key={`${i}-${j}`} d={`M ${px + 6 + j * 9},${py + 14 + j * 10} q ${10 + j * 4},${24 + j * 6} ${4 + j * 2},${50 + j * 10}`} stroke={ink} strokeWidth={1.8} fill="none" opacity={0.45} />
          )))}
        </g>
      );
    })}
  </g>
);

/** Một bụi tre: thân có đốt, ngọn cong, lá chụm thành chùm. (x, y) = gốc. */
export const Bamboo: React.FC<{ x: number; y: number; h?: number; seed?: number; color?: string; leaf?: string; sway?: number }> = ({
  x, y, h = 380, seed = 1, color = '#9AAE5C', leaf = C.la, sway = 1,
}) => {
  const frame = useCurrentFrame();
  const stalks = 5;
  return (
    <g transform={`translate(${x},${y})`}>
      {Array.from({ length: stalks }, (_, i) => {
        const dx = (i - stalks / 2) * 14 + (rnd(seed + i) - 0.5) * 10; const hh = h * (0.75 + rnd(seed + i * 3) * 0.3);
        const bend = (rnd(seed + i * 5) - 0.4) * 80 + Math.sin(frame / 45 + i + seed) * 6 * sway;
        const tx = dx + bend; const ty = -hh;
        return (
          <g key={i}>
            <path d={`M ${dx},0 Q ${dx + bend * 0.2},${-hh * 0.6} ${tx},${ty}`} stroke={ink} strokeWidth={9} fill="none" strokeLinecap="round" />
            <path d={`M ${dx},0 Q ${dx + bend * 0.2},${-hh * 0.6} ${tx},${ty}`} stroke={color} strokeWidth={5} fill="none" strokeLinecap="round" />
            {Array.from({ length: 6 }, (_, k) => { const t = (k + 1) / 7; const nx = dx + (bend * 0.2) * 2 * t * (1 - t) + tx * t * t - dx * t * t + (tx - dx) * 0; const ny = -hh * 0.6 * 2 * t * (1 - t) + ty * t * t;
              return <path key={k} d={`M ${nx - 5},${ny} L ${nx + 5},${ny}`} stroke={ink} strokeWidth={2} />; })}
            {Array.from({ length: 9 }, (_, k) => {
              const t = 0.45 + (k / 9) * 0.55; const lx = dx * (1 - t) * (1 - t) + 2 * (1 - t) * t * (dx + bend * 0.2) + t * t * tx; const ly = 2 * (1 - t) * t * (-hh * 0.6) + t * t * ty;
              const a = (rnd(seed * 3 + i * 11 + k) - 0.5) * 140 + (k % 2 ? 40 : -40);
              return (
                <g key={`l${k}`} transform={`translate(${lx},${ly}) rotate(${a})`}>
                  {[0, 1, 2].map((q) => <path key={q} d={`M 0,0 Q 14,${-5 + q * 5} 34,${-2 + q * 6} Q 16,${2 + q * 5} 0,0 Z`} fill={q === 1 ? mixHex(leaf, ink, 0.2) : leaf} stroke={ink} strokeWidth={1.4} />)}
                </g>
              );
            })}
          </g>
        );
      })}
    </g>
  );
};

/** Lũy tre làng chạy ngang (hàng bụi tre nối nhau). */
export const BambooHedge: React.FC<{ y: number; x0?: number; x1?: number; h?: number; seed?: number; night?: boolean }> = ({ y, x0 = -200, x1 = 2120, h = 230, seed = 3, night = false }) => {
  const n = Math.round((x1 - x0) / 120);
  return (
    <g>
      <path d={`M ${x0},${y} ${Array.from({ length: n + 1 }, (_, i) => `Q ${x0 + i * 120 + 60},${y - h * (0.7 + rnd(seed + i) * 0.4)} ${x0 + (i + 1) * 120},${y - h * 0.35}`).join(' ')} L ${x1 + 120},${y + 10} L ${x0},${y + 10} Z`}
        fill={night ? '#22301F' : '#6E8A47'} stroke={ink} strokeWidth={SW * 0.8} />
      {Array.from({ length: n }, (_, i) => <Bamboo key={i} x={x0 + i * 120 + rnd(seed + i * 9) * 60} y={y + 4} h={h * (0.9 + rnd(seed + i * 2) * 0.5)} seed={seed + i} color={night ? '#4C5A33' : '#A4B865'} leaf={night ? '#2E4428' : '#5E8A3A'} sway={0.6} />)}
    </g>
  );
};

/** Ruộng lúa nhìn xa: các thửa theo luống, bờ ruộng sáng, khóm mạ chấm. */
export const RiceField: React.FC<{ y0: number; y1: number; x0?: number; x1?: number; seed?: number; tone?: 'green' | 'gold' | 'night' | 'water' }> = ({
  y0, y1, x0 = -300, x1 = 2220, seed = 5, tone = 'green',
}) => {
  const base = tone === 'gold' ? '#C9A64A' : tone === 'night' ? '#26331F' : tone === 'water' ? '#8FB0A0' : '#7FA24A';
  const rows = 6;
  return (
    <g>
      {Array.from({ length: rows }, (_, r) => {
        const t0 = r / rows; const t1 = (r + 1) / rows; const ya = y0 + (y1 - y0) * t0 * t0; const yb = y0 + (y1 - y0) * t1 * t1;
        const cols = 3 + r; const cw = (x1 - x0) / cols;
        return Array.from({ length: cols }, (_, c) => {
          const c0 = mixHex(base, r % 2 ? C.paper : ink, 0.08 + rnd(seed + r * 10 + c) * 0.12);
          const xa = x0 + c * cw + (rnd(seed + r + c * 3) - 0.5) * 30;
          return (
            <g key={`${r}-${c}`}>
              <path d={`M ${xa},${ya} L ${xa + cw},${ya + (rnd(seed + c) - 0.5) * 6} L ${xa + cw + 20},${yb} L ${xa - 20},${yb} Z`} fill={c0} stroke={tone === 'night' ? '#3E4A30' : '#D9CB8E'} strokeWidth={3 + r} strokeLinejoin="round" />
              {Array.from({ length: 2 + r }, (_, k) => {
                const yy = ya + (yb - ya) * ((k + 0.5) / (2 + r));
                return <path key={k} d={`M ${xa + 10},${yy} L ${xa + cw - 10},${yy}`} stroke={mixHex(c0, ink, 0.3)} strokeWidth={1 + r * 0.5} strokeDasharray={`${2 + r} ${5 + r * 2}`} />;
              })}
            </g>
          );
        });
      })}
    </g>
  );
};

/** Cò trắng đứng / bay (đàn cò trên ruộng, rất "quê"). */
export const Stork: React.FC<{ x: number; y: number; s?: number; flying?: boolean; flip?: boolean }> = ({ x, y, s = 1, flying = false, flip = false }) => {
  const frame = useCurrentFrame();
  const w = Math.sin(frame / 6 + x) * 18;
  return (
    <g transform={`translate(${x},${y}) scale(${(flip ? -1 : 1) * s},${s})`}>
      {flying ? (
        <g>
          <path d={`M -40,${-6 - w} Q -18,-10 0,0 Q 18,-10 40,${-6 - w}`} stroke={ink} strokeWidth={3} fill="none" />
          <path d="M 0,0 Q 14,2 24,-2 L 34,0" stroke={ink} strokeWidth={2.4} fill="none" />
        </g>
      ) : (
        <g>
          <path d="M -4,0 L -6,30 M 6,0 L 8,30" stroke={ink} strokeWidth={2.2} />
          <path d="M -24,-4 Q -10,-22 14,-14 Q 22,-6 10,2 Q -10,6 -24,-4 Z" fill={C.white} stroke={ink} strokeWidth={2.4} />
          <path d="M 10,-12 Q 12,-34 20,-40" stroke={ink} strokeWidth={6} fill="none" /><path d="M 10,-12 Q 12,-34 20,-40" stroke={C.white} strokeWidth={3} fill="none" />
          <circle cx={21} cy={-41} r={5} fill={C.white} stroke={ink} strokeWidth={2} /><path d="M 25,-41 L 40,-38" stroke={C.hoe} strokeWidth={3} />
        </g>
      )}
    </g>
  );
};

/** Đàn chim bay xa (dấu V). */
export const Birds: React.FC<{ x: number; y: number; n?: number; seed?: number }> = ({ x, y, n = 5, seed = 2 }) => {
  const frame = useCurrentFrame();
  return (
    <g transform={`translate(${x + frame * 0.4},${y})`}>
      {Array.from({ length: n }, (_, i) => {
        const bx = i * 34 + rnd(seed + i) * 20; const by = (i % 2) * 14 + rnd(seed + i * 3) * 18; const f = Math.sin(frame / 5 + i) * 5;
        return <path key={i} d={`M ${bx - 10},${by - f} Q ${bx - 4},${by - 4} ${bx},${by} Q ${bx + 4},${by - 4} ${bx + 10},${by - f}`} stroke={ink} strokeWidth={2.2} fill="none" />;
      })}
    </g>
  );
};

/** Mây cuộn Đông Hồ trang trí (nhiều lọn xoắn, có đuôi). (x, y) = tâm. */
export const ScrollCloud: React.FC<{ x: number; y: number; s?: number; fill?: string; flip?: boolean }> = ({ x, y, s = 1, fill = C.diep, flip = false }) => (
  <g transform={`translate(${x},${y}) scale(${(flip ? -1 : 1) * s},${s})`}>
    <path d="M -150,26 Q -190,22 -196,4 Q -170,6 -150,-6 Q -160,-44 -116,-48 Q -100,-84 -52,-70 Q -24,-104 26,-80 Q 64,-100 92,-66 Q 140,-72 142,-30 Q 176,-20 164,14 Q 150,34 110,30 Z"
      fill={fill} stroke={ink} strokeWidth={SW} strokeLinejoin="round" />
    {[[-100, -16, 18], [-30, -36, 22], [44, -30, 20], [104, -6, 16]].map(([cx, cy, r], i) => (
      <path key={i} d={`M ${cx - r},${cy} a ${r},${r} 0 1 1 ${r * 1.4},${r * 0.6} a ${r * 0.6},${r * 0.6} 0 1 1 ${-r * 0.7},${-r * 0.6}`} stroke={ink} strokeWidth={2.6} fill="none" />
    ))}
    <path d="M -190,6 Q -230,14 -250,0" stroke={ink} strokeWidth={2.6} fill="none" />
  </g>
);

// ---------------- giữa ----------------

/** Cây cau: thân mảnh có khoanh, tàu lá xoè trên ngọn. (x, y) = gốc. */
export const ArecaPalm: React.FC<{ x: number; y: number; h?: number; lean?: number; night?: boolean; seed?: number }> = ({ x, y, h = 520, lean = 30, night = false, seed = 4 }) => {
  const frame = useCurrentFrame();
  const tx = lean; const ty = -h;
  const leaf = night ? '#2E4428' : C.la;
  return (
    <g transform={`translate(${x},${y})`}>
      <path d={`M -8,0 Q ${lean * 0.3},${-h * 0.5} ${tx - 5},${ty} L ${tx + 5},${ty} Q ${lean * 0.3 + 14},${-h * 0.5} 8,0 Z`} fill={night ? '#5A5040' : '#B9A57A'} stroke={ink} strokeWidth={SW * 0.8} />
      {Array.from({ length: 16 }, (_, i) => { const t = i / 16; const cx = lean * 0.3 * 2 * t * (1 - t) + tx * t * t; return <path key={i} d={`M ${cx - 8},${-h * t} L ${cx + 8},${-h * t}`} stroke={ink} strokeWidth={1.6} opacity={0.6} />; })}
      {/* buồng cau */}
      <g transform={`translate(${tx},${ty + 20})`}>
        {Array.from({ length: 7 }, (_, i) => <circle key={i} cx={8 + (i % 3) * 8} cy={6 + Math.floor(i / 3) * 8} r={5} fill={night ? '#4C5A33' : '#8DB262'} stroke={ink} strokeWidth={1.4} />)}
      </g>
      {Array.from({ length: 8 }, (_, i) => {
        const a = -170 + i * 24 + Math.sin(frame / 40 + i + seed) * 3;
        return (
          <g key={i} transform={`translate(${tx},${ty}) rotate(${a})`}>
            <path d="M 0,0 Q 60,-30 150,10" stroke={ink} strokeWidth={4} fill="none" />
            {Array.from({ length: 9 }, (_, k) => { const t = (k + 1) / 10; const px = 150 * t; const py = -30 * 2 * t * (1 - t) + 10 * t * t;
              return <path key={k} d={`M ${px},${py} l ${8},${26 - k}`} stroke={leaf} strokeWidth={5} strokeLinecap="round" />; })}
          </g>
        );
      })}
    </g>
  );
};

/** Đống rơm (cây rơm) có cọc giữa. (x, y) = chân. */
export const Haystack: React.FC<{ x: number; y: number; s?: number; night?: boolean }> = ({ x, y, s = 1, night = false }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M 0,-240 L 0,-200" stroke={ink} strokeWidth={6} />
    <path d="M -110,0 Q -130,-120 -40,-190 Q 0,-214 40,-190 Q 130,-120 110,0 Z" fill={night ? '#6B5A3A' : C.rom} stroke={ink} strokeWidth={SW} strokeLinejoin="round" />
    {Array.from({ length: 22 }, (_, i) => { const a = -150 + i * 13; const r = 60 + (i % 4) * 25;
      return <path key={i} d={`M ${Math.cos((a * Math.PI) / 180) * r * 0.5},${-110 + Math.sin((a * Math.PI) / 180) * r * 0.5} l ${Math.cos((a * Math.PI) / 180) * 26},${Math.sin((a * Math.PI) / 180) * 26 + 18}`} stroke={mixHex(C.rom, ink, 0.4)} strokeWidth={2} />; })}
    <path d="M -100,-30 Q 0,-10 100,-30" stroke={ink} strokeWidth={2.4} fill="none" />
  </g>
);

/** Chum nước sành có nắp gỗ + gáo dừa. */
export const WaterUrn: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={70} ry={10} fill={ink} opacity={0.2} />
    <path d="M -40,-150 L 40,-150 Q 80,-110 76,-50 Q 70,0 0,2 Q -70,0 -76,-50 Q -80,-110 -40,-150 Z" fill="#7A5A3E" stroke={ink} strokeWidth={SW} />
    <path d="M -72,-90 Q 0,-70 72,-90 M -74,-56 Q 0,-36 74,-56" stroke={mixHex('#7A5A3E', ink, 0.4)} strokeWidth={3} fill="none" />
    <ellipse cx={0} cy={-152} rx={50} ry={12} fill={C.nau} stroke={ink} strokeWidth={SW} />
    <g transform="translate(22,-168) rotate(-20)"><ellipse rx={18} ry={11} fill={C.nauLight} stroke={ink} strokeWidth={2.6} /><path d="M 16,-2 L 60,-12" stroke={C.nau} strokeWidth={6} strokeLinecap="round" /></g>
  </g>
);

/** Cối giã gạo + chày. */
export const Mortar: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M -50,0 L -40,-80 L 40,-80 L 50,0 Z" fill="#8F8577" stroke={ink} strokeWidth={SW} />
    <ellipse cx={0} cy={-80} rx={40} ry={10} fill="#6F665A" stroke={ink} strokeWidth={SW} />
    <path d="M 10,-84 L 60,-230" stroke={ink} strokeWidth={14} strokeLinecap="round" /><path d="M 10,-84 L 60,-230" stroke={C.nauLight} strokeWidth={9} strokeLinecap="round" />
  </g>
);

/** Rào tre đan (hàng rào sân). */
export const Fence: React.FC<{ x0: number; x1: number; y: number; h?: number; night?: boolean }> = ({ x0, x1, y, h = 110, night = false }) => {
  const c = night ? '#5A5040' : '#C2A66A';
  const n = Math.round((x1 - x0) / 26);
  return (
    <g>
      {Array.from({ length: n }, (_, i) => <path key={i} d={`M ${x0 + i * 26},${y} L ${x0 + i * 26 + (i % 2 ? 3 : -3)},${y - h - (i % 3) * 8}`} stroke={ink} strokeWidth={9} strokeLinecap="round" />)}
      {Array.from({ length: n }, (_, i) => <path key={`c${i}`} d={`M ${x0 + i * 26},${y} L ${x0 + i * 26 + (i % 2 ? 3 : -3)},${y - h - (i % 3) * 8}`} stroke={c} strokeWidth={5} strokeLinecap="round" />)}
      {[0.35, 0.7].map((t) => <path key={t} d={`M ${x0 - 10},${y - h * t} L ${x1 + 10},${y - h * t}`} stroke={night ? '#4A4030' : C.nau} strokeWidth={7} />)}
    </g>
  );
};

/** Miếu nhỏ ở gốc đa: mái cong, bát hương, khói. */
export const Shrine: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const frame = useCurrentFrame();
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <rect x={-50} y={-70} width={100} height={70} fill="#B8AA92" stroke={ink} strokeWidth={SW} />
      <rect x={-26} y={-56} width={52} height={44} fill="#3A2A1C" stroke={ink} strokeWidth={3} />
      <path d="M -74,-66 Q -60,-96 -40,-100 L 40,-100 Q 60,-96 74,-66 Q 50,-80 0,-80 Q -50,-80 -74,-66 Z" fill={C.sonDeep} stroke={ink} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M -40,-100 Q -50,-116 -62,-112 M 40,-100 Q 50,-116 62,-112" stroke={ink} strokeWidth={4} fill="none" />
      <path d="M -14,-12 L 14,-12 Q 12,-28 0,-28 Q -12,-28 -14,-12 Z" fill={C.cham} stroke={ink} strokeWidth={2.4} />
      {[0, 1].map((i) => { const t = (frame / 80 + i / 2) % 1; return <path key={i} d={`M ${Math.sin(t * 6) * 6},${-30 - t * 120} q 8,-12 0,-24`} stroke={C.diep} strokeWidth={3} fill="none" opacity={(1 - t) * 0.7} />; })}
    </g>
  );
};

// ---------------- gần ----------------

/** Khóm cỏ dại + hoa nhỏ rải theo hàng (lớp gần nhất). */
export const Grass: React.FC<{ y: number; x0?: number; x1?: number; n?: number; seed?: number; night?: boolean; flowers?: boolean; h?: number }> = ({
  y, x0 = -200, x1 = 2120, n = 26, seed = 7, night = false, flowers = true, h = 1,
}) => {
  const frame = useCurrentFrame();
  const g = night ? '#2E4428' : C.laDeep; const g2 = night ? '#3C5C36' : '#6F9A45';
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const x = x0 + (i / n) * (x1 - x0) + rnd(seed + i) * 60; const yy = y + rnd(seed + i * 5) * 40; const s = (0.7 + rnd(seed + i * 7) * 0.6) * h;
        const w = Math.sin(frame / 25 + i) * 3;
        return (
          <g key={i} transform={`translate(${x},${yy}) scale(${s})`}>
            {[-18, -9, 0, 9, 18].map((a, k) => <path key={k} d={`M 0,0 Q ${a * 0.6 + w},-24 ${a * 1.4 + w * 1.5},${-44 - (k % 2) * 14}`} stroke={k % 2 ? g2 : g} strokeWidth={4} fill="none" strokeLinecap="round" />)}
            {flowers && i % 3 === 0 && (
              <g transform={`translate(${12 + w},-40)`}>
                {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={Math.cos((a * Math.PI) / 180) * 6} cy={Math.sin((a * Math.PI) / 180) * 6} rx={5} ry={3.4} fill={i % 2 ? C.diep : C.hoeLight} stroke={ink} strokeWidth={1.2} transform={`rotate(${a} ${Math.cos((a * Math.PI) / 180) * 6} ${Math.sin((a * Math.PI) / 180) * 6})`} />)}
                <circle r={3} fill={C.son} />
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
};

/** Đất có sỏi, vệt chân, dấu cuốc (rải trên nền đất). */
export const Ground: React.FC<{ y0: number; y1: number; x0?: number; x1?: number; seed?: number; tone?: string }> = ({ y0, y1, x0 = -300, x1 = 2220, seed = 9, tone = '#9C7B55' }) => (
  <g>
    {Array.from({ length: 70 }, (_, i) => {
      const x = x0 + rnd(seed + i) * (x1 - x0); const t = rnd(seed + i * 3); const y = y0 + t * t * (y1 - y0); const r = 3 + t * 8;
      return i % 3 === 0
        ? <path key={i} d={`M ${x - r * 2},${y} q ${r * 2},${-r} ${r * 4},0`} stroke={mixHex(tone, ink, 0.35)} strokeWidth={1.6 + t * 2} fill="none" />
        : <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.55} fill={mixHex(tone, i % 2 ? C.paper : ink, 0.2)} stroke={ink} strokeWidth={1.2} opacity={0.9} />;
    })}
  </g>
);

/** Đường đất cong dẫn vào xa (bờ đất sáng hơn ruộng). */
export const DirtPath: React.FC<{ from: [number, number]; to: [number, number]; w0?: number; w1?: number; tone?: string }> = ({ from, to, w0 = 260, w1 = 30, tone = '#CDB083' }) => {
  const [ax, ay] = from; const [bx, by] = to; const mx = (ax + bx) / 2 + 160; const my = (ay + by) / 2;
  return (
    <g>
      <path d={`M ${ax - w0 / 2},${ay} Q ${mx - (w0 + w1) / 4},${my} ${bx - w1 / 2},${by} L ${bx + w1 / 2},${by} Q ${mx + (w0 + w1) / 4},${my} ${ax + w0 / 2},${ay} Z`} fill={tone} stroke={ink} strokeWidth={SW * 0.8} />
      {Array.from({ length: 12 }, (_, i) => { const t = i / 12; const px = ax * (1 - t) * (1 - t) + 2 * (1 - t) * t * mx + t * t * bx; const py = ay * (1 - t) * (1 - t) + 2 * (1 - t) * t * my + t * t * by;
        return <path key={i} d={`M ${px - (w0 * (1 - t) + w1 * t) * 0.2},${py} l ${(w0 * (1 - t) + w1 * t) * 0.12},0`} stroke={mixHex(tone, ink, 0.3)} strokeWidth={2} />; })}
    </g>
  );
};

// ---------------- trong nhà ----------------

/** Nón lá treo tường. */
export const NonLa: React.FC<{ x: number; y: number; s?: number; r?: number }> = ({ x, y, s = 1, r = -8 }) => (
  <g transform={`translate(${x},${y}) scale(${s}) rotate(${r})`}>
    <path d="M 0,-10 L 0,-40" stroke={ink} strokeWidth={2} />
    <circle cx={0} cy={-42} r={4} fill={C.nau} stroke={ink} strokeWidth={2} />
    <path d="M -90,40 L 0,-10 L 90,40 Q 0,56 -90,40 Z" fill={C.rom} stroke={ink} strokeWidth={SW} strokeLinejoin="round" />
    {[-60, -30, 0, 30, 60].map((dx) => <path key={dx} d={`M 0,-8 L ${dx * 1.4},${44 - Math.abs(dx) * 0.1}`} stroke={mixHex(C.rom, ink, 0.35)} strokeWidth={1.6} />)}
    {[0.4, 0.7].map((t) => <path key={t} d={`M ${-90 * t},${-10 + 50 * t} Q 0,${-10 + 62 * t} ${90 * t},${-10 + 50 * t}`} stroke={mixHex(C.rom, ink, 0.35)} strokeWidth={1.6} fill="none" />)}
  </g>
);

/** Thúng tre (đan mắt cáo). */
export const Basket: React.FC<{ x: number; y: number; s?: number; fill?: 'rice' | 'none' | 'veg' }> = ({ x, y, s = 1, fill = 'none' }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {fill === 'rice' && <ellipse cx={0} cy={-52} rx={66} ry={18} fill={C.diep} stroke={ink} strokeWidth={2.4} />}
    {fill === 'veg' && [[-30, -60], [0, -66], [28, -58], [-12, -54], [16, -50]].map(([cx, cy], i) => <ellipse key={i} cx={cx} cy={cy} rx={20} ry={14} fill={i % 2 ? C.la : '#9DBE5A'} stroke={ink} strokeWidth={2.2} />)}
    <path d="M -72,-52 Q -66,0 0,4 Q 66,0 72,-52 Z" fill="#B99560" stroke={ink} strokeWidth={SW} />
    <clipPath id={`bk${Math.round(x)}${Math.round(y)}`}><path d="M -72,-52 Q -66,0 0,4 Q 66,0 72,-52 Z" /></clipPath>
    <g clipPath={`url(#bk${Math.round(x)}${Math.round(y)})`}>
      {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M ${-90 + i * 14},-60 l 30,70 M ${-60 + i * 14},-60 l -30,70`} stroke={mixHex('#B99560', ink, 0.4)} strokeWidth={1.6} />)}
    </g>
    <ellipse cx={0} cy={-52} rx={72} ry={14} fill="none" stroke={ink} strokeWidth={SW} />
  </g>
);

/** Bầu nậm khô treo dây. */
export const Gourd: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M 0,-60 L 0,-20" stroke={ink} strokeWidth={2} />
    <path d="M -8,-20 Q -20,-6 -12,6 Q -36,20 -30,48 Q -20,70 0,70 Q 20,70 30,48 Q 36,20 12,6 Q 20,-6 8,-20 Z" fill={C.hoe} stroke={ink} strokeWidth={SW} />
    <path d="M -20,40 Q -14,58 0,60" stroke={mixHex(C.hoe, ink, 0.4)} strokeWidth={2} fill="none" />
  </g>
);

/** Cuộn dây thừng treo. */
export const RopeCoil: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={i * 3} cy={30 + i * 2} rx={34 - i * 2} ry={40 - i * 2} fill="none" stroke={ink} strokeWidth={9} />)}
    {[0, 1, 2, 3].map((i) => <ellipse key={`c${i}`} cx={i * 3} cy={30 + i * 2} rx={34 - i * 2} ry={40 - i * 2} fill="none" stroke={C.rom} strokeWidth={5} strokeDasharray="6 3" />)}
  </g>
);

/** Kệ gỗ trên tường với bát đĩa, hũ. (x, y) = mép trái mặt kệ. */
export const Shelf: React.FC<{ x: number; y: number; w?: number }> = ({ x, y, w = 300 }) => (
  <g transform={`translate(${x},${y})`}>
    {[30, w - 30].map((bx) => <path key={bx} d={`M ${bx},0 L ${bx},30 L ${bx + 20},0`} stroke={ink} strokeWidth={5} fill="none" />)}
    {[[40, C.chamLight], [80, C.chamLight], [120, C.diep]].map(([bx, c], i) => (
      <path key={i} d={`M ${bx as number - 22},-2 L ${bx as number + 22},-2 Q ${bx as number + 18},-22 ${bx},-24 Q ${bx as number - 18},-22 ${bx as number - 22},-2 Z`} fill={c as string} stroke={ink} strokeWidth={2.6} transform={`translate(0,${-i * 0})`} />
    ))}
    <path d="M 40,-24 L 40,-24" />
    <g transform={`translate(${w - 80},0)`}><path d="M -20,-2 L 20,-2 L 24,-46 Q 0,-56 -24,-46 Z" fill={C.nauLight} stroke={ink} strokeWidth={2.6} /><rect x={-14} y={-60} width={28} height={10} rx={3} fill={C.son} stroke={ink} strokeWidth={2} /></g>
    <g transform={`translate(${w - 150},0)`}><path d="M -16,-2 L 16,-2 L 14,-36 L -14,-36 Z" fill="#7A6A55" stroke={ink} strokeWidth={2.6} /></g>
    <rect x={0} y={-2} width={w} height={14} fill={C.nau} stroke={ink} strokeWidth={SW * 0.8} />
  </g>
);

/** Chiếu cói trải nền (hoa văn quả trám). (x, y) = tâm. */
export const StrawMat: React.FC<{ x: number; y: number; w?: number; h?: number }> = ({ x, y, w = 600, h = 120 }) => {
  const id = `mat${Math.round(x)}${Math.round(y)}`;
  const poly = `M ${-w / 2 + 40},${-h / 2} L ${w / 2 - 40},${-h / 2} L ${w / 2},${h / 2} L ${-w / 2},${h / 2} Z`;
  return (
    <g transform={`translate(${x},${y})`}>
      <clipPath id={id}><path d={poly} /></clipPath>
      <path d={poly} fill="#D8BF85" stroke={ink} strokeWidth={SW * 0.8} />
      <g clipPath={`url(#${id})`}>
        {Array.from({ length: Math.round(w / 40) + 4 }, (_, i) => <path key={i} d={`M ${-w / 2 - 80 + i * 40},${h / 2} l 60,${-h}`} stroke={C.son} strokeWidth={2} opacity={0.6} />)}
        {Array.from({ length: Math.round(w / 40) + 4 }, (_, i) => <path key={`b${i}`} d={`M ${-w / 2 - 80 + i * 40},${-h / 2} l 60,${h}`} stroke={C.la} strokeWidth={2} opacity={0.5} />)}
        <path d={`M ${-w / 2},${-h / 2 + 12} L ${w / 2},${-h / 2 + 12} M ${-w / 2},${h / 2 - 12} L ${w / 2},${h / 2 - 12}`} stroke={C.sonDeep} strokeWidth={5} />
      </g>
    </g>
  );
};

/** Chổi rơm dựng tường. */
export const Broom: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s}) rotate(-12)`}>
    <path d="M -4,-200 L -4,-70" stroke={ink} strokeWidth={10} /><path d="M -4,-200 L -4,-70" stroke={C.nauLight} strokeWidth={6} />
    <path d="M -10,-72 L 10,-72 L 34,0 L -34,0 Z" fill={C.rom} stroke={ink} strokeWidth={SW} strokeLinejoin="round" />
    {[-20, -8, 4, 16].map((dx) => <path key={dx} d={`M ${dx * 0.3},-66 L ${dx * 1.4},-4`} stroke={mixHex(C.rom, ink, 0.4)} strokeWidth={1.6} />)}
    <path d="M -12,-60 L 12,-60" stroke={C.son} strokeWidth={4} />
  </g>
);

/** Câu đối / thư pháp dọc trên giấy hồng điều, có dấu son (trang trí kiểu tranh). */
export const Calligraphy: React.FC<{ x: number; y: number; text?: string; s?: number; paper?: string }> = ({ x, y, text = '家貧出孝子', s = 1, paper = '#E7C3A0' }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-38} y={0} width={76} height={text.length * 70 + 40} fill={paper} stroke={ink} strokeWidth={3} />
    {text.split('').map((ch, i) => <text key={i} x={0} y={62 + i * 70} textAnchor="middle" fontSize={54} fontWeight={700} fill={ink} fontFamily="serif">{ch}</text>)}
    <rect x={-16} y={text.length * 70 + 6} width={32} height={26} fill={C.son} />
  </g>
);
