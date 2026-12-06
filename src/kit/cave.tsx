// Bối cảnh & đạo cụ tập 3 (Cửa hang): núi đá, miệng hang (lấp dần bằng đá), dây thừng, tảng đá, ngựa (có người cưỡi),
// lầu xem hội, dây đèn lồng, cờ hội, rèm cưới. Cùng ngôn ngữ hình với kit/legend: nét mực + khối cel theo <SceneLight>.
// (x, y) = điểm chạm đất (trừ khi ghi khác).
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C, STROKE, mixHex } from './theme';
import { useSize } from './paper';
import { rnd } from './detail';
import { Cel, useLighting } from '../characters/Cel';
import { smoothPath, tube, type V2, type Arms } from '../characters/rig';
import { Person, type Role, type Face } from '../characters/Person';

const ink = C.ink;
const SW = STROKE.regular;

/** Đường viền đá: đa giác méo theo seed, bo nhẹ. */
const rockPath = (w: number, h: number, seed: number, n = 9): string => {
  const pts: V2[] = [];
  for (let i = 0; i < n; i++) {
    const a = Math.PI + (i / (n - 1)) * Math.PI; // nửa trên
    const r = 0.82 + rnd(seed + i * 7) * 0.3;
    pts.push([Math.cos(a) * w * 0.5 * r, Math.sin(a) * h * r]);
  }
  pts.push([w * 0.52, 0], [-w * 0.52, 0]);
  return smoothPath(pts, true, 1 / 8);
};

/** Tảng đá (chạm đất ở y). */
export const Boulder: React.FC<{ x: number; y: number; s?: number; seed?: number; tone?: string; rot?: number }> = ({ x, y, s = 1, seed = 1, tone = '#7A7468', rot = 0 }) => {
  const Lg = useLighting(x);
  const w = 200 + rnd(seed) * 80; const h = 120 + rnd(seed + 3) * 60;
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
      <Cel d={rockPath(w, h, seed)} fill={tone} light={Lg} off={16}>
        {[0, 1, 2].map((k) => <path key={k} d={`M ${(rnd(seed + k * 5) - 0.5) * w * 0.6},${-h * (0.3 + rnd(seed + k) * 0.5)} l ${20 + rnd(seed + k * 9) * 30},${18 + rnd(k + seed) * 20}`} stroke={mixHex(tone, ink, 0.45)} strokeWidth={3} strokeLinecap="round" />)}
        <ellipse cx={-w * 0.12} cy={-h * 0.72} rx={w * 0.16} ry={h * 0.08} fill="#fff" opacity={0.12} />
      </Cel>
    </g>
  );
};

/** Hòn sỏi nhỏ (cận cảnh trên bàn). */
export const Pebble: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const Lg = useLighting(x);
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <ellipse cx={6} cy={4} rx={70} ry={14} fill="#000" opacity={0.3} style={{ filter: 'blur(6px)' }} />
      <Cel d="M -64,0 Q -70,-40 -30,-56 Q 10,-70 46,-50 Q 72,-30 62,-4 Q 30,8 -64,0 Z" fill="#8A8478" light={Lg} off={10}>
        <path d="M -20,-40 q 14,8 30,2" stroke="#5E594F" strokeWidth={2.5} fill="none" />
      </Cel>
    </g>
  );
};

/** Núi đá xám nhiều lớp phủ ngang khung (đỉnh nhọn, vách dựng). `dusk`: tông chiều; `night`: tông chàm. */
export const Crags: React.FC<{ y: number; h?: number; night?: boolean; dusk?: boolean; seed?: number }> = ({ y, h = 520, night = false, dusk = false, seed = 0 }) => {
  const { W } = useSize();
  const tones = night ? ['#2C3446', '#222A3A', '#181E2A'] : dusk ? ['#8A7A7A', '#6A5C5C', '#4E4446'] : ['#9AA0A0', '#7A8080', '#5C6262'];
  return (
    <g>
      {tones.map((tone, L) => {
        const n = 6 + L * 2; const base = y + L * 60; const hh = h * (1 - L * 0.18);
        const pts: V2[] = [[-300, base + 400]];
        for (let i = 0; i <= n; i++) {
          const x = -300 + (i / n) * (W + 600);
          pts.push([x - 40, base - hh * (0.35 + rnd(i + L * 13 + seed) * 0.4)]);
          pts.push([x + 30, base - hh * (0.6 + rnd(i * 3 + L + seed) * 0.4)]);
        }
        pts.push([W + 300, base + 400]);
        return (
          <g key={L}>
            <path d={`M ${pts.map(([a, b]) => `${a.toFixed(0)},${b.toFixed(0)}`).join(' L ')} Z`} fill={tone} stroke={mixHex(tone, ink, 0.5)} strokeWidth={2} strokeLinejoin="round" />
            {Array.from({ length: n }, (_, i) => {
              const x = -300 + ((i + 0.5) / n) * (W + 600); const top = base - hh * (0.5 + rnd(i + L * 5 + seed) * 0.3);
              return <path key={i} d={`M ${x},${top} l ${-20 - rnd(i) * 30},${hh * 0.4} M ${x + 40},${top + 40} l ${10},${hh * 0.3}`} stroke={mixHex(tone, ink, 0.35)} strokeWidth={3} fill="none" />;
            })}
          </g>
        );
      })}
    </g>
  );
};

/**
 * Miệng hang nhìn chếch từ trên (ellip tối trên nền đá), tâm ở (x, y). `cover` 0..1: đá lăn lấp dần, ánh sáng trong hang hẹp lại;
 * `glow` 0..1: ánh vàng hắt lên từ đáy (cung vàng); `dust` 0..1: bụi đá phụt lên; `rope`: thả dây xuống.
 */
export const CaveMouth: React.FC<{ x: number; y: number; s?: number; cover?: number; glow?: number; dust?: number; rope?: number; ropeShake?: number; night?: boolean }> = ({
  x, y, s = 1, cover = 0, glow = 0, dust = 0, rope = 0, ropeShake = 0, night = true }) => {
  const frame = useCurrentFrame();
  const Lg = useLighting(x);
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const rx = 260; const ry = 92;
  const rim = night ? '#4E4A48' : '#7A7468';
  // đá lấp: lần lượt từ ngoài vào giữa
  const stones = Array.from({ length: 9 }, (_, i) => ({ i, at: i / 9, x: ((i % 2 ? 1 : -1) * (1 - i / 9) * 0.8) * rx * 0.8, y: -ry * 0.1 + (rnd(i) - 0.5) * ry * 0.5, s: 0.55 + rnd(i + 4) * 0.35 }));
  const shake = Math.sin(frame * 1.3) * 10 * ropeShake;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <defs>
        <radialGradient id={`h${id}`} cx="0.5" cy="0.6"><stop offset="0" stopColor="#000" /><stop offset="0.7" stopColor="#07080A" /><stop offset="1" stopColor="#1A1714" /></radialGradient>
        <radialGradient id={`g${id}`}><stop offset="0" stopColor="#FFD27A" stopOpacity={0.9} /><stop offset="1" stopColor="#FFD27A" stopOpacity={0} /></radialGradient>
      </defs>
      {/* nền đá quanh miệng hang */}
      <Cel d={`M ${-rx * 1.9},${ry * 0.9} Q ${-rx * 2.1},${-ry * 1.3} ${-rx * 0.9},${-ry * 1.7} Q 0,${-ry * 2.1} ${rx * 1.0},${-ry * 1.6} Q ${rx * 2.1},${-ry * 1.2} ${rx * 1.9},${ry * 0.9} Q 0,${ry * 1.7} ${-rx * 1.9},${ry * 0.9} Z`} fill={rim} light={Lg} off={22} />
      {/* lòng hang */}
      <ellipse cx={0} cy={0} rx={rx} ry={ry} fill={`url(#h${id})`} stroke={ink} strokeWidth={SW} />
      {glow > 0 && <ellipse cx={0} cy={ry * 0.1} rx={rx * 0.8 * (1 - cover)} ry={ry * 0.7 * (1 - cover)} fill={`url(#g${id})`} opacity={glow} />}
      {/* vách trong (thành hang phía xa sáng hơn) */}
      <path d={`M ${-rx},0 Q 0,${-ry * 1.25} ${rx},0 Q 0,${-ry * 0.55} ${-rx},0 Z`} fill={mixHex(rim, '#000', 0.35)} />
      {/* dây thừng thả xuống, buộc vào cọc */}
      {rope > 0 && (
        <g>
          <path d={`M ${rx * 1.5},${-ry * 0.6} Q ${rx * 0.8},${-ry * 0.9} ${shake * 0.4},${-ry * 0.2} L ${shake},${ry * 0.9 * rope}`} stroke={ink} strokeWidth={11} fill="none" strokeLinecap="round" />
          <path d={`M ${rx * 1.5},${-ry * 0.6} Q ${rx * 0.8},${-ry * 0.9} ${shake * 0.4},${-ry * 0.2} L ${shake},${ry * 0.9 * rope}`} stroke="#B89A62" strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray="10 5" />
          <rect x={rx * 1.5 - 12} y={-ry * 0.6 - 70} width={24} height={86} fill="#6B4630" stroke={ink} strokeWidth={3} />
        </g>
      )}
      {/* đá lấp */}
      {stones.map((st) => {
        const k = Math.max(0, Math.min(1, (cover - st.at) * 6));
        if (k <= 0) return null;
        return <g key={st.i} transform={`translate(0,${(1 - k) * -160})`} opacity={Math.min(1, k * 2)}><Boulder x={st.x} y={st.y + ry * 0.45} s={st.s} seed={st.i + 3} tone={night ? '#5E5A54' : '#7A7468'} /></g>;
      })}
      {/* bụi đá phụt lên */}
      {dust > 0 && Array.from({ length: 14 }, (_, i) => {
        const t = ((frame * 0.03 + rnd(i)) % 1);
        return <circle key={i} cx={(rnd(i + 2) - 0.5) * rx * 1.6 + Math.sin(i + frame / 9) * 20} cy={-t * 380} r={26 + t * 60} fill="#B8AE9E" opacity={dust * 0.35 * (1 - t)} style={{ filter: 'blur(8px)' }} />;
      })}
    </g>
  );
};

/**
 * Ngựa nhìn nghiêng (mặc định quay phải). Lưng cao ~300 ở s = 1 (người size 1 cao ~410 → ngựa hợp với người size 0.8·s).
 * `walk` 0..1 biên độ bước; `rider` = vai (Role) người cưỡi: tự đặt hông lên yên, chân gần vắt qua hông ngựa.
 */
export const Horse: React.FC<{ x: number; y: number; s?: number; flip?: boolean; walk?: number; color?: string; tired?: boolean;
  rider?: Role; riderFace?: Face; riderLook?: [number, number]; riderArms?: Arms; pants?: string }> = ({
  x, y, s = 1, flip = false, walk = 1, color = '#6A4A34', tired = false, rider, riderFace = 'calm', riderLook, riderArms = 'hold', pants = '#4A3426' }) => {
  const frame = useCurrentFrame();
  const Lg = useLighting(x);
  const ph = frame / 6;
  const dark = mixHex(color, ink, 0.32);
  const bob = Math.abs(Math.sin(ph)) * 5 * walk;
  // chân: [x gốc, pha, trước?]; xoay quanh gốc theo nhịp bước, gối gập khi nhấc
  const legDefs: [number, number, boolean, boolean][] = [[128, 0, true, false], [100, Math.PI, true, true], [-138, Math.PI, false, false], [-112, 0, false, true]];
  const leg = ([lx, o, front, far]: (typeof legDefs)[number], k: number) => {
    const sw = Math.sin(ph + o) * 0.32 * walk; const lift = Math.max(0, Math.cos(ph + o)) * walk;
    const top: V2 = [lx, -190];
    const kneeY = front ? -95 : -100; const kneeX = lx + (front ? 0 : -26);
    const rot = (p: V2): V2 => { const dx = p[0] - top[0]; const dy = p[1] - top[1]; return [top[0] + dx * Math.cos(sw) - dy * Math.sin(sw), top[1] + dx * Math.sin(sw) + dy * Math.cos(sw)]; };
    const knee = rot([kneeX, kneeY]);
    const bend = lift * (front ? 0.9 : -0.6);
    const hoofRel: V2 = [Math.sin(bend) * 80, Math.cos(bend) * 80 - 6];
    const hoof: V2 = [knee[0] + hoofRel[0] * (front ? -1 : 1) * 0 + hoofRel[0], knee[1] + hoofRel[1]];
    const upper = tube(top, [(top[0] + knee[0]) / 2 + (front ? 4 : -10), (top[1] + knee[1]) / 2], knee, (t) => (front ? 30 : 40) - t * 16, 10);
    const lower = tube(knee, [(knee[0] + hoof[0]) / 2, (knee[1] + hoof[1]) / 2], hoof, () => 11, 8);
    const ang = Math.atan2(hoof[1] - knee[1], hoof[0] - knee[0]) - Math.PI / 2;
    return (
      <g key={k}>
        <Cel d={[upper, lower]} fill={far ? dark : color} light={Lg} off={8} />
        <g transform={`translate(${hoof[0]},${hoof[1]}) rotate(${(ang * 180) / Math.PI})`}>
          <path d="M -13,-6 L 13,-6 L 16,14 L -16,14 Z" fill="#2A2220" stroke={ink} strokeWidth={2.5} strokeLinejoin="round" />
        </g>
      </g>
    );
  };
  const body = 'M -192,-246 C -214,-206 -204,-158 -168,-148 Q -150,-136 -120,-140 Q -10,-118 108,-138 Q 170,-150 184,-196 Q 192,-252 160,-286 L 120,-296 Q 40,-284 -60,-292 Q -160,-300 -192,-246 Z';
  const dip = tired ? 50 : Math.sin(ph * 2) * 5 * walk;
  const neck = `M 104,-292 Q 140,-380 196,${-426 + dip} L 238,${-404 + dip} Q 206,-330 188,-206 Z`;
  const head = `M 190,${-432 + dip} Q 222,${-462 + dip} 250,${-430 + dip} L 312,${-352 + dip} Q 324,${-326 + dip} 300,${-320 + dip} L 282,${-324 + dip} Q 246,${-360 + dip} 214,${-386 + dip} Z`;
  // người cưỡi (toạ độ trong khung ngựa): size 0.8, hông ~ 0.47·410·0.8 ≈ 154 trên bàn chân
  const rs = 0.8; const hip: V2 = [-12, -300 - bob];
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
      <ellipse cx={0} cy={0} rx={220} ry={20} fill="#000" opacity={0.25} style={{ filter: 'blur(6px)' }} />
      {legDefs.filter((l) => l[3]).map(leg)}
      <path d={`M -186,-248 Q -250,${-200 + Math.sin(ph) * 12} -232,-110`} stroke="#2A1E18" strokeWidth={30} fill="none" strokeLinecap="round" />
      {rider && <Person x={hip[0]} y={hip[1] + 154} size={rs} role={rider} view="profile" facing="right" face={riderFace} look={riderLook} arms={riderArms} />}
      <g transform={`translate(0,${-bob})`}>
        <Cel d={[body, neck]} fill={color} light={Lg} off={14} />
        <Cel d={head} fill={color} light={Lg} off={8} />
        <path d={`M 108,-296 Q 146,-390 200,${-432 + dip}`} stroke="#2A1E18" strokeWidth={20} fill="none" strokeLinecap="round" />
        <path d={`M 204,${-440 + dip} l -4,-30 l 22,20 Z`} fill={color} stroke={ink} strokeWidth={2.5} strokeLinejoin="round" />
        <circle cx={246} cy={-410 + dip} r={5.5} fill={ink} />
        <circle cx={302} cy={-336 + dip} r={3} fill={ink} />
        {/* yên + bàn đạp + dây cương */}
        <path d="M -78,-300 Q -14,-330 50,-298 L 44,-270 Q -14,-262 -70,-272 Z" fill="#8A2E22" stroke={ink} strokeWidth={3} strokeLinejoin="round" />
        <path d={`M 280,${-338 + dip} Q 160,-300 ${hip[0] + 40},${hip[1] + 40 + bob}`} stroke="#3A2418" strokeWidth={4} fill="none" />
      </g>
      {/* chân gần của người cưỡi vắt qua hông ngựa */}
      {rider && (
        <g>
          <Cel d={[tube(hip, [hip[0] + 34, hip[1] + 40], [hip[0] + 40, hip[1] + 92], (t) => 24 - t * 6, 10), tube([hip[0] + 40, hip[1] + 92], [hip[0] + 30, hip[1] + 130], [hip[0] + 22, hip[1] + 162], () => 15, 8)]} fill={pants} light={Lg} off={6} />
          <path d={`M ${hip[0] + 10},${hip[1] + 158} Q ${hip[0] + 30},${hip[1] + 152} ${hip[0] + 48},${hip[1] + 166} L ${hip[0] + 10},${hip[1] + 170} Z`} fill="#2A2220" stroke={ink} strokeWidth={2.5} />
        </g>
      )}
      {legDefs.filter((l) => !l[3]).map(leg)}
    </g>
  );
};

/** Dây đèn lồng đỏ võng giữa hai điểm, đèn đung đưa và toả sáng. */
export const LanternString: React.FC<{ x0: number; x1: number; y: number; sag?: number; n?: number; s?: number; lit?: number }> = ({ x0, x1, y, sag = 80, n = 7, s = 1, lit = 1 }) => {
  const frame = useCurrentFrame();
  const px = (t: number) => x0 + (x1 - x0) * t; const py = (t: number) => y + 4 * sag * t * (1 - t);
  return (
    <g>
      <path d={`M ${x0},${y} Q ${(x0 + x1) / 2},${y + sag * 2} ${x1},${y}`} stroke={ink} strokeWidth={3} fill="none" />
      {Array.from({ length: n }, (_, i) => {
        const t = (i + 1) / (n + 1); const sw = Math.sin(frame / 18 + i) * 4;
        return (
          <g key={i} transform={`translate(${px(t)},${py(t)}) rotate(${sw}) scale(${s})`}>
            <circle cx={0} cy={44} r={70} fill="#FFB060" opacity={0.18 * lit} style={{ filter: 'blur(14px)' }} />
            <path d="M 0,0 L 0,12" stroke={ink} strokeWidth={2} />
            <ellipse cx={0} cy={44} rx={26} ry={32} fill="#D23A2A" stroke={ink} strokeWidth={2.5} />
            <ellipse cx={-6} cy={38} rx={10} ry={16} fill="#FF8A5A" opacity={0.5 * lit} />
            <rect x={-14} y={10} width={28} height={6} fill="#D6A14A" stroke={ink} strokeWidth={1.5} />
            <rect x={-14} y={72} width={28} height={6} fill="#D6A14A" stroke={ink} strokeWidth={1.5} />
            <path d="M -6,78 l 0,22 M 0,78 l 0,26 M 6,78 l 0,22" stroke="#D6A14A" strokeWidth={2} />
          </g>
        );
      })}
    </g>
  );
};

/** Cờ đuôi nheo hội (cột + lá cờ bay). */
export const FestivalFlag: React.FC<{ x: number; y: number; s?: number; color?: string; flip?: boolean }> = ({ x, y, s = 1, color = '#C8402E', flip }) => {
  const frame = useCurrentFrame(); const w = Math.sin(frame / 9 + x) * 14;
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
      <path d="M 0,0 L 0,-460" stroke={ink} strokeWidth={9} /><path d="M 0,0 L 0,-460" stroke="#7A5232" strokeWidth={5} />
      <path d={`M 0,-450 Q 90,${-450 + w} 170,${-430 + w * 1.4} L 0,-340 Z`} fill={color} stroke={ink} strokeWidth={3} strokeLinejoin="round" />
      <path d={`M 0,-420 Q 60,${-418 + w * 0.6} 110,${-410 + w}`} stroke="#F2CE6A" strokeWidth={5} fill="none" />
    </g>
  );
};

/** Lầu xem hội: đài gỗ cao hai tầng, mái cong, lan can son (Lý Thông ngồi trên). y = chân lầu; sàn ngồi ở y - 430*s. */
export const Pavilion: React.FC<{ x: number; y: number; s?: number; children?: React.ReactNode }> = ({ x, y, s = 1, children }) => {
  const Lg = useLighting(x);
  const wood = '#7A3A26'; const roof = '#5A3A2E';
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      {/* cột chân */}
      {[-230, -80, 80, 230].map((cx) => <Cel key={cx} d={`M ${cx - 14},0 L ${cx - 12},-430 L ${cx + 12},-430 L ${cx + 14},0 Z`} fill={wood} light={Lg} off={6} />)}
      {[-150, 0, 150].map((cx) => <path key={cx} d={`M ${cx - 70},-60 L ${cx + 70},-370 M ${cx + 70},-60 L ${cx - 70},-370`} stroke={mixHex(wood, ink, 0.4)} strokeWidth={6} />)}
      {/* sàn */}
      <Cel d="M -280,-430 L 280,-430 L 280,-400 L -280,-400 Z" fill="#8A5A3A" light={Lg} off={6} />
      {/* người ngồi */}
      <g transform="translate(0,-430)">{children}</g>
      {/* lan can */}
      <Cel d="M -270,-500 L 270,-500 L 270,-430 L -270,-430 Z" fill="#B23A28" light={Lg} off={6}>
        {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M ${-250 + i * 50},-492 L ${-250 + i * 50},-438`} stroke="#E2B54A" strokeWidth={5} />)}
      </Cel>
      {/* cột trên + mái */}
      {[-250, 250].map((cx) => <path key={cx} d={`M ${cx},-500 L ${cx},-760`} stroke={ink} strokeWidth={22} />)}
      {[-250, 250].map((cx) => <path key={`c${cx}`} d={`M ${cx},-500 L ${cx},-760`} stroke={wood} strokeWidth={15} />)}
      <Cel d="M -400,-730 Q -330,-740 -290,-780 L -40,-900 L 40,-900 L 290,-780 Q 330,-740 400,-730 Q 440,-750 450,-790 Q 400,-772 330,-800 L 50,-930 L -50,-930 L -330,-800 Q -400,-772 -450,-790 Q -440,-750 -400,-730 Z" fill={roof} light={Lg} off={14}>{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M ${-300 + i * 75},-790 L ${-40 + i * 10},-912`} stroke={mixHex(roof, ink, 0.4)} strokeWidth={3} />)}</Cel>
      <path d="M -60,-900 Q 0,-940 60,-900" stroke={C.son} strokeWidth={12} fill="none" strokeLinecap="round" />
      {[-1, 1].map((sd) => <g key={sd} transform={`translate(${sd * 250},-740)`}><ellipse cx={0} cy={50} rx={22} ry={28} fill="#D23A2A" stroke={ink} strokeWidth={2.5} /><circle cx={0} cy={50} r={60} fill="#FFB060" opacity={0.18} style={{ filter: 'blur(12px)' }} /></g>)}
    </g>
  );
};

/** Rèm cưới đỏ hai bên + dải lụa võng trên cùng, phủ khung (đám cưới). `wilt` 0..1: dải lụa chùng xuống, màu tối lại. */
export const WeddingDrape: React.FC<{ wilt?: number }> = ({ wilt = 0 }) => {
  const { W, H, vertical: V } = useSize();
  const frame = useCurrentFrame();
  const red = mixHex('#C8302A', '#4A1A18', wilt * 0.6);
  return (
    <g>
      {[-1, 1].map((sd) => {
        const x = sd < 0 ? 0 : W; const w = V ? 180 : 260;
        const inner = (k: number) => x - sd * k; // mép trong của rèm (sd = -1: rèm trái)
        return (
          <g key={sd}>
            <path d={`M ${x + sd * 60},-50 L ${inner(w)},-50 Q ${inner(w * 0.45)},${H * 0.42} ${inner(w * 0.9 + Math.sin(frame / 30) * 8)},${H + 50} L ${x + sd * 60},${H + 50} Z`} fill={red} stroke={ink} strokeWidth={3} />
            {[0.3, 0.6].map((t) => <path key={t} d={`M ${inner(w * t)},-50 Q ${inner(w * t * 0.5)},${H * 0.42} ${inner(w * t * 0.9)},${H + 50}`} stroke={mixHex(red, ink, 0.35)} strokeWidth={3} fill="none" />)}
            <path d={`M ${inner(w * 0.62) - 30},${H * 0.42} q 30,20 60,0`} stroke="#E2B54A" strokeWidth={10} fill="none" strokeLinecap="round" />
          </g>
        );
      })}
      <path d={`M -50,${V ? 80 : 40} Q ${W / 2},${(V ? 220 : 170) + wilt * 90} ${W + 50},${V ? 80 : 40}`} stroke={red} strokeWidth={46} fill="none" />
      <path d={`M -50,${V ? 80 : 40} Q ${W / 2},${(V ? 220 : 170) + wilt * 90} ${W + 50},${V ? 80 : 40}`} stroke="#E2B54A" strokeWidth={5} fill="none" opacity={0.8} />
      {[0.25, 0.5, 0.75].map((t) => <circle key={t} cx={W * t} cy={(V ? 80 : 40) + 4 * ((V ? 140 : 130) + wilt * 90) * t * (1 - t) * 0.5 + 20} r={26} fill="#E2B54A" stroke={ink} strokeWidth={3} />)}
    </g>
  );
};
