// Bối cảnh có phối cảnh 1 điểm tụ + vật liệu + ánh sáng, vẽ hoàn toàn bằng SVG (đặt trong <Stage>).
//
//   const room = makeRoom(useSize(), { back: [520, 170, 1400, 720] });   // tường hậu (x0, y0, x1, y1); điểm tụ mặc định giữa tường
//   <HutRoom room={room} night window="left" />
//   const p = room.floor(0.3, 0.7);   // điểm trên sàn: ngang −1..1 (theo bề rộng tường hậu), độ sâu z (1 = chân tường hậu, nhỏ hơn = gần máy)
//   <Person x={p.x} y={p.y} size={p.s * 1.0} … />          // p.s = tỉ lệ người theo độ sâu
//   <CastShadow room={room} foot={[p.x, p.y]} light={[lampX, lampY]} h={380 * p.s} />
//
// Vật liệu: vách đất trát rơm (mảng loang, sợi rơm, vết nứt, chỗ bong lộ phên), sàn đất nện (vệt lõm, sỏi), kèo tre + mái rạ;
// tối góc nhà (ambient occlusion) bằng linearGradient dọc các đường giao tường.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C, STROKE, mixHex } from './theme';
import { rnd } from './detail';
import type { Size } from './paper';

const ink = C.ink;
const SW = STROKE.outline;
const DET = STROKE.detail;
type P2 = [number, number];
const f1 = (v: number) => v.toFixed(1);
const poly = (pts: P2[]) => `M ${pts.map(([x, y]) => `${f1(x)},${f1(y)}`).join(' L ')} Z`;

export type Room = ReturnType<typeof makeRoom>;
/** Khung phối cảnh của một căn phòng. */
export const makeRoom = (size: Size, o: { back?: [number, number, number, number]; vp?: P2; personH?: number } = {}) => {
  const { W, H, vertical } = size;
  const back = o.back ?? (vertical ? [250, 520, 830, 1180] as [number, number, number, number] : [520, 170, 1400, 720] as [number, number, number, number]);
  const [bx0, by0, bx1, by1] = back;
  const vp: P2 = o.vp ?? [(bx0 + bx1) / 2, by0 + (by1 - by0) * 0.62];
  const hw = (bx1 - bx0) / 2; const bxc = (bx0 + bx1) / 2; const wallH = by1 - by0;
  /** điểm 3D (ngang xn −1..1, cao yn 0..1 theo tường hậu, sâu z) → màn hình */
  const P = (xn: number, yn: number, z: number): P2 => [vp[0] + (bxc + xn * hw - vp[0]) / z, vp[1] + (by1 - yn * wallH - vp[1]) / z];
  /** kéo dài tia từ điểm tụ qua (x, y) ra ngoài khung */
  const ext = ([x, y]: P2, k = 6): P2 => [vp[0] + (x - vp[0]) * k, vp[1] + (y - vp[1]) * k];
  const personH = o.personH ?? wallH * 0.62; // người lớn đứng sát tường hậu cao bao nhiêu px
  return {
    W, H, vertical, back, vp, bx0, by0, bx1, by1, wallH, P, ext,
    /** điểm trên sàn + tỉ lệ người ở độ sâu đó (Person size=1 cao ~420) */
    floor: (xn: number, z: number) => { const [x, y] = P(xn, 0, z); return { x, y, s: personH / 420 / z }; },
    /** z của một điểm sàn có toạ độ y màn hình */
    zAtY: (y: number) => (by1 - vp[1]) / Math.max(1, y - vp[1]),
  };
};

/** Loang màu vách đất: các mảng sáng/tối mờ + sợi rơm + vết nứt, trong một đa giác. */
const MudTexture: React.FC<{ id: string; pts: P2[]; tone: string; seed: number; n?: number; bounds: [number, number, number, number] }> = ({ id, pts, tone, seed, n = 140, bounds }) => {
  const [x0, y0, x1, y1] = bounds;
  return (
    <g>
      <clipPath id={id}><path d={poly(pts)} /></clipPath>
      <g clipPath={`url(#${id})`}>
        {Array.from({ length: 26 }, (_, i) => {
          const cx = x0 + rnd(seed + i) * (x1 - x0); const cy = y0 + rnd(seed + i * 3 + 1) * (y1 - y0);
          return <ellipse key={`b${i}`} cx={cx} cy={cy} rx={40 + rnd(seed + i * 7) * 140} ry={24 + rnd(seed + i * 5) * 80} fill={i % 3 ? mixHex(tone, '#FFF0D0', 0.12) : mixHex(tone, '#1A1218', 0.14)} opacity={0.13} />;
        })}
        {Array.from({ length: n }, (_, i) => {
          const x = x0 + rnd(seed + i * 11) * (x1 - x0); const y = y0 + rnd(seed + i * 13) * (y1 - y0);
          return <path key={i} d={`M ${f1(x)},${f1(y)} l ${f1(6 + rnd(i + seed) * 12)},${f1((rnd(i + seed + 5) - 0.5) * 6)}`} stroke={i % 4 ? mixHex(tone, '#E8CC8A', 0.35) : mixHex(tone, ink, 0.35)} strokeWidth={1.3} opacity={0.7} />;
        })}
      </g>
    </g>
  );
};

/**
 * Trong nhà tranh có phối cảnh góc phòng: 1 tường hậu + 2 tường hông xiên, sàn đất chạy theo tia phối cảnh, kèo tre & xà về điểm tụ,
 * tối góc (AO), cột tre ở 4 góc. `window`: cửa sổ chấn song trên tường hông trái/phải hoặc tường hậu (ánh trăng/nắng rọi vào).
 */
export const HutRoom: React.FC<{ room: Room; night?: boolean; window?: 'left' | 'right' | 'back' | 'none'; door?: 'left' | 'right' | 'none'; props?: boolean; dawn?: number }> = ({ room, night = false, window: win = 'left', door = 'none', props = true, dawn = 0 }) => {
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const { W, H, P, ext, bx0, by0, bx1, by1, vp } = room;
  const wall = night ? '#6E5843' : '#B99A6E';
  const wallSide = mixHex(wall, '#20161A', 0.18);
  const floorC = night ? '#4C3B2D' : '#8A6C4C';
  const roofC = night ? '#2E241C' : '#5E4A34';
  const BL: P2 = [bx0, by1]; const BR: P2 = [bx1, by1]; const TL: P2 = [bx0, by0]; const TR: P2 = [bx1, by0];
  const leftWall: P2[] = [TL, BL, ext(BL), ext(TL)];
  const rightWall: P2[] = [TR, BR, ext(BR), ext(TR)];
  const floorPts: P2[] = [BL, BR, ext(BR), ext(BL)];
  const ceil: P2[] = [TL, TR, ext(TR), ext(TL)];

  // cửa sổ trên tường hông: hình thang phối cảnh (z từ 0.62 → 0.82, cao 0.38 → 0.72)
  const sideWin = (side: -1 | 1) => {
    const z0 = 0.6; const z1 = 0.84; const y0 = 0.36; const y1 = 0.74;
    const q: P2[] = [P(side, y1, z0), P(side, y1, z1), P(side, y0, z1), P(side, y0, z0)];
    return q;
  };
  const winQ = win === 'left' ? sideWin(-1) : win === 'right' ? sideWin(1) : null;
  const backWin: P2[] | null = win === 'back' ? [P(-0.25, 0.72, 1), P(0.25, 0.72, 1), P(0.25, 0.36, 1), P(-0.25, 0.36, 1)] : null;
  const winPts = winQ ?? backWin;
  const sky = night ? (dawn > 0 ? mixHex('#1C2A40', '#C98A5C', dawn) : '#1A2638') : '#E9D7A8';

  return (
    <g>
      <defs>
        <linearGradient id={`aoL${uid}`} gradientUnits="userSpaceOnUse" x1={bx0} y1={0} x2={ext(BL)[0] * 0.25 + bx0 * 0.75} y2={0}>
          <stop offset="0" stopColor="#120C10" stopOpacity={0.55} /><stop offset="1" stopColor="#120C10" stopOpacity={0} />
        </linearGradient>
        <linearGradient id={`aoR${uid}`} gradientUnits="userSpaceOnUse" x1={bx1} y1={0} x2={ext(BR)[0] * 0.25 + bx1 * 0.75} y2={0}>
          <stop offset="0" stopColor="#120C10" stopOpacity={0.55} /><stop offset="1" stopColor="#120C10" stopOpacity={0} />
        </linearGradient>
        <linearGradient id={`aoF${uid}`} gradientUnits="userSpaceOnUse" x1={0} y1={by1} x2={0} y2={by1 + (H - by1) * 0.35}>
          <stop offset="0" stopColor="#120C10" stopOpacity={0.5} /><stop offset="1" stopColor="#120C10" stopOpacity={0} />
        </linearGradient>
        <linearGradient id={`aoB${uid}`} gradientUnits="userSpaceOnUse" x1={0} y1={by0} x2={0} y2={by1}>
          <stop offset="0" stopColor="#120C10" stopOpacity={0.42} /><stop offset="0.3" stopColor="#120C10" stopOpacity={0} /><stop offset="0.85" stopColor="#120C10" stopOpacity={0} /><stop offset="1" stopColor="#120C10" stopOpacity={0.3} />
        </linearGradient>
        <linearGradient id={`fl${uid}`} gradientUnits="userSpaceOnUse" x1={0} y1={by1} x2={0} y2={H}>
          <stop offset="0" stopColor={mixHex(floorC, '#0E0A0C', 0.25)} /><stop offset="1" stopColor={mixHex(floorC, '#FFE2B0', 0.06)} />
        </linearGradient>
      </defs>

      {/* trần mái rạ + kèo tre chạy về điểm tụ + xà ngang theo độ sâu */}
      <path d={poly(ceil)} fill={roofC} />
      <MudTexture id={`rt${uid}`} pts={ceil} tone={roofC} seed={7} n={220} bounds={[-400, -400, W + 400, by0]} />
      {Array.from({ length: 13 }, (_, i) => { const xn = -1.2 + i * 0.2; const a = P(xn, 1, 1); const b = ext(a, 4); return <path key={`r${i}`} d={`M ${f1(a[0])},${f1(a[1])} L ${f1(b[0])},${f1(b[1])}`} stroke={mixHex(C.rom, '#1A1410', night ? 0.55 : 0.3)} strokeWidth={9} />; })}
      {[0.9, 0.72, 0.56, 0.44].map((z, i) => { const a = P(-1, 1.02, z); const b = P(1, 1.02, z); const t = 16 / z; return <g key={`p${i}`}>
        <path d={`M ${f1(a[0] - 300)},${f1(a[1])} L ${f1(b[0] + 300)},${f1(b[1])}`} stroke={ink} strokeWidth={t + 4} />
        <path d={`M ${f1(a[0] - 300)},${f1(a[1])} L ${f1(b[0] + 300)},${f1(b[1])}`} stroke={night ? '#6A5236' : '#9A7A4C'} strokeWidth={t} />
        <path d={`M ${f1(a[0] - 300)},${f1(a[1] - t * 0.25)} L ${f1(b[0] + 300)},${f1(b[1] - t * 0.25)}`} stroke={night ? '#8A6E4A' : '#C6A470'} strokeWidth={t * 0.2} opacity={0.7} />
      </g>; })}

      {/* tường hông */}
      <path d={poly(leftWall)} fill={wallSide} />
      <path d={poly(rightWall)} fill={wallSide} />
      <MudTexture id={`lw${uid}`} pts={leftWall} tone={wallSide} seed={31} bounds={[-400, -200, bx0, H + 200]} n={90} />
      <MudTexture id={`rw${uid}`} pts={rightWall} tone={wallSide} seed={57} bounds={[bx1, -200, W + 400, H + 200]} n={90} />
      <path d={poly(leftWall)} fill={`url(#aoL${uid})`} />
      <path d={poly(rightWall)} fill={`url(#aoR${uid})`} />

      {/* tường hậu */}
      <path d={poly([TL, TR, BR, BL])} fill={wall} />
      <MudTexture id={`bw${uid}`} pts={[TL, TR, BR, BL]} tone={wall} seed={3} bounds={[bx0, by0, bx1, by1]} n={170} />
      {/* chỗ vách bong lộ phên tre */}
      {(() => { const a = P(0.42, 0.5, 1); const w = (bx1 - bx0) * 0.11; const h = (by1 - by0) * 0.14; return <g>
        <path d={`M ${a[0]},${a[1]} q ${w * 0.3},-14 ${w},3 q 10,${h * 0.5} -4,${h} q ${-w * 0.5},12 ${-w},-4 q -10,${-h * 0.5} 4,${-h} Z`} fill={mixHex(wall, ink, 0.3)} stroke={ink} strokeWidth={DET} />
        {Array.from({ length: 4 }, (_, k) => <path key={k} d={`M ${a[0] + 6},${a[1] + 8 + k * (h - 14) / 3} L ${a[0] + w - 6},${a[1] + 8 + k * (h - 14) / 3}`} stroke={C.rom} strokeWidth={4} />)}
      </g>; })()}
      <path d={`M ${P(-0.6, 0.98, 1)[0]},${by0 + 6} l 14,50 l -8,36 l 18,60 M ${P(0.75, 0.96, 1)[0]},${by0 + 10} l -10,40 l 10,40`} stroke={ink} strokeWidth={DET} fill="none" opacity={0.6} />
      <path d={poly([TL, TR, BR, BL])} fill={`url(#aoB${uid})`} />

      {/* cửa sổ chấn song */}
      {winPts && (
        <g>
          <path d={poly(winPts)} fill={sky} />
          {night && dawn < 0.5 && (() => { const c = winPts.reduce((a, p) => [a[0] + p[0] / 4, a[1] + p[1] / 4], [0, 0]); return <circle cx={c[0] + 8} cy={c[1] - 14} r={14 / ((winQ ? 0.72 : 1))} fill="#E8E4D6" opacity={0.85} />; })()}
          {/* hàng tre ngoài cửa */}
          <clipPath id={`wn${uid}`}><path d={poly(winPts)} /></clipPath>
          <g clipPath={`url(#wn${uid})`}>
            {(() => { const lo = Math.max(...winPts.map((p) => p[1])); const x0 = Math.min(...winPts.map((p) => p[0])); const x1 = Math.max(...winPts.map((p) => p[0]));
              return <path d={`M ${x0 - 20},${lo} Q ${x0 + (x1 - x0) * 0.3},${lo - 60} ${x0 + (x1 - x0) * 0.5},${lo - 30} Q ${x0 + (x1 - x0) * 0.8},${lo - 80} ${x1 + 20},${lo - 20} L ${x1 + 20},${lo + 10} L ${x0 - 20},${lo + 10} Z`} fill={night ? '#15201A' : '#6E8A48'} />; })()}
          </g>
          {/* song cửa theo phối cảnh */}
          {[0.2, 0.4, 0.6, 0.8].map((t) => { const a: P2 = [winPts[0][0] + (winPts[1][0] - winPts[0][0]) * t, winPts[0][1] + (winPts[1][1] - winPts[0][1]) * t]; const b: P2 = [winPts[3][0] + (winPts[2][0] - winPts[3][0]) * t, winPts[3][1] + (winPts[2][1] - winPts[3][1]) * t];
            return <g key={t}><path d={`M ${f1(a[0])},${f1(a[1])} L ${f1(b[0])},${f1(b[1])}`} stroke={ink} strokeWidth={11} /><path d={`M ${f1(a[0])},${f1(a[1])} L ${f1(b[0])},${f1(b[1])}`} stroke={night ? '#5A4430' : C.nau} strokeWidth={7} /></g>; })}
          <path d={poly(winPts)} fill="none" stroke={ink} strokeWidth={SW + 6} />
          <path d={poly(winPts)} fill="none" stroke={night ? '#5A4430' : C.nau} strokeWidth={8} />
        </g>
      )}

      {/* cửa ra vào trên tường hông */}
      {door !== 'none' && (() => { const sd = door === 'left' ? -1 : 1; const q: P2[] = [P(sd, 0.82, 0.92), P(sd, 0.82, 0.66), P(sd, 0, 0.66), P(sd, 0, 0.92)];
        return <g><path d={poly(q)} fill={night ? '#0E141E' : '#F0DDB0'} /><path d={poly(q)} fill="none" stroke={ink} strokeWidth={SW + 6} /><path d={poly(q)} fill="none" stroke={C.nau} strokeWidth={8} /></g>; })()}

      {/* sàn đất nện */}
      <path d={poly(floorPts)} fill={`url(#fl${uid})`} />
      <MudTexture id={`fl2${uid}`} pts={floorPts} tone={floorC} seed={91} bounds={[-400, by1, W + 400, H + 400]} n={60} />
      {Array.from({ length: 9 }, (_, i) => { const xn = -1 + i * 0.25; const a = P(xn, 0, 1); const b = ext(a, 5); return <path key={`fr${i}`} d={`M ${f1(a[0])},${f1(a[1])} L ${f1(b[0])},${f1(b[1])}`} stroke={mixHex(floorC, ink, 0.3)} strokeWidth={1.2} opacity={0.35} />; })}
      {Array.from({ length: 40 }, (_, i) => { const z = 0.35 + rnd(i * 3) * 0.62; const xn = -1.3 + rnd(i * 7 + 1) * 2.6; const [x, y] = P(xn, 0, z); return <ellipse key={`pb${i}`} cx={x} cy={y} rx={4 / z} ry={1.8 / z} fill={mixHex(floorC, '#E8D0A0', 0.25)} stroke={mixHex(floorC, ink, 0.5)} strokeWidth={0.8} opacity={0.7} />; })}
      <path d={poly(floorPts)} fill={`url(#aoF${uid})`} />

      {/* đường giao tường + cột tre góc */}
      {[[TL, BL], [TR, BR]].map(([a, b], i) => <path key={`e${i}`} d={`M ${a[0]},${a[1]} L ${b[0]},${b[1]}`} stroke={ink} strokeWidth={2.4} opacity={0.75} />)}
      {[[-1, 1], [1, 1], [-1, 0.5], [1, 0.5]].map(([xn, z], i) => {
        const a = P(xn, 1.05, z); const b = P(xn, 0, z); const w = 16 / z;
        return <g key={`post${i}`}>
          <rect x={a[0] - w / 2} y={a[1] - 40} width={w} height={b[1] - a[1] + 40} fill={night ? '#7A6440' : C.rom} stroke={ink} strokeWidth={SW * Math.min(1.4, 0.8 / z)} />
          <rect x={a[0] - w / 2 + w * 0.12} y={a[1] - 40} width={w * 0.18} height={b[1] - a[1] + 40} fill="#FFE3A8" opacity={0.18} />
          {[0.3, 0.55, 0.8].map((t) => <path key={t} d={`M ${a[0] - w / 2},${a[1] + (b[1] - a[1]) * t} l ${w},0`} stroke={ink} strokeWidth={DET * 1.3 / Math.sqrt(z)} />)}
        </g>;
      })}

      {/* đồ trên tường hậu: kệ bát, câu đối, nón, bầu, thúng */}
      {props && (() => {
        const sh = P(-0.55, 0.62, 1); const shw = (bx1 - bx0) * 0.22;
        const cal = P(0.55, 0.86, 1); const non = P(0.15, 0.72, 1);
        return <g>
          <rect x={sh[0]} y={sh[1]} width={shw} height={9} fill={C.nau} stroke={ink} strokeWidth={DET * 1.4} />
          {[0.15, 0.32, 0.49].map((t, i) => <path key={i} d={`M ${sh[0] + shw * t - 14},${sh[1]} q 14,-18 28,0 Z`} fill={i === 1 ? '#9DAFB8' : '#D8D0C0'} stroke={ink} strokeWidth={DET} />)}
          <path d={`M ${sh[0] + shw * 0.7},${sh[1]} l 4,-30 l 22,0 l 4,30 Z`} fill="#8A4E2E" stroke={ink} strokeWidth={DET} />
          <rect x={cal[0] - 18} y={cal[1]} width={36} height={(by1 - by0) * 0.38} fill="#D8B896" stroke={ink} strokeWidth={DET * 1.2} />
          {Array.from({ length: 4 }, (_, i) => <path key={i} d={`M ${cal[0] - 8},${cal[1] + 22 + i * 30} l 16,0 M ${cal[0]},${cal[1] + 14 + i * 30} l 0,18`} stroke="#3A2A22" strokeWidth={2.4} />)}
          <path d={`M ${non[0] - 42},${non[1] + 26} L ${non[0]},${non[1] - 26} L ${non[0] + 42},${non[1] + 26} Q ${non[0]},${non[1] + 34} ${non[0] - 42},${non[1] + 26} Z`} fill={C.rom} stroke={ink} strokeWidth={DET * 1.4} />
          {[0.4, 0.7].map((t) => <path key={t} d={`M ${non[0] - 42 * t},${non[1] - 26 + 52 * t} Q ${non[0]},${non[1] - 22 + 52 * t} ${non[0] + 42 * t},${non[1] - 26 + 52 * t}`} stroke={mixHex(C.rom, ink, 0.4)} strokeWidth={1.2} fill="none" />)}
        </g>;
      })()}
    </g>
  );
};

/** Chiếu cói trải sàn theo phối cảnh: (xn0, xn1) ngang, (z0 gần, z1 xa). Có sợi cói và viền đỏ. */
export const FloorMat: React.FC<{ room: Room; xn: [number, number]; z: [number, number]; tone?: string }> = ({ room, xn: [a, b], z: [z0, z1], tone = '#C9AE72' }) => {
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const q: P2[] = [room.P(a, 0, z1), room.P(b, 0, z1), room.P(b, 0, z0), room.P(a, 0, z0)];
  const lines = Array.from({ length: 26 }, (_, i) => { const t = (i + 0.5) / 26; const zz = 1 / (1 / z1 + (1 / z0 - 1 / z1) * t); return [room.P(a, 0, zz), room.P(b, 0, zz)]; });
  const border = (t: number) => { const zz = 1 / (1 / z1 + (1 / z0 - 1 / z1) * t); return [room.P(a, 0, zz), room.P(b, 0, zz)]; };
  return (
    <g>
      <clipPath id={`mt${uid}`}><path d={poly(q)} /></clipPath>
      <path d={poly(q)} fill={tone} />
      <g clipPath={`url(#mt${uid})`}>
        {lines.map(([p, r], i) => <path key={i} d={`M ${f1(p[0])},${f1(p[1])} L ${f1(r[0])},${f1(r[1])}`} stroke={mixHex(tone, ink, i % 2 ? 0.18 : 0.3)} strokeWidth={1.2} />)}
        {Array.from({ length: 12 }, (_, i) => { const xn = a + (b - a) * (i / 11); const p = room.P(xn, 0, z1); const r = room.P(xn, 0, z0); return <path key={`v${i}`} d={`M ${f1(p[0])},${f1(p[1])} L ${f1(r[0])},${f1(r[1])}`} stroke={mixHex(tone, '#FFF0C8', 0.3)} strokeWidth={0.9} opacity={0.6} />; })}
        {[0.07, 0.93].map((t) => { const [p, r] = border(t); return <path key={t} d={`M ${f1(p[0])},${f1(p[1])} L ${f1(r[0])},${f1(r[1])}`} stroke={C.son} strokeWidth={4} opacity={0.75} />; })}
      </g>
      <path d={poly(q)} fill="none" stroke={ink} strokeWidth={DET * 1.4} />
    </g>
  );
};

/**
 * Bóng đổ có hướng: từ nguồn sáng `light` (x, y trên màn hình) qua chân `foot` hắt dài trên sàn; nếu chạm chân tường hậu thì gập lên tường.
 * `h` = chiều cao vật (px), `w` = bề ngang bóng ở chân. `k` = độ đậm.
 */
export const CastShadow: React.FC<{ room?: Room; foot: P2; light: P2; h: number; w?: number; k?: number; lampH?: number }> = ({ room, foot, light, h, w = 70, k = 0.42, lampH = 120 }) => {
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const dx = foot[0] - light[0]; const dy = (foot[1] - (light[1] + lampH)) * 2.2; // sàn bị ép dẹt
  const len0 = Math.hypot(dx, dy) || 1; const ux = dx / len0; const uy = dy / len0 * 0.45;
  const L = Math.min(h * 2.6, h * (h / Math.max(40, lampH + 60)) * 0.9 + h * 0.6);
  let tip: P2 = [foot[0] + ux * L, foot[1] + uy * L];
  let up = 0;
  if (room && tip[1] < room.by1 && uy < 0) { const t = (room.by1 - foot[1]) / (uy * L); tip = [foot[0] + ux * L * t, room.by1]; up = L * (1 - t) * 0.55; }
  const nx = -uy; const ny = ux; const nl = Math.hypot(nx, ny) || 1; const px = (nx / nl) * w / 2; const py = (ny / nl) * w / 2;
  const tw = 1.5; // bóng loe ra ở ngọn
  const floorPts: P2[] = [[foot[0] - px, foot[1] - py * 0.4], [foot[0] + px, foot[1] + py * 0.4], [tip[0] + px * tw, tip[1] + py * 0.4 * tw], [tip[0] - px * tw, tip[1] - py * 0.4 * tw]];
  const wallPts: P2[] = up > 0 ? [[tip[0] - px * tw, tip[1]], [tip[0] + px * tw, tip[1]], [tip[0] + px * tw * 1.15 + ux * up * 0.25, tip[1] - up], [tip[0] - px * tw * 1.15 + ux * up * 0.25, tip[1] - up]] : [];
  return (
    <g style={{ mixBlendMode: 'multiply' }} opacity={k}>
      <defs><filter id={`cs${uid}`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={5} /></filter></defs>
      <g filter={`url(#cs${uid})`}>
        <path d={poly(floorPts)} fill="#1A1220" />
        {up > 0 && <path d={poly(wallPts)} fill="#1A1220" />}
        <ellipse cx={foot[0]} cy={foot[1]} rx={w * 0.7} ry={w * 0.16} fill="#1A1220" />
      </g>
    </g>
  );
};

// ---------------- ánh sáng trong SVG (đi theo máy quay) ----------------

/** Tia sáng thể tích (god rays) từ (x, y), góc `angle` (độ, 0 = thẳng xuống). Rung nhẹ. */
export const Rays: React.FC<{ x: number; y: number; angle?: number; width?: number; length?: number; color?: string; k?: number; count?: number; spread?: number }> = ({ x, y, angle = 30, width = 420, length = 1300, color = '#FFE0A3', k = 0.22, count = 5, spread = 1.15 }) => {
  const frame = useCurrentFrame();
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <g style={{ mixBlendMode: 'screen' }} pointerEvents="none">
      <defs>
        <linearGradient id={`ry${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity={k} /><stop offset="0.6" stopColor={color} stopOpacity={k * 0.4} /><stop offset="1" stopColor={color} stopOpacity={0} />
        </linearGradient>
        <filter id={`rb${uid}`} x="-20%" y="-5%" width="140%" height="110%"><feGaussianBlur stdDeviation={10} /></filter>
      </defs>
      <g transform={`translate(${x},${y}) rotate(${-angle})`} filter={`url(#rb${uid})`}>
        {Array.from({ length: count }, (_, i) => {
          const off = (i - (count - 1) / 2) * (width / count) * spread; const rw = (width / count) * (0.55 + (i % 2) * 0.4);
          const pulse = 0.8 + 0.2 * Math.sin(frame / 31 + i * 1.7);
          return <polygon key={i} points={`${off - rw * 0.3},0 ${off + rw * 0.3},0 ${off + rw * 1.1},${length} ${off - rw * 0.7},${length}`} fill={`url(#ry${uid})`} opacity={pulse} />;
        })}
      </g>
    </g>
  );
};

/** Hạt bụi lơ lửng trong vùng (x0, y0, x1, y1), sáng khi nằm trong tia sáng. */
export const Motes: React.FC<{ box: [number, number, number, number]; n?: number; color?: string; k?: number; seed?: number }> = ({ box: [x0, y0, x1, y1], n = 36, color = '#FFE2A8', k = 0.7, seed = 1 }) => {
  const frame = useCurrentFrame();
  return (
    <g style={{ mixBlendMode: 'screen' }}>
      {Array.from({ length: n }, (_, i) => {
        const rx = rnd(i * 12.9 + seed); const ry = rnd(i * 78.2 + seed);
        const px = x0 + rx * (x1 - x0) + Math.sin(frame / (28 + (i % 9)) + i) * 16;
        const span = y1 - y0; const py = y0 + ((((ry * span - frame * (0.25 + (i % 4) * 0.1)) % span) + span) % span);
        const tw = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(frame / 15 + i * 2.1));
        return <circle key={i} cx={px} cy={py} r={1.4 + (i % 3) * 1.1} fill={color} opacity={k * tw} />;
      })}
    </g>
  );
};

/**
 * Đêm đèn dầu: phủ chàm lạnh lên cả khung (giữ chi tiết), khoét túi sáng ấm quanh đèn, quầng hổ phách nhiều tầng, chập chờn.
 * `lights` = [x, y, bán kính, độ sáng]. Đặt SAU cảnh, trong cùng máy quay.
 */
export const LampNight: React.FC<{ lights: [number, number, number, number?][]; dark?: number; tint?: string; warm?: string; flicker?: boolean }> = ({ lights, dark = 0.7, tint = '#0F1726', warm = '#FFB255', flicker = true }) => {
  const frame = useCurrentFrame();
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const fl = (i: number) => (flicker ? 1 + 0.045 * Math.sin(frame / 2.7 + i) + 0.03 * Math.sin(frame / 1.5 + i * 2) : 1);
  return (
    <g pointerEvents="none">
      <defs>
        <radialGradient id={`h${uid}`}><stop offset="0" stopColor="#000" /><stop offset="0.4" stopColor="#000" stopOpacity={0.8} /><stop offset="1" stopColor="#000" stopOpacity={0} /></radialGradient>
        <mask id={`m${uid}`} maskUnits="userSpaceOnUse" x={-3000} y={-3000} width={9000} height={9000}>
          <rect x={-3000} y={-3000} width={9000} height={9000} fill="#fff" />
          {lights.map(([x, y, r, k = 1], i) => <circle key={i} cx={x} cy={y} r={Math.max(1, r * fl(i))} fill={`url(#h${uid})`} opacity={k} />)}
        </mask>
        <radialGradient id={`w${uid}`}>
          <stop offset="0" stopColor="#FFE7B0" stopOpacity={0.7} /><stop offset="0.25" stopColor={warm} stopOpacity={0.32} /><stop offset="0.65" stopColor="#B8541C" stopOpacity={0.1} /><stop offset="1" stopColor="#B8541C" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={-3000} y={-3000} width={9000} height={9000} fill={tint} opacity={dark} mask={`url(#m${uid})`} />
      {lights.map(([x, y, r, k = 1], i) => <circle key={`w${i}`} cx={x} cy={y} r={r * 0.85 * fl(i)} fill={`url(#w${uid})`} opacity={0.8 * k} style={{ mixBlendMode: 'screen' }} />)}
    </g>
  );
};

/** Ngọn lửa đèn dầu to, sống động (cận cảnh): lõi trắng, thân vàng, viền cam, quầng. */
export const Flame: React.FC<{ x: number; y: number; s?: number; k?: number }> = ({ x, y, s = 1, k = 1 }) => {
  const frame = useCurrentFrame();
  const f = 1 + 0.06 * Math.sin(frame / 2.3) + 0.04 * Math.sin(frame / 1.3);
  const lean = Math.sin(frame / 5.1) * 3;
  const gid = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  if (k <= 0.01) return null;
  return (
    <g transform={`translate(${x},${y}) scale(${s * k * f},${s * k * (0.92 + 0.14 * Math.sin(frame / 1.9))})`}>
      {/* quầng tỏa mềm (gradient, không mép cứng) */}
      <defs><radialGradient id={`fl${gid}`}><stop offset="0" stopColor="#FF9A3E" stopOpacity={0.45} /><stop offset="0.5" stopColor="#FF8A2E" stopOpacity={0.16} /><stop offset="1" stopColor="#FF8A2E" stopOpacity={0} /></radialGradient></defs>
      <ellipse cx={0} cy={-24} rx={48} ry={62} fill={`url(#fl${gid})`} />
      <path d={`M ${lean},-58 Q 17,-30 12,-8 Q 0,6 -12,-8 Q -17,-30 ${lean},-58 Z`} fill="#FFB347" stroke="#D2601F" strokeWidth={1.6} />
      <path d={`M ${lean * 0.6},-40 Q 8,-20 5.5,-7 Q 0,0 -5.5,-7 Q -8,-20 ${lean * 0.6},-40 Z`} fill="#FFF3CF" />
      <ellipse cx={0} cy={-4} rx={4} ry={5} fill="#5C7FA8" opacity={0.6} />
    </g>
  );
};
