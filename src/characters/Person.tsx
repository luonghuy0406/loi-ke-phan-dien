// Nhân vật hoạt hình 2D cel-shaded (2D character rig), vẽ hoàn toàn bằng SVG.
// Một component tham số cho mọi vai: `role` chọn áo, tóc, màu; `pose` tư thế; `face` biểu cảm; `arms` cử chỉ; `holding` đồ cầm.
//
//   <Person x={900} y={900} role="lyThong" pose="kneel" arms="pray" face="sad" facing="left" />
//   <Person x={600} y={920} role="thachSanh" holding="firewood" halo view="profile" facing="left" />
//   <Person … view="back" />                                     // quay lưng: dựng cảnh qua vai (OTS)
//   <Person … talk={mouth} />                                    // nhép miệng (useTalk đọc timing.json)
//   <Person … arms={armsAt([[0, 'down'], [q.cue('đếm'), 'count']], f)} />   // chuyển tư thế tay mượt
//
// Góc nhìn: `view` = front | threeQuarter | profile | back (mặc định: front nếu facing='front', không thì 3/4); `yaw` (độ) ghi đè góc quay.
// Đầu, thân, tay là khối 3D giả: chi tiết mặt (mắt, mũi, tai, tóc), cổ áo, thắt lưng chiếu theo góc quay nên quay người liền mạch.
// Ánh sáng: lấy từ <SceneLight> của cảnh (hướng đèn/mặt trời), hoặc `light`/`lit`/`litSide` riêng. Mảng tối + viền sáng theo hướng đó.
// Nét: viền ngoài dày (STROKE.outline), nếp vải/mắt/mày mảnh (STROKE.detail).
// (x, y) = điểm giữa hai bàn chân trên mặt đất; cao ~420 px khi size = 1 (người lớn đứng).
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C, STROKE, mixHex, shade, lift } from '../kit/theme';
import { Cel, Occlude, useLighting, shadowMul, type Lighting } from './Cel';
import { armsOf, dir3, project, smoothPath, polyPath, tube, lerp, clamp, yawOf, type Arms, type ArmsPose, type ArmPose, type View, type V2 } from './rig';
export type { Arms, ArmsPose, View } from './rig';
export { armsAt, blendArms, ARM_POSES } from './rig';

export type Role = 'lyThong' | 'lyThongYoung' | 'lyThongOld' | 'lyThongQuan' | 'thachSanh' | 'me' | 'quan' | 'vua' | 'linh' | 'dan' | 'danNu' | 'danNu2' | 'danGia' | 'treEm' | 'congChua' | 'tien' | 'chuNo' | 'thuyTe';
export type Pose = 'stand' | 'walk' | 'sit' | 'kneel' | 'bow';
export type Face = 'calm' | 'sad' | 'cry' | 'fear' | 'smile' | 'closed' | 'angry' | 'shout' | 'tired' | 'stern' | 'sly';
export type Holding = 'none' | 'pole' | 'baskets' | 'firewood' | 'axe' | 'bowl' | 'cup' | 'incense' | 'coins' | 'paper' | 'spear' | 'head' | 'goldbag' | 'cane';

type Hair = 'bun' | 'kid' | 'old' | 'oldWoman' | 'khan' | 'crown' | 'quan' | 'princess' | 'band' | 'non';
type Look = {
  robe: string; robe2?: string; pants: string; hair: Hair;
  long?: boolean; scale?: number; beard?: boolean; wrinkles?: boolean; skin?: string; belt?: string; pattern?: boolean; bare?: boolean;
  /** áo vá (nhà nghèo) */ poor?: boolean; /** yếm (áo tứ thân mở ngực) */ yem?: string; /** lưng còng (độ) */ stoop?: number; /** cổ áo trong / viền */ trim?: string;
  /** màu tóc riêng */ hairColor?: string; /** má hóp, gò má nhô */ gaunt?: boolean;
};
export const LOOK: Record<Role, Look> = {
  lyThong: { robe: C.nau, pants: '#4A3426', hair: 'bun', belt: C.son, poor: true, trim: '#CDBB98', gaunt: true },
  lyThongYoung: { robe: C.nauLight, pants: '#5A4130', hair: 'kid', scale: 0.72, poor: true, trim: '#CDBB98' },
  lyThongOld: { robe: '#7E6C58', pants: '#554A40', hair: 'old', beard: true, wrinkles: true, belt: '#5E5042', poor: true, trim: '#CDBB98', gaunt: true },
  lyThongQuan: { robe: C.son, robe2: C.hoe, pants: '#4A3426', hair: 'quan', long: true, pattern: true, belt: C.hoe },
  thachSanh: { robe: C.la, pants: '#7A3A2C', hair: 'band', bare: true, belt: C.son, skin: '#DDB28A' },
  me: { robe: '#66574A', pants: '#3D3229', hair: 'oldWoman', long: true, wrinkles: true, poor: true, trim: '#BFAE8C', belt: '#47392D', scale: 0.9, stoop: 4, skin: '#E2BC98', gaunt: true },
  quan: { robe: C.cham, robe2: C.hoe, pants: '#2A2622', hair: 'quan', long: true, belt: C.hoe, pattern: true },
  vua: { robe: C.hoe, robe2: C.son, pants: C.son, hair: 'crown', long: true, belt: C.son, pattern: true },
  linh: { robe: C.son, pants: '#2E2A26', hair: 'non', belt: '#2E2622', trim: C.hoe },
  dan: { robe: C.chamLight, pants: '#3D3A35', hair: 'bun', trim: C.diep, belt: '#3D3A35' },
  danNu: { robe: '#9A6044', pants: '#2F2A26', hair: 'khan', long: true, trim: C.hoe, belt: C.la, yem: C.son },
  danNu2: { robe: '#5B6849', pants: '#2F2A26', hair: 'khan', long: true, trim: C.hoeLight, belt: C.son, yem: C.hoe },
  danGia: { robe: '#857B6C', pants: '#4A443C', hair: 'old', beard: true, wrinkles: true, trim: C.diep, belt: '#4A443C', stoop: 7 },
  treEm: { robe: C.chamLight, pants: '#4A3B2E', hair: 'kid', scale: 0.62, poor: true },
  congChua: { robe: C.hong, robe2: C.hoe, pants: C.son, hair: 'princess', long: true, pattern: true, scale: 0.95 },
  tien: { robe: '#EFEBE2', robe2: '#DCD7CB', pants: '#DCD7CB', hair: 'bun', long: true, trim: C.chamLight },
  chuNo: { robe: '#4A4A62', pants: '#2A2622', hair: 'bun', belt: C.son, beard: true, trim: C.hoe },
  thuyTe: { robe: '#3E8C8A', robe2: '#BFE3DA', pants: '#2C5A5E', hair: 'crown', long: true, pattern: true, belt: C.hoe, trim: '#BFE3DA', scale: 0.9 },
};

const ink = C.ink;
const SW = STROKE.outline;
const DET = STROKE.detail;
const R = 40; // bán kính đầu

/** Chớp mắt tất định: 0 mở → 1 nhắm, chu kỳ ~3,5–4,5 s lệch theo `seed`. */
export const blinkAt = (frame: number, seed = 1) => {
  const period = 104 + Math.round(Math.abs(Math.sin(seed * 9.13)) * 40);
  const t = (frame + Math.round(Math.abs(seed) * 53)) % period;
  if (t < 2) return t / 2;
  if (t < 4) return 1;
  if (t < 7) return 1 - (t - 4) / 3;
  if (Math.abs(seed) % 3 < 1 && t >= 14 && t < 20) return t < 16 ? (t - 14) / 2 : t < 17 ? 1 : 1 - (t - 17) / 3; // thỉnh thoảng chớp đôi
  return 0;
};

const hairColorOf = (L: Look) => L.hairColor ?? (L.hair === 'old' || L.hair === 'oldWoman' ? '#D8D2C6' : '#2C2321');

// =====================================================================================================
//                                               ĐẦU
// =====================================================================================================

// Đường bao đầu (đơn vị R, y xuống): phía mặt (FR chính diện / PR nghiêng), phía gáy (PL nghiêng).
const FR: V2[] = [[0.55, -0.98], [0.85, -0.72], [0.96, -0.4], [0.99, -0.12], [0.99, 0.08], [0.96, 0.28], [0.9, 0.45], [0.8, 0.62], [0.64, 0.8], [0.4, 0.97], [0.12, 1.06]];
const PR: V2[] = [[0.58, -0.98], [0.87, -0.74], [0.96, -0.44], [0.99, -0.2], [0.97, -0.05], [1.17, 0.22], [1.0, 0.32], [1.04, 0.44], [0.98, 0.56], [0.95, 0.74], [0.72, 0.95]];
const PL: V2[] = [[-0.6, -0.98], [-0.9, -0.75], [-1.03, -0.42], [-1.06, -0.1], [-1.03, 0.18], [-0.96, 0.4], [-0.84, 0.56], [-0.68, 0.66], [-0.52, 0.74], [-0.38, 0.84], [-0.22, 0.95]];
const NOSE = new Set([4, 5, 6, 7, 8]);

/** Đường bao đầu theo yaw (đơn vị R). `gaunt`: má hóp. */
export const headOutline = (th: number, gaunt = false): V2[] => {
  const a = Math.abs(th); const sg = th >= 0 ? 1 : -1;
  const t = Math.sin(Math.min(a, Math.PI / 2));
  const u = a > Math.PI / 2 ? (a - Math.PI / 2) / (Math.PI / 2) : 0; // 0 → 1 khi quay dần ra sau
  const right: V2[] = FR.map((f, i) => {
    const pn = clamp((t - 0.72) / 0.26); const w = NOSE.has(i) ? pn * pn * (3 - 2 * pn) * (1 - u) * (1 - u) : t;
    const p: V2 = [lerp(f[0], PR[i][0], w), lerp(f[1], PR[i][1], w)];
    if (u > 0) { p[0] = lerp(p[0], f[0], u); p[1] = lerp(p[1], f[1], u); }
    if (gaunt && (i === 6 || i === 7)) p[0] -= 0.04 * (1 - t);
    return p;
  });
  const left: V2[] = FR.map((f, i) => {
    const m: V2 = [-f[0], f[1]];
    const p: V2 = [lerp(m[0], PL[i][0], t), lerp(m[1], PL[i][1], t)];
    if (u > 0) { p[0] = lerp(p[0], m[0], u); p[1] = lerp(p[1], m[1], u); }
    if (gaunt && (i === 6 || i === 7)) p[0] += 0.04 * (1 - t);
    return p;
  });
  const bottom: V2 = [lerp(0, 0.4, t * (1 - u)), lerp(1.08, 1.0, t * (1 - u))];
  const top: V2 = [lerp(0, -0.06, t), -1.08];
  return [top, ...right, bottom, ...left.reverse()].map(([x, y]) => [x * sg, y] as V2);
};

const hairline = (lon: number, style: Hair): number => {
  const l = Math.abs(lon);
  const front = style === 'old' ? -0.66 : style === 'khan' ? -0.42 : style === 'kid' ? -0.6 : -0.52;
  const nape = style === 'khan' ? 0.4 : style === 'oldWoman' ? 0.95 : 1.14; // nhìn từ sau: tóc phủ kín gáy, không lộ mảng da như mặt trơn
  const temple = style === 'khan' ? -0.2 : 0.04;
  const arch = style === 'kid' ? 0.05 : 0.14; // chân tóc vòng cung ôm trán, thấp dần về thái dương
  if (l < 0.95) return front + arch * (l / 0.95) * (l / 0.95) - (style === 'old' ? 0 : 0.03 * Math.exp(-((l / 0.22) ** 2)));
  if (l < 1.45) return lerp(front + arch, temple, (l - 0.95) / 0.5);
  if (l < 1.75) return lerp(temple, -0.12, (l - 1.45) / 0.3);
  if (l < 2.55) { const u = (l - 1.75) / 0.8; return lerp(-0.12, nape, u * u * (3 - 2 * u)); }
  return nape;
};
const wrapLon = (v: number) => ((((v + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) - Math.PI;

type Mood = { brow: number; browUp: number; lid: number; mouth: number; curve: number; eye: 'open' | 'closed' | 'happy' | 'squeeze'; iris: number };
const MOOD: Record<Face, Mood> = {
  calm: { brow: 0, browUp: 0, lid: 0.12, mouth: 0, curve: 0.6, eye: 'open', iris: 1 },
  sad: { brow: -6, browUp: -1, lid: 0.38, mouth: 0, curve: -1.6, eye: 'open', iris: 1 },
  cry: { brow: -8, browUp: -2, lid: 1, mouth: 0.45, curve: -2.4, eye: 'squeeze', iris: 1 },
  fear: { brow: -7, browUp: -6, lid: -0.12, mouth: 0.35, curve: -1, eye: 'open', iris: 0.72 },
  smile: { brow: 1, browUp: -2, lid: 1, mouth: 0.12, curve: 3, eye: 'happy', iris: 1 },
  closed: { brow: 0, browUp: 0, lid: 1, mouth: 0, curve: 0, eye: 'closed', iris: 1 },
  angry: { brow: 8, browUp: 3, lid: 0.25, mouth: 0, curve: -1.8, eye: 'open', iris: 0.9 },
  shout: { brow: 9, browUp: 2, lid: 0.1, mouth: 0.95, curve: -1, eye: 'open', iris: 0.85 },
  tired: { brow: -3, browUp: 1, lid: 0.55, mouth: 0, curve: -0.8, eye: 'open', iris: 1 },
  stern: { brow: 5, browUp: 2, lid: 0.28, mouth: 0, curve: -0.6, eye: 'open', iris: 1 },
  sly: { brow: 4, browUp: 0, lid: 0.45, mouth: 0, curve: 1.6, eye: 'open', iris: 1 },
};

export type HeadProps = {
  cx: number; cy: number; th: number; role: Role; L: Look; face: Face; look?: [number, number];
  talk?: number; blink?: number; tears?: boolean; sweat?: boolean; light: Lighting; frame: number;
};

/** Đầu theo góc quay `th`: bao mặt, tai, tóc/mũ, mắt (chớp), mày, mũi, miệng (nhép), má, nếp nhăn, râu, cel-shading. */
export const Head: React.FC<HeadProps> = ({ cx, cy, th, role, L, face, look, talk = 0, blink = 0, tears = false, sweat = false, light, frame }) => {
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const skin = L.skin ?? C.da;
  const s = Math.sin(th); const c = Math.cos(th); const sg = th >= 0 ? 1 : -1;
  const back = Math.abs(th) > Math.PI / 2 + 0.05;
  const outline = headOutline(th, L.gaunt).map(([x, y]) => [cx + x * R, cy + y * R] as V2);
  const headD = smoothPath(outline, true, 1 / 6);
  const old = role === 'lyThongOld' || role === 'me' || L.hair === 'old' || L.hair === 'oldWoman';
  const hairC = hairColorOf(L);
  const M = MOOD[face];
  const lx = look?.[0] ?? 0; const ly = look?.[1] ?? 0;
  const P = (lon: number, r = 0.92) => ({ x: cx + R * r * Math.sin(lon + th), v: Math.cos(lon + th) });

  // ---- tai ----
  const ear = (lon: number) => {
    const p = lon + th; const v = Math.cos(p);
    if (v < -0.4) return null;
    const ex = cx + R * 0.97 * Math.sin(p); const ey = cy + 0.06 * R;
    const w = 4 + 5 * Math.max(0, v); const side = Math.sin(p) >= 0 ? 1 : -1;
    const ox = ex + side * w * 0.35;
    const d = `M ${ox - side * 2},${ey - 11} C ${ox + side * w * 1.5},${ey - 14} ${ox + side * w * 1.3},${ey + 12} ${ox - side * 1},${ey + 12} C ${ox - side * 4},${ey + 8} ${ox - side * 4},${ey - 7} ${ox - side * 2},${ey - 11} Z`;
    const over = Math.abs(Math.sin(p)) < 0.8; // tai nằm trong mặt (nhìn nghiêng) → vẽ đè lên mặt
    return { over, key: lon, el: (
      <g>
        <Cel d={d} fill={skin} light={light} off={3} rimW={1.6} sw={SW * 0.85} />
        <path d={`M ${ex + side * w * 0.5},${ey - 8} q ${side * 4},6 ${-side * 1},12`} stroke={mixHex(skin, ink, 0.45)} strokeWidth={DET} fill="none" strokeLinecap="round" />
      </g>
    ) };
  };
  const ears = [ear(-Math.PI / 2), ear(Math.PI / 2)];

  // ---- búi tóc (sau đỉnh đầu) ----
  const bunPr = project(0, -0.62 * R, th);
  const bunX = cx + bunPr.x;
  const bunR = L.hair === 'old' ? 12 : 16;
  const bun = (L.hair === 'bun' || L.hair === 'old' || L.hair === 'princess') && (
    <g>
      <Cel d={smoothPath(Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2; return [bunX + Math.cos(a) * bunR, cy - R * 1.02 + Math.sin(a) * bunR * 0.9] as V2; }))}
        fill={L.hair === 'princess' ? '#2C2321' : hairC} light={light} off={5} rimW={2} />
      <path d={`M ${bunX - 9},${cy - R * 1.06} q 9,-6 18,0`} stroke={mixHex(hairC, '#ffffff', 0.25)} strokeWidth={DET} fill="none" />
      {L.hair !== 'old' && <path d={`M ${bunX - 24},${cy - R * 0.96} L ${bunX + 24},${cy - R * 1.16}`} stroke={L.hair === 'princess' ? C.hoe : '#6B4A2E'} strokeWidth={4} strokeLinecap="round" />}
      {L.hair === 'princess' && <circle cx={bunX + 24} cy={cy - R * 1.16} r={5} fill={C.son} stroke={ink} strokeWidth={DET} />}
    </g>
  );

  // ---- tóc: vùng trên đường chân tóc, cắt theo bao đầu nở ra ----
  // đội mũ/mũ miện: nhìn từ sau vẫn phải có tóc phủ gáy dưới mũ, không lộ mảng da như mặt trơn
  const hasCapHair = !['quan', 'crown', 'non'].includes(L.hair) || Math.cos(th) < -0.2;
  const hairPoly: V2[] = [];
  for (let i = 0; i <= 40; i++) {
    const p = -Math.PI / 2 + (i / 40) * Math.PI;
    hairPoly.push([cx + R * 1.1 * Math.sin(p), cy + R * hairline(wrapLon(p - th), L.hair)]);
  }
  const hairArea = polyPath([...hairPoly, [cx + R * 1.5, hairPoly[40][1]], [cx + R * 1.5, cy - R * 2], [cx - R * 1.5, cy - R * 2], [cx - R * 1.5, hairPoly[0][1]]]);
  const volD = smoothPath(outline.map(([x, y]) => { const t = clamp((cy - 0.1 * R - y) / (R * 0.8)); const k = 1 + 0.07 * t; return [cx + (x - cx) * k, cy + (y - cy) * k + 0.03 * R * t] as V2; }), true, 1 / 6);
  const hairLineD = smoothPath(hairPoly, false);
  const hairFill = L.hair === 'khan' ? '#2A2422' : L.hair === 'kid' ? mixHex(skin, '#5D5866', 0.3) : hairC;
  const strands = [-2.6, -2.0, -1.4, -0.8, -0.25, 0.3, 0.85, 1.4, 2.0, 2.6].map((lon) => {
    const p = lon + th; if (Math.cos(p) < 0.05) return null;
    const x1 = cx + R * 1.02 * Math.sin(p); const y1 = cy + R * Math.min(0.2, hairline(lon, L.hair)) - 2;
    const x0 = cx + R * 0.25 * Math.sin(p) - s * 6; const y0 = cy - R * 1.08;
    return `M ${x0.toFixed(1)},${y0.toFixed(1)} Q ${(cx + R * 0.85 * Math.sin(p)).toFixed(1)},${(cy - R * 0.85).toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)}`;
  }).filter(Boolean).join(' ');
  const grey = L.hair === 'old' || L.hair === 'oldWoman';
  const hair = hasCapHair && (
    <g>
      <defs>
        <clipPath id={`hv${uid}`}><path d={volD} /></clipPath>
        <clipPath id={`ha${uid}`}><path d={hairArea} /></clipPath>
      </defs>
      <g clipPath={`url(#hv${uid})`}>
        <Cel d={hairArea} fill={hairFill} light={light} off={11} rimW={3} sw={0}>
          {L.hair !== 'kid' && <path d={strands} stroke={mixHex(hairFill, grey ? '#6B645C' : '#000000', 0.35)} strokeWidth={DET} fill="none" />}
          {L.hair !== 'kid' && L.hair !== 'khan' && <path d={`M ${cx + light.key * R * 0.1},${cy - R * 0.92} Q ${cx + light.key * R * 0.6},${cy - R * 0.9} ${cx + light.key * R * 0.86},${cy - R * 0.55}`} stroke={lift(hairFill, 0.35)} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.55} />}
        </Cel>
        <path d={hairLineD} stroke={ink} strokeWidth={L.hair === 'kid' ? DET * 0.7 : DET * 1.2} fill="none" opacity={L.hair === 'kid' ? 0.4 : 1} />
      </g>
      <g clipPath={`url(#hv${uid})`}><g clipPath={`url(#ha${uid})`}><path d={volD} fill="none" stroke={ink} strokeWidth={SW * 2} /></g></g>
    </g>
  );

  // ---- mắt ----
  const lid = clamp(M.lid + blink * (1 - Math.max(0, M.lid)), -0.2, 1);
  const eye = (lon: number, k: number) => {
    const { x, v } = P(lon, 0.9);
    if (v < 0.12 || back) return null;
    const ex = x; const ey = cy - 0.02 * R; // hốc mắt đứng yên, chỉ con ngươi liếc
    const hw = 7.2 * (0.3 + 0.7 * v); const h = 5.6;
    const outer = Math.sin(lon) >= 0 ? 1 : -1; // phía đuôi mắt
    const closedD = M.eye === 'happy' ? `M ${ex - hw},${ey + 1} Q ${ex},${ey - 6} ${ex + hw},${ey + 1}`
      : M.eye === 'squeeze' ? `M ${ex - hw},${ey - 1} Q ${ex},${ey - 5} ${ex + hw},${ey - 1} M ${ex - hw + 2},${ey + 3} Q ${ex},${ey + 1} ${ex + hw - 2},${ey + 3}`
        : `M ${ex - hw},${ey} Q ${ex},${ey + 4} ${ex + hw},${ey}`;
    if (M.eye !== 'open' || lid > 0.9) return <path key={k} d={closedD} stroke={ink} strokeWidth={2.4} fill="none" strokeLinecap="round" />;
    const o = 1 - Math.max(0, lid);
    const top = ey - h * o * (M.lid < 0 ? 1.25 : 1);
    const white = `M ${ex - hw},${ey} Q ${ex - hw * 0.2},${top - 1.5} ${ex + hw},${ey - 0.6} Q ${ex + hw * 0.1},${ey + h * 0.62} ${ex - hw},${ey} Z`;
    const ir = 3.9 * M.iris * (0.75 + 0.25 * v); const ix = ex + clamp(lx * 0.5 + s * 0.25, -0.62, 0.62) * (hw - ir * 0.5);
    const iy = clamp(ly, -1, 1) * 1.4;
    return (
      <g key={k}>
        <clipPath id={`e${uid}${k}`}><path d={white} /></clipPath>
        <path d={white} fill="#F2ECE2" />
        <g clipPath={`url(#e${uid}${k})`}>
          <ellipse cx={ix} cy={ey - 0.6 + iy} rx={ir * (0.55 + 0.45 * v)} ry={ir} fill="#4A3426" />
          <ellipse cx={ix} cy={ey - 0.4 + iy} rx={ir * 0.5 * (0.55 + 0.45 * v)} ry={ir * 0.55} fill="#1C1412" />
          <circle cx={ix + light.key * 1.2} cy={ey - 2 + iy} r={1.1} fill="#fff" opacity={0.9} />
          <path d={`M ${ex - hw},${top - 3} L ${ex + hw},${top - 3} L ${ex + hw},${top + 2.2} L ${ex - hw},${top + 2.2} Z`} fill="#5B4352" opacity={0.3} />
        </g>
        <path d={`M ${ex - hw - 0.5},${ey + 0.3} Q ${ex - hw * 0.2},${top - 1.5} ${ex + hw + outer * 1.2},${ey - 1.2}`} stroke={ink} strokeWidth={2.5} fill="none" strokeLinecap="round" />
        <path d={`M ${ex - hw * 0.6},${ey + h * 0.3} Q ${ex},${ey + h * 0.55} ${ex + hw * 0.7},${ey + h * 0.2}`} stroke={mixHex(skin, ink, 0.5)} strokeWidth={1.1} fill="none" />
        {M.lid > 0.3 && <path d={`M ${ex - hw},${top - 2.5} Q ${ex},${top - 6} ${ex + hw},${top - 2}`} stroke={mixHex(skin, ink, 0.45)} strokeWidth={1.1} fill="none" />}
      </g>
    );
  };

  // ---- mày ----
  const brow = (side: number, k: number) => {
    const inner = P(side * 0.16, 0.92); const outer = P(side * 0.74, 0.92);
    if (back || (outer.v < -0.05 && inner.v < 0.1)) return null;
    const by = cy - 0.3 * R + M.browUp;
    const yi = by + M.brow * 0.6; const yo = by - M.brow * 0.25 + (face === 'sly' && side > 0 ? -4 : 0);
    const xo = outer.v < 0 ? cx + R * 0.95 * Math.sign(outer.x - cx) : outer.x;
    const col = old ? '#A39A8E' : '#2A211E';
    return <path key={k} d={`M ${inner.x},${yi} Q ${(inner.x + xo) / 2},${Math.min(yi, yo) - 3.5} ${xo},${yo}`} stroke={col} strokeWidth={old ? 2.6 : 3.3} fill="none" strokeLinecap="round" />;
  };

  // ---- mũi ----
  const nose = (() => {
    if (back) return null;
    const at = Math.abs(s);
    const tipX = cx + R * (0.97 + 0.12 * at) * s; const tipY = cy + 0.24 * R;
    if (at < 0.18) return (
      <g>
        <path d={`M ${cx + s * R - 3.5},${tipY} q 3.5,3 7,0`} stroke={mixHex(skin, ink, 0.55)} strokeWidth={DET} fill="none" strokeLinecap="round" />
        <path d={`M ${cx - light.key * 4},${cy + 0.02 * R} q ${-light.key * 2},${0.12 * R} 0,${0.2 * R}`} stroke={mixHex(skin, ink, 0.3)} strokeWidth={DET} fill="none" opacity={0.7} />
      </g>
    );
    const bridgeX = cx + R * 0.93 * s; const bridgeY = cy + 0.02 * R;
    return (
      <g>
        {at < 0.8 && <path d={`M ${bridgeX + sg * 1},${bridgeY + 6} Q ${tipX - sg * 1},${(bridgeY + tipY) / 2 + 4} ${tipX - sg * 1.5},${tipY - 1} Q ${tipX - sg * 5},${tipY + 2} ${tipX - sg * 7},${tipY + 1} Q ${tipX - sg * 4},${(bridgeY + tipY) / 2 + 6} ${bridgeX + sg * 1},${bridgeY + 6} Z`} fill={shadowMul(0.35)} style={{ mixBlendMode: 'multiply' }} opacity={0.55} />}
        {at < 0.85 && <path d={`M ${bridgeX},${bridgeY} Q ${tipX + sg},${(bridgeY + tipY) / 2} ${tipX},${tipY}`} stroke={mixHex(skin, ink, 0.45)} strokeWidth={DET} fill="none" strokeLinecap="round" />}
        <path d={`M ${tipX - sg},${tipY + 1} q ${-sg * 4},2.5 ${-sg * 8},0`} stroke={mixHex(skin, ink, 0.6)} strokeWidth={DET} fill="none" strokeLinecap="round" />
      </g>
    );
  })();

  // ---- miệng (nhép theo talk) ----
  const mouth = (() => {
    if (back) return null;
    const mx = cx + R * 0.93 * s; const my = cy + 0.52 * R;
    const hw = 8.5 * (0.32 + 0.68 * Math.abs(c)) + (face === 'shout' ? 3 : 0);
    const open = clamp(Math.max(M.mouth, talk));
    const cv = M.curve; const lipC = mixHex(skin, '#8E4038', 0.55);
    if (open < 0.12) {
      return (
        <g>
          <path d={`M ${mx - hw},${my - cv * 0.5} Q ${mx},${my + cv} ${mx + hw},${my - cv * 0.5}`} stroke={mixHex(ink, '#5A2620', 0.3)} strokeWidth={2.1} fill="none" strokeLinecap="round" />
          <path d={`M ${mx - hw * 0.45},${my + 4.2} Q ${mx},${my + 5.4} ${mx + hw * 0.45},${my + 4.2}`} stroke={lipC} strokeWidth={1.3} fill="none" opacity={0.8} strokeLinecap="round" />
        </g>
      );
    }
    const h = 2 + 11 * open; const w = hw * (0.82 + 0.2 * open);
    // miệng buồn/sợ (cong xuống) khi mở: hình bầu dục hẹp, môi trên cong lên, khóe trễ xuống (không thành chữ D như đang cười)
    const down = cv < -0.5 && !talk;
    const d = down
      ? `M ${mx - w * 0.62},${my + 2} Q ${mx},${my - 2 - h * 0.35} ${mx + w * 0.62},${my + 2} Q ${mx + w * 0.5},${my + h * 0.9} ${mx},${my + h * 0.9} Q ${mx - w * 0.5},${my + h * 0.9} ${mx - w * 0.62},${my + 2} Z`
      : `M ${mx - w},${my - cv * 0.4} Q ${mx},${my - 1.5 + cv * 0.2} ${mx + w},${my - cv * 0.4} Q ${mx + w * 0.4},${my + h} ${mx},${my + h} Q ${mx - w * 0.4},${my + h} ${mx - w},${my - cv * 0.4} Z`;
    return (
      <g>
        <clipPath id={`m${uid}`}><path d={d} /></clipPath>
        <path d={d} fill="#4E201C" />
        <g clipPath={`url(#m${uid})`}>
          {open > 0.4 && !down && <rect x={mx - w} y={my - 3} width={w * 2} height={3.8} fill="#EDE6DA" />}
          <ellipse cx={mx} cy={my + h + 1} rx={w * 0.6} ry={h * 0.45} fill="#A4524A" />
        </g>
        <path d={d} fill="none" stroke={ink} strokeWidth={1.9} strokeLinejoin="round" />
      </g>
    );
  })();

  // ---- má, nếp nhăn, râu, nước mắt ----
  const cheek = (lon: number, k: number) => { const { x, v } = P(lon, 0.86); return v < 0.2 || back ? null : <ellipse key={k} cx={x} cy={cy + 0.3 * R} rx={7.5 * Math.sqrt(v)} ry={4} fill={C.hong} opacity={0.38} />; };
  const wrinkles = (L.wrinkles || old) && !back && (
    <g stroke={mixHex(skin, ink, 0.42)} strokeWidth={1.3} fill="none" strokeLinecap="round">
      {[-0.42, 0.42].map((lon) => { const { x, v } = P(lon, 0.9); if (v < 0.2) return null; const o = Math.sin(lon) >= 0 ? 1 : -1; return <path key={lon} d={`M ${x + o * 8 * v},${cy - 3} l ${o * 5 * v},-2.5 M ${x + o * 8 * v},${cy + 1} l ${o * 5.5 * v},1.5`} />; })}
      {[-0.55, 0.55].map((lon) => { const { x, v } = P(lon, 0.86); if (v < 0.25) return null; return <path key={lon} d={`M ${x},${cy + 0.25 * R} q ${-Math.sign(lon) * 2},${0.18 * R} ${Math.sign(lon)},${0.32 * R}`} />; })}
      {(() => { const a = P(-0.35, 0.95); const b = P(0.35, 0.95); return <path d={`M ${a.x},${cy - 0.62 * R} q ${(b.x - a.x) / 2},-3 ${b.x - a.x},0 M ${a.x + 4},${cy - 0.52 * R} q ${(b.x - a.x) / 2 - 4},-2.5 ${b.x - a.x - 8},0`} />; })()}
    </g>
  );
  const beard = L.beard && !back && (() => {
    const bx = cx + R * 0.78 * s; const by = cy + 0.86 * R;
    const w = 13 * (0.5 + 0.5 * Math.abs(c));
    const col = old ? '#DAD4C9' : '#2C2321';
    const tip = old ? 46 : 36; const lean = s * 6;
    const d = `M ${bx - w},${by - 6} C ${bx - w * 1.1},${by + 14} ${bx - w * 0.7},${by + tip * 0.6} ${bx - w * 0.5 + lean},${by + tip * 0.78}`
      + ` Q ${bx - w * 0.2 + lean},${by + tip * 0.6} ${bx + lean * 1.2},${by + tip}`
      + ` Q ${bx + w * 0.25 + lean},${by + tip * 0.62} ${bx + w * 0.55 + lean},${by + tip * 0.74}`
      + ` C ${bx + w * 0.8},${by + tip * 0.5} ${bx + w * 1.1},${by + 12} ${bx + w},${by - 6} Q ${bx},${by + 2} ${bx - w},${by - 6} Z`;
    const mw = 10 * Math.abs(c) + 2; const mx = cx + R * 0.93 * s;
    return <g>
      <Cel d={d} fill={col} light={light} off={5} rimW={2} sw={SW * 0.8} />
      <path d={`M ${bx - 4},${by + 4} q 1,${tip * 0.4} ${-2 + lean * 0.6},${tip * 0.68} M ${bx + 3},${by + 4} q 2,${tip * 0.5} ${lean * 1.1},${tip * 0.86} M ${bx + w * 0.5},${by + 2} q 1,${tip * 0.3} ${2 + lean * 0.8},${tip * 0.6}`} stroke={mixHex(col, ink, 0.3)} strokeWidth={1.1} fill="none" strokeLinecap="round" />
      <path d={`M ${mx - mw},${cy + 0.5 * R} q 6,-4 ${mw},-2 q 6,-2 ${mw},2`} stroke={col} strokeWidth={3.4} fill="none" strokeLinecap="round" />
    </g>;
  })();
  const tearY = (i: number) => ((frame * 1.4 + i * 22) % 44);

  // ---- mũ / khăn ----
  const hat = (() => {
    if (L.hair === 'oldWoman') {
      // khăn vấn nâu quấn vòng trên đỉnh đầu, nếp xoắn chạy theo góc quay
      const ringD = `M ${cx - R * 1.08},${cy - R * 0.5} Q ${cx - R * 1.12},${cy - R * 1.36} ${cx - s * 3},${cy - R * 1.38} Q ${cx + R * 1.12},${cy - R * 1.36} ${cx + R * 1.08},${cy - R * 0.5} Q ${cx + R * 0.55},${cy - R * 0.92} ${cx - s * 3},${cy - R * 0.94} Q ${cx - R * 0.55},${cy - R * 0.92} ${cx - R * 1.08},${cy - R * 0.5} Z`;
      return (
        <Cel d={ringD} fill="#5A4434" light={light} off={9} rimW={2.6}>
          {Array.from({ length: 9 }, (_, i) => {
            const p = -2 + i * 0.5 + th; if (Math.cos(p) < 0.1) return null;
            const x0 = cx + R * 1.02 * Math.sin(p);
            return <path key={i} d={`M ${x0 - 6},${cy - R * 1.3 + Math.abs(Math.sin(p)) * R * 0.4} q 10,${R * 0.25} 12,${R * 0.42}`} stroke="#8A705C" strokeWidth={2} fill="none" />;
          })}
        </Cel>
      );
    }
    if (L.hair === 'khan') {
      const tip = P(0, 0.98);
      return !back && tip.v > 0.15 ? <path d={`M ${tip.x - 12 * tip.v},${cy - R * 0.52} L ${tip.x},${cy - R * 0.22} L ${tip.x + 12 * tip.v},${cy - R * 0.52} Z`} fill="#2A2422" stroke={ink} strokeWidth={DET * 1.4} strokeLinejoin="round" /> : null;
    }
    if (L.hair === 'band') {
      const pts: V2[] = [];
      for (let i = 0; i <= 24; i++) { const p = -Math.PI / 2 + (i / 24) * Math.PI; pts.push([cx + R * 1.06 * Math.sin(p), cy - R * 0.56 - R * 0.05 * Math.cos(p)]); }
      const d = smoothPath(pts, false);
      const tail = P(Math.PI, 1.0);
      const tails = `M ${tail.x},${cy - R * 0.55} q ${-s * 14 - 6},18 ${-s * 26 - 10},30 M ${tail.x},${cy - R * 0.55} q ${-s * 8 + 4},22 ${-s * 12 + 2},38`;
      return (
        <g>
          {tail.v > -0.3 && <path d={tails} stroke={ink} strokeWidth={9} fill="none" strokeLinecap="round" />}
          {tail.v > -0.3 && <path d={tails} stroke={C.son} strokeWidth={5} fill="none" strokeLinecap="round" />}
          <path d={d} stroke={ink} strokeWidth={12} fill="none" strokeLinecap="round" />
          <path d={d} stroke={C.son} strokeWidth={8} fill="none" strokeLinecap="round" />
          <path d={d} stroke={lift(C.son, 0.4)} strokeWidth={2} fill="none" transform="translate(0,-2)" opacity={0.7} />
        </g>
      );
    }
    if (L.hair === 'quan') {
      const wing = (side: number) => { const pr = project(side * (R + 20), -R * 0.3, th); const wx = cx + pr.x; return <ellipse key={side} cx={wx} cy={cy - R * 0.78} rx={6 + 20 * Math.abs(c)} ry={7.5} fill="#1E1A1A" stroke={ink} strokeWidth={DET} transform={`rotate(${side * 10 * Math.abs(c)} ${wx} ${cy - R * 0.78})`} />; };
      return <g>{wing(-1)}{wing(1)}<Cel d={`M ${cx - R},${cy - R * 0.45} Q ${cx - R * 1.02},${cy - R * 1.5} ${cx},${cy - R * 1.55} Q ${cx + R * 1.02},${cy - R * 1.5} ${cx + R},${cy - R * 0.45} Q ${cx},${cy - R * 0.62} ${cx - R},${cy - R * 0.45} Z`} fill="#26211F" light={light} off={8} rimW={2.5} /></g>;
    }
    if (L.hair === 'crown') return <Cel d={`M ${cx - R + 4},${cy - R * 0.6} L ${cx - R + 2},${cy - R - 26} L ${cx - R * 0.4},${cy - R - 10} L ${cx},${cy - R - 34} L ${cx + R * 0.4},${cy - R - 10} L ${cx + R - 2},${cy - R - 26} L ${cx + R - 4},${cy - R * 0.6} Z`} fill={C.hoe} light={light} off={7} rimW={2.5} />;
    if (L.hair === 'non') return <Cel d={`M ${cx - R - 24},${cy - R * 0.42} L ${cx - s * 4},${cy - R - 36} L ${cx + R + 24},${cy - R * 0.42} Q ${cx},${cy - R * 0.28} ${cx - R - 24},${cy - R * 0.42} Z`} fill={C.rom} light={light} off={10} rimW={2.5} />;
    return null;
  })();

  const kidTuft = L.hair === 'kid' && (() => { const t = P(0.1, 0.5); return <Cel d={`M ${t.x - 13},${cy - R * 0.92} Q ${t.x - 4},${cy - R * 1.46} ${t.x + 14},${cy - R * 1.16} Q ${t.x + 4},${cy - R * 1.1} ${t.x + 12},${cy - R * 0.9} Q ${t.x},${cy - R * 0.98} ${t.x - 13},${cy - R * 0.92} Z`} fill="#2C2321" light={light} off={4} rimW={1.6} sw={SW * 0.8} />; })();

  return (
    <g>
      {bunPr.d < 0 && bun}
      {ears.map((e) => (e && !e.over ? <React.Fragment key={e.key}>{e.el}</React.Fragment> : null))}
      <Cel d={headD} fill={skin} light={light} off={R * 0.24} rimW={3.4} sw={0} down={0.45} />
      {cheek(-0.78, 1)}{cheek(0.78, 2)}
      {wrinkles}
      {ears.map((e) => (e && e.over ? <React.Fragment key={e.key}>{e.el}</React.Fragment> : null))}
      {hair}
      {hasCapHair && <defs><mask id={`hm${uid}`} maskUnits="userSpaceOnUse" x={cx - R * 3} y={cy - R * 3} width={R * 6} height={R * 6}><rect x={cx - R * 3} y={cy - R * 3} width={R * 6} height={R * 6} fill="#fff" /><g clipPath={`url(#hv${uid})`}><path d={hairArea} fill="#000" transform={`translate(0,${-0.04 * R})`} /></g></mask></defs>}
      <path d={headD} fill="none" stroke={ink} strokeWidth={SW} strokeLinejoin="round" mask={hasCapHair ? `url(#hm${uid})` : undefined} />
      {kidTuft}
      <defs><clipPath id={`hc${uid}`}><path d={headD} /></clipPath></defs>
      <g clipPath={`url(#hc${uid})`}>{eye(-0.46, 1)}{eye(0.46, 2)}{brow(-1, 1)}{brow(1, 2)}</g>
      {nose}
      {beard}
      {mouth}
      {bunPr.d >= 0 && bun}
      {hat}
      {tears && !back && [-0.46, 0.46].map((lon) => { const { x, v } = P(lon, 0.9); if (v < 0.2) return null; return [0, 1].map((i) => (
        <path key={`t${lon}${i}`} d={`M ${x},${cy + 6 + tearY(i)} q -3.5,6 0,9 q 3.5,-3 0,-9 Z`} fill="#BFD6E6" stroke={mixHex(ink, '#4A6A86', 0.4)} strokeWidth={1.1} opacity={1 - tearY(i) / 44} />
      )); })}
      {sweat && [0, 1].map((i) => <path key={`s${i}`} d={`M ${cx + R * 0.75 * (i ? 1 : -1)},${cy - 26 + ((frame * 0.8 + i * 15) % 30)} q -4,7 0,10 q 4,-3 0,-10 Z`} fill="#E8EEF2" stroke={mixHex(ink, '#4A6A86', 0.4)} strokeWidth={1.1} />)}
    </g>
  );
};

// =====================================================================================================
//                                             TOÀN THÂN
// =====================================================================================================

export type PersonProps = {
  x: number; y: number; role: Role; size?: number; pose?: Pose; face?: Face; arms?: Arms | ArmsPose; holding?: Holding;
  facing?: 'front' | 'left' | 'right'; look?: [number, number]; halo?: boolean | number; tilt?: number; opacity?: number;
  /** khung bắt đầu bước đi (walk) */ walkPhase?: number; jars?: [number, number]; sweat?: boolean; tears?: boolean;
  /** 0..1 ánh đèn một bên: viền sáng ấm rõ hơn */ lit?: number; litSide?: 'left' | 'right';
  /** nón lá */ hat?: boolean;
  /** góc nhìn */ view?: View; /** góc quay (độ) ghi đè */ yaw?: number;
  /** độ mở miệng khi nói 0..1 */ talk?: number; /** chớp mắt 0..1; bỏ trống = tự chớp */ blink?: number;
  /** phía nguồn sáng (ghi đè ánh sáng cảnh) */ light?: 'left' | 'right'; /** màu viền sáng */ rim?: string;
};

/** Bàn tay: lòng bàn tay thuôn theo cẳng tay, ngón cái, khe ngón. `ang` = hướng cẳng tay (radian). */
const Hand: React.FC<{ x: number; y: number; ang: number; side: number; skin: string; light: Lighting; fist?: boolean }> = ({ x, y, ang, side, skin, light, fist }) => {
  const palm = fist ? 'M -10,-6 Q -13,8 -8,15 Q 0,19 8,15 Q 13,8 10,-6 Z' : 'M -9.5,-7 Q -12,10 -6.5,20 Q -1,25 5.5,21 Q 12,12 9.5,-7 Z';
  const thumb = `M ${side * 7},-3 Q ${side * 18},1 ${side * 15},11 Q ${side * 11},11 ${side * 7},6 Z`;
  return (
    <g transform={`translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${((ang * 180) / Math.PI - 90).toFixed(1)})`}>
      <Cel d={thumb} fill={skin} light={light} off={2.5} rimW={1.4} sw={SW * 0.7} />
      <Cel d={palm} fill={skin} light={light} off={4} rimW={1.6} sw={SW * 0.8} />
      {fist ? <path d="M -6,9 l 0,4 M -1,10 l 0,5 M 4,10 l 0,4" stroke={mixHex(skin, ink, 0.5)} strokeWidth={1.2} strokeLinecap="round" />
        : <path d="M -3.5,12 L -3.5,20 M 1.5,13 L 1.5,21" stroke={mixHex(skin, ink, 0.5)} strokeWidth={1.2} strokeLinecap="round" />}
    </g>
  );
};

/** Bàn chân trần: chính diện (gót tròn) hoặc nghiêng (mũi chân theo hướng `dir`). */
const Foot: React.FC<{ x: number; y?: number; dir: number; skin: string; light: Lighting }> = ({ x, y = -6, dir, skin, light }) => {
  if (Math.abs(dir) < 0.45) return (
    <g transform={`translate(${x.toFixed(1)},${y.toFixed(1)})`}>
      <Cel d="M -15,5 Q -18,-9 -8,-12 L 8,-12 Q 18,-9 15,5 Q 0,10 -15,5 Z" fill={skin} light={light} off={4} rimW={1.5} sw={SW * 0.8} />
      <path d="M -7,5 L -7,1 M 0,6 L 0,2 M 7,5 L 7,1" stroke={mixHex(skin, ink, 0.5)} strokeWidth={1.2} />
    </g>
  );
  const d = dir > 0 ? 1 : -1;
  return (
    <g transform={`translate(${x.toFixed(1)},${y.toFixed(1)}) scale(${d},1)`}>
      <Cel d="M -14,6 Q -18,-9 -5,-12 Q 8,-11 20,-2 Q 28,4 22,8 Q 0,11 -14,6 Z" fill={skin} light={{ ...light, key: (light.key * d) as -1 | 1 }} off={4} rimW={1.5} sw={SW * 0.8} />
      <path d="M 13,6 L 15,2 M 18,6 L 20,2.5" stroke={mixHex(skin, ink, 0.5)} strokeWidth={1.2} />
    </g>
  );
};

export const Person: React.FC<PersonProps> = ({ x, y, role, size = 1, pose = 'stand', face = 'calm', arms, holding = 'none', facing = 'front', look, halo = false, tilt = 0,
  opacity = 1, walkPhase = 0, jars = [1, 1], sweat = false, tears, lit = 0, litSide = 'left', hat = false, view, yaw, talk = 0, blink, light, rim }) => {
  const frame = useCurrentFrame();
  const L = LOOK[role];
  const k = size * (L.scale ?? 1);
  const vw: View = view ?? (facing === 'front' ? 'front' : 'threeQuarter');
  const th = yawOf(vw, facing, yaw);
  const s = Math.sin(th); const c = Math.cos(th); const sg = th >= 0 ? 1 : -1;
  const as = Math.abs(s);
  const lightForce: Partial<Lighting> = {};
  if (light) lightForce.key = light === 'left' ? -1 : 1;
  else if (lit > 0) lightForce.key = litSide === 'left' ? -1 : 1;
  if (lit > 0) lightForce.rimK = 0.35 + 0.65 * lit;
  if (rim) lightForce.rim = rim;
  const Lg = useLighting(x, lightForce);
  const skin = L.skin ?? C.da;

  const breathe = Math.sin(frame / 38 + x * 0.01) * 1.6;
  const drop = pose === 'sit' ? 120 : pose === 'kneel' ? 92 : pose === 'bow' ? 112 : 0;
  const hipY = -172 + drop; const shY = -302 + drop + breathe * 0.4; const headY = -364 + drop + breathe * 0.6;
  // gấu áo: quỳ/ngồi thì vạt áo phủ xuống tận đùi → không còn khe hở giữa gấu áo và hông
  const robeEnd = L.bare ? hipY + 10 : L.long ? (pose === 'kneel' ? -10 : -14) : pose === 'kneel' ? hipY + 46 : pose === 'sit' || pose === 'bow' ? hipY + 30 : -138;
  const walkT = pose === 'walk' ? Math.sin(((frame - walkPhase) / 30) * Math.PI * 2 * 0.9) : 0;
  const bob = pose === 'walk' ? Math.abs(walkT) * -6 : 0;
  const robe = L.robe;
  const bl = blink ?? blinkAt(frame, Math.round(x * 0.37) + role.length);

  // ---------------- thân: khối elip quay theo yaw ----------------
  const hemW = L.bare ? 42 : L.long ? 80 : pose === 'kneel' ? 76 : 66;
  const rows: { y: number; a: number; b: number; f: number }[] = [
    { y: shY + 10, a: L.bare ? 52 : 50, b: 27, f: 2 },
    { y: shY + 46, a: L.bare ? 47 : 46, b: 27, f: 5 },
    { y: hipY - 8, a: L.bare ? 36 : 41, b: 25, f: 2 },
    { y: robeEnd, a: hemW, b: hemW * 0.58, f: 3 },
  ];
  const half = (a: number, b: number) => Math.sqrt(a * a * c * c + b * b * s * s);
  const rowAt = (yy: number) => {
    let i = 0; while (i < rows.length - 2 && yy > rows[i + 1].y) i++;
    const r0 = rows[i]; const r1 = rows[i + 1]; const t = clamp((yy - r0.y) / Math.max(1, r1.y - r0.y));
    return { a: lerp(r0.a, r1.a, t), b: lerp(r0.b, r1.b, t) };
  };
  /** điểm trên mặt thân (trước hoặc sau) → toạ độ màn hình + độ gần */
  const surf = (bx: number, yy: number, backSide = false) => {
    const { a, b } = rowAt(yy); const zz = (backSide ? -1 : 1) * b * Math.sqrt(Math.max(0, 1 - (bx / a) * (bx / a)));
    const pr = project(bx, zz, th); return { x: pr.x, y: yy, d: pr.d, vis: pr.d > 0.5 };
  };
  const neckX = s * 3;
  const torsoPts: V2[] = (() => {
    const w = rows.map((r) => half(r.a, r.b)); const o = rows.map((r) => sg * as * r.f);
    return [
      [neckX - 14, shY - 6], [-w[0] * 0.62 + o[0], shY + 1], [-w[0] * 0.94 + o[0], shY + 11], [-w[0] + o[0], shY + 24], [-w[1] + o[1] * 0.2, rows[1].y], [-w[2] + o[2] * 0.2, rows[2].y],
      [-w[3] + o[3], robeEnd - 2], [o[3] * 0.5, robeEnd + 4], [w[3] + o[3], robeEnd - 2],
      [w[2] + o[2] * 0.2, rows[2].y], [w[1] + o[1] * 0.2, rows[1].y], [w[0] + o[0], shY + 24], [w[0] * 0.94 + o[0], shY + 11], [w[0] * 0.62 + o[0], shY + 1], [neckX + 14, shY - 6],
    ];
  })();
  const torsoD = smoothPath(torsoPts, true, 1 / 7);
  /** đường trên bề mặt thân (bỏ phần khuất) */
  const surfLine = (pts: [number, number][], backSide = false) => {
    const segs: string[] = []; let cur: V2[] = [];
    pts.forEach(([bx, yy]) => { const p = surf(bx, yy, backSide); if (p.vis) cur.push([p.x, p.y]); else { if (cur.length > 1) segs.push(smoothPath(cur, false)); cur = []; } });
    if (cur.length > 1) segs.push(smoothPath(cur, false));
    return segs.join(' ');
  };
  const sample = (n: number, f: (t: number) => [number, number]) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
  const robeC = L.bare ? skin : robe;
  const trim = L.trim ?? mixHex(robe, ink, 0.3);
  const torso = (
    <g>
      <Cel d={torsoD} fill={robeC} light={Lg} off={16} rimW={3.6}>
        {L.yem && !L.bare && <path d={polyPath([...sample(6, (t) => [lerp(-22, 22, t), shY + 4] as [number, number]), ...sample(6, (t) => [lerp(26, -26, t), hipY - 8] as [number, number])].map(([bx, yy]) => { const p = surf(bx, yy); return [p.x, p.y] as V2; }))} fill={L.yem} stroke={ink} strokeWidth={DET} />}
        {L.pattern && Array.from({ length: 12 }, (_, i) => {
          const bx = -36 + (i % 4) * 24 + (Math.floor(i / 4) % 2) * 12; const yy = shY + 52 + Math.floor(i / 4) * 58; const p = surf(bx, yy);
          if (!p.vis || yy > robeEnd - 20) return null; const fs = Math.max(0.25, Math.abs(surf(bx + 1, yy).x - surf(bx - 1, yy).x) / 2);
          return <g key={i} transform={`translate(${p.x},${p.y}) scale(${fs},1)`}><circle r={9} fill="none" stroke={L.robe2 ?? C.hoe} strokeWidth={2.4} />{[0, 1, 2, 3].map((q) => <circle key={q} cx={Math.cos(q * Math.PI / 2) * 4} cy={Math.sin(q * Math.PI / 2) * 4} r={2} fill={L.robe2 ?? C.hoe} />)}</g>;
        })}
        {!L.bare && <path d={[surfLine(sample(5, (t) => [lerp(-34, -28, t), lerp(shY + 50, hipY - 14, t)])), surfLine(sample(5, (t) => [lerp(30, 26, t), lerp(shY + 56, hipY - 16, t)])),
          surfLine(sample(5, (t) => [lerp(-24, -40, t), lerp(hipY + 8, robeEnd - 4, t)])), surfLine(sample(5, (t) => [lerp(18, 30, t), lerp(hipY + 10, robeEnd - 6, t)]))].join(' ')}
          stroke={mixHex(robeC, ink, 0.55)} strokeWidth={DET} fill="none" strokeLinecap="round" />}
        {L.poor && !L.bare && ([[-28, shY + 62, 8, mixHex(robe, C.rom, 0.4)], [24, hipY + 22, -6, mixHex(robe, C.cham, 0.3)]] as [number, number, number, string][]).map(([bx, yy, r, col], i) => {
          const p = surf(bx, yy); if (!p.vis || yy > robeEnd - 10) return null; const fs = Math.max(0.3, Math.abs(surf(bx + 1, yy).x - surf(bx - 1, yy).x) / 2);
          return <g key={i} transform={`translate(${p.x},${p.y}) scale(${fs},1) rotate(${r})`}>
            <rect x={-13} y={-11} width={26} height={22} fill={col} stroke={ink} strokeWidth={DET} />
            <rect x={-9.5} y={-7.5} width={19} height={15} fill="none" stroke={C.diep} strokeWidth={1.1} strokeDasharray="3 2.5" opacity={0.7} />
          </g>;
        })}
        {!L.bare && <path d={surfLine(sample(14, (t) => [lerp(-hemW, hemW, t), robeEnd - 8]))} stroke={trim} strokeWidth={6} fill="none" />}
        {L.robe2 && <path d={surfLine(sample(14, (t) => [lerp(-hemW, hemW, t), robeEnd - 14]))} stroke={L.robe2} strokeWidth={16} fill="none" />}
        {!L.bare && <path d={surfLine(sample(6, (t) => [0, lerp(shY + 4, robeEnd, t)]), true)} stroke={mixHex(robeC, ink, 0.5)} strokeWidth={DET} fill="none" />}
        {L.bare && <path d={[surfLine(sample(4, (t) => [lerp(-30, -4, t), shY + 40 + Math.sin(t * Math.PI) * 6])), surfLine(sample(4, (t) => [lerp(4, 30, t), shY + 40 + Math.sin(t * Math.PI) * 6])), surfLine(sample(4, (t) => [0, lerp(shY + 52, hipY - 20, t)]))].join(' ')} stroke={mixHex(skin, ink, 0.4)} strokeWidth={DET} fill="none" />}
      </Cel>
      {!L.bare && (() => {
        // cổ áo giao lĩnh: vạt chéo + viền
        const lap = surfLine(sample(10, (t) => [lerp(-13, 38, t), lerp(shY - 4, hipY - 6, t)]));
        const inner = surfLine(sample(6, (t) => [lerp(13, -6, t), lerp(shY - 4, shY + 34, t)]));
        return <g>
          {inner && <path d={inner} stroke={ink} strokeWidth={DET * 1.3} fill="none" />}
          {lap && <path d={lap} stroke={ink} strokeWidth={11} fill="none" strokeLinecap="round" />}
          {lap && <path d={lap} stroke={trim} strokeWidth={7.5} fill="none" strokeLinecap="round" />}
        </g>;
      })()}
      {L.bare && (() => { const strap = surfLine(sample(10, (t) => [lerp(-44, 34, t), lerp(shY + 6, hipY - 4, t)])); return strap ? <g><path d={strap} stroke={ink} strokeWidth={21} fill="none" strokeLinecap="round" /><path d={strap} stroke={L.robe} strokeWidth={17} fill="none" strokeLinecap="round" /></g> : null; })()}
      {L.belt && (() => {
        const band = surfLine(sample(16, (t) => [lerp(-42, 42, t), hipY - 6]));
        const knot = surf(-16, hipY - 4);
        return <g>
          {band && <path d={band} stroke={ink} strokeWidth={14} fill="none" />}
          {band && <path d={band} stroke={L.belt} strokeWidth={10} fill="none" />}
          {knot.vis && <g>
            <path d={`M ${knot.x},${knot.y} q -5,30 -12,50 l 10,0 q 4,-22 8,-48 Z M ${knot.x},${knot.y} q 9,26 5,44 l 9,-2 q 0,-20 -8,-42 Z`} fill={L.belt} stroke={ink} strokeWidth={DET * 1.2} strokeLinejoin="round" />
            <ellipse cx={knot.x} cy={knot.y} rx={7.5} ry={6.5} fill={L.belt} stroke={ink} strokeWidth={DET * 1.3} />
          </g>}
        </g>;
      })()}
    </g>
  );

  // ---------------- cổ ----------------
  const headCX = s * 4 + (look?.[0] ?? 0) * 1.5;
  const neckD = smoothPath([[neckX - 14, headY + 24], [neckX - 16, shY + 8], [neckX + 16, shY + 8], [neckX + 14, headY + 24]], true, 1 / 10);
  const headOut = smoothPath(headOutline(th, L.gaunt).map(([hx, hy]) => [headCX + hx * R, headY + hy * R] as V2));
  const neck = (
    <g>
      <Cel d={neckD} fill={skin} light={Lg} off={6} rimW={2} sw={SW * 0.9} down={-0.9} />
      <Occlude on={neckD} by={headOut} dy={10} dx={-Lg.key * 2} k={0.55} />
    </g>
  );

  // ---------------- tay (3D giả) ----------------
  const ap: ArmsPose = pose === 'bow' && (arms === undefined || arms === 'pray') ? { g: { u: [26, 40], f: [10, 60] }, o: { u: [26, 40], f: [10, 60] } }
    : armsOf(arms ?? (holding === 'pole' || holding === 'baskets' || holding === 'firewood' ? 'carry' : holding === 'bowl' || holding === 'cup' || holding === 'goldbag' ? 'offer' : holding === 'axe' ? 'fist' : 'down'));
  const gSide = th > 0.05 ? -1 : 1; // tay cử chỉ: tay gần máy khi quay nghiêng; chính diện: bên phải màn hình
  const walkSwing = pose === 'walk' && arms === undefined && holding === 'none';
  const fistAll = arms === 'fist' || holding === 'axe' || holding === 'spear' || holding === 'cane';
  const arm = (side: number, p: ArmPose) => {
    const sw = walkSwing ? -walkT * 22 * side * sg : 0;
    const u = dir3(side, [p.u[0], p.u[1] + sw]); const f = dir3(side, [p.f[0], p.f[1] + sw * 0.6]);
    const S3: [number, number, number] = [side * 41, shY + 21, -3];
    const E3: [number, number, number] = [S3[0] + u[0] * 78, S3[1] + u[1] * 78, S3[2] + u[2] * 78];
    const H3: [number, number, number] = [E3[0] + f[0] * 70, E3[1] + f[1] * 70, E3[2] + f[2] * 70];
    const P2 = (q: [number, number, number]) => { const pr = project(q[0], q[2], th); return { x: pr.x, y: q[1], d: pr.d }; };
    const S = P2(S3); const E = P2(E3); const H = P2(H3);
    const sleeve = L.bare ? skin : robe;
    const w = L.bare ? (t: number) => 25 - t * 7 : (t: number) => (t < 0.5 ? 28 + t * 2 : 29 + (t - 0.5) * 22);
    const W: V2 = [E.x + (H.x - E.x) * 0.84, E.y + (H.y - E.y) * 0.84];
    const ang = Math.atan2(H.y - E.y, H.x - E.x);
    const sleeveD = tube([S.x, S.y], [E.x, E.y], W, w);
    const foreD = tube([E.x, E.y], [(E.x + W[0]) / 2, (E.y + W[1]) / 2], W, (t) => w(0.5 + t * 0.5));
    const a2 = ang + Math.PI / 2;
    const cuff = !L.bare && <path d={`M ${W[0] - Math.cos(a2) * 17},${W[1] - Math.sin(a2) * 17} L ${W[0] + Math.cos(a2) * 17},${W[1] + Math.sin(a2) * 17}`} stroke={trim} strokeWidth={6} strokeLinecap="round" />;
    const hand = <Hand x={H.x} y={H.y} ang={ang} side={side * (c >= 0 ? 1 : -1)} skin={skin} light={Lg} fist={fistAll} />;
    const full = (
      <g>
        {hand}
        <Cel d={sleeveD} fill={sleeve} light={Lg} off={9} rimW={2.6}>
          {!L.bare && <path d={`M ${(S.x + E.x) / 2},${(S.y + E.y) / 2} Q ${E.x},${E.y} ${(E.x + W[0]) / 2},${(E.y + W[1]) / 2}`} stroke={mixHex(sleeve, ink, 0.5)} strokeWidth={DET} fill="none" opacity={0.8} />}
        </Cel>
        {cuff}
      </g>
    );
    const fore = <g>{hand}<Cel d={foreD} fill={sleeve} light={Lg} off={8} rimW={2.4} />{cuff}</g>;
    return { full, fore, depth: (S.d + E.d + H.d) / 3, handD: H.d, hand: [H.x, H.y] as V2, side };
  };
  const ga = arm(gSide, ap.g); const oa = arm(-gSide, ap.o);
  const byDepth = [ga, oa].sort((a, b) => a.depth - b.depth);
  const behind = byDepth.filter((a) => a.depth < -4);
  const front = byDepth.filter((a) => a.depth >= -4);
  const rh = gSide > 0 ? ga.hand : oa.hand; const lh = gSide > 0 ? oa.hand : ga.hand;

  // ---------------- chân ----------------
  const legs = () => {
    const pants = L.pants;
    if (pose === 'sit' || pose === 'bow') {
      const ws = 0.62 + 0.38 * Math.abs(c); const fw = s * 30;
      const X = (v: number) => (v * ws + fw).toFixed(1);
      const lap = `M ${X(-100)},-4 Q ${X(-112)},-56 ${X(-50)},-66 Q ${X(0)},-74 ${X(50)},-66 Q ${X(112)},-56 ${X(100)},-4 Q ${X(60)},10 ${X(0)},4 Q ${X(-60)},10 ${X(-100)},-4 Z`;
      return (
        <g>
          <Cel d={lap} fill={pants} light={Lg} off={12} rimW={2.6}>
            <path d={`M ${X(-96)},-8 Q ${X(-40)},-34 ${X(6)},-36 M ${X(96)},-8 Q ${X(40)},-30 ${X(-6)},-46`} stroke={mixHex(pants, ink, 0.5)} strokeWidth={DET} fill="none" />
          </Cel>
          <Foot x={-58 * ws + fw} dir={as > 0.6 ? sg : 1} skin={skin} y={-8} light={Lg} />
          <Foot x={58 * ws + fw} dir={as > 0.6 ? sg : -1} skin={skin} y={-8} light={Lg} />
        </g>
      );
    }
    if (pose === 'kneel') {
      // quỳ ngồi trên gót: đùi ra trước, gối chạm đất; cẳng chân gập ra sau dưới mông; bàn chân dựng
      const P2 = (bx: number, yy: number, bz: number) => { const pr = project(bx, bz, th); return { x: pr.x, y: yy, d: pr.d }; };
      const legEls = [-1, 1].map((side) => {
        const hip = P2(side * 18, hipY - 6, 0); const knee = P2(side * 22, -22, 54); const ankle = P2(side * 18, -16, -34);
        const thighD = tube([hip.x, hip.y], [(hip.x + knee.x) / 2, (hip.y + knee.y) / 2 - 4], [knee.x, knee.y], (t) => 40 - t * 8);
        const shinD = tube([knee.x, knee.y], [(knee.x + ankle.x) / 2, -8], [ankle.x, ankle.y], (t) => 32 - t * 10);
        const toe = P2(side * 18, -10, -50);
        return { d: (hip.d + knee.d) / 2, side, el: (
          <g>
            <Cel d={shinD} fill={shade(pants, 0.15)} light={Lg} off={7} rimW={2} />
            <Foot x={toe.x} y={-8} dir={as > 0.4 ? -sg : 0} skin={skin} light={Lg} />
            <Cel d={thighD} fill={pants} light={Lg} off={9} rimW={2.4} />
          </g>
        ) };
      }).sort((a, b) => a.d - b.d);
      return <g>{legEls.map((l) => <React.Fragment key={l.side}>{l.el}</React.Fragment>)}</g>;
    }
    const swg = walkT * 0.3;
    const legEls = [-1, 1].map((side) => {
      const ph = side * swg; const thighL = (-14 - hipY) * 0.52; const shinL = (-14 - hipY) * 0.5;
      const bend = pose === 'walk' ? Math.max(0, -ph) * 0.9 + 0.05 : 0.02;
      const K3 = [side * 20, hipY + Math.cos(ph) * thighL, Math.sin(ph) * thighL];
      const A3 = [side * 19, K3[1] + Math.cos(ph - bend) * shinL, K3[2] + Math.sin(ph - bend) * shinL];
      const hp = project(side * 21, 0, th); const kp = project(K3[0], K3[2], th); const apr = project(A3[0], A3[2], th);
      const ay = Math.min(-14, A3[1]);
      const d = tube([hp.x, hipY], [kp.x + s * 3, K3[1]], [apr.x, ay], (t) => (L.long ? 38 : 36) - t * 12);
      return { depth: hp.d, side, el: (
        <g>
          <Cel d={d} fill={pants} light={Lg} off={8} rimW={2.4}>
            <path d={`M ${(hp.x + kp.x) / 2},${(hipY + K3[1]) / 2} Q ${kp.x},${K3[1]} ${(kp.x + apr.x) / 2},${(K3[1] + ay) / 2}`} stroke={mixHex(pants, ink, 0.5)} strokeWidth={DET} fill="none" opacity={0.7} />
          </Cel>
          {!L.long && <path d={`M ${apr.x - 15},${ay - 26} Q ${apr.x},${ay - 20} ${apr.x + 15},${ay - 26}`} stroke={mixHex(pants, ink, 0.6)} strokeWidth={DET} fill="none" />}
          <Foot x={apr.x} y={Math.min(-6, ay + 8)} dir={as > 0.45 ? sg : 0} skin={skin} light={Lg} />
        </g>
      ) };
    }).sort((a, b) => a.depth - b.depth);
    return <g>{legEls.map((l) => <React.Fragment key={l.side}>{l.el}</React.Fragment>)}</g>;
  };

  // ---------------- tổng hợp ----------------
  const held = holdingEl(holding, lh, rh, shY, sg * (as > 0.3 ? 1 : 0), jars, frame);
  const haloK = typeof halo === 'number' ? halo : halo ? 1 : 0;
  const stoop = (L.stoop ?? 0) * (as > 0.2 ? sg : 0);
  const bowRot = pose === 'bow' ? 64 * sg * as : 0;
  const bowSquash = pose === 'bow' ? 1 - 0.48 * Math.abs(c) : 1;
  const upperT = `rotate(${(stoop + bowRot).toFixed(2)} 0 ${hipY}) translate(0,${hipY}) scale(1,${bowSquash.toFixed(3)}) translate(0,${-hipY})`;
  const headEl = (
    <g>
      <Head cx={headCX} cy={headY} th={th} role={role} L={L} face={face} look={look} talk={talk} blink={bl} tears={tears ?? face === 'cry'} sweat={sweat} light={Lg} frame={frame} />
      {hat && <NonLaHat y={headY} cx={headCX} th={th} light={Lg} />}
    </g>
  );
  return (
    <g transform={`translate(${x},${y + bob * k}) scale(${k})`} opacity={opacity}>
      {haloK > 0 && <Halo y={(headY + hipY) / 2 + 20} r={260} k={haloK} frame={frame} />}
      <ellipse cx={s * 10} cy={2} rx={pose === 'sit' || pose === 'bow' ? 118 : pose === 'kneel' ? 84 : 66} ry={11} fill="#120E10" opacity={0.3} />
      <g transform={`rotate(${tilt} 0 ${hipY})`}>
        {held.back}
        {/* quay lưng: đồ cầm trước ngực bị thân che */}
        {Math.abs(th) > Math.PI / 2 && <g transform={upperT}>{held.front}</g>}
        <g transform={upperT}>{behind.map((a) => <React.Fragment key={a.side}>{a.full}</React.Fragment>)}</g>
        {legs()}
        <g transform={upperT}>
          {torso}
          {neck}
          {headEl}
          {behind.filter((a) => a.handD > 12).map((a) => <React.Fragment key={`f${a.side}`}>{a.fore}</React.Fragment>)}
          {front.map((a) => <React.Fragment key={a.side}>{a.full}</React.Fragment>)}
          {Math.abs(th) <= Math.PI / 2 && held.front}
        </g>
      </g>
    </g>
  );
};

/** Nón lá đội đầu: chóp nhọn, vòng nan, quai; cel theo đèn. */
const NonLaHat: React.FC<{ y: number; cx: number; th: number; light: Lighting }> = ({ y, cx, th, light }) => {
  const top = y - 112; const rim = y - 26; const s = Math.sin(th);
  const d = `M ${cx - 86},${rim} L ${cx + s * 8},${top} L ${cx + 86},${rim} Q ${cx},${rim + 18} ${cx - 86},${rim} Z`;
  return (
    <g>
      <path d={`M ${cx - 14 + s * 6},${y + 34} Q ${cx + s * 6},${y + 50} ${cx + 14 + s * 6},${y + 34}`} stroke={C.son} strokeWidth={2.2} fill="none" />
      <Cel d={d} fill={C.rom} light={light} off={18} rimW={3}>
        {[0.35, 0.58, 0.8].map((t) => <path key={t} d={`M ${cx - 86 * t},${top + (rim - top) * t} Q ${cx},${top + (rim - top) * t + 10 * t} ${cx + 86 * t},${top + (rim - top) * t}`} stroke={mixHex(C.rom, ink, 0.4)} strokeWidth={DET} fill="none" />)}
      </Cel>
    </g>
  );
};

/** Đầu riêng cho cận cảnh (insert): phóng to `size`, đủ cel-shading, chớp mắt, nhép miệng. (x, y) = tâm đầu. */
export const PersonHead: React.FC<{ x: number; y: number; role: Role; size?: number; face?: Face; facing?: 'front' | 'left' | 'right'; view?: View; yaw?: number;
  look?: [number, number]; talk?: number; blink?: number; tears?: boolean; lit?: number; light?: 'left' | 'right'; neck?: boolean; /** ngực kéo xuống tới y (đơn vị đầu); mặc định tràn khỏi đáy khung */ bust?: number }> = ({ x, y, role, size = 4, face = 'calm', facing = 'front', view, yaw, look, talk = 0, blink, tears, lit = 0, light, neck = true, bust = 420 }) => {
  const frame = useCurrentFrame();
  const L = LOOK[role];
  const vw: View = view ?? (facing === 'front' ? 'front' : 'threeQuarter');
  const th = yawOf(vw, facing, yaw);
  const force: Partial<Lighting> = {}; if (light) force.key = light === 'left' ? -1 : 1; if (lit > 0) force.rimK = 0.35 + 0.65 * lit;
  const Lg = useLighting(x, force);
  const skin = L.skin ?? C.da;
  const s = Math.sin(th);
  const neckD = smoothPath([[s * 3 - 15, 24], [s * 3 - 17, 58], [s * 3 + 17, 58], [s * 3 + 15, 24]], true, 1 / 10);
  const headOut = smoothPath(headOutline(th, L.gaunt).map(([hx, hy]) => [s * 4 + hx * R, hy * R] as V2));
  return (
    <g transform={`translate(${x},${y}) scale(${size})`}>
      {neck && <g>
        <Cel d={`M ${-124 - (bust - 170) * 0.1 + s * 14},${bust} L ${-124 + s * 14},170 Q ${-104 + s * 10},64 ${s * 3 - 18},52 L ${s * 3 + 18},52 Q ${104 + s * 10},64 ${124 + s * 14},170 L ${124 + (bust - 170) * 0.1 + s * 14},${bust} Z`} fill={L.bare ? skin : L.robe} light={Lg} off={14} rimW={2.4}>
          {!L.bare && <path d={`M ${s * 3 - 17},52 L ${s * 3 + 60 + s * 16},230 L ${s * 3 + 70 + s * 16},420`} stroke={ink} strokeWidth={10} fill="none" />}
          {!L.bare && <path d={`M ${s * 3 - 17},52 L ${s * 3 + 60 + s * 16},230 L ${s * 3 + 70 + s * 16},420`} stroke={L.trim ?? C.diep} strokeWidth={7} fill="none" />}
          {!L.bare && <path d={`M ${s * 3 + 17},52 L ${s * 3 + 2},84`} stroke={ink} strokeWidth={DET} />}
          {!L.bare && <path d={`M ${-60 + s * 10},100 Q ${-50 + s * 10},160 ${-70 + s * 10},300 M ${58 + s * 12},96 Q ${46 + s * 12},170 ${70 + s * 12},320 M ${-100 + s * 10},190 Q ${-92 + s * 10},260 ${-106 + s * 10},400`} stroke={mixHex(L.robe, ink, 0.5)} strokeWidth={DET} fill="none" />}
        </Cel>
        <Cel d={neckD} fill={skin} light={Lg} off={6} rimW={1.8} sw={SW * 0.8} down={-0.9} />
        <Occlude on={neckD} by={headOut} dy={9} k={0.55} />
      </g>}
      <Head cx={s * 4} cy={0} th={th} role={role} L={L} face={face} look={look} talk={talk} blink={blink ?? blinkAt(frame, 7)} tears={tears ?? face === 'cry'} light={Lg} frame={frame} />
    </g>
  );
};

/** Người nằm (mẹ ốm trên chõng): đầu bên trái, đắp chăn. (x, y) = giữa thân trên mặt chõng. `cough` 0..1 ho rung người. */
export const LyingPerson: React.FC<{ x: number; y: number; role?: Role; size?: number; face?: Face; cough?: number; blanket?: string }> = ({ x, y, role = 'me', size = 1, face = 'closed', cough = 0, blanket = C.cham }) => {
  const frame = useCurrentFrame();
  const L = LOOK[role];
  const Lg = useLighting(x);
  const shake = cough * Math.sin(frame * 1.9) * 3;
  const breathe = Math.sin(frame / 40) * 3;
  const blanketD = `M -120,-20 Q -122,${-70 - breathe} -20,${-76 - breathe} Q 90,${-74 - breathe * 0.6} 200,-58 Q 238,-48 232,0 L -120,0 Z`;
  return (
    <g transform={`translate(${x},${y + shake}) scale(${size})`}>
      <ellipse cx={40} cy={4} rx={260} ry={14} fill="#120E10" opacity={0.25} />
      <Cel d="M -232,-6 Q -236,-46 -200,-48 L -130,-46 Q -112,-40 -118,-4 Z" fill={C.diep} light={Lg} off={8} rimW={2} />
      <g transform="translate(-172,-56) rotate(-82)">
        <Head cx={0} cy={0} th={0.35} role={role} L={L} face={face} light={{ ...Lg, key: 1 }} frame={frame} talk={cough > 0.5 ? 0.4 : 0} />
      </g>
      <Cel d={blanketD} fill={blanket} light={Lg} off={16} rimW={3}>
        <rect x={-120} y={-34} width={360} height={34} fill="url(#lk-waves)" opacity={0.35} />
        <path d={`M -60,${-64 - breathe} Q -40,-30 -50,-6 M 60,${-66 - breathe * 0.8} Q 80,-30 70,-4 M 150,-60 Q 170,-30 160,-6`} stroke={mixHex(blanket, ink, 0.5)} strokeWidth={DET} fill="none" />
      </Cel>
      <g transform={`translate(-60,${-64 - breathe})`}><Hand x={0} y={0} ang={0.1} side={1} skin={L.skin ?? C.da} light={Lg} /></g>
    </g>
  );
};

/** Quầng sáng vàng của người được trời che chở: đẹp nhưng xa cách (tia mảnh quay chậm + vầng sáng mờ). */
export const Halo: React.FC<{ x?: number; y: number; r: number; k?: number; frame: number }> = ({ x = 0, y, r, k = 1, frame }) => (
  <g opacity={k} pointerEvents="none">
    <circle cx={x} cy={y} r={r * 1.3} fill="url(#lk-glow-halo)" opacity={0.8} />
    <g transform={`rotate(${frame * 0.15} ${x} ${y})`}>
      {Array.from({ length: 24 }, (_, i) => {
        const a = (i / 24) * Math.PI * 2; const r0 = r * 0.55; const r1 = r * (i % 2 ? 1.05 : 1.25);
        return <path key={i} d={`M ${x + Math.cos(a) * r0},${y + Math.sin(a) * r0} L ${x + Math.cos(a) * r1},${y + Math.sin(a) * r1}`} stroke={C.halo} strokeWidth={i % 2 ? 2 : 3.5} opacity={0.55} strokeLinecap="round" />;
      })}
    </g>
  </g>
);

const Jar: React.FC<{ x: number; y: number; s?: number; color?: string }> = ({ x, y, s = 1, color = C.nauLight }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M -14,-50 L 14,-50 L 18,-40 Q 42,-26 38,6 Q 32,30 0,32 Q -32,30 -38,6 Q -42,-26 -18,-40 Z" fill={color} stroke={ink} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M -34,-6 Q 0,4 34,-6" stroke={ink} strokeWidth={2.5} fill="none" />
    <rect x={-16} y={-60} width={32} height={12} rx={3} fill={C.son} stroke={ink} strokeWidth={3} />
  </g>
);

/** Thủ cấp chằn tinh (đạo cụ rời): sừng cong, bờm rối, mắt lồi đồng tử dọc, nanh; vệt máu khô (không phô máu me).
 *  (x, y) = tâm mặt, `s` tỉ lệ, `rot` nghiêng, `dead` mắt lờ đờ. Dùng cho: xách tay, đặt mâm dâng vua, cận cảnh. */
export const ChanTinhHead: React.FC<{ x: number; y: number; s?: number; rot?: number; dead?: boolean }> = ({ x, y, s = 1, rot = 0, dead = true }) => {
  const skinO = '#4F5E3A'; const skinD = mixHex(skinO, ink, 0.4);
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
      {Array.from({ length: 11 }, (_, i) => { const a = -2.7 + i * 0.27; return <path key={i} d={`M ${Math.cos(a) * 60},${Math.sin(a) * 60} q ${Math.cos(a) * 40 + (i % 2 ? 12 : -12)},${Math.sin(a) * 30} ${Math.cos(a) * 70},${Math.sin(a) * 70 + 50}`} stroke={ink} strokeWidth={12} fill="none" strokeLinecap="round" />; })}
        {/* sừng */}
        {[-1, 1].map((sd) => <g key={sd}><path d={`M ${sd * 34},-58 Q ${sd * 70},-110 ${sd * 40},-150 Q ${sd * 60},-104 ${sd * 18},-66 Z`} fill="#D9CDB0" stroke={ink} strokeWidth={SW} strokeLinejoin="round" />
          {[0, 1, 2].map((k) => <path key={k} d={`M ${sd * (30 + k * 6)},${-76 - k * 20} l ${sd * 14},-4`} stroke={ink} strokeWidth={2} />)}</g>)}
        <path d="M -78,0 Q -86,-62 -40,-74 Q 0,-86 40,-74 Q 86,-62 78,0 Q 70,40 40,56 Q 0,66 -40,56 Q -70,40 -78,0 Z" fill={skinO} stroke={ink} strokeWidth={SW} strokeLinejoin="round" />
        {/* trán nhăn, mày rậm chau */}
        <path d="M -40,-56 q 20,-8 40,0 q 20,-8 40,0 M -34,-46 q 34,-10 68,0" stroke={skinD} strokeWidth={3} fill="none" />
        <path d="M -52,-30 L -10,-16 L -12,-28 Z M 52,-30 L 10,-16 L 12,-28 Z" fill={ink} stroke={ink} strokeWidth={3} strokeLinejoin="round" />
        {/* mắt lồi đỏ ngầu, đồng tử dọc */}
        {[-1, 1].map((sd) => <g key={sd} transform={`translate(${sd * 28},-6)`}>
          <ellipse rx={16} ry={13} fill="#E8D27A" stroke={ink} strokeWidth={3} />
          <path d="M -12,-2 l 6,2 M 10,4 l -6,-1 M -8,8 l 5,-3" stroke={C.son} strokeWidth={1.6} />
          <ellipse rx={3.4} ry={10} fill={ink} />
        </g>)}
        {/* mũi phồng */}
        <path d="M -14,14 Q 0,2 14,14 Q 10,22 0,20 Q -10,22 -14,14 Z" fill={skinD} stroke={ink} strokeWidth={2.6} />
        {/* miệng há, nanh */}
        <path d="M -48,30 Q 0,22 48,30 Q 40,58 0,60 Q -40,58 -48,30 Z" fill="#3A1410" stroke={ink} strokeWidth={3} />
        <path d="M -40,30 L -32,50 L -24,30 M 24,30 L 32,50 L 40,30 M -12,30 L -6,40 L 0,30 L 6,40 L 12,30" fill="#EDE3C8" stroke={ink} strokeWidth={2.2} strokeLinejoin="round" />
        <path d="M -30,58 L -24,44 L -18,58 M 18,58 L 24,44 L 30,58" fill="#EDE3C8" stroke={ink} strokeWidth={2.2} strokeLinejoin="round" />
        {/* sẹo + vệt máu khô ở cổ */}
        <path d="M 46,-40 l 18,30 M 50,-30 l 8,-4 M 56,-20 l 8,-4" stroke={skinD} strokeWidth={3} />
        <path d="M -40,56 Q 0,74 40,56 L 34,64 L 26,80 L 20,64 L 0,70 L -14,86 L -18,66 L -34,64 Z" fill="#5A1A14" stroke={ink} strokeWidth={2.4} strokeLinejoin="round" />
      {dead && [-1, 1].map((sd) => <path key={sd} d={`M ${sd * 28 - 17},${-14} Q ${sd * 28},${-4} ${sd * 28 + 17},${-14} L ${sd * 28 + 17},-20 L ${sd * 28 - 17},-20 Z`} fill={skinD} stroke={ink} strokeWidth={2.4} />)}
    </g>
  );
};

function holdingEl(h: Holding, lh: [number, number], rh: [number, number], shY: number, fx: number, jars: [number, number], frame: number): { back: React.ReactNode; front: React.ReactNode } {
  const none = { back: null, front: null };
  if (h === 'none') return none;
  if (h === 'pole') {
    // đòn gánh trên vai, hai đầu treo vò rượu; nặng thì đòn cong
    const len = 190; const sag = 10 + (jars[0] + jars[1]) * 4; const sy = shY - 6;
    const sway = Math.sin(frame / 9) * 4;
    const end = (s: -1 | 1, n: number) => {
      const ex = s * len; const ey = sy + sag * 0.6;
      return (
        <g key={s}>
          <path d={`M ${ex},${ey} L ${ex - 22 + sway},${ey + 120} M ${ex},${ey} L ${ex + 22 + sway},${ey + 120}`} stroke={ink} strokeWidth={2.5} />
          {Array.from({ length: n }, (_, i) => <Jar key={i} x={ex + sway + (i - (n - 1) / 2) * 52} y={ey + 168} s={0.82} />)}
        </g>
      );
    };
    return {
      back: null,
      front: (
        <g>
          {end(-1, jars[0])}{end(1, jars[1])}
          <path d={`M ${-len - 10},${sy + sag * 0.6} Q 0,${sy - sag} ${len + 10},${sy + sag * 0.6}`} stroke={ink} strokeWidth={14} fill="none" strokeLinecap="round" />
          <path d={`M ${-len - 10},${sy + sag * 0.6} Q 0,${sy - sag} ${len + 10},${sy + sag * 0.6}`} stroke={C.rom} strokeWidth={8} fill="none" strokeLinecap="round" />
        </g>
      ),
    };
  }
  if (h === 'baskets') {
    // gánh hai thúng hàng (rau, quả, gạo)
    const len = 180; const sy = shY - 6; const sway = Math.sin(frame / 9) * 4;
    const goods = (s: -1 | 1) => s < 0
      ? [[-22, -14, C.la], [0, -20, '#9DBE5A'], [22, -14, C.la], [-10, -26, C.son]]
      : [[-22, -14, C.hoe], [0, -22, C.hoeLight], [22, -14, C.hoe], [10, -28, C.son]];
    const end = (s: -1 | 1) => {
      const ex = s * len; const ey = sy + 12;
      return (
        <g key={s}>
          <path d={`M ${ex},${ey} L ${ex - 30 + sway},${ey + 130} M ${ex},${ey} L ${ex + 30 + sway},${ey + 130}`} stroke={ink} strokeWidth={2.5} />
          <g transform={`translate(${ex + sway},${ey + 170})`}>
            {goods(s).map(([gx, gy, c], i) => <circle key={i} cx={gx as number} cy={(gy as number) - 30} r={14} fill={c as string} stroke={ink} strokeWidth={2} />)}
            <path d="M -46,-36 Q -42,6 0,8 Q 42,6 46,-36 Z" fill="#B99560" stroke={ink} strokeWidth={SW} />
            {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M ${-40 + i * 16},-34 l 10,38 M ${-30 + i * 16},-34 l -10,38`} stroke={mixHex('#B99560', ink, 0.4)} strokeWidth={1.4} />)}
            <ellipse cx={0} cy={-36} rx={46} ry={9} fill="none" stroke={ink} strokeWidth={3} />
          </g>
        </g>
      );
    };
    return { back: null, front: (
      <g>
        {end(-1)}{end(1)}
        <path d={`M ${-len - 10},${sy + 12} Q 0,${sy - 14} ${len + 10},${sy + 12}`} stroke={ink} strokeWidth={14} fill="none" strokeLinecap="round" />
        <path d={`M ${-len - 10},${sy + 12} Q 0,${sy - 14} ${len + 10},${sy + 12}`} stroke={C.rom} strokeWidth={8} fill="none" strokeLinecap="round" />
      </g>
    ) };
  }
  if (h === 'cane') {
    const [x, y] = rh;
    return { back: null, front: <g><path d={`M ${x},${y - 14} L ${x + 18},${-2}`} stroke={ink} strokeWidth={11} strokeLinecap="round" /><path d={`M ${x},${y - 14} L ${x + 18},${-2}`} stroke={C.nauLight} strokeWidth={6} strokeLinecap="round" /><path d={`M ${x - 12},${y - 22} Q ${x},${y - 30} ${x + 4},${y - 14}`} stroke={ink} strokeWidth={8} fill="none" strokeLinecap="round" /></g> };
  }
  if (h === 'firewood') {
    // bó củi khổng lồ trên vai (to gấp ba người thường)
    return {
      back: (
        <g transform={`translate(${-20},${shY - 70}) rotate(-8)`}>
          {Array.from({ length: 14 }, (_, i) => {
            const yy = -90 + (i % 7) * 26; const xx = -260 + Math.floor(i / 7) * 14;
            return <g key={i}><rect x={xx} y={yy} width={540} height={24} rx={12} fill={i % 3 ? C.nauLight : C.nau} stroke={ink} strokeWidth={3.5} /><circle cx={xx + 540} cy={yy + 12} r={10} fill={C.rom} stroke={ink} strokeWidth={3} /></g>;
          })}
          <path d="M -130,-100 L -130,96 M 150,-100 L 150,96" stroke={C.son} strokeWidth={10} />
        </g>
      ),
      front: null,
    };
  }
  if (h === 'axe') {
    const [x, y] = rh;
    return { back: null, front: (
      <g transform={`translate(${x},${y}) rotate(-20)`}>
        <rect x={-6} y={-130} width={12} height={150} rx={5} fill={C.nauLight} stroke={ink} strokeWidth={3.5} />
        <path d="M 6,-126 L 50,-140 Q 58,-112 50,-86 L 6,-98 Z" fill="#9BA3A8" stroke={ink} strokeWidth={SW} strokeLinejoin="round" />
      </g>
    ) };
  }
  if (h === 'bowl') {
    const cx = (lh[0] + rh[0]) / 2; const cy = Math.min(lh[1], rh[1]) - 8;
    return { back: null, front: (
      <g transform={`translate(${cx},${cy})`}>
        <path d="M -40,-6 Q 0,-30 40,-6 Z" fill={C.diep} stroke={ink} strokeWidth={3} />
        {[-24, -10, 6, 20].map((dx) => <circle key={dx} cx={dx} cy={-14} r={4} fill={C.white} stroke={ink} strokeWidth={1} />)}
        <path d="M -44,-6 L 44,-6 Q 36,30 0,30 Q -36,30 -44,-6 Z" fill={C.chamLight} stroke={ink} strokeWidth={SW} strokeLinejoin="round" />
        <path d="M -30,6 Q 0,14 30,6" stroke={C.diep} strokeWidth={3} fill="none" />
      </g>
    ) };
  }
  if (h === 'cup') {
    const [x, y] = rh;
    return { back: null, front: <g transform={`translate(${x},${y - 10})`}><path d="M -16,-14 L 16,-14 L 11,10 L -11,10 Z" fill={C.diep} stroke={ink} strokeWidth={3.5} /></g> };
  }
  if (h === 'incense') {
    const cx = (lh[0] + rh[0]) / 2; const cy = Math.min(lh[1], rh[1]);
    return { back: null, front: (
      <g>
        {[-6, 0, 6].map((dx) => <path key={dx} d={`M ${cx + dx},${cy} L ${cx + dx * 2},${cy - 90}`} stroke={C.son} strokeWidth={3} />)}
        {[-6, 0, 6].map((dx) => <circle key={`e${dx}`} cx={cx + dx * 2} cy={cy - 92} r={3} fill={C.lamp} />)}
      </g>
    ) };
  }
  if (h === 'spear') {
    const [x, y] = rh;
    return { back: null, front: <g transform={`translate(${x},${y})`}><rect x={-4} y={-330} width={8} height={420} fill={C.nauLight} stroke={ink} strokeWidth={3} /><path d="M 0,-380 L 14,-330 L -14,-330 Z" fill="#B7BEC2" stroke={ink} strokeWidth={3.5} /><path d="M -12,-324 Q 0,-300 12,-324" stroke={C.son} strokeWidth={6} fill="none" /></g> };
  }
  if (h === 'goldbag') {
    const cx = (lh[0] + rh[0]) / 2; const cy = Math.min(lh[1], rh[1]) + 10;
    return { back: null, front: (
      <g transform={`translate(${cx},${cy})`}>
        <path d="M -50,-10 Q -70,50 -30,70 L 30,70 Q 70,50 50,-10 Q 30,-30 14,-34 L -14,-34 Q -30,-30 -50,-10 Z" fill={C.son} stroke={ink} strokeWidth={SW} strokeLinejoin="round" />
        <path d="M -20,-34 Q 0,-46 20,-34" stroke={C.hoe} strokeWidth={6} fill="none" />
        <text x={0} y={36} textAnchor="middle" fontSize={40} fontWeight={700} fill={C.hoe}>金</text>
        {[-30, 0, 30].map((dx, i) => <g key={i} transform={`translate(${dx},${-44 - (i % 2) * 10})`}><ellipse rx={13} ry={5} fill={C.hoe} stroke={ink} strokeWidth={2} /></g>)}
      </g>
    ) };
  }
  if (h === 'paper') {
    const [x, y] = rh;
    return { back: null, front: <g transform={`translate(${x},${y}) rotate(-8)`}><rect x={-26} y={-40} width={52} height={64} fill={C.diep} stroke={ink} strokeWidth={3} /><path d="M -16,-26 L 16,-26 M -16,-14 L 16,-14 M -16,-2 L 10,-2" stroke={ink} strokeWidth={2} /></g> };
  }
  if (h === 'coins') {
    const [x, y] = rh;
    return { back: null, front: <g transform={`translate(${x},${y})`}><circle r={10} fill={C.hoe} stroke={ink} strokeWidth={3} /><rect x={-3} y={-3} width={6} height={6} fill={ink} /></g> };
  }
  if (h === 'head') {
    // xách thủ cấp bằng tay phải buông thõng bên hông (nắm bờm), không che mặt người cầm
    const [hx, hy] = rh;
    return { back: null, front: (
      <g>
        {[-10, 0, 10].map((o) => <path key={o} d={`M ${hx + o * 0.4},${hy + 4} Q ${hx + o},${hy + 30} ${hx + o * 2.2},${hy + 48}`} stroke={ink} strokeWidth={7} fill="none" strokeLinecap="round" />)}
        <ChanTinhHead x={hx + 6} y={hy + 78} s={0.5} rot={9} />
      </g>
    ) };
  }
  return none;
}
