// Công cụ dựng cảnh nhiều cú máy dùng chung mọi tập: Cuts (dãy cú máy), at (mốc theo chữ), cam (khoá máy 2 điểm),
// Glow (quầng sáng mềm), Table (mặt bàn gỗ cho cận đồ vật).
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Shot } from './cinema';
import { useSize } from './paper';
import { rnd } from './detail';
import type { Cues } from './timing';

const END = 1e6;
export type CutShot = [number | null, React.ReactNode];
/** Dãy cú máy: [khung bắt đầu | null (bỏ), nội dung]. Cú đầu luôn bắt đầu từ đầu cảnh. */
export const Cuts: React.FC<{ shots: CutShot[] }> = ({ shots }) => {
  const list = shots.filter(([t]) => t !== null) as [number, React.ReactNode][];
  return (
    <AbsoluteFill>
      {list.map(([t, n], i) => <Shot key={i} from={i === 0 ? -END : t} to={i + 1 < list.length ? list[i + 1][0] : END}>{n}</Shot>)}
    </AbsoluteFill>
  );
};
/** Khung của chữ nếu có trong lời cảnh này (bản ngắn có thể không có). */
export const at = (q: Cues, w: string, off = 0) => (q.has(w) ? q.cue(w) + off : null);
export const cam = (f0: number, f1: number, z0: number, z1: number, x0: number, y0: number, x1 = x0, y1 = y0): [number, number, number, number][] => [[f0, z0, x0, y0], [f1, z1, x1, y1]];

/** Mặt bàn gỗ tối dưới đèn (cho cận đồ vật). */
/** Quầng sáng mềm (gradient tỏa, không có mép tròn cứng). */
export const Glow: React.FC<{ cx: number; cy: number; r: number; color: string; opacity?: number }> = ({ cx, cy, r, color, opacity = 1 }) => {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <g opacity={opacity}>
      <defs><radialGradient id={`g${id}`}><stop offset="0" stopColor={color} stopOpacity={1} /><stop offset="0.45" stopColor={color} stopOpacity={0.45} /><stop offset="1" stopColor={color} stopOpacity={0} /></radialGradient></defs>
      <circle cx={cx} cy={cy} r={r} fill={`url(#g${id})`} />
    </g>
  );
};

export const Table: React.FC<{ y: number }> = ({ y }) => {
  const { W, H } = useSize();
  return (
    <g>
      <rect x={-400} y={y} width={W + 800} height={H} fill="#4A3424" />
      {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M -400,${y + 20 + i * 38} Q ${W / 2},${y + 10 + i * 40 + rnd(i) * 20} ${W + 400},${y + 24 + i * 38}`} stroke="#2E2018" strokeWidth={2} fill="none" opacity={0.6} />)}
      <rect x={-400} y={y} width={W + 800} height={10} fill="#7A5A3C" opacity={0.6} />
    </g>
  );
};

