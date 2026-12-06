// Tập 4 – Tiếng đàn: 17 cảnh 2D cel-shaded, nhiều cú máy mỗi cảnh, tự bố cục cho 16:9 và 9:16 (useSize).
// Mốc cú máy bám nhịp câu (q.beat) và chữ trong lời (at). Kịch bản: script.md.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C } from '../../kit/theme';
import { progress, tween } from '../../kit/ease';
import { Stage, useSize } from '../../kit/paper';
import { makeRoom, HutRoom, Rays, LampNight } from '../../kit/room';
import { DepthCam, Layer, BigHand, useTalk } from '../../kit/shot';
import { Land } from '../../kit/outdoor';
import { OilLamp, Countryside, BanyanTree } from '../../kit/sets';
import { Cuts, at, cam, Glow } from '../../kit/cuts';
import { PalaceHall, hallLayout, Eagle, ChanTinh, GoldBow, StormSky } from '../../kit/legend';
import { CaveMouth, Crags } from '../../kit/cave';
import { MagicLute, NoteTrails, Cage, CellBars, PrisonCell, StrawBed, LotusPond, Gate, TreasureChest, Chain, DungBeetle, DungBall, Ghostly, Lightning } from '../../kit/finale';
import { Person, PersonHead, LyingPerson, LOOK } from '../../characters/Person';
import { SceneLight } from '../../characters/Cel';
import { BlackPaper } from '../../kit/cards';
import { makeMoDau } from '../ly-thong-1/cinematic';
import { CloseUp, Memory, Court, makeKet as makeKet2 } from '../ly-thong-2/scenes';
import type { SceneProps } from '../../kit/track';

const fill = (W: number, H: number, c: string) => <rect x={-400} y={-400} width={W + 800} height={H + 800} fill={c} />;
const sepiaOf = (W: number, H: number) => <rect x={-400} y={-400} width={W + 800} height={H + 800} fill="#C9A06A" opacity={0.3} style={{ mixBlendMode: 'multiply' }} />;

/** Vách hang tối có nứt (nền dưới hang). */
const CaveWall: React.FC = () => {
  const { W, H } = useSize();
  return (
    <g>
      {fill(W, H, '#3A342E')}
      {Array.from({ length: 18 }, (_, i) => <path key={i} d={`M ${(i * 173) % W},${(i * 97) % H} l ${40 + (i % 3) * 20},${60 + (i % 4) * 30} l -20,40`} stroke="#2A2420" strokeWidth={6} fill="none" />)}
      <rect x={-400} y={H * 0.78} width={W + 800} height={H} fill="#2E2822" />
    </g>
  );
};

/** Sân dinh Lý Thông: tường, hồ sen, cổng xa. */
const Manor: React.FC<{ night?: boolean; pond?: boolean }> = ({ night = false, pond = true }) => {
  const { W, H, vertical: V } = useSize();
  const hz = V ? 900 : 500;
  return (
    <g>
      <Land time={night ? 'night' : 'dusk'} horizon={hz} ground="yard" hedge={false} />
      <Gate x={V ? W * 0.5 : W * 0.72} y={hz + 40} s={V ? 0.55 : 0.5} night={night} />
      {pond && <LotusPond x={V ? W * 0.62 : W * 0.68} y={V ? 1250 : 820} rx={V ? 380 : 520} ry={V ? 100 : 90} dusk />}
    </g>
  );
};

// =====================================================================================================
// 0. Mở đầu
// =====================================================================================================
export const MoDau4 = makeMoDau('Tập 4 – Tiếng đàn');

// =====================================================================================================
// 1. Dưới hang: đánh nhau với đại bàng → phá cũi cứu thái tử, được tặng đàn → hang đã lấp, ánh vàng rỉ qua khe đá
// =====================================================================================================
export const DuoiHangThachC: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const sCuu = at(q, 'cứu', -4) ?? q.beat(1) + 60; const sDan = at(q, 'tặng', -4) ?? sCuu + 70; const s3 = q.beat(2) - 3;
  const flash = Math.max(0, Math.sin(f / 6)) ** 6;
  const gy = V ? 1500 : 940;
  const fall = progress(f, q.beat(1) - 3, 30, 'power2.in');
  return (
    <Cuts shots={[
      [0, (
        // bóng hai bên trên vách hang, ánh cung vàng loé
        <Stage><SceneLight side={-1} kind="lamp" k={0.6}>
          <DepthCam keys={cam(0, sCuu, 1.0, 1.08, W / 2, H / 2)} handheld={1.5}>
            <Layer><CaveWall /></Layer>
            <Layer>
              <Eagle x={W * 0.64 + Math.sin(f / 5) * 30} y={(V ? 760 : 380) + fall * (V ? 700 : 500)} s={V ? 0.75 : 0.7} silhouette flip />
              <g style={{ filter: 'brightness(0)' }} opacity={0.9}><Person x={W * 0.3} y={gy} size={V ? 2.0 : 1.7} role="thachSanh" arms="reach" view="profile" facing="right" /></g>
            </Layer>
            <Glow cx={W * 0.36} cy={gy - (V ? 500 : 420)} r={V ? 700 : 800} color="#FFD27A" opacity={0.55 * flash} />
            <LampNight lights={[[W * 0.2, H * 0.75, (V ? 1200 : 1400) * (0.85 + 0.15 * flash), 1]]} dark={0.55} warm="#FFB060" />
          </DepthCam>
        </SceneLight></Stage>
      )],
      [sCuu, (
        // bẻ cũi, thái tử Thủy Tề bước ra
        <Stage><SceneLight side={1} kind="lamp" k={0.9}>
          <DepthCam keys={cam(sCuu, sDan, 1.0, 1.06, W / 2, H / 2)}>
            <Layer><CaveWall /></Layer>
            <Layer>
              <Cage x={V ? W * 0.6 : W * 0.58} y={gy} s={V ? 1.1 : 1.0} open={progress(f, sCuu + 8, 16, 'power2.out')} />
              <Person x={V ? W * 0.6 : W * 0.58} y={gy - 6} size={V ? 1.0 : 0.95} role="thuyTe" view="front" face={f > sCuu + 20 ? 'smile' : 'fear'} />
              <Person x={V ? W * 0.26 : W * 0.3} y={gy} size={V ? 1.15 : 1.05} role="thachSanh" arms={f < sCuu + 14 ? 'reach' : 'down'} view="threeQuarter" facing="right" halo={0.7} />
            </Layer>
            <LampNight lights={[[W * 0.45, H * 0.5, W * 0.8, 1]]} dark={0.45} warm="#FFD8A0" />
          </DepthCam>
        </SceneLight></Stage>
      )],
      [sDan, (
        // thái tử dâng đàn thần, đàn toả sáng
        <Stage><SceneLight side={1} kind="halo" k={0.9}>
          <DepthCam keys={cam(sDan, s3, 1.2, 1.3, W / 2, gy - (V ? 400 : 330))}>
            <Layer depth={0.5} blur={8}><CaveWall /></Layer>
            <Layer>
              <Person x={W / 2 + (V ? 200 : 260)} y={gy} size={V ? 1.1 : 1.0} role="thuyTe" view="threeQuarter" facing="left" face="smile" arms="offer" />
              <Person x={W / 2 - (V ? 200 : 260)} y={gy} size={V ? 1.15 : 1.05} role="thachSanh" view="threeQuarter" facing="right" face="smile" arms="reach" halo={0.5} />
              <MagicLute x={W / 2 + (V ? 30 : 40)} y={gy - (V ? 420 : 400)} s={V ? 0.6 : 0.55} rot={-60} glow={progress(f, sDan, 20)} />
            </Layer>
            <LampNight lights={[[W / 2, gy - 400, 700, 1]]} dark={0.45} warm="#FFE0A0" flicker={false} />
          </DepthCam>
        </SceneLight></Stage>
      )],
      [s3, (
        // miệng hang đã lấp, ánh vàng rỉ ra qua khe đá
        <Stage><SceneLight side={1} kind="moon" k={0.7}>
          <DepthCam keys={cam(s3, q.end, 1.5, 1.7, W / 2, V ? 1250 : 760)}>
            <Layer><Land time="night" horizon={V ? 820 : 420} ground="earth" hedge={false} sun={null} /><Crags y={(V ? 820 : 420) + 60} h={V ? 600 : 320} night /><CaveMouth x={W / 2} y={V ? 1250 : 760} s={V ? 0.9 : 1.0} cover={1} /></Layer>
            <Rays x={W / 2} y={(V ? 1250 : 760) + 20} angle={180} width={V ? 360 : 460} length={H} color="#FFE6A8" k={0.35 * progress(f, s3 + 10, 30)} count={5} />
            <Glow cx={W / 2} cy={V ? 1220 : 740} r={V ? 360 : 420} color="#FFD27A" opacity={0.4 * progress(f, s3 + 10, 30)} />
          </DepthCam>
        </SceneLight></Stage>
      )],
    ]} />
  );
};

// =====================================================================================================
// 2. Bên hồ sen: lính báo tin → nhắm mắt thở ra (hồi ức gốc đa) → ba lần ra cổng rồi quay vào → cận mặt
// =====================================================================================================
export const LyThongNgoiC: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const b = [0, 1, 2, 3].map((k) => q.beat(k) - 3);
  const hz = V ? 900 : 500;
  // ba lần đi tới cổng rồi quay vào: mỗi lần ~ (b3-b2)/3
  const per = (b[3] - b[2]) / 3; const ph = ((f - b[2]) % per) / per;
  const toward = ph < 0.55; const gx = V ? W * 0.5 : W * 0.72;
  const ltX = toward ? tween(ph, 0, 0.55, gx - (V ? 260 : 420), gx - (V ? 60 : 120)) : tween(ph, 0.55, 1, gx - (V ? 60 : 120), gx - (V ? 260 : 420));
  return (
    <Cuts shots={[
      [0, (
        <Stage><SceneLight side={1} kind="dusk" k={0.9}>
          <DepthCam keys={cam(0, b[1], 1.0, 1.06, W / 2, H / 2)}>
            <Layer><Manor /></Layer>
            <Layer>
              <Person x={V ? W * 0.28 : W * 0.24} y={V ? 1560 : 960} size={V ? 1.15 : 1.05} role="lyThongQuan" pose="sit" view="threeQuarter" facing="right" face={f > 50 ? 'closed' : 'sad'} arms="lap" />
              <Person x={V ? W * 0.62 : W * 0.44} y={V ? 1600 : 990} size={V ? 1.05 : 0.95} role="linh" pose="kneel" view="threeQuarter" facing="left" face="calm" arms="pray" talk={f < q.voEnd ? Math.max(0, Math.sin(f / 3)) * 0.4 : 0} />
            </Layer>
          </DepthCam>
        </SceneLight></Stage>
      )],
      [b[1], (
        <CloseUp f0={b[1]} f1={b[2]} role="lyThongQuan" bg={<Manor />} face="closed" facing="left" light="right" kind="dusk" look={[0, 0]} dx={V ? 0 : 240}
          over={(
            <Memory cx={V ? W * 0.5 : W * 0.27} cy={V ? 300 : H * 0.42} rx={V ? 440 : 400} ry={V ? 220 : 330} k={progress(f, b[1] + 6, 24) * 0.9}>
              <g transform={`translate(${V ? W * 0.5 : W * 0.27},${V ? 480 : H * 0.42 + 260}) scale(${V ? 0.42 : 0.55})`}><BanyanTree x={0} y={0} size={1} dusk /></g>
            </Memory>
          )} />
      )],
      [b[2], (
        <Stage><SceneLight side={1} kind="dusk" k={0.9}>
          <DepthCam keys={cam(b[2], b[3], 1.25, 1.3, gx - (V ? 120 : 200), hz - (V ? 60 : 20))}>
            <Layer><Manor pond={false} /></Layer>
            <Layer><Person x={ltX} y={hz + 60} size={V ? 0.75 : 0.7} role="lyThongQuan" pose="walk" walkPhase={0} view="profile" facing={toward ? 'right' : 'left'} face="sad" /></Layer>
          </DepthCam>
        </SceneLight></Stage>
      )],
      [b[3], <CloseUp f0={b[3]} f1={q.end} role="lyThongQuan" bg={<Manor />} face="sad" facing="right" light="right" kind="dusk" look={[0.5, 0.6]} />],
    ]} />
  );
};

// =====================================================================================================
// 3. Đêm: hồn chằn tinh & đại bàng khiêng rương vàng giấu dưới gốc đa → lính ập tới xích Thạch Sanh → Lý Thông bên cửa sổ, đứng yên
// =====================================================================================================
export const DemHaiBongC: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const s2 = q.beat(1) - 3; const s3 = q.beat(2) - 3;
  const hz = V ? 980 : 560; const gy = V ? 1500 : 960;
  const walk = tween(f, 0, s2, 0, V ? 260 : 380);
  const tree = <BanyanTree x={V ? W * 0.72 : W * 0.74} y={gy} size={V ? 0.9 : 0.85} night shrine={false} />;
  return (
    <Cuts shots={[
      [0, (
        <Stage><SceneLight side={1} kind="moon" k={0.8}>
          <DepthCam keys={cam(0, s2, 1.0, 1.06, W / 2, H / 2)}>
            <Layer><Land time="night" horizon={hz} ground="field" hedge={false} sun={null} />{tree}</Layer>
            <LampNight lights={[[W * 0.4, gy - 300, 600, 0.5]]} dark={0.5} flicker={false} tint="#3A5A7A" />
            <Layer>
              <Glow cx={(V ? W * 0.34 : W * 0.32) + walk} cy={gy - (V ? 300 : 260)} r={V ? 520 : 600} color="#8FE0E8" opacity={0.3} />
              <Ghostly k={1}>
                <g transform={`translate(${walk},0)`}>
                  <ChanTinh x={V ? W * 0.16 : W * 0.18} y={gy} size={V ? 0.55 : 0.5} lunge={0.2} />
                  <TreasureChest x={V ? W * 0.36 : W * 0.32} y={gy - (V ? 260 : 220)} s={V ? 0.6 : 0.55} open={0.6} glow={0.6} />
                  <Eagle x={V ? W * 0.5 : W * 0.44} y={gy - (V ? 520 : 440)} s={V ? 0.4 : 0.35} flip />
                </g>
              </Ghostly>
            </Layer>
          </DepthCam>
        </SceneLight></Stage>
      )],
      [s2, (
        // lính cầm đuốc ập tới gốc đa, xích Thạch Sanh
        <Stage><SceneLight side={1} kind="lamp" k={0.9}>
          <DepthCam keys={cam(s2, s3, 1.0, 1.06, W / 2, H / 2)} handheld={1.5}>
            <Layer><Land time="night" horizon={hz} ground="field" hedge={false} sun={null} />{tree}</Layer>
            <Layer>
              <TreasureChest x={V ? W * 0.82 : W * 0.86} y={gy + 20} s={V ? 0.55 : 0.5} open={1} glow={0.5} />
              <Person x={V ? W * 0.55 : W * 0.6} y={gy + 30} size={V ? 1.05 : 0.95} role="thachSanh" pose="kneel" view="threeQuarter" facing="left" face="fear" arms="pray" />
              <Chain x0={(V ? W * 0.55 : W * 0.6) - 20} y0={gy - (V ? 200 : 180)} x1={V ? W * 0.32 : W * 0.4} y1={gy - (V ? 250 : 220)} sag={40} s={V ? 0.7 : 0.6} />
              {[0, 1, 2].map((i) => <Person key={i} x={(V ? W * 0.1 : W * 0.16) + i * (V ? 130 : 160)} y={gy + 20 + (i % 2) * 20} size={V ? 1.0 : 0.9} role="linh" holding="spear" view="threeQuarter" facing="right" face="angry" arms={i === 2 ? 'point' : undefined} />)}
            </Layer>
            <LampNight lights={[[W * 0.3, gy - 300, 700, 1], [W * 0.6, gy - 260, 500, 0.8]]} dark={0.5} />
          </DepthCam>
        </SceneLight></Stage>
      )],
      [s3, (
        // Lý Thông trong dinh tối, nhìn ra — đứng yên, không làm gì
        <CloseUp f0={s3} f1={q.end} role="lyThongQuan" bg={<Manor night pond={false} />} face="calm" facing="left" light="left" kind="moon" look={[-0.4, 0.2]} />
      )],
    ]} />
  );
};

// =====================================================================================================
// 4. Quỳ trước vua xin xét lại → vua phẩy tay quay đi → công chúa ngoảnh mặt, Lý Thông quỳ một mình
// =====================================================================================================
export const LyThongQuy4C: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const L = hallLayout(W, H, V);
  const s2 = q.beat(1) - 3; const s3 = q.beat(2) - 3;
  const torch = <LampNight lights={[[W * 0.2, H * 0.3, W * 0.7, 0.8], [W * 0.8, H * 0.3, W * 0.7, 0.8], [W / 2, L.hz, W * 0.5, 0.7]]} dark={0.42} />;
  const k = L.floor(0, 0.25); const lt = L.floor(0, 0.75); const cc = L.floor(0.55, 0.35);
  return (
    <Cuts shots={[
      [0, (
        <Stage><SceneLight side={1} kind="lamp" k={0.8}>
          <DepthCam keys={cam(0, s2, 1.0, 1.08, W / 2, H / 2)}><Layer><Court quan /></Layer>{torch}</DepthCam>
        </SceneLight></Stage>
      )],
      [s2, (
        // vua phẩy tay rồi quay lưng đi
        <Stage><SceneLight side={1} kind="lamp" k={0.9}>
          <DepthCam keys={cam(s2, s3, 1.3, 1.35, W / 2, k.y - (V ? 260 : 220))}>
            <Layer><PalaceHall throne={false} /></Layer>
            <Layer>
              <Person x={k.x + tween(f, s2 + 30, 40, 0, V ? 80 : 120)} y={k.y} size={k.s * 1.05} role="vua" view={f < s2 + 30 ? 'front' : 'back'} facing="right" face="stern" arms={f < s2 + 30 ? 'point' : 'hold'} />
              <Person x={lt.x} y={lt.y + 60 * lt.s} size={lt.s} role="lyThongQuan" pose="bow" view="back" facing="right" />
            </Layer>
            {torch}
          </DepthCam>
        </SceneLight></Stage>
      )],
      [s3, (
        // công chúa đứng ngoảnh mặt; Lý Thông quỳ một mình giữa điện vắng
        <Stage><SceneLight side={1} kind="lamp" k={0.8}>
          <DepthCam keys={cam(s3, q.end, 1.0, 1.05, W / 2, H / 2)}>
            <Layer><PalaceHall throne={false} dark={0.3} /></Layer>
            <Layer>
              <Person x={cc.x} y={cc.y} size={cc.s} role="congChua" view="back" facing="right" />
              <Person x={lt.x - (V ? 60 : 160)} y={lt.y + 60 * lt.s} size={lt.s} role="lyThongQuan" pose="kneel" view="threeQuarter" facing="right" face="sad" look={[0.8, -0.2]} />
            </Layer>
            <LampNight lights={[[W * 0.5, H * 0.4, W * 0.5, 0.7]]} dark={0.55} />
          </DepthCam>
        </SceneLight></Stage>
      )],
    ]} />
  );
};

// =====================================================================================================
// 5. Đêm ở ngục: đi dọc hành lang → qua song sắt thấy nó ngủ trên rơm (hồi ức ngoài hiên) → không ai canh → giơ tay định gọi rồi hạ xuống
// =====================================================================================================
export const DemLyThongC: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const b = [0, 1, 2, 3].map((k) => q.beat(k) - 3);
  const floor = V ? H * 0.68 : H * 0.72;
  const cell = (
    <>
      <PrisonCell />
      <StrawBed x={W / 2} y={floor + (V ? 200 : 150)} w={V ? 700 : 760} />
      <LyingPerson x={W / 2} y={floor + (V ? 150 : 110)} size={V ? 1.0 : 0.95} role="thachSanh" face="closed" blanket="#7A3A2C" />
    </>
  );
  const hand = tween(f, b[3] + 6, 18, 0, 1) - tween(f, b[3] + 40, 20, 0, 1);
  return (
    <Cuts shots={[
      [0, (
        // hành lang ngục, Lý Thông cầm đèn bước tới
        <Stage><SceneLight side={1} kind="lamp" k={0.9}>
          <DepthCam keys={cam(0, b[1], 1.0, 1.05, W / 2, H / 2)}>
            <Layer><PrisonCell /></Layer>
            <Layer>
              <Person x={tween(f, 0, b[1], V ? W * 0.15 : W * 0.2, V ? W * 0.45 : W * 0.5)} y={floor + (V ? 240 : 200)} size={V ? 1.2 : 1.1} role="lyThongQuan" pose="walk" view="profile" facing="right" face="sad" />
            </Layer>
            <LampNight lights={[[tween(f, 0, b[1], V ? W * 0.15 : W * 0.2, V ? W * 0.45 : W * 0.5) + 60, floor - 200, 600, 1]]} dark={0.62} />
          </DepthCam>
        </SceneLight></Stage>
      )],
      [b[1], (
        // qua song sắt: nó ngủ trên rơm — như ngày xưa ngoài hiên
        <Stage><SceneLight side={1} kind="moon" k={0.8}>
          <DepthCam keys={cam(b[1], b[2], 1.0, 1.08, W / 2, H * 0.6)}>
            <Layer>{cell}</Layer>
            <Layer depth={1.2} blur={2}><CellBars n={V ? 5 : 8} /></Layer>
            <LampNight lights={[[W * 0.72, H * 0.25, W * 0.8, 0.8]]} dark={0.5} tint="#3A5A7A" flicker={false} />
            <Memory cx={V ? W * 0.5 : W * 0.25} cy={V ? 360 : H * 0.3} rx={V ? 380 : 340} ry={V ? 200 : 220} k={progress(f, b[1] + 50, 24) * 0.9}>
              <g transform={`translate(${V ? W * 0.5 : W * 0.25},${V ? 440 : H * 0.3 + 100})`}>
                <LyingPerson x={0} y={0} size={0.55} role="thachSanh" face="closed" blanket={C.nauLight} />
              </g>
            </Memory>
          </DepthCam>
        </SceneLight></Stage>
      )],
      [b[2], (
        // góc ngục trống: bóng người áo trắng mờ dần rồi tan
        <Stage><SceneLight side={1} kind="moon" k={0.8}>
          <DepthCam keys={cam(b[2], b[3], 1.3, 1.4, W / 2, floor - (V ? 120 : 80))}>
            <Layer>{cell}</Layer>
            <Layer><g opacity={0.5 * (1 - progress(f, b[2] + 10, 50))}><Person x={W / 2 + (V ? 260 : 360)} y={floor + (V ? 120 : 90)} size={V ? 1.0 : 0.95} role="tien" view="front" face="calm" halo={1} /></g></Layer>
            <Layer depth={1.2} blur={2}><CellBars n={V ? 5 : 8} /></Layer>
            <LampNight lights={[[W * 0.72, H * 0.25, W * 0.8, 0.8]]} dark={0.5} tint="#3A5A7A" flicker={false} />
          </DepthCam>
        </SceneLight></Stage>
      )],
      [b[3], (
        // Lý Thông đứng ngoài song, giơ tay định gọi rồi hạ xuống
        <Stage><SceneLight side={-1} kind="lamp" k={0.9}>
          <DepthCam keys={cam(b[3], q.end, 1.0, 1.05, W / 2, H / 2)}>
            <Layer depth={0.5} blur={10}>{cell}<CellBars n={V ? 5 : 8} /></Layer>
            <Layer>
              <Person x={V ? W * 0.4 : W * 0.32} y={V ? H + 260 : H + 220} size={V ? 2.2 : 2.0} role="lyThongQuan" view="threeQuarter" facing="right" face="sad" look={[0.8, 0.6]} arms={hand > 0.5 ? 'reach' : 'down'} />
            </Layer>
            <LampNight lights={[[W * 0.2, H * 0.4, W * 0.7, 1]]} dark={0.55} />
          </DepthCam>
        </SceneLight></Stage>
      )],
    ]} />
  );
};

// =====================================================================================================
// 6. Trong ngục nó gảy đàn → tiếng đàn bay qua cửa sổ, lên tận cung điện
// =====================================================================================================
export const NgucToiThachC: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const s2 = q.beat(1) - 3;
  const floor = V ? H * 0.68 : H * 0.72;
  const wx = W * (V ? 0.7 : 0.72); const wy = V ? 520 : 240;
  return (
    <Cuts shots={[
      [0, (
        <Stage><SceneLight side={1} kind="halo" k={0.9}>
          <DepthCam keys={cam(0, s2 + 10, 1.0, 1.08, W / 2, H * 0.55)}>
            <Layer><PrisonCell window={wx} /></Layer>
            <Layer>
              <Person x={V ? W * 0.4 : W * 0.38} y={floor + (V ? 200 : 160)} size={V ? 1.2 : 1.1} role="thachSanh" pose="sit" view="threeQuarter" facing="right" face="closed" halo={0.6} arms="lap" />
              <MagicLute x={(V ? W * 0.4 : W * 0.38) + (V ? 60 : 50)} y={floor + (V ? 10 : 0)} s={V ? 0.5 : 0.45} rot={-55} glow={1} pluck={1} />
              <NoteTrails x0={(V ? W * 0.4 : W * 0.38) + 40} y0={floor - 120} x1={wx} y1={wy} k={progress(f, 10, 50)} />
            </Layer>
            <LampNight lights={[[V ? W * 0.4 : W * 0.38, floor - 100, 700, 1]]} dark={0.55} warm="#FFE0A0" flicker={false} />
          </DepthCam>
        </SceneLight></Stage>
      )],
      [s2 + 10, (
        // ngoài trời đêm: vệt đàn bay qua mái ngục, tới mái cung điện xa
        <Stage><SceneLight side={1} kind="moon" k={0.8}>
          <DepthCam keys={cam(s2 + 10, q.end, 1.0, 1.06, W / 2, H / 2)}>
            <Layer><Land time="night" horizon={V ? 1100 : 640} ground="yard" hedge={false} sun={null} /><Gate x={V ? W * 0.7 : W * 0.78} y={V ? 1140 : 680} s={V ? 0.5 : 0.45} night /></Layer>
            <Layer><NoteTrails x0={V ? W * 0.05 : W * 0.06} y0={V ? 1500 : 900} x1={V ? W * 0.7 : W * 0.78} y1={V ? 760 : 380} k={progress(f, s2 + 10, 40)} amp={120} /></Layer>
          </DepthCam>
        </SceneLight></Stage>
      )],
    ]} />
  );
};

// =====================================================================================================
// 7. Công chúa nghe đàn, nước mắt chảy → bật cười, lên tiếng → Lý Thông đứng ở cửa nghe → cận mặt
// =====================================================================================================
export const CongChuaNgheC: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const b = [0, 1, 2, 3].map((k) => q.beat(k) - 3);
  const room = <><PalaceHall variant="dinh" throne={false} dark={0.3} /><LampNight lights={[[W * 0.85, H * 0.4, W * 0.5, 0.8], [W * 0.3, H * 0.5, W * 0.4, 0.5]]} dark={0.5} /></>;
  const notes = <NoteTrails x0={V ? -100 : -200} y0={V ? 260 : 90} x1={V ? W * 0.85 : W * 0.8} y1={V ? 420 : 150} k={1} n={2} amp={50} />;
  const L = hallLayout(W, H, V); const cc = L.floor(0.35, 0.4); const door = L.floor(-0.7, 0.6);
  return (
    <Cuts shots={[
      [0, <CloseUp f0={0} f1={b[1]} role="congChua" bg={room} face="sad" tears facing="left" light="left" look={[-0.6, -0.2]} yaw={20} over={notes} />],
      [b[1], <CloseUp f0={b[1]} f1={b[2]} role="congChua" bg={room} face="smile" facing="left" light="left" look={[-0.3, 0]} talk={Math.max(0, Math.sin(f / 3)) * 0.5} over={notes} />],
      [b[2], (
        <Stage><SceneLight side={1} kind="lamp" k={0.9}>
          <DepthCam keys={cam(b[2], b[3], 1.0, 1.05, W / 2, H / 2)}>
            <Layer><PalaceHall variant="dinh" throne={false} dark={0.3} /></Layer>
            <Layer>
              <Person x={cc.x} y={cc.y} size={cc.s} role="congChua" view="threeQuarter" facing="left" face="smile" arms="offer" />
              <Person x={door.x} y={door.y} size={door.s} role="lyThongQuan" view="threeQuarter" facing="right" face="sad" />
            </Layer>
            <LampNight lights={[[cc.x, cc.y - 300, 700, 1]]} dark={0.6} />
          </DepthCam>
        </SceneLight></Stage>
      )],
      [b[3], <CloseUp f0={b[3]} f1={q.end} role="lyThongQuan" bg={room} face="sad" facing="right" light="right" look={[0.6, 0.3]} z={[1.05, 1.15]} />],
    ]} />
  );
};

// =====================================================================================================
// 8. Điện vua: Thạch Sanh đứng giữa quầng sáng kể (bong bóng: gốc đa, miếu, hang) → Lý Thông trong bóng tối
// =====================================================================================================
export const DienVuaThachC: React.FC<SceneProps> = ({ sc, q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const talk = useTalk(sc, q);
  const L = hallLayout(W, H, V);
  const s2 = q.beat(1) - 3;
  const ts = L.floor(0, 0.55); const k = L.floor(0, 0.06);
  const words: [string, React.ReactNode][] = [
    ['đa', <BanyanTree x={0} y={0} size={0.5} shrine={false} />],
    ['miếu', <ChanTinh x={0} y={0} size={0.35} lunge={0.5} />],
    ['hang', <CaveMouth x={0} y={-30} s={0.4} rope={1} night={false} />],
  ];
  return (
    <Cuts shots={[
      [0, (
        <Stage><SceneLight x={ts.x} kind="halo" k={0.9}>
          <DepthCam keys={cam(0, s2, 1.0, 1.06, W / 2, H / 2)}>
            <Layer><PalaceHall /></Layer>
            <Layer>
              <Person x={k.x} y={k.y} size={k.s * 0.95} role="vua" view="front" face="stern" />
              {[-1, 1].map((sd) => [0.3, 0.5].map((z) => { const p = L.floor(sd * 0.45, z); return <Person key={`${sd}${z}`} x={p.x} y={p.y} size={p.s} role="quan" view="threeQuarter" facing={sd < 0 ? 'right' : 'left'} face="stern" />; }))}
              <Glow cx={ts.x} cy={ts.y - 200 * ts.s} r={500 * ts.s} color="#FFE6A8" opacity={0.6} />
              <Person x={ts.x} y={ts.y} size={ts.s} role="thachSanh" view="front" face="calm" talk={talk} halo={1} arms={f % 60 < 30 ? 'point' : 'down'} />
              {words.map(([w, node], i) => {
                const t0 = at(q, w, -4) ?? 20 + i * 30;
                const kk = progress(f, t0, 12) * (1 - progress(f, t0 + 40, 12));
                const cx = W / 2 + (i - 1) * (V ? 300 : 500); const cy = V ? 600 : 220;
                return kk > 0 && <Memory key={w} cx={cx} cy={cy} rx={V ? 150 : 200} ry={V ? 130 : 150} k={kk}><g transform={`translate(${cx},${cy + (V ? 90 : 110)})`}>{node}</g></Memory>;
              })}
            </Layer>
            <LampNight lights={[[ts.x, ts.y - 300, 900, 1]]} dark={0.5} warm="#FFE0A0" flicker={false} />
          </DepthCam>
        </SceneLight></Stage>
      )],
      [s2, (
        <CloseUp f0={s2} f1={q.end} role="lyThongQuan" bg={<><PalaceHall /><LampNight lights={[[W * 0.85, H * 0.4, W * 0.4, 0.9]]} dark={0.75} /></>} face="sad" facing="right" light="right" kind="moon" look={[0.8, 0.2]} />
      )],
    ]} />
  );
};

// =====================================================================================================
// 9. Cây đàn giữa điện (nhân chứng duy nhất) → không ai hỏi tiếng gầm dưới hang → không ai hỏi mẹ tôi
// =====================================================================================================
export const CanCayDanC: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const b = [0, 1, 2, 3].map((k) => q.beat(k) - 3);
  const L = hallLayout(W, H, V); const c = L.floor(0, 0.5);
  const hall = <><PalaceHall /><LampNight lights={[[W / 2, H * 0.55, W * 0.5, 1]]} dark={0.6} flicker={false} /></>;
  return (
    <Cuts shots={[
      [0, (
        <Stage><SceneLight side={1} kind="halo" k={0.9}>
          <DepthCam keys={[[0, 1.0, W / 2, H / 2], [b[2], 1.5, W / 2, c.y - 200 * c.s]]}>
            <Layer>{hall}</Layer>
            <Layer>
              <g transform={`translate(${c.x},${c.y}) scale(${c.s})`}>
                <rect x={-150} y={-70} width={300} height={34} rx={8} fill="#6A3E1E" stroke={C.ink} strokeWidth={4} />
                {[-120, 120].map((dx) => <rect key={dx} x={dx - 12} y={-40} width={24} height={40} fill="#4A2A12" stroke={C.ink} strokeWidth={4} />)}
                <rect x={-120} y={-96} width={240} height={30} rx={14} fill="#B8302A" stroke={C.ink} strokeWidth={4} />
              </g>
              <MagicLute x={c.x} y={c.y - 150 * c.s} s={c.s * 0.6} rot={-12} glow={0.6 + 0.2 * Math.sin(f / 10)} />
              {/* ghost: thái tử Thủy Tề, người tặng đàn, mờ sau cây đàn */}
              <g opacity={0.35 * progress(f, b[1] + 60, 30)}><Person x={c.x + 260 * c.s} y={c.y} size={c.s * 0.9} role="thuyTe" view="front" face="smile" /></g>
            </Layer>
          </DepthCam>
        </SceneLight></Stage>
      )],
      [b[2], (
        <Stage><SceneLight side={1} kind="moon" k={0.6}>
          <DepthCam keys={cam(b[2], b[3], 2.0, 2.2, W / 2, V ? 1250 : 760)} handheld={2}>
            <Layer><Land time="night" horizon={V ? 820 : 420} ground="earth" hedge={false} sun={null} /><Crags y={(V ? 820 : 420) + 60} h={V ? 600 : 320} night /><CaveMouth x={W / 2} y={V ? 1250 : 760} s={V ? 0.9 : 1.0} rope={1} dust={0.6} /></Layer>
            <LampNight lights={[[W / 2, (V ? 1250 : 760) - 200, 380, 0.4]]} dark={0.6} flicker={false} />
            {sepiaOf(W, H)}
          </DepthCam>
        </SceneLight></Stage>
      )],
      [b[3], <CloseUp f0={b[3]} f1={q.end} role="me" bg={hall} face="fear" facing="right" light="right" look={[0.4, 0.6]} />],
    ]} />
  );
};

// =====================================================================================================
// 10. Vua giao mạng mẹ con Lý Thông cho Thạch Sanh → cả triều chờ đợi
// =====================================================================================================
export const VuaGiaoMeC: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const L = hallLayout(W, H, V);
  const s2 = q.beat(1) - 3;
  const k = L.floor(0, 0.08); const ts = L.floor(0.45, 0.5); const lt = L.floor(-0.08, 0.72); const me = L.floor(-0.34, 0.68);
  const torch = <LampNight lights={[[W * 0.2, H * 0.3, W * 0.7, 0.8], [W * 0.8, H * 0.3, W * 0.7, 0.8], [ts.x, ts.y - 200, 600, 0.9]]} dark={0.42} />;
  const scene = (
    <>
      <PalaceHall />
      <Person x={k.x} y={k.y} size={k.s * 0.95} role="vua" view="front" face="stern" arms={f < s2 ? 'point' : 'hold'} />
      {[-1, 1].map((sd) => [0.25, 0.4].map((z) => { const p = L.floor(sd * 0.75, z); return <Person key={`${sd}${z}`} x={p.x} y={p.y} size={p.s} role="quan" view="threeQuarter" facing={sd < 0 ? 'right' : 'left'} face="stern" look={[sd < 0 ? 1 : -1, 0.2]} />; }))}
      <Person x={ts.x} y={ts.y} size={ts.s} role="thachSanh" view="threeQuarter" facing="left" face="calm" halo={0.8} look={[-1, 0.4]} />
      <Person x={me.x} y={me.y + 60 * me.s} size={me.s} role="me" pose="kneel" view="threeQuarter" facing="right" face="fear" arms="pray" />
      <Person x={lt.x} y={lt.y + 60 * lt.s} size={lt.s} role="lyThongQuan" pose="kneel" view="threeQuarter" facing="right" face="sad" look={[0.6, -0.3]} />
    </>
  );
  return (
    <Cuts shots={[
      [0, <Stage><SceneLight side={1} kind="lamp" k={0.85}><DepthCam keys={cam(0, s2, 1.0, 1.04, W / 2, H / 2)}><Layer>{scene}</Layer>{torch}</DepthCam></SceneLight></Stage>],
      [s2, <Stage><SceneLight side={1} kind="lamp" k={0.85}><DepthCam keys={cam(s2, q.end, 1.3, 1.5, ts.x, ts.y - 250 * ts.s)}><Layer>{scene}</Layer>{torch}</DepthCam></SceneLight></Stage>],
    ]} />
  );
};

// =====================================================================================================
// 11. Thạch Sanh lắc đầu tha: "Anh về quê mà sống" → mở cửa ngục → cận Lý Thông → nó bước đi trong quầng sáng
// =====================================================================================================
export const ThachSanhLacC: React.FC<SceneProps> = ({ sc, q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const talk = useTalk(sc, q);
  const b = [0, 1, 2, 3, 4].map((k) => q.beat(k) - 3);
  const hall = <><PalaceHall /><LampNight lights={[[W / 2, H * 0.4, W * 0.7, 0.9]]} dark={0.4} /></>;
  const floor = V ? H * 0.68 : H * 0.72;
  return (
    <Cuts shots={[
      [0, <CloseUp f0={0} f1={b[1]} role="thachSanh" bg={hall} face="calm" facing="left" light="right" kind="halo" yaw={Math.sin(f / 6) * 30} look={[0, 0.3]} />],
      [b[1], (
        // cửa ngục mở, Thạch Sanh đứng đó, mẹ con Lý Thông nhìn ra
        <Stage><SceneLight side={1} kind="halo" k={0.9}>
          <DepthCam keys={cam(b[1], b[2], 1.0, 1.06, W / 2, H / 2)}>
            <Layer><PrisonCell night={false} /></Layer>
            <Layer>
              <Person x={V ? W * 0.3 : W * 0.3} y={floor + (V ? 200 : 160)} size={V ? 1.0 : 0.95} role="me" view="threeQuarter" facing="right" face="fear" />
              <Person x={V ? W * 0.48 : W * 0.44} y={floor + (V ? 210 : 170)} size={V ? 1.05 : 1.0} role="lyThong" view="threeQuarter" facing="right" face="sad" />
              <Glow cx={V ? W * 0.78 : W * 0.72} cy={floor - 100} r={V ? 500 : 520} color="#FFE6A8" opacity={0.55} />
              <Person x={V ? W * 0.78 : W * 0.72} y={floor + (V ? 220 : 180)} size={V ? 1.1 : 1.05} role="thachSanh" view="threeQuarter" facing="left" face="smile" halo={1} arms="offer" talk={talk} />
            </Layer>
            <Layer depth={1.2} blur={2}><g transform={`translate(${-tween(f, b[1], 30, 0, V ? 500 : 900)},0)`}><CellBars n={V ? 5 : 8} /></g></Layer>
          </DepthCam>
        </SceneLight></Stage>
      )],
      [b[2], <CloseUp f0={b[2]} f1={b[4]} role="lyThong" bg={<PrisonCell night={false} />} face="cry" tears facing="right" light="right" kind="halo" look={[0.6, 0.2]} />],
      [b[4], (
        <Stage><SceneLight side={1} kind="halo" k={0.9}>
          <DepthCam keys={cam(b[4], q.end, 1.0, 1.05, W / 2, H / 2)}>
            <Layer><Land time="day" horizon={V ? 980 : 560} ground="yard" hedge={false} /><Gate x={W / 2} y={(V ? 980 : 560) + 40} s={V ? 0.6 : 0.55} open={1} /></Layer>
            <Layer>
              <Glow cx={W / 2} cy={V ? 1300 : 760} r={V ? 500 : 560} color="#FFE6A8" opacity={0.5} />
              <Person x={W / 2} y={tween(f, b[4], q.end - b[4], V ? 1650 : 1060, V ? 1500 : 940)} size={tween(f, b[4], q.end - b[4], V ? 1.0 : 0.95, V ? 0.8 : 0.75)} role="thachSanh" pose="walk" view="back" halo={1} />
              <Person x={V ? W * 0.18 : W * 0.15} y={V ? 1800 : 1110} size={V ? 1.4 : 1.3} role="lyThong" view="threeQuarter" facing="right" face="sad" look={[0.8, 0.2]} />
            </Layer>
          </DepthCam>
        </SceneLight></Stage>
      )],
    ]} />
  );
};

// =====================================================================================================
// 12. Hai mẹ con trên đường quê, nắng → mẹ nói → Lý Thông tin → mây kéo tới
// =====================================================================================================
const Road: React.FC<{ dark?: number }> = ({ dark = 0 }) => {
  const { W, H, vertical: V } = useSize();
  return (
    <g>
      <Countryside time="day" horizon={V ? 1000 : 600} storks={dark < 0.2} />
      <path d={`M ${-200},${H + 100} L ${W * 0.42},${V ? 1010 : 610} L ${W * 0.58},${V ? 1010 : 610} L ${W + 200},${H + 100} Z`} fill="#B89A6A" opacity={0.9} />
      {dark > 0 && (
        <>
          <defs><clipPath id="road-sky"><rect x={-400} y={-400} width={W + 800} height={(V ? 1000 : 600) + 420} /></clipPath></defs>
          <g clipPath="url(#road-sky)"><StormSky k={dark} /></g>
          <rect x={-400} y={V ? 1000 : 600} width={W + 800} height={H + 400} fill="#10141C" opacity={0.45 * dark} />
        </>
      )}
    </g>
  );
};
export const HaiMeConC: React.FC<SceneProps> = ({ sc, q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const talk = useTalk(sc, q);
  const b = [0, 1, 2, 3].map((k) => q.beat(k) - 3);
  const gy = V ? 1600 : 1000;
  const pair = (s: number, x: number, y: number) => (
    <g>
      <Person x={x - 80 * s} y={y} size={s * 0.92} role="me" pose="walk" walkPhase={4} view="profile" facing="right" face="smile" arms="reach" />
      <Person x={x + 70 * s} y={y} size={s} role="lyThong" pose="walk" walkPhase={0} view="profile" facing="right" face="calm" />
    </g>
  );
  return (
    <Cuts shots={[
      [0, (
        <Stage><SceneLight side={1} kind="day" k={0.9}>
          <DepthCam keys={cam(0, b[1], 1.0, 1.05, W / 2, H / 2)}><Layer><Road /></Layer><Layer>{pair(V ? 1.2 : 1.05, tween(f, 0, b[1], W * 0.3, W * 0.55), gy)}</Layer></DepthCam>
        </SceneLight></Stage>
      )],
      [b[1], <CloseUp f0={b[1]} f1={b[2]} role="me" bg={<Road />} face="smile" facing="right" light="right" kind="day" look={[0.6, -0.2]} talk={talk} />],
      [b[2], <CloseUp f0={b[2]} f1={b[3]} role="lyThong" bg={<Road />} face="smile" facing="left" light="right" kind="day" look={[-0.5, 0.1]} />],
      [b[3], (
        // máy lùi xa: hai mẹ con nhỏ dần trên đường, mây đen kéo tới
        <Stage><SceneLight side={1} kind="day" k={0.8}>
          <DepthCam keys={[[b[3], 1.15, W / 2, H * 0.6], [q.end, 1.0, W / 2, H / 2]]}>
            <Layer><Road dark={0.55 * progress(f, b[3], q.end - b[3])} /></Layer>
            <Layer>{pair(V ? 0.55 : 0.5, W / 2, V ? 1200 : 720)}</Layer>
          </DepthCam>
        </SceneLight></Stage>
      )],
    ]} />
  );
};

// =====================================================================================================
// 13. Trời nổi giông → tia sét trắng loá cả khung
// =====================================================================================================
export const TroiNoiGiongC: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const sStrike = at(q, 'sét', -2) ?? q.beat(1) + 40;
  const flash = f >= sStrike ? Math.max(0, 1 - (f - sStrike) / 26) : 0;
  const pre = f >= sStrike - 30 && f < sStrike ? (Math.sin((f - sStrike) * 1.7) > 0.6 ? 0.4 : 0) : 0;
  return (
    <Cuts shots={[
      [0, (
        <Stage><SceneLight side={1} kind="moon" k={0.7}>
          <DepthCam keys={cam(0, sStrike, 1.0, 1.08, W / 2, H / 2)} handheld={1}>
            <Layer><Road dark={1} /></Layer>
            <Layer>
              <Person x={W / 2 - 30} y={V ? 1200 : 720} size={V ? 0.5 : 0.45} role="me" view="threeQuarter" facing="left" face="fear" look={[0, -1]} />
              <Person x={W / 2 + 30} y={V ? 1200 : 720} size={V ? 0.55 : 0.5} role="lyThong" view="threeQuarter" facing="right" face="fear" look={[0, -1]} />
            </Layer>
            <rect x={-400} y={-400} width={W + 800} height={H + 800} fill="#DDE6F4" opacity={pre} />
          </DepthCam>
        </SceneLight></Stage>
      )],
      [sStrike, (
        <Stage><SceneLight side={1} kind="moon" k={0.7}>
          <DepthCam keys={cam(sStrike, q.end, 1.1, 1.1, W / 2, H / 2)} handheld={6 * flash}>
            <Layer><Road dark={1} /></Layer>
            <Lightning x={W * 0.55} y0={-100} y1={V ? 1200 : 720} x2={W / 2} seed={7} k={Math.min(1, flash * 2)} />
            <rect x={-400} y={-400} width={W + 800} height={H + 800} fill="#fff" opacity={Math.min(1, flash * 1.4)} />
          </DepthCam>
        </SceneLight></Stage>
      )],
    ]} />
  );
};

// =====================================================================================================
// 14. Cận mặt đất: bọ hung lăn hòn đất lên dốc, trượt xuống, lại lăn
// =====================================================================================================
export const CanCanhMatC: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const cyc = 140; const t = (f % cyc) / cyc;
  const up = t < 0.75; const p = up ? t / 0.75 : 1 - (t - 0.75) / 0.25;
  const slope = V ? 14 : 12; const rad = (slope * Math.PI) / 180;
  const base = [W * (V ? 0.15 : 0.18), V ? 1500 : 900];
  const run = V ? 600 : 1000;
  const bx = base[0] + p * run; const by = base[1] - p * run * Math.tan(rad);
  const r = V ? 150 : 130;
  const roll = (p * run) / r * (180 / Math.PI);
  return (
    <Stage><SceneLight side={1} kind="dusk" k={0.9}>
      <DepthCam keys={cam(0, q.end, 1.0, 1.08, W / 2, H / 2)}>
        <Layer depth={0.3} blur={14}><Land time="dusk" horizon={V ? 700 : 360} ground="field" hedge={false} /></Layer>
        <Layer>
          {/* dốc đất */}
          <path d={`M -400,${base[1] + 400 * Math.tan(rad)} L ${W + 400},${base[1] - (W + 400 - base[0]) * Math.tan(rad)} L ${W + 400},${H + 400} L -400,${H + 400} Z`} fill="#8E7448" stroke={C.ink} strokeWidth={4} />
          {Array.from({ length: 20 }, (_, i) => { const x = (i * 157) % W; return <circle key={i} cx={x} cy={base[1] - (x - base[0]) * Math.tan(rad) + 30 + (i % 4) * 40} r={4 + (i % 3) * 3} fill="#6A5434" />; })}
          <g transform={`rotate(${-slope} ${bx} ${by})`}>
            <DungBall x={bx + r} y={by} r={r} rot={roll} />
            <DungBeetle x={bx - (V ? 70 : 60)} y={by} s={V ? 1.2 : 1.05} walk={up ? 1 : 0} rot={up ? 0 : -20} />
          </g>
        </Layer>
      </DepthCam>
    </SceneLight></Stage>
  );
};

// =====================================================================================================
// 15. Lý Thông già, đèn tắt dần, chỉ còn đôi mắt nhìn thẳng ống kính
// =====================================================================================================
export const LyThongGia4C: React.FC<SceneProps> = ({ sc, q }) => {
  const f = useCurrentFrame();
  const size = useSize(); const V = size.vertical; const { W, H } = size;
  const talk = useTalk(sc, q);
  const room = makeRoom(size, V ? { back: [200, 420, 880, 1060] } : { back: [440, 150, 1480, 760] });
  const lp = room.floor(0.4, 0.6);
  const s4 = q.beat(3) - 3;
  const dim = progress(f, s4, q.end - s4 - 10, 'sine.in');
  return (
    <Stage><SceneLight side={1} kind="lamp" k={1}>
      <DepthCam keys={[[0, 1.0, W / 2, H / 2], [s4, 1.12, W / 2, (V ? 860 : 500) - 40], [q.end, 1.5, W / 2, (V ? 860 : 500) - 110]]}>
        <Layer depth={0.4} blur={12}><HutRoom room={room} night window="left" props={false} /><OilLamp x={lp.x} y={lp.y} size={lp.s} lit={1 - dim * 0.9} /></Layer>
        <Layer><PersonHead x={W / 2} y={V ? 860 : 500} size={V ? 4.4 : 4.6} role="lyThongOld" view="front" face="calm" look={[0, 0]} talk={talk} light="right" lit={0.8} /></Layer>
        <LampNight lights={[[lp.x, lp.y - 120 * lp.s, 700 * (1 - dim * 0.7), 1]]} dark={0.6 + 0.35 * dim} />
        {/* dải sáng mảnh chỉ còn ngang mắt */}
        <rect x={-400} y={-400} width={W + 800} height={(V ? 860 : 500) - 160 + 400 - 60 * (1 - dim)} fill="#05060A" opacity={0.85 * dim} />
        <rect x={-400} y={(V ? 860 : 500) - 40 + 60 * (1 - dim)} width={W + 800} height={H + 400} fill="#05060A" opacity={0.85 * dim} />
      </DepthCam>
    </SceneLight></Stage>
  );
};

// =====================================================================================================
// 16. Kết: mùa sau
// =====================================================================================================
export const makeKet = makeKet2;
export const ManDen: React.FC = () => <Stage><BlackPaper /></Stage>;

void GoldBow; void BigHand; void LOOK;
