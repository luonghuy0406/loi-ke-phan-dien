// Tập 2 – Miếu chằn tinh: 16 cảnh 2D cel-shaded, mỗi cảnh nhiều cú máy, tự bố cục cho cả 16:9 và 9:16 (useSize).
// Mốc cú máy bám theo chữ trong lời (q.cue / at) và theo nhịp câu (q.beat). Kịch bản: script.md.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C, FONT } from '../../kit/theme';
import { progress, tween } from '../../kit/ease';
import { Stage, useSize } from '../../kit/paper';
import { makeRoom, HutRoom, FloorMat, CastShadow, Rays, Motes, LampNight } from '../../kit/room';
import { DepthCam, Layer, BigHand, BowlCloseup, MatCloseup, useTalk } from '../../kit/shot';
import { Land } from '../../kit/outdoor';
import { OilLamp, BambooBed, BanyanTree, HutExterior, Altar } from '../../kit/sets';
import { Cuts, at, cam, Glow } from '../../kit/cuts';
import { Forest, Mieu, ChanTinh, GoldBow, HeadTray, PalaceHall, hallLayout, Eagle, StormSky } from '../../kit/legend';
import { Person, PersonHead, LyingPerson, LOOK, type Role, type Face } from '../../characters/Person';
import { Cel, SceneLight, useLighting } from '../../characters/Cel';
import { Outro, BlackPaper } from '../../kit/cards';
import { DarkBackdrop, makeMoDau } from '../ly-thong-1/cinematic';
import type { SceneProps } from '../../kit/track';

// ---------------------------------------------------------------- dùng chung trong tập
const roomOf = (size: { W: number; H: number; vertical: boolean }) => makeRoom(size, size.vertical ? { back: [200, 420, 880, 1060] } : { back: [440, 150, 1480, 760] });

/** Cận mặt: hậu cảnh nhoè + đầu cận (PersonHead) + ánh đèn. */
export const CloseUp: React.FC<{ f0: number; f1: number; bg: React.ReactNode; role?: Role; face: Face; look?: [number, number]; facing?: 'left' | 'right'; yaw?: number;
  tears?: boolean; talk?: number; light?: 'left' | 'right'; kind?: 'lamp' | 'day' | 'dusk' | 'moon' | 'halo'; over?: React.ReactNode; dx?: number; z?: [number, number] }> = ({
  f0, f1, bg, role = 'lyThong', face, look, facing = 'left', yaw = 20, tears, talk, light = 'left', kind = 'lamp', over, dx = 0, z = [1.0, 1.06] }) => {
  const { W, H, vertical: V } = useSize();
  return (
    <Stage><SceneLight side={light === 'left' ? -1 : 1} kind={kind} k={0.9}>
      <DepthCam keys={cam(f0, f1, z[0], z[1], W / 2, H / 2)} handheld={0.6}>
        <Layer depth={0.4} blur={12}>{bg}</Layer>
        <Layer><PersonHead x={(V ? 540 : 900) + dx} y={V ? 860 : 500} size={V ? 4.4 : 4.8} role={role} view="threeQuarter" facing={facing} yaw={yaw} face={face} look={look} tears={tears} talk={talk} light={light} lit={0.7} /></Layer>
        {over}
      </DepthCam>
    </SceneLight></Stage>
  );
};

/** Hồi ức mờ như ảnh cũ: vùng elip mềm, ngả nâu sepia. */
export const Memory: React.FC<{ cx: number; cy: number; rx: number; ry: number; k: number; children: React.ReactNode }> = ({ cx, cy, rx, ry, k, children }) => {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const { W, H } = useSize();
  if (k <= 0) return null;
  return (
    <g opacity={k}>
      <defs>
        <radialGradient id={`mg${id}`}><stop offset="0.55" stopColor="#fff" /><stop offset="1" stopColor="#000" /></radialGradient>
        <mask id={`mm${id}`} maskUnits="userSpaceOnUse" x={cx - rx} y={cy - ry} width={rx * 2} height={ry * 2}><ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#mg${id})`} /></mask>
      </defs>
      <g mask={`url(#mm${id})`}>
        <rect x={0} y={0} width={W} height={H} fill="#B89A6E" />
        {children}
        <rect x={0} y={0} width={W} height={H} fill="#C9A06A" opacity={0.45} style={{ mixBlendMode: 'multiply' }} />
      </g>
    </g>
  );
};

/** Thạch Sanh đeo cung vàng sau lưng (vẽ cung trước người để nằm sau lưng). */
export const TSBow: React.FC<{ x: number; y: number; s: number; facing?: 'left' | 'right' | 'front'; holding?: 'head' | 'axe' | 'none'; pose?: 'stand' | 'walk'; view?: 'front' | 'threeQuarter' | 'profile' | 'back'; halo?: number; face?: Face }> = ({ x, y, s, facing = 'left', holding = 'none', pose = 'stand', view = 'threeQuarter', halo = 0.8, face = 'calm' }) => (
  <g>
    <GoldBow x={x + (facing === 'left' ? 30 : -30) * s} y={y - 250 * s} s={0.5 * s} rot={facing === 'left' ? 22 : -22} glint={0.8} />
    <Person x={x} y={y} size={s} role="thachSanh" pose={pose} holding={holding} view={view} facing={facing} halo={halo} face={face} />
  </g>
);

/** Phướn vàng triều đình có rồng (cắm trước miếu: con vật "của vua"). */
export const RoyalBanner: React.FC<{ x: number; y: number; s?: number; flip?: boolean }> = ({ x, y, s = 1, flip }) => {
  const f = useCurrentFrame(); const w = Math.sin(f / 12) * 8;
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
      <path d="M 0,0 L 0,-520" stroke={C.ink} strokeWidth={10} /><path d="M 0,0 L 0,-520" stroke="#6B4630" strokeWidth={5} />
      <path d={`M 0,-510 L 150,${-500 + w * 0.3} L 140,${-300 + w} L 110,${-320 + w} L 90,${-280 + w} L 0,-300 Z`} fill="#D6A14A" stroke={C.ink} strokeWidth={3.5} strokeLinejoin="round" />
      <circle cx={72} cy={-410 + w * 0.6} r={42} fill={C.son} stroke={C.ink} strokeWidth={3} />
      <circle cx={72} cy={-410 + w * 0.6} r={24} fill="#F2CE6A" stroke={C.ink} strokeWidth={2.5} />
      {Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return <path key={i} d={`M ${72 + Math.cos(a) * 46},${-410 + w * 0.6 + Math.sin(a) * 46} l ${Math.cos(a) * 14},${Math.sin(a) * 14}`} stroke={C.son} strokeWidth={5} strokeLinecap="round" />; })}
      <path d={`M 4,-500 L 146,${-490 + w * 0.3}`} stroke={C.son} strokeWidth={7} />
      <circle cx={0} cy={-526} r={10} fill={C.son} stroke={C.ink} strokeWidth={3} />
    </g>
  );
};

// =====================================================================================================
// 0. Mở đầu (dùng chung với tập 1, đổi tên tập)
// =====================================================================================================
export const MoDau2 = makeMoDau('Tập 2 – Miếu chằn tinh');

// =====================================================================================================
// 1. Hồi tưởng các năm: đoàn người đưa thân nhân vào miếu lúc chiều tà → anh bán cá, ông lão giữ đình → cửa miếu đóng sập
// =====================================================================================================
export const HoiTuongC: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const hz = V ? 980 : 560; const gy = V ? 1480 : 950;
  const s2 = q.beat(1) - 4; const old = Math.round((q.beat(1) + q.beat(2)) / 2) - 4; const s3 = at(q, 'Hơn', -4) ?? q.beat(2) - 4;
  const sepia = <rect x={-400} y={-400} width={W + 800} height={H + 800} fill="#C9A06A" opacity={0.32} style={{ mixBlendMode: 'multiply' }} />;
  const slam = progress(f, s3 + 10, 7, 'power3.in');
  return (
    <Cuts shots={[
      [0, (
        <Stage><SceneLight side={1} kind="dusk" k={0.9}>
          <DepthCam keys={cam(0, s2, 1.0, 1.05, W / 2, H / 2)}>
            <Layer depth={0.3} blur={3}><Land time="dusk" horizon={hz} ground="earth" hedge={false} /><Forest y={hz + 40} seed={2} h={V ? 360 : 300} /></Layer>
            <Layer depth={0.6} blur={1}><Mieu x={V ? W * 0.66 : W * 0.74} y={hz + 140} size={V ? 0.42 : 0.5} night={false} doorOpen={1} /></Layer>
            <Layer>
              {/* đoàn người đi vào miếu: mẹ khóc, người cha cúi đầu, người bị nộp đi giữa */}
              {[['danNu', 'cry', 'wipe'], ['dan', 'sad', 'down'], ['danGia', 'sad', 'down']].map(([r, fc, ar], i) => (
                <Person key={i} x={tween(f, 0, s2, (V ? 120 : 260) + i * (V ? 150 : 200), (V ? 360 : 760) + i * (V ? 150 : 200))} y={gy - 40 - i * 16} size={V ? 0.95 : 0.9}
                  role={r as Role} pose="walk" walkPhase={i * 7} view="profile" facing="right" face={fc as Face} arms={ar as 'down'} />
              ))}
            </Layer>
            {/* cậu bé Lý Thông đứng bên đường nhìn theo (tiền cảnh) */}
            <Layer depth={1.25} blur={4}><Person x={V ? 150 : 170} y={V ? 1900 : 1150} size={V ? 1.9 : 1.7} role="lyThongYoung" view="profile" facing="right" face="sad" /></Layer>
            {sepia}
            <Motes box={[0, hz - 300, W, gy]} n={16} k={0.35} />
          </DepthCam>
        </SceneLight></Stage>
      )],
      [s2, (
        <Stage><SceneLight side={1} kind="dusk" k={0.9}>
          <DepthCam keys={cam(s2, s3, 1.0, 1.08, W / 2, H / 2 + 40)}>
            <Layer depth={0.3} blur={6}><Land time="dusk" horizon={hz - 200} ground="earth" hedge={false} /><Forest y={hz - 160} seed={5} /></Layer>
            <Layer><Mieu x={W / 2} y={gy + 60} size={V ? 1.05 : 1.15} night={false} doorOpen={1} /></Layer>
            <Layer>
              {f < old
                ? <Person x={W / 2 - (V ? 60 : 80)} y={gy + 120 - tween(f, s2, old, 0, 30)} size={V ? 1.15 : 1.05} role="dan" holding="baskets" view="back" facing="right" pose="walk" />
                : <Person x={W / 2 + (V ? 40 : 60)} y={gy + 120 - tween(f, old, s3, 0, 30)} size={V ? 1.1 : 1.0} role="danGia" holding="cane" view="back" facing="left" pose="walk" />}
            </Layer>
            {sepia}
          </DepthCam>
        </SceneLight></Stage>
      )],
      [s3, (
        <Stage><SceneLight side={-1} kind="moon" k={0.7}>
          <DepthCam keys={cam(s3, q.end, 1.15, 1.22, W / 2, H / 2 + (V ? 60 : 40))} handheld={slam > 0.9 && f < s3 + 30 ? 3 : 0.4}>
            <Layer depth={0.3} blur={6}><Land time="night" horizon={hz - 200} ground="earth" hedge={false} sun={null} /><Forest y={hz - 160} night seed={5} /></Layer>
            <Layer><Mieu x={W / 2} y={gy + 60} size={V ? 1.05 : 1.15} night doorOpen={1 - slam} /></Layer>
            <LampNight lights={[[W / 2, gy - 200, V ? 700 : 900, 0.6]]} dark={0.55} />
          </DepthCam>
        </SceneLight></Stage>
      )],
    ]} />
  );
};

// =====================================================================================================
// 2. Đêm, mẹ nắm chặt tay con bên đèn → cận hai bàn tay → cận mặt Lý Thông
// =====================================================================================================
export const DemMeConC: React.FC<SceneProps> = ({ sc, q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const talk = useTalk(sc, q);
  const room = roomOf(size);
  const lp = room.floor(V ? 0.05 : 0.02, V ? 0.6 : 0.56); const lampS = lp.s * 1.05; const lampXY: [number, number] = [lp.x + 34 * lampS, lp.y - 104 * lampS];
  const me = room.floor(V ? -0.42 : -0.32, V ? 0.7 : 0.66); const lt = room.floor(V ? 0.42 : 0.32, V ? 0.7 : 0.66);
  const s2 = at(q, 'Con', -4) ?? q.beat(1) - 4; const s3 = q.beat(2) - 3; const s4 = q.beat(3) - 3;
  const inside = (
    <>
      <HutRoom room={room} night window="left" />
      <FloorMat room={room} xn={[-0.7, 0.7]} z={V ? [0.62, 0.78] : [0.58, 0.74]} />
      <CastShadow room={room} foot={[me.x, me.y]} light={lampXY} h={300 * me.s} w={150 * me.s} k={0.45} lampH={40} />
      <CastShadow room={room} foot={[lt.x, lt.y]} light={lampXY} h={320 * lt.s} w={160 * lt.s} k={0.45} lampH={40} />
      <Person x={me.x} y={me.y} size={me.s} role="me" pose="sit" arms="reach" view="threeQuarter" facing="right" face="sad" talk={f < q.beat(2) ? talk : 0} tears />
      <Person x={lt.x} y={lt.y} size={lt.s} role="lyThong" pose="sit" arms="lap" view="threeQuarter" facing="left" face="sad" look={[-0.6, 0.4]} />
      <OilLamp x={lp.x} y={lp.y} size={lampS} />
    </>
  );
  const warm = <LampNight lights={[[lampXY[0], lampXY[1], V ? 760 : 900, 1]]} dark={0.62} />;
  return (
    <Cuts shots={[
      [0, (
        <Stage><SceneLight x={lampXY[0]} kind="lamp" k={1}>
          <DepthCam keys={cam(0, s2, 1.15, 1.3, lp.x, lp.y - 180 * lp.s)}>
            <Layer>{inside}</Layer>{warm}
            <Motes box={[lampXY[0] - 300, lampXY[1] - 300, lampXY[0] + 300, lampXY[1] + 100]} n={14} k={0.4} />
          </DepthCam>
        </SceneLight></Stage>
      )],
      [s2, (
        // cận hai bàn tay: tay mẹ gầy nhăn nắm chặt tay con
        <Stage><SceneLight side={1} kind="lamp" k={1}>
          <DepthCam keys={cam(s2, s3, 1.05, 1.12, W / 2, H / 2)}>
            <Layer depth={0.5} blur={10}><DarkBackdrop warm={[W * 0.7, H * 0.3, V ? 900 : 1100]} /></Layer>
            <Layer>
              <BigHand x={W / 2 + (V ? 120 : 200)} y={V ? 1080 : 600} s={V ? 1.2 : 1.3} rot={-70} pose="open" sleeve={LOOK.lyThong.robe} thin />
              <BigHand x={W / 2 - (V ? 60 : 90) + Math.sin(f / 3) * 1.5} y={V ? 1020 : 560} s={V ? 1.15 : 1.25} rot={64} pose="grip" sleeve={LOOK.me.robe} thin flip />
            </Layer>
            <LampNight lights={[[W * 0.75, H * 0.2, W, 1]]} dark={0.45} />
          </DepthCam>
        </SceneLight></Stage>
      )],
      [s3, <CloseUp f0={s3} f1={s4} bg={<>{inside}{warm}</>} face="sad" look={[-0.7, 0.5]} facing="left" light="left" />],
      [s4, <CloseUp f0={s4} f1={q.end} bg={<>{inside}{warm}</>} face="fear" look={[0, 0.2]} facing="left" yaw={10} light="left" z={[1.08, 1.16]} />],
    ]} />
  );
};

// =====================================================================================================
// 3. Một mình ngoài vườn đêm, đi đi lại lại → cận lá thư để lại cho mẹ → nghĩ đến mẹ một mình ho → xé thư
// =====================================================================================================
const Letter: React.FC<{ x: number; y: number; s: number; tear?: number }> = ({ x, y, s, tear = 0 }) => {
  const Lg = useLighting(x);
  const half = (sd: number) => (
    <g transform={`translate(${sd * tear * 120},${tear * 30}) rotate(${sd * tear * 14})`}>
      <clipPath id={`lt${sd}`}><path d={sd < 0 ? 'M -260,-340 L 6,-340 L -14,-200 L 10,-60 L -12,80 L 8,220 L -4,340 L -260,340 Z' : 'M 6,-340 L 260,-340 L 260,340 L -4,340 L 8,220 L -12,80 L 10,-60 L -14,-200 Z'} /></clipPath>
      <g clipPath={`url(#lt${sd})`}>
        <Cel d="M -250,-330 L 250,-334 L 256,330 L -246,334 Z" fill="#E7DABB" light={Lg} off={12} />
        <text x={-200} y={-240} fontFamily={FONT.bodyItalic} fontSize={44} fill="#3A2A20">Mẹ ơi,</text>
        {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M -200,${-170 + i * 52} q 60,-6 120,0 t 120,0 t ${100 + (i % 3) * 30},0`} stroke="#3A2A20" strokeWidth={4} fill="none" opacity={0.75} />)}
        <text x={60} y={300} fontFamily={FONT.bodyItalic} fontSize={38} fill="#3A2A20">con Thông</text>
      </g>
    </g>
  );
  return <g transform={`translate(${x},${y}) scale(${s})`}>{half(-1)}{half(1)}</g>;
};
export const LyThongMinhC: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const hz = V ? 1040 : 600; const gy = V ? 1500 : 960;
  const s2 = at(q, 'viết', -6) ?? q.beat(2) - 4; const s3 = at(q, 'Rồi', -4) ?? q.beat(3) - 4; const s4 = at(q, 'xé', -10) ?? q.beat(4) - 6;
  const pace = Math.sin(f / 34);
  const night = (
    <>
      <Land time="night" horizon={hz} ground="yard" sun={V ? [W * 0.78, 360] : [W * 0.82, 160]} />
      <HutExterior x={V ? W * 0.7 : W * 0.72} y={gy - 60} size={V ? 0.9 : 1.0} night doorGlow={0.5} surround={false} />
    </>
  );
  return (
    <Cuts shots={[
      [0, (
        <Stage><SceneLight side={1} kind="moon" k={0.8}>
          <DepthCam keys={cam(0, s2, 1.0, 1.06, W / 2, H / 2)}>
            <Layer depth={0.5} blur={2}>{night}</Layer>
            <Layer><Person x={(V ? W * 0.36 : W * 0.36) + pace * (V ? 160 : 260)} y={gy + 40} size={V ? 1.15 : 1.05} role="lyThong" pose="walk" walkPhase={0} view="profile" facing={Math.cos(f / 34) >= 0 ? 'right' : 'left'} holding="paper" face="sad" /></Layer>
            <LampNight lights={[[V ? W * 0.78 : W * 0.82, V ? 360 : 160, W, 0.7], [V ? W * 0.7 : W * 0.72, gy - 140, 300, 0.6]]} dark={0.5} tint="#0F1726" warm="#A9C2DE" flicker={false} />
          </DepthCam>
        </SceneLight></Stage>
      )],
      [s2, (
        <Stage><SceneLight side={1} kind="moon" k={0.9}>
          <DepthCam keys={cam(s2, s3, 1.0, 1.06, W / 2, H / 2)}>
            <Layer depth={0.5} blur={12}>{night}</Layer>
            <Layer><Letter x={W / 2} y={H / 2 + (V ? -80 : 0)} s={V ? 1.3 : 1.15} /></Layer>
            <LampNight lights={[[W * 0.8, H * 0.1, W, 0.9]]} dark={0.4} tint="#0F1726" warm="#C9D6E8" flicker={false} />
          </DepthCam>
        </SceneLight></Stage>
      )],
      [s3, (
        <CloseUp f0={s3} f1={s4} bg={night} face="sad" look={[0.6, -0.5]} facing="right" light="right" kind="moon" dx={V ? 0 : -260}
          over={(
            <Memory cx={V ? W * 0.5 : W * 0.74} cy={V ? 300 : H * 0.42} rx={V ? 440 : 420} ry={V ? 220 : 360} k={progress(f, s3 + 6, 24) * 0.9}>
              {/* mẹ một mình trên chõng, ho */}
              <g transform={`translate(${V ? W * 0.5 : W * 0.74},${V ? 400 : H * 0.42 + 170}) scale(${V ? 0.75 : 1.0})`}>
                <BambooBed x={0} y={0} />
                <LyingPerson x={-20} y={-70} size={0.95} cough={Math.max(0, Math.sin(f / 6))} />
              </g>
            </Memory>
          )} />
      )],
      [s4, (
        <Stage><SceneLight side={1} kind="moon" k={0.9}>
          <DepthCam keys={cam(s4, q.end, 1.06, 1.1, W / 2, H / 2)}>
            <Layer depth={0.5} blur={12}>{night}</Layer>
            <Layer><Letter x={W / 2} y={H / 2 + (V ? -80 : 0)} s={V ? 1.3 : 1.15} tear={progress(f, s4 + 12, 14, 'power2.out')} /></Layer>
            <LampNight lights={[[W * 0.8, H * 0.1, W, 0.9]]} dark={0.4} tint="#0F1726" warm="#C9D6E8" flicker={false} />
          </DepthCam>
        </SceneLight></Stage>
      )],
    ]} />
  );
};

// =====================================================================================================
// 4. Bữa cơm tối: Lý Thông nói dối, gắp thức ăn cho em → cận đũa run → cận mặt
// =====================================================================================================
export const BuaComToiC: React.FC<SceneProps> = ({ sc, q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const talk = useTalk(sc, q);
  const room = roomOf(size);
  const lp = room.floor(V ? 0.05 : 0.0, V ? 0.6 : 0.56); const lampS = lp.s * 1.05; const lampXY: [number, number] = [lp.x + 34 * lampS, lp.y - 104 * lampS];
  const ts = room.floor(V ? -0.45 : -0.36, V ? 0.68 : 0.64); const lt = room.floor(V ? 0.45 : 0.36, V ? 0.68 : 0.64); 
  const s2 = q.beat(1) - 3; const s3 = q.beat(2) - 3;
  const inside = (
    <>
      <HutRoom room={room} night window="left" />
      <FloorMat room={room} xn={[-0.7, 0.75]} z={V ? [0.58, 0.74] : [0.54, 0.7]} />
      <CastShadow room={room} foot={[lt.x, lt.y]} light={lampXY} h={320 * lt.s} w={160 * lt.s} k={0.45} lampH={40} />
      <Person x={ts.x} y={ts.y} size={ts.s * 0.95} role="thachSanh" pose="sit" holding="bowl" view="threeQuarter" facing="right" face="smile" halo={0.3} />
      <Person x={lt.x} y={lt.y} size={lt.s} role="lyThong" pose="sit" arms="offer" holding="bowl" view="threeQuarter" facing="left" face="sad" talk={f < q.beat(1) ? talk : 0} look={[-0.8, 0.3]} />
      <OilLamp x={lp.x} y={lp.y} size={lampS} />
    </>
  );
  const warm = <LampNight lights={[[lampXY[0], lampXY[1], V ? 760 : 900, 1]]} dark={0.6} />;
  return (
    <Cuts shots={[
      [0, (
        <Stage><SceneLight x={lampXY[0]} kind="lamp" k={1}>
          <DepthCam keys={cam(0, s2, 1.0, 1.08, W / 2, H / 2, (lt.x + ts.x) / 2, lt.y - 220 * lt.s)}>
            <Layer>{inside}</Layer>{warm}
          </DepthCam>
        </SceneLight></Stage>
      )],
      [s2, (
        <Stage><SceneLight side={1} kind="lamp" k={1}>
          <DepthCam keys={cam(s2, s3, 1.06, 1.12, W / 2, H / 2)}>
            <Layer><MatCloseup /></Layer>
            <Layer>
              <BowlCloseup x={W / 2 - (V ? 60 : 120)} y={V ? 1320 : 860} s={V ? 1.3 : 1.35} />
              {/* đôi đũa run trong tay */}
              <g transform={`rotate(${Math.sin(f * 1.7) * 1.6} ${W / 2 + 300} ${V ? 900 : 560})`}>
                <BigHand x={W / 2 + (V ? 330 : 440)} y={V ? 1000 : 560} s={V ? 1.1 : 1.2} rot={56} pose="pinch" sleeve={LOOK.lyThong.robe} thin flip />
                {[-6, 6].map((o) => <path key={o} d={`M ${W / 2 + (V ? 400 : 520) + o},${(V ? 950 : 500) + o} L ${W / 2 + (V ? 60 : 40) + o * 2},${(V ? 1180 : 760) + o}`} stroke="#5A3A20" strokeWidth={9} strokeLinecap="round" />)}
              </g>
            </Layer>
            <LampNight lights={[[W * 0.9, H * 0.15, W * 1.1, 1]]} dark={0.5} />
          </DepthCam>
        </SceneLight></Stage>
      )],
      [s3, <CloseUp f0={s3} f1={q.end} bg={<>{inside}{warm}</>} face="sad" look={[-0.5, 0.6]} facing="left" light="left" />],
    ]} />
  );
};

// =====================================================================================================
// 5. Thạch Sanh vác búa đi vào đêm, quầng sáng nhỏ dần (qua vai Lý Thông ở cửa) → Lý Thông đứng ở cửa rất lâu
// =====================================================================================================
const Doorway: React.FC<{ glow: number }> = ({ glow }) => {
  const { W, H, vertical: V } = useSize();
  const Lg = useLighting(W / 2);
  const dx = V ? 300 : 620; const top = V ? 520 : 140;
  return (
    <g>
      <Cel d={`M -400,-400 L ${W + 400},-400 L ${W + 400},${H + 400} L -400,${H + 400} Z M ${W / 2 - dx / 2},${top} L ${W / 2 - dx / 2},${H} L ${W / 2 + dx / 2},${H} L ${W / 2 + dx / 2},${top} Z`} fill="#3E3226" light={Lg} off={0} rimW={0} sw={0} />
      <rect x={W / 2 - dx / 2 - 30} y={top - 30} width={30} height={H} fill="#4A3426" stroke={C.ink} strokeWidth={3} />
      <rect x={W / 2 + dx / 2} y={top - 30} width={30} height={H} fill="#4A3426" stroke={C.ink} strokeWidth={3} />
      <rect x={W / 2 - dx / 2 - 40} y={top - 40} width={dx + 80} height={30} fill="#4A3426" stroke={C.ink} strokeWidth={3} />
      <Glow cx={W / 2} cy={H * 0.62} r={dx * 1.2} color="#FFB060" opacity={0.25 * glow} />
    </g>
  );
};
export const ThachSanhVacC: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const hz = V ? 1000 : 560; const s2 = q.beat(1) - 3;
  const t = progress(f, 0, s2 + 20, 'sine.inOut');
  const tsX = tween(f, 0, s2, V ? W * 0.52 : W * 0.58, V ? W * 0.62 : W * 0.7); const tsY = tween(f, 0, s2, V ? 1560 : 1000, hz + 70);
  const tsS = 1.0 - 0.72 * t;
  const outside = (
    <>
      <Land time="night" horizon={hz} ground="yard" sun={V ? [W * 0.2, 420] : [W * 0.18, 150]} />
      <Forest y={hz + 30} night seed={3} h={V ? 380 : 320} />
    </>
  );
  return (
    <Cuts shots={[
      [0, (
        <Stage><SceneLight x={tsX} kind="halo" k={0.9}>
          <DepthCam keys={cam(0, s2, 1.0, 1.04, W / 2, H / 2)}>
            <Layer depth={0.4} blur={2}>{outside}</Layer>
            <Layer><Glow cx={tsX} cy={tsY - 200 * tsS} r={420 * tsS + 60} color="#FFD27A" opacity={0.6} />
              <Person x={tsX} y={tsY} size={tsS} role="thachSanh" pose="walk" holding="axe" view="back" facing="right" halo={0.9} /></Layer>
            <LampNight lights={[[tsX, tsY - 200 * tsS, 500 * tsS + 120, 1], [W * 0.2, 300, 600, 0.4]]} dark={0.62} warm="#FFD27A" flicker={false} />
            {/* qua vai Lý Thông đứng ở cửa (tiền cảnh, nhoè) */}
            <Layer depth={1.3} blur={6}><Person x={V ? 200 : 360} y={V ? 2250 : 1500} size={V ? 3.0 : 2.8} role="lyThong" view="back" facing="right" /></Layer>
          </DepthCam>
        </SceneLight></Stage>
      )],
      [s2, (
        <Stage><SceneLight side={1} kind="lamp" k={0.8}>
          <DepthCam keys={cam(s2, q.end, 1.0, 1.08, W / 2, H / 2 + (V ? 120 : 80))}>
            <Layer depth={0.4} blur={8}><Land time="night" horizon={hz} ground="yard" sun={null} /></Layer>
            <Layer><Doorway glow={1} /></Layer>
            <Layer><Person x={W / 2} y={V ? 1700 : 1100} size={V ? 1.6 : 1.45} role="lyThong" view="threeQuarter" facing="left" yaw={30} face="sad" look={[-0.8, -0.2]} arms="hold" /></Layer>
            {/* ánh vàng ngoài sân nhạt dần trên mặt */}
            <LampNight lights={[[W / 2 - (V ? 200 : 400), V ? 900 : 400, 700, 1 - progress(f, s2, q.end - s2)], [W / 2, V ? 1300 : 700, 600, 0.6]]} dark={0.6} warm="#FFC86A" flicker={false} />
          </DepthCam>
        </SceneLight></Stage>
      )],
    ]} />
  );
};

// =====================================================================================================
// 6. Lý Thông quỳ cả đêm trước bàn thờ ↔ bóng chằn tinh và Thạch Sanh giao chiến trên tường miếu → cận mặt cầu nguyện
// =====================================================================================================
export const LyThongQuyC: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const room = roomOf(size);
  const alt = room.floor(V ? 0.4 : 0.42, 0.98); const kn = room.floor(V ? -0.2 : -0.1, V ? 0.72 : 0.66);
  const glow: [number, number] = [alt.x, alt.y - 260 * alt.s];
  const s2 = at(q, 'xin', -2) ?? q.beat(0) + 50; const s3 = q.beat(1) - 3;
  const fight = f - s2; const lunge = 0.5 + 0.5 * Math.sin(fight / 5);
  const torch = 0.85 + 0.15 * Math.sin(f / 2.3) + 0.08 * Math.sin(f / 1.1);
  const shrine = (
    <>
      <HutRoom room={room} window="left" props={false} night />
      <Altar x={alt.x} y={alt.y} size={alt.s * 1.25} />
      <Person x={kn.x} y={kn.y} size={kn.s * 1.05} role="lyThong" pose="kneel" arms="pray" view="profile" facing="right" face="closed" />
    </>
  );
  const dim = <LampNight lights={[[glow[0], glow[1], V ? 600 : 700, 1]]} dark={0.66} warm="#FFB86A" />;
  return (
    <Cuts shots={[
      [0, (
        <Stage><SceneLight x={glow[0]} kind="lamp" k={0.9}>
          <DepthCam keys={cam(0, s2, 1.1, 1.18, (kn.x + alt.x) / 2, kn.y - 200 * kn.s)}>
            <Layer>{shrine}</Layer>{dim}
            <Motes box={[glow[0] - 300, glow[1] - 400, glow[0] + 300, glow[1]]} n={16} k={0.4} />
          </DepthCam>
        </SceneLight></Stage>
      )],
      [s2, (
        // vách miếu dưới đuốc: bóng chằn tinh chồm tới, bóng Thạch Sanh vung búa
        <Stage><SceneLight side={-1} kind="lamp" k={0.6}>
          <DepthCam keys={cam(s2, s3, 1.0, 1.06, W / 2, H / 2)} handheld={1.5}>
            <Layer>
              <rect x={-400} y={-400} width={W + 800} height={H + 800} fill="#6A5A48" />
              {Array.from({ length: 14 }, (_, r) => <path key={r} d={`M -400,${r * 150 - 100} L ${W + 400},${r * 150 - 100}`} stroke="#4A3E32" strokeWidth={3} />)}
              {Array.from({ length: 14 }, (_, r) => Array.from({ length: 10 }, (_, c) => <path key={`${r}-${c}`} d={`M ${c * 240 + (r % 2) * 120 - 200},${r * 150 - 100} l 0,150`} stroke="#4A3E32" strokeWidth={3} />))}
              <g opacity={0.9}>
                <ChanTinh x={V ? W * 0.62 : W * 0.6} y={V ? 1700 : 1050} size={V ? 1.3 : 1.05} lunge={lunge} silhouette color="#15100C" flip />
                <g style={{ filter: 'brightness(0)' }} opacity={0.88}><Person x={(V ? W * 0.3 : W * 0.34) - lunge * 30} y={V ? 1700 : 1050} size={V ? 2.2 : 1.9} role="thachSanh" holding="axe" arms={lunge > 0.5 ? 'chop' : 'fist'} view="profile" facing="right" /></g>
              </g>
            </Layer>
            <LampNight lights={[[W * 0.15, H * 0.75, (V ? 1300 : 1500) * torch, 1]]} dark={0.55} warm="#FF9A4A" flicker />
          </DepthCam>
        </SceneLight></Stage>
      )],
      [s3, <CloseUp f0={s3} f1={q.end} bg={<>{shrine}{dim}</>} face="cry" facing="right" light="right" look={[0.2, -0.3]} tears />],
    ]} />
  );
};

// =====================================================================================================
// 7. Rạng sáng, tiếng gọi và gõ cửa → mẹ con ôm nhau quỳ lạy → cận mặt sợ hãi
// =====================================================================================================
export const GaGayCoC: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const room = roomOf(size);
  const s2 = at(q, 'Mẹ', -4) ?? q.beat(1) - 4; const s3 = q.beat(2) - 3;
  const knocks = [14, 22, 30, 52, 60, 68];
  const shake = knocks.reduce((a, k) => a + (f >= k && f < k + 5 ? Math.sin((f - k) * 2.4) * 4 : 0), 0);
  const me = room.floor(V ? -0.3 : -0.25, V ? 0.74 : 0.7); const lt = room.floor(V ? 0.1 : 0.05, V ? 0.74 : 0.7);
  const inside = (
    <>
      <HutRoom room={room} window="left" dawn={0.6} />
      <Person x={me.x} y={me.y} size={me.s} role="me" pose="kneel" arms="embrace" view="threeQuarter" facing="right" face="fear" />
      <Person x={lt.x} y={lt.y} size={lt.s} role="lyThong" pose="kneel" arms="pray" view="threeQuarter" facing="right" face="fear" look={[1, -0.2]} />
    </>
  );
  const cold = <LampNight lights={[[W * 0.85, H * 0.45, V ? 900 : 1000, 0.9]]} dark={0.55} tint="#1A2232" warm="#B8C8DE" flicker={false} />;
  return (
    <Cuts shots={[
      [0, (
        // cửa gỗ cài then từ bên trong; khe cửa sáng mờ, bóng người đứng ngoài; cửa rung theo tiếng gõ
        <Stage><SceneLight side={1} kind="dusk" k={0.8}>
          <DepthCam keys={cam(0, s2, 1.0, 1.06, W / 2, H / 2)}>
            <Layer>
              <rect x={-400} y={-400} width={W + 800} height={H + 800} fill="#2A2420" />
              <g transform={`translate(${shake},0)`}>
                <rect x={W / 2 - (V ? 260 : 300)} y={V ? 300 : 40} width={V ? 520 : 600} height={V ? 1500 : 1000} fill="#5A4030" stroke={C.ink} strokeWidth={5} />
                {Array.from({ length: 6 }, (_, i) => <rect key={i} x={W / 2 - (V ? 250 : 290) + i * (V ? 86 : 100)} y={V ? 310 : 50} width={V ? 6 : 7} height={V ? 1480 : 980} fill="#E8D4A8" opacity={0.55} />)}
                <rect x={W / 2 - (V ? 290 : 330)} y={V ? 1000 : 520} width={V ? 580 : 660} height={34} fill="#3A2A1E" stroke={C.ink} strokeWidth={4} />
                {/* bóng người ngoài cửa */}
                <g opacity={0.45} style={{ filter: 'brightness(0)' }}><Person x={W / 2 + (V ? 40 : 60)} y={V ? 1760 : 1060} size={V ? 2.4 : 1.9} role="thachSanh" view="front" /></g>
              </g>
            </Layer>
            <LampNight lights={[[W / 2, H / 2, V ? 900 : 800, 0.7]]} dark={0.45} tint="#1A2232" warm="#D8C8A8" flicker={false} />
          </DepthCam>
        </SceneLight></Stage>
      )],
      [s2, (
        <Stage><SceneLight side={1} kind="dusk" k={0.8}>
          <DepthCam keys={cam(s2, s3, 1.35, 1.45, (me.x + lt.x) / 2, me.y - 180 * me.s)} handheld={0.8}>
            <Layer>{inside}</Layer>{cold}
          </DepthCam>
        </SceneLight></Stage>
      )],
      [s3, <CloseUp f0={s3} f1={q.end} bg={<>{inside}{cold}</>} face="fear" facing="right" light="right" kind="moon" look={[1, 0]} />],
    ]} />
  );
};

// =====================================================================================================
// 8. Thạch Sanh đứng ở cửa, xách đầu chằn tinh, đeo cung vàng, quầng sáng rực → cận cung vàng → cận mặt Lý Thông
// =====================================================================================================
export const ThachSanhDungC: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const s2 = at(q, 'cung', -8) ?? q.beat(0) + 70; const s3 = q.beat(1) - 3;
  const open = progress(f, 4, 22, 'power2.out');
  const ts = (
    <TSBow x={W / 2} y={V ? 1640 : 990} s={V ? 1.45 : 1.2} facing="left" holding="head" view="front" halo={1} />
  );
  return (
    <Cuts shots={[
      [0, (
        <Stage><SceneLight x={W / 2} kind="halo" k={1}>
          <DepthCam keys={cam(0, s2, 1.0, 1.06, W / 2, H / 2)}>
            <Layer depth={0.4} blur={8}><Land time="dawn" horizon={V ? 1100 : 640} ground="yard" /></Layer>
            <Layer><Glow cx={W / 2} cy={H * 0.55} r={V ? 700 : 760} color="#FFE6A8" opacity={0.7 * open} />{ts}</Layer>
            {/* hai cánh cửa mở dần (tiền cảnh) */}
            <Layer depth={1.2} blur={2}>
              <rect x={-400} y={-400} width={W + 800} height={H + 800} fill="#241C16" mask="url(#tsdoor)" />
              <defs><mask id="tsdoor" maskUnits="userSpaceOnUse" x={-400} y={-400} width={W + 800} height={H + 800}>
                <rect x={-400} y={-400} width={W + 800} height={H + 800} fill="#fff" />
                <rect x={W / 2 - (V ? 330 : 420) * open} y={V ? 260 : 20} width={(V ? 660 : 840) * open} height={H} fill="#000" />
              </mask></defs>
            </Layer>
          </DepthCam>
        </SceneLight></Stage>
      )],
      [s2, (
        <Stage><SceneLight side={1} kind="halo" k={1}>
          <DepthCam keys={cam(s2, s3, 1.0, 1.1, W / 2, H / 2)}>
            <Layer depth={0.5} blur={12}><Land time="dawn" horizon={V ? 1100 : 640} ground="yard" /></Layer>
            <Glow cx={W / 2} cy={H / 2} r={V ? 700 : 600} color="#FFE6A8" opacity={0.7} />
            <Layer><GoldBow x={W / 2} y={H / 2} s={V ? 2.4 : 1.7} rot={-28} glint={1} /></Layer>
          </DepthCam>
        </SceneLight></Stage>
      )],
      [s3, <CloseUp f0={s3} f1={q.end} bg={<><rect x={-400} y={-400} width={W + 800} height={H + 800} fill="#2A2420" /><Glow cx={W * 0.8} cy={H * 0.4} r={900} color="#FFD27A" opacity={0.8} /></>} face="sad" facing="right" light="right" kind="halo" look={[0.8, -0.2]} />],
    ]} />
  );
};

// =====================================================================================================
// 9. Lý Thông nắm vai em, bảo trốn đi → cận mặt nói với người xem → miếu có phướn vua (con vật của ai?) → cận mặt sợ
// =====================================================================================================
export const LyThongNamC: React.FC<SceneProps> = ({ sc, q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const talk = useTalk(sc, q);
  const hz = V ? 1040 : 600; const gy = V ? 1560 : 1000;
  const s2 = q.beat(1) - 3; const s3 = q.beat(2) - 3; const s4 = q.beat(3) - 3;
  const yard = <Land time="dawn" horizon={hz} ground="yard" />;
  return (
    <Cuts shots={[
      [0, (
        <Stage><SceneLight side={1} kind="dusk" k={0.9}>
          <DepthCam keys={cam(0, s2, 1.25, 1.35, W / 2, gy - (V ? 420 : 340))} handheld={1}>
            <Layer depth={0.4} blur={6}>{yard}<HutExterior x={V ? W * 0.2 : W * 0.18} y={gy - 60} size={V ? 0.9 : 1.0} surround={false} /></Layer>
            <Layer>
              <TSBow x={W / 2 + (V ? 170 : 200)} y={gy} s={V ? 1.15 : 1.1} facing="left" halo={0.7} />
              <Person x={W / 2 - (V ? 170 : 200)} y={gy} size={V ? 1.15 : 1.1} role="lyThong" arms="reach" view="threeQuarter" facing="right" face="fear" talk={f < q.beat(1) ? talk : 0} />
            </Layer>
          </DepthCam>
        </SceneLight></Stage>
      )],
      [s2, <CloseUp f0={s2} f1={s3} bg={yard} face="stern" facing="left" light="right" kind="dusk" look={[0, 0]} yaw={12} talk={talk} />],
      [s3, (
        <Stage><SceneLight side={-1} kind="moon" k={0.7}>
          <DepthCam keys={cam(s3, s4, 1.0, 1.14, W / 2, H / 2 + 40)}>
            <Layer depth={0.3} blur={6}><Land time="night" horizon={hz - 200} ground="earth" hedge={false} sun={null} /><Forest y={hz - 160} night seed={4} /></Layer>
            <Layer>
              <Mieu x={W / 2} y={gy + 40} size={V ? 1.0 : 1.1} night doorOpen={1} />
              {/* đôi mắt vàng trong lòng miếu tối */}
              {[-1, 1].map((sd) => <circle key={sd} cx={W / 2 + sd * (V ? 26 : 30)} cy={gy + 40 - (V ? 200 : 220)} r={V ? 9 : 10} fill="#F2D46A" opacity={0.6 + 0.4 * Math.sin(f / 6)} />)}
              <RoyalBanner x={W / 2 - (V ? 380 : 560)} y={gy + 60} s={V ? 1.0 : 1.1} />
              <RoyalBanner x={W / 2 + (V ? 380 : 560)} y={gy + 60} s={V ? 1.0 : 1.1} flip />
            </Layer>
            <LampNight lights={[[W / 2, gy - 300, V ? 900 : 1200, 0.6]]} dark={0.5} />
          </DepthCam>
        </SceneLight></Stage>
      )],
      [s4, <CloseUp f0={s4} f1={q.end} bg={yard} face="fear" facing="left" light="right" kind="dusk" look={[-0.4, 0.3]} z={[1.08, 1.18]} />],
    ]} />
  );
};

// =====================================================================================================
// 10. Thạch Sanh lủi thủi về gốc đa, Lý Thông nhìn theo → cận mặt
// =====================================================================================================
export const ThachSanhLuiC: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const hz = V ? 1000 : 580; const gy = V ? 1420 : 930; const s2 = q.beat(1) - 3;
  const field = (
    <>
      <Land time="dawn" horizon={hz} ground="field" />
      <BanyanTree x={V ? W * 0.72 : W * 0.74} y={gy - 40} size={V ? 0.75 : 0.85} sun={1} />
    </>
  );
  return (
    <Cuts shots={[
      [0, (
        <Stage><SceneLight side={1} kind="dusk" k={0.9}>
          <DepthCam keys={cam(0, s2, 1.0, 1.05, W / 2, H / 2)}>
            <Layer depth={0.5} blur={1}>{field}</Layer>
            <Layer><TSBow x={tween(f, 0, s2 + 30, V ? W * 0.4 : W * 0.42, V ? W * 0.6 : W * 0.62)} y={gy} s={V ? 0.75 : 0.7} facing="right" pose="walk" view="profile" halo={0.7} face="sad" /></Layer>
            <Layer depth={1.3} blur={5}><Person x={V ? 170 : 260} y={V ? 2100 : 1360} size={V ? 2.6 : 2.4} role="lyThong" view="back" facing="right" /></Layer>
          </DepthCam>
        </SceneLight></Stage>
      )],
      [s2, <CloseUp f0={s2} f1={q.end} bg={field} face="sad" facing="right" light="right" kind="dusk" look={[0.8, -0.1]} />],
    ]} />
  );
};

// =====================================================================================================
// 11. Điện vua: Lý Thông quỳ dâng đầu chằn tinh giữa hai hàng giáo → cận lưỡi giáo trên gáy → cận mặt → toàn cảnh cúi gáy
// =====================================================================================================
export const Court: React.FC<{ lt?: 'kneel' | 'bow'; dark?: number; king?: 'sit' | 'laugh' | 'point'; quan?: boolean }> = ({ lt = 'kneel', dark = 0, king = 'sit', quan = false }) => {
  const f = useCurrentFrame();
  const { W, H, vertical: V } = useSize();
  const L = hallLayout(W, H, V);
  const k = L.floor(0, 0.08); const p = L.floor(0, 0.62);
  const guards = [0.22, 0.42, 0.66].flatMap((z) => [-1, 1].map((sd) => ({ ...L.floor(sd * 0.34, z), sd, z })));
  return (
    <g>
      <PalaceHall dark={dark} />
      <Person x={k.x} y={k.y} size={k.s * 0.95} role="vua" view="front" face={king === 'sit' ? 'stern' : 'smile'} arms={king === 'point' ? 'point' : king === 'laugh' ? 'shout' : 'hold'}
        talk={king === 'laugh' ? Math.max(0, Math.sin(f / 3.5)) * 0.8 : 0} />
      {guards.sort((a, b) => a.z - b.z).map((g, i) => <Person key={i} x={g.x} y={g.y} size={g.s * 0.9} role="linh" holding="spear" view="threeQuarter" facing={g.sd < 0 ? 'right' : 'left'} face="stern" />)}
      {!quan && (() => { const t = L.floor(0, 0.5); return <HeadTray x={t.x} y={t.y} s={t.s * 0.55} />; })()}
      <Person x={p.x} y={p.y + 70 * p.s} size={p.s} role={quan ? 'lyThongQuan' : 'lyThong'} pose={lt} view="back" facing="right" />
    </g>
  );
};
export const CungDienLyC: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const s2 = at(q, 'Nếu', -4) ?? q.beat(1) - 3; const s3 = q.beat(2) - 3; const s4 = q.beat(3) - 3;
  const L = hallLayout(W, H, V); const p = L.floor(0, 0.62);
  const torch = <LampNight lights={[[W * 0.2, H * 0.3, W * 0.7, 0.8], [W * 0.8, H * 0.3, W * 0.7, 0.8], [W / 2, L.hz, W * 0.5, 0.7]]} dark={0.42} />;
  const spear = progress(f, s2 + 4, 14, 'power3.out');
  return (
    <Cuts shots={[
      [0, (
        <Stage><SceneLight side={1} kind="lamp" k={0.8}>
          <DepthCam keys={cam(0, s2, 1.0, 1.06, W / 2, H / 2)}>
            <Layer><Court /></Layer>{torch}
          </DepthCam>
        </SceneLight></Stage>
      )],
      [s2, (
        // gáy cúi rạp, hai lưỡi giáo bắt chéo phía trên
        <Stage><SceneLight side={1} kind="lamp" k={0.9}>
          <DepthCam keys={cam(s2, s3, 2.1, 2.2, p.x, p.y - 150 * p.s)} handheld={0.6}>
            <Layer><Court lt="bow" /></Layer>
            {[-1, 1].map((sd) => {
              // mũi giáo dừng ngay trên gáy, cán chạy chéo lên ra ngoài khung
              const k = 1 - spear; const tx = p.x - sd * (30 - 260 * k) * p.s; const ty = p.y - (175 + 160 * k) * p.s;
              const ux = sd * 0.8; const uy = -0.6; const L2 = 900 * p.s;
              const nx = -uy; const ny = ux; const hw = 16 * p.s; const hl = 70 * p.s;
              return (
                <g key={sd}>
                  <path d={`M ${tx + ux * hl * 0.8},${ty + uy * hl * 0.8} L ${tx + ux * L2},${ty + uy * L2}`} stroke={C.ink} strokeWidth={14 * p.s} strokeLinecap="round" />
                  <path d={`M ${tx + ux * hl * 0.8},${ty + uy * hl * 0.8} L ${tx + ux * L2},${ty + uy * L2}`} stroke="#6B4630" strokeWidth={9 * p.s} strokeLinecap="round" />
                  <path d={`M ${tx},${ty} L ${tx + ux * hl + nx * hw},${ty + uy * hl + ny * hw} L ${tx + ux * hl * 0.85},${ty + uy * hl * 0.85} L ${tx + ux * hl - nx * hw},${ty + uy * hl - ny * hw} Z`} fill="#C8CCD0" stroke={C.ink} strokeWidth={3} strokeLinejoin="round" />
                  <path d={`M ${tx + ux * hl * 0.9},${ty + uy * hl * 0.9} l ${nx * 10 * p.s},${ny * 10 * p.s} M ${tx + ux * hl * 0.9},${ty + uy * hl * 0.9} l ${-nx * 10 * p.s},${-ny * 10 * p.s}`} stroke={C.son} strokeWidth={6 * p.s} strokeLinecap="round" />
                </g>
              );
            })}
            {torch}
          </DepthCam>
        </SceneLight></Stage>
      )],
      [s3, <CloseUp f0={s3} f1={s4} bg={<><Court />{torch}</>} face="fear" facing="left" light="right" look={[0, 0.7]} />],
      [s4, (
        <Stage><SceneLight side={1} kind="lamp" k={0.8}>
          <DepthCam keys={cam(s4, q.end, 1.5, 1.6, p.x, p.y - 260 * p.s)}>
            <Layer><Court lt="bow" /></Layer>{torch}
          </DepthCam>
        </SceneLight></Stage>
      )],
    ]} />
  );
};

// =====================================================================================================
// 12. Vua bật cười, phong Quận công → Lý Thông mặc áo quan đứng ngơ ngác → cận mặt
// =====================================================================================================
export const VuaBatCuoiC: React.FC<SceneProps> = ({ q }) => {
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const L = hallLayout(W, H, V); const k = L.floor(0, 0.08);
  const s2 = q.beat(1) - 3; const s3 = q.beat(2) - 3; const s4 = q.beat(3) - 3;
  const torch = <LampNight lights={[[W * 0.2, H * 0.3, W * 0.7, 0.9], [W * 0.8, H * 0.3, W * 0.7, 0.9], [W / 2, L.hz, W * 0.6, 0.9]]} dark={0.35} />;
  return (
    <Cuts shots={[
      [0, (
        <Stage><SceneLight side={1} kind="lamp" k={0.9}>
          <DepthCam keys={cam(0, s2, 2.4, 2.5, k.x, k.y - 220 * k.s)}>
            <Layer><Court king="laugh" /></Layer>{torch}
          </DepthCam>
        </SceneLight></Stage>
      )],
      [s2, (
        <Stage><SceneLight side={1} kind="lamp" k={0.9}>
          <DepthCam keys={cam(s2, s3, 1.0, 1.05, W / 2, H / 2)}>
            <Layer><Court king="point" /></Layer>{torch}
          </DepthCam>
        </SceneLight></Stage>
      )],
      [s3, (
        <Stage><SceneLight side={1} kind="lamp" k={0.9}>
          <DepthCam keys={cam(s3, s4, 1.0, 1.08, W / 2, H / 2 + 60)}>
            <Layer depth={0.5} blur={8}><PalaceHall /></Layer>
            <Layer>
              {[-1, 1].map((sd) => [0, 1].map((r) => <Person key={`${sd}${r}`} x={W / 2 + sd * ((V ? 280 : 420) + r * (V ? 170 : 230))} y={(V ? 1560 : 990) - r * 40} size={(V ? 1.25 : 1.2) - r * 0.12} role="quan" pose="bow" view="threeQuarter" facing={sd < 0 ? 'right' : 'left'} />))}
              <Person x={W / 2} y={V ? 1680 : 1080} size={V ? 1.35 : 1.25} role="lyThongQuan" view="front" face="fear" look={[0.4, 0]} arms="hold" />
            </Layer>
            {torch}
          </DepthCam>
        </SceneLight></Stage>
      )],
      [s4, <CloseUp f0={s4} f1={q.end} role="lyThongQuan" bg={<><PalaceHall />{torch}</>} face="sad" facing="left" light="right" look={[-0.3, 0.2]} />],
    ]} />
  );
};

// =====================================================================================================
// 13. Dinh quận công rộng: Lý Thông áo gấm ngồi một mình, mẹ bỡ ngỡ nhìn quanh → cận mặt trong tối
// =====================================================================================================
export const LyThongAoC: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const L = hallLayout(W, H, V); const c = L.floor(0.12, 0.5); const m = L.floor(-0.32, 0.42);
  const s2 = q.beat(1) - 3;
  const dim = <LampNight lights={[[c.x + 160 * c.s, c.y - 200 * c.s, V ? 560 : 640, 1], [m.x, m.y - 220 * m.s, V ? 360 : 420, 0.55]]} dark={0.7} />;
  const hall = (
    <>
      <PalaceHall variant="dinh" throne={false} />
      <OilLamp x={c.x + 170 * c.s} y={c.y} size={c.s * 0.9} />
      <Person x={c.x} y={c.y} size={c.s} role="lyThongQuan" pose="sit" arms="lap" view="front" face="tired" />
      <Person x={m.x} y={m.y} size={m.s} role="me" view="threeQuarter" facing="right" face="calm" look={[Math.sin(f / 30), -0.6]} />
    </>
  );
  return (
    <Cuts shots={[
      [0, (
        <Stage><SceneLight x={c.x + 170 * c.s} kind="lamp" k={0.9}>
          <DepthCam keys={cam(0, s2, 1.0, 1.1, W / 2, H / 2, c.x, H / 2 + 40)}>
            <Layer>{hall}</Layer>{dim}
          </DepthCam>
        </SceneLight></Stage>
      )],
      [s2, <CloseUp f0={s2} f1={q.end} role="lyThongQuan" bg={<>{hall}{dim}</>} face="tired" facing="right" light="right" look={[0.3, 0.5]} />],
    ]} />
  );
};

// =====================================================================================================
// 14. Trời tối sầm, đại bàng quắp công chúa → vua chỉ Lý Thông → Lý Thông đứng một mình giữa điện tối → Thạch Sanh dưới gốc đa
// =====================================================================================================
export const TroiToiSamC: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const s2 = q.beat(1) - 3; const s3 = q.beat(2) - 3; const s4 = q.beat(3) - 3;
  const flash = Math.max(0, 1 - Math.abs(f - 26) / 5) + Math.max(0, 1 - Math.abs(f - 34) / 3) * 0.6;
  const ex = tween(f, 0, s2 + 6, V ? W * 0.15 : W * 0.22, V ? W * 0.8 : W * 0.78, 'none'); const ey = tween(f, 0, s2 + 6, V ? 900 : 520, V ? 700 : 380, 'none');
  const L = hallLayout(W, H, V); const p = L.floor(0, 0.62);
  const dark = <LampNight lights={[[W / 2, L.hz - 100, V ? 300 : 360, 0.7], [p.x, p.y - 200 * p.s, V ? 280 : 320, 0.6]]} dark={0.74} tint="#0E1420" warm="#9AA8C0" flicker={false} />;
  const hz = V ? 1000 : 580; const gy = V ? 1420 : 930;
  return (
    <Cuts shots={[
      [0, (
        <Stage><SceneLight side={-1} kind="moon" k={0.8}>
          <DepthCam keys={cam(0, s2, 1.0, 1.04, W / 2, H / 2)} handheld={flash > 0.5 ? 2 : 0.5}>
            <Layer><StormSky flash={flash} /></Layer>
            {/* mái cung điện dưới trời giông */}
            <Layer>
              <path d={`M -200,${V ? 1500 : 900} L ${W * 0.2},${V ? 1300 : 760} L ${W * 0.8},${V ? 1300 : 760} L ${W + 200},${V ? 1500 : 900} L ${W + 200},${H + 200} L -200,${H + 200} Z`} fill="#0A0C12" />
              {[-1, 1].map((sd) => <path key={sd} d={`M ${W / 2 + sd * W * 0.3},${V ? 1300 : 760} q ${sd * 80},-30 ${sd * 120},-110`} stroke="#0A0C12" strokeWidth={22} fill="none" strokeLinecap="round" />)}
            </Layer>
            <Layer><Eagle x={ex} y={ey} s={V ? 0.7 : 0.6} carry flip={false}><Person x={0} y={260} size={0.7} role="congChua" view="threeQuarter" facing="right" face="fear" arms="reach" /></Eagle></Layer>
          </DepthCam>
        </SceneLight></Stage>
      )],
      [s2, (
        <Stage><SceneLight side={1} kind="lamp" k={0.7}>
          <DepthCam keys={cam(s2, s3, 1.0, 1.05, W / 2, H / 2)}>
            <Layer><Court king="point" dark={1} quan lt="kneel" /></Layer>{dark}
          </DepthCam>
        </SceneLight></Stage>
      )],
      [s3, (
        // một mình giữa điện tối, nhìn lên
        <Stage><SceneLight side={1} kind="moon" k={0.7}>
          <DepthCam keys={cam(s3, s4, 1.0, 1.1, W / 2, H / 2 - 40)}>
            <Layer><PalaceHall dark={1} /><Person x={p.x} y={p.y} size={p.s * 1.1} role="lyThongQuan" view="threeQuarter" facing="right" face="sad" look={[0.2, -1]} /></Layer>
            <Rays x={W * 0.85} y={-100} angle={30} width={V ? 300 : 420} length={H * 1.4} color="#9AA8C0" k={0.14} count={3} />
            {dark}
          </DepthCam>
        </SceneLight></Stage>
      )],
      [s4, (
        <Stage><SceneLight x={W * 0.6} kind="halo" k={0.9}>
          <DepthCam keys={cam(s4, q.end, 1.0, 1.08, W / 2, H / 2)}>
            <Layer depth={0.5} blur={1}><Land time="night" horizon={hz} ground="field" /><BanyanTree x={V ? W * 0.5 : W * 0.55} y={gy - 40} size={V ? 0.8 : 0.9} night /></Layer>
            <Layer><Glow cx={V ? W * 0.62 : W * 0.66} cy={gy - 160} r={360} color="#FFD27A" opacity={0.7} /><TSBow x={V ? W * 0.62 : W * 0.66} y={gy + 10} s={V ? 0.8 : 0.75} facing="left" halo={1} /></Layer>
            <LampNight lights={[[V ? W * 0.62 : W * 0.66, gy - 160, 500, 1]]} dark={0.6} warm="#FFD27A" flicker={false} />
          </DepthCam>
        </SceneLight></Stage>
      )],
    ]} />
  );
};

// =====================================================================================================
// 15. Kết
// =====================================================================================================
export const makeKet = (next?: string): React.FC<SceneProps> => ({ q, cut }) => (
  <>
    <Stage><BlackPaper /></Stage>
    <Outro at={q.vo} nextAt={q.voEnd + 20} next={next} vertical={cut !== 'long'} />
  </>
);
