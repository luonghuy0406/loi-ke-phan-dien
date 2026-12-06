// Cú máy trong SVG: máy quay có chiều sâu (parallax + độ nhoè trường ảnh), nhép miệng theo timing.json, và các cận cảnh chèn (insert).
//
//   <Stage><DepthCam keys={[[0, 1, 960, 540], [90, 1.1, 1000, 560]]}>
//     <Layer depth={0.4} blur={4}> …hậu cảnh xa… </Layer>
//     <Layer> …trung cảnh, nhân vật (tiêu điểm)… </Layer>
//     <Layer depth={1.5} blur={8}> …tiền cảnh sát ống kính (vai người, cỏ)… </Layer>
//   </DepthCam></Stage>
//
//   const talk = useTalk(sc, q);   // 0..1 độ mở miệng đúng từng chữ đang đọc
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C, STROKE, mixHex } from './theme';
import { ease } from './ease';
import { useSize } from './paper';
import { sec, type Cues, type TScene } from './timing';
import { Cel, useLighting, type Lighting } from '../characters/Cel';
import { tube, type V2 } from '../characters/rig';
import { rnd } from './detail';
import { Flame } from './room';

const ink = C.ink;
const SW = STROKE.outline;
const DET = STROKE.detail;

// ---------------- máy quay chiều sâu ----------------
export type CamKey = [number, number, number, number]; // [khung, zoom, cx, cy]
type CamState = { z: number; cx: number; cy: number };
const CamCtx = React.createContext<CamState>({ z: 1, cx: 960, cy: 540 });

const camAt = (keys: CamKey[], frame: number): CamState => {
  const ks = [...keys].sort((a, b) => a[0] - b[0]);
  const io = ease('power2.inOut');
  const at = (j: 1 | 2 | 3) => {
    if (frame <= ks[0][0]) return ks[0][j];
    for (let i = 1; i < ks.length; i++) if (frame <= ks[i][0]) return ks[i - 1][j] + (ks[i][j] - ks[i - 1][j]) * io((frame - ks[i - 1][0]) / Math.max(1, ks[i][0] - ks[i - 1][0]));
    return ks[ks.length - 1][j];
  };
  return { z: at(1), cx: at(2), cy: at(3) };
};

/** Máy quay có độ trôi nhẹ + rung tay (handheld). Các <Layer> bên trong dịch theo độ sâu. */
export const DepthCam: React.FC<{ keys: CamKey[]; drift?: number; handheld?: number; children: React.ReactNode }> = ({ keys, drift = 1, handheld = 0, children }) => {
  const frame = useCurrentFrame();
  const c = camAt(keys, frame);
  const z = c.z * (1 + drift * 0.0025 * (frame / 30));
  const cx = c.cx + handheld * (Math.sin(frame / 23) * 3 + Math.sin(frame / 41) * 2);
  const cy = c.cy + handheld * Math.cos(frame / 29) * 2.2;
  return <CamCtx.Provider value={{ z, cx, cy }}>{children}</CamCtx.Provider>;
};

/** Lớp chiều sâu: depth < 1 xa (chậm, có thể nhoè), 1 = mặt phẳng tiêu điểm, > 1 tiền cảnh (nhanh, nhoè). */
export const Layer: React.FC<{ depth?: number; blur?: number; opacity?: number; children: React.ReactNode }> = ({ depth = 1, blur = 0, opacity, children }) => {
  const { z, cx, cy } = React.useContext(CamCtx);
  const { W, H } = useSize();
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const zz = 1 + (z - 1) * depth;
  const lx = W / 2 + (cx - W / 2) * depth; const ly = H / 2 + (cy - H / 2) * depth;
  return (
    <g opacity={opacity}>
      {blur > 0 && <defs><filter id={`b${uid}`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={blur} /></filter></defs>}
      <g transform={`translate(${W / 2},${H / 2}) scale(${zz.toFixed(4)}) translate(${(-lx).toFixed(1)},${(-ly).toFixed(1)})`} filter={blur > 0 ? `url(#b${uid})` : undefined}>{children}</g>
    </g>
  );
};

// ---------------- nhép miệng ----------------
/** Độ mở miệng 0..1 theo từng chữ trong timing (mỗi tiếng Việt một nhịp mở–khép). `speaker` lọc người nói. */
export function useTalk(sc: TScene, q: Cues, speaker?: string): number {
  const frame = useCurrentFrame();
  const from = sec(sc.start) - q.start; // khung toàn tập của khung cục bộ 0
  const t = (frame + from) / 30;
  let i = 0;
  for (const b of sc.beats) {
    if (speaker && b.speaker && b.speaker !== speaker) { i += b.words.length; continue; }
    for (const w of b.words) {
      i++;
      if (t >= w.start - 0.03 && t <= w.end + 0.02) {
        const p = Math.min(1, Math.max(0, (t - w.start + 0.03) / Math.max(0.08, w.end - w.start + 0.05)));
        const amp = 0.5 + 0.5 * rnd(i * 3.7);
        return Math.pow(Math.sin(p * Math.PI), 0.7) * amp;
      }
    }
  }
  return 0;
}

// ---------------- bàn tay lớn cho cận cảnh ----------------
type HandPose = 'pinch' | 'open' | 'grip';
/**
 * Bàn tay cận cảnh (to, nhiều chi tiết: đốt ngón, móng, gân, nếp da). Gốc (0,0) = đầu ngón trỏ (pinch/open) hoặc tâm nắm (grip);
 * cổ tay ở phía trên (y âm). `thin` = tay gầy xương (người nghèo, người già). `sleeve` = màu ống tay áo (bỏ trống = tay trần).
 */
export const BigHand: React.FC<{ x: number; y: number; s?: number; rot?: number; pose?: HandPose; skin?: string; sleeve?: string; trim?: string; thin?: boolean; light?: Partial<Lighting>; flip?: boolean }> = ({ x, y, s = 1, rot = 0, pose = 'pinch', skin = C.da, sleeve, trim = '#CDBB98', thin = true, light, flip }) => {
  const Lg = useLighting(x, light);
  const L2: Lighting = flip ? { ...Lg, key: (-Lg.key) as -1 | 1 } : Lg;
  const crease = mixHex(skin, ink, 0.45);
  const nail = mixHex(skin, '#F6E6DA', 0.45);
  const line = (d: string, o = 0.85, w: number = DET) => <path d={d} stroke={crease} strokeWidth={w} fill="none" strokeLinecap="round" opacity={o} />;
  /** ngón tay thon a → b (khớp) → c, rộng w0 → w1 */
  const fing = (a: V2, b: V2, c: V2, w0: number, w1: number) => tube(a, b, c, (t) => w0 + (w1 - w0) * t, 12);
  const nailAt = (b: V2, c: V2, w: number, key: string) => {
    const ang = Math.atan2(c[1] - b[1], c[0] - b[0]);
    return (
      <g key={key} transform={`translate(${c[0] - Math.cos(ang) * 7},${c[1] - Math.sin(ang) * 7}) rotate(${(ang * 180) / Math.PI - 90})`}>
        <path d={`M ${-w * 0.3},-5 Q 0,-8 ${w * 0.3},-5 L ${w * 0.28},5 Q 0,8 ${-w * 0.28},5 Z`} fill={nail} stroke={crease} strokeWidth={1} />
      </g>
    );
  };
  // ống tay áo dài tràn khỏi khung (không bao giờ lộ mép cắt), vẽ SAU bàn tay để gấu áo phủ lên cổ tay
  const sleeveEl = sleeve && (
    <g>
      <Cel d="M -84,-1500 L 86,-1500 L 74,-240 Q 0,-222 -68,-240 Z" fill={sleeve} light={L2} off={18} rimW={3}>
        <path d="M -44,-1400 Q -30,-700 -46,-250 M 32,-1400 Q 46,-700 28,-246" stroke={mixHex(sleeve, ink, 0.5)} strokeWidth={DET} fill="none" />
      </Cel>
      <path d="M -68,-246 Q 0,-226 74,-246" stroke={ink} strokeWidth={14} fill="none" strokeLinecap="round" />
      <path d="M -68,-246 Q 0,-226 74,-246" stroke={trim} strokeWidth={9} fill="none" strokeLinecap="round" />
    </g>
  );
  // tay trần: cẳng tay dài, nở dần về khuỷu, luôn tràn khỏi khung (không lộ mép cắt)
  const top = sleeve ? -700 : -1700; const fl = sleeve ? 0 : 22;
  const wristD = thin ? `M ${-36 - fl},${top} L ${34 + fl},${top} L 40,-186 L -42,-186 Z` : `M ${-46 - fl},${top} L ${44 + fl},${top} L 50,-180 L -52,-180 Z`;
  const T = `translate(${x},${y}) rotate(${rot}) scale(${flip ? -s : s},${s})`;
  if (pose === 'grip') {
    // nắm quanh cán dọc (x = 0): mu bàn tay + bốn ngón cuộn (ngón trỏ to nhất, ngón út nhỏ nhất) + ngón cái vắt chéo — một khối liền
    const rows: [number, number, number, number][] = [[-110, 15, -60, 56], [-81, 15, -60, 55], [-53, 14, -57, 52], [-27, 12, -52, 46]];
    const rowD = ([yy, h, x0, x1]: [number, number, number, number]) => `M ${x0},${yy - h} Q ${x0 - 8},${yy} ${x0 + 4},${yy + h} L ${x1 - 6},${yy + h} Q ${x1 + 8},${yy + 2} ${x1 - 4},${yy - h} Z`;
    const backD = thin ? `M ${-44 - fl},${top} L ${36 + fl},${top} Q 46,-200 46,-122 L -50,-118 Q -50,-200 ${-44 - fl},${top} Z` : `M ${-54 - fl},${top} L ${46 + fl},${top} Q 58,-200 56,-122 L -58,-118 Q -60,-200 ${-54 - fl},${top} Z`;
    const thumbD = fing([-48, -160], [-60, -112], [8, -92], 30, 22);
    return (
      <g transform={T}>
        <Cel d={[backD, ...rows.map(rowD), thumbD]} fill={skin} light={L2} off={12} rimW={3} sw={SW}>
          {line('M -18,-250 Q -8,-200 -14,-150 M 12,-250 Q 18,-200 10,-152', 0.55)}
          {rows.slice(1).map(([yy, h, x0, x1], i) => line(`M ${x0 + 6},${yy - h - 1} Q ${(x0 + x1) / 2},${yy - h + 3} ${x1 - 8},${yy - h - 2}`, 0.9, DET * 1.2))}
          {rows.map(([yy, , , x1], i) => line(`M ${x1 - 26},${yy - 6} q 6,-4 12,0`, 0.7))}
          {line('M -56,-100 Q -28,-78 12,-80', 0.95, DET * 1.4)}{line('M -2,-102 q 8,2 10,12', 0.8)}
        </Cel>
        {rows.map(([yy, h, , x1], i) => <path key={i} d={`M ${x1 - 2},${yy - h * 0.6} q 6,${h * 0.6} 0,${h * 1.2}`} stroke={nail} strokeWidth={4} fill="none" strokeLinecap="round" />)}
        {sleeveEl}
      </g>
    );
  }
  // pinch / open: bàn tay chúc xuống (nhìn mu bàn tay), cổ tay – mu – các ngón là MỘT khối liền
  const open = pose === 'open';
  const palmD = thin ? 'M -46,-200 C -58,-150 -56,-104 -40,-80 L 34,-72 C 52,-100 56,-150 44,-200 Z' : 'M -52,-200 C -64,-150 -62,-100 -44,-76 L 38,-68 C 58,-100 62,-150 50,-200 Z';
  // [gốc, khớp, đầu, rộng gốc, rộng đầu]: dài nhất ngón giữa, rồi trỏ ≈ áp út, ngắn nhất ngón út
  type F = [V2, V2, V2, number, number];
  const fingers: F[] = open
    ? [[[24, -88], [27, -40], [21, 2], 21, 16], [[4, -86], [4, -26], [0, 20], 21, 16], [[-16, -86], [-19, -34], [-22, 4], 20, 15], [[-36, -92], [-41, -54], [-44, -22], 17, 13]]
    : [[[24, -88], [30, -44], [14, -4], 21, 17], [[4, -92], [2, -56], [12, -42], 21, 18], [[-16, -92], [-18, -60], [-8, -50], 20, 17], [[-34, -96], [-38, -70], [-28, -62], 17, 15]];
  const thumb: F = open ? [[-42, -132], [-52, -84], [-58, -44], 24, 18] : [[-42, -132], [-36, -58], [-4, -12], 24, 19];
  const parts = [wristD, palmD, ...fingers.map(([a, b, c, w0, w1]) => fing(a, b, c, w0, w1)), fing(thumb[0], thumb[1], thumb[2], thumb[3], thumb[4])];
  return (
    <g transform={T}>
      <Cel d={parts} fill={skin} light={L2} off={11} rimW={3} sw={SW}>
        {/* gân cổ tay + xương bàn tay */}
        {line('M -14,-250 Q -10,-220 -16,-196 M 10,-250 Q 14,-222 8,-196', 0.5)}
        {thin && line('M -30,-180 L -26,-110 M -8,-184 L -6,-104 M 14,-182 L 12,-104', 0.45)}
        {/* ranh các ngón (chỉ nét mảnh bên trong, không viền kín) */}
        {fingers.slice(1).map(([a, b], i) => line(`M ${a[0] + 10},${a[1] + 4} Q ${b[0] + 10},${(a[1] + b[1]) / 2} ${b[0] + 9},${b[1] + (open ? 12 : 6)}`, 0.8))}
        {line(`M ${thumb[0][0] + 12},${thumb[0][1] + 10} Q ${thumb[1][0] + 16},${thumb[1][1]} ${thumb[2][0] + (open ? 12 : 4)},${thumb[2][1] - 14}`, 0.7)}
        {/* nếp đốt ngón */}
        {[...fingers, thumb].map(([, b], i) => line(`M ${b[0] - 7},${b[1] + 2} q 7,-4 14,0`, 0.75))}
        {line('M -40,-118 Q -10,-104 30,-116', 0.6)}
      </Cel>
      {[...fingers.filter((_, i) => open || i === 0), thumb].map(([, b, c, , w1], i) => nailAt(b, c, w1, `n${i}`))}
      {sleeveEl}
    </g>
  );
};

/** Đồng xu lỗ vuông lớn (cận cảnh): mặt đồng có chữ, vành, lỗ vuông, cạnh dày, vết xỉn. `tilt` 0 = nằm, 1 = dựng. */
export const BigCoin: React.FC<{ x: number; y: number; r?: number; tilt?: number; rot?: number; light?: Partial<Lighting>; seed?: number }> = ({ x, y, r = 40, tilt = 0.3, rot = 0, light, seed = 1 }) => {
  const Lg = useLighting(x, light);
  const ry = r * (0.3 + 0.7 * tilt); const edge = r * 0.16 * (1 - tilt * 0.6);
  const face = '#B98A3E'; const faceH = '#E6C477'; const faceD = '#7A5622';
  const chars = ['通', '寶', '元', '天'];
  return (
    <g transform={`translate(${x},${y}) rotate(${rot})`}>
      <ellipse cx={0} cy={edge} rx={r} ry={ry} fill={faceD} stroke={ink} strokeWidth={DET * 1.4} />
      <ellipse cx={0} cy={0} rx={r} ry={ry} fill={face} stroke={ink} strokeWidth={DET * 1.4} />
      <ellipse cx={Lg.key * r * 0.18} cy={-ry * 0.18} rx={r * 0.7} ry={ry * 0.62} fill={faceH} opacity={0.5} />
      <ellipse cx={0} cy={0} rx={r * 0.84} ry={ry * 0.84} fill="none" stroke={faceD} strokeWidth={DET * 1.2} />
      <rect x={-r * 0.2} y={-ry * 0.2} width={r * 0.4} height={ry * 0.4} fill="#2A1C14" stroke={faceD} strokeWidth={DET} />
      <rect x={-r * 0.28} y={-ry * 0.28} width={r * 0.56} height={ry * 0.56} fill="none" stroke={faceD} strokeWidth={DET} />
      {tilt > 0.25 && chars.map((ch, i) => { const a = (i * Math.PI) / 2; return <text key={i} x={Math.sin(a) * r * 0.56} y={-Math.cos(a) * ry * 0.56 + ry * 0.1} fontSize={r * 0.26} textAnchor="middle" fill="#5A3E18" transform={`scale(1,${(ry / r).toFixed(3)})`} style={{ transformOrigin: '0 0' }} opacity={0.8}>{ch}</text>; })}
      {Array.from({ length: 4 }, (_, i) => <circle key={i} cx={(rnd(seed + i) - 0.5) * r * 1.3} cy={(rnd(seed + i * 3) - 0.5) * ry * 1.2} r={r * 0.05} fill="#5E7A5A" opacity={0.5} />)}
      <path d={`M ${-r * 0.7},${-ry * 0.5} Q ${-r * 0.1},${-ry * 0.95} ${r * 0.5},${-ry * 0.7}`} stroke="#FFF0C0" strokeWidth={DET * 1.3} fill="none" opacity={0.7} strokeLinecap="round" />
    </g>
  );
};

/** Chồng xu cận cảnh: `n` đồng, xếp lệch tự nhiên. (x, y) = đáy chồng. */
export const BigCoinStack: React.FC<{ x: number; y: number; n: number; r?: number; seed?: number }> = ({ x, y, n, r = 40, seed = 3 }) => (
  <g>
    <ellipse cx={x - 14} cy={y + r * 0.3} rx={r * 1.5} ry={r * 0.42} fill="#120C10" opacity={0.35} />
    {Array.from({ length: Math.max(0, Math.round(n)) }, (_, i) => <BigCoin key={i} x={x + (rnd(seed + i) - 0.5) * r * 0.25} y={y - i * r * 0.2} r={r} tilt={0.3} seed={seed + i} />)}
  </g>
);

/** Nền chiếu cói cận cảnh (nhìn chếch từ trên): sợi đan chéo, viền dệt đỏ, sợi xổ. */
export const MatCloseup: React.FC<{ tone?: string; y0?: number }> = ({ tone = '#C2A468', y0 = 0 }) => {
  const { W, H } = useSize();
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <g>
      <defs>
        <pattern id={`wv${uid}`} width={36} height={36} patternUnits="userSpaceOnUse" patternTransform="rotate(-8) scale(1,0.7)">
          <rect width={36} height={36} fill={tone} />
          <path d="M 0,4 L 18,4 M 18,22 L 36,22" stroke={mixHex(tone, '#FFF0C8', 0.35)} strokeWidth={7} strokeLinecap="round" />
          <path d="M 4,18 L 4,36 M 22,0 L 22,18" stroke={mixHex(tone, ink, 0.18)} strokeWidth={7} strokeLinecap="round" />
          <path d="M 0,9 L 18,9 M 18,27 L 36,27 M 9,18 L 9,36 M 27,0 L 27,18" stroke={mixHex(tone, ink, 0.4)} strokeWidth={1} />
        </pattern>
        <linearGradient id={`mg${uid}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#120C10" stopOpacity={0.55} /><stop offset="0.45" stopColor="#120C10" stopOpacity={0} /></linearGradient>
      </defs>
      <rect x={-200} y={y0 === 0 ? -200 : y0} width={W + 400} height={H + 400} fill={`url(#wv${uid})`} />
      <path d={`M -200,${y0 + H * 0.82} Q ${W / 2},${y0 + H * 0.78} ${W + 200},${y0 + H * 0.84}`} stroke={C.son} strokeWidth={22} fill="none" opacity={0.7} />
      <path d={`M -200,${y0 + H * 0.86} Q ${W / 2},${y0 + H * 0.82} ${W + 200},${y0 + H * 0.88}`} stroke={mixHex(C.son, ink, 0.4)} strokeWidth={4} fill="none" opacity={0.7} />
      {Array.from({ length: 22 }, (_, i) => <path key={i} d={`M ${rnd(i) * W},${y0 + rnd(i + 4) * H} q ${10 + rnd(i * 2) * 20},${-6 + rnd(i * 3) * 12} ${20 + rnd(i * 5) * 30},${rnd(i * 7) * 10}`} stroke={mixHex(tone, '#FFF0C8', 0.4)} strokeWidth={2} fill="none" opacity={0.6} />)}
      <rect x={-200} y={y0 === 0 ? -200 : y0} width={W + 400} height={H + 400} fill={`url(#mg${uid})`} />
    </g>
  );
};

/** Cận cảnh đèn dầu: đĩa đất nung, dầu, bấc; lửa bùng lên theo `lit` 0..1; khói mảnh. (x, y) = tâm đĩa. */
export const LampCloseup: React.FC<{ x: number; y: number; s?: number; lit?: number }> = ({ x, y, s = 1, lit = 1 }) => {
  const frame = useCurrentFrame();
  const Lg = useLighting(x, { key: 1, rimK: 0.3 + 0.7 * lit, rim: '#FFC673' });
  const clay = '#9A5530';
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      {/* chân đèn gỗ tiện */}
      <Cel d="M -60,40 Q -52,90 -30,110 L -26,300 L 26,300 L 30,110 Q 52,90 60,40 Z" fill="#6E4A30" light={Lg} off={14} rimW={3}>
        {[150, 190, 230].map((yy) => <path key={yy} d={`M -28,${yy} Q 0,${yy + 8} 28,${yy}`} stroke="#3A2618" strokeWidth={DET} fill="none" />)}
      </Cel>
      {/* đĩa đèn */}
      <Cel d="M -170,0 Q -150,62 0,66 Q 150,62 170,0 Z" fill={clay} light={Lg} off={16} rimW={3.5}>
        <path d="M -140,24 Q 0,44 140,24" stroke={mixHex(clay, '#FFD8A8', 0.3)} strokeWidth={DET} fill="none" />
        {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={-120 + i * 30} cy={30 + rnd(i) * 14} r={2} fill={mixHex(clay, ink, 0.4)} />)}
      </Cel>
      <ellipse cx={0} cy={0} rx={170} ry={32} fill="#6A3A20" stroke={ink} strokeWidth={SW} />
      <ellipse cx={-6} cy={2} rx={146} ry={23} fill="#8C6A28" />
      <ellipse cx={-6} cy={2} rx={146} ry={23} fill="#FFD27A" opacity={0.35 * lit} />
      {/* phản chiếu lửa trên mặt dầu */}
      <ellipse cx={120} cy={4} rx={36 * lit} ry={6 * lit} fill="#FFE8B0" opacity={0.6 * lit} />
      {/* bấc vắt qua miệng đĩa */}
      <path d="M 40,6 Q 110,-6 150,-34" stroke={ink} strokeWidth={14} fill="none" strokeLinecap="round" />
      <path d="M 40,6 Q 110,-6 150,-34" stroke="#E8DCC0" strokeWidth={9} fill="none" strokeLinecap="round" />
      <path d="M 146,-30 L 156,-40" stroke="#2A1A12" strokeWidth={10} strokeLinecap="round" />
      <Flame x={156} y={-40} s={2.6} k={lit} />
      {lit > 0.2 && <path d={`M 156,${-220} q ${10 + Math.sin(frame / 7) * 8},-40 0,-80 q -12,-40 4,-80`} stroke="#D8D0C4" strokeWidth={3} fill="none" opacity={0.18 * lit} />}
    </g>
  );
};

/** Lưỡi rìu + cán gỗ (cận cảnh): vân gỗ, vết sứt lưỡi, nêm sắt. Cán dọc qua (x, y), lưỡi ở dưới. */
export const AxeCloseup: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => {
  const Lg = useLighting(x);
  const wood = '#8A5E3A';
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
      <Cel d="M -22,-520 L 22,-520 L 26,420 L -26,420 Z" fill={wood} light={Lg} off={14} rimW={3}>
        {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M ${-16 + i * 4},-520 Q ${-12 + i * 4 + (rnd(i) - 0.5) * 10},0 ${-18 + i * 4.4},420`} stroke={mixHex(wood, ink, i % 2 ? 0.25 : 0.4)} strokeWidth={1.2} fill="none" />)}
        {[-300, 60, 260].map((yy) => <ellipse key={yy} cx={4} cy={yy} rx={6} ry={14} fill="none" stroke={mixHex(wood, ink, 0.45)} strokeWidth={1.4} />)}
      </Cel>
      <Cel d="M -30,360 L 30,360 L 150,330 Q 190,420 150,520 L 30,480 L -30,480 Z" fill="#7E878C" light={Lg} off={18} rimW={4}>
        <path d="M 150,330 Q 190,420 150,520 L 130,512 Q 166,420 132,338 Z" fill="#C9D0D2" />
        <path d="M 160,380 l -8,6 M 168,440 l -10,4" stroke={ink} strokeWidth={DET} />
        <rect x={-26} y={380} width={52} height={80} fill="#5C6468" />
      </Cel>
    </g>
  );
};

/** Khói nén nhang: dải khói uốn lượn bốc lên, mảnh dần và tan. (x, y) = gốc khói. */
export const Smoke: React.FC<{ x: number; y: number; h?: number; k?: number; seed?: number; w?: number }> = ({ x, y, h = 600, k = 1, seed = 1, w = 3 }) => {
  const frame = useCurrentFrame();
  const pts: V2[] = Array.from({ length: 18 }, (_, i) => {
    const t = i / 17; const yy = y - t * h;
    return [x + Math.sin(frame / 22 + t * 7 + seed) * (6 + t * 60) + Math.sin(frame / 37 + t * 3 + seed * 2) * t * 40, yy];
  });
  const d = `M ${pts.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(' L ')}`;
  return (
    <g style={{ mixBlendMode: 'screen' }}>
      <path d={d} stroke="#D9D4CC" strokeWidth={w * 6} fill="none" opacity={0.06 * k} strokeLinecap="round" />
      <path d={d} stroke="#E8E2D8" strokeWidth={w} fill="none" opacity={0.45 * k} strokeLinecap="round" strokeDasharray={`${h * 0.7} ${h}`} />
    </g>
  );
};

/** Cận bát hương: bát gốm men lam, tro, ba nén nhang đầu đỏ cháy, khói bốc. (x, y) = đáy bát. */
export const IncenseCloseup: React.FC<{ x: number; y: number; s?: number; smoke?: number }> = ({ x, y, s = 1, smoke = 1 }) => {
  const frame = useCurrentFrame();
  const Lg = useLighting(x);
  const glaze = '#6E8A96';
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      {[-46, 0, 44].map((dx, i) => (
        <g key={i} transform={`rotate(${(i - 1) * 7} ${dx},-150)`}>
          <path d={`M ${dx},-150 L ${dx},-560`} stroke={ink} strokeWidth={11} strokeLinecap="round" />
          <path d={`M ${dx},-150 L ${dx},-440`} stroke="#C2452E" strokeWidth={7} />
          <path d={`M ${dx},-440 L ${dx},-556`} stroke="#8A6A4A" strokeWidth={6} />
          <circle cx={dx} cy={-560} r={6 + Math.sin(frame / 3 + i) * 1.2} fill="#FF7A3A" />
          <circle cx={dx} cy={-560} r={18} fill="#FF9A4A" opacity={0.25} />
          <Smoke x={dx} y={-566} h={700} k={smoke} seed={i * 2.3} />
        </g>
      ))}
      <Cel d="M -200,-160 Q -196,-20 -110,0 L 110,0 Q 196,-20 200,-160 Z" fill={glaze} light={Lg} off={22} rimW={4}>
        <path d="M -170,-110 Q 0,-80 170,-110 M -150,-60 Q 0,-36 150,-60" stroke="#E6E2D4" strokeWidth={3} fill="none" opacity={0.7} />
        {[-120, -40, 40, 120].map((cx) => <path key={cx} d={`M ${cx - 16},-90 q 16,-20 32,0 q -16,16 -32,0`} stroke="#2F4A66" strokeWidth={2.5} fill="none" />)}
      </Cel>
      <ellipse cx={0} cy={-160} rx={200} ry={30} fill="#3A2E28" stroke={ink} strokeWidth={SW} />
      <ellipse cx={0} cy={-156} rx={180} ry={22} fill="#9A9288" />
      {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={-150 + rnd(i) * 300} cy={-160 + rnd(i + 4) * 12} r={2 + rnd(i * 3) * 3} fill="#6A645C" />)}
    </g>
  );
};

/** Cận bát cơm trắng bốc hơi + đôi đũa tre. (x, y) = đáy bát. */
export const BowlCloseup: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const Lg = useLighting(x);
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <ellipse cx={0} cy={6} rx={240} ry={34} fill="#120C10" opacity={0.35} />
      <Cel d="M -230,-180 Q -220,-30 -90,0 L 90,0 Q 220,-30 230,-180 Z" fill="#D8CFBE" light={Lg} off={24} rimW={4}>
        <path d="M -214,-130 Q 0,-96 214,-130" stroke="#4E6E8E" strokeWidth={6} fill="none" />
        <path d="M -200,-110 Q 0,-78 200,-110" stroke="#4E6E8E" strokeWidth={2} fill="none" />
      </Cel>
      <ellipse cx={0} cy={-180} rx={230} ry={40} fill="#E9E2D2" stroke={ink} strokeWidth={SW} />
      <path d="M -200,-182 Q -120,-260 0,-262 Q 120,-260 200,-182 Q 0,-150 -200,-182 Z" fill="#FBF7EC" stroke={ink} strokeWidth={DET} />
      {Array.from({ length: 46 }, (_, i) => { const a = rnd(i) * Math.PI; const r = rnd(i + 7) * 180; return <ellipse key={i} cx={Math.cos(a) * r} cy={-190 - Math.sin(a) * r * 0.36} rx={7} ry={3.4} transform={`rotate(${rnd(i * 3) * 180} ${Math.cos(a) * r} ${-190 - Math.sin(a) * r * 0.36})`} fill="#FFFFFF" stroke="#CFC6B2" strokeWidth={1} />; })}
      {[0, 1, 2].map((i) => <Smoke key={i} x={-60 + i * 60} y={-250} h={340} k={0.8} seed={i * 1.7} w={6} />)}
      <path d="M 120,-300 L 330,-120 M 150,-312 L 352,-136" stroke={ink} strokeWidth={13} strokeLinecap="round" />
      <path d="M 120,-300 L 330,-120 M 150,-312 L 352,-136" stroke="#C9A86A" strokeWidth={8} strokeLinecap="round" />
    </g>
  );
};

/** Cận tờ cáo thị dán vách đình: tiêu đề, cột chữ, danh sách nhà; `mark` 0..1 vòng son khoanh tên nhà `ring`. (x, y) = tâm. */
export const NoticeCloseup: React.FC<{ x: number; y: number; s?: number; mark?: number; ring?: number }> = ({ x, y, s = 1, mark = 0, ring = 3 }) => {
  const Lg = useLighting(x);
  const names = ['Nguyễn gia', 'Trần gia', 'Phạm gia', 'Lý gia', 'Đỗ gia'];
  const ry = -14 + ring * 74 + 9; // giữa dòng chữ thứ `ring`
  const C2 = 2 * Math.PI * 150;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <Cel d="M -330,-430 L 320,-440 L 334,430 L -320,440 Z" fill="#E4D4AE" light={Lg} off={20} rimW={3}>
        {Array.from({ length: 30 }, (_, i) => <path key={i} d={`M ${-320 + rnd(i) * 640},${-430 + rnd(i + 5) * 860} q 20,6 40,0`} stroke="#C8B68C" strokeWidth={2} fill="none" />)}
        <path d="M -330,-430 L 320,-440 L 334,430 L -320,440 Z" fill="none" stroke="#A88E62" strokeWidth={14} opacity={0.35} />
      </Cel>
      <text x={0} y={-310} textAnchor="middle" fontFamily="'Noto Serif TC', serif" fontWeight={900} fontSize={96} fill="#7A261B">告 示</text>
      <path d="M -250,-270 L 250,-274" stroke="#7A261B" strokeWidth={4} />
      {Array.from({ length: 4 }, (_, i) => <path key={i} d={`M -250,${-226 + i * 34} L ${210 - (i % 2) * 70},${-228 + i * 34}`} stroke="#4A3A2A" strokeWidth={9} strokeDasharray="22 10 8 12" opacity={0.75} />)}
      {names.map((n, i) => (
        <g key={n}>
          <text x={-120} y={-14 + i * 74} fontFamily="'Alegreya', serif" fontWeight={700} fontSize={50} fill="#2A2018">{n}</text>
          <path d={`M -220,${-30 + i * 74} l 40,0`} stroke="#4A3A2A" strokeWidth={6} />
        </g>
      ))}
      {mark > 0 && <ellipse cx={-10} cy={ry - 26} rx={150} ry={42} fill="none" stroke="#B0281C" strokeWidth={10} strokeLinecap="round" strokeDasharray={`${C2 * 0.75 * mark} ${C2}`} transform={`rotate(-6 -10 ${ry - 26})`} opacity={0.92} />}
      <rect x={180} y={300} width={100} height={100} fill="none" stroke="#B0281C" strokeWidth={8} />
      <text x={230} y={368} textAnchor="middle" fontFamily="'Noto Serif TC', serif" fontSize={50} fill="#B0281C">印</text>
    </g>
  );
};

/** Con rắn bò trên đất, `t` 0..1 tiến lên; `away` 0..1 quay đầu né đi. (x, y) = đầu rắn lúc bắt đầu. */
export const Snake: React.FC<{ x: number; y: number; s?: number; t?: number; away?: number }> = ({ x, y, s = 1, t = 0, away = 0 }) => {
  const frame = useCurrentFrame();
  const pts: V2[] = Array.from({ length: 16 }, (_, i) => {
    const u = i / 15; const ph = frame / 4 - u * 9;
    const dir = away; // quay về sau
    return [x + t * 260 - u * 320 * (1 - dir * 1.6) - dir * 140, y + Math.sin(ph) * 18 * (1 - u * 0.3) + dir * u * 40];
  });
  const d = tube(pts[0], pts[7], pts[15], (u) => 26 - u * 20, 20);
  return (
    <g transform={`translate(${x},${y}) scale(${s}) translate(${-x},${-y})`}>
      <ellipse cx={pts[7][0]} cy={y + 22} rx={180} ry={12} fill="#0C0E10" opacity={0.35} />
      <path d={d} fill="#4A5A2E" stroke={ink} strokeWidth={SW * 0.8} strokeLinejoin="round" />
      <path d={d} fill="none" stroke="#7A8A4A" strokeWidth={2} strokeDasharray="6 10" opacity={0.6} />
      <circle cx={pts[0][0] + 6} cy={pts[0][1] - 6} r={3} fill="#E8D070" />
    </g>
  );
};

/** Bó củi đặt nằm trên đất (cành buộc lạt). (x, y) = tâm đáy. */
export const FirewoodBundle: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const Lg = useLighting(x);
  const logs = [[-6, -26], [-4, -58], [4, -88], [-10, -118], [2, -148]];
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <ellipse cx={0} cy={6} rx={300} ry={22} fill="#120C10" opacity={0.3} />
      {logs.map(([dx, yy], i) => (
        <g key={i}>
          <Cel d={`M ${-280 + dx},${yy - 16} L ${270 + dx},${yy - 18} L ${270 + dx},${yy + 16} L ${-280 + dx},${yy + 16} Z`} fill={i % 2 ? '#7A5232' : '#8A6040'} light={Lg} off={8} rimW={2} sw={SW * 0.8}>
            <path d={`M ${-200 + dx},${yy - 4} q 60,-6 120,0 M ${40 + dx},${yy + 4} q 70,4 140,0`} stroke="#4E3420" strokeWidth={DET} fill="none" />
          </Cel>
          <ellipse cx={270 + dx} cy={yy - 1} rx={10} ry={17} fill="#C9A274" stroke={ink} strokeWidth={DET * 1.3} />
          <ellipse cx={270 + dx} cy={yy - 1} rx={4} ry={7} fill="none" stroke="#8A6040" strokeWidth={1.2} />
        </g>
      ))}
      {[-130, 140].map((bx) => <path key={bx} d={`M ${bx},-170 q 10,90 0,186`} stroke={ink} strokeWidth={16} fill="none" />)}
      {[-130, 140].map((bx) => <path key={`b${bx}`} d={`M ${bx},-170 q 10,90 0,186`} stroke={C.son} strokeWidth={10} fill="none" />)}
    </g>
  );
};
