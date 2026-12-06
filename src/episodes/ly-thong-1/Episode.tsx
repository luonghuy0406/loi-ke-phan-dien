// Lời Kẻ Phản Diện – Mùa 1: Lý Thông – Tập 1: Gốc đa. Kịch bản: script.md (mỗi cảnh một khối ##, id khớp SCENES).
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C, W, H, FONT } from '../../kit/theme';
import { progress, tween } from '../../kit/ease';
import { Stage, Paper, Camera, Night } from '../../kit/paper';
import { HutInterior, OilLamp, BambooBed, Altar, Coins, WineJar, Countryside, BanyanTree, HutExterior, WineShop, Crowd, CommunalHouse, VillageDrum, Yard, ChoppingBlock, Guardian, Cloud } from '../../kit/sets';
import { Person, LyingPerson } from '../../characters/Person';
import { SeriesTitle, Outro, StoryBook, BlackPaper } from '../../kit/cards';
import type { SceneDef, SceneProps } from '../../kit/track';
import type { Cues } from '../../kit/timing';
import { VERTICAL_SCENES } from './vertical';
import { MoDauC, DemXuC, GocDaC } from './cinematic';
import { TrangSachC, QuanRuouC, ThapHuongC, BatComC, GanhRuouC, AoTrangC, ThaiTuC, QuanThueC, CaoThiC, MeKhocC, HaiLuaChonC } from './cinematic2';

/** Cảnh đã dựng theo phong cách 2D cel-shaded mới: tự bố cục cho cả khung ngang và dọc. */
const RESPONSIVE = new Set(['mo-dau', 'trang-sach', 'quan-ruou', 'dem-dem-xu', 'thap-huong', 'goc-da', 'bat-com', 'ganh-ruou', 'nguoi-ao-trang', 'thai-tu', 'quan-thue', 'cao-thi', 'me-khoc', 'hai-lua-chon']);

/** Thạch Sanh luôn "đẹp nhưng xa": nhỏ hơn, lùi về sau Lý Thông. */
const TS = 0.82;
/** Toạ độ màn hình của một điểm sân khấu dưới máy quay (zoom z, tâm cx): dùng để khoá khung dọc theo nhân vật. */
const sx = (x: number, z: number, cx: number) => 960 + z * (x - cx);
import timingLong from './timing.json';
import timingShort from './timing-short.json';
import type { Timing } from '../../kit/timing';

export const TIMING = { long: timingLong as Timing, short: timingShort as Timing };
export const EPISODE = 'Tập 1 – Gốc đa';

/** Nhóm hiện dần / ẩn dần (khung cục bộ). */
const Show: React.FC<{ from?: number; to?: number; dur?: number; children: React.ReactNode }> = ({ from = -999, to = 1e9, dur = 14, children }) => {
  const f = useCurrentFrame();
  const o = progress(f, from, dur, 'sine.out') * (1 - progress(f, to, dur, 'sine.in'));
  return o <= 0.001 ? null : <g opacity={o}>{children}</g>;
};
/** Nhãn viết tay trên mảnh giấy (đống xu: thuốc / gạo). */
const Tag: React.FC<{ x: number; y: number; t: string; at: number }> = ({ x, y, t, at }) => {
  const f = useCurrentFrame(); const p = progress(f, at, 12, 'back.out(2)');
  if (p <= 0) return null;
  return (
    <g transform={`translate(${x},${y}) scale(${p}) rotate(-4)`}>
      <rect x={-70} y={-30} width={140} height={54} fill={C.diep} stroke={C.ink} strokeWidth={3.5} />
      <text y={10} textAnchor="middle" fontFamily={FONT.bodyItalic} fontSize={34} fill={C.sonDeep}>{t}</text>
    </g>
  );
};

// ---------- 0. Mở đầu: màn đen, đèn dầu bật sáng, Lý Thông già ----------
const MoDau: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const lit = progress(f, 18, 40, 'power2.out');
  return (
    <Stage>
      <Camera keys={[[0, 1.3, 980, 760], [q.end, 1.15, 960, 700]]}>
        <HutInterior night door="none" />
        <rect x={700} y={830} width={620} height={30} rx={8} fill={C.nau} opacity={0.6} />
        <Person x={900} y={870} role="lyThongOld" pose="sit" arms="hold" face={f > q.vo ? 'tired' : 'closed'} look={[0.6, 0.2]} lit={lit} />
        <OilLamp x={1130} y={862} size={1.1} lit={lit} />
        <Night dark={0.96 - 0.12 * lit} lights={[[1130, 775, 40 + 560 * lit, lit]]} />
      </Camera>
      <SeriesTitle at={q.start + 40} out={q.vo - 20} y={250} episode="Tập 1 – Gốc đa" />
    </Stage>
  );
};

// ---------- 1. Trang sách cổ tích, gió lật từng trang ----------
const TrangSach: React.FC<SceneProps> = ({ q }) => {
  const flips = [q.cue('phản'), q.cue('cướp'), q.cue('lấp'), q.cue('Nhưng') - 40].filter((x, i, a) => a.indexOf(x) === i);
  return (
    <Stage>
      <Camera keys={[[0, 1.0, 960, 540], [q.end, 1.12, 1100, 560]]}>
        <Paper tone="#7A5636" diep={0} />
        <rect x={-300} y={-300} width={W + 600} height={H + 600} fill="url(#lk-hatch)" opacity={0.2} />
        <StoryBook x={W / 2} y={560} size={0.92} flips={flips} />
      </Camera>
    </Stage>
  );
};

// ---------- 2. Quán rượu ven chợ: cậu bé gánh rượu, ngã vỡ vò, bị đánh, hôm sau lại gánh ----------
const QuanRuou: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const fall = q.cue('ngã'); const again = q.cue('hôm');
  const walk1 = tween(f, 0, Math.max(1, fall - 10), 260, 900, 'none');
  const walk2 = tween(f, again, q.end - again, 300, 760, 'none');
  return (
    <Stage>
      <Camera keys={[[0, 1.05, 760, 560], [fall, 1.15, 900, 620], [again + 10, 1.05, 700, 560]]}>
        <Countryside time="day" horizon={600} fields={false} storks={false} />
        <WineShop x={1500} y={860} size={1.05} />
        <Crowd x={1000} y={760} n={7} spread={900} />
        <Show to={fall - 6} dur={6}>
          <Person x={walk1} y={950} role="lyThongYoung" pose="walk" holding="pole" jars={[1, 1]} facing="right" face="tired" tilt={-7} sweat size={1.05} />
        </Show>
        <Show from={fall - 6} to={again - 8} dur={6}>
          <WineJar x={900} y={970} broken={progress(f, fall, 10, 'power3.out')} size={1.2} />
          <Person x={1040} y={960} role="lyThongYoung" pose="kneel" arms="wipe" face="cry" size={1.05} facing="left" />
          <Show from={q.cue('chủ')}><Person x={1290} y={960} role="chuNo" arms="shout" face="shout" facing="left" /></Show>
        </Show>
        <Show from={again - 8} dur={10}>
          <Person x={walk2} y={950} role="lyThongYoung" pose="walk" holding="pole" jars={[1, 1]} facing="right" face="stern" tilt={-7} size={1.05} />
        </Show>
      </Camera>
    </Stage>
  );
};

// ---------- 3. Đêm: mẹ ho trên chõng, Lý Thông đếm xu chia hai đống ----------
const DemXu: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const n1 = Math.min(7, Math.floor(Math.max(0, f - 20) / 16)); const n2 = Math.min(5, Math.floor(Math.max(0, f - 40) / 22));
  const cough = f % 150 < 30 ? 1 : 0;
  return (
    <Stage>
      <Camera keys={[[0, 1.0, 960, 560], [q.cue('Đống'), 1.12, 1040, 640], [q.end, 1.16, 1040, 650]]}>
        <HutInterior night door="none" />
        <BambooBed x={700} y={830} w={480} />
        <LyingPerson x={740} y={816} cough={cough} />
        <Person x={1220} y={950} role="lyThong" pose="sit" arms="count" face="tired" look={[-0.4, 0.8]} lit={1} litSide="right" />
        <Coins x={1130} y={975} n={Math.max(1, n1)} />
        <Coins x={1300} y={975} n={Math.max(1, n2)} />
        <Tag x={1120} y={1040} t="thuốc" at={q.cue('thuốc')} />
        <Tag x={1310} y={1040} t="gạo" at={q.cue('gạo')} />
        <OilLamp x={1440} y={955} />
        <Night dark={0.82} lights={[[1440, 870, 540, 1], [760, 760, 280, 0.45]]} />
      </Camera>
    </Stage>
  );
};

// ---------- 4. Thắp hương, không có gì xảy ra; cận mặt ở câu "Làm sao con khóc?" ----------
const ThapHuong: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame(); const ask = q.cue('Làm');
  return (
    <Stage>
      <Camera keys={[[0, 1.0, 960, 540], [ask - 24, 1.08, 1000, 560], [ask + 6, 1.85, 875, 690], [q.end, 1.95, 875, 690]]}>
        <HutInterior door="none" />
        <Altar x={1180} y={860} size={1.15} />
        <Person x={860} y={960} role="lyThong" pose="kneel" arms="pray" holding="incense" face={f > ask ? 'sad' : 'closed'} tears={f > ask + 20} facing="right" look={[0.6, -0.4]} />
        <Night dark={0.45} flicker={false} lights={[[1180, 480, 600, 0.8]]} />
      </Camera>
    </Stage>
  );
};
const thapFocus = (q: Cues): [number, number][] => { const ask = q.cue('Làm'); return [[0, sx(900, 1, 960)], [ask - 24, sx(900, 1.08, 1000)], [ask + 6, 960]]; };

// ---------- 5. Gốc đa: chàng trai vác bó củi khổng lồ, quầng sáng vàng ----------
const GocDa: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const tsx = tween(f, 0, q.vo + 60, 1760, 1240, 'power1.out');
  return (
    <Stage>
      <Camera keys={[[0, 1.0, 960, 540], [q.cue('mình'), 1.12, 1000, 600]]}>
        <Countryside time="dusk" horizon={640} />
        <BanyanTree x={640} y={930} size={0.95} />
        <Person x={tsx} y={915} role="thachSanh" size={TS} pose={f < q.vo + 60 ? 'walk' : 'stand'} holding="firewood" facing="left" halo={progress(f, 10, 40)} />
        <Person x={430} y={985} role="lyThong" size={1.06} face={f > q.cue('mình') ? 'sad' : 'calm'} facing="right" arms="down" look={[1, 0]} />
      </Camera>
    </Stage>
  );
};

// ---------- 6. Bát cơm, kết nghĩa, mẹ sửa áo: nhà có tiếng cười ----------
const BatCom: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const laugh = f >= q.cue('cười') - 10;
  return (
    <Stage>
      <Camera keys={[[0, 1.1, 960, 620], [q.cue('áo'), 1.0, 1000, 560]]}>
        <HutInterior door="right" doorOpen={1} />
        <rect x={560} y={880} width={820} height={90} fill={C.rom} stroke={C.ink} strokeWidth={4} />
        <rect x={560} y={880} width={820} height={90} fill="url(#lk-hatch)" />
        <Person x={800} y={905} role="thachSanh" size={TS} pose="sit" holding="bowl" face={laugh ? 'smile' : 'calm'} halo={0.35} facing="right" />
        <Person x={1140} y={935} role="lyThong" pose="sit" arms="hold" holding="cup" face="smile" facing="left" />
        <Show from={q.cue('Mẹ')}>
          <Person x={tween(f, q.cue('Mẹ'), 40, 1700, 1480)} y={950} role="me" arms="offer" face="smile" facing="left" />
        </Show>
      </Camera>
    </Stage>
  );
};

// ---------- 7. Hai anh em gánh rượu: Thạch Sanh bốn vò nhẹ tênh, Lý Thông hai vò mồ hôi ----------
const GanhRuou: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const x = tween(f, 0, q.end, 380, 1240, 'none');
  const memo = q.cue('nhớ');
  return (
    <Stage>
      <Camera keys={[[0, 1.05, 800, 560], [q.end, 1.05, 1200, 560]]}>
        <Countryside time="day" horizon={620} />
        <Person x={x + 420} y={920} role="thachSanh" size={TS} pose="walk" holding="pole" jars={[2, 2]} facing="right" face="smile" halo={0.4} walkPhase={8} />
        <Person x={x} y={960} role="lyThong" pose="walk" holding="pole" jars={[1, 1]} facing="right" face="tired" sweat tilt={-5} />
        <Show from={memo} dur={20}>
          <g transform={`translate(${x - 60},300)`}>
            <circle r={190} fill={C.paperDeep} stroke={C.ink} strokeWidth={5} opacity={0.9} />
            <g opacity={0.75}>
              <WineJar x={-50} y={110} broken={1} size={0.7} />
              <Person x={40} y={120} role="lyThongYoung" pose="kneel" face="cry" arms="wipe" size={0.55} facing="left" />
            </g>
          </g>
        </Show>
      </Camera>
    </Stage>
  );
};

// ---------- 8. Đêm: người áo trắng canh trên mái, Lý Thông hé cửa sững sờ ----------
const DOOR = { x0: 876, x1: 1057, y0: 582, y1: 860 }; // khung cửa của HutExterior size 1.7 đặt ở (960, 860)
const AoTrang: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const g = q.cue('áo');
  const snake = progress(f, q.cue('Rắn'), 50, 'power1.in');
  const peek = progress(f, 20, 40, 'sine.out');
  return (
    <Stage>
      <Camera keys={[[0, 1.0, 960, 540], [g - 10, 1.0, 960, 520], [q.end, 1.12, 960, 470]]}>
        <Countryside time="night" horizon={520} fields={false} />
        <Yard night y={860} />
        <HutExterior x={960} y={860} size={1.7} night doorGlow={0.45} surround={false} />
        {/* Thạch Sanh ngủ trên chiếu ngoài hiên, vẫn có quầng vàng mờ */}
        <ellipse cx={470} cy={960} rx={230} ry={70} fill="url(#lk-glow-halo)" opacity={0.55} />
        <rect x={300} y={950} width={340} height={30} rx={6} fill="#6B5A3A" stroke={C.ink} strokeWidth={3} />
        <LyingPerson x={420} y={950} role="thachSanh" size={0.85} />
        {/* Lý Thông hé cửa nhìn ra: chỉ lộ trong khung cửa */}
        <clipPath id="ao-trang-door"><rect x={DOOR.x0} y={DOOR.y0} width={DOOR.x1 - DOOR.x0} height={DOOR.y1 - DOOR.y0} /></clipPath>
        <g clipPath="url(#ao-trang-door)">
          <Person x={1040 - peek * 50} y={862} role="lyThong" size={0.64} face={f > g ? 'fear' : 'calm'} facing="left" look={[-0.6, -1]} lit={0.6} litSide="right" />
        </g>
        {/* người áo trắng đứng canh trên nóc suốt nửa sau cảnh */}
        <Show from={g - 20} dur={36}><Guardian x={1000} y={262} size={0.62} /></Show>
        {q.has('Rắn') && snake > 0 && snake < 1 && (
          <path d={`M ${300 - snake * 400},1010 q 30,-20 60,0 t 60,0 t 60,0`} stroke={C.laDeep} strokeWidth={14} fill="none" strokeLinecap="round" />
        )}
        <Night dark={0.75} lights={[[966, 720, 260, 0.8], [470, 940, 240, 0.7], [1000, 120, 320, f > g ? 0.9 : 0]]} />
      </Camera>
    </Stage>
  );
};
const aoTrangFocus = (q: Cues): [number, number][] => [[0, 560], [Math.max(40, q.cue('áo') - 50), 980]];

// ---------- 9. Lý Thông bên đèn dầu, tay nắm chặt; thoáng hiện cảnh thiên thần dạy võ; cận mặt ở "học ở chợ" ----------
const ThaiTu: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const v0 = q.cue('thái'); const v1 = q.cue('Còn'); const cho = q.cue('chợ');
  const shake = f > v1 ? Math.sin(f * 1.7) * 1.2 : 0;
  return (
    <Stage>
      <Camera keys={[[0, 1.0, 960, 540], [v1, 1.0, 960, 540], [cho - 16, 1.2, 960, 650], [cho + 8, 1.9, 975, 740], [q.end, 2.0, 975, 740]]}>
        <BlackPaper />
        <Show from={v0} to={v1 - 6} dur={24}>
          <g transform="translate(960,360)">
            <circle r={330} fill="url(#lk-glow-halo)" opacity={0.7} />
            {[[-260, 60, 0.9], [240, 80, 0.8], [0, 160, 1]].map(([cx, cy, s], i) => <g key={i} transform={`translate(${cx},${cy}) scale(${s})`}><Cloud /></g>)}
            <Person x={-100} y={140} role="tien" arms="point" facing="right" size={0.62} />
            <Person x={110} y={140} role="thachSanh" arms="chop" facing="left" size={0.62 * TS} halo />
          </g>
        </Show>
        <g transform={`translate(${shake},0)`}>
          <Person x={960} y={960} role="lyThong" pose="sit" arms="fist" face={f > v1 ? 'stern' : 'sad'} look={[0.3, -1]} lit={1} litSide="right" />
        </g>
        <OilLamp x={1160} y={985} size={0.95} />
        <Night dark={0.82} lights={[[1160, 900, 460, 1]]} />
      </Camera>
    </Stage>
  );
};

// ---------- 10. Quan thu thuế quát nạt, đá đổ vò; Lý Thông cúi nhặt xu ----------
const QuanThue: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const kick = q.start + 34;
  return (
    <Stage>
      <Camera keys={[[0, 1.0, 960, 560], [q.cue('Một'), 1.2, 900, 660]]}>
        <Countryside time="day" horizon={600} fields={false} storks={false} />
        <WineShop x={1620} y={860} size={0.9} />
        <Crowd x={900} y={760} n={6} spread={800} turnAway={0.6} />
        <Person x={1240} y={960} role="quan" arms={f < kick + 20 ? 'shout' : 'point'} face="shout" facing="left" />
        <Person x={1420} y={960} role="linh" holding="spear" facing="left" face="stern" />
        <WineJar x={980} y={975} tipped={progress(f, kick, 8)} broken={f > kick + 8 ? progress(f, kick + 8, 10) : 0} size={1.1} />
        {Array.from({ length: 6 }, (_, i) => {
          const p = progress(f, kick + 6, 24, 'power2.out');
          return <ellipse key={i} cx={940 - p * (40 + i * 34)} cy={985 + (i % 2) * 14} rx={13} ry={5} fill={C.hoe} stroke={C.ink} strokeWidth={2.5} opacity={p > 0 ? 1 : 0} />;
        })}
        <Person x={720} y={960} role="lyThong" pose="kneel" arms="reach" face="sad" facing="right" look={[0.3, 1]} />
      </Camera>
    </Stage>
  );
};

// ---------- 11. Trống làng dồn, cáo thị ở đình, tên nhà Lý Thông khoanh đỏ, dân làng tránh mặt ----------
const CaoThi: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const hits: number[] = []; let t = 6; let gap = 18; while (t < 168) { hits.push(t); t += gap; gap = Math.max(4, gap * 0.86); }
  const mine = q.cue('nhà');
  return (
    <Stage>
      <Camera keys={[[0, 1.0, 960, 540], [q.cue('Triều'), 1.05, 960, 500], [mine, 1.6, 960, 420], [mine + 60, 1.7, 960, 410], [q.end, 1.6, 820, 640]]}>
        <Paper tone="#D9C29A" />
        <CommunalHouse x={960} y={860} size={1.05} notice={progress(f, mine, 20, 'power2.inOut')} />
        <VillageDrum x={240} y={960} hits={hits} />
        <Crowd x={1350} y={1000} n={5} spread={600} turnAway={progress(f, q.cue('Triều'), 60)} color="#7A6A55" />
        <Person x={760} y={1010} role="lyThong" face={f > mine ? 'fear' : 'calm'} facing="right" look={[0.5, -1]} />
      </Camera>
    </Stage>
  );
};

// ---------- 12. Mẹ ôm Lý Thông khóc nấc ----------
const MeKhoc: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const sob = Math.max(0, Math.sin(f / 5)) * 4;
  return (
    <Stage>
      <Camera keys={[[0, 1.2, 980, 640], [Math.round(q.vo + (q.voEnd - q.vo) * 0.35), 1.8, 955, 700], [q.end, 1.9, 955, 705]]}>
        <HutInterior night door="none" />
        <OilLamp x={1400} y={930} />
        <Person x={910} y={955} role="lyThong" pose="kneel" arms="down" face="sad" tears facing="right" look={[0.4, 0.4]} lit={0.8} litSide="right" />
        <g transform={`translate(0,${sob})`}>
          <Person x={1010} y={955} role="me" pose="kneel" arms="embrace" face="cry" facing="left" tilt={-7} lit={0.8} litSide="right" />
        </g>
        <Night dark={0.8} lights={[[1400, 860, 560, 1], [960, 720, 240, 0.4]]} />
      </Camera>
    </Stage>
  );
};

// ---------- 13. Rạng sáng: Lý Thông ngồi trong khung cửa tối, đèn dầu sắp tàn; qua cửa thấy Thạch Sanh nhỏ bổ củi trong quầng sáng ----------
const HaiLuaChon: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const chop = Math.sin(f / 9) > 0.6;
  const dawn = progress(f, 0, q.end, 'sine.inOut');
  const lampLit = 0.55 - 0.3 * dawn + 0.12 * Math.sin(f / 2.7) * Math.sin(f / 5.3);
  const D = { x: 900, y: 230, w: 660, h: 640 }; // khung cửa
  return (
    <Stage>
      <Camera keys={[[0, 1.0, 960, 540], [q.cue('hai'), 1.12, 900, 560], [Math.round(q.voEnd - 40), 1.25, 820, 600], [q.end, 1.7, 770, 760]]}>
        <HutInterior night door="none" props={false} />
        {/* ngoài cửa: sân lúc rạng sáng, Thạch Sanh nhỏ bổ củi, có quầng vàng */}
        <svg x={D.x} y={D.y} width={D.w} height={D.h} viewBox="560 300 900 873" preserveAspectRatio="xMidYMid slice">
          <Countryside time="dusk" horizon={640} fields={false} storks={false} />
          <Yard y={820} />
          <ChoppingBlock x={940} y={950} split={chop ? 1 : 0} size={0.8} />
          <Person x={820} y={960} role="thachSanh" size={0.62} arms={chop ? 'down' : 'chop'} holding="axe" facing="right" halo />
        </svg>
        {/* khung cửa gỗ cũ */}
        <rect x={D.x - 26} y={D.y - 26} width={D.w + 52} height={26} fill={C.nau} stroke={C.ink} strokeWidth={5} />
        {[D.x - 26, D.x + D.w].map((x) => <rect key={x} x={x} y={D.y - 26} width={26} height={D.h + 26} fill={C.nau} stroke={C.ink} strokeWidth={5} />)}
        <rect x={D.x - 40} y={D.y + D.h} width={D.w + 80} height={20} fill={C.nau} stroke={C.ink} strokeWidth={5} />
        {/* bên trong: Lý Thông ngồi tối, đèn dầu sắp tàn */}
        <BambooBed x={560} y={860} w={420} />
        <Person x={760} y={985} role="lyThong" size={1.18} pose="sit" arms="fist" face="tired" facing="right" look={[1, -0.2]} lit={lampLit} litSide="left" />
        <OilLamp x={540} y={1000} size={1.0} lit={Math.max(0.2, lampLit)} />
        <Night dark={0.86} flicker={false} lights={[[D.x + D.w / 2, D.y + D.h / 2, 520, 1], [540, 900, 300 * lampLit + 120, 0.8], [780, 700, 260, 0.25 + 0.3 * dawn]]} />
      </Camera>
    </Stage>
  );
};
const haiFocus = (q: Cues): [number, number][] => [[0, 925], [q.cue('hai'), 900], [Math.round(q.voEnd - 40), 946], [q.end, 960]];

// ---------- 14. Kết: câu hỏi của series, thẻ tập sau (HTML, tự dàn theo khung) ----------
const Ket: React.FC<SceneProps> = ({ q, cut }) => (
  <>
    <Stage><BlackPaper /></Stage>
    <Outro at={q.vo} nextAt={q.voEnd + 20} next={(timingLong as Timing).next} vertical={cut !== 'long'} />
  </>
);

const BASE: SceneDef[] = [
  { id: 'mo-dau', C: MoDauC, focus: 980, dark: true },
  { id: 'trang-sach', C: TrangSachC, enter: 'black', focus: [[0, 960], [200, 1200]], sfx: (q) => [q.cue('phản'), q.cue('cướp'), q.cue('lấp'), q.cue('Nhưng') - 40].map((at) => [at, 'page'] as [number, 'page']) },
  { id: 'quan-ruou', C: QuanRuouC, focus: [[0, 760], [300, 960]], sfx: (q) => [[q.cue('ngã'), 'thud'], [q.cue('ngã') + 4, 'shatter']] },
  { id: 'dem-dem-xu', C: DemXuC, enter: 'black', focus: (q) => [[0, sx(740, 1, 960)], [q.cue('Đống') - 30, sx(760, 1.08, 1010)], [q.cue('Đống'), sx(1220, 1.12, 1040)]], dark: true, sfx: (q) => [[10, 'cough'], [160, 'cough', 0.8], [q.cue('Đống'), 'coins'], [q.cue('kia'), 'coins'], [310, 'cough', 0.7]] },
  { id: 'thap-huong', C: ThapHuongC, focus: thapFocus },
  { id: 'goc-da', C: GocDaC, enter: 'black', focus: [[0, 1400], [220, 1200], [330, 520]] },
  { id: 'bat-com', C: BatComC, focus: [[0, 960], [300, 1100]] },
  { id: 'ganh-ruou', C: GanhRuouC, focus: [[0, 700], [400, 1300]] },
  { id: 'nguoi-ao-trang', C: AoTrangC, enter: 'black', focus: aoTrangFocus, dark: true, sfx: (q) => [[q.cue('áo'), 'bell'], [30, 'creak', 0.6]] },
  { id: 'thai-tu', C: ThaiTuC, focus: (q) => [[0, 1000], [q.cue('chợ') + 8, 960]], dark: true },
  { id: 'quan-thue', C: QuanThueC, enter: 'black', focus: [[0, 1100], [120, 820]], sfx: (q) => [[q.start + 34, 'thud'], [q.start + 42, 'shatter'], [q.start + 46, 'coin-drop']] },
  { id: 'cao-thi', C: CaoThiC, focus: (q) => [[0, sx(800, 1, 960)], [q.cue('Triều'), sx(820, 1.05, 960)], [q.cue('nhà'), 960], [q.end - 30, sx(780, 1.6, 860)]] },
  { id: 'me-khoc', C: MeKhocC, enter: 'black', focus: (q) => [[0, 960]], dark: true },
  { id: 'hai-lua-chon', C: HaiLuaChonC, focus: haiFocus },
  { id: 'ket', C: Ket, enter: 'black', native: true, dark: true },
];

/** Bản ngắn: cảnh có bố cục dọc riêng (vertical.tsx) thì vẽ khung dọc 1080×1920; cảnh chưa có thì cắt từ khung ngang. */
const pick = (L: React.FC<SceneProps>, V: React.FC<SceneProps>): React.FC<SceneProps> => {
  const Picked: React.FC<SceneProps> = (p) => (p.cut !== 'long' ? <V {...p} /> : <L {...p} />);
  return Picked;
};
export const SCENES: SceneDef[] = BASE.map((d) => (RESPONSIVE.has(d.id) ? d : VERTICAL_SCENES[d.id] ? { ...d, C: pick(d.C, VERTICAL_SCENES[d.id]) } : d.native ? d : { ...d, crop: true }));

// cảnh Đông Hồ cũ (giữ để so sánh, không còn dùng)
void MoDau; void DemXu; void GocDa; void TrangSach; void QuanRuou; void ThapHuong; void BatCom; void GanhRuou; void AoTrang; void ThaiTu; void QuanThue; void CaoThi; void MeKhoc; void HaiLuaChon;
