// Bối cảnh & đạo cụ tập 4 (Tiếng đàn): đàn thần, vệt tiếng đàn, cũi gỗ, song sắt & ngục đá, hồ sen, cổng dinh,
// rương vàng, xích, bọ hung lăn hòn đất. Cùng ngôn ngữ hình với kit/legend & kit/cave: nét mực + khối cel theo <SceneLight>.
// (x, y) = điểm chạm đất (trừ khi ghi khác).
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C, STROKE, mixHex } from './theme';
import { useSize } from './paper';
import { rnd } from './detail';
import { Cel, useLighting } from '../characters/Cel';
import { smoothPath, type V2 } from '../characters/rig';

const ink = C.ink;
const SW = STROKE.regular;

/** Đàn thần (dáng đàn nguyệt): bầu tròn, cần dài, 2 dây. (x, y) = tâm bầu đàn. `glow` 0..1 phát sáng. */
export const MagicLute: React.FC<{ x: number; y: number; s?: number; rot?: number; glow?: number; pluck?: number }> = ({ x, y, s = 1, rot = 0, glow = 0, pluck = 0 }) => {
  const Lg = useLighting(x);
  const f = useCurrentFrame();
  const wob = pluck * Math.sin(f * 2.2) * 4;
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
      {glow > 0 && <ellipse cx={0} cy={-160} rx={260} ry={300} fill="#FFE6A8" opacity={0.35 * glow} style={{ filter: 'blur(40px)' }} />}
      {/* cần đàn */}
      <Cel d="M -16,-80 L -12,-420 Q 0,-440 12,-420 L 16,-80 Z" fill="#7A4A26" light={Lg} off={6} />
      {/* đầu đàn cong */}
      <Cel d="M -14,-420 Q -10,-480 22,-500 Q 40,-505 34,-488 Q 10,-470 14,-420 Z" fill="#6A3E1E" light={Lg} off={5} />
      <circle cx={-22} cy={-450} r={7} fill="#D6A14A" stroke={ink} strokeWidth={2.5} /><circle cx={22} cy={-440} r={7} fill="#D6A14A" stroke={ink} strokeWidth={2.5} />
      {/* phím */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <rect key={i} x={-18} y={-130 - i * 34} width={36} height={6} rx={2} fill="#E8D4A8" stroke={ink} strokeWidth={2} />)}
      {/* bầu đàn */}
      <Cel d={smoothPath(Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2; return [Math.cos(a) * 130, Math.sin(a) * 130] as V2; }), true, 1 / 6)} fill="#9A5E2E" light={Lg} off={12}>
        <circle cx={0} cy={0} r={98} fill="none" stroke="#6A3E1E" strokeWidth={4} />
        <circle cx={-40} cy={-40} r={30} fill="#fff" opacity={0.1} />
        {/* hoa văn mây vàng */}
        <path d="M -60,40 q 20,-24 40,0 t 40,0 t 40,0" stroke="#D6A14A" strokeWidth={4} fill="none" />
        <rect x={-40} y={52} width={80} height={14} rx={4} fill="#3A2412" stroke={ink} strokeWidth={2} />
      </Cel>
      {/* dây đàn */}
      {[-6, 6].map((dx, i) => <path key={i} d={`M ${dx},58 Q ${dx + wob * (i ? -1 : 1)},-180 ${dx},-440`} stroke="#F4E6C0" strokeWidth={2.2} fill="none" />)}
      {glow > 0 && [0, 1, 2, 3, 4, 5].map((i) => { const a = (i / 6) * Math.PI * 2 + f / 30; return <circle key={i} cx={Math.cos(a) * 170} cy={-120 + Math.sin(a) * 230} r={5} fill="#FFF2C8" opacity={glow * (0.5 + 0.5 * Math.sin(f / 5 + i))} />; })}
    </g>
  );
};

/** Vệt tiếng đàn: dải sáng uốn lượn từ (x0,y0) tới (x1,y1), kèm nốt nhạc trôi. `k` 0..1 độ dài đã bay. */
export const NoteTrails: React.FC<{ x0: number; y0: number; x1: number; y1: number; k?: number; n?: number; amp?: number; color?: string }> = ({ x0, y0, x1, y1, k = 1, n = 3, amp = 80, color = '#FFE6A8' }) => {
  const f = useCurrentFrame();
  const pts = (j: number) => {
    const out: V2[] = [];
    const steps = 40;
    for (let i = 0; i <= steps * k; i++) {
      const t = i / steps;
      const px = x0 + (x1 - x0) * t; const py = y0 + (y1 - y0) * t;
      const nx = -(y1 - y0); const ny = x1 - x0; const L = Math.hypot(nx, ny) || 1;
      const w = Math.sin(t * Math.PI * 3 + f / 9 + j * 2) * amp * (0.4 + 0.6 * Math.sin(t * Math.PI));
      out.push([px + (nx / L) * (w + (j - (n - 1) / 2) * 30), py + (ny / L) * (w + (j - (n - 1) / 2) * 30)]);
    }
    return out;
  };
  return (
    <g>
      {Array.from({ length: n }, (_, j) => {
        const p = pts(j); if (p.length < 2) return null;
        const d = smoothPath(p, false, 1 / 6);
        return (
          <g key={j}>
            <path d={d} stroke={color} strokeWidth={22} fill="none" opacity={0.25} style={{ filter: 'blur(8px)' }} strokeLinecap="round" />
            <path d={d} stroke="#FFF8E0" strokeWidth={4} fill="none" opacity={0.85} strokeLinecap="round" />
          </g>
        );
      })}
      {Array.from({ length: 6 }, (_, i) => {
        const t = (((f / 90) + i / 6) % 1) * k;
        const px = x0 + (x1 - x0) * t + Math.sin(f / 10 + i) * 40; const py = y0 + (y1 - y0) * t + Math.cos(f / 12 + i) * 40;
        return (
          <g key={`n${i}`} transform={`translate(${px},${py}) rotate(${Math.sin(f / 15 + i) * 15})`} opacity={0.9 * Math.sin(Math.PI * Math.min(1, t / Math.max(0.01, k)))}>
            <ellipse cx={0} cy={0} rx={14} ry={10} fill="#FFF2C8" stroke={ink} strokeWidth={2} transform="rotate(-20)" />
            <path d="M 12,-4 L 12,-50 q 16,6 18,22" stroke="#FFF2C8" strokeWidth={4} fill="none" />
          </g>
        );
      })}
    </g>
  );
};

/** Cũi gỗ nhốt người (dưới hang). (x, y) = giữa đáy. `open` 0..1: các nan phía trước bị bẻ văng. */
export const Cage: React.FC<{ x: number; y: number; s?: number; open?: number; w?: number; h?: number }> = ({ x, y, s = 1, open = 0, w = 360, h = 420 }) => {
  const Lg = useLighting(x);
  const wood = '#6A4A2E';
  const n = 7;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <ellipse cx={0} cy={6} rx={w * 0.62} ry={22} fill="#000" opacity={0.3} style={{ filter: 'blur(6px)' }} />
      <Cel d={`M ${-w / 2 - 20},-18 L ${w / 2 + 20},-18 L ${w / 2 + 20},0 L ${-w / 2 - 20},0 Z`} fill={wood} light={Lg} off={5} />
      <Cel d={`M ${-w / 2 - 20},${-h - 18} L ${w / 2 + 20},${-h - 18} L ${w / 2 + 20},${-h} L ${-w / 2 - 20},${-h} Z`} fill={wood} light={Lg} off={5} />
      {Array.from({ length: n }, (_, i) => {
        const bx = -w / 2 + (i / (n - 1)) * w;
        const mid = i > 1 && i < n - 2;
        const k = mid ? open : 0;
        const rot = k * (i % 2 ? 50 : -60); const dx = k * (i - n / 2) * 60; const dy = k * 40;
        return (
          <g key={i} transform={`translate(${bx + dx},${-h / 2 + dy}) rotate(${rot})`} opacity={1 - k * 0.2}>
            <Cel d={`M -10,${-h / 2} L 10,${-h / 2} L 10,${mid && k > 0 ? h * 0.1 : h / 2} L -10,${mid && k > 0 ? h * 0.1 : h / 2} Z`} fill={mixHex(wood, '#8A6A44', (i % 3) * 0.2)} light={Lg} off={4} />
          </g>
        );
      })}
      {/* dây buộc */}
      {[-1, 1].map((sd) => <path key={sd} d={`M ${sd * w / 2 - 14},${-h - 4} l 28,0 M ${sd * w / 2 - 14},-10 l 28,0`} stroke="#B89A62" strokeWidth={6} />)}
    </g>
  );
};

/** Hàng song sắt phủ ngang khung (nhìn qua song vào ngục, hoặc từ trong nhìn ra). */
export const CellBars: React.FC<{ x0?: number; x1?: number; y0?: number; y1?: number; n?: number; w?: number; tone?: string }> = ({ x0, x1, y0, y1, n = 9, w = 30, tone = '#3A3A40' }) => {
  const { W, H } = useSize();
  const a = x0 ?? -40; const b = x1 ?? W + 40; const t = y0 ?? -40; const btm = y1 ?? H + 40;
  const Lg = useLighting(W / 2);
  return (
    <g>
      {[t + 60, btm - 120].map((yy, i) => <Cel key={i} d={`M ${a},${yy} L ${b},${yy} L ${b},${yy + w * 0.9} L ${a},${yy + w * 0.9} Z`} fill={tone} light={Lg} off={5} />)}
      {Array.from({ length: n }, (_, i) => {
        const x = a + ((i + 0.5) / n) * (b - a);
        return (
          <g key={i}>
            <Cel d={`M ${x - w / 2},${t} L ${x + w / 2},${t} L ${x + w / 2},${btm} L ${x - w / 2},${btm} Z`} fill={tone} light={Lg} off={6} />
            <path d={`M ${x - w / 4},${t} L ${x - w / 4},${btm}`} stroke="#fff" strokeWidth={3} opacity={0.12} />
            {[0.2, 0.5, 0.8].map((r) => <circle key={r} cx={x} cy={t + (btm - t) * r} r={3} fill={mixHex(tone, '#8A4A2A', 0.5)} />)}
          </g>
        );
      })}
    </g>
  );
};

/** Ngục đá: vách đá xếp, nền rơm, ô cửa sổ nhỏ có trăng. */
export const PrisonCell: React.FC<{ night?: boolean; window?: number }> = ({ night = true, window: wx }) => {
  const { W, H, vertical: V } = useSize();
  const floor = V ? H * 0.68 : H * 0.72;
  const stone = night ? '#3A3C44' : '#6A6660';
  const wxx = wx ?? W * (V ? 0.7 : 0.72);
  return (
    <g>
      <rect x={-400} y={-400} width={W + 800} height={floor + 400} fill={stone} />
      {Array.from({ length: Math.ceil((floor + 400) / 70) }, (_, r) => Array.from({ length: Math.ceil((W + 800) / 160) + 1 }, (_, c) => (
        <rect key={`${r}-${c}`} x={-400 + c * 160 - (r % 2) * 80} y={-400 + r * 70} width={156} height={66} rx={10} fill={mixHex(stone, r % 3 ? '#000' : '#fff', 0.06 + rnd(r * 31 + c) * 0.06)} stroke={mixHex(stone, '#000', 0.35)} strokeWidth={3} />
      )))}
      {/* ô cửa sổ có song + ánh trăng */}
      <g transform={`translate(${wxx},${V ? 520 : 240})`}>
        <rect x={-90} y={-70} width={180} height={140} fill={night ? '#3C5272' : '#C8D8E0'} stroke={ink} strokeWidth={SW} />
        <circle cx={30} cy={-20} r={26} fill="#E8E4C8" opacity={night ? 0.9 : 0} />
        {[-45, 0, 45].map((dx) => <rect key={dx} x={dx - 7} y={-70} width={14} height={140} fill="#2A2A30" stroke={ink} strokeWidth={2} />)}
      </g>
      <rect x={-400} y={floor} width={W + 800} height={H} fill={night ? '#4A4234' : '#7A6A48'} />
      {/* rơm */}
      {Array.from({ length: 60 }, (_, i) => { const x = rnd(i) * W; const y = floor + 20 + rnd(i + 7) * (H - floor - 20); return <path key={i} d={`M ${x},${y} l ${30 + rnd(i + 3) * 30},${-6 + rnd(i + 5) * 12}`} stroke={i % 3 ? '#B89A52' : '#8A7038'} strokeWidth={4} strokeLinecap="round" opacity={0.8} />; })}
    </g>
  );
};

/** Ổ rơm chỗ nằm (x, y) = giữa đáy. */
export const StrawBed: React.FC<{ x: number; y: number; w?: number }> = ({ x, y, w = 520 }) => {
  const Lg = useLighting(x);
  return (
    <g transform={`translate(${x},${y})`}>
      <Cel d={`M ${-w / 2},0 Q ${-w / 2 + 20},-50 0,-56 Q ${w / 2 - 20},-50 ${w / 2},0 Z`} fill="#B89A52" light={Lg} off={8}>
        {Array.from({ length: 22 }, (_, i) => <path key={i} d={`M ${-w / 2 + 20 + rnd(i) * (w - 40)},${-8 - rnd(i + 3) * 40} l ${24 + rnd(i + 9) * 24},${-4 + rnd(i) * 8}`} stroke="#7A6230" strokeWidth={3} strokeLinecap="round" />)}
      </Cel>
    </g>
  );
};

/** Hồ sen trong dinh: mặt nước elip, lá sen, hoa sen. (x, y) = tâm hồ. */
export const LotusPond: React.FC<{ x: number; y: number; rx?: number; ry?: number; seed?: number; dusk?: boolean }> = ({ x, y, rx = 600, ry = 120, seed = 1, dusk = false }) => {
  const f = useCurrentFrame();
  const Lg = useLighting(x);
  const water = dusk ? '#6A7A86' : '#5E8E92';
  return (
    <g>
      <ellipse cx={x} cy={y} rx={rx + 26} ry={ry + 14} fill="#8A8478" stroke={ink} strokeWidth={SW} />
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={water} stroke={ink} strokeWidth={SW} />
      {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M ${x - rx * 0.6 + i * rx * 0.3 + Math.sin(f / 20 + i) * 10},${y - ry * 0.3 + (i % 2) * ry * 0.5} q 30,-8 60,0`} stroke="#CFE2EA" strokeWidth={3} fill="none" opacity={0.6} />)}
      {Array.from({ length: 9 }, (_, i) => {
        const a = rnd(seed + i * 3) * Math.PI * 2; const r = 0.3 + rnd(seed + i) * 0.6;
        const lx = x + Math.cos(a) * rx * r; const ly = y + Math.sin(a) * ry * r; const sz = 0.7 + rnd(seed + i * 7) * 0.6;
        return (
          <g key={i} transform={`translate(${lx},${ly}) scale(${sz})`}>
            <Cel d="M -60,0 A 60,22 0 1 1 60,0 A 60,22 0 0 1 4,4 L 0,-4 Z" fill={dusk ? '#4E6A3A' : '#5E8A3E'} light={Lg} off={5}>
              <path d="M 0,0 L -40,-10 M 0,0 L 30,-14 M 0,0 L 40,8" stroke="#3E5A2A" strokeWidth={2} />
            </Cel>
            {i % 3 === 0 && (
              <g transform="translate(10,-14)">
                {[-30, 0, 30].map((r) => <Cel key={r} d="M 0,0 Q -16,-30 0,-52 Q 16,-30 0,0 Z" fill="#F0A6B4" light={Lg} off={4}><path d="M 0,-8 L 0,-40" stroke="#D07888" strokeWidth={1.5} /></Cel>).map((el, k) => <g key={k} transform={`rotate(${[-30, 0, 30][k]})`}>{el}</g>)}
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
};

/** Cổng dinh: hai cột gỗ đỏ, mái ngói cong, hai cánh cửa. (x, y) = giữa chân cổng. `open` 0..1. */
export const Gate: React.FC<{ x: number; y: number; s?: number; open?: number; night?: boolean }> = ({ x, y, s = 1, open = 0, night = false }) => {
  const Lg = useLighting(x);
  const red = night ? '#5A2420' : '#9A3A2A'; const roof = night ? '#2A2A36' : '#3A4452';
  const wall = night ? '#4A4640' : '#C8B898';
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      {/* tường hai bên */}
      {[-1, 1].map((sd) => <Cel key={`w${sd}`} d={`M ${sd * 230},0 L ${sd * 1400},0 L ${sd * 1400},-300 L ${sd * 230},-300 Z`} fill={wall} light={Lg} off={8}>
        <rect x={sd > 0 ? 230 : -1400} y={-330} width={1170} height={34} fill={roof} stroke={ink} strokeWidth={SW} />
      </Cel>)}
      {/* lối cổng tối */}
      <rect x={-190} y={-470} width={380} height={470} fill={night ? '#0E0E14' : '#2A2420'} />
      {/* cánh cửa */}
      {[-1, 1].map((sd) => {
        const k = 1 - open * 0.85;
        return <Cel key={`d${sd}`} d={`M ${sd * 190},0 L ${sd * (190 - 190 * k)},0 L ${sd * (190 - 190 * k)},-470 L ${sd * 190},-470 Z`} fill={red} light={Lg} off={6}>
          {[0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => <circle key={`${r}${c}`} cx={sd * (190 - 190 * k * (0.2 + c * 0.3))} cy={-80 - r * 100} r={8} fill="#D6A14A" stroke={ink} strokeWidth={2} />))}
        </Cel>;
      })}
      {/* cột */}
      {[-1, 1].map((sd) => <Cel key={`c${sd}`} d={`M ${sd * 190 - 36},0 L ${sd * 190 + 36},0 L ${sd * 190 + 30},-560 L ${sd * 190 - 30},-560 Z`} fill={red} light={Lg} off={8} />)}
      {/* xà + biển */}
      <Cel d="M -260,-560 L 260,-560 L 260,-520 L -260,-520 Z" fill={red} light={Lg} off={5} />
      <rect x={-110} y={-640} width={220} height={70} fill="#2A2A30" stroke={C.hoe} strokeWidth={5} />
      <path d="M -60,-605 l 120,0 M -40,-620 l 0,30 M 30,-620 l 0,30" stroke={C.hoe} strokeWidth={5} />
      {/* mái cong */}
      <Cel d="M -340,-640 Q -200,-680 0,-690 Q 200,-680 340,-640 Q 380,-660 400,-700 Q 300,-740 0,-780 Q -300,-740 -400,-700 Q -380,-660 -340,-640 Z" fill={roof} light={Lg} off={8}>
        {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M ${-300 + i * 55},${-650 - Math.cos(((i - 5.5) / 6) * 1.4) * 40} l 0,-60`} stroke="#1A1E26" strokeWidth={3} opacity={0.6} />)}
      </Cel>
    </g>
  );
};

/** Rương vàng bạc (x, y) = giữa đáy. `open` 0..1 nắp mở, vàng lấp lánh. */
export const TreasureChest: React.FC<{ x: number; y: number; s?: number; open?: number; glow?: number }> = ({ x, y, s = 1, open = 1, glow = 0.6 }) => {
  const Lg = useLighting(x);
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <ellipse cx={0} cy={6} rx={180} ry={20} fill="#000" opacity={0.35} style={{ filter: 'blur(6px)' }} />
      {glow > 0 && <ellipse cx={0} cy={-160} rx={200} ry={120} fill="#FFD27A" opacity={glow * 0.35} style={{ filter: 'blur(30px)' }} />}
      <g transform={`translate(0,-170) rotate(${-open * 70} -150 0)`}>
        <Cel d="M -150,0 Q -150,-80 0,-90 Q 150,-80 150,0 Z" fill="#7A4A26" light={Lg} off={8}><path d="M -150,-10 L 150,-10" stroke={C.hoe} strokeWidth={8} /></Cel>
      </g>
      {open > 0.3 && Array.from({ length: 14 }, (_, i) => <circle key={i} cx={-120 + (i % 7) * 40} cy={-170 - (i > 6 ? 30 : 6) + rnd(i) * 10} r={18} fill={i % 4 ? '#E2B54A' : '#C8CCD0'} stroke={ink} strokeWidth={2.5} />)}
      <Cel d="M -150,-170 L 150,-170 L 140,0 L -140,0 Z" fill="#8A5A2E" light={Lg} off={10}>
        {[-1, 1].map((sd) => <rect key={sd} x={sd * 100 - 12} y={-170} width={24} height={170} fill={C.hoe} stroke={ink} strokeWidth={2.5} />)}
        <rect x={-22} y={-110} width={44} height={50} rx={6} fill={C.hoe} stroke={ink} strokeWidth={3} />
      </Cel>
      {glow > 0 && [0, 1, 2].map((i) => { const t = (f / 20 + i / 3) % 1; return <path key={`s${i}`} d={`M ${-80 + i * 80},${-200 - t * 30} l 6,-14 l 6,14 l 14,6 l -14,6 l -6,14 l -6,-14 l -14,-6 Z`} fill="#FFF6D0" opacity={glow * Math.sin(t * Math.PI)} />; })}
    </g>
  );
};

/** Sợi xích sắt từ (x0,y0) tới (x1,y1), võng `sag`. */
export const Chain: React.FC<{ x0: number; y0: number; x1: number; y1: number; sag?: number; s?: number }> = ({ x0, y0, x1, y1, sag = 40, s = 1 }) => {
  const L = Math.hypot(x1 - x0, y1 - y0); const n = Math.max(3, Math.round(L / (36 * s)));
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const t = (i + 0.5) / n; const px = x0 + (x1 - x0) * t; const py = y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * sag;
        const ang = (Math.atan2(y1 - y0 + Math.cos(t * Math.PI) * sag * Math.PI / n, x1 - x0) * 180) / Math.PI;
        return <ellipse key={i} cx={px} cy={py} rx={22 * s} ry={(i % 2 ? 6 : 12) * s} fill="none" stroke="#5A5A62" strokeWidth={6 * s} transform={`rotate(${ang} ${px} ${py})`} />;
      })}
    </g>
  );
};

/** Bọ hung (nhìn nghiêng, đầu hướng sang phải nếu !flip). (x, y) = chân chạm đất. `walk` tốc độ chân. */
export const DungBeetle: React.FC<{ x: number; y: number; s?: number; flip?: boolean; walk?: number; rot?: number }> = ({ x, y, s = 1, flip = false, walk = 1, rot = 0 }) => {
  const Lg = useLighting(x);
  const f = useCurrentFrame();
  const shell = '#2A2420'; const sheen = '#5A6A7A';
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${flip ? -s : s},${s})`}>
      {/* chân sau đẩy ngược (bọ hung lăn đất bằng chân sau, đầu chúc xuống) */}
      {[0, 1, 2].map((i) => {
        const ph = Math.sin(f * 0.4 * walk + i * 2.1) * 14 * Math.min(1, walk);
        const hx = -50 + i * 50;
        return <path key={i} d={`M ${hx},-40 L ${hx - 30 + ph},-18 L ${hx - 44 + ph * 1.4},0`} stroke={ink} strokeWidth={9} fill="none" strokeLinejoin="round" strokeLinecap="round" />;
      })}
      <Cel d="M -90,-40 Q -96,-110 -10,-118 Q 70,-114 80,-56 Q 70,-26 -10,-24 Q -80,-24 -90,-40 Z" fill={shell} light={Lg} off={10}>
        <path d="M -6,-116 Q 0,-70 -4,-26" stroke="#000" strokeWidth={3} opacity={0.6} />
        <path d="M -70,-90 Q -30,-112 20,-106" stroke={sheen} strokeWidth={8} opacity={0.6} strokeLinecap="round" />
      </Cel>
      {/* đầu dẹt kiểu xẻng */}
      <Cel d="M 74,-70 Q 120,-70 128,-40 Q 110,-26 74,-36 Z" fill={shell} light={Lg} off={6}>
        <path d="M 100,-64 l 8,-4 l -2,8" stroke={ink} strokeWidth={2} fill="#9A8A6A" />
      </Cel>
      {[0, 1, 2].map((i) => {
        const ph = Math.sin(f * 0.4 * walk + i * 2.1 + Math.PI) * 14 * Math.min(1, walk);
        const hx = -40 + i * 50;
        return <path key={`n${i}`} d={`M ${hx},-34 L ${hx + 10 + ph},-12 L ${hx + 4 + ph * 1.4},4`} stroke="#3A322C" strokeWidth={9} fill="none" strokeLinejoin="round" strokeLinecap="round" />;
      })}
    </g>
  );
};

/** Hòn đất bọ hung lăn. (x, y) = điểm chạm đất; `r` bán kính; `rot` độ lăn. */
export const DungBall: React.FC<{ x: number; y: number; r?: number; rot?: number }> = ({ x, y, r = 120, rot = 0 }) => {
  const Lg = useLighting(x);
  return (
    <g transform={`translate(${x},${y - r}) rotate(${rot})`}>
      <Cel d={smoothPath(Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2; const rr = r * (0.94 + rnd(i * 5) * 0.1); return [Math.cos(a) * rr, Math.sin(a) * rr] as V2; }), true, 1 / 6)} fill="#6A4E30" light={Lg} off={12}>
        {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={(rnd(i) - 0.5) * r * 1.3} cy={(rnd(i + 4) - 0.5) * r * 1.3} r={4 + rnd(i + 2) * 7} fill="#4A341E" />)}
        <path d={`M ${-r * 0.5},${-r * 0.3} q ${r * 0.3},${-r * 0.2} ${r * 0.6},0`} stroke="#8A6A44" strokeWidth={4} fill="none" />
      </Cel>
    </g>
  );
};

/** Bóng ma mờ (bọc bất cứ hình nào): đổ màu xanh lạnh, nhoè, nhấp nháy nhẹ. */
export const Ghostly: React.FC<{ k?: number; children: React.ReactNode }> = ({ k = 1, children }) => {
  const f = useCurrentFrame();
  return (
    <g opacity={k * (0.45 + 0.1 * Math.sin(f / 6))} style={{ filter: 'brightness(0.6) sepia(1) hue-rotate(160deg) saturate(2) blur(1.5px)' }}>
      {children}
    </g>
  );
};

/** Tia sét: đường gãy khúc trắng từ trên xuống (x, y0)→(x2, y1). */
export const Lightning: React.FC<{ x: number; y0: number; y1: number; x2?: number; seed?: number; k?: number }> = ({ x, y0, y1, x2, seed = 1, k = 1 }) => {
  const n = 9; const pts: V2[] = [];
  const xe = x2 ?? x;
  for (let i = 0; i <= n; i++) { const t = i / n; pts.push([x + (xe - x) * t + (i && i < n ? (rnd(seed + i) - 0.5) * 120 : 0), y0 + (y1 - y0) * t]); }
  const d = 'M ' + pts.map((p) => p.join(',')).join(' L ');
  const br = pts[4]; const bd = `M ${br[0]},${br[1]} L ${br[0] + 80},${br[1] + 90} L ${br[0] + 60},${br[1] + 160} L ${br[0] + 130},${br[1] + 260}`;
  return (
    <g opacity={k}>
      <path d={d} stroke="#BFD4FF" strokeWidth={40} fill="none" opacity={0.4} style={{ filter: 'blur(14px)' }} />
      <path d={d} stroke="#fff" strokeWidth={10} fill="none" strokeLinejoin="round" />
      <path d={bd} stroke="#fff" strokeWidth={5} fill="none" strokeLinejoin="round" />
    </g>
  );
};
