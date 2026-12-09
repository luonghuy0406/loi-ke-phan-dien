// Thẻ chữ cố định của series (mở, kết, tập sau) và cuốn sách cổ tích lật trang.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C, FONT, W, H, STROKE } from './theme';
import { progress } from './ease';
import { Paper } from './paper';
import { Person } from '../characters/Person';

export const SERIES = { name: 'Lời Kẻ Phản Diện', season: 'Mùa 1: Lý Thông' };

/** Tiêu đề series hiện lên (chữ in như ván khắc, có dấu son đỏ). (x, y) = tâm. */
export const SeriesTitle: React.FC<{ at: number; out?: number; x?: number; y?: number; episode?: string }> = ({ at, out, x = W / 2, y = 470, episode }) => {
  const frame = useCurrentFrame();
  const p = progress(frame, at, 30, 'power2.out') * (out === undefined ? 1 : 1 - progress(frame, out, 24, 'power2.in'));
  if (p <= 0) return null;
  return (
    <g transform={`translate(${x},${y})`} opacity={p}>
      <text y={0} textAnchor="middle" fontFamily={FONT.title} fontWeight={700} fontSize={128} fill={C.diep} stroke={C.ink} strokeWidth={10} paintOrder="stroke" letterSpacing={4}
        transform={`scale(${0.96 + 0.04 * p})`}>{SERIES.name}</text>
      <path d="M -420,46 L 420,46" stroke={C.hoe} strokeWidth={4} opacity={0.9} />
      <text y={108} textAnchor="middle" fontFamily={FONT.body} fontWeight={700} fontSize={46} fill={C.hoeLight} stroke={C.ink} strokeWidth={6} paintOrder="stroke">
        {SERIES.season}{episode ? ` · ${episode}` : ''}
      </text>
      {/* dấu son */}
      <g transform="translate(560,-40) rotate(6)">
        <rect x={-42} y={-42} width={84} height={84} rx={8} fill={C.son} stroke={C.sonDeep} strokeWidth={4} />
        <text x={0} y={16} textAnchor="middle" fontSize={46} fontWeight={700} fill={C.diep}>話</text>
      </g>
    </g>
  );
};

/** Câu kết cố định của series, chữ to giữa màn đen. */
export const Question: React.FC<{ at: number; text?: string; y?: number }> = ({ at, text = 'Còn bạn, nếu không có Bụt, bạn sẽ làm gì?', y = H / 2 - 40 }) => {
  const frame = useCurrentFrame();
  const words = text.split(' ');
  return (
    <text x={W / 2} y={y} textAnchor="middle" fontFamily={FONT.title} fontWeight={700} fontSize={70} fill={C.diep}>
      {words.map((w, i) => {
        const o = progress(frame, at + i * 4, 12, 'power2.out');
        const hl = /Bụt/.test(w);
        return <tspan key={i} opacity={o} fill={hl ? C.hoe : C.diep}>{w}{i < words.length - 1 ? ' ' : ''}</tspan>;
      })}
    </text>
  );
};

/** Thẻ "Tập sau": dòng chữ nhỏ trên, tên tập to dưới. */
export const NextCard: React.FC<{ at: number; text: string; y?: number }> = ({ at, text, y = H / 2 + 130 }) => {
  const frame = useCurrentFrame();
  const p = progress(frame, at, 24, 'power2.out');
  if (p <= 0) return null;
  const [lead, name] = text.includes(':') ? text.split(/:\s*/, 2) : ['', text];
  return (
    <g opacity={p} transform={`translate(${W / 2},${y + (1 - p) * 20})`}>
      <path d="M -260,-34 L 260,-34" stroke={C.hoe} strokeWidth={3} opacity={0.7} />
      {lead && <text y={20} textAnchor="middle" fontFamily={FONT.body} fontSize={38} fill={C.paperDeep} letterSpacing={6}>{lead.toUpperCase()}</text>}
      <text y={lead ? 92 : 40} textAnchor="middle" fontFamily={FONT.title} fontWeight={700} fontSize={76} fill={C.hoe}>{name}</text>
    </g>
  );
};

/**
 * Cuốn sách truyện cổ tích mở trên bàn: trang trái chữ, trang phải tranh Lý Thông bị vẽ "mặt gian, ôm túi vàng".
 * Gió lật trang: `flips` = các khung bắt đầu lật (mỗi lần lật ~18 khung), trang nào cũng lại là hình ấy.
 */
export const StoryBook: React.FC<{ x?: number; y?: number; size?: number; flips?: number[]; caption?: string[] }> = ({
  x = W / 2, y = 560, size = 1, flips = [], caption = ['Lý Thông', 'kẻ phản bội', 'kẻ cướp công', 'kẻ lấp hang'],
}) => {
  const frame = useCurrentFrame();
  const pw = 560; const ph = 700;
  const active = flips.filter((f) => frame >= f && frame < f + 18);
  const done = flips.filter((f) => frame >= f + 18).length;
  const ink = C.ink;
  const PageText: React.FC<{ n: number }> = ({ n }) => (
    <g>
      <text x={-pw / 2} y={-ph / 2 + 110} textAnchor="middle" fontFamily={FONT.title} fontWeight={700} fontSize={44} fill={C.sonDeep}>Thạch Sanh</text>
      {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M ${-pw + 60},${-ph / 2 + 170 + i * 40} L ${-60 - ((i * 53 + n * 31) % 120)},${-ph / 2 + 170 + i * 40}`} stroke={ink} strokeWidth={5} opacity={0.55} />)}
      <text x={-pw / 2} y={ph / 2 - 50} textAnchor="middle" fontFamily={FONT.body} fontSize={28} fill={ink} opacity={0.6}>— {12 + n * 2} —</text>
    </g>
  );
  const Villain: React.FC = () => (
    <g>
      <rect x={30} y={-ph / 2 + 40} width={pw - 60} height={ph - 150} fill={C.diep} stroke={ink} strokeWidth={STROKE.regular} />
      <g transform={`translate(${pw / 2},${-ph / 2 + 40 + ph - 160}) scale(1.05)`}>
        <Person x={0} y={0} role="lyThong" face="sly" holding="goldbag" facing="right" />
      </g>
      <text x={pw / 2} y={ph / 2 - 50} textAnchor="middle" fontFamily={FONT.title} fontWeight={700} fontSize={40} fill={C.sonDeep}>
        {caption[Math.min(caption.length - 1, done)]}
      </text>
    </g>
  );
  return (
    <g transform={`translate(${x},${y}) scale(${size})`}>
      <ellipse cx={0} cy={ph / 2 + 30} rx={pw * 1.15} ry={46} fill={ink} opacity={0.25} />
      {/* bìa */}
      <rect x={-pw - 24} y={-ph / 2 - 20} width={pw * 2 + 48} height={ph + 46} rx={14} fill={C.sonDeep} stroke={ink} strokeWidth={STROKE.bold} />
      {/* hai trang */}
      <path d={`M 0,${-ph / 2} Q ${-pw / 2},${-ph / 2 - 24} ${-pw},${-ph / 2} L ${-pw},${ph / 2} Q ${-pw / 2},${ph / 2 - 18} 0,${ph / 2} Z`} fill={C.paper} stroke={ink} strokeWidth={STROKE.regular} />
      <path d={`M 0,${-ph / 2} Q ${pw / 2},${-ph / 2 - 24} ${pw},${-ph / 2} L ${pw},${ph / 2} Q ${pw / 2},${ph / 2 - 18} 0,${ph / 2} Z`} fill={C.paper} stroke={ink} strokeWidth={STROKE.regular} />
      <PageText n={done} />
      <Villain />
      {/* trang đang lật: co theo trục gáy sách, nửa sau là mặt trái */}
      {active.map((f) => {
        const p = progress(frame, f, 18, 'sine.inOut');
        const sx = Math.cos(p * Math.PI);
        return (
          <g key={f} transform={`scale(${sx},1)`}>
            <path d={`M 0,${-ph / 2} Q ${pw / 2},${-ph / 2 - 24 - 40 * Math.sin(p * Math.PI)} ${pw},${-ph / 2} L ${pw},${ph / 2} Q ${pw / 2},${ph / 2 - 18} 0,${ph / 2} Z`}
              fill={sx > 0 ? C.paper : C.paperDeep} stroke={ink} strokeWidth={STROKE.regular} />
            {sx > 0 && <g opacity={sx}><Villain /></g>}
          </g>
        );
      })}
      <path d={`M 0,${-ph / 2} L 0,${ph / 2}`} stroke={ink} strokeWidth={STROKE.regular} />
    </g>
  );
};

/**
 * Cảnh kết của mọi tập (HTML, tự dàn theo khung 16:9 hoặc 9:16 — dùng với `native: true` trong SceneDef):
 * câu hỏi cố định của series hiện từng chữ, rồi thẻ tập sau.
 */
export const Outro: React.FC<{ at: number; nextAt: number; next?: string; vertical?: boolean; text?: string; /** chữ được tô vàng */ mark?: RegExp }> = ({
  at, nextAt, next, vertical = false, text = 'Còn bạn, nếu không có Bụt, bạn sẽ làm gì?', mark = /Bụt/,
}) => {
  const frame = useCurrentFrame();
  const words = text.split(' ');
  const p = progress(frame, nextAt, 24, 'power2.out');
  const [lead, name] = next && next.includes(':') ? next.split(/:\s*/, 2) : ['', next ?? ''];
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: vertical ? '0 90px' : '0 200px', textAlign: 'center' }}>
      <div style={{ fontFamily: FONT.title, fontWeight: 700, fontSize: vertical ? 92 : 70, lineHeight: 1.25, color: C.diep, marginTop: vertical ? -200 : -60 }}>
        {words.map((w, i) => (
          <span key={i} style={{ opacity: progress(frame, at + i * 4, 12, 'power2.out'), color: mark.test(w) ? C.hoe : C.diep }}>{w}{i < words.length - 1 ? ' ' : ''}</span>
        ))}
      </div>
      {next && p > 0 && (
        <div style={{ opacity: p, transform: `translateY(${(1 - p) * 20}px)`, marginTop: vertical ? 110 : 70 }}>
          <div style={{ width: 520, height: 3, background: C.hoe, opacity: 0.7, margin: '0 auto 26px' }} />
          {lead && <div style={{ fontFamily: FONT.body, fontSize: vertical ? 44 : 38, color: C.paperDeep, letterSpacing: 6 }}>{lead.toUpperCase()}</div>}
          <div style={{ fontFamily: FONT.title, fontWeight: 700, fontSize: vertical ? 96 : 76, color: C.hoe, marginTop: 10 }}>{name}</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

/** Nền màn đen có giấy (cảnh tiêu đề, cảnh kết). */
export const BlackPaper: React.FC = () => <Paper tone={C.nightDeep} diep={0.4} />;
