// Khung vẽ, nền, đêm & đèn dầu, máy quay. Mọi cảnh vẽ trong <Stage> 1920×1080 (hoặc 1080×1920 dọc).
// Phong cách hoạt hình 2D cel-shaded: không giấy dó, không hạt điệp, không lọc khắc gỗ.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C, W as W0, H as H0, mixHex } from './theme';

/** Kích thước khung vẽ của cảnh: 1920×1080 (ngang) hoặc 1080×1920 (dọc, bản ngắn dựng riêng). */
export type Size = { W: number; H: number; vertical: boolean };
export const SizeCtx = React.createContext<Size>({ W: W0, H: H0, vertical: false });
export const useSize = () => React.useContext(SizeCtx);
/** Khung dọc 9:16 dựng riêng (bản ngắn). */
export const VERTICAL: Size = { W: 1080, H: 1920, vertical: true };
import { ease } from './ease';

/** Bộ lọc dùng chung. Đặt một lần trong mỗi <svg> (Stage đã có). */
export const PrintDefs: React.FC = () => (
  <defs>
    <filter id="lk-grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves={2} seed={11} />
      <feColorMatrix type="saturate" values="0" />
    </filter>
    <filter id="lk-blur-s"><feGaussianBlur stdDeviation={6} /></filter>
    <filter id="lk-blur-m"><feGaussianBlur stdDeviation={18} /></filter>
    <filter id="lk-blur-l"><feGaussianBlur stdDeviation={40} /></filter>
    <radialGradient id="lk-glow-lamp"><stop offset="0" stopColor={C.lamp} stopOpacity={0.95} /><stop offset="0.35" stopColor={C.lamp} stopOpacity={0.45} /><stop offset="1" stopColor={C.lamp} stopOpacity={0} /></radialGradient>
    <radialGradient id="lk-glow-halo"><stop offset="0" stopColor="#FFF4C2" stopOpacity={0.95} /><stop offset="0.45" stopColor={C.halo} stopOpacity={0.55} /><stop offset="1" stopColor={C.halo} stopOpacity={0} /></radialGradient>
    {/* hoa văn mịn: sóng nước (chăn), rạ, gạch bóng, chấm */}
    <pattern id="lk-waves" width={60} height={30} patternUnits="userSpaceOnUse">
      <path d="M 0,22 Q 15,4 30,22 T 60,22" fill="none" stroke={C.ink} strokeWidth={2} opacity={0.5} />
    </pattern>
    <pattern id="lk-thatch" width={18} height={40} patternUnits="userSpaceOnUse" patternTransform="rotate(8)">
      <path d="M 4,0 L 6,40 M 12,0 L 13,40" stroke={C.ink} strokeWidth={1.6} opacity={0.35} />
    </pattern>
    <pattern id="lk-hatch" width={10} height={10} patternUnits="userSpaceOnUse" patternTransform="rotate(40)">
      <path d="M 0,0 L 0,10" stroke={C.ink} strokeWidth={1.8} opacity={0.4} />
    </pattern>
    <pattern id="lk-dots" width={26} height={26} patternUnits="userSpaceOnUse">
      <circle cx={6} cy={7} r={2.2} fill={C.ink} opacity={0.35} /><circle cx={19} cy={18} r={1.6} fill={C.ink} opacity={0.3} />
    </pattern>
  </defs>
);

/** Khung SVG 1920×1080 của một cảnh (có sẵn bộ lọc). */
export const Stage: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => {
  const { W, H } = useSize();
  return (
  <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{ position: 'absolute', inset: 0, overflow: 'visible', ...style }}>
    <PrintDefs />
    {children}
  </svg>
  );
};

/** Nền phẳng có chuyển sắc rất nhẹ (sáng trên, trầm dưới). `diep` giữ cho tương thích, không còn dùng. */
export const Paper: React.FC<{ tone?: string; diep?: number }> = ({ tone = C.paper }) => {
  const { W, H } = useSize();
  const id = `bg-${React.useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mixHex(tone, '#FFF3DC', 0.08)} /><stop offset="1" stopColor={mixHex(tone, '#1A1420', 0.18)} />
        </linearGradient>
      </defs>
      <rect x={-300} y={-300} width={W + 600} height={H + 600} fill={`url(#${id})`} />
    </g>
  );
};

/** (Cũ, Đông Hồ) Giữ để cảnh cũ biên dịch được; nay không còn lọc gì. */
export const Carve: React.FC<{ children: React.ReactNode }> = ({ children }) => <>{children}</>;
export const Pigment: React.FC<{ children: React.ReactNode }> = ({ children }) => <>{children}</>;

/**
 * Đêm: phủ tối chàm lên cả cảnh, chừa vùng sáng quanh các nguồn sáng (đèn dầu, quầng sáng). Đặt SAU cảnh trong cùng Camera.
 * `lights` = [x, y, bán kính, độ sáng 0..1]. Đèn dầu tự chập chờn. `dark` 0..1.
 */
export const Night: React.FC<{ lights?: [number, number, number, number?][]; dark?: number; flicker?: boolean; id?: string }> = ({ lights = [], dark = 0.78, flicker = true, id = 'night' }) => {
  const frame = useCurrentFrame(); const { W, H } = useSize();
  const uid = `lk-${id}-${React.useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const fl = (i: number) => (flicker ? 1 + 0.05 * Math.sin(frame / 3.1 + i) + 0.03 * Math.sin(frame / 1.7 + i * 2) : 1);
  return (
    <g pointerEvents="none">
      <defs>
        <radialGradient id={`${uid}-g`}><stop offset="0" stopColor="#000" /><stop offset="0.55" stopColor="#000" stopOpacity={0.75} /><stop offset="1" stopColor="#000" stopOpacity={0} /></radialGradient>
        <mask id={uid}>
          <rect x={-400} y={-400} width={W + 800} height={H + 800} fill="#fff" />
          {lights.map(([x, y, r, k = 1], i) => <circle key={i} cx={x} cy={y} r={r * fl(i)} fill={`url(#${uid}-g)`} opacity={k} />)}
        </mask>
      </defs>
      <rect x={-400} y={-400} width={W + 800} height={H + 800} fill="#101826" opacity={dark} mask={`url(#${uid})`} />
      {lights.map(([x, y, r, k = 1], i) => (
        <circle key={i} cx={x} cy={y} r={r * 0.75 * fl(i)} fill="url(#lk-glow-lamp)" opacity={0.28 * k} style={{ mixBlendMode: 'screen' }} />
      ))}
    </g>
  );
};

/** Khoá máy quay: [khung, độ phóng, tâm x, tâm y] trên khung 1920×1080. */
export type CamKey = [number, number, number, number];
/**
 * Máy quay chậm kiểu Ken Burns: đẩy/kéo/lia giữa các khoá (power2.inOut), luôn trôi rất nhẹ để khung không đứng im.
 * Bọc toàn bộ phông + nhân vật của cảnh (trong <Stage>).
 */
export const Camera: React.FC<{ keys: CamKey[]; children: React.ReactNode; drift?: number }> = ({ keys, children, drift = 1 }) => {
  const frame = useCurrentFrame(); const { W, H } = useSize();
  const ks = [...keys].sort((a, b) => a[0] - b[0]);
  const io = ease('power2.inOut');
  const at = (j: 1 | 2 | 3) => {
    if (frame <= ks[0][0]) return ks[0][j];
    for (let i = 1; i < ks.length; i++) {
      if (frame <= ks[i][0]) {
        const t = (frame - ks[i - 1][0]) / Math.max(1, ks[i][0] - ks[i - 1][0]);
        return ks[i - 1][j] + (ks[i][j] - ks[i - 1][j]) * io(t);
      }
    }
    return ks[ks.length - 1][j];
  };
  const z = at(1) * (1 + drift * 0.003 * (frame / 30));
  const lim = (v: number, half: number, size: number) => (z >= 1 ? Math.min(Math.max(v, half / z), size - half / z) : v);
  const cx = lim(at(2), W / 2, W); const cy = lim(at(3), H / 2, H);
  return <g transform={`translate(${W / 2},${H / 2}) scale(${z}) translate(${-cx},${-cy})`}>{children}</g>;
};

/** Lớp hoàn thiện phủ trên cùng: hạt phim rất mảnh + tối bốn góc (đậm hơn ở cảnh tối). */
export const Finish: React.FC<{ vignette?: number }> = ({ vignette = 0.35 }) => {
  const { W, H } = useSize();
  return (
  <AbsoluteFill style={{ pointerEvents: 'none' }}>
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" preserveAspectRatio="none">
      <PrintDefs />
      <defs>
        <radialGradient id="lk-vig" cx="0.5" cy="0.5" r="0.72">
          <stop offset="0.55" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#140F0B" stopOpacity={1} />
        </radialGradient>
      </defs>
      <rect width={W} height={H} filter="url(#lk-grain)" opacity={0.05} style={{ mixBlendMode: 'multiply' }} />
      <rect width={W} height={H} fill="url(#lk-vig)" opacity={vignette} />
    </svg>
  </AbsoluteFill>
  );
};
