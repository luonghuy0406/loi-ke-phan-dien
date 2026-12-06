// Tập 3 – Cửa hang: 18 cảnh 2D cel-shaded, nhiều cú máy mỗi cảnh, tự bố cục cho 16:9 và 9:16 (useSize).
// Mốc cú máy bám nhịp câu (q.beat) và chữ trong lời (at). Kịch bản: script.md.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C } from '../../kit/theme';
import { progress, tween } from '../../kit/ease';
import { Stage, useSize } from '../../kit/paper';
import { makeRoom, HutRoom, Rays, Motes, LampNight } from '../../kit/room';
import { DepthCam, Layer, BigHand, useTalk } from '../../kit/shot';
import { Land } from '../../kit/outdoor';
import { OilLamp, WineJar, Crowd } from '../../kit/sets';
import { Cuts, at, cam, Glow } from '../../kit/cuts';
import { Forest, PalaceHall, hallLayout, Eagle } from '../../kit/legend';
import { Boulder, Crags, CaveMouth, Horse, LanternString, FestivalFlag, Pavilion, WeddingDrape } from '../../kit/cave';
import { Person, PersonHead, LyingPerson, LOOK } from '../../characters/Person';
import { SceneLight } from '../../characters/Cel';
import { Outro, BlackPaper } from '../../kit/cards';
import { makeMoDau } from '../ly-thong-1/cinematic';
import { CloseUp, Memory, TSBow, Court } from '../ly-thong-2/scenes';
import type { SceneProps } from '../../kit/track';

const fill = (W: number, H: number, c: string) => <rect x={-400} y={-400} width={W + 800} height={H + 800} fill={c} />;

/** Núi đá quanh miệng hang lúc chiều tối (nền chung các cảnh ở hang). */
const CaveSite: React.FC<{ hz: number; night?: boolean }> = ({ hz, night = false }) => {
  const { W, H } = useSize();
  return (
    <g>
      <Land time={night ? 'night' : 'dusk'} horizon={hz} ground="earth" hedge={false} sun={night ? null : undefined} />
      <Crags y={hz + 60} h={hz * 0.75} dusk={!night} night={night} />
      <rect x={-400} y={hz + 80} width={W + 800} height={H} fill={night ? '#2A2A30' : '#5E5650'} />
    </g>
  );
};

/** Giọt mồ hôi lăn trên mặt cận (toạ độ khung). */
const Sweat: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {[0, 1].map((i) => {
        const t = ((f + i * 37) % 70) / 70;
        return <path key={i} d={`M ${x + i * 90 * s},${y + t * 140 * s} q ${-8 * s},${14 * s} 0,${22 * s} q ${8 * s},${-8 * s} 0,${-22 * s} Z`} fill="#CFE6F2" stroke={C.ink} strokeWidth={2} opacity={1 - t * 0.6} />;
      })}
    </g>
  );
};

// =====================================================================================================
// 0. Mở đầu
// =====================================================================================================
export const MoDau3 = makeMoDau('Tập 3 – Cửa hang');

// =====================================================================================================
// 1. Lý Thông quỳ nhận lệnh vua → quần thần xì xào → cận mặt sợ
// =====================================================================================================
export const LyThongQuyC: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const s2 = q.beat(1) - 3; const s3 = q.beat(2) - 3;
  const torch = <LampNight lights={[[W * 0.2, H * 0.3, W * 0.7, 0.8], [W * 0.8, H * 0.3, W * 0.7, 0.8], [W / 2, H * 0.3, W * 0.5, 0.7]]} dark={0.42} />;
  return (
    <Cuts shots={[
      [0, (
        <Stage><SceneLight side={1} kind="lamp" k={0.8}>
          <DepthCam keys={cam(0, s2, 1.0, 1.08, W / 2, H / 2)}><Layer><Court king="point" quan /></Layer>{torch}</DepthCam>
        </SceneLight></Stage>
      )],
      [s2, (
        // hai vị quan ghé tai nhau, liếc về phía Lý Thông
        <Stage><SceneLight side={1} kind="lamp" k={0.9}>
          <DepthCam keys={cam(s2, s3, 1.0, 1.06, W / 2, H / 2)}>
            <Layer depth={0.5} blur={10}><PalaceHall /></Layer>
            <Layer>
              <Person x={W / 2 - (V ? 170 : 230)} y={V ? 1700 : 1120} size={V ? 1.6 : 1.5} role="quan" view="threeQuarter" facing="right" face="sly" arms="think" look={[1, 0.2]} talk={Math.max(0, Math.sin(f / 3)) * 0.4} />
              <Person x={W / 2 + (V ? 170 : 230)} y={V ? 1720 : 1140} size={V ? 1.6 : 1.5} role="quan" view="threeQuarter" facing="left" face="sly" arms="hold" look={[0.6, 0.3]} />
            </Layer>
            {torch}
          </DepthCam>
        </SceneLight></Stage>
      )],
      [s3, <CloseUp f0={s3} f1={q.end} role="lyThongQuan" bg={<><PalaceHall />{torch}</>} face="fear" facing="left" light="right" look={[0.2, 0.6]} z={[1.04, 1.14]} />],
    ]} />
  );
};

// =====================================================================================================
// 2. Quân lính lùng sục rừng núi: đoàn ngựa đi đầu → lội suối → lính xì xào sau lưng → cận mặt (hồi ức bán rượu)
// =====================================================================================================
export const QuanLinhLungC: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const hz = V ? 980 : 560; const gy = V ? 1500 : 960;
  const b = [0, 1, 2, 3].map((k) => q.beat(k) - 3);
  const march = (x0: number, n: number, y: number, s: number, flip = false) => Array.from({ length: n }, (_, i) => (
    <Person key={i} x={x0 - i * (V ? 110 : 150) * s} y={y - (i % 2) * 8} size={s * (0.96 + (i % 3) * 0.03)} role="linh" holding="spear" pose="walk" walkPhase={i * 5} view="profile" facing={flip ? 'left' : 'right'} face="tired" />
  ));
  return (
    <Cuts shots={[
      [0, (
        // đoàn quân men theo sườn núi, Lý Thông cưỡi ngựa đi đầu
        <Stage><SceneLight side={1} kind="dusk" k={0.8}>
          <DepthCam keys={cam(0, b[1], 1.0, 1.05, W / 2, H / 2)}>
            <Layer depth={0.3} blur={3}><Land time="dusk" horizon={hz} ground="earth" hedge={false} /><Crags y={hz + 40} h={V ? 520 : 420} dusk seed={3} /></Layer>
            <Layer depth={0.6} blur={1}><Forest y={hz + 120} seed={6} h={V ? 300 : 260} /></Layer>
            <Layer>
              <g transform={`translate(${tween(f, 0, b[1], 0, V ? 120 : 220)},0)`}>
                <Horse x={V ? W * 0.62 : W * 0.6} y={gy} s={V ? 0.95 : 0.85} rider="lyThongQuan" riderFace="tired" walk={0.8} />
                {march(V ? W * 0.62 - 280 : W * 0.6 - 320, V ? 3 : 5, gy - 6, V ? 0.95 : 0.85)}
              </g>
            </Layer>
          </DepthCam>
        </SceneLight></Stage>
      )],
      [b[1], (
        // lội suối: nước ngang gối, gợn sóng
        <Stage><SceneLight side={1} kind="day" k={0.7}>
          <DepthCam keys={cam(b[1], b[2], 1.0, 1.06, W / 2, H / 2)}>
            <Layer depth={0.3} blur={4}><Land time="day" horizon={hz - 80} ground="earth" hedge={false} /><Forest y={hz - 40} seed={2} /></Layer>
            <Layer>
              {march(tween(f, b[1], b[2] - b[1], V ? W * 0.75 : W * 0.7, V ? W * 0.9 : W * 0.85), V ? 4 : 6, gy, V ? 1.1 : 0.95)}
              {/* mặt nước che ngang gối */}
              <rect x={-400} y={gy - (V ? 120 : 100)} width={W + 800} height={H} fill="#5E7E8E" opacity={0.9} />
              {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M ${((i * 211 + f * 3) % (W + 400)) - 200},${gy - (V ? 100 : 80) + (i % 4) * 30} q 40,-12 80,0 t 80,0`} stroke="#CFE2EA" strokeWidth={4} fill="none" opacity={0.7} />)}
            </Layer>
          </DepthCam>
        </SceneLight></Stage>
      )],
      [b[2], (
        // qua vai Lý Thông trên ngựa: hai người lính phía sau ghé tai nhau
        <Stage><SceneLight side={1} kind="dusk" k={0.8}>
          <DepthCam keys={cam(b[2], b[3], 1.0, 1.05, W / 2, H / 2)}>
            <Layer depth={0.4} blur={8}><Land time="dusk" horizon={hz} ground="earth" hedge={false} /><Forest y={hz + 60} seed={8} /></Layer>
            <Layer>
              <Person x={W / 2 + (V ? 60 : 160)} y={V ? 1560 : 1000} size={V ? 1.35 : 1.25} role="linh" holding="spear" view="threeQuarter" facing="left" face="sly" arms="think" talk={Math.max(0, Math.sin(f / 3)) * 0.5} />
              <Person x={W / 2 + (V ? 260 : 420)} y={V ? 1540 : 990} size={V ? 1.3 : 1.2} role="linh" holding="spear" view="threeQuarter" facing="left" face="sly" look={[-0.6, 0]} />
            </Layer>
            <Layer depth={1.3} blur={5}><Horse x={V ? 120 : 260} y={V ? 2300 : 1600} s={V ? 2.4 : 2.2} rider="lyThongQuan" riderFace="tired" walk={0.3} /></Layer>
          </DepthCam>
        </SceneLight></Stage>
      )],
      [b[3], (
        <CloseUp f0={b[3]} f1={q.end} role="lyThongQuan" bg={<Land time="dusk" horizon={hz} ground="earth" hedge={false} />} face="tired" facing="right" light="right" kind="dusk" look={[0.5, -0.4]} dx={V ? 0 : -260}
          over={(
            <Memory cx={V ? W * 0.5 : W * 0.74} cy={V ? 300 : H * 0.42} rx={V ? 440 : 420} ry={V ? 220 : 340} k={progress(f, b[3] + 6, 24) * 0.9}>
              <g transform={`translate(${V ? W * 0.5 : W * 0.74},${V ? 420 : H * 0.42 + 200}) scale(${V ? 0.7 : 0.95})`}>
                <Person x={0} y={0} size={1} role="lyThong" pose="walk" holding="pole" jars={[1, 1]} view="profile" facing="right" face="tired" sweat />
              </g>
            </Memory>
          )} />
      )],
    ]} />
  );
};

// =====================================================================================================
// 3. Lễ hội ở kinh thành: lầu cao, đèn lồng, cờ → cận Lý Thông dò tìm → máy lướt qua các khuôn mặt
// =====================================================================================================
const Festival: React.FC<{ pav?: boolean }> = ({ pav = true }) => {
  const { W, H, vertical: V } = useSize();
  const hz = V ? 900 : 520; const gy = V ? 1480 : 960;
  return (
    <g>
      <Land time="dusk" horizon={hz} ground="market" hedge={false} />
      <Forest y={hz + 20} seed={4} h={V ? 260 : 200} layers={2} />
      {[0.08, 0.3, 0.7, 0.92].map((t, i) => <FestivalFlag key={i} x={W * t} y={hz + 240} s={V ? 0.9 : 0.8} color={i % 2 ? '#D6A14A' : '#C8402E'} flip={t > 0.5} />)}
      {pav && <Pavilion x={V ? W * 0.72 : W * 0.78} y={gy - 120} s={V ? 0.75 : 0.7}><Person x={0} y={0} size={1.1} role="lyThongQuan" pose="sit" view="front" face="stern" /></Pavilion>}
      <LanternString x0={-50} x1={W + 50} y={V ? 520 : 160} sag={V ? 90 : 70} n={V ? 5 : 8} s={V ? 1.1 : 1} />
      <Crowd x={W * 0.45} y={gy - 40} n={V ? 7 : 11} spread={V ? 900 : 1500} size={V ? 0.85 : 0.75} seed={2} />
      <Crowd x={W * 0.5} y={gy + (V ? 160 : 110)} n={V ? 6 : 9} spread={V ? 1000 : 1700} size={V ? 1.0 : 0.9} seed={5} />
    </g>
  );
};
export const LeHoiLonC: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const s2 = q.beat(1) - 3; const s3 = q.beat(2) - 3;
  const warm = <LampNight lights={[[W * 0.3, H * 0.25, W * 0.6, 0.8], [W * 0.75, H * 0.35, W * 0.6, 0.8]]} dark={0.35} />;
  return (
    <Cuts shots={[
      [0, (
        <Stage><SceneLight side={1} kind="dusk" k={0.9}>
          <DepthCam keys={cam(0, s2, 1.0, 1.06, W / 2, H / 2)}><Layer><Festival /></Layer>{warm}<Motes box={[0, 0, W, H * 0.6]} n={24} k={0.5} /></DepthCam>
        </SceneLight></Stage>
      )],
      [s2, (
        <CloseUp f0={s2} f1={s3} role="lyThongQuan" bg={<><Festival pav={false} />{warm}</>} face="stern" facing="left" light="right" kind="dusk" look={[Math.sin(f / 14) * 0.9, 0.5]} yaw={14} />
      )],
      [s3, (
        // máy lia ngang đám đông, như mắt Lý Thông dò từng khuôn mặt
        <Stage><SceneLight side={1} kind="dusk" k={0.9}>
          <DepthCam keys={[[s3, 1.7, W * 0.25, H * (V ? 0.74 : 0.82)], [q.end, 1.7, W * 0.75, H * (V ? 0.74 : 0.82)]]}>
            <Layer><Festival pav={false} /></Layer>{warm}
          </DepthCam>
        </SceneLight></Stage>
      )],
    ]} />
  );
};

// =====================================================================================================
// 4. Thạch Sanh đến giữa hội → hồi tưởng: giương cung bắn đại bàng → vết máu dẫn tới hang → đứng trước hang, trời rọi sáng
// =====================================================================================================
export const HoiTuongThachC: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const s2 = q.beat(1) - 3; const s3 = Math.round((q.beat(1) + q.beat(2)) / 2); const s4 = q.beat(2) - 3;
  const hz = V ? 980 : 560; const gy = V ? 1480 : 960;
  const sepia = <rect x={-400} y={-400} width={W + 800} height={H + 800} fill="#C9A06A" opacity={0.3} style={{ mixBlendMode: 'multiply' }} />;
  const shot = progress(f, s2 + 22, 8, 'power2.in');
  return (
    <Cuts shots={[
      [0, (
        <Stage><SceneLight x={W / 2} kind="halo" k={0.9}>
          <DepthCam keys={cam(0, s2, 1.15, 1.25, W / 2, H * 0.6)}>
            <Layer><Festival pav={false} /></Layer>
            <Layer><Glow cx={W / 2} cy={gy - 120} r={V ? 480 : 420} color="#FFE6A8" opacity={0.6} /><TSBow x={W / 2} y={gy + (V ? 120 : 80)} s={V ? 1.15 : 1.05} facing="left" view="front" halo={1} pose="stand" /></Layer>
            <LampNight lights={[[W / 2, gy - 200, 520, 1]]} dark={0.3} warm="#FFE0A0" flicker={false} />
          </DepthCam>
        </SceneLight></Stage>
      )],
      [s2, (
        // hồi tưởng: giương cung vàng, mũi tên bay lên trúng cánh đại bàng
        <Stage><SceneLight side={1} kind="day" k={0.8}>
          <DepthCam keys={cam(s2, s3, 1.0, 1.06, W / 2, H / 2)}>
            <Layer depth={0.3} blur={3}><Land time="day" horizon={hz} ground="field" /><Crags y={hz + 40} h={V ? 420 : 360} seed={5} /></Layer>
            <Layer>
              <Person x={V ? W * 0.3 : W * 0.26} y={gy} size={V ? 1.2 : 1.05} role="thachSanh" arms="reach" view="profile" facing="right" halo={0.6} />
              <g transform={`translate(${V ? W * 0.3 + 60 : W * 0.26 + 50},${gy - (V ? 300 : 260)}) rotate(-40)`}><Glow cx={0} cy={0} r={60} color="#FFE6A8" opacity={0.6} /></g>
              {shot > 0 && shot < 1 && <path d={`M ${W * 0.3},${gy - 300} L ${W * 0.3 + (W * 0.4) * shot},${gy - 300 - (gy - 500) * shot}`} stroke="#E2B54A" strokeWidth={5} />}
              <Eagle x={V ? W * 0.72 : W * 0.7} y={V ? 520 : 240} s={V ? 0.45 : 0.4} flip />
              {shot >= 1 && Array.from({ length: 8 }, (_, i) => <circle key={i} cx={(V ? W * 0.72 : W * 0.7) + Math.sin(i) * 30} cy={(V ? 560 : 280) + ((f - s2 - 30 + i * 6) % 50) * 6} r={6} fill="#9A1E18" />)}
            </Layer>
            {sepia}
          </DepthCam>
        </SceneLight></Stage>
      )],
      [s3, (
        // vết máu nhỏ giọt trên đá, dẫn tới miệng hang
        <Stage><SceneLight side={1} kind="dusk" k={0.8}>
          <DepthCam keys={[[s3, 1.0, W * 0.3, H * 0.62], [s4, 1.1, W * 0.62, H * 0.5]]}>
            <Layer><CaveSite hz={hz - 160} /></Layer>
            <Layer>
              <CaveMouth x={V ? W * 0.62 : W * 0.66} y={V ? 1160 : 700} s={V ? 0.9 : 1.0} night={false} />
              {Array.from({ length: 12 }, (_, i) => { const t = i / 11; return <ellipse key={i} cx={W * (0.05 + 0.5 * t)} cy={(V ? 1700 : 1040) - t * (V ? 480 : 300)} rx={9 - t * 3} ry={5 - t * 2} fill="#8A1A16" />; })}
            </Layer>
            {sepia}
          </DepthCam>
        </SceneLight></Stage>
      )],
      [s4, (
        <Stage><SceneLight side={1} kind="halo" k={0.9}>
          <DepthCam keys={cam(s4, q.end, 1.0, 1.06, W / 2, H / 2)}>
            <Layer><CaveSite hz={hz - 160} /></Layer>
            <Layer>
              <CaveMouth x={W / 2} y={V ? 1200 : 760} s={V ? 0.9 : 1.0} night={false} />
              <Person x={W / 2 + (V ? 330 : 420)} y={V ? 1360 : 860} size={V ? 0.95 : 0.85} role="thachSanh" view="threeQuarter" facing="left" halo={1} look={[-0.6, 0.6]} />
            </Layer>
            <Rays x={W * 0.85} y={-120} angle={24} width={V ? 360 : 460} length={H * 1.3} color="#FFE6A8" k={0.3} count={5} />
            {sepia}
          </DepthCam>
        </SceneLight></Stage>
      )],
    ]} />
  );
};

// =====================================================================================================
// 5. Lý Thông ôm chầm Thạch Sanh giữa hội → cận mặt khóc thật → hai anh em, đèn lồng nhoè
// =====================================================================================================
export const LyThongOmC: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const s2 = q.beat(1) - 3; const s3 = q.beat(2) - 3;
  const warm = <LampNight lights={[[W * 0.5, H * 0.3, W * 0.8, 0.9]]} dark={0.3} />;
  const sob = Math.max(0, Math.sin(f / 5)) * 3;
  const hug = (zoom: boolean) => (
    <g transform={`translate(0,${sob})`}>
      <Person x={W / 2 + (V ? 38 : 44)} y={V ? 1600 : 1040} size={V ? 1.35 : 1.25} role="thachSanh" arms="hug" view="threeQuarter" facing="left" face="smile" halo={0.6} />
      <Person x={W / 2 - (V ? 34 : 40)} y={V ? 1610 : 1046} size={V ? 1.4 : 1.3} role="lyThongQuan" arms="embrace" view="threeQuarter" facing="right" face="cry" tears />
      {zoom && null}
    </g>
  );
  return (
    <Cuts shots={[
      [0, (
        <Stage><SceneLight side={1} kind="dusk" k={0.9}>
          <DepthCam keys={cam(0, s2, 1.0, 1.08, W / 2, H / 2)}><Layer depth={0.5} blur={6}><Festival pav={false} /></Layer><Layer>{hug(false)}</Layer>{warm}</DepthCam>
        </SceneLight></Stage>
      )],
      [s2, <CloseUp f0={s2} f1={s3} role="lyThongQuan" bg={<><Festival pav={false} />{warm}</>} face="cry" tears facing="right" light="right" kind="dusk" look={[0.4, 0.2]} />],
      [s3, (
        <Stage><SceneLight side={1} kind="dusk" k={0.9}>
          <DepthCam keys={cam(s3, q.end, 1.5, 1.6, W / 2, (V ? 1600 : 1040) - (V ? 420 : 380))}><Layer depth={0.5} blur={10}><Festival pav={false} /></Layer><Layer>{hug(true)}</Layer>{warm}</DepthCam>
        </SceneLight></Stage>
      )],
    ]} />
  );
};

// =====================================================================================================
// 6. Miệng hang: Thạch Sanh buộc dây, cười "Anh giữ dây cho em nhé" → đu xuống hang → hàng lính giữ dây
// =====================================================================================================
export const MiengHangToiC: React.FC<SceneProps> = ({ sc, q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const talk = useTalk(sc, q);
  const hz = V ? 820 : 420; const s2 = q.beat(1) - 3; const s3 = q.beat(2) - 3;
  const cx = W / 2; const cy = V ? 1250 : 760;
  const down = progress(f, s2 + 6, (s3 - s2) - 6, 'sine.in');
  return (
    <Cuts shots={[
      [0, (
        <Stage><SceneLight side={1} kind="dusk" k={0.9}>
          <DepthCam keys={cam(0, s2, 1.2, 1.3, W / 2, H * 0.55)}>
            <Layer><CaveSite hz={hz} /><CaveMouth x={cx} y={cy + (V ? 120 : 80)} s={V ? 0.9 : 1.0} rope={1} night={false} /></Layer>
            <Layer>
              <Person x={cx + (V ? 170 : 220)} y={cy - (V ? 30 : 20)} size={V ? 1.1 : 1.0} role="thachSanh" arms="hold" view="threeQuarter" facing="left" face="smile" halo={0.6} talk={f < q.beat(1) ? talk : 0} />
              {/* vòng dây quấn ngang lưng */}
              <path d={`M ${cx + (V ? 120 : 175)},${cy - (V ? 200 : 180)} q ${V ? 50 : 45},14 ${V ? 100 : 90},0`} stroke="#B89A62" strokeWidth={8} fill="none" />
              <Person x={cx - (V ? 200 : 260)} y={cy - (V ? 40 : 30)} size={V ? 1.15 : 1.05} role="lyThongQuan" view="threeQuarter" facing="right" face="sad" arms="hold" />
            </Layer>
          </DepthCam>
        </SceneLight></Stage>
      )],
      [s2, (
        // nhìn từ trên xuống: Thạch Sanh đu dây khuất dần vào bóng tối
        <Stage><SceneLight side={1} kind="dusk" k={0.8}>
          <DepthCam keys={cam(s2, s3, 1.6, 1.8, cx, cy - (V ? 40 : 20))}>
            <Layer><CaveSite hz={hz} /><CaveMouth x={cx} y={cy} s={V ? 0.9 : 1.0} rope={1} night={false} glow={0.25 * (1 - down)} /></Layer>
            <Layer>
              <defs><clipPath id="ts-hole" clipPathUnits="userSpaceOnUse"><ellipse cx={cx} cy={cy} rx={(V ? 0.9 : 1.0) * 250} ry={(V ? 0.9 : 1.0) * 88} /></clipPath></defs>
              <g clipPath="url(#ts-hole)" opacity={1 - down * 0.9}>
                {/* đầu & vai nhô trong lòng hang, tụt dần xuống theo dây */}
                <Person x={cx + 4} y={cy + 70 + down * 140} size={0.34 * (1 - down * 0.4)} role="thachSanh" arms="reach" view="back" halo={0.5} />
              </g>
            </Layer>
          </DepthCam>
        </SceneLight></Stage>
      )],
      [s3, (
        // hàng lính kéo dây, Lý Thông đứng đầu
        <Stage><SceneLight side={1} kind="dusk" k={0.9}>
          <DepthCam keys={cam(s3, q.end, 1.0, 1.06, W / 2, H / 2)}>
            <Layer><CaveSite hz={hz} /></Layer>
            <Layer>
              <CaveMouth x={V ? W * 0.2 : W * 0.16} y={cy} s={V ? 0.6 : 0.7} night={false} />
              <path d={`M ${V ? W * 0.2 : W * 0.16},${cy - 10} L ${W + 100},${cy - (V ? 150 : 110)}`} stroke={C.ink} strokeWidth={10} /><path d={`M ${V ? W * 0.2 : W * 0.16},${cy - 10} L ${W + 100},${cy - (V ? 150 : 110)}`} stroke="#B89A62" strokeWidth={6} strokeDasharray="10 5" />
              {Array.from({ length: V ? 5 : 8 }, (_, i) => {
                const t = (i + 1) / (V ? 6 : 9); const x = (V ? W * 0.2 : W * 0.16) + t * (W - (V ? W * 0.2 : W * 0.16)); const yy = cy - 10 - t * (V ? 140 : 100);
                return <Person key={i} x={x} y={yy + (V ? 170 : 160)} size={V ? 0.75 : 0.7} role={i === 0 ? 'lyThongQuan' : 'linh'} arms="hold" view="profile" facing="left" face={i === 0 ? 'sad' : 'tired'} />;
              })}
            </Layer>
          </DepthCam>
        </SceneLight></Stage>
      )],
    ]} />
  );
};

// =====================================================================================================
// 7. Dưới hang: bóng Thạch Sanh và đại bàng trên vách, loé ánh cung vàng → miệng hang rung, đá rơi → lính lùi → có đứa bỏ chạy
// =====================================================================================================
export const DuoiHangBongC: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const b = [0, 1, 2, 3].map((k) => q.beat(k) - 3);
  const hz = V ? 820 : 420; const cy = V ? 1250 : 760;
  const flash = Math.max(0, Math.sin(f / 7)) ** 6;
  const lunge = 0.5 + 0.5 * Math.sin(f / 6);
  return (
    <Cuts shots={[
      [0, (
        <Stage><SceneLight side={-1} kind="lamp" k={0.6}>
          <DepthCam keys={cam(0, b[1], 1.0, 1.06, W / 2, H / 2)} handheld={1.5}>
            <Layer>
              {fill(W, H, '#3A342E')}
              {Array.from({ length: 16 }, (_, i) => <path key={i} d={`M ${(i * 173) % W},${(i * 97) % H} l ${40 + (i % 3) * 20},${60 + (i % 4) * 30}`} stroke="#2A2420" strokeWidth={6} />)}
              <g opacity={0.92}>
                <Eagle x={(V ? W * 0.62 : W * 0.62) + lunge * 40} y={V ? 760 : 360} s={V ? 0.8 : 0.75} silhouette flip />
                <g style={{ filter: 'brightness(0)' }} opacity={0.9}><Person x={(V ? W * 0.28 : W * 0.3) - lunge * 20} y={V ? 1650 : 1040} size={V ? 2.1 : 1.8} role="thachSanh" arms="reach" view="profile" facing="right" /></g>
              </g>
            </Layer>
            <Glow cx={V ? W * 0.35 : W * 0.36} cy={V ? 1150 : 640} r={V ? 700 : 800} color="#FFD27A" opacity={0.5 * flash} />
            <LampNight lights={[[W * 0.15, H * 0.8, (V ? 1200 : 1400) * (0.85 + 0.15 * flash), 1]]} dark={0.55} warm="#FFB060" />
          </DepthCam>
        </SceneLight></Stage>
      )],
      [b[1], (
        <Stage><SceneLight side={1} kind="dusk" k={0.8}>
          <DepthCam keys={cam(b[1], b[2], 1.3, 1.35, W / 2, cy - 60)} handheld={4}>
            <Layer><CaveSite hz={hz} /><CaveMouth x={W / 2} y={cy} s={V ? 0.9 : 1.0} rope={1} ropeShake={1} dust={0.6} glow={0.3 * flash} night={false} /></Layer>
            {/* đá vụn rơi */}
            {Array.from({ length: 14 }, (_, i) => { const t = ((f * 2 + i * 23) % 60) / 60; return <rect key={i} x={W / 2 + (i - 7) * 70} y={cy - 500 + t * 500} width={14} height={12} fill="#6A645C" stroke={C.ink} strokeWidth={2} transform={`rotate(${i * 30 + f * 5} ${W / 2 + (i - 7) * 70} ${cy - 500 + t * 500})`} />; })}
          </DepthCam>
        </SceneLight></Stage>
      )],
      [b[2], (
        // lính lùi dần, mặt sợ hãi
        <Stage><SceneLight side={1} kind="dusk" k={0.8}>
          <DepthCam keys={cam(b[2], b[3], 1.0, 1.04, W / 2, H / 2)} handheld={1.5}>
            <Layer><CaveSite hz={hz} /></Layer>
            <Layer>
              {Array.from({ length: V ? 4 : 6 }, (_, i) => <Person key={i} x={W * (0.15 + i * (V ? 0.22 : 0.14)) + tween(f, b[2], b[3] - b[2], 0, 50 + i * 10)} y={(V ? 1500 : 980) + (i % 2) * 30} size={V ? 1.05 : 0.95} role="linh" holding="spear" view="threeQuarter" facing="left" face="fear" look={[-0.8, 0.3]} />)}
            </Layer>
          </DepthCam>
        </SceneLight></Stage>
      )],
      [b[3], (
        // một người lính vứt giáo, quay đầu bỏ chạy
        <Stage><SceneLight side={1} kind="dusk" k={0.8}>
          <DepthCam keys={cam(b[3], q.end, 1.0, 1.03, W / 2, H / 2)}>
            <Layer><CaveSite hz={hz} /></Layer>
            <Layer>
              {Array.from({ length: V ? 3 : 5 }, (_, i) => <Person key={i} x={W * (0.12 + i * (V ? 0.25 : 0.14))} y={(V ? 1500 : 980) + (i % 2) * 30} size={V ? 1.05 : 0.95} role="linh" holding="spear" view="threeQuarter" facing="left" face="fear" />)}
              <Person x={tween(f, b[3], q.end - b[3], V ? W * 0.75 : W * 0.78, V ? W + 300 : W + 300, 'none')} y={V ? 1560 : 1020} size={V ? 1.1 : 1.0} role="linh" pose="walk" view="profile" facing="right" face="fear" walkPhase={0} tilt={10} />
              <path d={`M ${V ? W * 0.72 : W * 0.75},${V ? 1580 : 1035} l 140,-30`} stroke={C.ink} strokeWidth={7} /><path d={`M ${V ? W * 0.72 + 140 : W * 0.75 + 140},${V ? 1550 : 1005} l 22,-8 l -6,16 Z`} fill="#C8CCD0" stroke={C.ink} strokeWidth={2} />
            </Layer>
          </DepthCam>
        </SceneLight></Stage>
      )],
    ]} />
  );
};

// =====================================================================================================
// 8. Sợi dây rung, công chúa được kéo lên ngất lịm → Lý Thông gọi xuống "Em ơi, lên đi!" → miệng hang im lặng
// =====================================================================================================
export const SoiDayRungC: React.FC<SceneProps> = ({ sc, q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const talk = useTalk(sc, q);
  const hz = V ? 820 : 420; const cy = V ? 1250 : 760;
  const s2 = Math.round((q.beat(0) + q.beat(1)) / 2) - 6; const s3 = q.beat(1) - 3; const s4 = q.beat(2) - 3;
  return (
    <Cuts shots={[
      [0, (
        <Stage><SceneLight side={1} kind="dusk" k={0.8}>
          <DepthCam keys={cam(0, s2, 1.8, 1.9, W / 2, cy - 40)}>
            <Layer><CaveSite hz={hz} /><CaveMouth x={W / 2} y={cy} s={V ? 0.9 : 1.0} rope={1} ropeShake={progress(f, 6, 10)} night={false} /></Layer>
          </DepthCam>
        </SceneLight></Stage>
      )],
      [s2, (
        <Stage><SceneLight side={1} kind="dusk" k={0.8}>
          <DepthCam keys={cam(s2, s3, 1.1, 1.15, W / 2, cy - 80)}>
            <Layer><CaveSite hz={hz} /><CaveMouth x={W / 2} y={cy} s={V ? 0.9 : 1.0} rope={1} night={false} /></Layer>
            <Layer>
              <LyingPerson x={W / 2 + (V ? 260 : 330)} y={cy + (V ? 60 : 50)} size={V ? 0.95 : 0.9} role="congChua" face="closed" blanket={LOOK.congChua.robe} />
              <Person x={W / 2 + (V ? 470 : 600)} y={cy + (V ? 80 : 70)} size={V ? 0.95 : 0.9} role="linh" pose="kneel" arms="reach" view="threeQuarter" facing="left" face="fear" />
            </Layer>
          </DepthCam>
        </SceneLight></Stage>
      )],
      [s3, (
        // Lý Thông quỳ bên miệng hang, gào xuống
        <Stage><SceneLight side={1} kind="dusk" k={0.9}>
          <DepthCam keys={cam(s3, s4, 1.4, 1.5, W / 2 - (V ? 60 : 80), cy - (V ? 160 : 140))} handheld={1}>
            <Layer><CaveSite hz={hz} /><CaveMouth x={W / 2 + (V ? 120 : 160)} y={cy + 40} s={V ? 0.9 : 1.0} rope={1} night={false} /></Layer>
            <Layer><Person x={W / 2 - (V ? 160 : 200)} y={cy + (V ? 40 : 30)} size={V ? 1.0 : 0.95} role="lyThongQuan" pose="kneel" arms="shout" view="threeQuarter" facing="right" face="shout" talk={talk} look={[0.6, 0.8]} /></Layer>
          </DepthCam>
        </SceneLight></Stage>
      )],
      [s4, (
        // nhìn thẳng xuống lòng hang tối: im lặng
        <Stage><SceneLight side={1} kind="moon" k={0.6}>
          <DepthCam keys={cam(s4, q.end, 2.2, 2.6, W / 2, cy)}>
            <Layer><CaveSite hz={hz} night /><CaveMouth x={W / 2} y={cy} s={V ? 0.9 : 1.0} rope={1} /></Layer>
            <LampNight lights={[[W / 2, cy - 200, 400, 0.4]]} dark={0.55} flicker={false} />
          </DepthCam>
        </SceneLight></Stage>
      )],
    ]} />
  );
};

// =====================================================================================================
// 9. Từ đáy hang: bụi đá phụt lên, tiếng gầm, lính bỏ chạy → (nỗi sợ) đại bàng trồi lên quắp công chúa
// =====================================================================================================
export const TuDayHangC: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const hz = V ? 820 : 420; const cy = V ? 1250 : 760;
  const s2 = q.beat(1) - 3; const s3 = Math.round((q.beat(1) + q.end) / 2) + 20;
  const rise = progress(f, s2 + 4, Math.max(20, (s3 - s2) * 0.6), 'power2.out');
  const red = <rect x={-400} y={-400} width={W + 800} height={H + 800} fill="#7A1E18" opacity={0.28} style={{ mixBlendMode: 'multiply' }} />;
  return (
    <Cuts shots={[
      [0, (
        <Stage><SceneLight side={1} kind="dusk" k={0.8}>
          <DepthCam keys={cam(0, s2, 1.0, 1.1, W / 2, H / 2)} handheld={3}>
            <Layer><CaveSite hz={hz} /><CaveMouth x={W / 2} y={cy} s={V ? 0.9 : 1.0} rope={1} ropeShake={1} dust={1} night={false} /></Layer>
            <Layer>
              {Array.from({ length: V ? 3 : 5 }, (_, i) => <Person key={i} x={tween(f, 0, s2, W * (0.55 + i * 0.08), W * (0.95 + i * 0.12), 'none')} y={(V ? 1560 : 1020) + (i % 2) * 24} size={V ? 1.0 : 0.9} role="linh" pose="walk" walkPhase={i * 4} view="profile" facing="right" face="fear" tilt={8} />)}
            </Layer>
          </DepthCam>
        </SceneLight></Stage>
      )],
      [s2, (
        // trong đầu Lý Thông: bóng đại bàng khổng lồ trồi khỏi miệng hang
        <Stage><SceneLight side={1} kind="moon" k={0.7}>
          <DepthCam keys={cam(s2, s3, 1.0, 1.1, W / 2, H / 2)} handheld={2}>
            <Layer><CaveSite hz={hz} night /><CaveMouth x={W / 2} y={cy} s={V ? 0.9 : 1.0} dust={1} /></Layer>
            <Layer><Glow cx={W / 2} cy={cy - rise * (V ? 700 : 460)} r={(V ? 700 : 760) * (0.5 + rise * 0.5)} color="#B8302A" opacity={0.45 * rise} /><Eagle x={W / 2} y={cy - rise * (V ? 760 : 500)} s={(V ? 1.0 : 0.95) * (0.5 + rise * 0.7)} silhouette /></Layer>
            {red}
          </DepthCam>
        </SceneLight></Stage>
      )],
      [s3, (
        <CloseUp f0={s3} f1={q.end} role="lyThongQuan" bg={<><CaveSite hz={hz} night />{red}</>} face="fear" facing="left" light="left" kind="moon" look={[0.1, 0.8]} z={[1.06, 1.16]} />
      )],
    ]} />
  );
};

// =====================================================================================================
// 10. Cận mặt đẫm mồ hôi, nhìn xuống bóng tối ↔ một người dưới hang / hai mươi mốt người trên này
// =====================================================================================================
export const CanMatLyC: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const hz = V ? 820 : 420; const cy = V ? 1250 : 760;
  const sDuoi = at(q, 'dưới', -4) ?? q.beat(0) + 70; const sHai = at(q, 'hai', -4) ?? sDuoi + 50; const sBack = Math.min(q.end - 20, (at(q, 'này', 10) ?? sHai + 60));
  const face = (f0: number, f1: number) => (
    <CloseUp f0={f0} f1={f1} role="lyThongQuan" bg={<CaveSite hz={hz} night />} face="fear" facing="left" light="left" kind="moon" look={[0, 0.9]} yaw={10} z={[1.1, 1.35]}
      over={<Sweat x={V ? 430 : 790} y={V ? 760 : 400} s={V ? 1.2 : 1.1} />} />
  );
  return (
    <Cuts shots={[
      [0, face(0, sDuoi)],
      [sDuoi, (
        <Stage><SceneLight side={1} kind="moon" k={0.6}>
          <DepthCam keys={cam(sDuoi, sHai, 2.4, 2.8, W / 2, cy)}><Layer><CaveSite hz={hz} night /><CaveMouth x={W / 2} y={cy} s={V ? 0.9 : 1.0} rope={1} /></Layer><LampNight lights={[[W / 2, cy - 200, 360, 0.4]]} dark={0.6} flicker={false} /></DepthCam>
        </SceneLight></Stage>
      )],
      [sHai, (
        // hai mươi người lính và công chúa ngất trên vách đá
        <Stage><SceneLight side={1} kind="moon" k={0.7}>
          <DepthCam keys={cam(sHai, sBack, 1.0, 1.05, W / 2, H / 2)}>
            <Layer><CaveSite hz={hz} night /></Layer>
            <Layer>
              {Array.from({ length: V ? 7 : 11 }, (_, i) => <Person key={i} x={W * (0.06 + i * (V ? 0.145 : 0.09))} y={(V ? 1380 : 900) + (i % 2) * 40} size={V ? 0.85 : 0.75} role="linh" holding="spear" view="threeQuarter" facing={i % 2 ? 'left' : 'right'} face="fear" />)}
              <LyingPerson x={W / 2} y={V ? 1640 : 1060} size={V ? 1.0 : 0.95} role="congChua" face="closed" blanket={LOOK.congChua.robe} />
            </Layer>
            <LampNight lights={[[W / 2, H * 0.6, W * 0.6, 0.6]]} dark={0.5} flicker={false} />
          </DepthCam>
        </SceneLight></Stage>
      )],
      [sBack, face(sBack, q.end)],
    ]} />
  );
};

// =====================================================================================================
// 11. Lý Thông phẩy tay → lính lăn đá lấp miệng hang, ánh sáng hẹp dần rồi tắt
// =====================================================================================================
export const LyThongPhayC: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const hz = V ? 820 : 420; const cy = V ? 1250 : 760;
  const s2 = q.voEnd - 4;
  const cover = progress(f, s2 + 4, q.end - s2 - 10, 'power1.inOut');
  return (
    <Cuts shots={[
      [0, (
        <Stage><SceneLight side={-1} kind="moon" k={0.8}>
          <DepthCam keys={cam(0, s2, 1.3, 1.4, W / 2, (V ? 1700 : 1120) - (V ? 330 : 300))}>
            <Layer depth={0.4} blur={8}><CaveSite hz={hz} night /></Layer>
            <Layer><Person x={W / 2} y={V ? 1700 : 1120} size={V ? 1.5 : 1.35} role="lyThongQuan" view="threeQuarter" facing="right" arms={f > 14 ? 'point' : 'hold'} face="stern" look={[1, 0.5]} /></Layer>
            <LampNight lights={[[W * 0.7, H * 0.3, W * 0.6, 0.6]]} dark={0.5} flicker={false} />
          </DepthCam>
        </SceneLight></Stage>
      )],
      [s2, (
        <Stage><SceneLight side={1} kind="moon" k={0.7}>
          <DepthCam keys={cam(s2, q.end, 1.6, 1.8, W / 2, cy)} handheld={2}>
            <Layer><CaveSite hz={hz} night /><CaveMouth x={W / 2} y={cy} s={V ? 0.9 : 1.0} cover={cover} glow={0.6 * (1 - cover)} dust={cover * 0.6} /></Layer>
            <LampNight lights={[[W / 2, cy, 500 * (1 - cover) + 40, 0.8 * (1 - cover)]]} dark={0.5 + 0.3 * cover} flicker={false} />
          </DepthCam>
        </SceneLight></Stage>
      )],
    ]} />
  );
};

// =====================================================================================================
// 12. Màn hình tối hẳn
// =====================================================================================================
export const ManHinhToiC: React.FC<SceneProps> = () => <Stage><BlackPaper /></Stage>;

// =====================================================================================================
// 13. Ba ngày sau: đi một mình tới hang đã lấp, lá rơi → áp tai vào đá gọi → đá im → tay rụt lại → cận mặt
// =====================================================================================================
const Leaves: React.FC<{ n?: number }> = ({ n = 14 }) => {
  const f = useCurrentFrame(); const { W, H } = useSize();
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const t = ((f * 0.6 + i * 47) % 300) / 300;
        const x = ((i * 137) % W) + t * 300 + Math.sin(f / 12 + i) * 40; const y = -40 + t * (H + 80);
        return <path key={i} d={`M ${x},${y} q 10,-12 22,0 q -10,12 -22,0 Z`} fill={i % 2 ? '#B8862E' : '#8A5A22'} stroke={C.ink} strokeWidth={1.5} transform={`rotate(${f * 3 + i * 40} ${x + 11} ${y})`} />;
      })}
    </g>
  );
};
export const BaNgaySauC: React.FC<SceneProps> = ({ sc, q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const talk = useTalk(sc, q);
  const b = [0, 1, 2, 3, 4].map((k) => q.beat(k) - 3);
  const hz = V ? 820 : 420; const cy = V ? 1250 : 760;
  const sealed = <CaveMouth x={W / 2} y={cy} s={V ? 0.9 : 1.0} cover={1} night={false} />;
  return (
    <Cuts shots={[
      [0, (
        <Stage><SceneLight side={1} kind="dusk" k={0.8}>
          <DepthCam keys={cam(0, b[1], 1.0, 1.06, W / 2, H / 2)}>
            <Layer><CaveSite hz={hz} />{sealed}</Layer>
            <Layer><Person x={tween(f, 0, b[1], V ? W * 0.1 : W * 0.12, V ? W * 0.3 : W * 0.32)} y={V ? 1560 : 1000} size={V ? 1.1 : 1.0} role="lyThongQuan" pose="walk" view="profile" facing="right" face="sad" /></Layer>
            <Leaves />
          </DepthCam>
        </SceneLight></Stage>
      )],
      [b[1], (
        // quỳ, áp tai vào tảng đá, gọi
        <Stage><SceneLight side={1} kind="dusk" k={0.9}>
          <DepthCam keys={cam(b[1], b[2], 1.5, 1.6, W / 2, cy - (V ? 140 : 120))}>
            <Layer><CaveSite hz={hz} />{sealed}</Layer>
            <Layer><Person x={W / 2 - (V ? 190 : 230)} y={cy + (V ? 70 : 60)} size={V ? 1.0 : 0.95} role="lyThongQuan" pose="kneel" arms="reach" view="profile" facing="right" face="cry" talk={talk} tilt={12} /></Layer>
            <Leaves n={8} />
          </DepthCam>
        </SceneLight></Stage>
      )],
      [b[2], (
        <Stage><SceneLight side={1} kind="dusk" k={0.8}>
          <DepthCam keys={cam(b[2], b[3], 2.0, 2.1, W / 2, cy - 30)}><Layer><CaveSite hz={hz} />{sealed}</Layer><Leaves n={6} /></DepthCam>
        </SceneLight></Stage>
      )],
      [b[3], (
        // bàn tay đặt lên đá rồi rụt lại
        <Stage><SceneLight side={1} kind="dusk" k={0.9}>
          <DepthCam keys={cam(b[3], b[4], 1.0, 1.04, W / 2, H / 2)}>
            <Layer><rect x={-400} y={-400} width={W + 800} height={H + 800} fill="#5E5650" /><Boulder x={W / 2} y={H + 200} s={V ? 4.2 : 4.6} seed={4} tone="#7A7468" /></Layer>
            <Layer><BigHand x={W / 2 + (V ? 200 : 300) + tween(f, b[3] + 20, 20, 0, V ? 220 : 320)} y={(V ? 1000 : 560) + tween(f, b[3] + 20, 20, 0, 60)} s={V ? 1.2 : 1.25} rot={60} pose="open" sleeve={LOOK.lyThongQuan.robe} flip /></Layer>
          </DepthCam>
        </SceneLight></Stage>
      )],
      [b[4], <CloseUp f0={b[4]} f1={q.end} role="lyThongQuan" bg={<CaveSite hz={hz} />} face="cry" tears facing="right" light="right" kind="dusk" look={[0.6, 0.5]} />],
    ]} />
  );
};

// =====================================================================================================
// 14. Lý Thông già nhìn thẳng ống kính, mắt ướt ↔ chớp nhoáng đá lăn lấp hang
// =====================================================================================================
export const LyThongGiaC: React.FC<SceneProps> = ({ sc, q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const talk = useTalk(sc, q);
  const room = makeRoom(size, V ? { back: [200, 420, 880, 1060] } : { back: [440, 150, 1480, 760] });
  const lp = room.floor(V ? 0.4 : 0.4, 0.6);
  const sRock = at(q, 'đá', -2) ?? q.beat(1) + 60;
  const hut = <><HutRoom room={room} night window="left" props={false} /><OilLamp x={lp.x} y={lp.y} size={lp.s} /><LampNight lights={[[lp.x, lp.y - 120 * lp.s, 700, 1]]} dark={0.6} /></>;
  const old = (f0: number, f1: number) => (
    <Stage><SceneLight side={1} kind="lamp" k={1}>
      <DepthCam keys={cam(f0, f1, 1.0, 1.08, W / 2, H / 2)}>
        <Layer depth={0.4} blur={12}>{hut}</Layer>
        <Layer><PersonHead x={W / 2} y={V ? 860 : 500} size={V ? 4.4 : 4.6} role="lyThongOld" view="front" face="sad" tears look={[0, 0]} talk={talk} light="right" lit={0.8} /></Layer>
      </DepthCam>
    </SceneLight></Stage>
  );
  const hz = V ? 820 : 420; const cy = V ? 1250 : 760;
  return (
    <Cuts shots={[
      [0, old(0, sRock)],
      [sRock, (
        <Stage><SceneLight side={1} kind="moon" k={0.6}>
          <DepthCam keys={cam(sRock, sRock + 40, 1.9, 2.1, W / 2, cy)} handheld={3}>
            <Layer><CaveSite hz={hz} night /><CaveMouth x={W / 2} y={cy} s={V ? 0.9 : 1.0} cover={progress(f, sRock, 36)} dust={0.6} /></Layer>
            <rect x={-400} y={-400} width={W + 800} height={H + 800} fill="#0A0C12" opacity={0.35} />
          </DepthCam>
        </SceneLight></Stage>
      )],
      [sRock + 40, old(sRock + 40, q.end)],
    ]} />
  );
};

// =====================================================================================================
// 15. Đám cưới linh đình: Lý Thông và công chúa ngồi cạnh nhau → cận công chúa vô hồn → khách nâng chén → vò rượu nhà tôi
// =====================================================================================================
export const DamCuoiLinhC: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const L = hallLayout(W, H, V); const c = L.floor(0, 0.25);
  const b = [0, 1, 2, 3].map((k) => q.beat(k) - 3);
  const warm = <LampNight lights={[[W * 0.2, H * 0.3, W * 0.7, 0.9], [W * 0.8, H * 0.3, W * 0.7, 0.9], [W / 2, L.hz, W * 0.6, 0.8]]} dark={0.32} />;
  const hall = (
    <>
      <PalaceHall throne={false} />
      <Person x={c.x - 110 * c.s} y={c.y} size={c.s * 1.05} role="lyThongQuan" pose="sit" view="front" face="sad" arms="lap" look={[0.2, 0.6]} />
      <Person x={c.x + 110 * c.s} y={c.y} size={c.s} role="congChua" pose="sit" view="front" face="calm" arms="lap" look={[0, 0.3]} />
      {[-1, 1].map((sd) => [0, 1].map((r) => { const p = L.floor(sd * (0.45 + r * 0.25), 0.55 + r * 0.15); return <Person key={`${sd}${r}`} x={p.x} y={p.y} size={p.s} role={r ? 'dan' : 'quan'} pose="sit" view="threeQuarter" facing={sd < 0 ? 'right' : 'left'} face="smile" arms="offer" holding="cup" />; }))}
      <WeddingDrape wilt={0} />
    </>
  );
  return (
    <Cuts shots={[
      [0, (
        <Stage><SceneLight side={1} kind="lamp" k={0.9}><DepthCam keys={cam(0, b[1], 1.0, 1.06, W / 2, H / 2)}><Layer>{hall}</Layer>{warm}</DepthCam></SceneLight></Stage>
      )],
      [b[1], <CloseUp f0={b[1]} f1={b[2]} role="congChua" bg={<>{hall}{warm}</>} face="tired" facing="left" light="right" look={[-0.2, 0.7]} yaw={10} />],
      [b[2], (
        // khách nâng chén chúc tụng
        <Stage><SceneLight side={1} kind="lamp" k={0.9}>
          <DepthCam keys={cam(b[2], b[3], 1.0, 1.05, W / 2, H / 2)}>
            <Layer depth={0.5} blur={8}><PalaceHall throne={false} /></Layer>
            <Layer>
              {[-1, 0, 1].map((k) => <Person key={k} x={W / 2 + k * (V ? 300 : 440)} y={(V ? 1600 : 1040) - Math.abs(k) * 30} size={(V ? 1.25 : 1.15) - Math.abs(k) * 0.08} role={k ? 'quan' : 'dan'} view="threeQuarter" facing={k > 0 ? 'left' : 'right'} face="smile" arms="offer" holding="cup" talk={Math.max(0, Math.sin(f / 4 + k)) * 0.6} />)}
            </Layer>
            <WeddingDrape />
            {warm}
          </DepthCam>
        </SceneLight></Stage>
      )],
      [b[3], (
        // vò rượu của nhà Lý Thông giữa tiệc cưới
        <Stage><SceneLight side={1} kind="lamp" k={1}>
          <DepthCam keys={cam(b[3], q.end, 1.0, 1.08, W / 2, H / 2)}>
            <Layer depth={0.5} blur={12}><PalaceHall throne={false} /><WeddingDrape /></Layer>
            <Layer>
              <WineJar x={W / 2 - (V ? 150 : 240)} y={V ? 1500 : 980} size={V ? 2.4 : 2.2} />
              <WineJar x={W / 2 + (V ? 170 : 240)} y={V ? 1520 : 1000} size={V ? 2.2 : 2.0} />
              <g transform={`translate(${W / 2 - (V ? 150 : 240) + (V ? 95 : 85)},${(V ? 1500 : 980) - (V ? 175 : 160)}) scale(0.8)`}>
                <path d="M -60,-40 L -100,-70" stroke="#9A2A1E" strokeWidth={4} />
                <rect x={-70} y={-40} width={140} height={80} fill="#E8D4A8" stroke={C.ink} strokeWidth={3} transform="rotate(-4)" />
                <text x={0} y={14} textAnchor="middle" fontSize={40} fontWeight={700} fill="#9A2A1E" transform="rotate(-4)">Lý</text>
              </g>
            </Layer>
            {warm}
          </DepthCam>
        </SceneLight></Stage>
      )],
    ]} />
  );
};

// =====================================================================================================
// 16. Cận công chúa môi mím → nàng nhìn ra cửa chờ ai → Lý Thông ngồi xa, cúi đầu
// =====================================================================================================
export const CanMatCongC: React.FC<SceneProps> = ({ q }) => {
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const L = hallLayout(W, H, V);
  const s2 = q.beat(1) - 3; const s3 = q.beat(2) - 3;
  const dim = <LampNight lights={[[W * 0.85, H * 0.4, W * 0.5, 0.8], [W * 0.3, H * 0.5, W * 0.4, 0.5]]} dark={0.62} />;
  const room = <PalaceHall variant="dinh" throne={false} dark={0.4} />;
  const p = L.floor(0.42, 0.3); const lt = L.floor(-0.42, 0.5);
  return (
    <Cuts shots={[
      [0, <CloseUp f0={0} f1={s2} role="congChua" bg={<>{room}{dim}</>} face="stern" facing="right" light="right" look={[0.2, 0.3]} yaw={14} />],
      [s2, <CloseUp f0={s2} f1={s3} role="congChua" bg={<>{room}{dim}</>} face="sad" facing="right" light="right" look={[1, -0.1]} yaw={40} dx={V ? -60 : -200} />],
      [s3, (
        <Stage><SceneLight side={1} kind="moon" k={0.8}>
          <DepthCam keys={cam(s3, q.end, 1.0, 1.06, W / 2, H / 2)}>
            <Layer>{room}
              <Person x={p.x} y={p.y} size={p.s} role="congChua" pose="sit" view="threeQuarter" facing="right" face="sad" look={[1, 0]} />
              <Person x={lt.x} y={lt.y} size={lt.s} role="lyThongQuan" pose="sit" view="threeQuarter" facing="right" face="sad" arms="lap" look={[0.3, 1]} />
            </Layer>
            <Rays x={W * 0.95} y={-80} angle={30} width={V ? 280 : 400} length={H * 1.3} color="#C8D4E0" k={0.18} count={3} />
            {dim}
          </DepthCam>
        </SceneLight></Stage>
      )],
    ]} />
  );
};

// =====================================================================================================
// 17. Kết
// =====================================================================================================
export const makeKet = (next?: string): React.FC<SceneProps> => ({ q, cut }) => (
  <>
    <Stage><BlackPaper /></Stage>
    <Outro at={q.vo} nextAt={q.voEnd + 20} next={next} vertical={cut !== 'long'} />
  </>
);

void Rays; void Motes;
