// Tập 1 – ba cảnh mẫu dựng theo phong cách hoạt hình kể chuyện 2D cel-shaded, chia cú máy (rộng → chèn cận → qua vai / trung → cận mặt).
// Mỗi cảnh tự bố cục theo khung (useSize): cùng một component cho bản 16:9 và 9:16 (không cắt từ khung ngang).
// Mốc cắt cú máy lấy theo câu (q.beat) nên dùng chung được cho bản dài và bản ngắn.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C, mixHex } from '../../kit/theme';
import { progress, tween } from '../../kit/ease';
import { Stage, useSize } from '../../kit/paper';
import { Shot, CinemaSeriesTitle } from '../../kit/cinema';
import { makeRoom, HutRoom, FloorMat, CastShadow, Rays, Motes, LampNight } from '../../kit/room';
import { DepthCam, Layer, useTalk, BigHand, BigCoin, BigCoinStack, MatCloseup, LampCloseup, AxeCloseup, FirewoodBundle } from '../../kit/shot';
import { ease } from '../../kit/ease';
import { OilLamp, BambooBed, Coins, BanyanTree } from '../../kit/sets';
import { Mountains, RiceField, Grass, rnd } from '../../kit/detail';
import { Person, PersonHead, LyingPerson, LOOK } from '../../characters/Person';
import { SceneLight } from '../../characters/Cel';
import type { SceneProps } from '../../kit/track';

const END = 1e6;

/** Nền tối có quầng ấm (phông cho cận cảnh). */
export const DarkBackdrop: React.FC<{ warm?: [number, number, number]; tone?: string }> = ({ warm, tone = '#1C1612' }) => {
  const { W, H } = useSize();
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <g>
      <rect x={-400} y={-400} width={W + 800} height={H + 800} fill={tone} />
      {Array.from({ length: 30 }, (_, i) => <ellipse key={i} cx={rnd(i) * W} cy={rnd(i + 9) * H} rx={60 + rnd(i * 3) * 200} ry={40 + rnd(i * 5) * 120} fill={i % 2 ? '#2A2018' : '#140F0D'} opacity={0.14} />)}
      {warm && <><defs><radialGradient id={`g${id}`}><stop offset="0" stopColor="#FFB255" stopOpacity={0.45} /><stop offset="1" stopColor="#FFB255" stopOpacity={0} /></radialGradient></defs>
        <circle cx={warm[0]} cy={warm[1]} r={warm[2]} fill={`url(#g${id})`} /></>}
    </g>
  );
};

/** Hoàng hôn: trời chuyển sắc, mặt trời mềm, núi xa mờ, ruộng vàng. */
const DuskLand: React.FC<{ horizon: number; sun: [number, number] }> = ({ horizon, sun }) => {
  const { W, H } = useSize();
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <g>
      <defs>
        <linearGradient id={`s${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5E5A7A" /><stop offset="0.45" stopColor="#C98A62" /><stop offset="1" stopColor="#F2C27E" />
        </linearGradient>
        <radialGradient id={`u${id}`}><stop offset="0" stopColor="#FFF2C8" /><stop offset="0.12" stopColor="#FFE09A" stopOpacity={0.95} /><stop offset="0.4" stopColor="#FFB86A" stopOpacity={0.35} /><stop offset="1" stopColor="#FFB86A" stopOpacity={0} /></radialGradient>
      </defs>
      <rect x={-500} y={-500} width={W + 1000} height={horizon + 520} fill={`url(#s${id})`} />
      <circle cx={sun[0]} cy={sun[1]} r={520} fill={`url(#u${id})`} />
      <circle cx={sun[0]} cy={sun[1]} r={52} fill="#FFF1C4" />
      {[[0.18, 0.2], [0.55, 0.12], [0.82, 0.28]].map(([fx, fy], i) => <ellipse key={i} cx={fx * W} cy={fy * horizon + 40} rx={260} ry={22} fill="#E9A878" opacity={0.45} />)}
      <Mountains y={horizon - 6} color="#8C7A86" height={170} x0={-500} x1={W + 500} />
      <rect x={-500} y={horizon - 120} width={W + 1000} height={140} fill="#F2C08A" opacity={0.35} />
      <RiceField y0={horizon + 20} y1={H + 300} x0={-500} x1={W + 500} tone="gold" />
      <rect x={-500} y={horizon + 20} width={W + 1000} height={H} fill="#C98A50" opacity={0.18} style={{ mixBlendMode: 'multiply' }} />
    </g>
  );
};

/** Đất bãi quanh gốc đa: bờ cỏ, đường đất. */
const Clearing: React.FC<{ y: number }> = ({ y }) => {
  const { W, H } = useSize();
  return (
    <g>
      <path d={`M -500,${y} Q ${W * 0.3},${y - 30} ${W * 0.6},${y - 6} T ${W + 500},${y - 10} L ${W + 500},${H + 400} L -500,${H + 400} Z`} fill="#8E7448" stroke={C.ink} strokeWidth={4.5} />
      <path d={`M ${W * 0.55},${H + 300} Q ${W * 0.62},${y + 80} ${W * 0.9},${y + 6} L ${W * 1.05},${y + 10} Q ${W * 0.8},${y + 120} ${W * 0.8},${H + 300} Z`} fill="#B9945E" opacity={0.8} />
      {Array.from({ length: 60 }, (_, i) => <ellipse key={i} cx={rnd(i * 3) * W} cy={y + 20 + rnd(i * 7) * (H - y)} rx={3 + rnd(i) * 4} ry={1.6} fill="#D8B880" opacity={0.6} />)}
      <rect x={-500} y={y} width={W + 1000} height={H} fill="#7A3A2A" opacity={0.12} style={{ mixBlendMode: 'multiply' }} />
    </g>
  );
};

// =====================================================================================================
// 0. Mở đầu: cận đèn dầu bùng sáng (tên series) → toàn cảnh căn nhà, Lý Thông già bên đèn → cận mặt "Hôm nay, đến lượt tôi"
// =====================================================================================================
/** Cảnh mở đầu dùng chung mọi tập (đèn dầu bật sáng, Lý Thông già kể): `episode` = chữ dưới tiêu đề series. */
export const makeMoDau = (episode: string, season?: [string, string]): React.FC<SceneProps> => (p) => <MoDauBase {...p} episode={episode} season={season} />;
export const MoDauC: React.FC<SceneProps> = (p) => <MoDauBase {...p} episode="Tập 1 – Gốc đa" />;
const MoDauBase: React.FC<SceneProps & { episode: string; season?: [string, string] }> = ({ sc, q, episode, season }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical;
  const talk = useTalk(sc, q);
  const lit = progress(f, 12, 34, 'power2.out');
  const s1 = q.vo - 6; const s2 = q.beat(2) - 3;
  const room = makeRoom(size, V ? { back: [220, 420, 860, 1060] } : { back: [440, 150, 1480, 760] });
  const lt = room.floor(V ? -0.05 : 0.2, V ? 0.68 : 0.64);
  const lp = room.floor(V ? 0.62 : 0.62, V ? 0.66 : 0.62);
  const lampS = lp.s * 1.15; const lampXY: [number, number] = [lp.x + 34 * lampS, lp.y - 104 * lampS];
  return (
    <AbsoluteFill>
      {/* 1. cận đèn: bấc bắt lửa, quầng sáng nở ra */}
      <Shot from={0} to={s1}>
        <Stage>
          <DepthCam keys={[[0, 1.06, size.W / 2, size.H / 2], [s1, 1.0, size.W / 2, size.H / 2]]}>
            <Layer depth={0.6} blur={6}><DarkBackdrop warm={[V ? 640 : 1160, V ? 960 : 520, 700 * lit + 40]} /></Layer>
            <Layer><SceneLight side={1} kind="lamp" k={lit}><LampCloseup x={V ? 470 : 860} y={V ? 1180 : 700} s={V ? 1.25 : 1.35} lit={lit} /></SceneLight></Layer>
            <LampNight lights={[[V ? 670 : 1070, V ? 1080 : 600, 900 * lit + 30, lit]]} dark={0.55} />
            <Motes box={[V ? 300 : 700, V ? 600 : 160, V ? 1000 : 1500, V ? 1200 : 700]} n={22} k={0.5 * lit} />
          </DepthCam>
        </Stage>
      </Shot>
      {/* 2. toàn cảnh: căn nhà tranh phối cảnh góc, Lý Thông già ngồi chiếu, bóng hắt lên vách */}
      <Shot from={s1} to={s2}>
        <Stage>
          <SceneLight x={lampXY[0]} kind="lamp" k={0.9}>
            <DepthCam keys={[[s1, 1.0, size.W / 2, size.H / 2], [s2, 1.07, lt.x + (V ? 40 : 60), lt.y - (V ? 260 : 200)]]}>
              <Layer>
                <HutRoom room={room} night window="left" />
                <Rays x={room.P(-1, 0.7, 0.72)[0]} y={room.P(-1, 0.7, 0.72)[1]} angle={-38} width={V ? 260 : 360} length={V ? 900 : 900} color="#A9C2DE" k={0.16} count={4} />
                <FloorMat room={room} xn={V ? [-0.6, 0.5] : [-0.2, 0.7]} z={V ? [0.62, 0.8] : [0.58, 0.76]} />
                <CastShadow room={room} foot={[lt.x, lt.y]} light={lampXY} h={300 * lt.s} w={150 * lt.s} k={0.5} lampH={40} />
                <Person x={lt.x} y={lt.y} size={lt.s} role="lyThongOld" pose="sit" arms="lap" view="threeQuarter" yaw={24} facing="right" face={f > q.vo ? 'tired' : 'closed'} look={[0.4, 0.2]} talk={talk} lit={0.9} litSide="right" />
                <OilLamp x={lp.x} y={lp.y} size={lampS} lit={1} />
              </Layer>
              <LampNight lights={[[lampXY[0], lampXY[1], (V ? 640 : 720), 1], [room.P(-1, 0.55, 0.72)[0] + 80, room.P(-1, 0.55, 0.72)[1] + 120, 260, 0.35]]} dark={0.68} />
              <Motes box={[lampXY[0] - 300, lampXY[1] - 400, lampXY[0] + 200, lampXY[1] + 100]} n={18} k={0.45} />
              {/* tiền cảnh sát ống kính: chum nước nhoè */}
              <Layer depth={1.45} blur={9}>
                <g transform={`translate(${V ? 60 : 120},${size.H + 40}) scale(${V ? 2.4 : 2.8})`}>
                  <path d="M -70,0 Q -96,-90 -60,-150 L -40,-176 L 40,-176 L 60,-150 Q 96,-90 70,0 Z" fill="#2A1E18" stroke={C.ink} strokeWidth={3} />
                  <path d="M -40,-176 L 40,-176" stroke="#7A5A3A" strokeWidth={6} />
                </g>
              </Layer>
            </DepthCam>
          </SceneLight>
        </Stage>
      </Shot>
      {/* 3. cận mặt 3/4, đèn hắt viền: "Hôm nay, đến lượt tôi" (nhìn thẳng máy ở câu cuối) */}
      <Shot from={s2} to={END}>
        <Stage>
          <SceneLight x={size.W} kind="lamp" k={1}>
            <DepthCam keys={[[s2, 1.0, size.W / 2, size.H / 2], [q.end, 1.06, size.W / 2 + (V ? 0 : 40), size.H / 2]]}>
              <Layer depth={0.5} blur={10}><HutRoom room={room} night window="left" props={false} /></Layer>
              <LampNight lights={[[size.W * 0.95, size.H * 0.55, size.W * 0.9, 1]]} dark={0.7} />
              <Layer><PersonHead x={V ? 520 : 900} y={V ? 860 : 500} size={V ? 4.6 : 5.0} role="lyThongOld" view="threeQuarter" yaw={tween(f, s2, 50, 34, 18)} facing="right" face="tired" talk={talk} look={[tween(f, s2 + 20, 30, 0.5, -0.4), 0]} light="right" lit={1} /></Layer>
            </DepthCam>
          </SceneLight>
        </Stage>
      </Shot>
      {/* tiêu đề series + tên tập: hiện ngay từ đầu, giữ qua câu đọc đầu tiên */}
      <CinemaSeriesTitle at={6} out={Math.min(s2 - 24, Math.max(150, q.vo + 75, q.beat(1) - 18))} y={V ? 260 : 28} episode={episode} season={season} />
    </AbsoluteFill>
  );
};

// =====================================================================================================
// 3. Đêm đếm xu: toàn cảnh → cận tay đếm xu → góc thấp qua hai đống xu (thuốc / gạo) → qua vai nhìn mẹ ho → cận mặt
// =====================================================================================================
const PaperTag: React.FC<{ x: number; y: number; t: string; at: number; s?: number }> = ({ x, y, t, at, s = 1 }) => {
  const f = useCurrentFrame(); const p = progress(f, at, 12, 'back.out(2)');
  if (p <= 0) return null;
  return (
    <g transform={`translate(${x},${y}) scale(${p * s}) rotate(-5)`}>
      <path d="M -78,-32 L 74,-36 L 80,26 L -74,30 Z" fill="#E6D6B0" stroke={C.ink} strokeWidth={3} />
      <path d="M -66,-24 L 64,-27" stroke="#B9A47E" strokeWidth={1.4} />
      <text y={12} textAnchor="middle" fontFamily="'Alegreya', serif" fontStyle="italic" fontSize={40} fontWeight={700} fill="#7A261B">{t}</text>
    </g>
  );
};

export const DemXuC: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const b1 = q.beat(1) - 3; const b2 = q.beat(2) - 3; const b3 = q.beat(3) - 3; const b4 = q.beat(4) - 3;
  const coughs = [10, 160, 310, b3 + 20];
  const cough = coughs.some((c) => f >= c && f < c + 34) ? 1 : 0;
  const room = makeRoom(size, V ? { back: [200, 420, 880, 1060] } : { back: [420, 150, 1500, 760] });
  const lt = room.floor(V ? 0.25 : 0.42, V ? 0.7 : 0.64);
  const lp = room.floor(V ? 0.85 : 0.86, V ? 0.68 : 0.62);
  const bed = room.floor(V ? -0.55 : -0.5, V ? 0.86 : 0.84);
  const lampS = lp.s * 1.1; const lampXY: [number, number] = [lp.x + 34 * lampS, lp.y - 104 * lampS];
  const n1 = Math.min(7, Math.floor(Math.max(0, f - 20) / 16)); const n2 = Math.min(5, Math.floor(Math.max(0, f - 40) / 22));
  const winLight = room.P(-1, 0.55, 0.72);
  const roomLayer = (props = true, withLT = true) => (
    <>
      <HutRoom room={room} night window="left" props={props} />
      <Rays x={winLight[0]} y={winLight[1] - 60} angle={-40} width={V ? 280 : 380} length={1000} color="#A9C2DE" k={0.18} count={4} />
      <BambooBed x={bed.x} y={bed.y - 60 * bed.s} w={440 * bed.s} />
      <LyingPerson x={bed.x + 30 * bed.s} y={bed.y - 74 * bed.s} size={bed.s * 0.95} cough={cough} />
      <FloorMat room={room} xn={V ? [-0.2, 0.9] : [0.05, 0.85]} z={V ? [0.62, 0.8] : [0.56, 0.74]} />
      {withLT && <CastShadow room={room} foot={[lt.x, lt.y]} light={lampXY} h={330 * lt.s} w={170 * lt.s} k={0.55} lampH={40} />}
      {withLT && <Person x={lt.x} y={lt.y} size={lt.s} role="lyThong" pose="sit" arms="count" view="threeQuarter" facing="left" yaw={22} face="tired" look={[0.1, 1]} lit={1} litSide="right" />}
      <Coins x={lt.x - 60 * lt.s} y={lt.y + 8} n={Math.max(1, n1)} size={lt.s * 0.8} />
      <Coins x={lt.x + 70 * lt.s} y={lt.y + 10} n={Math.max(1, n2)} size={lt.s * 0.8} />
      <OilLamp x={lp.x} y={lp.y} size={lampS} />
    </>
  );
  const night = <LampNight lights={[[lampXY[0], lampXY[1], V ? 620 : 760, 1], [winLight[0] + 140, winLight[1] + 160, 300, 0.4]]} dark={0.72} />;
  // nhịp rơi xu ở cận cảnh
  const dropT = (f - b1) % 18; const dropping = f >= b1 + 6;
  const dropY = dropping ? Math.min(1, dropT / 9) : 0;
  // tay đi lại giữa hai đống: mỗi nhịp 18 khung sang một đống, hạ tay xuống thả xu rồi nhấc lên
  const slot = Math.floor(Math.max(0, f - b1) / 18); const pileXs = V ? [770, 300] : [1260, 620];
  const prevX = pileXs[(slot + 1) % 2]; const curX = pileXs[slot % 2];
  const handX = prevX + (curX - prevX) * ease('sine.inOut')(Math.min(1, dropT / 7));
  const dip = dropping ? Math.sin(Math.min(1, Math.max(0, dropT - 4) / 10) * Math.PI) * 36 : 0;
  const nPileL = 5 + Math.min(3, Math.floor(Math.max(0, f - b1) / 36)); const nPileR = 3 + Math.min(4, Math.floor(Math.max(0, f - b1 - 18) / 36));
  return (
    <AbsoluteFill>
      {/* 1. toàn cảnh: mẹ nằm ho trên chõng, Lý Thông đếm xu bên đèn; bóng hắt lên vách */}
      <Shot from={0} to={b1}>
        <Stage>
          <SceneLight x={lampXY[0]} kind="lamp" k={0.9}>
            <DepthCam keys={[[0, 1.0, W / 2, H / 2], [b1, 1.06, W / 2 + (V ? 0 : 60), H / 2 + 20]]}>
              <Layer>{roomLayer()}</Layer>
              {night}
              <Motes box={[winLight[0], winLight[1], winLight[0] + 400, winLight[1] + 500]} n={20} color="#C8D8EA" k={0.45} />
            </DepthCam>
          </SceneLight>
        </Stage>
      </Shot>
      {/* 2. cận tay: ngón gầy nhón từng đồng thả xuống chiếu */}
      <Shot from={b1} to={b2}>
        <Stage>
          <SceneLight side={1} kind="lamp" k={1}>
            <DepthCam keys={[[b1, 1.04, W / 2, H / 2], [b2, 1.12, W / 2 + (V ? 0 : 60), H / 2 + 30]]}>
              <Layer><MatCloseup /></Layer>
              <Layer>
                <BigCoinStack x={V ? 300 : 620} y={V ? 1320 : 820} n={nPileL} r={V ? 62 : 70} seed={2} />
                <BigCoinStack x={V ? 770 : 1260} y={V ? 1340 : 840} n={nPileR} r={V ? 62 : 70} seed={9} />
                {dropping && dropT >= 9 && dropY < 1 && <BigCoin x={curX} y={(V ? 1190 : 690) + Math.min(1, (dropT - 9) / 7) * (V ? 130 : 110)} r={V ? 62 : 70} tilt={0.5 + 0.4 * Math.sin(dropT)} rot={dropT * 9} />}
                <BigCoin x={V ? 180 : 300} y={V ? 1560 : 990} r={V ? 56 : 64} tilt={0.3} rot={-12} seed={5} />
                <BigHand x={handX} y={(V ? 1150 : 650) + dip} s={V ? 1.1 : 1.15} rot={-10} pose="pinch" sleeve={C.nau} skin={LOOK.lyThong.skin ?? C.da} thin />
              </Layer>
              <LampNight lights={[[V ? 1000 : 1700, V ? 500 : 120, V ? 1300 : 1500, 1]]} dark={0.6} />
            </DepthCam>
          </SceneLight>
        </Stage>
      </Shot>
      {/* 3. góc thấp qua hai đống xu: "đống này… tiền thuốc", "đống kia… tiền gạo"; Lý Thông nhoè phía sau */}
      <Shot from={b2} to={b3}>
        <Stage>
          <SceneLight x={W * 0.95} kind="lamp" k={1}>
            <DepthCam keys={[[b2, 1.0, W / 2, H / 2], [b3, 1.05, W / 2, H / 2 + 20]]}>
              <Layer depth={0.6} blur={8}>
                <HutRoom room={room} night window="left" props={false} />
                <Person x={V ? 560 : 1040} y={V ? 1400 : 1060} size={V ? 1.9 : 1.9} role="lyThong" pose="sit" arms="count" view="threeQuarter" facing="left" yaw={18} face="tired" look={[0, 1]} lit={1} litSide="right" />
              </Layer>
              <LampNight lights={[[W * 0.92, H * 0.45, W * 0.9, 1]]} dark={0.62} />
              <Layer>
                <path d={`M -400,${V ? 1300 : 760} L ${W + 400},${V ? 1290 : 750} L ${W + 400},${H + 400} L -400,${H + 400} Z`} fill="#5A4430" />
                <g opacity={0.9}><MatCloseup y0={V ? 1300 : 760} /></g>
                <BigCoinStack x={V ? 300 : 620} y={V ? 1500 : 900} n={7} r={V ? 78 : 92} seed={4} />
                <BigCoinStack x={V ? 790 : 1320} y={V ? 1520 : 920} n={5} r={V ? 78 : 92} seed={11} />
                <PaperTag x={V ? 300 : 620} y={V ? 1620 : 1000} t="thuốc" at={q.cue('thuốc')} s={V ? 1.2 : 1.3} />
                <PaperTag x={V ? 790 : 1320} y={V ? 1640 : 1015} t="gạo" at={q.cue('gạo')} s={V ? 1.2 : 1.3} />
              </Layer>
            </DepthCam>
          </SceneLight>
        </Stage>
      </Shot>
      {/* 4. qua vai: lưng Lý Thông nhoè ở tiền cảnh, mẹ ho trên chõng trong vệt trăng */}
      <Shot from={b3} to={b4}>
        <Stage>
          <SceneLight x={lampXY[0]} kind="lamp" k={0.8}>
            <DepthCam keys={[[b3, 1.45, bed.x + (V ? 60 : 120), bed.y - 180 * bed.s], [b4, 1.52, bed.x + (V ? 60 : 110), bed.y - 190 * bed.s]]}>
              <Layer>{roomLayer(false, false)}</Layer>
              {night}
              <Rays x={winLight[0]} y={winLight[1] - 60} angle={-40} width={420} length={1100} color="#A9C2DE" k={0.14} count={3} />
            </DepthCam>
            <Layer depth={1} blur={7}>
              <Person x={V ? 800 : 1520} y={V ? 1900 : 1480} size={V ? 3.4 : 3.6} role="lyThong" view="back" facing="left" pose="sit" arms="count" light="right" lit={0.8} />
            </Layer>
          </SceneLight>
        </Stage>
      </Shot>
      {/* 5. cận mặt: "Người không có gì thì phải biết đếm." */}
      <Shot from={b4} to={END}>
        <Stage>
          <SceneLight x={W} kind="lamp" k={1}>
            <DepthCam keys={[[b4, 1.0, W / 2, H / 2], [q.end, 1.07, W / 2, H / 2]]}>
              <Layer depth={0.5} blur={10}>{roomLayer(false, false)}</Layer>
              <LampNight lights={[[W * 0.95, H * 0.5, W * 0.85, 1]]} dark={0.72} />
              <Layer><PersonHead x={V ? 540 : 860} y={V ? 860 : 500} size={V ? 4.4 : 4.8} role="lyThong" view="threeQuarter" facing="right" yaw={26} face={f > b4 + 50 ? 'sad' : 'tired'} look={[tween(f, b4 + 30, 40, 0.3, 0.6), tween(f, b4 + 30, 40, 0.9, -0.2)]} light="right" lit={1} /></Layer>
            </DepthCam>
          </SceneLight>
        </Stage>
      </Shot>
    </AbsoluteFill>
  );
};

// =====================================================================================================
// 5. Gốc đa (hoàng hôn): toàn cảnh → trung cảnh Thạch Sanh → cận tay nắm búa → qua vai Lý Thông → cận mặt Lý Thông
// =====================================================================================================
export const GocDaC: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const b1 = q.beat(1) - 3; const b2 = q.beat(2) - 3;
  const axe = Math.max(b1 + 30, q.cue('búa') - 8);
  const s5 = Math.round(b2 + (q.end - b2) * 0.5);
  const horizon = V ? 980 : 600;
  const sun: [number, number] = V ? [820, 760] : [1500, 420];
  const ground = V ? 1240 : 930;
  const tsx = tween(f, 0, b1, V ? 1040 : 1760, V ? 760 : 1260, 'power1.out');
  const tsWalking = f < b1 - 6;
  const far = (
    <>
      <DuskLand horizon={horizon} sun={sun} />
      <Clearing y={horizon + (V ? 140 : 160)} />
    </>
  );
  const tree = <BanyanTree x={V ? 420 : 640} y={ground} size={V ? 0.82 : 0.95} sun={1} dusk />;
  // vác củi khi đi vào; dừng lại thì đặt bó củi xuống, trong tay chỉ còn cái búa
  const ts = (x: number, sz: number, walk = tsWalking, wood = true) => <Person x={x} y={ground - 14} size={sz} role="thachSanh" pose={walk ? 'walk' : 'stand'} holding={wood ? 'firewood' : 'axe'} view={walk ? 'profile' : 'threeQuarter'} facing="left" halo={0.35 + 0.65 * progress(f, 10, 40)} face="calm" />;
  return (
    <AbsoluteFill>
      {/* 1. toàn cảnh: cây đa, nắng xiên qua tán, Thạch Sanh vác củi đi vào trong quầng sáng; Lý Thông đứng tiền cảnh */}
      <Shot from={0} to={b1}>
        <Stage>
          <SceneLight side={1} kind="dusk" k={0.9}>
            <DepthCam keys={[[0, 1.0, W / 2, H / 2], [b1, 1.05, W / 2 + (V ? 0 : 40), H / 2]]}>
              <Layer depth={0.35} blur={2.5}>{far}</Layer>
              <Layer>
                {tree}
                <Rays x={sun[0] - (V ? 60 : 200)} y={sun[1] - 80} angle={-62} width={V ? 520 : 820} length={V ? 1600 : 1700} color="#FFE0A0" k={0.2} count={6} />
                {ts(tsx, V ? 0.86 : 0.8)}
                <Person x={V ? 230 : 380} y={ground + (V ? 20 : 60)} size={V ? 1.12 : 1.08} role="lyThong" view="threeQuarter" facing="right" face={f > b1 - 20 ? 'calm' : 'calm'} look={[1, 0]} />
              </Layer>
              <Motes box={[sun[0] - 700, sun[1] - 300, sun[0] + 100, ground]} n={30} k={0.55} />
              <Layer depth={1.5} blur={8}><Grass y={H + 40} x0={-400} x1={W + 400} n={V ? 16 : 26} h={1.6} /></Layer>
            </DepthCam>
          </SceneLight>
        </Stage>
      </Shot>
      {/* 2. trung cảnh Thạch Sanh: "một thằng bé mồ côi…" */}
      <Shot from={b1} to={axe}>
        <Stage>
          <SceneLight side={1} kind="dusk" k={1}>
            <DepthCam keys={[[b1, 1.0, W / 2, H / 2], [axe, 1.05, W / 2, H / 2]]}>
              <Layer depth={0.4} blur={9}>{far}{tree}<FirewoodBundle x={V ? 860 : 1500} y={ground + 10} s={0.6} /></Layer>
              <Layer><Person x={V ? 560 : 1020} y={V ? 1700 : 1180} size={V ? 1.95 : 1.85} role="thachSanh" holding="axe" view="threeQuarter" facing="left" yaw={30} halo={1} face="calm" look={[-0.4, 0.2]} /></Layer>
              <Rays x={sun[0]} y={-100} angle={-55} width={700} length={1800} color="#FFE0A0" k={0.16} count={5} />
            </DepthCam>
          </SceneLight>
        </Stage>
      </Shot>
      {/* 3. cận: bàn tay trần chai sạn nắm cán búa — "chỉ có cái búa" */}
      <Shot from={axe} to={b2}>
        <Stage>
          <SceneLight side={1} kind="dusk" k={1}>
            <DepthCam keys={[[axe, 1.0, W / 2, H / 2], [b2, 1.06, W / 2, H / 2 - 20]]}>
              <Layer depth={0.3} blur={14}>{far}</Layer>
              {Array.from({ length: 10 }, (_, i) => <circle key={i} cx={rnd(i * 4) * W} cy={rnd(i * 9) * H * 0.8} r={30 + rnd(i) * 60} fill="#FFE2A8" opacity={0.18} style={{ mixBlendMode: 'screen' }} />)}
              <Layer>
                <AxeCloseup x={V ? 560 : 960} y={V ? 1020 : 520} s={V ? 1.3 : 1.15} rot={V ? -32 : -8} />
                <BigHand x={V ? 560 : 960} y={V ? 1020 : 450} s={V ? 1.3 : 1.15} rot={V ? -32 : -8} pose="grip" skin={LOOK.thachSanh.skin} thin={false} />
              </Layer>
            </DepthCam>
          </SceneLight>
        </Stage>
      </Shot>
      {/* 4. qua vai Lý Thông: Thạch Sanh dưới gốc đa trong quầng sáng — "Tôi thấy mình trong nó" */}
      <Shot from={b2} to={s5}>
        <Stage>
          <SceneLight side={1} kind="dusk" k={1}>
            <DepthCam keys={[[b2, 1.15, V ? 600 : 1100, V ? 1000 : 600], [s5, 1.2, V ? 620 : 1080, V ? 1000 : 600]]}>
              <Layer depth={0.4} blur={3}>{far}</Layer>
              <Layer>{tree}<Rays x={sun[0] - 200} y={sun[1] - 80} angle={-62} width={700} length={1600} color="#FFE0A0" k={0.2} count={5} /><FirewoodBundle x={V ? 900 : 1420} y={ground - 6} s={0.45} />{ts(V ? 760 : 1260, V ? 0.86 : 0.8, false, false)}</Layer>
            </DepthCam>
            <Layer blur={7}><Person x={V ? 200 : 360} y={V ? 2250 : 2050} size={V ? 3.6 : 4.0} role="lyThong" view="back" facing="right" yaw={160} light="right" lit={0.7} /></Layer>
          </SceneLight>
        </Stage>
      </Shot>
      {/* 5. cận mặt Lý Thông, viền nắng chiều */}
      <Shot from={s5} to={END}>
        <Stage>
          <SceneLight side={1} kind="dusk" k={1}>
            <DepthCam keys={[[s5, 1.0, W / 2, H / 2], [q.end, 1.06, W / 2, H / 2]]}>
              <Layer depth={0.3} blur={12}>{far}{tree}</Layer>
              <Layer><PersonHead x={V ? 500 : 820} y={V ? 860 : 520} size={V ? 4.4 : 4.8} role="lyThong" view="threeQuarter" facing="right" yaw={30} face="sad" look={[0.6, 0]} light="right" lit={0.9} /></Layer>
            </DepthCam>
          </SceneLight>
        </Stage>
      </Shot>
    </AbsoluteFill>
  );
};

void mixHex;
