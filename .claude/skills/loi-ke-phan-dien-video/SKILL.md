---
name: loi-ke-phan-dien-video
description: Làm video cho series "Lời Kẻ Phản Diện" (kể lại truyện cổ tích Việt Nam qua lời kẻ bị gọi là phản diện, hoạt hình kể chuyện 2D cel-shaded vẽ hoàn toàn bằng code, Remotion + VieNeu), mỗi tập hai bản từ một kịch bản: bản dài 16:9 cho YouTube/Facebook (4–6 phút) và bản ngắn 9:16 cho TikTok/Reels/Shorts (75–95 giây). Dùng skill này khi người dùng muốn làm tập mới hay mùa mới, chuyển kịch bản dạng bảng sang script.md, dựng cảnh, lồng tiếng, chỉnh nhạc/tiếng động, render, xuất ảnh bìa/caption/phụ đề để đăng, hoặc sửa một tập đã có trong dự án loi-ke-phan-dien — kể cả khi họ chỉ nói "làm tập 2", "kể chuyện Thủy Tinh", "mùa tiếp theo".
---

# Lời Kẻ Phản Diện — quy trình làm một tập

Dự án: thư mục gốc chứa `package.json` tên `loi-ke-phan-dien`. Mọi lệnh chạy ở đó.
Tinh thần series (giọng kể, luật hình ảnh, chữ ký âm thanh): đọc `series/mua-*.md` trước khi viết hay dựng gì.

## Các bước

1. **Kịch bản → `src/episodes/<tập>/script.md`.**
   - Kịch bản dạng bảng dán từ tài liệu (★ | Thời gian | Hình ảnh | Lời kể | Âm thanh):
     `node tools/import-doc.mjs <file.md> "Tập 2 – Miếu chằn tinh" ly-thong-2`.
   - Dán thường làm mất chữ in đậm (lời bản ngắn). Tool để `ngắn:` = nguyên lời kèm dòng `<!-- TODO ngắn -->`. **Hỏi người dùng phần in đậm** hoặc tự cắt thành 1–2 câu đắt nhất và báo lại; xoá dòng TODO khi xong.
   - Định dạng chi tiết: `references/script-format.md`.
   - Đổi id cảnh tự sinh thành tên ngắn dễ hiểu nếu cần (id phải khớp `SCENES` trong Episode.tsx).
2. **Hỏi chọn giọng trước, rồi mới lồng tiếng.** Trước mỗi lần chạy `npm run voice` (tập mới, nhân vật mới, đổi giọng), **luôn hỏi người dùng chọn giọng cho từng vai** và chờ trả lời; không tự quyết, không chạy với giọng mặc định. Đưa vài lựa chọn kèm mô tả (giới tính, vùng miền, phong cách) lấy từ danh sách preset VieNeu (`voices_v3_turbo.json` trong gói `vieneu`). Có thể tạo mẫu nghe thử ngắn sau khi người dùng đã đồng ý.
   - Giọng đã chốt: **Lý Thông (`@kể`) = Đức Trí** (nam, Nam bộ, đọc truyện), tốc độ 0.95 · **mẹ Lý Thông (`@mẹ`) = Mai Anh**, tốc độ 0.95.
   - **Nhịp: buồn nhưng không lê thê.** Đừng hạ tốc độ dưới ~0.9 để tạo cảm giác buồn (người xem chán); buồn đến từ giọng và nhạc. Mục tiêu ~180 chữ/phút khi đọc, ~120–140 tính cả nghỉ. Lặng dài chỉ đặt bằng `giữ:` ở vài cảnh then chốt (≤ 5 s).
   Chạy: `npm run voice -- <tập>` (VieNeu, ~5–10 phút lần đầu, có cache). Ra `public/audio/<tập>/voice*.wav` + `timing*.json` và bảng độ dài từng cảnh.
   - Bản dài phải 4–6 phút. Ngắn quá: tăng `giữ:` ở cảnh cần lặng, hoặc `@nhịp = ô` (cảnh luôn dài ít nhất bằng ô thời gian). Bản ngắn 75–95 s: cắt bớt `ngắn:`.
   - Nghe thử: mở `public/audio/<tập>/voice.wav`. Đọc sai chữ → sửa trong `tools/vi-normalize.ts` hoặc viết lại câu.
3. **Dựng cảnh:** `src/episodes/<tập>/Episode.tsx`, mỗi cảnh một component nhận `{ q, sc, cut, dur }`. Chép khung từ `ly-thong-1/Episode.tsx`. Đăng ký tập trong `src/Root.tsx` (`EPISODES` + `THUMBS`).
   - Kit có sẵn: `references/kit.md` (nhân vật `Person`, phông `sets.tsx`, giấy/đêm/camera `paper.tsx`, thẻ `cards.tsx`).
   - Mốc theo lời: `q.cue('chữ')` = khung đọc chữ đó (không có trong bản ngắn thì về đầu lời, không lỗi), `q.vo`, `q.voEnd`, `q.end`.
   - Bản ngắn dùng chính cảnh đó, cắt dải dọc quanh `focus` (x trên khung 1920; khoá `[[khung, x], …]` để lia theo nhân vật). Cảnh chữ HTML tự dàn khung: `native: true`.
4. **Soát hình:** `node tools/stills.mjs <tập>` → `renders/<tập>/stills/_long.jpg`, `_short.jpg` (giữa mỗi cảnh, cả hai bản). **Xem cả hai tờ** (Read ảnh), sửa người bị cắt khung, chữ bị cắt, cảnh trống. `--only id1,id2 --at 0.2,0.8` để xem kỹ.
5. **Render:** `npm run render -- <tập>` (cả hai bản, ~10–20 phút, tự chuẩn -14 LUFS) → `renders/<tập>/*.final.mp4`.
6. **Xuất đăng:** `npm run export -- <tập>` → `exports/<tập>/youtube/` (video, bìa 1280×720, srt, mô tả có chương, tiêu đề) và `exports/<tập>/ngan/` (video dọc, bìa dọc, srt, caption TikTok/Reels/Shorts). Caption lấy từ `src/episodes/<tập>/caption.json`. Đọc lại tên chương trong `mo-ta.txt`: tool lấy vế đầu mô tả hình, nên sửa cho hay.

## Luật hình ảnh (không phá)

- **Người được trời chọn luôn có quầng vàng** (`halo` trên `Person`): đẹp nhưng xa, đứng xa máy hơn. **Người kể ở trong ánh đèn dầu** (`OilLamp` + `Night` với một nguồn sáng ấm), gần máy.
- **Hoạt hình kể chuyện 2D cel-shaded, 100% code (SVG)**: không ảnh sinh bằng AI, không giấy dó/hạt điệp/lọc khắc gỗ. Màu đất trầm của bảng `C` (`theme.ts`), mỗi màu 3 sắc độ qua `tone()`; đêm chàm lạnh, đèn hổ phách ấm; nét viền nâu đen ấm `#241C18`, thanh đậm (`STROKE.outline` 4.5 cho đường bao, `STROKE.detail` 1.75 cho nếp vải, mắt, mày).
- Ánh sáng: bọc cảnh trong `<SceneLight x={đèn} kind="lamp|dusk|day|moon">` để mọi `Person` tự đổ mảng tối cong theo khối + viền sáng phía nguồn sáng (`characters/Cel.tsx`). Đêm dùng `LampNight` (`kit/room.tsx`), tia sáng `Rays`, bụi `Motes`, bóng đổ có hướng `CastShadow`.
- Nhân vật (`characters/Person.tsx`): `view` = front | threeQuarter | profile | back (hoặc `yaw` độ); `talk={useTalk(sc, q)}` nhép miệng theo từng chữ trong timing; tự chớp mắt; `arms={armsAt([[khung, 'down'], [q.cue('…'), 'count']], f)}` chuyển tư thế mượt. Cận mặt dùng `PersonHead`.
- Nội thất: `makeRoom()` + `HutRoom` (phối cảnh 1 điểm tụ, góc tường, AO); đặt người bằng `room.floor(ngang, sâu)` → `{x, y, s}` để đúng tỉ lệ xa gần.
- **Mỗi cảnh 3–5 cú máy** (`Shot` trong `kit/cinema.tsx`, mốc theo `q.beat(k)`): toàn cảnh → cận chèn chi tiết (`kit/shot.tsx`: `LampCloseup`, `BigCoinStack`, `BigHand`, `AxeCloseup`, `MatCloseup`) → qua vai (người `view="back"` to, nhoè ở tiền cảnh) / trung cảnh → cận mặt. Chiều sâu bằng `DepthCam` + `Layer depth blur`. Không giữ một góc rộng 20 giây rồi zoom 2x.
- Cảnh theo luật mới: `episodes/ly-thong-1/cinematic.tsx` + `cinematic2.tsx`, một component cho cả 16:9 và 9:16 (đăng ký trong `RESPONSIVE` của `Episode.tsx`). Cắt cú máy bằng `<Cuts shots={[[khung, cú], …]}>`; mốc theo chữ trong lời (`at(q, 'chữ')` trả `null` nếu bản ngắn không có chữ đó → cú bị bỏ). Ngoài trời dùng `Land` (`kit/outdoor.tsx`: trời chuyển sắc, mặt trời/trăng có quầng, đất ruộng/chợ/sân), không dùng `Countryside` cũ. Trang soát: `kit-goc-nhin`, `kit-rig`, `kit-phong` (phối cảnh phòng), `kit-can-canh` (cận chèn). Bàn tay cận cảnh và mọi khối nhiều mảnh vẽ bằng `<Cel d={[...mảng]}>` để thành MỘT khối liền (không kẻ viền ở chỗ nối); ống tay áo, ngực ở cận mặt luôn tràn khỏi khung.
- Chuyển động nhẹ: máy quay trôi chậm (`DepthCam keys`), nhân vật đổi tư thế / biểu cảm theo `q.cue`, khói hương, lửa đèn, lá rung. Không nảy tưng, không zoom giật.
- Mở tập: màn đen → đèn dầu bật sáng → người kể già → tiêu đề series (`SeriesTitle`). Kết: `Outro` (câu hỏi cố định + thẻ tập sau), cảnh `native: true`.
- Cảnh tối đánh dấu `dark: true` (viền tối đậm hơn); đổi bối cảnh / nhảy thời gian dùng `enter: 'black'`.

## Âm thanh

- Tiếng động ưu tiên **bản thu thật miễn phí**: chọn tay tệp CC0/Public domain trên Wikimedia Commons vào `tools/sfx-pins.json`, chạy `node tools/fetch-sfx.mjs` → `public/sfx/<tên>.wav` + `public/sfx/CREDITS.md`. Tìm ứng viên: `node tools/fetch-sfx.mjs --list` (kết quả tự động nhiễu, phải chọn tay).
- Phần còn lại (nhạc đàn bầu/sáo trúc và tiếng chưa có bản thu) tự tổng hợp: `npm run sound`; tiếng đã có bản thu thật thì bản tổng hợp chỉ ghi vào `public/sfx-synth/`.
- Trước khi làm phim: render các trang kit (`node tools/sheets.mjs` → `renders/kit/`) và bản ngắn (`npm run render -- <tập> --cut short`) để người dùng duyệt; duyệt xong mới render bản dài.
- Chữ: tiêu đề Charm (nét bút lông), chữ đọc Alegreya (sách truyện), nhãn nhỏ Alegreya SC — `FONT` trong `src/kit/theme.ts`.
- **Sau khi thêm/đổi tệp âm thanh** (`npm run sound`, `fetch-sfx`): chạy `node tools/audio-prep.mjs`. Nó (1) biến nhạc + tiếng nền lặp thành vòng lặp liền (bỏ mờ vào/ra sẵn có, san phẳng tiếng nền, crossfade đuôi vào đầu; bản gốc ở `.cache/audio-orig/`) và (2) đo LUFS + độ dài mọi tệp vào `src/kit/audio-meta.json`. `LEVEL` trong `sound.tsx` là mức **so với giọng** (0.3 ≈ −10 dB) nhờ bù theo số đo này; tệp mới chưa đo thì không được bù.
- Luật trộn (`src/kit/sound.tsx`): một dòng nhạc nền liền cả tập (cảnh không ghi nhạc giữ nhạc đang chơi; chỉ đổi khi `âm:` ghi rõ nhạc lặp khác, hoà 3 s); câu nhạc một lần (đàn bầu, nhạc chủ đề) phát hết tệp, nhạc nền hạ xuống bên dưới; tiếng nền cùng tên ở cảnh liền nhau gộp một đoạn; cảnh "Im lặng" còn tiếng phòng rất nhỏ; mọi tiếng tắt dần về 0 ở khung cuối. Né lời −4,4 dB (nhạc) / −3 dB (nền), hạ 0,3 s trước câu, nâng 1 s sau câu, nghỉ < 1,2 s không nâng — cùng công thức với Studio (`studio/editor.py`, `frontend/src/lib/sfx.ts`). Mỗi câu thoại mờ vào/ra 8–12 ms khi ghép `voice.wav`.
- Soát tiếng: render chỉ tiếng `npx remotion render src/index.ts <tập> out.wav --codec=wav`, trừ `voice.wav` ra để nghe/đo riêng phần nền (nền nên thấp hơn giọng ~12 dB, không có chỗ câm tuyệt đối, không tắt cụt).
- Cột `âm:` tự thành nhạc + tiếng nền theo từ khoá (`src/kit/sound.tsx`, `MUSIC_WORDS`/`SFX_WORDS`). Thêm từ khoá ở đó khi kịch bản dùng cách gọi mới. Cảnh "Im lặng" không có nhạc.
- Tiếng cần đúng khung (vỡ vò, xu rơi, chuông khi trời ra tay): `sfx: (q) => [[q.cue('chữ'), 'shatter'], …]` trong `SCENES`; có `sfx` thì tiếng một lần tự động của cảnh đó bị bỏ.
- **Chữ ký series: `bell` (chuông chùa ngân xa) mỗi khi trời giúp người được chọn** — đặt đúng khoảnh khắc phép màu, không dùng ở chỗ khác.

## Lỗi hay gặp

- `Minified React error #130` khi render: đừng truyền component qua `defaultProps` (Remotion biến props thành JSON). Root đã bọc mỗi tập thành component riêng.
- `npm install` lỗi EACCES ở `~/.npm`: thêm `--cache <thư-mục-tạm>`.
- Cảnh trong timing mà chưa có trong `SCENES` → lỗi nêu đúng id: thêm cảnh hoặc sửa id trong script.md.
- Soát hình trước khi giao: `node tools/sheets.mjs kit-qa` (đầu cận cảnh nhiều góc yaw/liếc mắt, người quay lưng cầm đồ) rồi trích 10 khung/cảnh bằng `tools/stills.mjs --at 0.05,…,0.95` cho CẢ bản dài và bản dọc. Các lỗi đã từng lọt:
  - đồ cầm trước ngực (nhang, chén) vẽ đè lên lưng khi `view="back"` → Person tự vẽ `held.front` sau thân khi quay lưng;
  - `look` làm cả hốc mắt/mày/mũi/miệng trượt ra khỏi mặt → chỉ con ngươi liếc, mắt + mày bị cắt theo bao đầu;
  - quay lưng lộ mảng da dưới tóc trông như mặt trơn → chân tóc sau gáy phủ kín (`nape` 1.14);
  - quầng sáng vẽ bằng `<circle fill opacity>` thành đĩa tròn mép cứng → dùng gradient tỏa (`Glow`);
  - cánh tay trần cận cảnh lộ mép cắt trong khung → cẳng tay dài 1700, nở về khuỷu;
  - phụ đề bản ngắn nằm trên màn đen lúc chuyển cảnh → `ShortCaptions dim` tắt theo độ đen.
- **Khung trắng / mất nền ngẫu nhiên trong video** (ảnh tĩnh lại đúng): Chrome bỏ vẽ khi tổng vùng mặt nạ quá lớn. Mọi `<mask>` phải có `maskUnits="userSpaceOnUse"` với khung vừa khít vật (`pathBBox` trong `Cel.tsx`), KHÔNG dùng hình chữ nhật 8000 px cho từng mảng. Soát video thật bằng `ffmpeg -vf fps=4,tile` quanh các cảnh đông người, không chỉ ảnh tĩnh.

## Bản ngắn dựng khung dọc riêng
- Bản ngắn không cắt dải từ khung 16:9. Mỗi cảnh ★ có bố cục dọc 1080×1920 trong `src/episodes/<tập>/vertical.tsx` (`VERTICAL_SCENES`).
- Phông (`HutInterior`, `Countryside`, `Yard`, `Paper`, `Night`, `Camera`) tự dàn theo `useSize()`.
- Cảnh chưa có bố cục dọc được đánh `crop` và cắt từ khung ngang. Đây chỉ là dự phòng.
- Khung dọc: chân nhân vật ở y≈1200–1240, phụ đề ở y≈1250–1420, dải dưới y>1540 để trống cho giao diện nền tảng.
- Thạch Sanh nhỏ hơn và lùi xa hơn Lý Thông.

## Ba bản xuất mỗi tập
| bản | composition | khung | kịch bản/giọng | thư mục xuất |
|---|---|---|---|---|
| YouTube/Facebook | `<tập>` | 16:9 | bản dài | `exports/<tập>/youtube/` |
| Ngắn (TikTok/Reels/Shorts) | `<tập>-ngan` | 9:16 dọc riêng | cảnh ★, `ngắn:` | `exports/<tập>/ngan/` |
| TikTok dài | `<tập>-doc` | 9:16 dọc riêng | bản dài đầy đủ, có phụ đề | `exports/<tập>/tiktok-dai/` |

- Render: `npm run render -- <tập> --cut long|short|doc|all|long,doc`. Xuất: `npm run export -- <tập> [--cut ...]`.
- Bản `-doc` cần đủ bố cục dọc cho MỌI cảnh trong `vertical.tsx`. Cảnh thiếu bố cục dọc sẽ bị cắt từ khung ngang (`crop`).

## Chỉnh tay trong pyVideoTrans Studio (`../translation/pyvideotrans`)
- Đưa một bản sang Studio: `npm run pvt -- <tập> --cut long|doc|short`.
  - Mỗi cảnh được render thành clip riêng, chỉ có hình: không giọng đọc, không nhạc hay hiệu ứng, không phụ đề cứng (input prop `studio: true`).
  - Âm thanh KHÔNG gộp vào cảnh. Mỗi tiếng (nhạc, tiếng nền lặp, hiệu ứng một lần) là một sự kiện trong `episodeSounds()` (`src/kit/track.tsx`). Bản Remotion phát đúng danh sách này; `pvt.mjs` đọc nó qua `calculateMetadata` (props.sounds), chép file vào `sound/` và ghi vào manifest.
  - Giọng từng câu được cắt từ voice.wav.
  - Gói nằm ở `pvt/<tập>-<cut>/`, sau đó được nhập thành dự án nhiều clip.
- Nếu Studio đang chạy, gói được nhập qua `POST /api/remotion/import`. Nếu không, gói được ghi thẳng vào `studio_jobs`.
- Trong Studio:
  - Mỗi câu là một đoạn lồng tiếng: sửa chữ, đổi giọng, đổi tốc độ, đổi âm lượng. Khi sửa chữ, Studio đọc lại câu đó bằng VieNeu server.
  - Người nói theo mùa (bảng `NAMES` trong pvt.mjs): Lý Thông = Đức Trí, mẹ = Mai Anh; Thủy Tinh = Thanh Bình, vua Hùng = Minh Đức, Mị Nương = Ngọc Linh.
  - Track "Hiệu ứng": mỗi tiếng một khối (màu theo loại nhạc / tiếng nền / hiệu ứng). Bấm khối để chỉnh âm lượng, tốc độ (giữ cao độ), bắt đầu, độ dài, lặp, mờ vào/ra, né lời đọc; kéo để dời, kéo mép để cắt; tách bằng ⌘B. Có nút áp một mức cho mọi tiếng cùng tên, và thanh tổng ở tab Âm thanh. Xem trước nghe ngay; khi xuất, `editor.mix_sfx` trộn lại theo đúng công thức né lời của Remotion.
  - Nút "Render lại cảnh này" trong bảng Clip chạy `pvt.mjs --scene <id>` theo code hiện tại, thay clip đó rồi ghép lại.
- Giọng và mọi tiếng được nâng cùng một mức để giọng đạt khoảng −15,5 LUFS, vì Studio không chuẩn hoá loudness. Bản xuất ra khoảng −14,8 LUFS.
- Mã cầu nối nằm ở `studio/remotion_bridge.py` của pyvideotrans.
