// Tập 1 – 11 cảnh còn lại theo phong cách 2D cel-shaded (cùng luật với cinematic.tsx): mỗi cảnh chia cú máy theo câu,
// một component tự bố cục cho cả 16:9 và 9:16. Mốc cắt lấy theo chữ trong lời (q.cue), chữ nào không có ở bản ngắn thì bỏ cú đó.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C } from '../../kit/theme';
import { progress, tween } from '../../kit/ease';
import { Stage, useSize } from '../../kit/paper';
import { Shot } from '../../kit/cinema';
import { makeRoom, HutRoom, FloorMat, CastShadow, Rays, Motes, LampNight } from '../../kit/room';
import { DepthCam, Layer, BigHand, BigCoin, LampCloseup, IncenseCloseup, BowlCloseup, NoticeCloseup, Snake, MatCloseup, useTalk } from '../../kit/shot';
import { Land } from '../../kit/outdoor';
import { OilLamp, BambooBed, BanyanTree, HutExterior, WineShop, Crowd, CommunalHouse, VillageDrum, ChoppingBlock, Guardian, WineJar, Altar } from '../../kit/sets';
import { Grass, rnd } from '../../kit/detail';
import { StoryBook } from '../../kit/cards';
import { Person, PersonHead, LyingPerson, LOOK } from '../../characters/Person';
import { SceneLight } from '../../characters/Cel';
import type { SceneProps } from '../../kit/track';
import type { Cues } from '../../kit/timing';
import { DarkBackdrop } from './cinematic';

const END = 1e6;
type Cut = [number | null, React.ReactNode];
/** Dãy cú máy: [khung bắt đầu | null (bỏ), nội dung]. Cú đầu luôn bắt đầu từ đầu cảnh. */
const Cuts: React.FC<{ shots: Cut[] }> = ({ shots }) => {
  const list = shots.filter(([t]) => t !== null) as [number, React.ReactNode][];
  return (
    <AbsoluteFill>
      {list.map(([t, n], i) => <Shot key={i} from={i === 0 ? -END : t} to={i + 1 < list.length ? list[i + 1][0] : END}>{n}</Shot>)}
    </AbsoluteFill>
  );
};
/** Khung của chữ nếu có trong lời cảnh này (bản ngắn có thể không có). */
const at = (q: Cues, w: string, off = 0) => (q.has(w) ? q.cue(w) + off : null);
const cam = (f0: number, f1: number, z0: number, z1: number, x0: number, y0: number, x1 = x0, y1 = y0): [number, number, number, number][] => [[f0, z0, x0, y0], [f1, z1, x1, y1]];

/** Mặt bàn gỗ tối dưới đèn (cho cận đồ vật). */
/** Quầng sáng mềm (gradient tỏa, không có mép tròn cứng). */
const Glow: React.FC<{ cx: number; cy: number; r: number; color: string; opacity?: number }> = ({ cx, cy, r, color, opacity = 1 }) => {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <g opacity={opacity}>
      <defs><radialGradient id={`g${id}`}><stop offset="0" stopColor={color} stopOpacity={1} /><stop offset="0.45" stopColor={color} stopOpacity={0.45} /><stop offset="1" stopColor={color} stopOpacity={0} /></radialGradient></defs>
      <circle cx={cx} cy={cy} r={r} fill={`url(#g${id})`} />
    </g>
  );
};

const Table: React.FC<{ y: number }> = ({ y }) => {
  const { W, H } = useSize();
  return (
    <g>
      <rect x={-400} y={y} width={W + 800} height={H} fill="#4A3424" />
      {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M -400,${y + 20 + i * 38} Q ${W / 2},${y + 10 + i * 40 + rnd(i) * 20} ${W + 400},${y + 24 + i * 38}`} stroke="#2E2018" strokeWidth={2} fill="none" opacity={0.6} />)}
      <rect x={-400} y={y} width={W + 800} height={10} fill="#7A5A3C" opacity={0.6} />
    </g>
  );
};

// =====================================================================================================
// 1. Trang sách: sách cổ tích dưới đèn, gió lật trang → cận hình minh hoạ "kẻ lấp hang" → bàn tay già đặt lên trang sách
// =====================================================================================================
export const TrangSachC: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const flips = [at(q, 'phản'), at(q, 'cướp'), at(q, 'lấp'), q.cue('Nhưng') - 40].filter((x, i, a): x is number => x !== null && a.indexOf(x) === i);
  const bs = V ? 0.8 : 0.9; const by = V ? 900 : 560;
  const page: [number, number] = [W / 2 + 280 * bs, by];
  const lamp: [number, number] = [V ? W * 0.9 : W * 0.86, V ? 380 : 160];
  const book = (
    <>
      <DarkBackdrop warm={[lamp[0], lamp[1], V ? 900 : 1100]} />
      <Table y={by + 330 * bs} />
      <StoryBook x={W / 2} y={by} size={bs} flips={flips} />
    </>
  );
  const light = <LampNight lights={[[lamp[0], lamp[1], V ? 1300 : 1500, 1]]} dark={0.5} />;
  const s3 = q.cue('Nhưng') - 8;
  return (
    <Cuts shots={[
      [0, (
        <Stage><SceneLight x={lamp[0]} kind="lamp" k={0.8}>
          <DepthCam keys={cam(0, s3, 1.0, 1.08, W / 2, by)}><Layer>{book}</Layer>{light}
            <Motes box={[W * 0.3, by - 400, W * 0.95, by]} n={16} k={0.4} /></DepthCam>
        </SceneLight></Stage>
      )],
      [at(q, 'Bà'), (
        <Stage><SceneLight x={lamp[0]} kind="lamp" k={0.8}>
          <DepthCam keys={cam(q.cue('Bà'), s3, V ? 2.0 : 2.2, V ? 2.15 : 2.35, page[0], page[1] - 20, page[0] + 10, page[1] - 40)}><Layer>{book}</Layer>{light}</DepthCam>
        </SceneLight></Stage>
      )],
      [s3, (
        <Stage><SceneLight x={lamp[0]} kind="lamp" k={0.9}>
          <DepthCam keys={cam(s3, q.end, 1.3, 1.18, W / 2 + 120 * bs, by + 40)}>
            <Layer>{book}</Layer>
            {/* bàn tay già, gầy, đặt lên trang sách như muốn che đi hình vẽ */}
            <Layer><BigHand x={page[0] + 20} y={by + tween(f, s3, 40, 40, 150) * bs} s={bs * 0.9} rot={-18} pose="open" sleeve={LOOK.lyThongOld.robe} skin={LOOK.lyThongOld.skin ?? C.da} thin /></Layer>
            {light}
          </DepthCam>
        </SceneLight></Stage>
      )],
    ]} />
  );
};

// =====================================================================================================
// 2. Quán rượu: (nhớ lại) mẹ ốm, vò men → chợ, cậu bé gánh rượu → cận cậu bé oằn vai → ngã vỡ vò, chủ nợ quát → hôm sau lại gánh
// =====================================================================================================
export const QuanRuouC: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const b = [0, 1, 2, 3, 4, 5].map((k) => q.beat(k) - 3);
  const room = makeRoom(size, V ? { back: [200, 420, 880, 1060] } : { back: [440, 150, 1480, 760] });
  const bed = room.floor(V ? -0.3 : -0.35, V ? 0.84 : 0.82); const kid = room.floor(V ? 0.45 : 0.35, V ? 0.72 : 0.68); const jar = room.floor(0.8, 0.9);
  const win = room.P(-1, 0.6, 0.7);
  const gy = V ? 1400 : 930; const hz = V ? 1000 : 600;
  const fall = b[4]; const brk = progress(f, q.cue('ngã'), 10, 'power3.out');
  const walk = (x: number, s: number, face: 'tired' | 'stern' = 'tired') => <Person x={x} y={gy} size={s} role="lyThongYoung" pose="walk" holding="pole" jars={[1, 1]} facing="right" view="profile" face={face} tilt={-8} sweat={face === 'tired'} />;
  const market = (time: 'day' | 'dawn' = 'day') => (
    <>
      <Land time={time} horizon={hz} ground="market" />
      <WineShop x={V ? W * 0.82 : W * 0.8} y={gy - 70} size={V ? 0.9 : 1.0} />
      <Crowd x={W * 0.45} y={gy - 170} n={V ? 4 : 7} spread={V ? 700 : 1000} size={0.8} />
    </>
  );
  return (
    <Cuts shots={[
      [0, (
        <Stage><SceneLight x={win[0]} kind="day" k={0.7}>
          <DepthCam keys={cam(0, b[2], 1.0, 1.08, W / 2, H / 2, W / 2 - 40, H / 2 + 20)}>
            <Layer>
              <HutRoom room={room} window="left" />
              <Rays x={win[0]} y={win[1] - 60} angle={-40} width={V ? 300 : 400} length={1100} k={0.24} count={4} />
              <BambooBed x={bed.x} y={bed.y - 60 * bed.s} w={440 * bed.s} />
              <LyingPerson x={bed.x + 30 * bed.s} y={bed.y - 74 * bed.s} size={bed.s * 0.95} cough={Math.sin(f / 9) > 0.85 ? 1 : 0} />
              <WineJar x={jar.x} y={jar.y} size={jar.s * 1.3} />
              <Person x={kid.x} y={kid.y} size={kid.s} role="lyThongYoung" view="threeQuarter" facing="left" face="sad" look={[-0.6, 0.6]} arms="down" />
            </Layer>
            <LampNight lights={[[win[0] + 200, win[1] + 200, 900, 1]]} dark={0.35} tint="#1A2030" warm="#FFE6B8" flicker={false} />
          </DepthCam>
        </SceneLight></Stage>
      )],
      [b[2], (
        <Stage><SceneLight side={1} kind="day" k={0.7}>
          <DepthCam keys={cam(b[2], b[3], 1.0, 1.05, W / 2, H / 2, W / 2 + 60, H / 2)}>
            <Layer>{market()}{walk(tween(f, b[2], b[3] - b[2], V ? 160 : 200, V ? 560 : 900, 'none'), V ? 1.05 : 1.0)}</Layer>
            <Layer depth={1.4} blur={6}><Grass y={H + 30} x0={-400} x1={W + 400} n={V ? 14 : 24} h={1.5} /></Layer>
          </DepthCam>
        </SceneLight></Stage>
      )],
      [b[3], (
        <Stage><SceneLight side={1} kind="day" k={0.8}>
          <DepthCam keys={cam(b[3], fall, 1.0, 1.04, W / 2, H / 2)}>
            {/* máy đi theo cậu bé: hậu cảnh trôi qua */}
            <Layer depth={0.4} blur={5}><g transform={`translate(${-(f - b[3]) * 3},0)`}>{market()}</g></Layer>
            <Layer>{walk(W * 0.5, V ? 2.3 : 2.1)}</Layer>
          </DepthCam>
        </SceneLight></Stage>
      )],
      [fall, (
        <Stage><SceneLight side={1} kind="day" k={0.7}>
          <DepthCam keys={[[fall, 1.15, W / 2, gy - 200], [fall + 8, 1.08, W / 2 + 6, gy - 196], [b[5], 1.12, W / 2, gy - 220]]} handheld={1}>
            <Layer>
              {market()}
              <WineJar x={W * 0.42} y={gy + 10} broken={brk} size={1.3} />
              <Person x={W * 0.55} y={gy} role="lyThongYoung" pose="kneel" arms="wipe" face="cry" tears view="threeQuarter" facing="left" size={1.1} />
              {f >= q.cue('chủ') - 6 && <Person x={W * (V ? 0.8 : 0.72)} y={gy} role="chuNo" arms="shout" face="shout" view="threeQuarter" facing="left" size={1.15} />}
            </Layer>
          </DepthCam>
        </SceneLight></Stage>
      )],
      [b[5], (
        <Stage><SceneLight side={-1} kind="dusk" k={0.8}>
          <DepthCam keys={cam(b[5], q.end, 1.0, 1.06, W / 2, H / 2)}>
            <Layer><Land time="dawn" horizon={hz} ground="earth" sun={[V ? W * 0.2 : W * 0.15, hz - 120]} /></Layer>
            <Rays x={V ? W * 0.2 : W * 0.15} y={hz - 140} angle={-70} width={900} length={1800} color="#FFD8A0" k={0.18} count={5} />
            <Layer>{walk(tween(f, b[5], q.end - b[5], W * 0.3, W * 0.62, 'none'), V ? 1.1 : 1.0, 'stern')}</Layer>
          </DepthCam>
        </SceneLight></Stage>
      )],
    ]} />
  );
};

// =====================================================================================================
// 4. Thắp hương: quỳ trước bàn thờ (lưng) → cận bát hương khói bay → toàn cảnh nghiêng, chờ mãi không có gì → cận mặt "Làm sao con khóc?"
// =====================================================================================================
export const ThapHuongC: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const ask = q.cue('Làm');
  const room = makeRoom(size, V ? { back: [180, 380, 900, 1080] } : { back: [440, 150, 1480, 760] });
  const alt = room.floor(V ? 0.1 : 0.15, 0.98); const kn = room.floor(V ? 0.05 : 0.05, V ? 0.72 : 0.66);
  const win = room.P(-1, 0.6, 0.72);
  const glow: [number, number] = [alt.x, alt.y - 260 * alt.s];
  const room1 = (
    <>
      <HutRoom room={room} window="left" props={false} />
      <Rays x={win[0]} y={win[1] - 60} angle={-40} width={V ? 280 : 380} length={1100} color="#C8D4E0" k={0.16} count={4} />
      <Altar x={alt.x} y={alt.y} size={alt.s * 1.25} />
    </>
  );
  const dim = <LampNight lights={[[glow[0], glow[1], V ? 600 : 700, 1], [win[0] + 160, win[1] + 160, 400, 0.4]]} dark={0.55} warm="#FFB86A" />;
  return (
    <Cuts shots={[
      [0, (
        <Stage><SceneLight x={glow[0]} kind="lamp" k={0.8}>
          <DepthCam keys={cam(0, ask, 1.0, 1.1, W / 2, H / 2, alt.x, H / 2 - 20)}>
            <Layer>{room1}
              <Person x={kn.x} y={kn.y} size={kn.s * 1.05} role="lyThong" pose="kneel" arms="pray" holding="incense" view="back" facing="right" />
            </Layer>
            {dim}
            <Motes box={[glow[0] - 300, glow[1] - 400, glow[0] + 300, glow[1]]} n={18} k={0.4} />
          </DepthCam>
        </SceneLight></Stage>
      )],
      [q.cue('hương') + 14, (
        <Stage><SceneLight side={-1} kind="lamp" k={0.9}>
          <DepthCam keys={cam(q.cue('hương') + 14, ask, 1.0, 1.0, W / 2, H / 2 + 40, W / 2, H / 2 - 160)}>
            <Layer depth={0.5} blur={10}>{room1}</Layer>
            <LampNight lights={[[W / 2, H * 0.4, W, 1]]} dark={0.45} warm="#FFB86A" />
            <Layer><IncenseCloseup x={W / 2} y={V ? 1560 : 1040} s={V ? 1.5 : 1.15} /></Layer>
          </DepthCam>
        </SceneLight></Stage>
      )],
      [at(q, 'Tấm', -6), (
        // máy đứng yên, chờ — không có gì xảy ra
        <Stage><SceneLight x={W} kind="lamp" k={0.8}>
          <DepthCam drift={0} keys={cam(0, 1, 1.0, 1.0, W / 2, H / 2)}>
            <Layer>
              <DarkBackdrop warm={[V ? W * 0.82 : W * 0.78, V ? H * 0.5 : H * 0.48, 900]} />
              <Table y={V ? 1260 : 830} />
              <Altar x={V ? W * 0.8 : W * 0.76} y={V ? 1270 : 840} size={V ? 1.1 : 1.15} />
              <Person x={V ? W * 0.36 : W * 0.42} y={V ? 1300 : 870} size={V ? 1.35 : 1.3} role="lyThong" pose="kneel" arms="pray" holding="incense" view="profile" facing="right" face="closed" />
            </Layer>
            <LampNight lights={[[V ? W * 0.62 : W * 0.6, V ? 1000 : 560, V ? 1000 : 1200, 1]]} dark={0.42} warm="#FFB86A" />
          </DepthCam>
        </SceneLight></Stage>
      )],
      [ask - 6, (
        <Stage><SceneLight x={W} kind="lamp" k={1}>
          <DepthCam keys={cam(ask - 6, q.end, 1.0, 1.08, W / 2, H / 2)}>
            <Layer depth={0.5} blur={10}>{room1}</Layer>
            <LampNight lights={[[W * 0.95, H * 0.45, W * 0.85, 1]]} dark={0.6} warm="#FFB86A" />
            <Layer><PersonHead x={V ? 520 : 880} y={V ? 860 : 500} size={V ? 4.4 : 4.8} role="lyThong" view="threeQuarter" facing="right" yaw={28} face="sad" tears={f > ask + 20} look={[0.5, -0.5]} light="right" lit={1} /></Layer>
          </DepthCam>
        </SceneLight></Stage>
      )],
    ]} />
  );
};

// =====================================================================================================
// 6. Bát cơm: dẫn nó về nhà (hoàng hôn) → cận bát cơm bốc khói → hai anh em nâng chén kết nghĩa → mẹ sửa áo bên đèn → cả nhà cười
// =====================================================================================================
export const BatComC: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const b = [0, 1, 2, 3, 4].map((k) => q.beat(k) - 3);
  const hz = V ? 1000 : 600; const gy = V ? 1400 : 940;
  const room = makeRoom(size, V ? { back: [200, 420, 880, 1060] } : { back: [440, 150, 1480, 760] });
  const lp = room.floor(V ? 0.2 : 0.18, V ? 0.6 : 0.58); const lampS = lp.s * 1.05; const lampXY: [number, number] = [lp.x + 34 * lampS, lp.y - 104 * lampS];
  const lt = room.floor(V ? 0.6 : 0.5, V ? 0.66 : 0.62); const ts = room.floor(V ? -0.45 : -0.4, V ? 0.68 : 0.64); const me = room.floor(V ? -0.1 : -0.08, V ? 0.86 : 0.84);
  const laugh = f >= q.cue('cười') - 10;
  const inside = (who: { me?: boolean; smile?: boolean }) => (
    <>
      <HutRoom room={room} night window="left" />
      <FloorMat room={room} xn={[-0.7, 0.75]} z={V ? [0.58, 0.74] : [0.54, 0.7]} />
      <CastShadow room={room} foot={[lt.x, lt.y]} light={lampXY} h={320 * lt.s} w={160 * lt.s} k={0.45} lampH={40} />
      <CastShadow room={room} foot={[ts.x, ts.y]} light={lampXY} h={300 * ts.s} w={150 * ts.s} k={0.45} lampH={40} />
      <Person x={ts.x} y={ts.y} size={ts.s * 0.95} role="thachSanh" pose="sit" holding="bowl" view="threeQuarter" facing="right" face={who.smile ? 'smile' : 'calm'} halo={0.3} talk={who.smile ? Math.max(0, Math.sin(f / 4)) * 0.5 : 0} />
      <Person x={lt.x} y={lt.y} size={lt.s} role="lyThong" pose="sit" arms="offer" holding="cup" view="threeQuarter" facing="left" face="smile" />
      {who.me && <Person x={me.x} y={me.y} size={me.s} role="me" pose="sit" arms="hold" view="threeQuarter" facing="left" face={who.smile ? 'smile' : 'calm'} look={[-0.4, 0.8]} />}
      <OilLamp x={lp.x} y={lp.y} size={lampS} />
    </>
  );
  const warm = <LampNight lights={[[lampXY[0], lampXY[1], V ? 760 : 900, 1]]} dark={0.6} />;
  return (
    <Cuts shots={[
      [0, (
        <Stage><SceneLight side={1} kind="dusk" k={0.9}>
          <DepthCam keys={cam(0, b[1], 1.0, 1.05, W / 2, H / 2)}>
            <Layer depth={0.4} blur={2}><Land time="dusk" horizon={hz} ground="yard" /></Layer>
            <Layer>
              <HutExterior x={V ? W * 0.62 : W * 0.62} y={gy - 30} size={V ? 1.05 : 1.25} doorGlow={0.6} surround={false} />
              <Person x={tween(f, 0, b[1], V ? 80 : 160, V ? 330 : 560)} y={gy + 40} size={1.0} role="lyThong" pose="walk" view="profile" facing="right" face="smile" />
              <Person x={tween(f, 0, b[1], V ? -160 : -120, V ? 130 : 330)} y={gy + 30} size={0.95} role="thachSanh" pose="walk" holding="axe" view="profile" facing="right" halo={0.6} />
            </Layer>
            <Motes box={[0, hz - 300, W, gy]} n={20} k={0.4} />
          </DepthCam>
        </SceneLight></Stage>
      )],
      [b[1], (
        <Stage><SceneLight side={1} kind="lamp" k={1}>
          <DepthCam keys={cam(b[1], b[2], 1.06, 1.12, W / 2, H / 2)}>
            <Layer><MatCloseup /></Layer>
            <Layer>
              <BowlCloseup x={W / 2} y={V ? 1320 : 860} s={V ? 1.35 : 1.4} />
              <BigHand x={W / 2 + (V ? 370 : 480)} y={(V ? 1130 : 640) + tween(f, b[1], 24, -80, 0)} s={V ? 1.1 : 1.2} rot={58} pose="open" sleeve={LOOK.lyThong.robe} thin flip />
            </Layer>
            <LampNight lights={[[W * 0.9, H * 0.15, W * 1.1, 1]]} dark={0.5} />
          </DepthCam>
        </SceneLight></Stage>
      )],
      [b[2], (
        <Stage><SceneLight x={lampXY[0]} kind="lamp" k={1}>
          <DepthCam keys={cam(b[2], b[3], 1.5, 1.6, (lt.x + ts.x) / 2, lt.y - 200 * lt.s)}>
            <Layer>{inside({})}</Layer>{warm}
          </DepthCam>
        </SceneLight></Stage>
      )],
      [b[3], (
        <Stage><SceneLight x={lampXY[0]} kind="lamp" k={1}>
          <DepthCam keys={cam(b[3], b[4], 1.9, 2.0, me.x - 40 * me.s, me.y - 220 * me.s)}>
            <Layer>{inside({ me: true })}
              {/* manh áo cũ của cha trên đùi mẹ, mũi kim đưa lên xuống */}
              <g transform={`translate(${me.x - 30 * me.s},${me.y - 90 * me.s}) scale(${me.s})`}>
                <path d="M -60,0 Q -40,-26 0,-22 Q 40,-28 64,-4 L 56,22 Q 0,30 -54,20 Z" fill="#5E4A36" stroke={C.ink} strokeWidth={3} />
                <path d="M -30,-6 L 20,-10" stroke="#CDBB98" strokeWidth={1.5} strokeDasharray="5 4" />
                <path d={`M 20,-10 L ${30 + Math.sin(f / 6) * 6},${-40 - Math.abs(Math.sin(f / 6)) * 30}`} stroke="#D8D2C4" strokeWidth={1.6} />
              </g>
            </Layer>{warm}
          </DepthCam>
        </SceneLight></Stage>
      )],
      [b[4], (
        <Stage><SceneLight x={lampXY[0]} kind="lamp" k={1}>
          <DepthCam keys={cam(b[4], q.end, 1.25, 1.05, W / 2, H / 2 + 40)}>
            <Layer>{inside({ me: true, smile: laugh })}</Layer>{warm}
            <Motes box={[lampXY[0] - 400, lampXY[1] - 400, lampXY[0] + 400, lampXY[1] + 100]} n={20} k={0.5} />
          </DepthCam>
        </SceneLight></Stage>
      )],
    ]} />
  );
};

// =====================================================================================================
// 7. Gánh rượu: toàn cảnh hai anh em trên đường → trung cảnh Thạch Sanh nhẹ tênh → Lý Thông mồ hôi → cận mặt, ký ức cậu bé ngã vỡ vò
// =====================================================================================================
export const GanhRuouC: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const b = [0, 1, 2, 3].map((k) => q.beat(k) - 3);
  const hz = V ? 980 : 580; const gy = V ? 1420 : 960;
  const memo = q.cue('nhớ');
  const scroll = (k: number) => <g transform={`translate(${-(f * k) % 4000},0)`}><Land time="day" horizon={hz} ground="field" /><g transform="translate(4000,0)"><Land time="day" horizon={hz} ground="field" /></g></g>;
  const tsP = (x: number, s: number) => <Person x={x} y={gy - 20} size={s} role="thachSanh" pose="walk" holding="pole" jars={[2, 2]} view="profile" facing="right" face="smile" halo={0.45} walkPhase={8} />;
  const ltP = (x: number, s: number, face: 'tired' | 'sad' = 'tired') => <Person x={x} y={gy} size={s} role="lyThong" pose="walk" holding="pole" jars={[1, 1]} view="profile" facing="right" face={face} sweat tilt={-6} />;
  return (
    <Cuts shots={[
      [0, (
        <Stage><SceneLight side={1} kind="day" k={0.7}>
          <DepthCam keys={cam(0, b[1], 1.0, 1.04, W / 2, H / 2)}>
            <Layer><Land time="day" horizon={hz} ground="field" /></Layer>
            <Layer>{tsP(tween(f, 0, b[1], W * 0.45, W * 0.72, 'none'), V ? 0.85 : 0.8)}{ltP(tween(f, 0, b[1], W * 0.08, W * 0.3, 'none'), V ? 1.0 : 0.95)}</Layer>
            <Layer depth={1.5} blur={8}><Grass y={H + 40} x0={-400} x1={W + 400} n={V ? 14 : 24} h={1.7} /></Layer>
          </DepthCam>
        </SceneLight></Stage>
      )],
      [b[1], (
        <Stage><SceneLight side={1} kind="day" k={0.8}>
          <DepthCam keys={cam(b[1], b[2], 1.0, 1.03, W / 2, H / 2)}>
            <Layer depth={0.4} blur={5}>{scroll(4)}</Layer>
            <Layer><g transform={`translate(0,${V ? -160 : -40})`}>{tsP(W * 0.5, V ? 2.0 : 1.75)}</g></Layer>
            <Rays x={W * 0.9} y={-200} angle={-30} width={700} length={1800} color="#FFE8B8" k={0.16} count={4} />
          </DepthCam>
        </SceneLight></Stage>
      )],
      [b[2], (
        <Stage><SceneLight side={1} kind="day" k={0.8}>
          <DepthCam keys={cam(b[2], b[3], 1.0, 1.03, W / 2, H / 2)}>
            <Layer depth={0.4} blur={5}>{scroll(3)}</Layer>
            <Layer><g transform={`translate(0,${V ? -120 : -20})`}>{ltP(W * 0.5, V ? 2.1 : 1.85)}</g></Layer>
          </DepthCam>
        </SceneLight></Stage>
      )],
      [b[3], (
        <Stage><SceneLight side={1} kind="day" k={0.9}>
          <DepthCam keys={cam(b[3], q.end, 1.0, 1.06, W / 2, H / 2)}>
            <Layer depth={0.35} blur={12}>{scroll(1.5)}</Layer>
            <Layer><PersonHead x={V ? 560 : 820} y={V ? 1010 : 500} size={V ? 4.4 : 4.8} role="lyThong" view="threeQuarter" facing="right" yaw={32} face={f > memo ? 'sad' : 'tired'} look={[0.8, -0.1]} light="right" lit={0.7} /></Layer>
            {/* ký ức: cậu bé 12 tuổi quỳ bên vò vỡ, hiện mờ như ảnh cũ */}
            {f >= memo - 10 && (
              <g opacity={progress(f, memo - 10, 24, 'sine.out') * 0.85}>
                <defs><radialGradient id="ganh-mem"><stop offset="0.55" stopColor="#fff" /><stop offset="1" stopColor="#000" /></radialGradient>
                  <mask id="ganh-mk" maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}><ellipse cx={V ? W * 0.5 : W * 0.76} cy={V ? 420 : H * 0.42} rx={V ? 470 : 400} ry={V ? 310 : 360} fill="url(#ganh-mem)" /></mask></defs>
                <g mask="url(#ganh-mk)" style={{ filter: 'sepia(0.7) saturate(0.6) brightness(1.05)' }}>
                  <rect x={0} y={0} width={W} height={H} fill="#B89A6E" />
                  <g transform={`translate(${V ? W * 0.5 : W * 0.76},${V ? 420 + 210 : H * 0.42 + 290}) scale(${V ? 1.25 : 1.5})`}>
                    <WineJar x={-120} y={0} broken={1} size={1.2} />
                    <Person x={60} y={0} role="lyThongYoung" pose="kneel" face="cry" arms="wipe" view="threeQuarter" facing="left" />
                  </g>
                </g>
              </g>
            )}
          </DepthCam>
        </SceneLight></Stage>
      )],
    ]} />
  );
};

// =====================================================================================================
// 8. Người áo trắng (đêm): toàn cảnh nhà tranh, Thạch Sanh ngủ ngoài hiên → rắn bò tới rồi quay đầu → Lý Thông hé cửa → góc ngước: người áo trắng trên mái
// =====================================================================================================
export const AoTrangC: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const g = q.cue('áo');
  const peek = Math.max(18, g - 40);
  const guard = g + 30;
  const hz = V ? 900 : 520; const gy = V ? 1360 : 880;
  const hs = V ? 1.2 : 1.6;
  const moon: [number, number] = V ? [W * 0.78, 360] : [W * 0.82, 150];
  const yard = (
    <>
      <Land time="night" horizon={hz} ground="yard" sun={moon} />
      <HutExterior x={W * (V ? 0.6 : 0.58)} y={gy} size={hs} night doorGlow={0.35} surround={false} />
      {/* Thạch Sanh ngủ trên chiếu ngoài hiên, quầng vàng mờ */}
      <ellipse cx={W * (V ? 0.26 : 0.24)} cy={gy + 90} rx={260} ry={80} fill="#FFD27A" opacity={0.18} />
      <rect x={W * (V ? 0.26 : 0.24) - 170} y={gy + 84} width={340} height={26} rx={6} fill="#6B5A3A" stroke={C.ink} strokeWidth={3} />
      <LyingPerson x={W * (V ? 0.26 : 0.24) - 40} y={gy + 86} role="thachSanh" size={0.85} />
    </>
  );
  const moonL = <LampNight lights={[[moon[0], moon[1], 700, 0.6], [W * (V ? 0.26 : 0.24), gy + 60, 300, 0.8], [W * (V ? 0.6 : 0.58), gy - 120, 220, 0.5]]} dark={0.62} warm="#FFD08A" />;
  return (
    <Cuts shots={[
      [0, (
        <Stage><SceneLight x={moon[0]} kind="moon" k={0.8}>
          <DepthCam keys={cam(0, peek, 1.0, 1.06, W / 2, H / 2)}><Layer>{yard}</Layer>{moonL}
            <Motes box={[0, gy - 200, W, gy + 200]} n={14} color="#FFE6A0" k={0.6} /></DepthCam>
        </SceneLight></Stage>
      )],
      [at(q, 'Rắn', -4), (
        <Stage><SceneLight side={1} kind="moon" k={0.8}>
          <DepthCam keys={cam(q.cue('Rắn') - 4, g, 1.0, 1.04, W / 2, H / 2)}>
            <Layer depth={0.4} blur={8}>{yard}</Layer>
            <Layer>
              <rect x={-400} y={V ? 1200 : 700} width={W + 800} height={H} fill="#4A4236" />
              {Array.from({ length: 40 }, (_, i) => <ellipse key={i} cx={rnd(i) * W} cy={(V ? 1220 : 720) + rnd(i + 3) * 500} rx={6} ry={2.5} fill="#4A4238" />)}
              <Glow cx={W * 0.95} cy={V ? 1400 : 860} r={560} color="#FFD27A" opacity={0.35} />
              <Snake x={W * 0.42} y={V ? 1460 : 920} s={V ? 2.0 : 2.2} t={progress(f, q.cue('Rắn'), 40)} away={progress(f, q.cue('Rắn') + 40, 30, 'sine.inOut')} />
            </Layer>
            <LampNight lights={[[W * 0.95, V ? 1400 : 860, 900, 1], [W * 0.4, V ? 1460 : 920, 500, 0.5]]} dark={0.45} warm="#FFD08A" />
          </DepthCam>
        </SceneLight></Stage>
      )],
      [peek, (
        <Stage><SceneLight side={-1} kind="moon" k={1}>
          <DepthCam keys={cam(peek, guard, 1.0, 1.08, W / 2, H / 2)}>
            {/* sau khe cửa phên: mặt Lý Thông hé nhìn, ánh trăng lạnh hắt một bên */}
            <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="#0C0F16" />
            <defs><clipPath id="ao-gap"><rect x={W * 0.36} y={-200} width={W * (V ? 0.36 : 0.26)} height={H + 400} /></clipPath></defs>
            <g clipPath="url(#ao-gap)">
              <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="#1A2030" />
              <PersonHead x={W * (V ? 0.56 : 0.52)} y={V ? 860 : 520} size={V ? 4.2 : 4.6} role="lyThong" view="threeQuarter" facing="left" yaw={24} face={f > g - 10 ? 'fear' : 'calm'} look={[-0.6, -0.8]} light="left" lit={1} />
            </g>
            {[W * 0.36 - 10, W * (V ? 0.72 : 0.62)].map((x, i) => <rect key={i} x={i ? x : x - W} y={-200} width={W} height={H + 400} fill="#2A2018" />)}
            {[W * 0.36 - 10, W * (V ? 0.72 : 0.62)].map((x, i) => <path key={`e${i}`} d={`M ${x},-200 L ${x},${H + 200}`} stroke="#5A4630" strokeWidth={6} />)}
            {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M ${i % 2 ? W * 0.72 + 40 + i * 30 : W * 0.3 - i * 30},-100 L ${i % 2 ? W * 0.72 + 40 + i * 30 : W * 0.3 - i * 30},${H + 100}`} stroke="#3A2C20" strokeWidth={3} />)}
            <LampNight lights={[[W * 0.3, H * 0.3, W * 0.6, 0.7]]} dark={0.35} tint="#0F1726" warm="#A9C2DE" flicker={false} />
          </DepthCam>
        </SceneLight></Stage>
      )],
      [guard, (
        <Stage><SceneLight x={W / 2} kind="moon" k={1}>
          <DepthCam keys={cam(guard, q.end, 1.0, 1.08, W / 2, H / 2, W / 2, H / 2 - 30)}>
            <Layer depth={0.5}><Land time="night" horizon={V ? 1500 : 980} ground="yard" sun={moon} hedge={false} /></Layer>
            <Layer>
              <HutExterior x={W / 2} y={V ? 2050 : 1500} size={V ? 1.7 : 2.0} night surround={false} />
              <Glow cx={W / 2} cy={(V ? 2050 : 1500) - 352 * (V ? 1.7 : 2.0) - 120} r={V ? 560 : 600} color="#F4EAD0" opacity={0.4 * progress(f, guard, 30)} />
              <Guardian x={W / 2} y={(V ? 2050 : 1500) - 352 * (V ? 1.7 : 2.0)} size={V ? 0.9 : 0.95} k={progress(f, guard - 6, 36)} />
            </Layer>
            <Rays x={W / 2} y={-100} angle={0} width={V ? 600 : 800} length={H + 200} color="#F0E6D0" k={0.14 * progress(f, guard, 30)} count={5} />
            <Motes box={[W * 0.2, 0, W * 0.8, H * 0.7]} n={24} color="#F4EAD0" k={0.6} />
          </DepthCam>
        </SceneLight></Stage>
      )],
    ]} />
  );
};

// =====================================================================================================
// 9. Thái tử: ngồi trong bóng tối → linh ảnh: thiên thần dạy võ trên mây → cận nắm tay siết chặt → cận mặt "học ở chợ"
// =====================================================================================================
export const ThaiTuC: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const v0 = q.cue('thái') + 6; const v1 = q.cue('Còn'); const cho = q.cue('chợ') - 14;
  const room = makeRoom(size, V ? { back: [200, 420, 880, 1060] } : { back: [440, 150, 1480, 760] });
  const lt = room.floor(V ? 0.0 : -0.1, V ? 0.66 : 0.62); const lp = room.floor(V ? 0.6 : 0.45, V ? 0.64 : 0.6);
  const lampS = lp.s * 0.95; const lampXY: [number, number] = [lp.x + 34 * lampS, lp.y - 104 * lampS];
  const dark = (
    <>
      <HutRoom room={room} night window="none" props={false} />
      <CastShadow room={room} foot={[lt.x, lt.y]} light={lampXY} h={330 * lt.s} w={170 * lt.s} k={0.6} lampH={40} />
      <Person x={lt.x} y={lt.y} size={lt.s} role="lyThong" pose="sit" arms="fist" view="threeQuarter" facing="right" face={f > v1 ? 'stern' : 'sad'} look={[0.3, 0.9]} />
      <OilLamp x={lp.x} y={lp.y} size={lampS} />
    </>
  );
  const lamp = <LampNight lights={[[lampXY[0], lampXY[1], V ? 520 : 600, 1]]} dark={0.82} />;
  const shake = f > v1 ? Math.sin(f * 1.7) * 2 : 0;
  return (
    <Cuts shots={[
      [0, (
        <Stage><SceneLight x={lampXY[0]} kind="lamp" k={0.9}>
          <DepthCam keys={cam(0, v0, 1.0, 1.06, W / 2, H / 2)}><Layer>{dark}</Layer>{lamp}</DepthCam>
        </SceneLight></Stage>
      )],
      [v0, (
        <Stage><SceneLight side={-1} kind="halo" k={1}>
          <DepthCam keys={cam(v0, v1, 1.0, 1.08, W / 2, H / 2, W / 2, H / 2 - 30)}>
            <Layer depth={0.4}><Land time="dawn" horizon={V ? 1250 : 760} ground="field" hedge={false} sun={[W / 2, V ? 500 : 200]} /></Layer>
            {/* biển mây dưới chân */}
            <Layer>
              {Array.from({ length: 12 }, (_, i) => <ellipse key={i} cx={(i / 11) * (W + 400) - 200} cy={(V ? 1330 : 840) + (i % 3) * 30} rx={260} ry={80} fill={i % 2 ? '#F6E8CC' : '#EAD6B0'} stroke="#C9AE80" strokeWidth={2} />)}
              <Person x={W * (V ? 0.3 : 0.38)} y={V ? 1320 : 830} size={V ? 1.1 : 1.0} role="tien" arms="point" view="threeQuarter" facing="right" face="calm" />
              <Person x={W * (V ? 0.7 : 0.6)} y={V ? 1330 : 840} size={V ? 1.0 : 0.9} role="thachSanh" arms={Math.sin(f / 8) > 0 ? 'chop' : 'fist'} holding="axe" view="threeQuarter" facing="left" halo={1} />
              <rect x={-200} y={V ? 1360 : 870} width={W + 400} height={H} fill="#F2E2C2" />
              {Array.from({ length: 10 }, (_, i) => <ellipse key={`c${i}`} cx={(i / 9) * (W + 300) - 150} cy={(V ? 1380 : 880)} rx={220} ry={60} fill="#F8EEDA" />)}
            </Layer>
            <Rays x={W / 2} y={-200} angle={0} width={W} length={H + 300} color="#FFF0C8" k={0.2} count={7} />
            <Motes box={[0, 0, W, H * 0.7]} n={30} color="#FFF0C8" k={0.7} />
          </DepthCam>
        </SceneLight></Stage>
      )],
      [v1, (
        <Stage><SceneLight side={1} kind="lamp" k={1}>
          <DepthCam keys={cam(v1, cho, 1.0, 1.1, W / 2, H / 2)}>
            <Layer depth={0.5} blur={12}>{dark}</Layer>
            <LampNight lights={[[W * 0.85, H * 0.4, W * 0.8, 1]]} dark={0.7} />
            <Layer><g transform={`translate(${shake},0)`}><BigHand x={W / 2} y={V ? 1150 : 680} s={V ? 2.0 : 1.9} rot={V ? -24 : -60} pose="grip" sleeve={LOOK.lyThong.robe} thin /></g></Layer>
          </DepthCam>
        </SceneLight></Stage>
      )],
      [cho, (
        <Stage><SceneLight x={W} kind="lamp" k={1}>
          <DepthCam keys={cam(cho, q.end, 1.0, 1.08, W / 2, H / 2)}>
            <Layer depth={0.5} blur={12}>{dark}</Layer>
            <LampNight lights={[[W * 0.95, H * 0.5, W * 0.75, 1]]} dark={0.76} />
            <Layer><PersonHead x={V ? 520 : 860} y={V ? 860 : 500} size={V ? 4.4 : 4.8} role="lyThong" view="threeQuarter" facing="right" yaw={22} face="stern" look={[0.2, 0.1]} light="right" lit={1} /></Layer>
          </DepthCam>
        </SceneLight></Stage>
      )],
    ]} />
  );
};

// =====================================================================================================
// 10. Quan thuế: quan quát, đá đổ vò, xu văng → cận tay nhặt xu trong đất → Thạch Sanh dưới trời sáng → Lý Thông quỳ một mình
// =====================================================================================================
export const QuanThueC: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const b = [0, 1, 2, 3].map((k) => q.beat(k) - 3);
  const kick = q.start + 34;
  const hz = V ? 1000 : 600; const gy = V ? 1400 : 950;
  const jx = W * (V ? 0.48 : 0.5);
  const market = (crowd = 0.6) => (
    <>
      <Land time="day" horizon={hz} ground="market" />
      <WineShop x={W * 0.86} y={gy - 80} size={V ? 0.8 : 0.9} />
      <Crowd x={W * 0.45} y={gy - 180} n={V ? 4 : 6} spread={V ? 700 : 900} turnAway={crowd} size={0.8} />
    </>
  );
  return (
    <Cuts shots={[
      [0, (
        <Stage><SceneLight side={1} kind="day" k={0.7}>
          <DepthCam keys={[[0, 1.0, W / 2, H / 2], [kick, 1.04, W / 2, H / 2], [kick + 4, 1.1, W / 2 - 20, H / 2 + 10], [b[1], 1.12, W / 2 - 30, H / 2 + 10]]}>
            <Layer>
              {market()}
              <Person x={W * (V ? 0.76 : 0.66)} y={gy} role="quan" arms={f < kick + 20 ? 'shout' : 'point'} face="shout" view="threeQuarter" facing="left" size={1.05} />
              {!V && <Person x={W * 0.78} y={gy - 10} role="linh" holding="spear" view="threeQuarter" facing="left" face="stern" />}
              <WineJar x={jx} y={gy + 10} tipped={progress(f, kick, 8)} broken={f > kick + 8 ? progress(f, kick + 8, 10) : 0} size={1.15} />
              {Array.from({ length: 6 }, (_, i) => { const p = progress(f, kick + 6, 24, 'power2.out'); return p > 0 ? <BigCoin key={i} x={jx - 40 - p * (40 + i * 34)} y={gy + 20 + (i % 2) * 14} r={13} tilt={0.3} /> : null; })}
              <Person x={W * (V ? 0.22 : 0.3)} y={gy} role="lyThong" pose="kneel" arms="reach" face="sad" view="threeQuarter" facing="right" look={[0.3, 1]} />
            </Layer>
          </DepthCam>
        </SceneLight></Stage>
      )],
      [b[1], (
        <Stage><SceneLight side={1} kind="day" k={0.8}>
          <DepthCam keys={cam(b[1], b[2], 1.05, 1.12, W / 2, H / 2)}>
            <Layer>
              <rect x={-300} y={-300} width={W + 600} height={H + 600} fill="#9C7E56" />
              {Array.from({ length: 160 }, (_, i) => <ellipse key={i} cx={rnd(i) * W} cy={rnd(i + 11) * H} rx={4 + rnd(i * 3) * 10} ry={2 + rnd(i * 5) * 5} fill={i % 3 ? '#B89A6E' : '#6E5638'} opacity={0.7} />)}
              {[[0.3, 0.6, 20], [0.62, 0.7, -14], [0.74, 0.42, 34]].map(([fx, fy, r], i) => <path key={i} d={`M ${fx * W},${fy * H} l 90,-30 l 40,60 l -110,30 Z`} fill="#8A4A2A" stroke={C.ink} strokeWidth={3} transform={`rotate(${r} ${fx * W} ${fy * H})`} />)}
              {[[0.4, 0.72], [0.52, 0.66], [0.58, 0.8], [0.34, 0.84]].map(([fx, fy], i) => <BigCoin key={i} x={fx * W} y={fy * H} r={V ? 56 : 60} tilt={0.3} rot={i * 30} seed={i * 4} />)}
              <BigHand x={W * 0.52 + tween(f, b[1], 30, 120, 0)} y={H * 0.66 - 230 + tween(f, b[1], 30, -120, 0)} s={V ? 1.2 : 1.3} rot={-30} pose="pinch" sleeve={LOOK.lyThong.robe} thin />
            </Layer>
            {/* bóng chân quan đổ ngang */}
            <path d={`M ${W * 0.85},-100 L ${W * 1.2},-100 L ${W * 0.95},${H * 0.55} L ${W * 0.7},${H * 0.5} Z`} fill="#1A1210" opacity={0.22} style={{ filter: 'blur(36px)' }} />
          </DepthCam>
        </SceneLight></Stage>
      )],
      [b[2], (
        <Stage><SceneLight side={1} kind="day" k={0.9}>
          <DepthCam keys={cam(b[2], b[3], 1.0, 1.06, W / 2, H / 2, W / 2, H / 2 - 30)}>
            <Layer depth={0.4} blur={2}><Land time="day" horizon={hz} ground="earth" sun={[W * 0.7, V ? 420 : 120]} /></Layer>
            <Layer><BanyanTree x={W * 0.38} y={gy} size={V ? 0.8 : 0.9} sun={1} />
              <Person x={W * 0.62} y={gy - 10} size={V ? 1.05 : 0.95} role="thachSanh" holding="axe" view="threeQuarter" facing="left" halo={1} face="calm" /></Layer>
            <Rays x={W * 0.7} y={-200} angle={-20} width={900} length={H + 400} color="#FFF0C8" k={0.24} count={6} />
          </DepthCam>
        </SceneLight></Stage>
      )],
      [b[3], (
        <Stage><SceneLight side={1} kind="day" k={0.6}>
          <DepthCam keys={cam(b[3], q.end, 1.0, 1.08, W / 2, H / 2)}>
            <Layer depth={0.5} blur={8}>{market(1)}</Layer>
            <Layer><Person x={W / 2} y={V ? 1620 : 1120} size={V ? 1.9 : 1.7} role="lyThong" pose="kneel" arms="reach" face="sad" view="threeQuarter" facing="right" yaw={20} look={[0.2, 1]} /></Layer>
            <rect x={-300} y={-300} width={W + 600} height={H + 600} fill="#3A4A5A" opacity={0.18} style={{ mixBlendMode: 'multiply' }} />
          </DepthCam>
        </SceneLight></Stage>
      )],
    ]} />
  );
};

// =====================================================================================================
// 11. Cáo thị: cận trống làng dồn → toàn cảnh đình, dân tụ lại → dân quay lưng → cận cáo thị, tên nhà bị khoanh son → cận mặt sợ hãi
// =====================================================================================================
export const CaoThiC: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const hits: number[] = []; let t = 6; let gap = 18; while (t < 168) { hits.push(t); t += gap; gap = Math.max(4, gap * 0.86); }
  const tr = q.cue('Triều'); const mine = q.cue('nhà');
  const s2 = Math.min(60, tr - 30); const s4 = mine - 24; const s5 = Math.min(q.end - 15, Math.max(mine + 34, Math.min(q.end - 40, mine + 70))); // cáo thị giữ đủ lâu để thấy vòng son khoanh tên
  const hz = V ? 1000 : 560; const gy = V ? 1420 : 960;
  const mark = progress(f, mine, 24, 'power2.inOut');
  const square = (blur = 0) => (
    <g>
      <Land time="day" horizon={hz} ground="yard" sun={[W * 0.2, V ? 500 : 140]} />
      <CommunalHouse x={W / 2} y={gy - 70} size={V ? 0.75 : 1.0} notice={mark} />
      {blur === 0 && <VillageDrum x={W * (V ? 0.14 : 0.12)} y={gy + 20} hits={hits} size={V ? 0.8 : 1.0} />}
    </g>
  );
  return (
    <Cuts shots={[
      [0, (
        <Stage><SceneLight side={-1} kind="day" k={0.8}>
          <DepthCam keys={cam(0, s2, 1.0, 1.04, W / 2, H / 2)} handheld={1}>
            <Layer depth={0.4} blur={10}>{square(1)}</Layer>
            <Layer><VillageDrum x={W / 2} y={V ? 1500 : 1080} hits={hits} size={V ? 2.2 : 2.4} /></Layer>
          </DepthCam>
        </SceneLight></Stage>
      )],
      [s2, (
        <Stage><SceneLight side={-1} kind="day" k={0.8}>
          <DepthCam keys={cam(s2, tr, 1.0, 1.04, W / 2, H / 2)}>
            <Layer>{square()}<Crowd x={W * 0.6} y={gy + 40} n={V ? 4 : 6} spread={V ? 600 : 900} color="#7A6A55" size={V ? 0.9 : 1.0} />
              <Person x={W * 0.36} y={gy + 60} role="lyThong" view="back" facing="right" size={V ? 1.0 : 1.05} /></Layer>
          </DepthCam>
        </SceneLight></Stage>
      )],
      [tr, (
        <Stage><SceneLight side={-1} kind="day" k={0.8}>
          <DepthCam keys={cam(tr, s4, 1.0, 1.06, W / 2, H / 2)}>
            <Layer depth={0.5} blur={6}>{square(1)}</Layer>
            <Layer>
              <Crowd x={W / 2} y={V ? 1600 : 1160} n={V ? 4 : 5} spread={V ? 760 : 1300} turnAway={progress(f, tr, 50)} color="#7A6A55" size={V ? 1.6 : 1.7} seed={7} />
            </Layer>
          </DepthCam>
        </SceneLight></Stage>
      )],
      [s4, (
        <Stage><SceneLight side={-1} kind="day" k={0.9}>
          <DepthCam keys={cam(s4, s5, 1.0, 1.1, W / 2, H / 2, W / 2, H / 2 + 60)}>
            <Layer depth={0.5} blur={10}><rect x={-300} y={-300} width={W + 600} height={H + 600} fill="#6E4A30" />{Array.from({ length: 12 }, (_, i) => <rect key={i} x={i * 180 - 200} y={-300} width={14} height={H + 600} fill="#4A3020" />)}</Layer>
            <Layer><NoticeCloseup x={W / 2} y={V ? H / 2 - 330 : H / 2} s={V ? 1.3 : 1.0} mark={mark} ring={3} /></Layer>
          </DepthCam>
        </SceneLight></Stage>
      )],
      [s5, (
        <Stage><SceneLight side={-1} kind="day" k={0.9}>
          <DepthCam keys={cam(s5, q.end, 1.0, 1.06, W / 2, H / 2)} handheld={1}>
            <Layer depth={0.4} blur={12}>{square(1)}</Layer>
            <Layer><PersonHead x={V ? 540 : 900} y={V ? 860 : 500} size={V ? 4.4 : 4.8} role="lyThong" view="threeQuarter" facing="left" yaw={20} face="fear" look={[-0.3, -0.6]} light="left" lit={0.6} /></Layer>
          </DepthCam>
        </SceneLight></Stage>
      )],
    ]} />
  );
};

// =====================================================================================================
// 12. Mẹ khóc: mẹ ôm con khóc nấc (nhép miệng lời mẹ) → cận đèn dầu cạn dần cả đêm → toàn cảnh hai bóng người trên vách → cận mặt Lý Thông
// =====================================================================================================
export const MeKhocC: React.FC<SceneProps> = ({ sc, q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const talk = useTalkMe(sc, q);
  const sob = Math.max(0, Math.sin(f / 5)) * 4;
  const s2 = at(q, 'đêm', -6); const s3 = q.cue('một') - 6; const s4 = q.cue('theo') - 45;
  const room = makeRoom(size, V ? { back: [200, 420, 880, 1060] } : { back: [440, 150, 1480, 760] });
  const lt = room.floor(V ? -0.1 : -0.05, V ? 0.68 : 0.64); const me = room.floor(V ? 0.2 : 0.17, V ? 0.68 : 0.64);
  const lp = room.floor(V ? 0.8 : 0.75, V ? 0.66 : 0.62); const lampS = lp.s * 1.05; const lampXY: [number, number] = [lp.x + 34 * lampS, lp.y - 104 * lampS];
  const pair = (
    <>
      <HutRoom room={room} night window="left" props />
      <CastShadow room={room} foot={[(lt.x + me.x) / 2, lt.y]} light={lampXY} h={330 * lt.s} w={300 * lt.s} k={0.6} lampH={40} />
      <Person x={lt.x} y={lt.y} size={lt.s} role="lyThong" pose="kneel" arms="down" face="sad" tears view="threeQuarter" facing="right" look={[0.4, 0.4]} />
      <g transform={`translate(0,${sob * lt.s})`}>
        <Person x={me.x} y={me.y} size={me.s} role="me" pose="kneel" arms="embrace" face="cry" view="threeQuarter" facing="left" tilt={-7} talk={talk} />
      </g>
      <OilLamp x={lp.x} y={lp.y} size={lampS} />
    </>
  );
  const lamp = <LampNight lights={[[lampXY[0], lampXY[1], V ? 700 : 820, 1]]} dark={0.72} />;
  return (
    <Cuts shots={[
      [0, (
        <Stage><SceneLight x={lampXY[0]} kind="lamp" k={1}>
          <DepthCam keys={cam(0, s2 ?? s3, 2.1, 2.2, (lt.x + me.x) / 2, lt.y - 210 * lt.s)}><Layer>{pair}</Layer>{lamp}</DepthCam>
        </SceneLight></Stage>
      )],
      [s2, (
        <Stage><SceneLight side={1} kind="lamp" k={1}>
          <DepthCam keys={cam(s2 ?? 0, s3, 1.0, 1.06, W / 2, H / 2)}>
            <Layer depth={0.6} blur={6}><DarkBackdrop warm={[V ? 640 : 1160, V ? 960 : 520, 500]} /></Layer>
            <Layer><LampCloseup x={V ? 470 : 860} y={V ? 1180 : 700} s={V ? 1.25 : 1.35} lit={0.75 + 0.1 * Math.sin(f / 3)} /></Layer>
            <LampNight lights={[[V ? 670 : 1070, V ? 1080 : 600, 700, 1]]} dark={0.6} />
          </DepthCam>
        </SceneLight></Stage>
      )],
      [s3, (
        <Stage><SceneLight x={lampXY[0]} kind="lamp" k={1}>
          <DepthCam keys={cam(s3, s4, 1.0, 1.08, W / 2, H / 2)}><Layer>{pair}</Layer>{lamp}
            <Motes box={[lampXY[0] - 300, lampXY[1] - 300, lampXY[0] + 200, lampXY[1] + 80]} n={12} k={0.4} /></DepthCam>
        </SceneLight></Stage>
      )],
      [s4, (
        <Stage><SceneLight x={W} kind="lamp" k={1}>
          <DepthCam keys={cam(s4, q.end, 1.0, 1.08, W / 2, H / 2)}>
            <Layer depth={0.5} blur={10}><HutRoom room={room} night window="left" props={false} /></Layer>
            <LampNight lights={[[W * 0.95, H * 0.5, W * 0.8, 1]]} dark={0.74} />
            <Layer><PersonHead x={V ? 520 : 860} y={V ? 860 : 500} size={V ? 4.4 : 4.8} role="lyThong" view="threeQuarter" facing="right" yaw={26} face="sad" tears look={[0.2, 0.5]} light="right" lit={1} /></Layer>
          </DepthCam>
        </SceneLight></Stage>
      )],
    ]} />
  );
};
/** Nhép miệng cho lời của mẹ (người nói 'mẹ' trong timing). */
const useTalkMe = (sc: SceneProps['sc'], q: Cues) => useTalk(sc, q, 'mẹ');

// =====================================================================================================
// 13. Hai lựa chọn: ngồi trong nhà tối nhìn ra cửa, ngoài sân Thạch Sanh bổ củi lúc rạng sáng → qua vai ra cửa → cận mặt
// =====================================================================================================
export const HaiLuaChonC: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const hai = q.cue('hai'); const nho = at(q, 'nhờ', -10);
  const dawn = progress(f, 0, q.end, 'sine.inOut');
  const chop = Math.sin(f / 9) > 0.6;
  const room = makeRoom(size, V ? { back: [180, 400, 900, 1080] } : { back: [420, 150, 1500, 760] });
  const [bx0, by0, bx1, by1] = [room.bx0, room.by0, room.bx1, room.by1];
  const D = { x: bx0 + (bx1 - bx0) * 0.36, y: by0 + (by1 - by0) * 0.16, w: (bx1 - bx0) * 0.36, h: (by1 - by0) * 0.84 };
  const lt = room.floor(V ? -0.45 : -0.5, V ? 0.7 : 0.66); const lp = room.floor(V ? -0.85 : -0.85, V ? 0.72 : 0.66);
  const lampLit = 0.55 - 0.35 * dawn + 0.1 * Math.sin(f / 2.7) * Math.sin(f / 5.3);
  const outside = (
    <svg x={D.x} y={D.y} width={D.w} height={D.h} viewBox={`${W * 0.3} ${V ? 700 : 300} ${W * 0.4} ${(W * 0.4 * D.h) / D.w}`} preserveAspectRatio="xMidYMid slice">
      <SceneLight side={1} kind="dusk" k={1}>
        <Land time="dawn" horizon={V ? 1000 : 620} ground="yard" sun={[W * 0.62, V ? 940 : 560]} />
        <ChoppingBlock x={W * 0.56} y={V ? 1240 : 880} split={chop ? 1 : 0} size={0.7} />
        <Person x={W * 0.46} y={V ? 1250 : 890} size={0.6} role="thachSanh" arms={chop ? 'down' : 'chop'} holding="axe" view="threeQuarter" facing="right" halo />
      </SceneLight>
    </svg>
  );
  const interior = (fg = true) => (
    <>
      <HutRoom room={room} night window="none" props={false} />
      {outside}
      {/* khung cửa gỗ */}
      <rect x={D.x - 22} y={D.y - 22} width={D.w + 44} height={22} fill={C.nau} stroke={C.ink} strokeWidth={4.5} />
      {[D.x - 22, D.x + D.w].map((x) => <rect key={x} x={x} y={D.y - 22} width={22} height={D.h + 22} fill={C.nau} stroke={C.ink} strokeWidth={4.5} />)}
      {/* vệt sáng rạng đông đổ từ cửa vào nền nhà */}
      <path d={`M ${D.x},${D.y + D.h} L ${D.x + D.w},${D.y + D.h} L ${D.x + D.w + 200},${H + 100} L ${D.x - 260},${H + 100} Z`} fill="#F2C890" opacity={0.18 + 0.14 * dawn} style={{ mixBlendMode: 'screen' }} />
      {fg && <BambooBed x={lp.x + 60 * lp.s} y={lp.y - 40 * lp.s} w={360 * lp.s} />}
      {fg && <Person x={lt.x} y={lt.y} size={lt.s * 1.05} role="lyThong" pose="sit" arms="lap" view="threeQuarter" facing="right" face="tired" look={[1, -0.2]} />}
      {fg && <OilLamp x={lp.x} y={lp.y} size={lp.s} lit={Math.max(0.2, lampLit)} />}
    </>
  );
  const light = <LampNight lights={[[D.x + D.w / 2, D.y + D.h / 2, D.w * 1.4, 1], [lp.x + 34 * lp.s, lp.y - 104 * lp.s, 300 * lampLit + 120, 0.8]]} dark={0.78} flicker={false} />;
  return (
    <Cuts shots={[
      [0, (
        <Stage><SceneLight x={D.x + D.w / 2} kind="dusk" k={0.8}>
          <DepthCam keys={cam(0, hai, 1.0, 1.06, W / 2, H / 2)}><Layer>{interior()}</Layer>{light}</DepthCam>
        </SceneLight></Stage>
      )],
      [hai, (
        <Stage><SceneLight x={D.x + D.w / 2} kind="dusk" k={0.9}>
          <DepthCam keys={cam(hai, nho ?? q.end, 1.7, 1.85, D.x + D.w / 2, D.y + D.h * 0.55)}><Layer>{interior(false)}</Layer>{light}</DepthCam>
          <Layer blur={7}><Person x={V ? 220 : 380} y={V ? 2150 : 1560} size={V ? 3.2 : 3.2} role="lyThong" view="back" facing="right" yaw={160} pose="sit" arms="lap" light="right" lit={0.6} /></Layer>
        </SceneLight></Stage>
      )],
      [nho, (
        <Stage><SceneLight side={-1} kind="dusk" k={1}>
          <DepthCam keys={cam(nho ?? 0, q.end, 1.0, 1.08, W / 2, H / 2)}>
            <Layer depth={0.5} blur={12}>{interior(false)}</Layer>
            <LampNight lights={[[0, H * 0.4, W * 0.8, 1]]} dark={0.7} warm="#F2C890" flicker={false} />
            <Layer><PersonHead x={V ? 560 : 960} y={V ? 860 : 500} size={V ? 4.4 : 4.8} role="lyThong" view="threeQuarter" facing="left" yaw={24} face="tired" look={[-0.6, 0]} light="left" lit={0.8} /></Layer>
          </DepthCam>
        </SceneLight></Stage>
      )],
    ]} />
  );
};
