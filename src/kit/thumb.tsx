// Ảnh bìa: YouTube 1280×720 và bìa dọc 1080×1920 (TikTok/Reels). Bố cục chung của series:
// Lý Thông gần, trong ánh đèn dầu (trái / dưới), Thạch Sanh xa trong quầng vàng (phải / trên), chữ to là câu trên thumbnail.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, FONT, W, H } from './theme';
import { Stage, Paper, Night } from './paper';
import { OilLamp, Countryside } from './sets';
import { Person, type Face, type Holding } from '../characters/Person';
import { SERIES } from './cards';

export type ThumbProps = { text: string; episode: number; vertical?: boolean; face?: Face; tsHolding?: Holding };

export const Thumbnail: React.FC<ThumbProps> = ({ text, episode, vertical = false, face = 'sad', tsHolding = 'axe' }) => {
  const k = vertical ? 1920 / H : 720 / H; // phóng khung vẽ 1920×1080 vào khung thật
  const box = vertical ? { width: W * k, left: 540 - 980 * k } : { width: W * k, left: 0 };
  return (
    <AbsoluteFill style={{ background: C.nightDeep, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: 0, height: vertical ? 1920 : 720, ...box }}>
        <Stage>
          <Countryside time="night" horizon={700} />
          {vertical ? (
            <>
              <Person x={1170} y={820} role="thachSanh" holding={tsHolding} facing="left" halo size={0.62} />
              <Person x={850} y={1190} role="lyThong" face={face} facing="right" size={1.45} look={[1, -0.3]} lit={1} />
              <OilLamp x={1120} y={1075} size={1.3} />
              <Night dark={0.72} flicker={false} lights={[[1120, 950, 420, 1], [1170, 650, 300, 0.8]]} />
            </>
          ) : (
            <>
              <Person x={1450} y={900} role="thachSanh" holding={tsHolding} facing="left" halo size={0.8} />
              <Person x={620} y={1110} role="lyThong" face={face} facing="right" size={1.5} look={[1, -0.2]} lit={1} />
              <OilLamp x={930} y={1060} size={1.6} />
              <Night dark={0.72} flicker={false} lights={[[930, 900, 520, 1], [1450, 700, 420, 0.8]]} />
            </>
          )}
        </Stage>
      </div>
      <div style={{
        position: 'absolute', left: vertical ? 60 : 40, right: vertical ? 60 : '42%', top: vertical ? 170 : 40,
        fontFamily: FONT.body, fontWeight: 800, fontSize: vertical ? 118 : 78, lineHeight: 1.08, color: C.diep, textTransform: 'uppercase',
        WebkitTextStroke: `${vertical ? 14 : 10}px ${C.ink}`, paintOrder: 'stroke fill', textShadow: `0 ${vertical ? 8 : 6}px 0 ${C.ink}`,
        textAlign: vertical ? 'center' : 'left',
      }}>
        {text.split(/(BỤT|HANG|THỚT|BỌ HUNG)/).map((p, i) => <span key={i} style={{ color: i % 2 ? C.hoe : C.diep }}>{p}</span>)}
      </div>
      <div style={{
        position: 'absolute', left: vertical ? 0 : 40, right: vertical ? 0 : undefined, bottom: vertical ? 300 : 34, textAlign: vertical ? 'center' : 'left',
        fontFamily: FONT.body, fontWeight: 700, fontSize: vertical ? 52 : 34, color: C.hoeLight, WebkitTextStroke: `6px ${C.ink}`, paintOrder: 'stroke fill',
      }}>
        {SERIES.name} · Tập {episode}
      </div>
    </AbsoluteFill>
  );
};
