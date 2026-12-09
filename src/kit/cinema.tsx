// Kit dựng video hoạt hình kể chuyện 2D cel-shaded (Hybrid 2.5D):
// - Parallax nhiều lớp + Depth of Field
// - Máy quay mượt + cắt cú máy (ShotCut)
// - Ánh sáng có hướng (tia sáng god rays, ánh đèn dầu lập loè, hào quang)
// - Diễn hoạt nhân vật (thở, chớp mắt, nhép miệng theo timing.json)
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, progress } from './ease';
import { useSize } from './paper';
import { C, FONT } from './theme';
import type { TScene } from './timing';

export type CamKey = [number, number, number, number]; // [frame, zoom, cx, cy]

type CamState = { zoom: number; cx: number; cy: number; W: number; H: number };
const CamCtx = React.createContext<CamState>({ zoom: 1, cx: 960, cy: 540, W: 1920, H: 1080 });

/**
 * Máy quay 2.5D với độ trôi nhẹ tự nhiên và cung cấp ngữ cảnh parallax cho các <ParallaxLayer>.
 * Toạ độ cx, cy tính theo hệ quy chiếu của khung hiện tại (1920×1080 hoặc 1080×1920).
 */
export const CinemaCamera: React.FC<{
  keys: CamKey[];
  drift?: number;
  handheld?: number;
  children: React.ReactNode;
}> = ({ keys, drift = 1, handheld = 0, children }) => {
  const frame = useCurrentFrame();
  const { W, H } = useSize();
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

  const z = at(1) * (1 + drift * 0.0022 * (frame / 30));
  const swayX = handheld * (Math.sin(frame / 23) * 3.5 + Math.sin(frame / 41) * 2);
  const swayY = handheld * (Math.cos(frame / 29) * 2.5);
  const cx = at(2) + swayX;
  const cy = at(3) + swayY;

  return (
    <CamCtx.Provider value={{ zoom: z, cx, cy, W, H }}>
      <AbsoluteFill style={{ overflow: 'hidden', background: '#0B0E14' }}>{children}</AbsoluteFill>
    </CamCtx.Provider>
  );
};

/**
 * Lớp chiều sâu 2.5D:
 * - depth < 1 (vd 0.35): lớp nền xa, dịch chuyển chậm hơn khi lia máy & có thể blur nhẹ (DoF).
 * - depth = 1: mặt phẳng tiêu điểm chính (bối cảnh trung tâm, nhân vật).
 * - depth > 1 (vd 1.25): tiền cảnh gần ống kính, trôi nhanh hơn và hơi mờ.
 */
export const ParallaxLayer: React.FC<{
  depth?: number;
  blur?: number;
  opacity?: number;
  blendMode?: React.CSSProperties['mixBlendMode'];
  children: React.ReactNode;
}> = ({ depth = 1, blur = 0, opacity = 1, blendMode, children }) => {
  const { zoom, cx, cy, W, H } = React.useContext(CamCtx);
  const z = 1 + (zoom - 1) * depth;
  const tx = (W / 2 - cx) * (0.4 + 0.6 * depth);
  const ty = (H / 2 - cy) * (0.4 + 0.6 * depth);

  return (
    <AbsoluteFill
      style={{
        transform: `translate(${tx}px, ${ty}px) scale(${z})`,
        transformOrigin: `${W / 2}px ${H / 2}px`,
        filter: blur > 0 ? `blur(${blur}px)` : undefined,
        opacity,
        mixBlendMode: blendMode,
        pointerEvents: 'none',
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/** Cú máy con trong một cảnh: tự động cắt hoặc hoà tan cực ngắn (fadeFrames mặc định 0 = cắt dứt khoát kiểu phim hoạt hình). */
export const Shot: React.FC<{
  from: number;
  to: number;
  fade?: number;
  children: React.ReactNode;
}> = ({ from, to, fade = 0, children }) => {
  const frame = useCurrentFrame();
  if (frame < from || frame >= to) return null;
  let o = 1;
  if (fade > 0) {
    if (frame < from + fade) o = progress(frame, from, fade, 'sine.out');
    else if (frame > to - fade) o = 1 - progress(frame, to - fade, fade, 'sine.in');
  }
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

/** Tính trạng thái nói (khẩu hình 0..1 + nhấn nhịp đầu) từ timing.json của cảnh. */
export function useSpeechEnvelope(sc: TScene, localOffsetFrames = 0, speakerFilter?: string) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = sc.start + (frame + localOffsetFrames) / fps;

  let activeWord: { w: string; start: number; end: number } | null = null;
  for (const b of sc.beats) {
    if (speakerFilter && b.speaker && b.speaker !== speakerFilter) continue;
    for (const w of b.words) {
      if (t >= w.start - 0.02 && t <= w.end + 0.04) {
        activeWord = w;
        break;
      }
    }
    if (activeWord) break;
  }

  if (!activeWord) {
    return { speaking: false, mouth: 0, headBob: 0 };
  }

  const dur = Math.max(0.08, activeWord.end - activeWord.start);
  const p = Math.min(1, Math.max(0, (t - activeWord.start) / dur));
  // Syllable-like double/single curve during each word
  const syl = Math.sin(p * Math.PI);
  const mouth = Math.min(1, Math.max(0.15, syl * (0.75 + 0.25 * Math.sin(frame * 0.9))));
  const headBob = Math.sin(frame / 7) * 1.4;
  return { speaking: true, mouth, headBob };
}

/** Chớp mắt tự nhiên theo chu kỳ 3.5–4.5 giây. Trả về 0 (mở) -> 1 (nhắm kín). */
export function useBlink(seed = 1, period = 112): number {
  const frame = useCurrentFrame();
  const local = (frame + seed * 37) % period;
  if (local >= 0 && local < 2) return local / 2;
  if (local >= 2 && local < 4) return 1;
  if (local >= 4 && local < 6) return 1 - (local - 4) / 2;
  return 0;
}

/** Ảnh nền toàn cảnh hoặc lớp tách nền với chế độ phủ chuẩn khung. */
export const BackdropImg: React.FC<{
  src: string;
  x?: number;
  y?: number;
  scale?: number;
  objectPosition?: string;
  filter?: string;
}> = ({ src, x = 0, y = 0, scale = 1, objectPosition = 'center center', filter }) => (
  <Img
    src={staticFile(src)}
    style={{
      width: '100%',
      height: '100%',
      objectFit: 'cover',
      objectPosition,
      transform: `translate(${x}px, ${y}px) scale(${scale})`,
      filter,
    }}
  />
);

/**
 * Sprite nhân vật 2D đã tách nền: đặt neo theo điểm chạm đất / chỗ ngồi (bottom center),
 * có nhịp thở tự nhiên, nghiêng/nhún nhẹ khi nói hoặc ho, và đổ bóng mềm dưới chân.
 */
export const CharacterSprite: React.FC<{
  src: string;
  x: number;
  y: number;
  height: number;
  flip?: boolean;
  breathe?: number;
  nod?: number;
  shake?: number;
  opacity?: number;
  filter?: string;
  groundShadow?: boolean;
  shadowWidth?: number;
  children?: React.ReactNode;
}> = ({
  src,
  x,
  y,
  height,
  flip = false,
  breathe = 1,
  nod = 0,
  shake = 0,
  opacity = 1,
  filter,
  groundShadow = true,
  shadowWidth = 220,
  children,
}) => {
  const frame = useCurrentFrame();
  const bScaleY = 1 + breathe * 0.008 * Math.sin(frame / 22 + x * 0.01);
  const bScaleX = 1 - breathe * 0.003 * Math.sin(frame / 22 + x * 0.01);
  const sx = (flip ? -1 : 1) * bScaleX;

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y + shake,
        transform: `translate(-50%, -100%)`,
        opacity,
        pointerEvents: 'none',
      }}
    >
      {groundShadow && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            bottom: -10,
            width: shadowWidth,
            height: 36,
            transform: 'translateX(-50%)',
            borderRadius: '50%',
            background: 'radial-gradient(ellipse at center, rgba(10,12,18,0.55) 0%, rgba(10,12,18,0) 72%)',
          }}
        />
      )}
      <div
        style={{
          position: 'relative',
          height,
          transformOrigin: 'bottom center',
          transform: `translateY(${nod}px) scale(${sx}, ${bScaleY})`,
        }}
      >
        <Img
          src={staticFile(src)}
          style={{
            height: '100%',
            width: 'auto',
            display: 'block',
            filter,
          }}
        />
        {children}
      </div>
    </div>
  );
};

/**
 * Lớp phủ biểu cảm mắt/miệng vẽ khớp trực tiếp theo tỉ lệ ảnh portrait (0..100%)
 * để nhân vật nhép miệng theo lời thoại và chớp mắt tự nhiên mà vẫn giữ nguyên nét vẽ cel-shaded.
 */
export const FaceOverlay: React.FC<{
  eyeLeft: [number, number]; // % x, % y
  eyeRight?: [number, number];
  mouth: [number, number]; // % x, % y
  eyeW?: number;
  mouthW?: number;
  skinColor?: string;
  lipColor?: string;
  inkColor?: string;
  blink: number;
  mouthOpen: number;
}> = ({
  eyeLeft,
  eyeRight,
  mouth,
  eyeW = 24,
  mouthW = 22,
  skinColor = '#D8B38E',
  lipColor = '#8E4B3B',
  inkColor = '#241C18',
  blink,
  mouthOpen,
}) => (
  <svg
    viewBox="0 0 1000 1000"
    preserveAspectRatio="none"
    style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
  >
    {/* Eyelid blinks */}
    {blink > 0.05 &&
      [eyeLeft, eyeRight].filter(Boolean).map((pos, idx) => {
        const [ex, ey] = pos as [number, number];
        const cx = ex * 10;
        const cy = ey * 10;
        return (
          <g key={idx} opacity={blink}>
            <ellipse cx={cx} cy={cy} rx={eyeW * 0.58} ry={eyeW * 0.36} fill={skinColor} />
            <path
              d={`M ${cx - eyeW * 0.52},${cy + 1} Q ${cx},${cy + 5} ${cx + eyeW * 0.52},${cy + 1}`}
              stroke={inkColor}
              strokeWidth={4.2}
              fill="none"
              strokeLinecap="round"
            />
          </g>
        );
      })}

    {/* Speaking mouth animation */}
    {mouthOpen > 0.08 && (
      <g transform={`translate(${mouth[0] * 10},${mouth[1] * 10})`}>
        <ellipse
          cx={0}
          cy={2}
          rx={mouthW * (0.42 + 0.14 * mouthOpen)}
          ry={Math.max(2.5, mouthW * 0.32 * mouthOpen)}
          fill="#4A1F1B"
          stroke={inkColor}
          strokeWidth={2.6}
        />
        <path
          d={`M ${-mouthW * 0.42},0 Q 0,${3 + mouthW * 0.24 * mouthOpen} ${mouthW * 0.42},0`}
          fill="none"
          stroke={lipColor}
          strokeWidth={2.2}
          strokeLinecap="round"
        />
      </g>
    )}
  </svg>
);

/** Tia sáng thể tích (god rays) xuyên qua cửa sổ hoặc tán lá, có nhịp rung nhẹ. */
export const SunShafts: React.FC<{
  x: number;
  y: number;
  angle?: number;
  width?: number;
  length?: number;
  color?: string;
  opacity?: number;
  count?: number;
}> = ({
  x,
  y,
  angle = 32,
  width = 480,
  length = 1400,
  color = '#FFE0A3',
  opacity = 0.22,
  count = 4,
}) => {
  const frame = useCurrentFrame();
  const { W, H } = useSize();
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', mixBlendMode: 'screen' }}
    >
      <defs>
        <linearGradient id={`ray-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity={opacity} />
          <stop offset="0.55" stopColor={color} stopOpacity={opacity * 0.45} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <g transform={`translate(${x},${y}) rotate(${angle})`}>
        {Array.from({ length: count }, (_, i) => {
          const offset = (i - (count - 1) / 2) * (width / count) * 1.15;
          const rw = (width / count) * (0.65 + (i % 2) * 0.35);
          const pulse = 0.85 + 0.15 * Math.sin(frame / 28 + i * 1.7);
          return (
            <polygon
              key={i}
              points={`${offset - rw * 0.35},0 ${offset + rw * 0.35},0 ${offset + rw * 1.15},${length} ${offset - rw * 0.7},${length}`}
              fill={`url(#ray-${uid})`}
              opacity={pulse}
            />
          );
        })}
      </g>
    </svg>
  );
};

/** Hạt bụi bay lơ lửng trong tia nắng hoặc ánh đèn dầu. */
export const DustMotes: React.FC<{
  count?: number;
  color?: string;
  xRange?: [number, number];
  yRange?: [number, number];
  opacity?: number;
}> = ({ count = 28, color = '#FFD99B', xRange, yRange, opacity = 0.65 }) => {
  const frame = useCurrentFrame();
  const { W, H } = useSize();
  const [x0, x1] = xRange ?? [0, W];
  const [y0, y1] = yRange ?? [0, H];

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', mixBlendMode: 'screen' }}
    >
      {Array.from({ length: count }, (_, i) => {
        const rx = ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1;
        const ry = ((Math.sin(i * 78.233) * 43758.5453) % 1 + 1) % 1;
        const px = x0 + rx * (x1 - x0) + Math.sin(frame / (28 + (i % 9)) + i) * 18;
        const py = y0 + ((ry * (y1 - y0) - frame * (0.35 + (i % 4) * 0.12)) % (y1 - y0) + (y1 - y0)) % (y1 - y0);
        const tw = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(frame / 16 + i * 2.1));
        const r = 1.6 + (i % 3) * 1.1;
        return <circle key={i} cx={px} cy={py} r={r} fill={color} opacity={opacity * tw} />;
      })}
    </svg>
  );
};

/** Ánh sáng đèn dầu chập chờn có chiều sâu (tối lạnh ngoài rìa + quầng ấm nhiều tầng + ngọn lửa sống động). */
export const CinemaLampLight: React.FC<{
  x: number;
  y: number;
  lit?: number;
  radius?: number;
  ambientDark?: number;
  showFlame?: boolean;
  flameScale?: number;
}> = ({ x, y, lit = 1, radius = 640, ambientDark = 0.68, showFlame = true, flameScale = 1 }) => {
  const frame = useCurrentFrame();
  const { W, H } = useSize();
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const f = 1 + 0.05 * Math.sin(frame / 2.6) + 0.03 * Math.sin(frame / 1.4);
  const fY = 1 + 0.09 * Math.sin(frame / 1.9);

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {/* Cool indigo night grading mask carving warm light pocket */}
      <svg viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <defs>
          <radialGradient id={`lm-hole-${uid}`}>
            <stop offset="0" stopColor="#000" stopOpacity={1} />
            <stop offset="0.45" stopColor="#000" stopOpacity={0.78} />
            <stop offset="1" stopColor="#000" stopOpacity={0} />
          </radialGradient>
          <mask id={`lm-mask-${uid}`}>
            <rect width={W} height={H} fill="#fff" />
            {lit > 0 && (
              <circle cx={x} cy={y} r={Math.max(10, radius * lit * f)} fill={`url(#lm-hole-${uid})`} />
            )}
          </mask>
          <radialGradient id={`lm-warm-${uid}`}>
            <stop offset="0" stopColor="#FFE6A8" stopOpacity={0.75} />
            <stop offset="0.3" stopColor="#FFAE4A" stopOpacity={0.34} />
            <stop offset="0.7" stopColor="#C75C1E" stopOpacity={0.12} />
            <stop offset="1" stopColor="#C75C1E" stopOpacity={0} />
          </radialGradient>
        </defs>

        <rect width={W} height={H} fill="#0D141F" opacity={ambientDark} mask={`url(#lm-mask-${uid})`} />

        {lit > 0 && (
          <>
            <circle
              cx={x}
              cy={y}
              r={radius * 0.9 * f}
              fill={`url(#lm-warm-${uid})`}
              opacity={0.75 * lit}
              style={{ mixBlendMode: 'screen' }}
            />
            {showFlame && (
              <g transform={`translate(${x},${y}) scale(${flameScale * lit * f},${flameScale * lit * fY})`}>
                <ellipse cx={0} cy={-16} rx={18} ry={34} fill="#FF7326" opacity={0.38} />
                <path
                  d="M 0,-42 Q 12,-20 8,-5 Q 0,4 -8,-5 Q -12,-20 0,-42 Z"
                  fill="#FFB84D"
                  stroke="#D95E26"
                  strokeWidth={1.6}
                />
                <path d="M 0,-26 Q 5,-14 3.5,-5 Q 0,0 -3.5,-5 Q -5,-14 0,-26 Z" fill="#FFF7DA" />
              </g>
            )}
          </>
        )}
      </svg>
    </AbsoluteFill>
  );
};

/** Hào quang vàng dịu quanh Thạch Sanh (đẹp nhưng xa cách). */
export const DivineAura: React.FC<{
  x: number;
  y: number;
  r?: number;
  intensity?: number;
}> = ({ x, y, r = 340, intensity = 1 }) => {
  const frame = useCurrentFrame();
  const { W, H } = useSize();
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  if (intensity <= 0.01) return null;
  const pulse = 0.92 + 0.08 * Math.sin(frame / 24);
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', mixBlendMode: 'screen' }}
    >
      <defs>
        <radialGradient id={`halo-${uid}`}>
          <stop offset="0" stopColor="#FFF6D1" stopOpacity={0.72} />
          <stop offset="0.4" stopColor="#FFD266" stopOpacity={0.34} />
          <stop offset="1" stopColor="#FFD266" stopOpacity={0} />
        </radialGradient>
      </defs>
      <g opacity={intensity}>
        <circle cx={x} cy={y} r={r * pulse} fill={`url(#halo-${uid})`} />
        <g transform={`rotate(${frame * 0.12} ${x} ${y})`} opacity={0.45}>
          {Array.from({ length: 18 }, (_, i) => {
            const a = (i / 18) * Math.PI * 2;
            const r0 = r * 0.35;
            const r1 = r * (i % 2 ? 0.9 : 1.15);
            return (
              <line
                key={i}
                x1={x + Math.cos(a) * r0}
                y1={y + Math.sin(a) * r0}
                x2={x + Math.cos(a) * r1}
                y2={y + Math.sin(a) * r1}
                stroke="#FFE394"
                strokeWidth={i % 2 ? 2.5 : 5}
                strokeLinecap="round"
                opacity={0.45}
              />
            );
          })}
        </g>
      </g>
    </svg>
  );
};

/** Tiền đồng cổ lỗ vuông bằng đồng chạm (dùng trong cảnh đếm xu). */
export const BronzeCoinStack: React.FC<{
  x: number;
  y: number;
  count: number;
  scale?: number;
  label?: string;
  labelVisible?: number;
}> = ({ x, y, count, scale = 1, label, labelVisible = 0 }) => {
  const { W, H } = useSize();
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const coins = Math.max(0, Math.round(count));

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
    >
      <defs>
        <linearGradient id={`coin-face-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#E6C373" />
          <stop offset="0.55" stopColor="#BA8F3E" />
          <stop offset="1" stopColor="#7C5920" />
        </linearGradient>
        <linearGradient id={`coin-edge-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#5C4016" />
          <stop offset="0.5" stopColor="#9C732C" />
          <stop offset="1" stopColor="#4A3210" />
        </linearGradient>
      </defs>
      <g transform={`translate(${x},${y}) scale(${scale})`}>
        {/* Cast shadow */}
        <ellipse cx={-12} cy={10} rx={52} ry={20} fill="rgba(12,10,8,0.48)" />
        {Array.from({ length: coins }, (_, i) => {
          const ox = ((i * 11) % 7) - 3;
          const oy = -i * 11;
          const top = i === coins - 1;
          return (
            <g key={i} transform={`translate(${ox},${oy})`}>
              <ellipse cx={0} cy={5} rx={36} ry={14} fill={`url(#coin-edge-${uid})`} stroke="#241C18" strokeWidth={2.2} />
              <ellipse cx={0} cy={0} rx={36} ry={14} fill={`url(#coin-face-${uid})`} stroke="#241C18" strokeWidth={2.2} />
              {top && (
                <g>
                  <ellipse cx={0} cy={0} rx={27} ry={10} fill="none" stroke="#6B4D1A" strokeWidth={1.6} />
                  <rect x={-7} y={-3.5} width={14} height={7} fill="#2B1F16" stroke="#4A3516" strokeWidth={1.2} />
                  <path d="M -22,-5 Q -10,-9 8,-8" stroke="#FFF2C4" strokeWidth={2} fill="none" opacity={0.65} strokeLinecap="round" />
                </g>
              )}
            </g>
          );
        })}
        {label && labelVisible > 0.01 && (
          <g transform={`translate(0, 56) scale(${labelVisible}) rotate(-3)`} opacity={labelVisible}>
            <rect x={-74} y={-24} width={148} height={46} rx={3} fill="#E6D5B0" stroke="#2B2118" strokeWidth={2.4} />
            <text
              x={0}
              y={10}
              textAnchor="middle"
              fontFamily={FONT.bodyItalic}
              fontSize={30}
              fontWeight={700}
              fill="#7A261B"
            >
              {label}
            </text>
          </g>
        )}
      </g>
    </svg>
  );
};

/** Thẻ tiêu đề series phong cách phim hoạt hình kể chuyện (chữ vàng kem trên nền tối, không đóng khung Đông Hồ cứng). */
export const CinemaSeriesTitle: React.FC<{
  at: number;
  out?: number;
  y?: number;
  episode?: string;
  /** mùa + tên truyện, vd. ['Mùa 2', 'Sơn Tinh – Thủy Tinh']: nhãn mùa nhỏ, tên truyện viết to */
  season?: [string, string];
}> = ({ at, out, y = 240, episode, season = ['Mùa 1', 'Lý Thông'] }) => {
  const frame = useCurrentFrame();
  const { W, vertical } = useSize();
  const p = progress(frame, at, 28, 'power2.out') * (out === undefined ? 1 : 1 - progress(frame, out, 22, 'power2.in'));
  if (p <= 0.005) return null;

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: y,
        transform: `translateY(${(1 - p) * 14}px) scale(${0.96 + 0.04 * p})`,
        opacity: p,
        textAlign: 'center',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          fontFamily: FONT.title,
          fontWeight: 700,
          fontSize: vertical ? 96 : 92,
          color: '#F5E7C6',
          textShadow: '0 6px 28px rgba(0,0,0,0.85), 0 3px 0 #1A130E',
          letterSpacing: 3,
        }}
      >
        Lời Kẻ Phản Diện
      </div>
      <div
        style={{
          width: vertical ? 440 : 620,
          height: 2,
          margin: vertical ? '16px auto' : '10px auto',
          background: `linear-gradient(90deg, transparent, ${C.hoe}, transparent)`,
          opacity: 0.85,
        }}
      />
      <div style={{ fontFamily: FONT.body, fontWeight: 700, fontSize: vertical ? 34 : 30, letterSpacing: 8, color: '#E9D9B4', textTransform: 'uppercase', textShadow: '0 3px 16px rgba(0,0,0,0.9)', marginTop: vertical ? 22 : 14, marginBottom: vertical ? 6 : 4 }}>
        {season[0]}
      </div>
      <div style={{ fontFamily: FONT.title, fontWeight: 700, fontSize: vertical ? 84 : 70, lineHeight: 1.08, color: '#F2CF78', textShadow: '0 6px 26px rgba(0,0,0,0.9), 0 3px 0 #1A130E', letterSpacing: 1 }}>
        {season[1]}
      </div>
      {/* tên tập: số tập nhỏ phía trên, tên tập lớn — đọc được ngay trong 2 giây đầu */}
      {episode && (() => {
        const [num, name] = episode.split(/\s+[–-]\s+/);
        const q = progress(frame, at + 14, 26, 'power2.out');
        return (
          <div style={{ marginTop: vertical ? 40 : 18, opacity: q, transform: `translateY(${(1 - q) * 10}px)` }}>
            <div style={{ fontFamily: FONT.body, fontWeight: 700, fontSize: vertical ? 34 : 30, letterSpacing: 8, color: '#E9D9B4', textTransform: 'uppercase', textShadow: '0 3px 16px rgba(0,0,0,0.9)', marginBottom: vertical ? 6 : 4 }}>{num}</div>
            {name && <div style={{ fontFamily: FONT.title, fontWeight: 700, fontSize: vertical ? 92 : 80, color: '#F2CF78', marginTop: vertical ? 4 : 0, lineHeight: 1.1, textShadow: '0 6px 26px rgba(0,0,0,0.9), 0 3px 0 #1A130E' }}>{name}</div>}
          </div>
        );
      })()}
      {/* Accent mark */}
      <div style={{ width: W * 0, height: 0 }} />
    </div>
  );
};

/** Lớp hoàn thiện điện ảnh: viền tối mềm + hạt phim cực mảnh (thay cho giấy dó). */
export const CinemaGrade: React.FC<{ vignette?: number }> = ({ vignette = 0.42 }) => (
  <AbsoluteFill
    style={{
      pointerEvents: 'none',
      background: `radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 52%, rgba(8,10,16,${vignette}) 100%)`,
    }}
  />
);
