// Ngoài trời theo phong cách điện ảnh mới: trời chuyển sắc, mặt trời/trăng mềm có quầng, núi xa mờ theo không khí,
// rặng tre, mặt đất (ruộng / đất chợ / sân). Tự bố cục theo khung (useSize): dùng chung cho 16:9 và 9:16.
//   <Land time="day" horizon={600} ground="market" />
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C } from './theme';
import { useSize } from './paper';
import { Mountains, RiceField, BambooHedge, rnd } from './detail';

export type TimeOfDay = 'day' | 'dusk' | 'dawn' | 'night';
const SKY: Record<TimeOfDay, [string, string, string]> = {
  day: ['#8EA6B4', '#C9D2C8', '#EEE3C6'],
  dusk: ['#5E5A7A', '#C98A62', '#F2C27E'],
  dawn: ['#55617F', '#B7A0A8', '#F1CDA2'],
  night: ['#0B1220', '#162238', '#2A3A55'],
};
const HAZE: Record<TimeOfDay, string> = { day: '#E8E2CC', dusk: '#F2C08A', dawn: '#EBC3A6', night: '#24324A' };
const MOUNT: Record<TimeOfDay, string> = { day: '#8C9C9A', dusk: '#8C7A86', dawn: '#8A8494', night: '#1E2A3C' };
const EARTH: Record<TimeOfDay, string> = { day: '#A88A5C', dusk: '#8E7448', dawn: '#8A7458', night: '#2E2A26' };

/** Bầu trời + nguồn sáng + núi + rặng tre + mặt đất. `sun` = vị trí mặt trời/trăng (mặc định theo khung). */
export const Land: React.FC<{ time?: TimeOfDay; horizon?: number; sun?: [number, number] | null; ground?: 'field' | 'earth' | 'market' | 'yard'; hedge?: boolean; clouds?: boolean }> = ({
  time = 'day', horizon, sun, ground = 'field', hedge = true, clouds = true,
}) => {
  const { W, H, vertical: V } = useSize();
  const frame = useCurrentFrame();
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const hz = horizon ?? (V ? 980 : 600);
  const s = sun === null ? null : sun ?? (V ? [W * 0.72, hz - 360] as [number, number] : [W * 0.78, hz - 250] as [number, number]);
  const [a, b, c] = SKY[time];
  const night = time === 'night';
  const earth = EARTH[time];
  return (
    <g>
      <defs>
        <linearGradient id={`s${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="0.55" stopColor={b} /><stop offset="1" stopColor={c} /></linearGradient>
        <radialGradient id={`u${id}`}>
          <stop offset="0" stopColor={night ? '#E8EEF6' : '#FFF6D8'} /><stop offset="0.1" stopColor={night ? '#C8D4E6' : '#FFE6A8'} stopOpacity={0.9} />
          <stop offset="0.4" stopColor={night ? '#7088A8' : '#FFD08A'} stopOpacity={night ? 0.25 : 0.32} /><stop offset="1" stopColor="#FFD08A" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={-600} y={-600} width={W + 1200} height={hz + 620} fill={`url(#s${id})`} />
      {night && Array.from({ length: 70 }, (_, i) => <circle key={i} cx={rnd(i) * W} cy={rnd(i + 50) * (hz - 120)} r={0.8 + rnd(i + 9) * 1.6} fill="#DCE4F0" opacity={(0.35 + rnd(i + 3) * 0.5) * (0.75 + 0.25 * Math.sin(frame / 9 + i))} />)}
      {s && <circle cx={s[0]} cy={s[1]} r={night ? 380 : 520} fill={`url(#u${id})`} />}
      {s && <circle cx={s[0]} cy={s[1]} r={night ? 40 : 50} fill={night ? '#E9EEF4' : time === 'day' ? '#FFF6DC' : '#FFF1C4'} />}
      {s && night && <circle cx={s[0] + 12} cy={s[1] - 6} r={34} fill="#C9D2DE" opacity={0.35} />}
      {clouds && [[0.15, 0.22, 300], [0.5, 0.12, 380], [0.86, 0.3, 240]].map(([fx, fy, rx], i) => (
        <ellipse key={i} cx={fx * W + Math.sin(frame / 400 + i) * 30} cy={fy * hz + (V ? 120 : 40)} rx={rx} ry={rx * 0.08} fill={night ? '#2A3854' : time === 'day' ? '#F4EFE2' : '#E9A878'} opacity={night ? 0.5 : 0.5} />
      ))}
      <Mountains y={hz - 4} color={MOUNT[time]} height={V ? 150 : 180} x0={-600} x1={W + 600} />
      <rect x={-600} y={hz - 140} width={W + 1200} height={150} fill={HAZE[time]} opacity={night ? 0.25 : 0.38} />
      {hedge && <g opacity={night ? 0.9 : 0.92}><BambooHedge y={hz + 26} x0={-300} x1={W + 300} h={V ? 210 : 190} night={night} /></g>}
      {hedge && <rect x={-600} y={hz - 200} width={W + 1200} height={240} fill={HAZE[time]} opacity={night ? 0.12 : 0.22} />}
      {ground === 'field' && <RiceField y0={hz + 26} y1={H + 400} x0={-600} x1={W + 600} tone={night ? 'night' : time === 'day' ? 'green' : 'gold'} />}
      {ground !== 'field' && (
        <g>
          <path d={`M -600,${hz + 26} L ${W + 600},${hz + 26} L ${W + 600},${H + 600} L -600,${H + 600} Z`} fill={ground === 'market' ? earth : ground === 'yard' ? (night ? '#35302A' : '#B69A6E') : earth} />
          {Array.from({ length: 90 }, (_, i) => {
            const yy = hz + 40 + rnd(i * 7) ** 1.6 * (H - hz + 200);
            return <ellipse key={i} cx={rnd(i * 3) * (W + 200) - 100} cy={yy} rx={3 + rnd(i) * 5 * (yy / H)} ry={1.6 * (yy / H) + 0.6} fill={night ? '#4A4238' : '#D8BC88'} opacity={0.5} />;
          })}
          {ground === 'market' && Array.from({ length: 14 }, (_, i) => <path key={`r${i}`} d={`M ${rnd(i + 30) * W},${hz + 60 + rnd(i + 40) * (H - hz)} q 40,-6 90,0`} stroke={C.ink} strokeWidth={1.2} opacity={0.25} fill="none" />)}
        </g>
      )}
      {/* ánh không khí: tối dần về tiền cảnh, ấm theo nguồn sáng */}
      <rect x={-600} y={hz + 26} width={W + 1200} height={H + 600} fill={night ? '#0B1220' : '#5A3A2A'} opacity={night ? 0.25 : 0.1} style={{ mixBlendMode: 'multiply' }} />
    </g>
  );
};
