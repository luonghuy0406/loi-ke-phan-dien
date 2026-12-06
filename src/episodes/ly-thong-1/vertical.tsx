// Tập 1 – bố cục DỌC dựng riêng cho bản ngắn (khung 1080×1920), không cắt từ khung ngang.
// Quy ước khung dọc:
//   • Hành động ở dải giữa (y ≈ 300–1230). Chân nhân vật đặt ở y ≈ 1200–1240.
//   • Phụ đề ở y ≈ 1250–1420: dưới chân nhân vật, không đè mặt.
//   • Dải dưới cùng (y > 1540) để nền và tiền cảnh, vì giao diện TikTok/Reels che dải này.
//   • Thạch Sanh luôn nhỏ hơn và lùi xa hơn Lý Thông. Vàng chỉ dành cho trời.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C, FONT } from '../../kit/theme';
import { progress, tween } from '../../kit/ease';
import { Stage, Paper, Camera, Night } from '../../kit/paper';
import { HutInterior, OilLamp, Altar, Countryside, BanyanTree, HutExterior, Crowd, CommunalHouse, VillageDrum, Yard, ChoppingBlock, Guardian, Cloud, StrawMat, WineShop, MarketStall, WineJar, BambooBed, Coins } from '../../kit/sets';
import { Person, LyingPerson } from '../../characters/Person';
import { SeriesTitle, StoryBook, BlackPaper } from '../../kit/cards';
import type { SceneProps } from '../../kit/track';

const TS = 0.86; // Thạch Sanh: nhỏ hơn Lý Thông (1.12–1.25)

const Show: React.FC<{ from?: number; to?: number; dur?: number; children: React.ReactNode }> = ({ from = -999, to = 1e9, dur = 14, children }) => {
  const f = useCurrentFrame();
  const o = progress(f, from, dur, 'sine.out') * (1 - progress(f, to, dur, 'sine.in'));
  return o <= 0.001 ? null : <g opacity={o}>{children}</g>;
};

// 0. Mở đầu: Lý Thông già ngồi bên đèn dầu; tên series ở khoảng tối phía trên
export const MoDauV: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const lit = progress(f, 18, 40, 'power2.out');
  return (
    <Stage>
      <Camera keys={[[0, 1.22, 540, 1010], [q.end, 1.06, 540, 980]]}>
        <HutInterior night door="none" />
        <StrawMat x={560} y={1225} w={620} h={110} />
        <Person x={470} y={1215} size={1.25} role="lyThongOld" pose="sit" arms="hold" face={f > q.vo ? 'tired' : 'closed'} look={[0.6, 0.2]} lit={lit} litSide="right" />
        <OilLamp x={760} y={1215} size={1.25} lit={lit} />
        <Night dark={0.96 - 0.12 * lit} lights={[[760, 1100, 40 + 520 * lit, lit]]} />
      </Camera>
      <g transform="translate(540,560) scale(0.74)"><SeriesTitle x={0} y={0} at={q.start + 40} out={q.vo - 20} episode="Tập 1 – Gốc đa" /></g>
    </Stage>
  );
};

// 1. Trang sách cổ tích, giấy lật
export const TrangSachV: React.FC<SceneProps> = ({ q }) => {
  const flips = [q.cue('phản'), q.cue('cướp'), q.cue('lấp'), q.cue('Nhưng') - 40].filter((x, i, a) => a.indexOf(x) === i);
  return (
    <Stage>
      <Camera keys={[[0, 1.0, 540, 960], [q.end, 1.08, 560, 880]]}>
        <Paper tone="#7A5636" diep={0} />
        <rect x={-300} y={-300} width={1680} height={2520} fill="url(#lk-hatch)" opacity={0.2} />
        <StoryBook x={540} y={700} size={0.82} flips={flips} />
      </Camera>
    </Stage>
  );
};

// 4. Thắp hương; cận mặt ở "Làm sao con khóc?"
export const ThapHuongV: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame(); const ask = q.cue('Làm');
  return (
    <Stage>
      <Camera keys={[[0, 1.0, 540, 960], [ask - 24, 1.06, 560, 980], [ask + 6, 1.9, 420, 905], [q.end, 2.0, 420, 905]]}>
        <HutInterior door="none" />
        <Altar x={760} y={1140} size={1.05} />
        <Person x={400} y={1215} size={1.15} role="lyThong" pose="kneel" arms="pray" holding="incense" face={f > ask ? 'sad' : 'closed'} tears={f > ask + 20} facing="right" look={[0.6, -0.4]} />
        <Night dark={0.45} flicker={false} lights={[[760, 760, 520, 0.8]]} />
      </Camera>
    </Stage>
  );
};

// 5. Gốc đa: Lý Thông tiền cảnh, Thạch Sanh vác củi từ xa đi lại trong quầng vàng
export const GocDaV: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const tsx = tween(f, 0, q.vo + 60, 1200, 800, 'power1.out');
  return (
    <Stage>
      <Camera keys={[[0, 1.0, 540, 960], [q.cue('mình'), 1.1, 520, 990]]}>
        <Countryside time="dusk" horizon={1000} />
        <BanyanTree x={470} y={1180} size={0.82} />
        <Person x={tsx} y={1165} size={TS} role="thachSanh" pose={f < q.vo + 60 ? 'walk' : 'stand'} holding="firewood" facing="left" halo={progress(f, 10, 40)} />
        <Person x={250} y={1240} size={1.14} role="lyThong" face={f > q.cue('mình') ? 'sad' : 'calm'} facing="right" arms="down" look={[1, 0]} />
      </Camera>
    </Stage>
  );
};

// 8. Đêm: Lý Thông hé cửa; người áo trắng canh trên nóc; Thạch Sanh ngủ ngoài hiên
export const AoTrangV: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const g = q.cue('áo');
  const peek = progress(f, 20, 40, 'sine.out');
  const hs = 1.4 * 0.82; const hx = 540; const hy = 1200; // HutExterior size 1.4 (tỉ lệ trong 0.82)
  const D = { x0: hx - 60 * hs, x1: hx + 70 * hs, y0: hy - 200 * hs, y1: hy };
  return (
    <Stage>
      <Camera keys={[[0, 1.0, 540, 960], [g - 10, 1.0, 540, 960], [q.end, 1.1, 560, 900]]}>
        <Countryside time="night" horizon={900} fields={false} />
        <Yard night y={1200} />
        <HutExterior x={hx} y={hy} size={1.4} night doorGlow={0.45} surround={false} />
        <ellipse cx={270} cy={1232} rx={190} ry={60} fill="url(#lk-glow-halo)" opacity={0.55} />
        <rect x={120} y={1222} width={300} height={26} rx={6} fill="#6B5A3A" stroke={C.ink} strokeWidth={3} />
        <LyingPerson x={250} y={1222} role="thachSanh" size={0.7} />
        <clipPath id="ao-trang-door-v"><rect x={D.x0} y={D.y0} width={D.x1 - D.x0} height={D.y1 - D.y0} /></clipPath>
        <g clipPath="url(#ao-trang-door-v)">
          <Person x={D.x1 - 10 - peek * 40} y={hy + 2} size={0.52} role="lyThong" face={f > g ? 'fear' : 'calm'} facing="left" look={[-0.6, -1]} lit={0.6} litSide="right" />
        </g>
        <Show from={g - 20} dur={36}><Guardian x={575} y={hy - 452 * hs + 14} size={0.55} /></Show>
        <Night dark={0.75} lights={[[(D.x0 + D.x1) / 2, D.y0 + 110, 200, 0.8], [270, 1215, 200, 0.7], [575, 560, 300, f > g ? 0.9 : 0]]} />
      </Camera>
    </Stage>
  );
};

// 9. Lý Thông bên đèn dầu, tay nắm chặt; phía trên thoáng hiện thiên thần dạy võ; cận mặt ở "học ở chợ"
export const ThaiTuV: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const v0 = q.cue('thái'); const v1 = q.cue('Còn'); const cho = q.cue('chợ');
  const shake = f > v1 ? Math.sin(f * 1.7) * 1.2 : 0;
  return (
    <Stage>
      <Camera keys={[[0, 1.0, 540, 960], [v1, 1.0, 540, 960], [cho - 16, 1.2, 540, 1000], [cho + 8, 1.9, 552, 925], [q.end, 2.0, 552, 925]]}>
        <BlackPaper />
        <Show from={v0} to={v1 - 6} dur={24}>
          <g transform="translate(540,520) scale(0.82)">
            <circle r={330} fill="url(#lk-glow-halo)" opacity={0.7} />
            {[[-260, 60, 0.9], [240, 80, 0.8], [0, 160, 1]].map(([cx, cy, s], i) => <g key={i} transform={`translate(${cx},${cy}) scale(${s})`}><Cloud /></g>)}
            <Person x={-100} y={140} role="tien" arms="point" facing="right" size={0.62} />
            <Person x={110} y={140} role="thachSanh" arms="chop" facing="left" size={0.52} halo />
          </g>
        </Show>
        <g transform={`translate(${shake},0)`}>
          <Person x={540} y={1215} size={1.2} role="lyThong" pose="sit" arms="fist" face={f > v1 ? 'stern' : 'sad'} look={[0.3, -1]} lit={1} litSide="right" />
        </g>
        <OilLamp x={800} y={1222} size={1.1} />
        <Night dark={0.82} lights={[[800, 1120, 480, 1]]} />
      </Camera>
    </Stage>
  );
};

// 11. Trống dồn, cáo thị ở đình; zoom vào tên nhà khoanh đỏ; dân làng tránh mặt
export const CaoThiV: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const hits: number[] = []; let t = 6; let gap = 18; while (t < 168) { hits.push(t); t += gap; gap = Math.max(4, gap * 0.86); }
  const mine = q.cue('nhà'); const hs = 0.7;
  return (
    <Stage>
      <Camera keys={[[0, 1.0, 540, 960], [q.cue('Triều'), 1.05, 540, 960], [mine, 1.9, 600, 956], [mine + 60, 2.0, 600, 956], [q.end, 1.6, 400, 960]]}>
        <Countryside fields={false} storks={false} horizon={1000} />
        <Yard y={1250} />
        <CommunalHouse x={600} y={1110} size={hs} notice={progress(f, mine, 20, 'power2.inOut')} />
        <VillageDrum x={110} y={1215} size={0.6} hits={hits} />
        <Crowd x={830} y={1215} n={4} spread={320} size={0.55} turnAway={progress(f, q.cue('Triều'), 60)} seed={3} />
        <Person x={330} y={1240} size={1.1} role="lyThong" face={f > mine ? 'fear' : 'calm'} facing="right" look={[0.5, -1]} />
      </Camera>
    </Stage>
  );
};

// 12. Mẹ ôm Lý Thông khóc nấc, cận hai khuôn mặt
export const MeKhocV: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const sob = Math.max(0, Math.sin(f / 5)) * 4;
  return (
    <Stage>
      <Camera keys={[[0, 1.15, 540, 1000], [Math.round(q.vo + (q.voEnd - q.vo) * 0.35), 1.8, 530, 925], [q.end, 1.9, 530, 925]]}>
        <HutInterior night door="none" />
        <OilLamp x={860} y={1210} size={1.1} />
        <Person x={470} y={1215} size={1.15} role="lyThong" pose="kneel" arms="down" face="sad" tears facing="right" look={[0.4, 0.4]} lit={0.8} litSide="right" />
        <g transform={`translate(0,${sob})`}>
          <Person x={585} y={1215} size={1.15} role="me" pose="kneel" arms="embrace" face="cry" facing="left" tilt={-7} lit={0.8} litSide="right" />
        </g>
        <Night dark={0.8} lights={[[860, 1110, 520, 1], [530, 960, 240, 0.4]]} />
      </Camera>
    </Stage>
  );
};

// 13. Rạng sáng: Lý Thông ngồi tối ở dưới, đèn sắp tàn; khung cửa phía trên mở ra sân, Thạch Sanh nhỏ bổ củi trong quầng vàng
export const HaiLuaChonV: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const chop = Math.sin(f / 9) > 0.6;
  const dawn = progress(f, 0, q.end, 'sine.inOut');
  const lampLit = 0.55 - 0.3 * dawn + 0.12 * Math.sin(f / 2.7) * Math.sin(f / 5.3);
  const D = { x: 380, y: 300, w: 620, h: 640 };
  return (
    <Stage>
      <Camera keys={[[0, 1.0, 540, 960], [q.cue('hai'), 1.06, 560, 960], [Math.round(q.voEnd - 40), 1.18, 480, 990], [q.end, 1.75, 330, 920]]}>
        <HutInterior night door="none" props={false} />
        <svg x={D.x} y={D.y} width={D.w} height={D.h} viewBox="560 300 860 888" preserveAspectRatio="xMidYMid slice">
          <Countryside time="dusk" horizon={640} fields={false} storks={false} />
          <Yard y={820} />
          <ChoppingBlock x={1080} y={950} split={chop ? 1 : 0} size={0.8} />
          <Person x={960} y={960} role="thachSanh" size={0.62} arms={chop ? 'down' : 'chop'} holding="axe" facing="right" halo />
        </svg>
        <rect x={D.x - 26} y={D.y - 26} width={D.w + 52} height={26} fill={C.nau} stroke={C.ink} strokeWidth={5} />
        {[D.x - 26, D.x + D.w].map((x) => <rect key={x} x={x} y={D.y - 26} width={26} height={D.h + 26} fill={C.nau} stroke={C.ink} strokeWidth={5} />)}
        <rect x={D.x - 40} y={D.y + D.h} width={D.w + 80} height={20} fill={C.nau} stroke={C.ink} strokeWidth={5} />
        <Person x={320} y={1215} size={1.25} role="lyThong" pose="sit" arms="fist" face="tired" facing="right" look={[1, -0.6]} lit={lampLit} litSide="left" />
        <OilLamp x={110} y={1220} size={1.0} lit={Math.max(0.2, lampLit)} />
        <Night dark={0.86} flicker={false} lights={[[D.x + D.w / 2, D.y + D.h / 2, 520, 1], [110, 1120, 280 * lampLit + 110, 0.8], [330, 950, 260, 0.25 + 0.3 * dawn]]} />
      </Camera>
    </Stage>
  );
};

// ---------- các cảnh chỉ có ở bản dài (dùng cho bản dài khung dọc `-doc`) ----------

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

// 2. Quán rượu ven chợ: cậu bé gánh rượu, ngã vỡ vò, chủ quán quát; hôm sau lại gánh
export const QuanRuouV: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const fall = q.cue('ngã'); const again = q.cue('hôm');
  const walk1 = tween(f, 0, Math.max(1, fall - 10), 140, 480, 'none');
  const walk2 = tween(f, again, q.end - again, 140, 500, 'none');
  return (
    <Stage>
      <Camera keys={[[0, 1.0, 540, 960], [fall, 1.12, 600, 1010], [again + 10, 1.0, 540, 960]]}>
        <Countryside time="day" horizon={960} fields={false} />
        <Yard y={1150} />
        <Crowd x={480} y={1110} n={6} spread={760} size={0.5} seed={5} />
        <MarketStall x={170} y={1170} size={0.72} goods="fish" />
        <WineShop x={800} y={1175} size={0.72} />
        <Show to={fall - 6} dur={6}>
          <Person x={walk1} y={1240} size={1.0} role="lyThongYoung" pose="walk" holding="pole" jars={[1, 1]} facing="right" face="tired" tilt={-7} sweat />
        </Show>
        <Show from={fall - 6} to={again - 8} dur={6}>
          <WineJar x={460} y={1250} broken={progress(f, fall, 10, 'power3.out')} size={1.1} />
          <Person x={600} y={1240} size={1.0} role="lyThongYoung" pose="kneel" arms="wipe" face="cry" facing="left" />
          <Show from={q.cue('chủ')}><Person x={860} y={1240} size={1.05} role="chuNo" arms="shout" face="shout" facing="left" /></Show>
        </Show>
        <Show from={again - 8} dur={10}>
          <Person x={walk2} y={1240} size={1.0} role="lyThongYoung" pose="walk" holding="pole" jars={[1, 1]} facing="right" face="stern" tilt={-7} />
        </Show>
      </Camera>
    </Stage>
  );
};

// 3. Đêm: mẹ ho trên chõng phía sau, Lý Thông đếm xu chia hai đống bên đèn
export const DemXuV: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const n1 = Math.min(7, Math.floor(Math.max(0, f - 20) / 16)); const n2 = Math.min(5, Math.floor(Math.max(0, f - 40) / 22));
  const cough = f % 150 < 30 ? 1 : 0;
  return (
    <Stage>
      <Camera keys={[[0, 1.0, 540, 960], [q.cue('Đống'), 1.1, 580, 1000], [q.end, 1.15, 580, 1010]]}>
        <HutInterior night door="none" />
        <BambooBed x={330} y={1090} w={460} />
        <LyingPerson x={370} y={1076} cough={cough} />
        <Person x={620} y={1215} size={1.15} role="lyThong" pose="sit" arms="count" face="tired" look={[-0.3, 0.8]} lit={1} litSide="right" />
        <Coins x={470} y={1238} n={Math.max(1, n1)} />
        <Coins x={780} y={1238} n={Math.max(1, n2)} />
        <Tag x={400} y={1180} t="thuốc" at={q.cue('thuốc')} />
        <Tag x={860} y={1180} t="gạo" at={q.cue('gạo')} />
        <OilLamp x={960} y={1225} size={1.05} />
        <Night dark={0.82} lights={[[960, 1125, 520, 1], [380, 1020, 260, 0.45]]} />
      </Camera>
    </Stage>
  );
};

// 6. Bát cơm, kết nghĩa; mẹ mang áo vào: nhà có tiếng cười
export const BatComV: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const laugh = f >= q.cue('cười') - 10;
  return (
    <Stage>
      <Camera keys={[[0, 1.08, 540, 1000], [q.cue('áo'), 1.0, 540, 960]]}>
        <HutInterior door="right" doorOpen={1} />
        <StrawMat x={500} y={1225} w={760} h={110} />
        <Person x={300} y={1180} size={TS} role="thachSanh" pose="sit" holding="bowl" face={laugh ? 'smile' : 'calm'} halo={0.35} facing="right" />
        <Person x={620} y={1215} size={1.12} role="lyThong" pose="sit" arms="hold" holding="cup" face="smile" facing="left" />
        <Show from={q.cue('Mẹ')}>
          <Person x={tween(f, q.cue('Mẹ'), 40, 1180, 900)} y={1228} size={1.1} role="me" arms="offer" face="smile" facing="left" />
        </Show>
      </Camera>
    </Stage>
  );
};

// 7. Hai anh em gánh rượu; ký ức vò vỡ hiện trong vòng tròn phía trên
export const GanhRuouV: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const x = tween(f, 0, q.end, 150, 560, 'none');
  const memo = q.cue('nhớ');
  return (
    <Stage>
      <Camera keys={[[0, 1.0, 540, 960], [q.end, 1.05, 560, 980]]}>
        <Countryside time="day" horizon={1000} />
        <Person x={x + 300} y={1180} size={TS} role="thachSanh" pose="walk" holding="pole" jars={[2, 2]} facing="right" face="smile" halo={0.4} walkPhase={8} />
        <Person x={x} y={1240} size={1.08} role="lyThong" pose="walk" holding="pole" jars={[1, 1]} facing="right" face="tired" sweat tilt={-5} />
        <Show from={memo} dur={20}>
          <g transform="translate(540,520)">
            <circle r={230} fill={C.paperDeep} stroke={C.ink} strokeWidth={5} opacity={0.92} />
            <g opacity={0.8}>
              <WineJar x={-60} y={130} broken={1} size={0.85} />
              <Person x={50} y={150} role="lyThongYoung" pose="kneel" face="cry" arms="wipe" size={0.66} facing="left" />
            </g>
          </g>
        </Show>
      </Camera>
    </Stage>
  );
};

// 10. Quan thu thuế quát nạt, đá đổ vò; Lý Thông quỳ nhặt xu; dân chợ tránh mặt
export const QuanThueV: React.FC<SceneProps> = ({ q }) => {
  const f = useCurrentFrame();
  const kick = q.start + 34;
  return (
    <Stage>
      <Camera keys={[[0, 1.0, 540, 960], [q.cue('Một'), 1.15, 430, 1010]]}>
        <Countryside time="day" horizon={960} fields={false} />
        <Yard y={1150} />
        <Crowd x={420} y={1110} n={6} spread={700} size={0.5} turnAway={0.6} seed={2} />
        <WineShop x={880} y={1170} size={0.66} />
        <Person x={940} y={1240} size={1.0} role="linh" holding="spear" facing="left" face="stern" />
        <Person x={730} y={1240} size={1.05} role="quan" arms={f < kick + 20 ? 'shout' : 'point'} face="shout" facing="left" />
        <WineJar x={480} y={1250} tipped={progress(f, kick, 8)} broken={f > kick + 8 ? progress(f, kick + 8, 10) : 0} size={1.05} />
        {Array.from({ length: 6 }, (_, i) => {
          const p = progress(f, kick + 6, 24, 'power2.out');
          return <ellipse key={i} cx={450 - p * (30 + i * 26)} cy={1256 + (i % 2) * 12} rx={13} ry={5} fill={C.hoe} stroke={C.ink} strokeWidth={2.5} opacity={p > 0 ? 1 : 0} />;
        })}
        <Person x={210} y={1240} size={1.08} role="lyThong" pose="kneel" arms="reach" face="sad" facing="right" look={[0.3, 1]} />
      </Camera>
    </Stage>
  );
};

/** id cảnh → bố cục dọc. Cảnh không có ở đây thì bản ngắn cắt từ khung ngang (crop). */
export const VERTICAL_SCENES: Record<string, React.FC<SceneProps>> = {
  'mo-dau': MoDauV, 'trang-sach': TrangSachV, 'thap-huong': ThapHuongV, 'goc-da': GocDaV, 'nguoi-ao-trang': AoTrangV,
  'thai-tu': ThaiTuV, 'cao-thi': CaoThiV, 'me-khoc': MeKhocV, 'hai-lua-chon': HaiLuaChonV,
  'quan-ruou': QuanRuouV, 'dem-dem-xu': DemXuV, 'bat-com': BatComV, 'ganh-ruou': GanhRuouV, 'quan-thue': QuanThueV,
};
