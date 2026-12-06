// Trang kit để duyệt: mỗi trang một ảnh 1920×1080 (nhân vật, biểu cảm, cử chỉ, bối cảnh, đạo cụ, chữ & màu).
//   node tools/sheets.mjs   → renders/kit/*.png
import React from 'react';
import { Mieu, ChanTinh, GoldBow, HeadTray, Eagle, PalaceHall } from './kit/legend';
import { MagicLute, NoteTrails, Cage, CellBars, PrisonCell, StrawBed, LotusPond, Gate, TreasureChest, Chain, DungBeetle, DungBall, Lightning } from './kit/finale';
import { Boulder, Pebble, Crags, CaveMouth, Horse, LanternString, FestivalFlag, Pavilion, WeddingDrape } from './kit/cave';
import { AbsoluteFill } from 'remotion';
import { C, FONT, W, H } from './kit/theme';
import { Stage, Paper, Night, Camera } from './kit/paper';
import { Person, PersonHead, LyingPerson, LOOK, type Role, type Face, type Arms, type Pose, type Holding, type View } from './characters/Person';
import { SceneLight } from './characters/Cel';
import * as S from './kit/sets';
import { makeRoom, HutRoom, FloorMat, CastShadow, Rays, LampNight, Motes } from './kit/room';
import { BigHand, BigCoinStack, LampCloseup, AxeCloseup, MatCloseup } from './kit/shot';
import { SeriesTitle, StoryBook, Outro, BlackPaper } from './kit/cards';

const Title: React.FC<{ t: string; sub?: string }> = ({ t, sub }) => (
  <g>
    <text x={60} y={78} fontFamily={FONT.title} fontWeight={700} fontSize={54} fill={C.ink}>{t}</text>
    {sub && <text x={62} y={118} fontFamily={FONT.body} fontSize={26} fill={C.nau}>{sub}</text>}
    <path d={`M 60,136 L ${W - 60},136`} stroke={C.son} strokeWidth={3} />
  </g>
);
const Label: React.FC<{ x: number; y: number; t: string; size?: number }> = ({ x, y, t, size = 22 }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={FONT.body} fontWeight={700} fontSize={size} fill={C.nau}>{t}</text>
);

/** Khung con: vẽ một cảnh 1920×1080 thu nhỏ vào ô (x, y, w) có viền và nhãn. */
const Cell: React.FC<{ x: number; y: number; w: number; t: string; children: React.ReactNode }> = ({ x, y, w, t, children }) => {
  const k = w / W; const h = H * k;
  const id = `cell${Math.round(x)}_${Math.round(y)}`;
  return (
    <g>
      <clipPath id={id}><rect x={x} y={y} width={w} height={h} /></clipPath>
      <g clipPath={`url(#${id})`}><g transform={`translate(${x},${y}) scale(${k})`}>{children}</g></g>
      <rect x={x} y={y} width={w} height={h} fill="none" stroke={C.ink} strokeWidth={3} />
      <Label x={x + w / 2} y={y + h + 30} t={t} />
    </g>
  );
};

// ---------------- 1. Nhân vật ----------------
const ROLES: [Role, string, Holding?][] = [
  ['lyThong', 'Lý Thông'], ['lyThongYoung', 'Lý Thông 12 tuổi'], ['lyThongOld', 'Lý Thông già (người kể)'], ['lyThongQuan', 'Lý Thông quận công'],
  ['thachSanh', 'Thạch Sanh', 'axe'], ['me', 'Mẹ Lý Thông'], ['quan', 'Quan thu thuế'], ['vua', 'Vua'],
  ['linh', 'Lính', 'spear'], ['dan', 'Dân làng'], ['danNu', 'Dân làng (nữ)'], ['congChua', 'Công chúa'], ['tien', 'Thiên thần'], ['chuNo', 'Chủ nợ'],
];
export const SheetCharacters: React.FC = () => (
  <Stage>
    <Paper />
    <Title t="Nhân vật" sub="Một component Person, đổi vai bằng role. Áo vá cho nhà nghèo, hoa văn cho quan, quầng vàng cho người được trời chọn." />
    {ROLES.map(([r, t, h], i) => {
      const col = i % 7; const row = Math.floor(i / 7);
      const x = 150 + col * 270; const y = 560 + row * 450;
      return (
        <g key={r}>
          <Person x={x} y={y} role={r} size={0.82} holding={h ?? 'none'} halo={r === 'thachSanh'} face={r === 'lyThongOld' ? 'tired' : 'calm'} />
          <Label x={x} y={y + 40} t={t} />
        </g>
      );
    })}
  </Stage>
);

// ---------------- 2. Biểu cảm ----------------
const FACES: [Face, string][] = [['calm', 'bình thường'], ['sad', 'buồn'], ['cry', 'khóc'], ['fear', 'sợ'], ['smile', 'cười'], ['closed', 'nhắm mắt'],
  ['angry', 'giận'], ['shout', 'quát'], ['tired', 'mệt'], ['stern', 'nghiêm'], ['sly', 'gian (tranh sách)']];
export const SheetFaces: React.FC = () => (
  <Stage>
    <Paper />
    <Title t="Biểu cảm" sub="face = …  ·  phóng to phần đầu để soát nét mặt (Lý Thông, Thạch Sanh, mẹ)" />
    {(['lyThong', 'thachSanh', 'me'] as Role[]).map((r, row) => FACES.map(([f, t], i) => {
      const x = 120 + i * 168; const y = 470 + row * 290;
      return (
        <g key={`${r}${f}`}>
          <clipPath id={`fc${row}${i}`}><rect x={x - 80} y={y - 250} width={160} height={210} rx={14} /></clipPath>
          <rect x={x - 80} y={y - 250} width={160} height={210} rx={14} fill={C.diep} stroke={C.ink} strokeWidth={2.5} />
          <g clipPath={`url(#fc${row}${i})`}><Person x={x} y={y + 160} role={r} face={f} size={0.95} /></g>
          {row === 2 && <Label x={x} y={y + 20} t={t} size={20} />}
        </g>
      );
    }))}
    {(['Lý Thông', 'Thạch Sanh', 'Mẹ'] as string[]).map((t, row) => <text key={t} x={30} y={360 + row * 290} fontFamily={FONT.body} fontWeight={700} fontSize={22} fill={C.son} transform={`rotate(-90 30 ${360 + row * 290})`} textAnchor="middle">{t}</text>)}
  </Stage>
);

// ---------------- 3. Tư thế & cử chỉ ----------------
const POSES: [Pose, Arms | undefined, Holding, string][] = [
  ['stand', 'down', 'none', 'đứng'], ['walk', undefined, 'none', 'đi'], ['sit', 'hold', 'cup', 'ngồi, cầm chén'], ['kneel', 'pray', 'incense', 'quỳ khấn'],
  ['bow', 'pray', 'none', 'cúi lạy'], ['stand', 'count', 'coins', 'đếm xu'], ['stand', 'point', 'none', 'chỉ'], ['kneel', 'wipe', 'none', 'quỳ lau nước mắt'],
  ['walk', 'carry', 'pole', 'gánh vò rượu'], ['stand', 'offer', 'bowl', 'dâng bát cơm'], ['stand', 'reach', 'none', 'với tay'], ['stand', 'fist', 'none', 'nắm tay'],
  ['stand', 'hug', 'none', 'ôm'], ['stand', 'offer', 'head', 'dâng đầu chằn tinh'],
];
export const SheetPoses: React.FC = () => (
  <Stage>
    <Paper />
    <Title t="Tư thế · cử chỉ · đồ cầm" sub="pose / arms / holding (Lý Thông)" />
    {POSES.map(([p, a, h, t], i) => {
      const col = i % 7; const row = Math.floor(i / 7);
      const x = 150 + col * 270; const y = 590 + row * 440;
      return (
        <g key={i}>
          <Person x={x} y={y} role="lyThong" pose={p} arms={a} holding={h} facing={p === 'walk' ? 'right' : 'front'} size={0.78} face={p === 'kneel' ? 'sad' : p === 'bow' ? 'closed' : 'calm'} />
          <Label x={x} y={y + 40} t={t} />
        </g>
      );
    })}
  </Stage>
);

// ---------------- 4. Bối cảnh ----------------
export const SheetSets: React.FC = () => (
  <Stage>
    <Paper />
    <Title t="Bối cảnh" sub="Phông nền lớp xa – giữa – gần, ngày / chiều / đêm có đèn dầu" />
    <Cell x={60} y={170} w={580} t="Trong nhà tranh – ngày">
      <S.HutInterior /><S.StrawMat x={960} y={900} w={700} h={140} /><S.Altar x={1200} y={860} /><S.BambooBed x={500} y={820} />
    </Cell>
    <Cell x={670} y={170} w={580} t="Trong nhà tranh – đêm, đèn dầu">
      <S.HutInterior night door="none" /><S.BambooBed x={460} y={820} /><LyingPerson x={520} y={806} /><S.OilLamp x={1300} y={940} />
      <Night dark={0.8} lights={[[1300, 860, 520, 1]]} flicker={false} />
    </Cell>
    <Cell x={1280} y={170} w={580} t="Gốc đa đầu làng – chiều">
      <S.Countryside time="dusk" /><S.BanyanTree x={700} y={930} size={0.95} />
    </Cell>
    <Cell x={60} y={560} w={580} t="Chợ quê, quán rượu – ngày">
      <S.Countryside fields={false} /><S.Crowd x={700} y={820} n={8} spread={900} /><S.MarketStall x={300} y={900} goods="fish" /><S.WineShop x={1480} y={900} /><S.MarketStall x={1000} y={980} goods="veg" />
    </Cell>
    <Cell x={670} y={560} w={580} t="Đình làng, cáo thị">
      <S.Countryside fields={false} storks={false} /><S.CommunalHouse x={960} y={860} notice={1} /><S.VillageDrum x={200} y={1000} />
    </Cell>
    <Cell x={1280} y={560} w={580} t="Sân nhà – đêm trăng">
      <S.Countryside time="night" horizon={560} fields={false} /><S.Yard night y={830} /><S.HutExterior x={960} y={830} night doorGlow={0.6} />
      <Night dark={0.7} lights={[[960, 700, 320, 0.8]]} flicker={false} />
    </Cell>
  </Stage>
);

// ---------------- 5. Đạo cụ ----------------
export const SheetProps: React.FC = () => (
  <Stage>
    <Paper />
    <Title t="Đạo cụ" sub="Đặt theo điểm chạm đất (x, y)" />
    {([
      [200, <S.OilLamp x={0} y={0} size={1.4} />, 'Đèn dầu'],
      [450, <S.WineJar x={0} y={0} size={1.4} />, 'Vò rượu'],
      [680, <S.WineJar x={0} y={0} size={1.2} broken={1} />, 'Vò vỡ'],
      [900, <S.Coins x={0} y={0} n={8} size={1.6} />, 'Xu'],
      [1150, <S.ChoppingBlock x={0} y={0} size={1.2} split={1} />, 'Gốc bổ củi'],
      [1450, <S.VillageDrum x={0} y={0} size={0.9} />, 'Trống làng'],
      [1720, <S.Guardian x={0} y={0} size={0.7} />, 'Người áo trắng'],
    ] as [number, React.ReactNode, string][]).map(([x, el, t], i) => (
      <g key={i}><g transform={`translate(${x},560)`}>{el}</g><Label x={x} y={610} t={t} /></g>
    ))}
    <g transform="translate(430,1000)"><S.BambooBed x={0} y={-80} w={420} /></g><Label x={430} y={1010} t="Chõng tre" />
    <g transform="translate(980,1000)"><S.Altar x={0} y={-20} size={0.8} /></g><Label x={980} y={1010} t="Bàn thờ" />
    <g transform="translate(1500,690) scale(0.42)"><StoryBook x={0} y={330} /></g><Label x={1500} y={1010} t="Sách cổ tích" />
  </Stage>
);

// ---------------- 6. Chữ & màu ----------------
export const SheetType: React.FC = () => (
  <AbsoluteFill>
    <Stage>
      <Paper />
      <Title t="Chữ · màu · thẻ" sub="Charm (tiêu đề, nét bút lông) · Alegreya (phụ đề, chữ sách truyện) · màu bột Đông Hồ" />
      {(Object.entries(C) as [string, string][]).map(([k, v], i) => (
        <g key={k} transform={`translate(${70 + (i % 12) * 150},${180 + Math.floor(i / 12) * 120})`}>
          <rect width={120} height={64} rx={8} fill={v} stroke={C.ink} strokeWidth={2.5} />
          <text x={60} y={88} textAnchor="middle" fontFamily={FONT.body} fontSize={18} fill={C.ink}>{k}</text>
        </g>
      ))}
      <g transform="translate(60,470)"><rect width={900} height={506} fill={C.nightDeep} /><g transform="scale(0.469)"><SeriesTitle at={-100} y={480} episode="Tập 1 – Gốc đa" /></g></g>
      <Label x={510} y={1010} t="Tiêu đề series" />
    </Stage>
    <div style={{ position: 'absolute', left: 1000, top: 470, width: 860, height: 506, background: C.nightDeep, overflow: 'hidden' }}>
      <div style={{ transform: 'scale(0.448)', transformOrigin: '0 0', width: 1920, height: 1080, position: 'relative' }}>
        <Outro at={-100} nextAt={-100} next="Tập 2: Miếu chằn tinh" />
      </div>
    </div>
    <div style={{ position: 'absolute', left: 1000, top: 990, width: 860, textAlign: 'center', fontFamily: FONT.body, fontWeight: 700, fontSize: 22, color: C.nau }}>Thẻ kết (câu hỏi cố định + tập sau)</div>
  </AbsoluteFill>
);

// ---------------- 7–8. Khung hình mẫu (kích thước thật) ----------------
export const HeroBanyan: React.FC = () => (
  <Stage>
    <S.Countryside time="dusk" horizon={600} />
    <S.BanyanTree x={700} y={930} size={0.95} />
    <Person x={470} y={965} role="lyThong" face="sad" facing="right" look={[1, 0]} />
    <Person x={1300} y={975} role="thachSanh" holding="firewood" facing="left" halo />
  </Stage>
);
export const HeroNight: React.FC = () => (
  <Stage>
    <S.HutInterior night door="none" />
    <S.BambooBed x={460} y={800} w={560} />
    <LyingPerson x={520} y={786} />
    <S.StrawMat x={1200} y={980} w={640} h={120} />
    <Person x={1180} y={955} role="lyThong" pose="sit" arms="count" face="tired" look={[0, 1]} lit={1} litSide="right" />
    <S.Coins x={1090} y={985} n={6} /><S.Coins x={1270} y={985} n={4} />
    <S.OilLamp x={1420} y={960} />
    <Night dark={0.78} lights={[[1420, 880, 560, 1], [560, 700, 260, 0.35]]} flicker={false} />
  </Stage>
);

// ---------------- 9. Góc nhìn & cel-shading theo đèn ----------------
const VIEWS: [View, 'front' | 'left' | 'right', string][] = [['front', 'front', 'chính diện'], ['threeQuarter', 'right', '3/4 phải'], ['profile', 'right', 'nghiêng phải'], ['back', 'right', 'quay lưng'], ['threeQuarter', 'left', '3/4 trái'], ['profile', 'left', 'nghiêng trái']];
export const SheetViews: React.FC = () => (
  <Stage>
    <Paper tone="#3A3530" />
    <text x={60} y={78} fontFamily={FONT.title} fontWeight={700} fontSize={54} fill={C.diep}>Góc nhìn · cel-shading · viền sáng</text>
    <text x={62} y={118} fontFamily={FONT.body} fontSize={26} fill={C.paperDeep}>view = front | threeQuarter | profile | back · đèn bên phải (hàng trên) / trái (hàng dưới) · mảng tối cong theo khối + viền sáng phía đèn</text>
    {(['lyThong', 'thachSanh'] as Role[]).map((r, row) => (
      <SceneLight key={r} side={row === 0 ? 1 : -1} kind={row === 0 ? 'lamp' : 'dusk'} k={0.9}>
        {VIEWS.map(([v, f, t], i) => (
          <g key={i}>
            <Person x={190 + i * 305} y={560 + row * 470} role={r} view={v} facing={f} size={0.95} face="calm" />
            {row === 1 && <text x={190 + i * 305} y={1066} textAnchor="middle" fontFamily={FONT.body} fontWeight={700} fontSize={24} fill={C.paperDeep}>{t}</text>}
          </g>
        ))}
      </SceneLight>
    ))}
  </Stage>
);
export const SheetRig: React.FC = () => (
  <Stage>
    <Paper tone="#3A3530" />
    <text x={60} y={78} fontFamily={FONT.title} fontWeight={700} fontSize={54} fill={C.diep}>Cận mặt · tư thế · quỳ/ngồi</text>
    <SceneLight side={1} kind="lamp" k={0.9}>
      {(['lyThong', 'lyThongOld', 'me', 'thachSanh'] as Role[]).map((r, i) => <PersonHead key={r} x={170 + i * 250} y={330} role={r} size={2.2} bust={150} facing={i % 2 ? 'left' : 'right'} face={(['sad', 'tired', 'cry', 'smile'] as Face[])[i]} />)}
      <PersonHead x={1150} y={330} role="lyThong" size={2.2} bust={150} view="profile" facing="right" face="stern" />
      <PersonHead x={1420} y={330} role="lyThong" size={2.2} bust={150} facing="front" face="fear" talk={0.7} />
      <PersonHead x={1690} y={330} role="lyThongOld" size={2.2} bust={150} view="threeQuarter" facing="right" face="calm" talk={0.5} />
      {([['kneel', 'pray', 'right'], ['kneel', 'down', 'front'], ['sit', 'count', 'front'], ['sit', 'hold', 'right'], ['walk', undefined, 'right'], ['stand', 'point', 'right'], ['stand', 'wipe', 'left']] as [Pose, Arms | undefined, 'front' | 'left' | 'right'][]).map(([p, a, f], i) => (
        <Person key={i} x={150 + i * 265} y={1010} role="lyThong" pose={p} arms={a} facing={f} size={0.95} face="calm" />
      ))}
    </SceneLight>
  </Stage>
);

// ---------------- 10. Phối cảnh phòng (1 điểm tụ) ----------------
const RoomShot: React.FC<{ back: [number, number, number, number]; night: boolean; win: 'left' | 'right' | 'back'; px: number; pz: number; lx: number; lz: number }> = ({ back, night, win, px, pz, lx, lz }) => {
  const room = makeRoom({ W, H, vertical: false }, { back });
  const p = room.floor(px, pz); const l = room.floor(lx, lz);
  const lampXY: [number, number] = [l.x + 34 * l.s, l.y - 104 * l.s];
  const w = room.P(win === 'right' ? 1 : -1, 0.6, 0.7);
  return (
    <SceneLight x={night ? lampXY[0] : w[0]} kind={night ? 'lamp' : 'day'} k={0.9}>
      <HutRoom room={room} night={night} window={win} />
      <Rays x={w[0]} y={w[1] - 60} angle={win === 'right' ? 40 : -40} width={380} length={1000} color={night ? '#A9C2DE' : '#FFE0A3'} k={night ? 0.16 : 0.3} count={4} />
      <FloorMat room={room} xn={[px - 0.4, px + 0.4]} z={[pz - 0.06, pz + 0.1]} />
      {night && <CastShadow room={room} foot={[p.x, p.y]} light={lampXY} h={320 * p.s} w={160 * p.s} k={0.55} lampH={40} />}
      <Person x={p.x} y={p.y} size={p.s} role="lyThong" pose="sit" arms="count" view="threeQuarter" facing={lx > px ? 'right' : 'left'} face="tired" />
      {night && <S.OilLamp x={l.x} y={l.y} size={l.s * 1.1} lit={1} />}
      {night && <LampNight lights={[[lampXY[0], lampXY[1], 720, 1]]} dark={0.66} />}
      <Motes box={[w[0], w[1], w[0] + 400, w[1] + 500]} n={16} k={0.4} />
    </SceneLight>
  );
};
export const SheetRoom: React.FC = () => (
  <Stage>
    <Paper tone="#3A3530" />
    <text x={60} y={78} fontFamily={FONT.title} fontWeight={700} fontSize={54} fill={C.diep}>Phối cảnh phòng · bóng đổ · tia sáng</text>
    <text x={62} y={118} fontFamily={FONT.body} fontSize={24} fill={C.paperDeep}>makeRoom(back) → room.floor(ngang, sâu) cho vị trí + tỉ lệ người · CastShadow bò lên vách · Rays từ cửa sổ</text>
    <Cell x={160} y={150} w={760} t="đêm · đèn phải · cửa sổ trái"><RoomShot back={[440, 150, 1480, 760]} night win="left" px={0.2} pz={0.64} lx={0.62} lz={0.62} /></Cell>
    <Cell x={1000} y={150} w={760} t="đêm · đèn trái · cửa sổ sau"><RoomShot back={[600, 220, 1320, 680]} night win="back" px={0.35} pz={0.6} lx={-0.3} lz={0.62} /></Cell>
    <Cell x={160} y={615} w={760} t="ngày · cửa sổ phải"><RoomShot back={[520, 170, 1400, 720]} night={false} win="right" px={-0.2} pz={0.7} lx={0.6} lz={0.6} /></Cell>
    <Cell x={1000} y={615} w={760} t="ngày · phòng sâu (góc rộng)"><RoomShot back={[700, 260, 1220, 620]} night={false} win="left" px={0.1} pz={0.5} lx={0.5} lz={0.5} /></Cell>
  </Stage>
);

// ---------------- 11. Cận chèn (insert) ----------------
export const SheetInserts: React.FC = () => (
  <Stage>
    <Paper tone="#2E2924" />
    <text x={60} y={78} fontFamily={FONT.title} fontWeight={700} fontSize={54} fill={C.diep}>Cận chèn · bàn tay liền khối · đạo cụ</text>
    <SceneLight side={1} kind="lamp" k={0.9}>
      <Cell x={60} y={160} w={560} t="tay nhón xu (pinch)"><MatCloseup /><BigCoinStack x={700} y={820} n={5} r={80} /><BigHand x={960} y={560} s={3.2} rot={-10} pose="pinch" sleeve={C.nau} thin /></Cell>
      <Cell x={680} y={160} w={560} t="tay xoè (open)"><MatCloseup /><BigHand x={960} y={640} s={3.2} rot={8} pose="open" sleeve={C.nau} thin /></Cell>
      <Cell x={1300} y={160} w={560} t="tay nắm cán búa (grip, tay trần)"><rect width={W} height={H} fill="#B87E4A" /><AxeCloseup x={960} y={560} s={1.6} rot={-8} /><BigHand x={960} y={470} s={2.6} rot={-8} pose="grip" skin={LOOK.thachSanh.skin} thin={false} /></Cell>
      <Cell x={60} y={600} w={560} t="đèn dầu cận"><rect width={W} height={H} fill="#1C1612" /><LampCloseup x={860} y={700} s={1.35} lit={1} /></Cell>
      <Cell x={680} y={600} w={560} t="cận mặt (ngực tràn khung)"><rect width={W} height={H} fill="#2A2018" /><PersonHead x={900} y={500} size={5} role="lyThongOld" view="threeQuarter" facing="right" face="tired" light="right" lit={1} /></Cell>
      <Cell x={1300} y={600} w={560} t="quay lưng (qua vai)"><rect width={W} height={H} fill="#2A2018" /><Person x={960} y={1500} size={3.4} role="lyThong" view="back" facing="left" pose="sit" arms="count" /></Cell>
    </SceneLight>
  </Stage>
);


// ---------------- QA: đầu cận cảnh các góc + nhìn, người quay lưng cầm nhang ----------------
export const SheetQA: React.FC = () => (
  <Stage>
    <Paper tone="#3A3530" />
    <SceneLight side={1} kind="lamp" k={0.9}>
      {[0, 14, 22, 28, 34, 40].map((yw, i) => <PersonHead key={i} x={170 + i * 315} y={250} size={2.6} bust={110} role="lyThong" view="threeQuarter" facing="right" yaw={yw} face="sad" look={[0.5, -0.5]} light="right" lit={1} />)}
      {[[-1, 0], [1, 0], [0, -1], [0, 1], [-0.6, -0.8], [0.6, 0.8]].map((lk, i) => <PersonHead key={`l${i}`} x={170 + i * 315} y={620} size={2.6} bust={110} role="lyThong" view="threeQuarter" facing="left" yaw={24} face="calm" look={lk as [number, number]} light="left" lit={1} />)}
      <Person x={250} y={1060} size={0.75} role="lyThong" pose="kneel" arms="pray" holding="incense" view="back" facing="right" />
      <Person x={520} y={1060} size={0.75} role="lyThong" pose="kneel" arms="pray" holding="incense" view="profile" facing="right" />
      <Person x={790} y={1060} size={0.75} role="lyThong" pose="sit" arms="lap" view="back" facing="right" yaw={160} />
      <Person x={1060} y={1060} size={0.75} role="thachSanh" holding="axe" view="threeQuarter" facing="left" />
      <Person x={1330} y={1060} size={0.75} role="me" pose="kneel" arms="embrace" view="threeQuarter" facing="left" />
      <Person x={1600} y={1060} size={0.75} role="lyThong" pose="sit" arms="offer" holding="cup" view="threeQuarter" facing="left" />
    </SceneLight>
  </Stage>
);


// ---------------- QA tập 2: vai và đạo cụ mới ----------------
export const SheetQA2: React.FC = () => (
  <Stage>
    <Paper tone="#3A3530" />
    <SceneLight side={1} kind="lamp" k={0.9}>
      <Person x={180} y={1000} size={0.8} role="vua" view="front" face="smile" />
      <Person x={480} y={1000} size={0.8} role="lyThongQuan" view="threeQuarter" facing="right" />
      <Person x={780} y={1000} size={0.8} role="congChua" view="threeQuarter" facing="left" />
      <Person x={1080} y={1000} size={0.8} role="thachSanh" holding="head" view="front" halo />
      <Person x={1380} y={1000} size={0.8} role="lyThong" holding="paper" view="threeQuarter" facing="left" face="sad" />
      <Person x={1680} y={1000} size={0.8} role="lyThong" pose="kneel" holding="head" view="threeQuarter" facing="right" face="fear" />
      <Person x={180} y={480} size={0.8} role="linh" holding="spear" view="threeQuarter" facing="left" />
      <Person x={480} y={480} size={0.8} role="quan" view="front" />
      <Person x={780} y={480} size={0.8} role="me" view="threeQuarter" facing="right" face="sad" />
    </SceneLight>
  </Stage>
);


// ---------------- kit truyền thuyết (tập 2): miếu, chằn tinh, cung vàng, mâm, đại bàng, điện ----------------
export const SheetLegend: React.FC = () => (
  <Stage>
    <Paper tone="#2E2B2A" />
    <SceneLight side={1} kind="lamp" k={0.9}>
      <Mieu x={330} y={520} size={0.55} night />
      <ChanTinh x={830} y={520} size={0.5} lunge={0.6} />
      <ChanTinh x={1130} y={520} size={0.42} silhouette color="#000" flip />
      <GoldBow x={1460} y={300} s={0.75} rot={-10} />
      <HeadTray x={1720} y={480} s={0.7} />
      <Person x={1600} y={1040} size={0.6} role="thachSanh" holding="head" view="threeQuarter" facing="left" halo />
      <Eagle x={420} y={800} s={0.36}><Person x={0} y={260} size={0.4} role="congChua" view="threeQuarter" facing="left" face="fear" /></Eagle>
      <Eagle x={980} y={760} s={0.3} silhouette flip />
    </SceneLight>
  </Stage>
);
export const SheetHall: React.FC = () => (
  <Stage><SceneLight side={1} kind="lamp" k={0.8}><PalaceHall /></SceneLight></Stage>
);

export const SheetCave: React.FC = () => (
  <Stage>
    <Paper tone="#2E2B2A" />
    <SceneLight side={1} kind="lamp" k={0.9}>
      <Crags y={420} h={300} dusk />
      <CaveMouth x={380} y={330} s={0.55} rope={1} glow={0.6} />
      <CaveMouth x={960} y={330} s={0.55} cover={0.6} dust={0.8} />
      <Boulder x={1460} y={400} s={0.6} seed={2} /><Boulder x={1660} y={410} s={0.45} seed={5} />
      <Pebble x={1800} y={300} s={0.8} />
      <Horse x={360} y={1020} s={1.0} rider="lyThongQuan" riderFace="tired" pants="#4A3426" /><Person x={620} y={1020} size={0.8} role="linh" holding="spear" view="profile" facing="left" />
      <Horse x={960} y={1020} s={0.9} flip tired color="#8A7A6A" walk={0.3} />
      <Pavilion x={1350} y={1040} s={0.62}><Person x={0} y={0} size={0.9} role="lyThongQuan" pose="sit" view="front" face="stern" /></Pavilion>
      <FestivalFlag x={1700} y={1040} s={0.8} />
      <LanternString x0={1100} x1={1900} y={560} sag={60} n={5} s={0.8} />
    </SceneLight>
  </Stage>
);
export const SheetWedding: React.FC = () => (
  <Stage><SceneLight side={1} kind="lamp" k={0.8}><PalaceHall /><WeddingDrape wilt={0.3} /></SceneLight></Stage>
);

export const SheetFinale: React.FC = () => (
  <Stage>
    <Paper tone="#2E2B2A" />
    <SceneLight side={1} kind="lamp" k={0.9}>
      <MagicLute x={200} y={480} s={0.75} glow={0.8} pluck={1} />
      <NoteTrails x0={260} y0={300} x1={700} y1={80} k={1} />
      <Cage x={600} y={520} s={0.7} open={0} /><Cage x={960} y={520} s={0.7} open={0.8} />
      <Person x={600} y={505} size={0.6} role="thuyTe" view="front" face="sad" />
      <TreasureChest x={1360} y={520} s={0.8} />
      <Gate x={1700} y={520} s={0.4} open={0.3} />
      <LotusPond x={380} y={880} rx={320} ry={80} />
      <DungBall x={1000} y={1040} r={110} rot={30} /><DungBeetle x={830} y={1040} s={0.9} rot={-10} walk={1} />
      <Chain x0={1180} y0={760} x1={1500} y1={760} sag={60} />
      <StrawBed x={1340} y={1040} w={420} />
      <Person x={1700} y={1040} size={0.8} role="thuyTe" view="threeQuarter" facing="left" face="smile" arms="offer" />
      <Lightning x={1850} y0={600} y1={1040} seed={3} />
    </SceneLight>
  </Stage>
);
export const SheetPrison: React.FC = () => (
  <Stage><SceneLight side={1} kind="moon" k={0.8}><PrisonCell /><StrawBed x={900} y={900} /><Person x={1300} y={900} size={1} role="thachSanh" pose="sit" view="front" face="closed" /><CellBars n={7} /></SceneLight></Stage>
);
export const SHEETS: [string, React.FC][] = [
  ['kit-nguc', SheetPrison],
  ['kit-dan', SheetFinale],
  ['kit-hang', SheetCave],
  ['kit-cuoi', SheetWedding],
  ['kit-truyen-thuyet', SheetLegend],
  ['kit-dien', SheetHall],
  ['kit-qa2', SheetQA2],
  ['kit-qa', SheetQA],
  ['kit-goc-nhin', SheetViews], ['kit-rig', SheetRig], ['kit-phong', SheetRoom], ['kit-can-canh', SheetInserts],
  ['kit-nhan-vat', SheetCharacters], ['kit-bieu-cam', SheetFaces], ['kit-tu-the', SheetPoses],
  ['kit-boi-canh', SheetSets], ['kit-dao-cu', SheetProps], ['kit-chu-mau', SheetType],
  ['kit-mau-goc-da', HeroBanyan], ['kit-mau-dem-xu', HeroNight],
];
// tránh cảnh báo import thừa khi chỉnh sửa
void Camera; void BlackPaper; void LOOK;
