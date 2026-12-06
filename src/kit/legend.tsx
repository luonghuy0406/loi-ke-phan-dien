// Bối cảnh & đạo cụ truyền thuyết (tập 2 trở đi): miếu chằn tinh trong rừng, chằn tinh (toàn thân / bóng hắt),
// cung tên vàng, mâm dâng thủ cấp, rừng đêm, điện vua (ngai, cột son, lọng), dinh quận công, đại bàng.
// Cùng ngôn ngữ hình với kit/sets + characters/Cel: nét mực, khối cel-shading theo đèn của <SceneLight>.
// (x, y) của đạo cụ = điểm chạm đất (trừ khi ghi khác). Nội thất (PalaceHall) tự bố cục theo useSize().
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C, STROKE, mixHex } from './theme';
import { useSize } from './paper';
import { rnd } from './detail';
import { Cel, useLighting } from '../characters/Cel';
import { ChanTinhHead } from '../characters/Person';
import { tube } from '../characters/rig';

const ink = C.ink;
const SW = STROKE.regular;

// ---------------- rừng ----------------

/** Bìa rừng nhiều lớp (xa nhạt → gần sẫm), tán tròn răng cưa, thân cong. `night` tông chàm. Phủ ngang khung. */
export const Forest: React.FC<{ y: number; night?: boolean; layers?: number; seed?: number; h?: number }> = ({ y, night = false, layers = 3, seed = 0, h = 420 }) => {
  const { W } = useSize();
  const tones = night ? ['#26324A', '#1B2538', '#121A28'] : ['#7C8C74', '#55684E', '#3A4A36'];
  return (
    <g>
      {Array.from({ length: layers }, (_, L) => {
        const tone = tones[Math.min(L, tones.length - 1)];
        const n = 9 + L * 2; const yy = y + L * 46; const hh = h * (0.7 + L * 0.18);
        const trees = Array.from({ length: n + 2 }, (_, i) => {
          const x = -200 + ((i + rnd(i + L * 31 + seed) * 0.6) / n) * (W + 400);
          const th = hh * (0.75 + rnd(i * 3 + L + seed) * 0.4); const cw = 120 + rnd(i * 7 + L + seed) * 90;
          const pts = Array.from({ length: 14 }, (_, k) => {
            const a = (k / 14) * Math.PI * 2; const r = 1 + (k % 2 ? 0.12 : -0.05) + rnd(i + k + L * 9 + seed) * 0.1;
            return `${(x + Math.cos(a) * cw * r).toFixed(1)},${(yy - th + Math.sin(a) * cw * 0.85 * r).toFixed(1)}`;
          });
          return (
            <g key={i}>
              <path d={`M ${x - 10},${yy + 10} Q ${x - 4},${yy - th * 0.4} ${x + 6},${yy - th + 40} L ${x + 18},${yy - th + 40} Q ${x + 12},${yy - th * 0.4} ${x + 16},${yy + 10} Z`} fill={mixHex(tone, ink, 0.35)} />
              <path d={`M ${pts.join(' L ')} Z`} fill={tone} stroke={mixHex(tone, ink, 0.4)} strokeWidth={2} strokeLinejoin="round" />
            </g>
          );
        });
        return <g key={L}>{trees}<rect x={-300} y={yy} width={W + 600} height={60} fill={tone} /></g>;
      })}
    </g>
  );
};

// ---------------- miếu chằn tinh ----------------

/** Miếu cổ giữa rừng: nền đá rêu, bậc, vách gạch nứt, hai cánh cửa gỗ (`doorOpen` 0..1, trong tối om),
 *  mái ngói cong phủ rêu, nóc vỡ, bát hương đá trước cửa, phướn rách. `night` tông chàm. (x, y) = giữa chân nền. */
export const Mieu: React.FC<{ x: number; y: number; size?: number; night?: boolean; doorOpen?: number; glowIn?: number }> = ({ x, y, size = 1, night = true, doorOpen = 0, glowIn = 0 }) => {
  const frame = useCurrentFrame();
  const Lg = useLighting(x);
  const wall = night ? '#5E5A55' : '#9A8F80'; const roof = night ? '#4A3A34' : '#7A5546'; const stone = night ? '#4C4C4A' : '#8E8A80';
  const moss = night ? '#3A4A36' : '#5D7742';
  const roofD = 'M -420,-330 Q -470,-400 -510,-416 Q -380,-400 -280,-500 L 280,-500 Q 380,-400 510,-416 Q 470,-400 420,-330 Z';
  const dw = 120 * (1 - doorOpen * 0.85);
  const wave = Math.sin(frame / 14) * 6;
  return (
    <g transform={`translate(${x},${y}) scale(${size})`}>
      {/* nền đá + bậc */}
      <Cel d="M -470,0 L 470,0 L 500,-60 L -500,-60 Z" fill={stone} light={Lg} off={8} />
      {[0, 1, 2].map((i) => <rect key={i} x={-130 - i * 26} y={-60 + 24 + i * 12 - 24} width={260 + i * 52} height={14} fill={mixHex(stone, '#ffffff', 0.08)} stroke={ink} strokeWidth={2.4} />)}
      {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M ${-460 + i * 110},-60 l 12,60`} stroke={mixHex(stone, ink, 0.4)} strokeWidth={2} />)}
      {/* vách gạch */}
      <Cel d="M -360,-60 L 360,-60 L 360,-330 L -360,-330 Z" fill={wall} light={Lg} off={14}>
        {Array.from({ length: 9 }, (_, r) => <path key={r} d={`M -360,${-90 - r * 30} L 360,${-90 - r * 30}`} stroke={mixHex(wall, ink, 0.35)} strokeWidth={1.6} />)}
        {Array.from({ length: 9 }, (_, r) => Array.from({ length: 12 }, (_, c) => <path key={`${r}-${c}`} d={`M ${-360 + c * 64 + (r % 2) * 32},${-60 - r * 30} l 0,-30`} stroke={mixHex(wall, ink, 0.35)} strokeWidth={1.4} />))}
        {/* vết nứt + rêu loang */}
        <path d="M 250,-330 l -30,60 l 20,40 l -36,70" stroke={ink} strokeWidth={3} fill="none" />
        <path d="M -330,-60 Q -300,-140 -240,-120 Q -200,-80 -150,-60 Z" fill={moss} opacity={0.8} />
        <path d="M 360,-180 Q 300,-160 310,-60 L 360,-60 Z" fill={moss} opacity={0.7} />
      </Cel>
      {/* cửa: lòng tối + hai cánh */}
      <rect x={-120} y={-290} width={240} height={230} fill="#08080C" stroke={ink} strokeWidth={SW} />
      {glowIn > 0 && <ellipse cx={0} cy={-150} rx={110} ry={100} fill="#E8B04A" opacity={0.5 * glowIn} style={{ filter: 'blur(18px)' }} />}
      {[-1, 1].map((sd) => (
        <g key={sd}>
          <Cel d={sd < 0 ? `M -120,-290 L ${-120 + dw},-290 L ${-120 + dw},-60 L -120,-60 Z` : `M 120,-290 L ${120 - dw},-290 L ${120 - dw},-60 L 120,-60 Z`} fill={night ? '#4A3426' : '#7A4E2E'} light={Lg} off={6} sw={SW * 0.9}>
            {[0, 1].map((k) => <rect key={k} x={sd < 0 ? -110 + dw * 0.1 : 120 - dw * 0.9} y={-276 + k * 108} width={Math.max(0, dw * 0.8)} height={94} fill="none" stroke={mixHex('#4A3426', ink, 0.5)} strokeWidth={2.6} />)}
          </Cel>
        </g>
      ))}
      {/* hoành phi */}
      <rect x={-90} y={-326} width={180} height={34} fill={night ? '#3A2A20' : '#5A3A26'} stroke={ink} strokeWidth={3} />
      <text x={0} y={-301} textAnchor="middle" fontFamily="'Noto Serif TC', serif" fontWeight={700} fontSize={22} fill={night ? '#8A7A50' : C.hoe}>靈 廟</text>
      {/* mái */}
      <Cel d={roofD} fill={roof} light={Lg} off={16}>
        {Array.from({ length: 6 }, (_, r) => <path key={r} d={`M -520,${-490 + r * 30} Q 0,${-480 + r * 32} 520,${-490 + r * 30}`} stroke={mixHex(roof, ink, 0.45)} strokeWidth={3} fill="none" />)}
        {Array.from({ length: 42 }, (_, c) => <path key={c} d={`M ${-520 + c * 25},-510 L ${-520 + c * 25},-320`} stroke={mixHex(roof, '#ffffff', 0.08)} strokeWidth={2} strokeDasharray="18 8" />)}
        <path d="M -300,-500 Q -200,-440 -60,-470 Q 40,-430 140,-480 L 140,-500 Z" fill={moss} opacity={0.75} />
        <path d="M 200,-400 Q 300,-380 420,-340 L 380,-330 Q 300,-360 210,-370 Z" fill={moss} opacity={0.6} />
      </Cel>
      <rect x={-300} y={-516} width={600} height={22} rx={6} fill={mixHex(roof, ink, 0.25)} stroke={ink} strokeWidth={SW} />
      {/* nóc vỡ: một đầu rồng gãy */}
      <path d="M -300,-516 Q -280,-570 -236,-560 Q -250,-540 -244,-520 Z" fill={moss} stroke={ink} strokeWidth={3} strokeLinejoin="round" />
      <path d="M 300,-516 l -14,-26 l 10,-4 l 12,24 Z" fill={stone} stroke={ink} strokeWidth={3} />
      {[-1, 1].map((sd) => <path key={sd} d={`M ${sd * 510},-416 q ${sd * 24},-30 ${sd * 6},-62`} stroke={ink} strokeWidth={7} fill="none" strokeLinecap="round" />)}
      {/* bát hương đá + phướn rách */}
      <g transform="translate(0,-60)">
        <path d="M -44,0 L 44,0 L 36,-50 L -36,-50 Z" fill={stone} stroke={ink} strokeWidth={3} />
        <ellipse cx={0} cy={-50} rx={40} ry={10} fill={mixHex(stone, ink, 0.3)} stroke={ink} strokeWidth={2.4} />
        {[-12, 0, 12].map((dx) => <path key={dx} d={`M ${dx},-54 l ${dx * 0.2},-40`} stroke="#3A2A20" strokeWidth={3} />)}
      </g>
      {[-1, 1].map((sd) => (
        <g key={sd} transform={`translate(${sd * 400},-60)`}>
          <path d="M 0,0 L 0,-330" stroke={ink} strokeWidth={8} /><path d="M 0,0 L 0,-330" stroke="#5A4030" strokeWidth={4} />
          <path d={`M 0,-320 L ${sd * -60},${-316 + wave * 0.3} L ${sd * -54},${-200 + wave} L ${sd * -40},${-210 + wave} L ${sd * -30},${-180 + wave} L 0,-190 Z`} fill={night ? '#5A2A24' : C.son} stroke={ink} strokeWidth={2.6} strokeLinejoin="round" opacity={0.92} />
        </g>
      ))}
    </g>
  );
};

// ---------------- chằn tinh ----------------

/** Chằn tinh toàn thân (cao ~900 ở size 1): lưng gù, da xám rêu, vai u, tay dài móng vuốt, bờm, sừng;
 *  `lunge` 0..1 chồm tới (tay vung), `silhouette` = bóng đen phẳng (bóng hắt lên vách). (x, y) = chân. */
export const ChanTinh: React.FC<{ x: number; y: number; size?: number; lunge?: number; flip?: boolean; silhouette?: boolean; color?: string }> = ({ x, y, size = 1, lunge = 0, flip = false, silhouette = false, color }) => {
  const frame = useCurrentFrame();
  const Lg = useLighting(x);
  const skin = '#4F5E3A'; const dark = mixHex(skin, ink, 0.35);
  const breathe = Math.sin(frame / 9) * 6;
  const lerp2 = (a: [number, number], b: [number, number], t: number): [number, number] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const torso = `M -170,-300 Q -230,-520 -120,-660 Q 0,-740 130,-660 Q 230,-520 170,-300 Q 120,-220 0,-210 Q -120,-220 -170,-300 Z`;
  const legs = ['M -130,-280 Q -190,-150 -150,0 L -70,0 Q -90,-150 -40,-250 Z', 'M 130,-280 Q 190,-150 150,0 L 70,0 Q 90,-150 40,-250 Z'];
  // tay: ống mượt vai → khuỷu → cổ tay; nghỉ = buông thõng, chồm = giơ vuốt lên trước
  const arm = (sd: number) => {
    const S: [number, number] = [sd * 150, -610];
    const E = lerp2([sd * 250, -430], [sd * 300, -640], lunge);
    const Hd = lerp2([sd * 250, -240], [sd * 380, -820], lunge);
    const d = tube(S, E, Hd, (u) => 66 - u * 26, 18);
    const ang = Math.atan2(Hd[1] - E[1], Hd[0] - E[0]);
    const claws = [-1.5, -0.5, 0.5, 1.5].map((k) => {
      const a = ang + k * 0.22; const bx = Hd[0] + Math.cos(a) * 30; const by = Hd[1] + Math.sin(a) * 30;
      return `M ${bx.toFixed(1)},${by.toFixed(1)} q ${(Math.cos(a) * 40 - Math.sin(a) * 16 * sd).toFixed(1)},${(Math.sin(a) * 40 + Math.cos(a) * 16 * sd).toFixed(1)} ${(Math.cos(a) * 60).toFixed(1)},${(Math.sin(a) * 60).toFixed(1)}`;
    }).join(' ');
    const hand = `M ${Hd[0] - 34},${Hd[1]} a 34,30 0 1,0 68,0 a 34,30 0 1,0 -68,0 Z`;
    return { d: [d, hand], claws };
  };
  const arms = [arm(-1), arm(1)];
  const mane = Array.from({ length: 13 }, (_, i) => { const t = i / 12; const ax = -170 + t * 340; return `M ${ax},-700 q ${(t - 0.5) * 80},-60 ${(t - 0.5) * 160 + (i % 2 ? 30 : -30)},${-20 + (i % 3) * 30}`; }).join(' ');
  const fill = silhouette ? (color ?? '#050608') : skin;
  const scaleX = flip ? -size : size;
  if (silhouette) {
    return (
      <g transform={`translate(${x},${y}) scale(${scaleX},${size})`} fill={fill}>
        {legs.map((d, i) => <path key={i} d={d} />)}
        <path d={torso} transform={`translate(0,${breathe})`} />
        {arms.map((a, i) => <g key={i}>{a.d.map((dd, k) => <path key={k} d={dd} />)}<path d={a.claws} stroke={fill} strokeWidth={14} fill="none" strokeLinecap="round" /></g>)}
        <path d={mane} stroke={fill} strokeWidth={30} fill="none" strokeLinecap="round" />
        <ellipse cx={0} cy={-760 + breathe} rx={110} ry={100} />
        {[-1, 1].map((sd) => <path key={sd} d={`M ${sd * 50},-830 Q ${sd * 130},-940 ${sd * 70},-1000 Q ${sd * 110},-920 ${sd * 20},-850 Z`} />)}
      </g>
    );
  }
  return (
    <g transform={`translate(${x},${y}) scale(${scaleX},${size})`}>
      <Cel d={legs} fill={dark} light={Lg} off={14} />
      {/* khố vải rách */}
      <path d="M -150,-300 L 150,-300 L 130,-200 L 60,-150 L 20,-210 L -40,-140 L -90,-210 L -140,-190 Z" fill="#3A2A20" stroke={ink} strokeWidth={SW} strokeLinejoin="round" />
      <g transform={`translate(0,${breathe})`}>
        <Cel d={torso} fill={skin} light={Lg} off={26}>
          {/* gân bụng, sẹo */}
          <path d="M -60,-480 q 60,20 120,0 M -70,-420 q 70,20 140,0 M -60,-360 q 60,16 120,0" stroke={dark} strokeWidth={4} fill="none" />
          <path d="M 60,-600 l 40,70 M 70,-580 l 14,-6 M 80,-560 l 14,-6" stroke={dark} strokeWidth={4} />
        </Cel>
        <path d={mane} stroke={ink} strokeWidth={22} fill="none" strokeLinecap="round" />
        <path d={mane} stroke="#1E2418" strokeWidth={14} fill="none" strokeLinecap="round" />
      </g>
      {arms.map((a, i) => (
        <g key={i}>
          <Cel d={a.d} fill={skin} light={Lg} off={14} />
          <path d={a.claws} stroke={ink} strokeWidth={14} fill="none" strokeLinecap="round" />
          <path d={a.claws} stroke="#D9CDB0" strokeWidth={8} fill="none" strokeLinecap="round" />
        </g>
      ))}
      <ChanTinhHead x={0} y={-760 + breathe} s={1.35} dead={false} />
      {/* mắt phát sáng */}
      {[-1, 1].map((sd) => <circle key={sd} cx={sd * 38} cy={-768 + breathe} r={30} fill="#F2D46A" opacity={0.35 + 0.2 * Math.sin(frame / 5)} style={{ mixBlendMode: 'screen' }} />)}
    </g>
  );
};

// ---------------- cung tên vàng ----------------

/** Bộ cung tên bằng vàng (quà của trời): cung cong chạm rồng, ống tên da, tên lông trắng; ánh vàng lấp lánh.
 *  (x, y) = tâm, `rot` nghiêng, `glint` 0..1 độ lóe sáng. */
export const GoldBow: React.FC<{ x: number; y: number; s?: number; rot?: number; glint?: number }> = ({ x, y, s = 1, rot = 0, glint = 0.6 }) => {
  const frame = useCurrentFrame();
  const Lg = useLighting(x);
  const gold = '#E2B54A';
  const bowD = 'M -18,-260 Q 110,-140 110,0 Q 110,140 -18,260 L -4,262 Q 128,140 128,0 Q 128,-140 -4,-262 Z';
  const sp = (frame % 50) / 50;
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
      {/* ống tên sau lưng cung */}
      <g transform="translate(40,20) rotate(14)">
        {[-18, 0, 18].map((dx) => <g key={dx}><path d={`M ${dx},-220 L ${dx},-120`} stroke={ink} strokeWidth={6} /><path d={`M ${dx - 10},-240 L ${dx},-200 L ${dx + 10},-240 L ${dx},-226 Z`} fill="#F2EADB" stroke={ink} strokeWidth={2} /></g>)}
        <Cel d="M -44,-130 L 44,-130 L 36,150 L -36,150 Z" fill="#6B3A22" light={Lg} off={8}>
          {[0, 1, 2].map((k) => <path key={k} d={`M -44,${-90 + k * 90} L 44,${-90 + k * 90}`} stroke={gold} strokeWidth={8} />)}
        </Cel>
      </g>
      <path d="M -10,-258 L -10,258" stroke="#F2EADB" strokeWidth={2.4} />
      <Cel d={bowD} fill={gold} light={Lg} off={6} rimW={2} />
      {[-120, -40, 40, 120].map((yy) => <path key={yy} d={`M ${116 - Math.abs(yy) * 0.12},${yy - 10} q 10,10 0,20`} stroke={mixHex(gold, ink, 0.45)} strokeWidth={3} fill="none" />)}
      <rect x={96} y={-30} width={36} height={60} rx={8} fill="#8A3A22" stroke={ink} strokeWidth={3} />
      {glint > 0 && [[100, -120], [118, 60], [60, 200]].map(([gx, gy], i) => {
        const k = Math.max(0, Math.sin((sp + i * 0.33) * Math.PI * 2)) * glint;
        return <g key={i} transform={`translate(${gx},${gy}) scale(${0.4 + k})`} opacity={k}><path d="M 0,-26 L 5,-5 L 26,0 L 5,5 L 0,26 L -5,5 L -26,0 L -5,-5 Z" fill="#FFF6D0" /></g>;
      })}
    </g>
  );
};

/** Mâm đồng phủ khăn đỏ, đặt thủ cấp chằn tinh: dâng vua. (x, y) = đáy mâm. */
export const HeadTray: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const Lg = useLighting(x);
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <Cel d="M -150,-20 Q 0,10 150,-20 L 130,0 Q 0,24 -130,0 Z" fill="#B08A3A" light={Lg} off={4} />
      <Cel d="M -170,-30 Q 0,-60 170,-30 Q 0,0 -170,-30 Z" fill="#C9A04A" light={Lg} off={4} />
      <path d="M -140,-40 Q -60,-70 0,-60 Q 70,-70 140,-40 L 120,10 L 90,-10 L 60,20 L 20,-6 L -20,22 L -60,-8 L -100,16 L -130,-10 Z" fill={C.son} stroke={ink} strokeWidth={3} strokeLinejoin="round" />
      <ChanTinhHead x={0} y={-118} s={0.95} />
    </g>
  );
};

// ---------------- điện vua ----------------

/** Điện vua nhìn chính diện có phối cảnh: nền gạch bát men sẫm, hai hàng cột sơn son thếp vàng lùi xa,
 *  bậc rồng, ngai vàng dưới lọng, bình phong chạm rồng, đèn lồng treo. `dark` 0..1 = trời tối sầm (gió lùa, đèn chao).
 *  `throne` false = sảnh trống (dinh quận công: gỗ nâu, ít vàng). Trả về toạ độ ngai qua `HALL`. */
export const hallLayout = (W: number, H: number, V: boolean) => {
  const hz = V ? 760 : 430; // đường chân tường cuối điện
  const vx = W / 2;
  return { hz, vx, throne: { x: vx, y: hz + (V ? 40 : 26) }, floor: (xn: number, z: number) => {
    // z: 0 = cuối điện, 1 = sát máy. xn: -1..1 ngang
    const yy = hz + (H - hz) * Math.pow(z, 1.25); const half = (V ? 380 : 620) + (W * (V ? 1.1 : 0.9)) * z;
    return { x: vx + xn * half, y: yy, s: 0.42 + 1.1 * z };
  } };
};
export const PalaceHall: React.FC<{ dark?: number; variant?: 'dien' | 'dinh'; throne?: boolean }> = ({ dark = 0, variant = 'dien', throne = true }) => {
  const { W, H, vertical: V } = useSize();
  const frame = useCurrentFrame();
  const Lg = useLighting(W / 2);
  const dinh = variant === 'dinh';
  const L = hallLayout(W, H, V);
  const { hz, vx } = L;
  const wall = dinh ? '#6E4A32' : '#7A2A22'; const floorC = dinh ? '#5A4232' : '#3E2E2A';
  const col = dinh ? '#5A3A26' : C.son; const gold = dinh ? '#9A7A4A' : '#D6A14A';
  const backW = V ? 760 : 1240;
  const swing = dark * Math.sin(frame / 7) * 10;
  return (
    <g>
      {/* tường cuối + trần tối */}
      <rect x={-400} y={-400} width={W + 800} height={hz + 400} fill={mixHex(wall, ink, 0.35)} />
      <Cel d={`M ${vx - backW / 2},${hz} L ${vx + backW / 2},${hz} L ${vx + backW / 2},${hz - (V ? 520 : 400)} L ${vx - backW / 2},${hz - (V ? 520 : 400)} Z`} fill={wall} light={Lg} off={0} rimW={0}>
        {!dinh && Array.from({ length: 6 }, (_, i) => <rect key={i} x={vx - backW / 2 + 30 + i * (backW - 60) / 6} y={hz - (V ? 500 : 380)} width={(backW - 60) / 6 - 20} height={V ? 470 : 350} fill="none" stroke={gold} strokeWidth={3} opacity={0.5} />)}
        {dinh && Array.from({ length: 8 }, (_, i) => <path key={i} d={`M ${vx - backW / 2 + i * backW / 8},${hz} L ${vx - backW / 2 + i * backW / 8},${hz - 520}`} stroke={mixHex(wall, ink, 0.4)} strokeWidth={3} />)}
      </Cel>
      {/* bình phong chạm rồng sau ngai */}
      {throne && (
        <g transform={`translate(${vx},${hz})`}>
          <Cel d={`M -${V ? 240 : 300},0 L ${V ? 240 : 300},0 L ${V ? 240 : 300},-${V ? 420 : 330} Q 0,-${V ? 470 : 380} -${V ? 240 : 300},-${V ? 420 : 330} Z`} fill={mixHex(gold, '#7A4A20', 0.3)} light={Lg} off={8}>
            {/* rồng cách điệu: thân uốn + vảy */}
            <path d={`M -${V ? 180 : 230},-${V ? 140 : 110} Q -100,-${V ? 360 : 290} 0,-${V ? 220 : 180} Q 100,-${V ? 80 : 70} ${V ? 180 : 230},-${V ? 280 : 230}`} stroke={mixHex(gold, ink, 0.5)} strokeWidth={22} fill="none" strokeLinecap="round" />
            <path d={`M -${V ? 180 : 230},-${V ? 140 : 110} Q -100,-${V ? 360 : 290} 0,-${V ? 220 : 180} Q 100,-${V ? 80 : 70} ${V ? 180 : 230},-${V ? 280 : 230}`} stroke={gold} strokeWidth={12} fill="none" strokeLinecap="round" strokeDasharray="10 8" />
            <circle cx={V ? 190 : 240} cy={-(V ? 290 : 240)} r={18} fill={C.son} stroke={ink} strokeWidth={3} />
          </Cel>
        </g>
      )}
      {/* sàn gạch bát phối cảnh: ô sáng tối xen kẽ, bóng loáng nhẹ */}
      <path d={`M -400,${hz} L ${W + 400},${hz} L ${W + 400},${H + 400} L -400,${H + 400} Z`} fill={floorC} />
      {Array.from({ length: 12 }, (_, r) => Array.from({ length: 20 }, (_, c) => {
        if ((r + c) % 2) return null;
        const z0 = r / 12; const z1 = (r + 1) / 12; const x0 = -1.6 + c * 0.16; const x1 = x0 + 0.16;
        const a = L.floor(x0, z0 * 1.3); const b = L.floor(x1, z0 * 1.3); const cc = L.floor(x1, z1 * 1.3); const d = L.floor(x0, z1 * 1.3);
        return <path key={`t${r}-${c}`} d={`M ${a.x},${a.y} L ${b.x},${b.y} L ${cc.x},${cc.y} L ${d.x},${d.y} Z`} fill={mixHex(floorC, '#ffffff', 0.07)} />;
      }))}
      {Array.from({ length: 13 }, (_, i) => { const z = (i / 12) * 1.3; const p = L.floor(0, z); return <path key={`r${i}`} d={`M -400,${p.y} L ${W + 400},${p.y}`} stroke={mixHex(floorC, '#000000', 0.45)} strokeWidth={1 + z * 2} />; })}
      {Array.from({ length: 21 }, (_, i) => { const xn = -1.6 + i * 0.16; const a = L.floor(xn, 0); const b = L.floor(xn, 1.3); return <path key={`c${i}`} d={`M ${a.x},${a.y} L ${b.x},${b.y}`} stroke={mixHex(floorC, '#000000', 0.4)} strokeWidth={1.6} />; })}
      {/* vách hai bên: cửa bức bàn chấn song lùi theo phối cảnh, ánh trời lọt qua */}
      {[-1, 1].map((sd) => {
        const b0 = L.floor(sd * 1.0, 0); const b1 = L.floor(sd * 1.0, 1.3); const top0 = hz - (V ? 520 : 400); const top1 = -400;
        return (
          <g key={`w${sd}`}>
            <path d={`M ${b0.x},${b0.y} L ${b1.x},${b1.y} L ${b1.x},${top1} L ${b0.x},${top0} Z`} fill={mixHex(wall, ink, 0.15)} stroke={ink} strokeWidth={2} />
            {[0.12, 0.38, 0.7].map((z, k) => {
              const p0 = L.floor(sd, z); const p1 = L.floor(sd, z + 0.18); const t0 = hz - (V ? 520 : 400) + (top1 - (hz - (V ? 520 : 400))) * (z / 1.3); const t1 = hz - (V ? 520 : 400) + (top1 - (hz - (V ? 520 : 400))) * ((z + 0.18) / 1.3);
              const h0 = (p0.y - t0) * 0.62; const h1 = (p1.y - t1) * 0.62;
              return (
                <g key={k}>
                  <path d={`M ${p0.x},${p0.y - 20} L ${p1.x},${p1.y - 20} L ${p1.x},${p1.y - 20 - h1} L ${p0.x},${p0.y - 20 - h0} Z`} fill={dark > 0.3 ? '#3A4250' : '#E8C98A'} opacity={0.55 + 0.2 * (1 - dark)} stroke={ink} strokeWidth={2.4} />
                  {[0.25, 0.5, 0.75].map((u) => <path key={u} d={`M ${p0.x + (p1.x - p0.x) * u},${p0.y - 20 + (p1.y - p0.y) * u} L ${p0.x + (p1.x - p0.x) * u},${p0.y - 20 + (p1.y - p0.y) * u - (h0 + (h1 - h0) * u)}`} stroke={mixHex(wall, ink, 0.3)} strokeWidth={3 + 4 * z} />)}
                </g>
              );
            })}
          </g>
        );
      })}
      {/* thảm đỏ giữa điện */}
      {!dinh && (() => { const a = L.floor(-0.12, 0); const b = L.floor(0.12, 0); const c = L.floor(0.24, 1.3); const d = L.floor(-0.24, 1.3); return <path d={`M ${a.x},${a.y} L ${b.x},${b.y} L ${c.x},${c.y} L ${d.x},${d.y} Z`} fill="#8A2A22" opacity={0.85} />; })()}
      {/* bậc + ngai */}
      {throne && (
        <g transform={`translate(${vx},${hz + 8})`}>
          {[0, 1, 2].map((i) => <rect key={i} x={-(V ? 220 : 280) - i * 30} y={i * 14} width={(V ? 440 : 560) + i * 60} height={14} fill={mixHex(gold, '#5A3A20', 0.4 + i * 0.1)} stroke={ink} strokeWidth={2.4} />)}
          <Cel d={`M -110,0 L 110,0 L 110,-150 Q 100,-250 0,-260 Q -100,-250 -110,-150 Z`} fill={gold} light={Lg} off={8}>
            <path d="M -80,-150 L 80,-150 L 80,-40 L -80,-40 Z" fill={C.son} stroke={ink} strokeWidth={3} />
            <circle cx={0} cy={-200} r={20} fill={C.son} stroke={ink} strokeWidth={3} />
          </Cel>
          {[-1, 1].map((sd) => <path key={sd} d={`M ${sd * 110},-110 q ${sd * 40},-10 ${sd * 40},30 l 0,80 l ${-sd * 40},0 Z`} fill={gold} stroke={ink} strokeWidth={3} strokeLinejoin="round" />)}
          {/* lọng vàng */}
          <g transform={`translate(0,${-(V ? 480 : 400)})`}>
            <path d="M -170,40 Q 0,-30 170,40 L 150,70 L 120,50 L 90,74 L 60,50 L 30,74 L 0,50 L -30,74 L -60,50 L -90,74 L -120,50 L -150,70 Z" fill="#E2B54A" stroke={ink} strokeWidth={3} strokeLinejoin="round" />
            <path d="M 0,-30 L 0,-80" stroke={ink} strokeWidth={6} />
          </g>
        </g>
      )}
      {/* hai hàng cột lùi xa */}
      {[-1, 1].flatMap((sd) => [1.15, 0.72, 0.42, 0.22, 0.08].map((z, i) => {
        const p = L.floor(sd * 0.78, z); const w = 30 + 150 * z; const top = -400;
        return (
          <g key={`${sd}-${i}`}>
            <Cel d={`M ${p.x - w / 2},${p.y} L ${p.x + w / 2},${p.y} L ${p.x + w / 2},${top} L ${p.x - w / 2},${top} Z`} fill={col} light={Lg} off={6 + w * 0.15}>
              {!dinh && <path d={`M ${p.x - w / 2},${p.y - 160 * p.s * 2} q ${w / 2},${-30 * p.s} ${w},0 M ${p.x - w / 2},${p.y - 260 * p.s * 2} q ${w / 2},${-30 * p.s} ${w},0`} stroke={gold} strokeWidth={4 * p.s} fill="none" />}
            </Cel>
            <rect x={p.x - w * 0.7} y={p.y - 18 * p.s} width={w * 1.4} height={20 * p.s} fill="#8E887E" stroke={ink} strokeWidth={2.4} />
          </g>
        );
      }))}
      {/* đèn lồng treo */}
      {[-0.45, 0.45].map((xn, i) => {
        const p = L.floor(xn, 0.35); const lx = p.x + swing * (i ? -1 : 1); const ly = V ? 420 : 170;
        return (
          <g key={xn} transform={`rotate(${swing * 0.6 * (i ? -1 : 1)} ${p.x} -200)`}>
            <path d={`M ${p.x},-200 L ${lx},${ly - 40}`} stroke={ink} strokeWidth={3} />
            <ellipse cx={lx} cy={ly} rx={34} ry={44} fill={dark > 0.5 ? '#7A3A22' : '#D8572E'} stroke={ink} strokeWidth={3} />
            <path d={`M ${lx - 30},${ly} L ${lx + 30},${ly}`} stroke={gold} strokeWidth={3} />
            <ellipse cx={lx} cy={ly} rx={60} ry={70} fill="#FFB060" opacity={0.25 * (1 - dark * 0.7)} style={{ filter: 'blur(14px)' }} />
          </g>
        );
      })}
    </g>
  );
};

// ---------------- đại bàng ----------------

/** Đại bàng khổng lồ (sải cánh ~1100 ở s 1) vỗ cánh theo khung, `carry` = quắp công chúa (vẽ nhỏ dưới móng).
 *  `silhouette` bóng đen trên trời. (x, y) = thân. */
export const Eagle: React.FC<{ x: number; y: number; s?: number; carry?: boolean; silhouette?: boolean; flip?: boolean; children?: React.ReactNode }> = ({ x, y, s = 1, carry = false, silhouette = false, flip = false, children }) => {
  const frame = useCurrentFrame();
  const Lg = useLighting(x);
  const flap = Math.sin(frame / 4.5);
  const body = '#4A3424'; const wingC = '#3A2A1E'; const fill = (c: string) => (silhouette ? '#06070A' : c);
  const wing = (sd: number) => {
    const tipY = -160 * flap - 40; const midY = -60 * flap;
    return `M ${sd * 60},-30 Q ${sd * 260},${midY - 80} ${sd * 560},${tipY} L ${sd * 520},${tipY + 50} L ${sd * 540},${tipY + 70} L ${sd * 470},${tipY + 90} L ${sd * 480},${tipY + 120} L ${sd * 400},${midY + 110} L ${sd * 380},${midY + 140} L ${sd * 300},${midY + 130} Q ${sd * 160},${midY + 90} ${sd * 50},30 Z`;
  };
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
      {carry && <g transform="translate(10,140)">{children}</g>}
      {[-1, 1].map((sd) => (silhouette ? <path key={sd} d={wing(sd)} fill={fill(wingC)} /> : <Cel key={sd} d={wing(sd)} fill={wingC} light={Lg} off={10}>
        {[0.4, 0.6, 0.8].map((t) => <path key={t} d={`M ${sd * 560 * t},${-60 * flap * t} l ${sd * 30},${80 + t * 30}`} stroke={mixHex(wingC, ink, 0.5)} strokeWidth={3} />)}
      </Cel>))}
      {silhouette ? <path d="M -70,0 Q -80,-80 0,-90 Q 80,-80 70,0 Q 60,90 0,130 Q -60,90 -70,0 Z" fill={fill(body)} /> : <Cel d="M -70,0 Q -80,-80 0,-90 Q 80,-80 70,0 Q 60,90 0,130 Q -60,90 -70,0 Z" fill={body} light={Lg} off={10} />}
      {/* đầu trắng, mỏ quặp vàng, mắt dữ */}
      {silhouette ? <path d="M 30,-80 Q 60,-150 120,-130 L 160,-110 L 120,-96 Q 90,-60 40,-60 Z" fill={fill(body)} /> : (
        <g>
          <Cel d="M 20,-80 Q 50,-160 120,-136 Q 140,-120 120,-96 Q 80,-56 30,-60 Z" fill="#E8E0CC" light={Lg} off={6} />
          <path d="M 116,-132 Q 170,-126 166,-96 Q 150,-110 124,-104 Z" fill="#D6A14A" stroke={ink} strokeWidth={3} strokeLinejoin="round" />
          <circle cx={100} cy={-120} r={7} fill="#F2C94A" stroke={ink} strokeWidth={2.4} /><circle cx={102} cy={-120} r={3} fill={ink} />
          <path d="M 84,-132 l 30,4" stroke={ink} strokeWidth={4} strokeLinecap="round" />
        </g>
      )}
      {/* móng */}
      {[-1, 1].map((sd) => <path key={sd} d={`M ${sd * 30},110 l ${sd * 6},40 m 0,0 q ${sd * 14},6 ${sd * 10},20 m ${-sd * 10},-20 q ${-sd * 4},14 ${-sd * 12},18`} stroke={silhouette ? '#06070A' : '#D6A14A'} strokeWidth={8} fill="none" strokeLinecap="round" />)}
    </g>
  );
};

/** Bầu trời tối sầm: mây đen cuộn, chớp loé (`flash` 0..1). Phủ toàn khung. */
export const StormSky: React.FC<{ k?: number; flash?: number }> = ({ k = 1, flash = 0 }) => {
  const { W, H } = useSize();
  const frame = useCurrentFrame();
  return (
    <g>
      <rect x={-400} y={-400} width={W + 800} height={H + 800} fill="#1A1E28" opacity={k} />
      {Array.from({ length: 9 }, (_, i) => (
        <ellipse key={i} cx={(rnd(i) * 1.2 - 0.1) * W + Math.sin(frame / 60 + i) * 40} cy={rnd(i + 9) * H * 0.5} rx={300 + rnd(i + 3) * 300} ry={70 + rnd(i + 5) * 50} fill={i % 2 ? '#2A2E3A' : '#11141C'} opacity={0.8 * k} style={{ filter: 'blur(10px)' }} />
      ))}
      {flash > 0 && <rect x={-400} y={-400} width={W + 800} height={H + 800} fill="#DDE6F4" opacity={flash * 0.55} />}
    </g>
  );
};
