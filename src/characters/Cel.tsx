// Tô cel-shading 2 cấp + viền sáng (rim light) cho một mảng hình bất kỳ (path d), và ánh sáng chung của cảnh.
//
//   <SceneLight x={lampX} kind="lamp">  … nhân vật trong cảnh tự lấy hướng đèn …  </SceneLight>
//   <Cel d={path} fill={màu} light={L} off={10} />
//
// Mảng tối = hình trừ đi chính nó dịch về phía đèn  → lưỡi liềm cong theo khối ở phía xa đèn (cằm, hốc mắt, mặt dưới cánh tay).
// Viền sáng = hình trừ đi chính nó dịch ra xa đèn     → dải mảnh ở mép phía đèn.
import React from 'react';
import { C, LIGHTS, STROKE, mixHex, type LightKind } from '../kit/theme';

export type LightSide = -1 | 1;
export type Lighting = {
  /** phía có nguồn sáng trên màn hình: −1 trái, +1 phải */ key: LightSide;
  /** màu viền sáng */ rim: string;
  /** độ rõ viền sáng 0..1 */ rimK: number;
  /** độ đậm mảng tối 0..1 */ shadowK: number;
};

type SceneLightValue = { x: number | null; side: LightSide; kind: LightKind; k: number };
export const LightCtx = React.createContext<SceneLightValue>({ x: null, side: -1, kind: 'day', k: 0.55 });

/** Ánh sáng chung cho mọi nhân vật bên trong: `x` = vị trí nguồn sáng (toạ độ sân khấu) hoặc `side` cố định. */
export const SceneLight: React.FC<{ x?: number; side?: LightSide; kind?: LightKind; k?: number; children: React.ReactNode }> = ({ x, side = -1, kind = 'day', k = 0.6, children }) => (
  <LightCtx.Provider value={{ x: x ?? null, side, kind, k }}>{children}</LightCtx.Provider>
);

/** Ánh sáng tại vị trí `px` (toạ độ sân khấu). `force` ghi đè từng phần. */
export const useLighting = (px: number, force: Partial<Lighting> = {}): Lighting => {
  const s = React.useContext(LightCtx);
  const key: LightSide = force.key ?? (s.x !== null ? (s.x >= px ? 1 : -1) : s.side);
  const L = LIGHTS[s.kind];
  return { key, rim: force.rim ?? L.rim, rimK: force.rimK ?? s.k, shadowK: force.shadowK ?? L.shadow };
};

/** Màu nhân (multiply) của mảng tối: hơi tím lạnh. */
export const shadowMul = (k: number) => mixHex('#FFFFFF', '#5B4352', Math.min(0.85, k * 1.3));

const uidOf = (s: string) => s.replace(/[^a-zA-Z0-9]/g, '');

/**
 * Một mảng cel-shaded có viền. `children` vẽ chi tiết bên trong (bị cắt theo hình, bị mảng tối phủ lên).
 * `off` = độ dày lưỡi liềm tối (px), `rimW` = độ dày viền sáng. `sw` = nét viền ngoài (0 = không viền).
 * `d` là mảng path → các mảng được gộp thành MỘT khối liền (một đường bao chung, không kẻ viền ở chỗ nối, đổ bóng theo khối chung).
 */
/** Khung bao (gần đúng, theo các điểm điều khiển) của một hoặc nhiều path SVG: đủ để giới hạn vùng mặt nạ.
 *  Mặt nạ 8000×8000 cho mỗi mảng làm Chrome bỏ vẽ cả cảnh khi có hàng trăm mảng (đám đông, đình) → khung trắng. */
const bboxCache = new Map<string, [number, number, number, number]>();
export function pathBBox(ds: string[]): [number, number, number, number] {
  const key = ds.join('|');
  const hit = bboxCache.get(key); if (hit) return hit;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const add = (x: number, y: number) => { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; };
  for (const d of ds) {
    const toks = d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g) ?? [];
    let i = 0; let cmd = 'M'; let cx = 0, cy = 0, sx = 0, sy = 0;
    const num = () => parseFloat(toks[i++]);
    while (i < toks.length) {
      if (/[a-zA-Z]/.test(toks[i])) cmd = toks[i++];
      const rel = cmd === cmd.toLowerCase(); const C = cmd.toUpperCase();
      if (C === 'Z') { cx = sx; cy = sy; continue; }
      const pt = () => { const x = num() + (rel ? cx : 0); const y = num() + (rel ? cy : 0); return [x, y] as const; };
      if (C === 'M' || C === 'L' || C === 'T') { const [x, y] = pt(); add(x, y); cx = x; cy = y; if (C === 'M') { sx = x; sy = y; cmd = rel ? 'l' : 'L'; } }
      else if (C === 'H') { cx = num() + (rel ? cx : 0); add(cx, cy); }
      else if (C === 'V') { cy = num() + (rel ? cy : 0); add(cx, cy); }
      else if (C === 'C') { const a = pt(); const b = pt(); const e = pt(); add(a[0], a[1]); add(b[0], b[1]); add(e[0], e[1]); cx = e[0]; cy = e[1]; }
      else if (C === 'S' || C === 'Q') { const a = pt(); const e = pt(); add(a[0], a[1]); add(e[0], e[1]); cx = e[0]; cy = e[1]; }
      else if (C === 'A') { const r = Math.max(Math.abs(num()), Math.abs(num())); i += 3; const [x, y] = pt(); add(x - r, y - r); add(x + r, y + r); add(cx - r, cy - r); add(cx + r, cy + r); cx = x; cy = y; }
      else i++;
    }
  }
  const b: [number, number, number, number] = Number.isFinite(x0) ? [x0, y0, x1, y1] : [-4000, -4000, 4000, 4000];
  if (bboxCache.size > 20000) bboxCache.clear();
  bboxCache.set(key, b);
  return b;
}

export const Cel: React.FC<{
  d: string | string[]; fill: string; light: Lighting; off?: number; rimW?: number; sw?: number; stroke?: string;
  /** hướng đổ bóng phụ: mảng tối dồn xuống dưới thêm (0..1) */ down?: number; children?: React.ReactNode; opacity?: number;
}> = ({ d, fill, light, off = 9, rimW = 3.2, sw = STROKE.outline, stroke = C.ink, down = 0.55, children, opacity }) => {
  const id = uidOf(React.useId());
  const vx = light.key * off; const vy = -off * down;
  const rx = -light.key * rimW; const ry = rimW * 0.45;
  const ds = Array.isArray(d) ? d : [d]; const merged = ds.length > 1;
  const all = (props: React.SVGProps<SVGPathElement>) => ds.map((dd, i) => <path key={i} d={dd} {...props} />);
  // vùng mặt nạ = khung bao của mảng + đệm (độ lệch bóng, nét viền)
  const bb = pathBBox(ds); const pad = Math.abs(off) + rimW + sw + 12;
  const R = { x: bb[0] - pad, y: bb[1] - pad, width: bb[2] - bb[0] + pad * 2, height: bb[3] - bb[1] + pad * 2 };
  return (
    <g opacity={opacity}>
      <defs>
        <clipPath id={`c${id}`}>{all({})}</clipPath>
        <mask id={`s${id}`} maskUnits="userSpaceOnUse" {...R}>
          {all({ fill: '#fff' })}{all({ fill: '#000', transform: `translate(${vx.toFixed(1)},${vy.toFixed(1)})` })}
        </mask>
        <mask id={`r${id}`} maskUnits="userSpaceOnUse" {...R}>
          {all({ fill: '#fff' })}{all({ fill: '#000', transform: `translate(${rx.toFixed(1)},${ry.toFixed(1)})` })}
        </mask>
      </defs>
      {/* khối gộp: viền chung vẽ dưới (nét gấp đôi) để chỗ nối giữa các mảng không có nét */}
      {merged && sw > 0 && all({ fill: stroke, stroke, strokeWidth: sw * 2, strokeLinejoin: 'round' })}
      {all({ fill })}
      {children && <g clipPath={`url(#c${id})`}>{children}</g>}
      {/* mặt nạ đặt thẳng lên một hình chữ nhật (không bọc nhóm: nhóm có mask bị cô lập, multiply mất tác dụng) */}
      <rect {...R} fill={shadowMul(light.shadowK)} mask={`url(#s${id})`} style={{ mixBlendMode: 'multiply' }} />
      {light.rimK > 0.01 && rimW > 0 && <rect {...R} fill={light.rim} opacity={Math.min(1, light.rimK)} mask={`url(#r${id})`} />}
      {!merged && sw > 0 && <path d={ds[0]} fill="none" stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />}
    </g>
  );
};

/** Bóng đổ của vật che (occluder) lên một mảng (vd. đầu đổ bóng xuống cổ): vẽ trong vùng `on`, hình `by` dịch (dx, dy). */
export const Occlude: React.FC<{ on: string; by: string; dx?: number; dy?: number; k?: number }> = ({ on, by, dx = 0, dy = 8, k = 0.5 }) => {
  const id = uidOf(React.useId());
  // mặt nạ đặt thẳng lên hình (không bọc trong <g clipPath>): nhóm có clip bị cô lập, multiply mất tác dụng
  return (
    <g>
      <mask id={`o${id}`} maskUnits="userSpaceOnUse" {...(() => { const b = pathBBox([on]); return { x: b[0] - 10, y: b[1] - 10, width: b[2] - b[0] + 20, height: b[3] - b[1] + 20 }; })()}>
        <path d={by} fill="#fff" transform={`translate(${dx},${dy})`} />
      </mask>
      <path d={on} fill={shadowMul(k)} mask={`url(#o${id})`} style={{ mixBlendMode: 'multiply' }} />
    </g>
  );
};
