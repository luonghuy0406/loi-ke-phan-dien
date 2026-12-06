// Phông & đạo cụ làng quê Bắc Bộ kiểu tranh Đông Hồ. Toạ độ khung 1920×1080; (x, y) của đạo cụ = điểm chạm đất.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C, STROKE } from './theme';
import { Pigment, useSize } from './paper';
import { Person } from '../characters/Person';
import { rnd, Shrine, DirtPath, Mountains, BambooHedge, RiceField, Stork, Birds, ScrollCloud, ArecaPalm, Haystack, WaterUrn, Mortar, Fence, Grass, Ground, NonLa, Basket, Gourd, RopeCoil, Shelf, Broom, Calligraphy, StrawMat } from './detail';
export { StrawMat };
import { mixHex } from './theme';

const ink = C.ink;
const SW = STROKE.regular;

// ---------------- nội thất nhà tranh ----------------

/** Trong nhà tranh: vách đất trát rơm (lộ phên tre chỗ bong), kèo tre, mái rạ, nền đất có sỏi;
 *  kệ bát, nón lá, bầu nậm, cuộn thừng, thúng gạo, chum, chổi; cửa sổ chấn song nhìn ra lũy tre. `props` false = vách trống. */
export const HutInterior: React.FC<{ night?: boolean; door?: 'left' | 'right' | 'none'; doorOpen?: number; props?: boolean }> = ({ night = false, door = 'right', doorOpen = 0, props = true }) => {
  const { W, H, vertical: V } = useSize();
  const wall = night ? '#7E6448' : '#C9A877'; const floor = night ? '#5A4532' : '#9C7B55';
  // bố cục theo khung: ngang 1920×1080 hoặc dọc 1080×1920 (vách cao hơn, đồ treo xếp theo chiều dọc)
  const fy = V ? 1060 : 790; // chân vách
  const by = V ? 150 : 70; // xà ngang
  const L = V ? {
    posts: [50, 1030], door: 790, win: [90, 430], shelf: [560, 470, 300], non: [905, 500], gourd: [1000, 520], rope: [930, 760],
    cal: [200, 690], basket: [880, 1120], urn: [1010, 1160], broom: [30, 1150], patch: [300, 860, 130, 70],
    cracks: 'M 240,240 l 18,60 l -10,40 l 22,70 M 860,300 l -14,50 l 12,46 M 640,820 l 26,40 l -8,50', leaks: [[400, 184, 360], [760, 184, 260]], webs: [[80, 184, 1], [1000, 184, -1]],
  } : {
    posts: [120, 1800], door: door === 'left' ? 160 : 1500, win: [560, 250], shelf: [860, 330, 320], non: [1300, 300], gourd: [1420, 320], rope: [250, 300],
    cal: [440, 140], basket: [1680, 860], urn: [1880, 900], broom: [70, 880], patch: [330, 600, 130, 70],
    cracks: 'M 300,120 l 18,60 l -10,40 l 22,70 M 1560,140 l -14,50 l 12,46 M 1020,560 l 26,40 l -8,50', leaks: [[760, 104, 300], [1440, 104, 220]], webs: [[150, 104, 1], [1770, 104, -1]],
  };
  const dx = L.door; const dy = fy - 460;
  const rafters = Array.from({ length: Math.ceil((W + 400) / 480) + 1 }, (_, k) => -100 + k * 480);
  return (
    <g>
      <Pigment>
        <rect x={-300} y={-300} width={W + 600} height={fy + 310} fill={wall} />
        <rect x={-300} y={fy} width={W + 600} height={H - fy + 300} fill={floor} />
      </Pigment>
      {/* rơm trong vách đất */}
      {Array.from({ length: V ? 200 : 160 }, (_, i) => <path key={i} d={`M ${rnd(i) * (W + 180) - 100},${by + 40 + rnd(i + 7) * (fy - by - 60)} l ${8 + rnd(i + 3) * 14},${(rnd(i + 5) - 0.5) * 8}`} stroke={mixHex(wall, ink, 0.3)} strokeWidth={1.6} opacity={0.7} />)}
      {/* chỗ vách bong lộ phên tre */}
      {[L.patch].map(([bx, bby, bw, bh], i) => (
        <g key={i}>
          <path d={`M ${bx},${bby} q ${bw * 0.3},-20 ${bw},4 q 14,${bh * 0.5} -6,${bh} q ${-bw * 0.5},16 ${-bw},-6 q -14,${-bh * 0.5} 6,${-bh} Z`} fill={mixHex(wall, ink, 0.25)} stroke={ink} strokeWidth={2.4} />
          {Array.from({ length: 5 }, (_, k) => <path key={k} d={`M ${bx + 10},${bby + 12 + k * (bh - 20) / 4} L ${bx + bw - 10},${bby + 12 + k * (bh - 20) / 4}`} stroke={C.rom} strokeWidth={5} />)}
          {Array.from({ length: 4 }, (_, k) => <path key={`v${k}`} d={`M ${bx + 20 + k * (bw - 40) / 3},${bby + 4} L ${bx + 20 + k * (bw - 40) / 3},${bby + bh - 4}`} stroke={mixHex(C.rom, ink, 0.3)} strokeWidth={4} />)}
        </g>
      ))}
      <Ground y0={fy + 20} y1={H} tone={floor} />
      <path d={`M -300,${fy} L ${W + 300},${fy}`} stroke={ink} strokeWidth={SW} />
      {/* mái rạ + kèo tre */}
      <rect x={-300} y={-300} width={W + 600} height={by + 300} fill={night ? '#5E4A30' : '#B79B62'} />
      {Array.from({ length: Math.ceil((W + 400) / 32) }, (_, i) => <path key={i} d={`M ${i * 32 - 200},${by - 90} l ${-6 + rnd(i) * 12},${70 + rnd(i + 1) * 20}`} stroke={mixHex(C.rom, ink, 0.4)} strokeWidth={2.4} />)}
      {rafters.map((kx) => <path key={kx} d={`M ${kx},${by} L ${kx + 240},${by - 170}`} stroke={ink} strokeWidth={18} />)}
      {rafters.map((kx) => <path key={`k${kx}`} d={`M ${kx},${by} L ${kx + 240},${by - 170}`} stroke={C.rom} strokeWidth={12} />)}
      <rect x={-300} y={by} width={W + 600} height={34} fill={C.nau} stroke={ink} strokeWidth={SW} />
      {Array.from({ length: Math.ceil((W + 400) / 80) }, (_, i) => <path key={i} d={`M ${i * 80 - 200},${by + 8} L ${i * 80 - 150},${by + 26}`} stroke={mixHex(C.nau, ink, 0.4)} strokeWidth={2} />)}
      {L.posts.map((x) => (
        <g key={x}>
          <rect x={x - 22} y={by + 20} width={44} height={fy - by - 10} fill={C.rom} stroke={ink} strokeWidth={SW} />
          {[0.25, 0.5, 0.75].map((t) => { const yy = by + 20 + (fy - by) * t; return <path key={t} d={`M ${x - 22},${yy} L ${x + 22},${yy}`} stroke={ink} strokeWidth={3} />; })}
          <path d={`M ${x - 8},${by + 30} L ${x - 8},${fy}`} stroke={mixHex(C.rom, ink, 0.25)} strokeWidth={3} />
        </g>
      ))}
      {/* nhà cũ: vết nứt, vệt dột, mạng nhện góc kèo */}
      <path d={L.cracks} stroke={ink} strokeWidth={2.4} fill="none" opacity={0.75} />
      {L.leaks.map(([lx, ly, lh], i) => <path key={i} d={`M ${lx - 30},${ly} Q ${lx},${ly + lh * 0.6} ${lx - 10},${ly + lh} L ${lx + 24},${ly + lh * 0.9} Q ${lx + 30},${ly + lh * 0.5} ${lx + 30},${ly} Z`} fill={ink} opacity={0.08} />)}
      {L.webs.map(([wx, wy, d], i) => (
        <g key={i} transform={`translate(${wx},${wy}) scale(${d},1)`} opacity={0.7}>
          {[0, 25, 50, 75].map((a) => <path key={a} d={`M 0,0 L ${Math.cos((a * Math.PI) / 180) * 110},${Math.sin((a * Math.PI) / 180) * 110}`} stroke={C.diep} strokeWidth={1.4} />)}
          {[30, 60, 90].map((r) => <path key={r} d={`M ${r},0 Q ${r * 0.8},${r * 0.35} ${r * 0.71},${r * 0.71} Q ${r * 0.35},${r * 0.8} 0,${r}`} stroke={C.diep} strokeWidth={1.2} fill="none" />)}
        </g>
      ))}
      {/* cửa sổ chấn song nhìn ra ngoài */}
      <g transform={`translate(${L.win[0]},${L.win[1]})`}>
        <rect x={-14} y={-14} width={268} height={218} fill={C.nau} stroke={ink} strokeWidth={SW} />
        <svg x={0} y={0} width={240} height={190} viewBox="0 0 240 190">
          <rect width={240} height={190} fill={night ? C.night : '#F3E3B5'} />
          {night && <circle cx={170} cy={50} r={26} fill={C.diep} />}
          <path d="M 0,120 Q 40,60 70,110 Q 100,40 140,100 Q 180,50 240,110 L 240,190 L 0,190 Z" fill={night ? '#22301F' : '#7E9A4E'} stroke={ink} strokeWidth={3} />
        </svg>
        {[40, 80, 120, 160, 200].map((x) => <rect key={x} x={x - 6} y={0} width={12} height={190} fill={C.nau} stroke={ink} strokeWidth={3} />)}
      </g>
      {props && (
        <g>
          <Shelf x={L.shelf[0]} y={L.shelf[1]} w={L.shelf[2]} />
          <NonLa x={L.non[0]} y={L.non[1]} s={0.9} />
          <Gourd x={L.gourd[0]} y={L.gourd[1]} s={0.9} />
          <RopeCoil x={L.rope[0]} y={L.rope[1]} s={0.9} />
          <Calligraphy x={L.cal[0]} y={L.cal[1]} s={0.8} />
          <Basket x={L.basket[0]} y={L.basket[1]} s={1} fill="rice" />
          <WaterUrn x={L.urn[0]} y={L.urn[1]} s={0.8} />
          <Broom x={L.broom[0]} y={L.broom[1]} s={1} />
        </g>
      )}
      {door !== 'none' && (
        <g transform={`translate(${dx},${dy})`}>
          <rect x={-10} y={-10} width={250} height={470} fill={C.nau} stroke={ink} strokeWidth={SW} />
          <rect x={0} y={0} width={230} height={460} fill={night ? C.nightDeep : '#F6E7C0'} stroke={ink} strokeWidth={SW} />
          <g transform={`translate(${door === 'left' ? 0 : 230},0) scale(${(door === 'left' ? 1 : -1) * (1 - doorOpen * 0.8)},1)`}>
            <rect x={0} y={0} width={230} height={460} fill={C.rom} stroke={ink} strokeWidth={SW} />
            {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M ${i * 23 + 11},0 L ${i * 23 + 11},460`} stroke={mixHex(C.rom, ink, 0.35)} strokeWidth={3} />)}
            {[90, 370].map((yy) => <rect key={yy} x={0} y={yy} width={230} height={16} fill={C.nau} stroke={ink} strokeWidth={2.4} />)}
          </g>
        </g>
      )}
    </g>
  );
};

/** Đèn dầu (đĩa dầu có bấc, kiểu xưa) với ngọn lửa chập chờn. (x, y) = đáy. `lit` 0..1 (bật sáng dần). */
export const OilLamp: React.FC<{ x: number; y: number; size?: number; lit?: number }> = ({ x, y, size = 1, lit = 1 }) => {
  const frame = useCurrentFrame();
  const f = 1 + 0.08 * Math.sin(frame / 2.3) + 0.05 * Math.sin(frame / 1.3);
  const wood = C.nauLight; const woodD = mixHex(wood, ink, 0.35);
  return (
    <g transform={`translate(${x},${y}) scale(${size})`}>
      {lit > 0 && <circle cx={0} cy={-100} r={150 * f} fill="url(#lk-glow-lamp)" opacity={0.6 * lit} />}
      {/* chân đèn gỗ tiện: đế tròn, thân có ngấn, đĩa hứng */}
      <ellipse cx={0} cy={-4} rx={34} ry={9} fill={woodD} stroke={ink} strokeWidth={3} />
      <path d="M -32,-4 Q -30,-18 -12,-20 L 12,-20 Q 30,-18 32,-4" fill={wood} stroke={ink} strokeWidth={SW} />
      <path d="M -7,-20 L -5,-56 L 5,-56 L 7,-20 Z" fill={wood} stroke={ink} strokeWidth={3} />
      {[-30, -42].map((yy) => <ellipse key={yy} cx={0} cy={yy} rx={9} ry={4} fill={woodD} stroke={ink} strokeWidth={2.4} />)}
      <path d="M -4,-26 L -3,-52" stroke={mixHex(wood, C.paper, 0.4)} strokeWidth={2} />
      <ellipse cx={0} cy={-58} rx={24} ry={6} fill={woodD} stroke={ink} strokeWidth={3} />
      {/* đĩa đèn đất nung, dầu lạc, bấc */}
      <path d="M -36,-70 Q -32,-56 0,-56 Q 32,-56 36,-70 Z" fill="#B56A3C" stroke={ink} strokeWidth={SW} strokeLinejoin="round" />
      <ellipse cx={0} cy={-70} rx={36} ry={8} fill="#8E4F2A" stroke={ink} strokeWidth={3} />
      <ellipse cx={-4} cy={-70} rx={28} ry={5} fill={C.hoe} opacity={0.85} />
      <path d="M -24,-66 Q 0,-60 24,-66" stroke={mixHex('#B56A3C', C.paper, 0.4)} strokeWidth={2} fill="none" />
      <path d="M 14,-71 L 34,-80" stroke={ink} strokeWidth={4} strokeLinecap="round" />
      <path d="M 14,-71 L 34,-80" stroke={C.diep} strokeWidth={2} strokeLinecap="round" />
      {lit > 0 && (
        <g transform={`translate(34,-82) scale(${lit * f},${lit * (0.9 + 0.2 * Math.sin(frame / 1.9))})`}>
          <path d="M 0,-50 Q 16,-26 11,-6 Q 0,5 -11,-6 Q -16,-26 0,-50 Z" fill={C.son} opacity={0.5} />
          <path d="M 0,-44 Q 13,-22 9,-6 Q 0,3 -9,-6 Q -13,-22 0,-44 Z" fill={C.lamp} stroke={C.son} strokeWidth={2.2} />
          <path d="M 0,-26 Q 6,-14 4,-6 Q 0,-2 -4,-6 Q -6,-14 0,-26 Z" fill={C.diep} />
          <ellipse cx={0} cy={-3} rx={3} ry={4} fill={C.cham} opacity={0.7} />
        </g>
      )}
      {lit > 0 && <path d={`M 34,-136 q ${6 + Math.sin(frame / 7) * 4},-14 0,-28 q -6,-12 2,-24`} stroke={ink} strokeWidth={2} fill="none" opacity={0.25 * lit} />}
    </g>
  );
};

/** Chõng tre (giường tre thấp): khung ống tre có đốt, mặt nan, chân buộc lạt. (x, y) = giữa mặt chõng; rộng w. */
export const BambooBed: React.FC<{ x: number; y: number; w?: number }> = ({ x, y, w = 520 }) => {
  const b = C.rom; const bd = mixHex(b, ink, 0.35);
  return (
    <g transform={`translate(${x},${y})`}>
      {[-w / 2 + 30, w / 2 - 30, -w / 2 + 50, w / 2 - 10].map((lx, i) => (
        <g key={i} opacity={i > 1 ? 0.75 : 1}>
          <rect x={lx - 10} y={i > 1 ? -4 : 0} width={20} height={i > 1 ? 80 : 90} fill={i > 1 ? bd : b} stroke={ink} strokeWidth={SW} />
          <path d={`M ${lx - 10},44 L ${lx + 10},44`} stroke={ink} strokeWidth={3} />
          <path d={`M ${lx - 4},4 L ${lx - 4},86`} stroke={mixHex(b, C.paper, 0.4)} strokeWidth={2} />
        </g>
      ))}
      {/* thanh giằng */}
      <rect x={-w / 2 + 30} y={52} width={w - 60} height={10} rx={5} fill={b} stroke={ink} strokeWidth={2.6} />
      {/* mặt nan */}
      <rect x={-w / 2} y={-16} width={w} height={22} rx={6} fill={b} stroke={ink} strokeWidth={SW} />
      {Array.from({ length: Math.round(w / 16) }, (_, i) => <path key={i} d={`M ${-w / 2 + 8 + i * 16},-15 L ${-w / 2 + 8 + i * 16},5`} stroke={bd} strokeWidth={1.6} />)}
      {/* ống tre viền có đốt */}
      <rect x={-w / 2 - 6} y={4} width={w + 12} height={18} rx={9} fill={b} stroke={ink} strokeWidth={SW} />
      {Array.from({ length: Math.round(w / 90) }, (_, i) => <path key={i} d={`M ${-w / 2 + 40 + i * 90},4 L ${-w / 2 + 40 + i * 90},22`} stroke={ink} strokeWidth={2.6} />)}
      <path d={`M ${-w / 2},9 L ${w / 2},9`} stroke={mixHex(b, C.paper, 0.45)} strokeWidth={2} />
      {/* lạt buộc ở chân */}
      {[-w / 2 + 30, w / 2 - 30].map((lx) => <path key={lx} d={`M ${lx - 13},2 L ${lx + 13},16 M ${lx + 13},2 L ${lx - 13},16`} stroke={C.nau} strokeWidth={3.5} />)}
    </g>
  );
};

/** Bàn thờ nhỏ: bàn gỗ sơn son có diềm chạm, khăn đỏ phủ; bài vị đầu rồng, bát hương có tro và chân hương, đĩa quả, chén nước, đèn nến;
 *  khói hương bay. (x, y) = chân bàn. `smoke` 0..1. */
export const Altar: React.FC<{ x: number; y: number; size?: number; smoke?: number }> = ({ x, y, size = 1, smoke = 1 }) => {
  const frame = useCurrentFrame();
  const wood = C.sonDeep;
  return (
    <g transform={`translate(${x},${y}) scale(${size})`}>
      {/* chân bàn có bọ chân */}
      {[-150, 150].map((lx) => (
        <g key={lx}>
          <rect x={lx - 12} y={-232} width={24} height={220} fill={wood} stroke={ink} strokeWidth={SW} />
          <path d={`M ${lx - 16},-12 L ${lx + 16},-12 L ${lx + 12 + (lx > 0 ? 8 : -8)},0 L ${lx - 12 + (lx > 0 ? 8 : -8)},0 Z`} fill={wood} stroke={ink} strokeWidth={3} />
        </g>
      ))}
      <rect x={-140} y={-110} width={280} height={12} fill={wood} stroke={ink} strokeWidth={3} />
      {/* diềm chạm hoa văn mây */}
      <path d="M -150,-230 L 150,-230 L 150,-200 Q 120,-180 90,-200 Q 60,-180 30,-200 Q 0,-180 -30,-200 Q -60,-180 -90,-200 Q -120,-180 -150,-200 Z" fill={C.son} stroke={ink} strokeWidth={3} strokeLinejoin="round" />
      {[-90, -30, 30, 90].map((cx) => <path key={cx} d={`M ${cx - 12},-214 q 6,-10 12,0 q 6,10 12,0`} stroke={C.hoe} strokeWidth={2.4} fill="none" />)}
      {/* mặt bàn + khăn đỏ */}
      <rect x={-176} y={-262} width={352} height={32} fill={C.son} stroke={ink} strokeWidth={SW} />
      <path d="M -70,-262 L 70,-262 L 76,-198 L 40,-206 L 0,-196 L -40,-206 L -76,-198 Z" fill="#B23A28" stroke={ink} strokeWidth={3} strokeLinejoin="round" />
      <path d="M -60,-214 L 60,-214" stroke={C.hoe} strokeWidth={3} strokeDasharray="6 6" />
      {/* bài vị đầu rồng */}
      <path d="M -40,-268 L 40,-268 L 34,-392 Q 0,-420 -34,-392 Z" fill={C.hoe} stroke={ink} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M -34,-392 Q -50,-416 -30,-424 Q -20,-410 0,-418 Q 20,-410 30,-424 Q 50,-416 34,-392" fill={C.hoeLight} stroke={ink} strokeWidth={3} />
      <rect x={-18} y={-380} width={36} height={100} fill={C.son} stroke={ink} strokeWidth={2.4} />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={-7} y={-370 + i * 24} width={14} height={14} fill={C.hoe} opacity={0.9} />)}
      {/* đĩa quả */}
      <g transform="translate(-110,-262)">
        <ellipse cx={0} cy={0} rx={40} ry={8} fill={C.diep} stroke={ink} strokeWidth={3} />
        {[[-18, -14, C.hoe], [14, -14, C.son], [0, -30, C.la], [-6, -16, '#D9822B']].map(([fx, fy, c], i) => <circle key={i} cx={fx as number} cy={fy as number} r={14} fill={c as string} stroke={ink} strokeWidth={2.4} />)}
      </g>
      {/* chén nước */}
      <g transform="translate(110,-262)"><path d="M -16,0 L 16,0 L 20,-20 L -20,-20 Z" fill={C.diep} stroke={ink} strokeWidth={3} /><path d="M -14,-14 L 14,-14" stroke={C.chamLight} strokeWidth={2} /></g>
      {/* bát hương sứ men lam có tro, chân hương */}
      <path d="M -58,-262 L 58,-262 Q 56,-302 0,-304 Q -56,-302 -58,-262 Z" fill={C.diep} stroke={ink} strokeWidth={SW} />
      <path d="M -44,-280 q 11,-8 22,0 q 11,8 22,0 q 11,-8 22,0 q 11,8 22,0" stroke={C.cham} strokeWidth={3} fill="none" />
      <ellipse cx={0} cy={-302} rx={52} ry={8} fill="#B8AE9C" stroke={ink} strokeWidth={2.4} />
      {[-30, -20, -6, 18, 28].map((dx) => <path key={dx} d={`M ${dx},-302 L ${dx + 2},-318`} stroke={C.son} strokeWidth={2} />)}
      {[-12, 0, 12].map((dx) => <path key={dx} d={`M ${dx},-302 L ${dx * 1.6},-392`} stroke={C.son} strokeWidth={3} />)}
      {[-12, 0, 12].map((dx) => <circle key={`e${dx}`} cx={dx * 1.6} cy={-392} r={3.6} fill={C.lamp} stroke={C.son} strokeWidth={1} />)}
      {smoke > 0 && [0, 1, 2].map((i) => {
        const t = ((frame / 90 + i / 3) % 1);
        const yy = -400 - t * 260; const xx = Math.sin(t * 6 + i) * 24 + (i - 1) * 10;
        return <path key={i} d={`M ${xx},${yy} q 16,-20 0,-40 q -16,-20 0,-40`} stroke={C.diep} strokeWidth={5} fill="none" opacity={smoke * (1 - t) * 0.8} strokeLinecap="round" />;
      })}
      {/* chân nến đồng */}
      {[-150, 150].map((lx) => (
        <g key={lx} transform={`translate(${lx},-262)`}>
          <path d="M -14,0 L 14,0 L 6,-8 L 6,-34 L 12,-40 L -12,-40 L -6,-34 L -6,-8 Z" fill={C.hoe} stroke={ink} strokeWidth={2.6} strokeLinejoin="round" />
          <rect x={-6} y={-70} width={12} height={30} fill={C.son} stroke={ink} strokeWidth={2.4} />
          <path d="M 0,-86 Q 6,-78 3,-72 Q 0,-70 -3,-72 Q -6,-78 0,-86 Z" fill={C.lamp} stroke={C.son} strokeWidth={1.4} />
        </g>
      ))}
    </g>
  );
};

/** Xâu tiền đồng lỗ vuông: chồng xu có viền, lỗ vuông, cạnh dày; vài đồng rơi rải bên. (x, y) = đáy; n đồng. */
export const Coins: React.FC<{ x: number; y: number; n?: number; size?: number }> = ({ x, y, n = 6, size = 1 }) => {
  const coin = (cx: number, cy: number, top: boolean, k: number) => (
    <g key={k} transform={`translate(${cx},${cy})`}>
      <ellipse cx={0} cy={3} rx={20} ry={7} fill={mixHex(C.hoe, ink, 0.4)} stroke={ink} strokeWidth={2.2} />
      <ellipse cx={0} cy={0} rx={20} ry={7} fill={C.hoe} stroke={ink} strokeWidth={2.2} />
      {top && <g>
        <ellipse cx={0} cy={0} rx={14} ry={4.6} fill="none" stroke={mixHex(C.hoe, ink, 0.45)} strokeWidth={1.6} />
        <rect x={-4} y={-2} width={8} height={4} fill={ink} transform="skewX(-20)" />
        <path d="M -12,-1 l 3,0 M 9,-1 l 3,0 M -2,-4 l 0,1.4 M -2,3 l 0,1.2" stroke={ink} strokeWidth={1.4} />
        <path d="M -14,-3 Q -6,-6 4,-5" stroke={C.diep} strokeWidth={1.6} fill="none" opacity={0.8} />
      </g>}
    </g>
  );
  return (
    <g transform={`translate(${x},${y}) scale(${size})`}>
      {Array.from({ length: n }, (_, i) => coin(((i * 7) % 5) - 2, -i * 7, i === n - 1, i))}
      {n > 3 && <g transform="translate(34,4) rotate(-8)">{coin(0, 0, true, 99)}</g>}
      {n > 5 && <g transform="translate(-30,6) rotate(10) scale(0.9)">{coin(0, 0, true, 98)}</g>}
    </g>
  );
};

/** Vò rượu sành: men nâu có vệt men chảy, vai có ngấn và hai quai, miệng bịt lá chuối buộc lạt, nhãn giấy đỏ "酒".
 *  `broken` = vỡ thành mảnh (lộ mặt trong), rượu loang có giọt bắn; `tipped` 0..1 đổ nghiêng. */
export const WineJar: React.FC<{ x: number; y: number; size?: number; broken?: number; tipped?: number }> = ({ x, y, size = 1, broken = 0, tipped = 0 }) => {
  const glaze = '#8A5A34'; const glazeL = mixHex(glaze, C.paper, 0.35); const glazeD = mixHex(glaze, ink, 0.35);
  return (
    <g transform={`translate(${x},${y}) scale(${size})`}>
      {broken > 0 ? (
        <g>
          <ellipse cx={20} cy={4} rx={120 * broken} ry={20 * broken} fill={C.hoeLight} opacity={0.75} stroke={mixHex(C.hoeLight, ink, 0.3)} strokeWidth={2} />
          <ellipse cx={40} cy={6} rx={60 * broken} ry={8 * broken} fill="none" stroke={C.diep} strokeWidth={2} opacity={0.7} />
          {[[-90, -30, 4], [130, -40, 5], [70, -60, 3.5], [-40, -50, 3]].map(([dx, dy, r], i) => <circle key={i} cx={dx * broken} cy={dy * broken} r={r} fill={C.hoeLight} stroke={ink} strokeWidth={1} />)}
          {[[-56, -12, -30, 1.1], [14, -26, 20, 1.3], [66, -8, 60, 1], [-12, -4, 120, 0.8], [96, 2, -80, 0.6], [-90, 0, 40, 0.5]].map(([px, py, r, sc], i) => (
            <g key={i} transform={`translate(${px * broken},${py}) rotate(${r}) scale(${sc})`}>
              <path d="M -26,0 Q -20,-14 0,-16 L 24,-8 L 28,12 L -18,18 Z" fill={glaze} stroke={ink} strokeWidth={3.5} strokeLinejoin="round" />
              <path d="M -18,14 L 26,10 L 24,4 L -20,8 Z" fill="#C9A27A" />
              <path d="M -16,-8 Q -6,-12 6,-12" stroke={glazeL} strokeWidth={2.4} fill="none" />
            </g>
          ))}
          <g transform={`translate(${-20 * broken},-6) rotate(-20)`}>
            <path d="M -10,0 Q 0,-14 14,-6 L 16,8 Q 0,10 -10,0 Z" fill="#7A8A4A" stroke={ink} strokeWidth={2.4} />
          </g>
        </g>
      ) : (
        <g transform={`rotate(${tipped * 90} 0 0)`}>
          <g transform="translate(0,-32)">
            {/* thân */}
            <path d="M -16,-62 L 16,-62 L 20,-52 Q 50,-36 46,4 Q 40,32 0,34 Q -40,32 -46,4 Q -50,-36 -20,-52 Z" fill={glaze} stroke={ink} strokeWidth={SW} strokeLinejoin="round" />
            {/* phần men không phủ ở chân */}
            <path d="M -44,10 Q -40,32 0,34 Q 40,32 44,10 Q 30,20 16,14 Q 0,24 -14,14 Q -30,22 -44,10 Z" fill="#C9A27A" stroke={ink} strokeWidth={2} />
            {/* ngấn vai */}
            <path d="M -36,-36 Q 0,-26 36,-36 M -42,-22 Q 0,-12 42,-22" stroke={glazeD} strokeWidth={2.4} fill="none" />
            {/* vệt men chảy + ánh men */}
            {[-28, -6, 20].map((dx, i) => <path key={i} d={`M ${dx},-20 q 2,${10 + i * 6} -1,${20 + i * 5}`} stroke={glazeD} strokeWidth={3} fill="none" strokeLinecap="round" />)}
            <path d="M -30,-30 Q -40,-6 -30,14" stroke={glazeL} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.8} />
            {/* quai */}
            {[-1, 1].map((sd) => <path key={sd} d={`M ${sd * 30},-46 q ${sd * 16},-2 ${sd * 16},12 q 0,6 ${-sd * 8},6`} stroke={ink} strokeWidth={7} fill="none" strokeLinecap="round" />)}
            {[-1, 1].map((sd) => <path key={`q${sd}`} d={`M ${sd * 30},-46 q ${sd * 16},-2 ${sd * 16},12 q 0,6 ${-sd * 8},6`} stroke={glaze} strokeWidth={3} fill="none" strokeLinecap="round" />)}
            {/* nhãn giấy đỏ */}
            <path d="M -16,-18 L 16,-20 L 18,12 L -14,14 Z" fill={C.son} stroke={ink} strokeWidth={2.4} />
            <text x={2} y={4} textAnchor="middle" fontSize={20} fontWeight={700} fill={C.hoeLight}>酒</text>
          </g>
          {/* miệng bịt lá chuối buộc lạt */}
          <path d="M -22,-94 Q 0,-110 22,-94 L 26,-82 Q 0,-76 -26,-82 Z" fill="#6E8A3E" stroke={ink} strokeWidth={3} strokeLinejoin="round" />
          <path d="M -26,-82 L -32,-72 M 26,-82 L 30,-70 M -8,-80 L -10,-70" stroke={ink} strokeWidth={2.2} />
          <path d="M -24,-86 Q 0,-80 24,-86" stroke={C.rom} strokeWidth={4} fill="none" />
          <path d="M -10,-102 Q 0,-106 10,-102" stroke={mixHex('#6E8A3E', C.paper, 0.4)} strokeWidth={2} fill="none" />
        </g>
      )}
    </g>
  );
};

// ---------------- ngoài trời ----------------

/**
 * Đồng quê nhiều lớp: trời có mây cuộn & chim, núi xa có nét khắc, lũy tre, ruộng lúa có bờ, đất gần có cỏ hoa.
 * `time` 'day' | 'dusk' | 'night'. `fields` false = bỏ ruộng (cảnh có sân/đình phía trước). `storks` = đàn cò.
 */
export const Countryside: React.FC<{ time?: 'day' | 'dusk' | 'night'; horizon?: number; fields?: boolean; storks?: boolean; hedge?: boolean; grass?: boolean }> = ({
  time = 'day', horizon = 640, fields = true, storks = true, hedge = true, grass = true,
}) => {
  const { W, H, vertical: V } = useSize();
  const fx = (x: number) => (x / 1920) * W; // vị trí ngang theo tỉ lệ khung
  const night = time === 'night';
  const sky = night ? C.night : time === 'dusk' ? '#E8B26A' : '#E9DDB8';
  const sky2 = night ? C.nightDeep : time === 'dusk' ? '#F2CF8E' : '#F1E7C8';
  const near = night ? '#26331F' : time === 'dusk' ? '#8A8440' : '#93A957';
  return (
    <g>
      <Pigment><rect x={-300} y={-300} width={W + 600} height={horizon + 320} fill={sky} /></Pigment>
      <rect x={-300} y={horizon - 260} width={W + 600} height={260} fill={sky2} opacity={0.6} />
      {/* mặt trời / trăng có vành */}
      <g transform={`translate(${fx(1480)},${(night ? 170 : 200) + (V ? 140 : 0)})`}>
        <circle r={night ? 64 : 78} fill={night ? C.diep : time === 'dusk' ? C.son : C.hoe} stroke={ink} strokeWidth={SW} />
        <circle r={night ? 80 : 96} fill="none" stroke={night ? C.diep : C.hoe} strokeWidth={3} strokeDasharray="4 10" opacity={0.7} />
        {night && <path d="M -20,-20 q 10,8 4,22 M 14,10 q 6,-4 10,4" stroke="#CFC6A8" strokeWidth={3} fill="none" />}
      </g>
      {night && Array.from({ length: 40 }, (_, i) => <circle key={i} cx={rnd(i) * W} cy={rnd(i + 50) * (horizon - 220)} r={1.5 + rnd(i + 9) * 1.8} fill={C.diep} opacity={0.5 + rnd(i + 3) * 0.5} />)}
      <ScrollCloud x={fx(300)} y={V ? 260 : 150} s={0.9} fill={night ? '#3A4658' : C.diep} />
      <ScrollCloud x={fx(980)} y={V ? 520 : 110} s={0.7} flip fill={night ? '#3A4658' : C.diep} />
      <ScrollCloud x={fx(1780)} y={V ? 760 : 300} s={0.55} fill={night ? '#3A4658' : C.diep} />
      {!night && <Birds x={fx(600)} y={V ? 420 : 230} n={5} />}
      <Mountains y={horizon - 10} color={night ? '#2E3B48' : time === 'dusk' ? '#9A8B6E' : '#8FA08A'} height={200} />
      {hedge && <BambooHedge y={horizon + 30} night={night} h={200} />}
      {fields ? <RiceField y0={horizon + 30} y1={horizon + 30 + (H - horizon) * 0.62} tone={night ? 'night' : time === 'dusk' ? 'gold' : 'green'} />
        : <path d={`M -300,${horizon + 30} L 2300,${horizon + 30} L 2300,${H + 300} L -300,${H + 300} Z`} fill={near} stroke={ink} strokeWidth={SW} />}
      {fields && (() => {
        const gy = horizon + 30 + (H - horizon) * 0.5; const tone = night ? '#3A3226' : time === 'dusk' ? '#B8955E' : '#B9966A';
        return (
          <g>
            <path d={`M -300,${gy + 30} Q 500,${gy - 10} 1000,${gy + 20} T 2300,${gy + 10} L 2300,${H + 300} L -300,${H + 300} Z`} fill={tone} stroke={ink} strokeWidth={SW} />
            <Ground y0={gy + 40} y1={H + 40} tone={tone} />
            <DirtPath from={[fx(1500), H + 40]} to={[fx(1900), gy + 20]} w0={300} w1={60} tone={night ? '#4A4030' : mixHex(tone, C.paper, 0.35)} />
          </g>
        );
      })()}
      {fields && storks && !night && <g><Stork x={fx(1180)} y={horizon + 110} s={0.7} /><Stork x={fx(1260)} y={horizon + 130} s={0.75} flip /><Stork x={fx(420)} y={horizon - 60} s={0.8} flying /></g>}
      {grass && <Grass y={H - 90} night={night} n={V ? 14 : 22} h={1.1} />}
    </g>
  );
};

/** Mây xoắn kiểu Đông Hồ (tâm 0,0, rộng ~260). */
export const Cloud: React.FC = () => (
  <g>
    <path d="M -130,20 Q -150,-30 -90,-36 Q -80,-80 -20,-70 Q 20,-100 70,-64 Q 130,-70 128,-16 Q 160,20 110,30 Z" fill={C.diep} stroke={ink} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M -70,0 q 10,-22 30,-10 q 12,10 -2,18 M 30,-14 q 12,-22 32,-8 q 10,12 -4,18" stroke={ink} strokeWidth={3} fill="none" />
  </g>
);

/** Chùm lá viền gợn sóng (mép tán cây kiểu khắc gỗ). */
const leafBlob = (cx: number, cy: number, r: number, bumps: number, seed: number) => {
  let d = '';
  for (let k = 0; k <= bumps; k++) {
    const a = (k / bumps) * Math.PI * 2; const rr = r * (0.92 + rnd(seed + k) * 0.12);
    const x = cx + Math.cos(a) * rr; const y = cy + Math.sin(a) * rr * 0.82;
    if (k === 0) d += `M ${x},${y}`;
    else { const am = ((k - 0.5) / bumps) * Math.PI * 2; const ro = rr * 1.16; d += ` Q ${cx + Math.cos(am) * ro},${cy + Math.sin(am) * ro * 0.82} ${x},${y}`; }
  }
  return d + ' Z';
};

/** Cây đa cổ thụ đầu làng: thân nhiều múi cel-shaded, rễ nổi, rễ phụ buông; tán là MỘT khối gộp (chỉ viền ngoài),
 *  3 sắc độ sáng–tối theo hướng nắng `sun` (−1 trái, +1 phải), lá lấp lánh phía nắng; miếu nhỏ dưới gốc. (x, y) = gốc. */
export const BanyanTree: React.FC<{ x: number; y: number; size?: number; night?: boolean; shrine?: boolean; sun?: -1 | 1; dusk?: boolean }> = ({ x, y, size = 1, night = false, shrine = true, sun = 1, dusk = false }) => {
  const frame = useCurrentFrame();
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const dark = night ? '#17241A' : dusk ? '#2A3622' : '#2F4A26';
  const mid = night ? '#22341F' : dusk ? '#485A2E' : '#4C6E34';
  const hi = night ? '#2E4428' : dusk ? '#8E8A40' : '#86A650';
  const bark = night ? '#3A2C20' : '#5E4230'; const barkD = mixHex(bark, '#1A1018', 0.4); const barkH = mixHex(bark, dusk ? '#FFC07A' : '#FFE2B0', 0.3);
  const blobs: [number, number, number][] = [];
  for (let i = 0; i < 26; i++) {
    const a = rnd(i * 3 + 1) * Math.PI; const rad = 160 + rnd(i * 5 + 2) * 360;
    blobs.push([Math.cos(a) * rad * 1.25 * (i % 2 ? 1 : -1) * 0.9, -620 - Math.sin(a) * rad * 0.5 + rnd(i + 9) * 80, 90 + rnd(i * 7) * 70]);
  }
  // lõi tán: lấp kín các khe giữa các chùm (không còn lỗ thủng lộ nền / chấm đen giữa tán)
  const coreD = 'M -430,-650 C -430,-760 -200,-800 0,-800 C 200,-800 430,-760 430,-650 C 430,-570 200,-560 0,-560 C -200,-560 -430,-570 -430,-650 Z';
  const blobD = [coreD, ...blobs.map(([bx, by, r], i) => leafBlob(bx, by, r, 11, i * 13))];
  // tầng trước: các cụm lá nhỏ ở mép dưới tán, có khối riêng (đổ bóng lên tán phía sau)
  const front: [number, number, number][] = [[-400, -560, 86], [-250, -530, 96], [-90, -548, 80], [70, -526, 100], [230, -552, 84], [380, -540, 92], [-170, -640, 74], [160, -660, 70]];
  const frontD = front.map(([bx, by, r], i) => leafBlob(bx, by, r, 9, i * 29 + 7));
  const sway = (i: number) => Math.sin(frame / 70 + i) * 2.5;
  const trunk = "M -170,0 Q -120,-120 -130,-300 Q -170,-430 -280,-500 L -240,-530 Q -140,-480 -80,-400 Q -60,-500 -10,-600 L 40,-590 Q 30,-470 70,-400 Q 140,-500 270,-520 L 290,-490 Q 160,-430 130,-300 Q 110,-130 180,0 Z";
  return (
    <g transform={`translate(${x},${y}) scale(${size})`}>
      <ellipse cx={-sun * 120} cy={8} rx={520} ry={40} fill="#120E10" opacity={0.28} />
      {/* rễ phụ buông từ tán */}
      {Array.from({ length: 34 }, (_, i) => {
        const cl = [-380, -210, 190, 350][i % 4]; const rx = cl + (rnd(i) - 0.5) * 90 + (i % 3) * 6; const len = 240 + rnd(i * 3) * 360; const sw = Math.sin(frame / 50 + i) * 3;
        const lit = (rx * sun) > 0;
        return <path key={i} d={`M ${rx},-560 Q ${rx + sw},${-560 + len * 0.5} ${rx + sw * 2},${-560 + len}`} stroke={i % 4 ? (lit ? barkH : bark) : barkD} strokeWidth={i % 4 ? 2.5 : 5} fill="none" opacity={0.9} />;
      })}
      {/* thân: nền + mảng tối phía khuất nắng + viền sáng phía nắng */}
      <clipPath id={`tr${uid}`}><path d={trunk} /></clipPath>
      <path d={trunk} fill={bark} />
      <g clipPath={`url(#tr${uid})`}>
        <path d={trunk} fill={barkD} transform={`translate(${-sun * 70},0)`} opacity={0.0} />
        <rect x={sun > 0 ? -400 : 30} y={-700} width={370} height={720} fill={barkD} opacity={0.75} transform={`skewX(${sun * 6})`} />
        {[-110, -60, -10, 40, 90].map((bx, i) => <path key={i} d={`M ${bx},-10 Q ${bx + (i - 2) * 6},-180 ${bx * 0.6},-380`} stroke={barkD} strokeWidth={14} fill="none" opacity={0.55} strokeLinecap="round" />)}
        {[-100, -50, 0, 50, 100].map((bx, i) => <path key={`h${i}`} d={`M ${bx + sun * 12},-10 Q ${bx + sun * 12 + (i - 2) * 6},-180 ${bx * 0.6 + sun * 10},-380`} stroke={barkH} strokeWidth={4} fill="none" opacity={0.45} strokeLinecap="round" />)}
        {Array.from({ length: 70 }, (_, i) => { const bx = -140 + rnd(i + 40) * 280; const by = -20 - rnd(i + 70) * 380; return <path key={i} d={`M ${bx},${by} q 6,-10 0,-22`} stroke={(bx * sun) > 0 ? barkH : '#1A1018'} strokeWidth={1.6} fill="none" opacity={0.5} />; })}
        <path d={trunk} fill="none" stroke={barkH} strokeWidth={10} transform={`translate(${-sun * 5},0)`} opacity={0.5} />
        {/* bóng tán đổ xuống chạc ba và ngọn thân */}
        <rect x={-400} y={-720} width={800} height={200} fill="#120C10" opacity={0.55} />
        <rect x={-400} y={-520} width={800} height={90} fill="#120C10" opacity={0.28} />
      </g>
      <path d={trunk} fill="none" stroke={ink} strokeWidth={SW} strokeLinejoin="round" />
      <ellipse cx={-40} cy={-220} rx={22} ry={30} fill={barkD} stroke={ink} strokeWidth={2.4} />
      <ellipse cx={-40} cy={-220} rx={10} ry={16} fill="#120C10" opacity={0.7} />
      {/* rễ nổi */}
      {[[-170, -360, 30], [-150, -260, 60], [180, 340, 26], [150, 240, 64], [-60, -150, 80], [60, 120, 84]].map(([a0, b0, d], i) => (
        <g key={i}><path d={`M ${a0},-4 Q ${(a0 + b0) / 2},${-24 + d * 0.2} ${b0},${d * 0.3}`} stroke={ink} strokeWidth={25} fill="none" strokeLinecap="round" />
          <path d={`M ${a0},-4 Q ${(a0 + b0) / 2},${-24 + d * 0.2} ${b0},${d * 0.3}`} stroke={bark} strokeWidth={18} fill="none" strokeLinecap="round" />
          <path d={`M ${a0},-8 Q ${(a0 + b0) / 2},${-28 + d * 0.2} ${b0},${d * 0.3 - 4}`} stroke={barkH} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.5} /></g>
      ))}
      {/* tán gộp: viền ngoài (nét dày dưới mọi chùm) → tối → trung → sáng theo hướng nắng */}
      <clipPath id={`cn${uid}`}>{blobD.map((d, i) => <path key={i} d={d} transform={`translate(${sway(i)},0)`} />)}</clipPath>
      {blobD.map((d, i) => <path key={`o${i}`} d={d} transform={`translate(${sway(i)},0)`} fill={ink} stroke={ink} strokeWidth={SW * 2} strokeLinejoin="round" />)}
      <g clipPath={`url(#cn${uid})`}>
        <rect x={-900} y={-1400} width={1800} height={1200} fill={dark} />
        {blobD.map((d, i) => <path key={`m${i}`} d={d} transform={`translate(${sway(i) + sun * 26},-22) scale(0.97)`} fill={mid} />)}
        {blobD.map((d, i) => <path key={`h${i}`} d={d} transform={`translate(${sway(i) + sun * 58},-52) scale(0.9)`} fill={hi} opacity={0.95} />)}
        {/* vệt tối giữa các chùm cho khối có chiều sâu (không kẻ viền đen) */}
        {blobs.map(([bx, by, r], i) => <path key={`c${i}`} d={`M ${bx - r * 0.7},${by + r * 0.55} Q ${bx},${by + r * 0.85} ${bx + r * 0.7},${by + r * 0.55}`} stroke={mixHex(dark, '#000000', 0.3)} strokeWidth={6} fill="none" opacity={0.35} transform={`translate(${sway(i)},0)`} />)}
        {/* lá lấp lánh phía nắng */}
        {Array.from({ length: 90 }, (_, i) => {
          const bi = i % blobs.length; const [bx, by, r] = blobs[bi]; const a = rnd(i * 5 + 3) * Math.PI * 2; const rr = r * (0.3 + rnd(i * 7) * 0.65);
          const lx = bx + Math.cos(a) * rr + sway(bi); const ly = by + Math.sin(a) * rr * 0.8;
          if (Math.cos(a) * sun < -0.1 || Math.sin(a) > 0.4) return null;
          return <path key={`l${i}`} d={`M ${lx},${ly - 7} Q ${lx + 6},${ly - 2} ${lx + 4},${ly + 3} Q ${lx},${ly + 7} ${lx - 4},${ly + 3} Q ${lx - 6},${ly - 2} ${lx},${ly - 7} Z`} fill={mixHex(hi, '#FFF2C0', 0.35)} opacity={0.6} transform={`rotate(${rnd(i) * 80 - 40} ${lx} ${ly})`} />;
        })}
      </g>
      {/* tầng trước: cụm lá nổi khối, nét mảnh ở mép, đổ bóng xuống tán sau */}
      <g clipPath={`url(#cn${uid})`}>{frontD.map((d, i) => <path key={`fs${i}`} d={d} transform={`translate(${sway(i + 30) - sun * 6},16)`} fill="#120C10" opacity={0.35} />)}</g>
      {frontD.map((d, i) => (
        <g key={`f${i}`} transform={`translate(${sway(i + 30)},0)`}>
          <clipPath id={`fc${uid}${i}`}><path d={d} /></clipPath>
          <path d={d} fill={mid} />
          <g clipPath={`url(#fc${uid}${i})`}>
            <path d={d} fill={hi} transform={`translate(${sun * front[i][2] * 0.32},${-front[i][2] * 0.34})`} />
            <path d={d} fill={dark} opacity={0.55} transform={`translate(${-sun * front[i][2] * 0.1},${front[i][2] * 0.62})`} />
          </g>
          <path d={d} fill="none" stroke={ink} strokeWidth={SW * 0.55} strokeLinejoin="round" opacity={0.75} />
        </g>
      ))}
      {shrine && <Shrine x={250} y={20} s={0.95} />}
    </g>
  );
};

/** Nhà tranh nghèo, cũ, nhỏ, nhìn từ sân: mái rạ võng giữa, mép rạ tơi tả, chỗ trụi lộ kèo, vách đất nứt bong lộ phên,
 *  cột tre xiêu, cửa phên vá, mảnh chiếu rách che cửa sổ; quanh nhà cây cau, đống rơm, chum, cối, rào tre đổ.
 *  (x, y) = giữa nền hiên. `surround` false = chỉ có nhà. */
export const HutExterior: React.FC<{ x: number; y: number; size?: number; night?: boolean; doorGlow?: number; surround?: boolean }> = ({ x, y, size = 1, night = false, doorGlow = 0, surround = true }) => {
  const wall = night ? '#55452F' : '#BFA06F'; const thatch = night ? '#5E5034' : '#B39258';
  const thatchOld = night ? '#4A4230' : '#8F7A52';
  // mép mái tơi tả: răng cưa ngẫu nhiên
  const eave = Array.from({ length: 31 }, (_, i) => { const xx = -440 + i * (880 / 30); const sag = Math.sin((i / 30) * Math.PI) * 18; return `${xx},${-200 + sag + (i % 2 ? 14 + rnd(i) * 22 : 0)}`; }).join(' L ');
  const roof = `M -280,-450 Q 0,-418 280,-450 L 440,-200 L ${eave} Z`;
  const glow = doorGlow ? C.lamp : night ? C.nightDeep : '#33251A';
  return (
    <g transform={`translate(${x},${y}) scale(${size * 0.82})`}>
      {surround && <g>
        <ArecaPalm x={-640} y={10} h={700} lean={-50} night={night} />
        <ArecaPalm x={600} y={0} h={600} lean={40} night={night} seed={8} />
        <Haystack x={-680} y={24} s={1} night={night} />
        <Fence x0={430} x1={900} y={30} night={night} />
        {/* cột rào gãy đổ */}
        <path d="M 900,30 L 1000,-30" stroke={ink} strokeWidth={14} strokeLinecap="round" /><path d="M 900,30 L 1000,-30" stroke={night ? '#3E3626' : C.rom} strokeWidth={8} strokeLinecap="round" />
      </g>}
      {/* vách đất */}
      <Pigment>
        <path d="M -340,-230 L 340,-236 L 344,0 L -346,0 Z" fill={wall} stroke={ink} strokeWidth={SW} strokeLinejoin="round" />
      </Pigment>
      {Array.from({ length: 50 }, (_, i) => <path key={i} d={`M ${rnd(i + 20) * 660 - 330},${-220 + rnd(i + 40) * 210} l 10,${rnd(i) * 4}`} stroke={mixHex(wall, ink, 0.3)} strokeWidth={1.6} />)}
      {/* vết nứt + mảng bong lộ phên tre */}
      <path d="M -250,-200 l 20,40 l -12,30 l 24,46 M 210,-150 l -16,34 l 10,22 l -20,40" stroke={ink} strokeWidth={2.4} fill="none" />
      <g transform="translate(160,-110)">
        <path d="M 0,0 q 40,-16 80,2 q 10,34 -6,58 q -40,10 -74,-6 q -10,-30 0,-54 Z" fill={mixHex(wall, ink, 0.3)} stroke={ink} strokeWidth={2.6} />
        {[12, 26, 40].map((yy) => <path key={yy} d={`M 6,${yy} L 76,${yy}`} stroke={night ? '#4A4030' : C.rom} strokeWidth={5} />)}
      </g>
      {/* cửa sổ che chiếu rách */}
      <g transform="translate(-280,-190)">
        <rect x={0} y={0} width={130} height={96} fill={doorGlow ? C.lamp : night ? C.nightDeep : '#2E2218'} opacity={doorGlow ? 0.35 + doorGlow * 0.5 : 1} stroke={ink} strokeWidth={SW} />
        <path d="M -6,-4 L 136,-4 L 130,52 L 96,40 L 80,66 L 52,46 L 30,70 L 0,50 Z" fill={night ? '#5A4E3A' : '#CDB27A'} stroke={ink} strokeWidth={3} strokeLinejoin="round" />
        {[20, 46, 72, 98, 120].map((xx) => <path key={xx} d={`M ${xx},-2 L ${xx - 2},44`} stroke={mixHex('#CDB27A', ink, 0.4)} strokeWidth={1.6} />)}
      </g>
      {/* cửa phên vá, hé mở */}
      <rect x={-60} y={-200} width={130} height={200} fill={glow} opacity={doorGlow ? 0.4 + doorGlow * 0.6 : 1} stroke={ink} strokeWidth={SW} />
      <g transform="translate(-60,-200) skewY(-4)">
        <rect x={0} y={0} width={70} height={200} fill={night ? '#5A4A32' : C.rom} stroke={ink} strokeWidth={SW} />
        {Array.from({ length: 5 }, (_, k) => <path key={k} d={`M ${7 + k * 14},4 L ${7 + k * 14},196`} stroke={mixHex(C.rom, ink, 0.35)} strokeWidth={2.4} />)}
        {[40, 150].map((yy) => <rect key={yy} x={0} y={yy} width={70} height={10} fill={C.nau} stroke={ink} strokeWidth={2} />)}
        <rect x={20} y={80} width={34} height={30} fill={mixHex(C.rom, ink, 0.2)} stroke={ink} strokeWidth={2} strokeDasharray="5 4" />
      </g>
      {/* mái rạ cũ, võng */}
      <Pigment><path d={roof} fill={thatch} stroke={ink} strokeWidth={SW} strokeLinejoin="round" /></Pigment>
      <clipPath id={`hutroof${Math.round(x)}`}><path d={roof} /></clipPath>
      <g clipPath={`url(#hutroof${Math.round(x)})`}>
        {/* lớp rạ cũ sẫm màu + rêu */}
        <path d="M -440,-260 Q 0,-200 440,-260 L 440,-150 L -440,-150 Z" fill={thatchOld} opacity={0.7} />
        <path d="M -200,-420 q 40,-10 70,6 q 10,20 -20,26 q -40,4 -50,-32 Z" fill={night ? '#2E3A26' : '#6E7A44'} opacity={0.8} />
        {Array.from({ length: 110 }, (_, i) => { const xx = -440 + rnd(i) * 880; const yy = -450 + rnd(i + 3) * 260;
          return <path key={i} d={`M ${xx},${yy} l ${(xx / 440) * 12},${24 + rnd(i + 5) * 18}`} stroke={mixHex(thatch, ink, 0.5)} strokeWidth={2} />; })}
        {[-390, -320].map((yy, i) => <path key={i} d={`M -440,${yy + 60} Q 0,${yy + 90} 440,${yy + 60}`} stroke={mixHex(thatch, ink, 0.55)} strokeWidth={3} fill="none" />)}
        {/* chỗ trụi lộ kèo */}
        <g transform="translate(120,-360)">
          <path d="M 0,0 q 50,-14 96,6 q 8,30 -14,48 q -50,8 -82,-10 q -8,-24 0,-44 Z" fill={night ? '#1E1810' : '#3A2A1A'} stroke={ink} strokeWidth={2.6} />
          {[18, 52, 80].map((xx) => <path key={xx} d={`M ${xx},-4 L ${xx + 10},54`} stroke={C.nau} strokeWidth={6} />)}
        </g>
      </g>
      {/* nóc võng, buộc lạt */}
      <path d="M -296,-452 Q 0,-414 296,-452" stroke={ink} strokeWidth={16} fill="none" strokeLinecap="round" />
      <path d="M -296,-452 Q 0,-414 296,-452" stroke={mixHex(thatch, ink, 0.2)} strokeWidth={9} fill="none" strokeLinecap="round" />
      {[-200, -60, 80, 220].map((xx) => <path key={xx} d={`M ${xx},-450 l 0,18`} stroke={ink} strokeWidth={4} />)}
      {/* cột tre xiêu */}
      {[[-360, -6], [360, 5]].map(([cx, lean]) => (
        <g key={cx} transform={`rotate(${lean} ${cx} 0)`}>
          <rect x={cx - 12} y={-226} width={24} height={226} fill={night ? '#4A3B28' : C.nauLight} stroke={ink} strokeWidth={SW} />
          {[-170, -100, -40].map((yy) => <path key={yy} d={`M ${cx - 12},${yy} L ${cx + 12},${yy}`} stroke={ink} strokeWidth={2} />)}
        </g>
      ))}
      {/* nền hiên đất nện, sứt */}
      <path d="M -380,-4 L 380,-4 L 392,18 L 300,22 L 280,14 L -392,18 Z" fill={night ? '#43372A' : '#9E8260'} stroke={ink} strokeWidth={SW} strokeLinejoin="round" />
      {surround && <g><WaterUrn x={280} y={8} s={0.7} /><Mortar x={-250} y={20} s={0.85} /><Broom x={-400} y={10} s={0.8} /></g>}
    </g>
  );
};

/** Quán rượu ven chợ: lều tranh dột nát, vò xếp chồng, lá cờ "tửu". (x, y) = nền. */
export const WineShop: React.FC<{ x: number; y: number; size?: number }> = ({ x, y, size = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${size})`}>
    <path d="M -300,-330 L 0,-420 L 300,-330 L 260,-310 L 0,-380 L -260,-310 Z" fill={C.rom} stroke={ink} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M -80,-395 l -10,40 M 60,-400 l 6,30" stroke={C.paper} strokeWidth={10} />
    {[-250, 250].map((cx) => <rect key={cx} x={cx - 10} y={-320} width={20} height={320} fill={C.nau} stroke={ink} strokeWidth={SW} />)}
    <rect x={-230} y={-120} width={460} height={20} fill={C.nau} stroke={ink} strokeWidth={SW} />
    {[-180, -100, -20, 60, 140].map((jx) => <WineJar key={jx} x={jx} y={-100} size={0.7} />)}
    {[-140, -60, 20, 100].map((jx) => <WineJar key={`b${jx}`} x={jx} y={0} size={0.8} />)}
    <g transform="translate(250,-320)">
      <path d="M 0,0 L 0,-40" stroke={ink} strokeWidth={4} />
      <path d="M 0,-40 L 90,-34 L 86,40 L 0,30 Z" fill={C.son} stroke={ink} strokeWidth={SW} />
      <text x={43} y={12} textAnchor="middle" fontSize={44} fontWeight={700} fill={C.diep}>酒</text>
    </g>
  </g>
);

/** Đám đông dân làng: người thật thu nhỏ (nam/nữ, có người đội nón, gánh hàng), đứng so le có chiều sâu.
 *  `turnAway` 0..1 = quay lưng tránh mặt (cảnh cáo thị). */
export const Crowd: React.FC<{ x: number; y: number; n?: number; spread?: number; color?: string; turnAway?: number; size?: number; seed?: number }> = ({
  x, y, n = 8, spread = 700, turnAway = 0, size = 0.62, seed = 1,
}) => {
  const ROLES = ['dan', 'danNu', 'danGia', 'danNu2', 'treEm', 'dan', 'danNu'] as const;
  const people = Array.from({ length: n }, (_, i) => {
    const px = -spread / 2 + (i / Math.max(1, n - 1)) * spread + (rnd(seed + i) - 0.5) * 40;
    const depth = rnd(seed + i * 7); const s = size * (0.85 + depth * 0.3);
    const role = ROLES[(i + seed) % ROLES.length];
    const facing = (turnAway > 0.5 ? (px < 0 ? 'left' : 'right') : (rnd(seed + i * 3) > 0.5 ? 'left' : 'right')) as 'left' | 'right';
    const holding = role === 'danGia' ? 'cane' : role === 'treEm' ? 'none' : i % 4 === 2 ? 'baskets' : i % 5 === 1 ? 'pole' : 'none';
    return { px, py: depth * 40, s, role, facing, holding, walk: i % 3 === 0 && role !== 'danGia', hat: i % 2 === 0 && role !== 'treEm', i };
  }).sort((a, b) => a.py - b.py);
  return (
    <g transform={`translate(${x},${y})`}>
      {people.map((p) => (
        <g key={p.i} transform={`translate(${p.px - turnAway * (p.px < 0 ? 80 : -80)},${p.py})`}>
          <Person x={0} y={0} role={p.role} size={p.s} facing={p.facing} pose={p.walk ? 'walk' : 'stand'} walkPhase={p.i * 7}
            holding={p.holding as 'none'} jars={[1, 1]} face={turnAway > 0.5 ? 'stern' : p.i % 3 === 0 ? 'smile' : 'calm'} hat={p.hat} />
        </g>
      ))}
    </g>
  );
};

/** Sạp chợ: mái lá, mẹt hàng (rau, quả, cá), người bán ngồi. (x, y) = nền. */
export const MarketStall: React.FC<{ x: number; y: number; size?: number; goods?: 'veg' | 'fish' | 'cloth' }> = ({ x, y, size = 1, goods = 'veg' }) => (
  <g transform={`translate(${x},${y}) scale(${size})`}>
    <path d="M -200,-260 L 0,-320 L 200,-260 L 180,-240 L 0,-290 L -180,-240 Z" fill={C.rom} stroke={ink} strokeWidth={SW} strokeLinejoin="round" />
    {Array.from({ length: 20 }, (_, i) => <path key={i} d={`M ${-190 + i * 20},-250 l 4,18`} stroke={mixHex(C.rom, ink, 0.4)} strokeWidth={2} />)}
    {[-170, 170].map((cx) => <rect key={cx} x={cx - 8} y={-250} width={16} height={250} fill={C.nau} stroke={ink} strokeWidth={3} />)}
    <Person x={-60} y={0} role="danNu" pose="sit" size={0.55} facing="right" arms="hold" />
    <path d="M -10,-64 L 190,-64" stroke={ink} strokeWidth={4} />
    {goods === 'fish' ? (
      <g transform="translate(90,-30)"><ellipse rx={80} ry={22} fill="#B99560" stroke={ink} strokeWidth={3} />
        {[-40, -10, 20, 50].map((fx, i) => <path key={i} d={`M ${fx - 22},${-8 + (i % 2) * 6} q 20,-14 40,0 l 10,-8 l 0,16 l -10,-8 q -20,14 -40,0 Z`} fill="#9FB3B8" stroke={ink} strokeWidth={2} />)}</g>
    ) : goods === 'cloth' ? (
      <g transform="translate(90,-30)">{[C.cham, C.son, C.hoe, C.la].map((c, i) => <rect key={i} x={-70 + i * 36} y={-40} width={32} height={40} rx={6} fill={c} stroke={ink} strokeWidth={2.4} />)}</g>
    ) : (
      <g><Basket x={40} y={0} s={0.6} fill="veg" /><Basket x={140} y={0} s={0.6} fill="rice" /></g>
    )}
  </g>
);

/** Đình làng: mái ngói nhiều hàng, đầu đao cong vút, rồng chầu nóc, cột son, bậc đá, sân gạch; bảng cáo thị ở cột.
 *  (x, y) = nền. `notice` 0..1 khoanh đỏ tên. */
export const CommunalHouse: React.FC<{ x: number; y: number; size?: number; notice?: number }> = ({ x, y, size = 1, notice = 0 }) => {
  const roof = '#7A4A36';
  const roofPath = 'M -640,-380 Q -690,-470 -740,-490 Q -580,-470 -430,-610 L 430,-610 Q 580,-470 740,-490 Q 690,-470 640,-380 Z';
  return (
    <g transform={`translate(${x},${y}) scale(${size})`}>
      {/* sân gạch */}
      <path d="M -900,0 L 900,0 L 1100,200 L -1100,200 Z" fill="#B88A6A" stroke={ink} strokeWidth={SW} />
      {Array.from({ length: 6 }, (_, r) => <path key={r} d={`M ${-900 - r * 40},${r * 34} L ${900 + r * 40},${r * 34}`} stroke={mixHex('#B88A6A', ink, 0.4)} strokeWidth={2} />)}
      {Array.from({ length: 40 }, (_, c) => <path key={c} d={`M ${-900 + c * 46},0 L ${-1100 + c * 56},200`} stroke={mixHex('#B88A6A', ink, 0.35)} strokeWidth={1.6} />)}
      <Pigment>
        <rect x={-560} y={-380} width={1120} height={380} fill="#C79A66" stroke={ink} strokeWidth={SW} />
      </Pigment>
      {/* vách gỗ ván */}
      {Array.from({ length: 28 }, (_, i) => <path key={i} d={`M ${-560 + i * 40},-380 L ${-560 + i * 40},0`} stroke={mixHex('#C79A66', ink, 0.3)} strokeWidth={2} />)}
      {/* cửa bức bàn */}
      {[-345, 115].map((dx) => <g key={dx} transform={`translate(${dx},-300)`}><rect width={230} height={300} fill="#7A4E2E" stroke={ink} strokeWidth={SW} />
        {[0, 1, 2].map((k) => <rect key={k} x={14 + k * 72} y={20} width={58} height={110} fill="none" stroke={C.hoe} strokeWidth={3} />)}</g>)}
      <clipPath id="dinh-roof"><path d={roofPath} /></clipPath>
      <path d={roofPath} fill={roof} stroke={ink} strokeWidth={SW} strokeLinejoin="round" />
      <g clipPath="url(#dinh-roof)">
        {Array.from({ length: 8 }, (_, r) => <path key={r} d={`M -760,${-600 + r * 30} Q 0,${-590 + r * 32} 760,${-600 + r * 30}`} stroke={mixHex(roof, ink, 0.45)} strokeWidth={3} fill="none" />)}
        {Array.from({ length: 60 }, (_, c) => <path key={c} d={`M ${-740 + c * 25},-620 L ${-740 + c * 25},-370`} stroke={mixHex(roof, C.paper, 0.15)} strokeWidth={2} strokeDasharray="22 8" />)}
      </g>
      {/* nóc + rồng chầu + đầu đao */}
      <rect x={-450} y={-626} width={900} height={26} rx={8} fill={mixHex(roof, ink, 0.2)} stroke={ink} strokeWidth={SW} />
      {[-1, 1].map((sd) => (
        <g key={sd} transform={`translate(${sd * 430},-626) scale(${sd},1)`}>
          <path d="M 0,0 Q 30,-60 80,-50 Q 60,-30 70,-10 Q 40,-20 30,10 Z" fill={C.la} stroke={ink} strokeWidth={3} strokeLinejoin="round" />
          <path d="M 30,-30 q 10,-8 20,0" stroke={ink} strokeWidth={2} fill="none" />
        </g>
      ))}
      <g transform="translate(0,-640)"><circle r={22} fill={C.son} stroke={ink} strokeWidth={3} />{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <path key={i} d={`M ${Math.cos(i * Math.PI / 4) * 26},${Math.sin(i * Math.PI / 4) * 26} l ${Math.cos(i * Math.PI / 4) * 14},${Math.sin(i * Math.PI / 4) * 14}`} stroke={C.hoe} strokeWidth={4} />)}</g>
      {[-1, 1].map((sd) => <path key={sd} d={`M ${sd * 740},-490 q ${sd * 30},-40 ${sd * 10},-80`} stroke={ink} strokeWidth={8} fill="none" strokeLinecap="round" />)}
      <path d="M -600,-430 L 600,-430" stroke={ink} strokeWidth={3} opacity={0.6} />
      {[-460, -230, 0, 230, 460].map((cx) => (
        <g key={cx}>
          <rect x={cx - 20} y={-380} width={40} height={380} fill={C.son} stroke={ink} strokeWidth={SW} />
          <rect x={cx - 28} y={-18} width={56} height={18} fill="#9A9488" stroke={ink} strokeWidth={2.4} />
        </g>
      ))}
      {/* câu đối hai cột giữa */}
      <g transform="translate(-230,-360)"><rect x={-14} y={0} width={28} height={240} fill={C.hoe} stroke={ink} strokeWidth={2} />{Array.from({ length: 5 }, (_, i) => <rect key={i} x={-7} y={20 + i * 44} width={14} height={22} fill={ink} opacity={0.7} />)}</g>
      <g transform="translate(230,-360)"><rect x={-14} y={0} width={28} height={240} fill={C.hoe} stroke={ink} strokeWidth={2} />{Array.from({ length: 5 }, (_, i) => <rect key={i} x={-7} y={20 + i * 44} width={14} height={22} fill={ink} opacity={0.7} />)}</g>
      {/* bậc đá */}
      {[0, 1, 2].map((i) => <rect key={i} x={-560 - i * 20} y={i * 16} width={1120 + i * 40} height={16} fill="#A29C90" stroke={ink} strokeWidth={2.4} />)}
      {/* cáo thị */}
      <g transform="translate(-140,-330)">
        <rect x={0} y={0} width={280} height={220} fill={C.diep} stroke={ink} strokeWidth={SW} />
        <rect x={0} y={0} width={280} height={36} fill={C.son} stroke={ink} strokeWidth={3} />
        <text x={140} y={28} textAnchor="middle" fontSize={26} fontWeight={700} fill={C.diep}>告示</text>
        {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M 24,${62 + i * 22} L ${200 + ((i * 41) % 60)},${62 + i * 22}`} stroke={ink} strokeWidth={4} opacity={0.75} />)}
        <rect x={236} y={176} width={30} height={30} fill={C.son} opacity={0.85} />
        {notice > 0 && <ellipse cx={150} cy={150} rx={86} ry={22} fill="none" stroke={C.son} strokeWidth={7} pathLength={1} strokeDasharray={`${notice} 1`} transform="rotate(-4 150 150)" />}
      </g>
    </g>
  );
};

/** Trống làng có giá, mặt trống rung khi đánh (`beat` = khung các nhịp đánh). (x, y) = chân giá. */
export const VillageDrum: React.FC<{ x: number; y: number; size?: number; hits?: number[] }> = ({ x, y, size = 1, hits = [] }) => {
  const frame = useCurrentFrame();
  const last = hits.filter((h) => h <= frame).pop();
  const k = last === undefined ? 0 : Math.max(0, 1 - (frame - last) / 8);
  const wood = C.nau;
  return (
    <g transform={`translate(${x},${y}) scale(${size})`}>
      {/* giá trống: hai chân chéo, xà ngang, chốt */}
      {[-1, 1].map((sd) => (
        <g key={sd}>
          <path d={`M ${sd * 120},0 L ${sd * 76},-250`} stroke={ink} strokeWidth={20} strokeLinecap="round" />
          <path d={`M ${sd * 120},0 L ${sd * 76},-250`} stroke={wood} strokeWidth={13} strokeLinecap="round" />
          <rect x={sd * 120 - 18} y={-8} width={36} height={12} fill={mixHex(wood, ink, 0.3)} stroke={ink} strokeWidth={2.4} />
        </g>
      ))}
      <path d="M -104,-70 L 104,-70" stroke={ink} strokeWidth={14} strokeLinecap="round" /><path d="M -104,-70 L 104,-70" stroke={wood} strokeWidth={8} strokeLinecap="round" />
      {/* tang trống: ván gỗ ghép, sơn son, đai */}
      <ellipse cx={0} cy={-200} rx={124 + k * 4} ry={92} fill={C.son} stroke={ink} strokeWidth={SW} />
      {[-90, -60, -30, 30, 60, 90].map((dx) => <path key={dx} d={`M ${dx * 1.3},${-200 - Math.sqrt(Math.max(0, 1 - (dx * 1.3 / 124) ** 2)) * 90} Q ${dx * 1.38},-200 ${dx * 1.3},${-200 + Math.sqrt(Math.max(0, 1 - (dx * 1.3 / 124) ** 2)) * 90}`} stroke={C.sonDeep} strokeWidth={2} fill="none" />)}
      <ellipse cx={20} cy={-200} rx={112} ry={84} fill="none" stroke={C.hoe} strokeWidth={4} opacity={0.7} />
      {/* mặt da trâu có đinh tán viền */}
      <ellipse cx={-10} cy={-200} rx={72 + k * 8} ry={82} fill="#E8C690" stroke={ink} strokeWidth={SW} />
      {Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * Math.PI * 2; return <circle key={i} cx={-10 + Math.cos(a) * 66} cy={-200 + Math.sin(a) * 75} r={3} fill={ink} />; })}
      <circle cx={-10} cy={-200} r={26} fill="none" stroke={C.son} strokeWidth={4} />
      <path d="M -10,-226 Q 6,-212 -10,-200 Q -26,-188 -10,-174" stroke={C.son} strokeWidth={4} fill="none" />
      <path d="M -50,-240 Q -60,-210 -50,-180" stroke={C.diep} strokeWidth={4} fill="none" opacity={0.7} strokeLinecap="round" />
      {/* dùi trống tựa chân */}
      <path d="M 150,0 L 110,-130" stroke={ink} strokeWidth={10} strokeLinecap="round" /><path d="M 150,0 L 110,-130" stroke={C.nauLight} strokeWidth={5} strokeLinecap="round" />
      <circle cx={110} cy={-132} r={9} fill={C.son} stroke={ink} strokeWidth={2.4} />
      {k > 0 && [0, 1, 2].map((i) => <path key={i} d={`M ${-110 - i * 26},${-260 - i * 10} q -20,60 0,120`} stroke={ink} strokeWidth={4} fill="none" opacity={k} />)}
    </g>
  );
};

/** Sân đất trước nhà (đêm/ngày), dùng làm nền cho cảnh ngoài hiên. */
export const Yard: React.FC<{ night?: boolean; y?: number }> = ({ night = false, y = 760 }) => { const { W, H } = useSize(); return (
  <g>
    <Pigment><rect x={-300} y={y} width={W + 600} height={H - y + 300} fill={night ? '#3A3226' : '#B9966A'} /></Pigment>
    <rect x={-300} y={y} width={W + 600} height={H - y + 300} fill="url(#lk-dots)" opacity={0.5} />
    <path d={`M -300,${y} L ${W + 300},${y}`} stroke={ink} strokeWidth={SW} />
  </g>
); };

/** Gốc chặt củi: vỏ sần, vòng gỗ, vết rìu; khúc củi chẻ lộ thớ gỗ, dăm gỗ vương. `split` 0..1 tách hai nửa. */
export const ChoppingBlock: React.FC<{ x: number; y: number; size?: number; split?: number }> = ({ x, y, size = 1, split = 0 }) => {
  const bark = C.nau; const heart = '#D7B07A';
  return (
    <g transform={`translate(${x},${y}) scale(${size})`}>
      {/* dăm gỗ */}
      {[[-90, -2, 20], [-70, 4, -30], [80, 2, 40], [100, -4, -10], [60, 6, 70]].map(([cx, cy, r], i) => <path key={i} d="M -8,0 L 8,-2 L 6,3 L -7,4 Z" transform={`translate(${cx},${cy}) rotate(${r})`} fill={heart} stroke={ink} strokeWidth={1.6} />)}
      {/* gốc */}
      <path d="M -66,0 Q -70,-10 -58,-14 L -54,-70 L 54,-70 L 58,-14 Q 72,-10 66,0 Z" fill={bark} stroke={ink} strokeWidth={SW} strokeLinejoin="round" />
      {[-40, -16, 10, 34].map((bx, i) => <path key={i} d={`M ${bx},-66 q ${4 - i * 2},26 -2,60`} stroke={mixHex(bark, ink, 0.45)} strokeWidth={3} fill="none" />)}
      {[-50, 44].map((bx) => <path key={bx} d={`M ${bx},-40 q 6,-6 4,-14`} stroke={ink} strokeWidth={2} fill="none" />)}
      <ellipse cx={0} cy={-70} rx={56} ry={15} fill={heart} stroke={ink} strokeWidth={SW} />
      {[42, 30, 18, 8].map((r) => <ellipse key={r} cx={0} cy={-70} rx={r} ry={r * 0.27} fill="none" stroke={mixHex(heart, ink, 0.35)} strokeWidth={1.4} />)}
      <path d="M -30,-74 L 6,-64 M 10,-78 L 34,-68" stroke={ink} strokeWidth={2.6} />
      {/* khúc củi chẻ */}
      {[-1, 1].map((s) => (
        <g key={s} transform={`rotate(${s * split * 30} ${s * split * 50} -72) translate(${s * split * 50},0)`}>
          <path d={s < 0 ? 'M -2,-150 L -30,-150 Q -36,-110 -30,-72 L -2,-72 Z' : 'M 2,-150 L 30,-150 Q 36,-110 30,-72 L 2,-72 Z'} fill={split > 0 ? heart : C.nauLight} stroke={ink} strokeWidth={SW} strokeLinejoin="round" />
          {split > 0 && [0, 1, 2].map((k) => <path key={k} d={`M ${s * (8 + k * 8)},-146 q ${s * 3},38 0,72`} stroke={mixHex(heart, ink, 0.35)} strokeWidth={1.6} fill="none" />)}
          <path d={s < 0 ? 'M -30,-150 Q -36,-110 -30,-72' : 'M 30,-150 Q 36,-110 30,-72'} stroke={bark} strokeWidth={8} fill="none" />
        </g>
      ))}
    </g>
  );
};

/** Người áo trắng đứng canh trên mái: áo choàng trắng nhiều nếp, tay áo rộng bay, dải lụa, mặt khuất sau quầng sáng; sương mờ quanh chân. */
export const Guardian: React.FC<{ x: number; y: number; size?: number; k?: number }> = ({ x, y, size = 1, k = 1 }) => {
  const frame = useCurrentFrame();
  const fl = Math.sin(frame / 14) * 10;
  const robe = '#F4F1EA'; const fold = '#C9C3B6';
  return (
    <g transform={`translate(${x},${y + Math.sin(frame / 30) * 6}) scale(${size})`} opacity={k * (0.7 + 0.12 * Math.sin(frame / 17))}>
      <ellipse cx={0} cy={-200} rx={170} ry={290} fill="url(#lk-glow-halo)" opacity={0.55} />
      {/* dải lụa bay */}
      <path d={`M -40,-200 Q -140,${-170 + fl} -200,${-110 + fl} Q -150,${-130 + fl} -110,${-150 + fl * 0.5}`} fill="none" stroke={C.hoeLight} strokeWidth={8} strokeLinecap="round" opacity={0.8} />
      <path d={`M 40,-200 Q 150,${-160 - fl} 210,${-90 - fl} Q 160,${-120 - fl} 116,${-150 - fl * 0.5}`} fill="none" stroke={C.hoeLight} strokeWidth={8} strokeLinecap="round" opacity={0.8} />
      {/* thân áo choàng */}
      <path d={`M -56,0 Q -82,-150 -44,-286 Q 0,-306 44,-286 Q 82,-150 56,0 Q 30,${12 + fl * 0.3} 0,6 Q -30,${12 - fl * 0.3} -56,0 Z`} fill={robe} stroke={ink} strokeWidth={3} />
      {[-30, -10, 12, 32].map((dx, i) => <path key={i} d={`M ${dx * 0.6},-270 Q ${dx * 1.2},-140 ${dx * 1.3},-4`} stroke={fold} strokeWidth={2.4} fill="none" />)}
      <path d="M -40,-282 L 0,-220 L 40,-282" stroke={fold} strokeWidth={3} fill="none" />
      {/* tay áo rộng chắp trước */}
      {[-1, 1].map((sd) => <path key={sd} d={`M ${sd * 44},-270 Q ${sd * 100},${-200 + fl * 0.3} ${sd * 90},-130 Q ${sd * 40},-140 ${sd * 6},-170 Q ${sd * 20},-230 ${sd * 44},-270 Z`} fill={robe} stroke={ink} strokeWidth={3} strokeLinejoin="round" />)}
      {[-1, 1].map((sd) => <path key={`f${sd}`} d={`M ${sd * 60},-240 Q ${sd * 80},-190 ${sd * 72},-140`} stroke={fold} strokeWidth={2} fill="none" />)}
      {/* đầu: búi, mặt khuất sáng */}
      <circle cx={0} cy={-324} r={34} fill={robe} stroke={ink} strokeWidth={3} />
      <circle cx={0} cy={-324} r={26} fill={C.halo} opacity={0.5} />
      <circle cx={0} cy={-366} r={13} fill={ink} opacity={0.7} />
      <path d="M -14,-372 L 14,-372" stroke={C.hoe} strokeWidth={3} />
      {/* sương chân */}
      {[0, 1, 2].map((i) => <ellipse key={i} cx={(i - 1) * 50 + Math.sin(frame / 20 + i) * 8} cy={-4} rx={80} ry={14} fill={C.diep} opacity={0.35} />)}
    </g>
  );
};
