# Kit dựng cảnh

Mọi cảnh vẽ trên khung SVG 1920×1080 trong `<Stage>`. Mặt đất thường ở y ≈ 930–960. Màu: `C` trong `src/kit/theme.ts`. Thời gian tính bằng khung (30 fps), cục bộ trong cảnh.

## Khung một cảnh

```tsx
const GocDa: React.FC<SceneProps> = ({ q, cut }) => {
  const f = useCurrentFrame();
  return (
    <Stage>
      <Camera keys={[[0, 1.0, 960, 540], [q.cue('mình'), 1.12, 1000, 600]]}>   {/* [khung, zoom, tâm x, tâm y] */}
        <Countryside time="dusk" />
        <BanyanTree x={640} y={930} />
        <Person x={430} y={960} role="lyThong" face={f > q.cue('mình') ? 'sad' : 'calm'} facing="right" />
        <Person x={1240} y={960} role="thachSanh" holding="firewood" facing="left" halo />
      </Camera>
    </Stage>
  );
};
// SCENES: { id: 'goc-da', C: GocDa, enter: 'black', focus: [[0, 1400], [330, 520]], sfx: (q) => [[q.cue('trời'), 'bell']] }
```

Tiện ích: `progress(f, start, dur, ease)` 0→1, `tween(f, start, dur, a, b, ease)` (src/kit/ease.ts, tên ease kiểu GSAP). `<Show from to>` trong Episode.tsx của tập 1 để hiện/ẩn nhóm.

## Nhân vật — `src/characters/Person.tsx`

`<Person x y role pose face arms holding facing halo lit size … />`. (x, y) = giữa hai bàn chân; cao ~420 px khi size 1.

| prop | giá trị |
|---|---|
| role | lyThong, lyThongYoung (12 tuổi), lyThongOld (người kể già), lyThongQuan (áo gấm), thachSanh, me, quan, vua, linh, dan, danNu, congChua, tien, chuNo |
| pose | stand, walk (dùng `walkPhase`), sit, kneel, bow |
| face | calm, sad, cry, fear, smile, closed, angry, shout, tired, stern, sly |
| arms | down, pray, hold, fist, reach, wipe, hug, point, count, carry, shout, chop, offer |
| holding | none, pole (`jars=[trái, phải]`), firewood, axe, bowl, cup, incense, coins, paper, spear, head, goldbag |
| khác | facing front/left/right · look [dx, dy] hướng mắt · halo (true/0..1) · lit 0..1 + litSide (ánh đèn một bên) · tilt · sweat · tears · opacity |

`LyingPerson` (nằm trên chõng, `cough` 0..1), `Halo`. Thêm vai mới: thêm một dòng vào `LOOK` (áo, tóc, màu).

## Phông & đạo cụ — `src/kit/sets.tsx`

Trong nhà: `HutInterior night door doorOpen`, `OilLamp x y lit`, `BambooBed`, `Altar smoke`, `Coins n`, `WineJar broken tipped`.
Ngoài trời: `Countryside time=day|dusk|night horizon`, `Cloud`, `BanyanTree`, `HutExterior night doorGlow`, `Yard`, `WineShop`, `Crowd n spread turnAway`, `CommunalHouse notice` (cáo thị, khoanh đỏ 0..1), `VillageDrum hits=[khung…]`, `ChoppingBlock split`, `Guardian k` (người áo trắng mờ ảo).

Chưa có (tự vẽ khi tập cần, rồi đưa vào sets.tsx): miếu chằn tinh, chằn tinh, đại bàng, hang, cung điện/ngai vua, ngục, cây đàn thần, niêu cơm thần, quân 18 nước, bọ hung.

## Giấy, đêm, camera — `src/kit/paper.tsx`

`Stage` · `Paper tone diep` (giấy dó + điệp lấp lánh) · `Pigment` (bọc mảng màu lớn cho loang màu in) · `Carve` · `Night lights=[[x, y, bán kính, độ sáng]] dark flicker` (phủ đêm, khoét vùng sáng ấm) · `Camera keys drift` · `Finish` (tự thêm).

## Thẻ — `src/kit/cards.tsx`

`SeriesTitle at out episode` · `StoryBook flips caption` (sách cổ tích lật trang) · `Outro at nextAt next vertical` (kết, HTML, `native: true`) · `BlackPaper`.
Ảnh bìa: `src/kit/thumb.tsx` (đăng ký trong `THUMBS` ở Root).
