// Toán của bộ khung nhân vật 2D (rig): góc quay thân (yaw) → chiếu toạ độ thân 3D giả lên mặt phẳng, đường cong mượt,
// ống chi thon, tư thế tay 3D và nội suy tư thế.
//
// Quy ước toạ độ thân: x sang phải (phía phải màn hình khi nhìn chính diện), y xuống, z hướng về người xem.
// yaw θ (radian): 0 = chính diện, +π/2 = nhìn nghiêng sang phải màn hình, π = quay lưng.
//   x_màn = x·cosθ + z·sinθ ;  độ_gần = −x·sinθ + z·cosθ  (lớn hơn = gần người xem hơn, vẽ sau)

export type V2 = [number, number];
export type View = 'front' | 'threeQuarter' | 'profile' | 'back';

/** Góc quay (độ) của từng góc nhìn. 3/4 = 40°: thấy rõ gò má, sống mũi, vai gần rộng hơn vai xa. */
export const VIEW_YAW: Record<View, number> = { front: 0, threeQuarter: 40, profile: 86, back: 180 };

/** yaw (radian, có dấu) từ góc nhìn + hướng mặt. facing 'left' = quay về trái màn hình. */
export const yawOf = (view: View, facing: 'front' | 'left' | 'right', yawDeg?: number): number => {
  const deg = yawDeg ?? VIEW_YAW[view];
  const s = facing === 'left' ? -1 : 1;
  return ((view === 'back' && yawDeg === undefined ? 180 - (facing === 'front' ? 0 : 25) : deg) * s * Math.PI) / 180;
};

export const project = (bx: number, bz: number, th: number) => ({ x: bx * Math.cos(th) + bz * Math.sin(th), d: -bx * Math.sin(th) + bz * Math.cos(th) });

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const f1 = (v: number) => (Math.abs(v) < 1e-4 ? '0' : v.toFixed(1));

/** Đường Catmull-Rom đi qua các điểm (khép kín hoặc hở) → path SVG gồm các đoạn bezier bậc 3. */
export function smoothPath(pts: V2[], closed = true, k = 1 / 6): string {
  const n = pts.length;
  if (n < 2) return '';
  const P = (i: number) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  let d = `M ${f1(pts[0][0])},${f1(pts[0][1])}`;
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = P(i - 1); const p1 = P(i); const p2 = P(i + 1); const p3 = P(i + 2);
    const c1: V2 = [p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k];
    const c2: V2 = [p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k];
    d += ` C ${f1(c1[0])},${f1(c1[1])} ${f1(c2[0])},${f1(c2[1])} ${f1(p2[0])},${f1(p2[1])}`;
  }
  return closed ? `${d} Z` : d;
}

/** Đa giác thẳng. */
export const polyPath = (pts: V2[], closed = true) => `M ${pts.map(([x, y]) => `${f1(x)},${f1(y)}`).join(' L ')}${closed ? ' Z' : ''}`;

/** Ống chi thon đi qua a → b (khớp) → c; độ rộng w(t). Trả về path kín (khớp liền, không gãy). */
export function tube(a: V2, b: V2, c: V2, w: (t: number) => number, N = 16): string {
  const cx = 2 * b[0] - (a[0] + c[0]) / 2; const cy = 2 * b[1] - (a[1] + c[1]) / 2;
  const L: V2[] = []; const R: V2[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N; const mt = 1 - t;
    const x = mt * mt * a[0] + 2 * mt * t * cx + t * t * c[0]; const y = mt * mt * a[1] + 2 * mt * t * cy + t * t * c[1];
    const dx = 2 * mt * (cx - a[0]) + 2 * t * (c[0] - cx); const dy = 2 * mt * (cy - a[1]) + 2 * t * (c[1] - cy);
    const len = Math.hypot(dx, dy) || 1; const nx = -dy / len; const ny = dx / len; const hw = w(t) / 2;
    L.push([x + nx * hw, y + ny * hw]); R.push([x - nx * hw, y - ny * hw]);
  }
  return smoothPath([...L, ...R.reverse()], true, 1 / 8);
}

// ---------------- tay ----------------

/** Hướng một đốt tay: [dang (độ, 0 = buông, 90 = giang ngang, âm = bắt chéo vào trong), gập trước (độ, 0 = xuống, 90 = ra trước, 180 = lên)]. */
export type Seg = [number, number];
/** Một tay: cánh tay trên `u`, cẳng tay `f`. */
export type ArmPose = { u: Seg; f: Seg };
/** Hai tay: `g` = tay làm cử chỉ (tay gần máy khi quay nghiêng), `o` = tay kia. */
export type ArmsPose = { g: ArmPose; o: ArmPose };

export type Arms = 'down' | 'pray' | 'hold' | 'fist' | 'reach' | 'wipe' | 'hug' | 'point' | 'count' | 'carry' | 'shout' | 'chop' | 'offer' | 'embrace' | 'think' | 'lap' | 'shoulder';

const both = (u: Seg, f: Seg): ArmsPose => ({ g: { u, f }, o: { u, f } });
export const ARM_POSES: Record<Arms, ArmsPose> = {
  down: both([7, 6], [2, 16]),
  pray: both([12, 28], [-62, 102]),
  hold: both([10, 18], [-34, 78]),
  fist: both([8, 8], [10, 34]),
  reach: { g: { u: [30, 72], f: [22, 84] }, o: { u: [7, 6], f: [2, 16] } },
  wipe: { g: { u: [18, 40], f: [-44, 160] }, o: { u: [9, 4], f: [6, 12] } },
  hug: both([30, 62], [-56, 90]),
  point: { g: { u: [50, 80], f: [50, 86] }, o: { u: [9, 4], f: [6, 12] } },
  count: both([12, 34], [-24, 66]),
  carry: { g: { u: [26, 22], f: [-12, 172] }, o: { u: [9, 4], f: [6, 14] } },
  shout: { g: { u: [110, 40], f: [96, 52] }, o: { u: [12, 22], f: [0, 52] } },
  chop: both([10, 152], [6, 170]),
  offer: both([14, 46], [0, 86]),
  embrace: { g: { u: [30, 74], f: [-78, 82] }, o: { u: [64, 62], f: [-40, 92] } },
  think: { g: { u: [14, 30], f: [-40, 150] }, o: { u: [12, 22], f: [-50, 86] } },
  lap: both([10, 20], [-40, 60]),
  shoulder: { g: { u: [26, 22], f: [-12, 172] }, o: { u: [9, 4], f: [6, 14] } },
};

const mixSeg = (a: Seg, b: Seg, t: number): Seg => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
const mixArm = (a: ArmPose, b: ArmPose, t: number): ArmPose => ({ u: mixSeg(a.u, b.u, t), f: mixSeg(a.f, b.f, t) });
/** Nội suy hai tư thế tay (khớp vai/khuỷu chuyển mượt, không nhảy preset). */
export const blendArms = (a: ArmsPose, b: ArmsPose, t: number): ArmsPose => ({ g: mixArm(a.g, b.g, t), o: mixArm(a.o, b.o, t) });
export const armsOf = (a: Arms | ArmsPose): ArmsPose => (typeof a === 'string' ? ARM_POSES[a] : a);

/** Vector hướng 3D (thân) của một đốt tay ở bên s (−1 trái, +1 phải theo thân). */
export const dir3 = (s: number, [abd, flex]: Seg): [number, number, number] => {
  const a = (abd * Math.PI) / 180; const fl = (flex * Math.PI) / 180;
  return [s * Math.sin(a), Math.cos(a) * Math.cos(fl), Math.cos(a) * Math.sin(fl)];
};

/** Tư thế tay theo các mốc khung: [[khung, tư thế], …], chuyển mượt trong `dur` khung quanh mỗi mốc. */
export const armsAt = (keys: [number, Arms | ArmsPose][], frame: number, dur = 14, ease: (t: number) => number = (t) => t * t * (3 - 2 * t)): ArmsPose => {
  const ks = [...keys].sort((a, b) => a[0] - b[0]);
  let cur = armsOf(ks[0][1]);
  for (let i = 1; i < ks.length; i++) {
    const [at, p] = ks[i];
    if (frame < at - dur / 2) break;
    const t = clamp((frame - (at - dur / 2)) / Math.max(1, dur));
    cur = blendArms(cur, armsOf(p), ease(t));
  }
  return cur;
};

/** Số giả ngẫu nhiên tất định 0..1. */
export const rnd = (seed: number) => { const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
