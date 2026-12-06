# Lời Kẻ Phản Diện

Kể lại truyện cổ tích Việt Nam qua lời kẻ bị gọi là phản diện. Tranh Đông Hồ chuyển động nhẹ, lồng tiếng tiếng Việt (VieNeu), nhạc đàn bầu và sáo trúc tổng hợp bằng code.
Một kịch bản ra hai bản: **dài 16:9** (YouTube, Facebook, 4–6 phút) và **ngắn 9:16** (TikTok, Reels, Shorts, 75–95 giây).

Tách từ dự án `de-hieu-lam` (giữ hệ lồng tiếng, chuẩn hoá chữ Việt, master âm thanh, ease GSAP); phần hình, âm, khung kịch bản viết lại cho thể loại kể chuyện.

## Cài đặt

```bash
npm install                      # Node 20+
# VieNeu TTS ở ~/.venvs/vieneu (hoặc đặt VIENEU_PYTHON), ffmpeg trong PATH
npm run sound                    # tạo nhạc + tiếng động vào public/music, public/sfx (một lần)
```

## Làm một tập

```bash
node tools/import-doc.mjs kich-ban.md "Tập 2 – Miếu chằn tinh" ly-thong-2   # bảng kịch bản → script.md
npm run voice -- ly-thong-2       # lồng tiếng cả hai bản + timing
# dựng src/episodes/ly-thong-2/Episode.tsx, đăng ký trong src/Root.tsx
npm run studio                    # xem trực tiếp
node tools/stills.mjs ly-thong-2  # ảnh soát mọi cảnh, cả hai bản
npm run render -- ly-thong-2      # renders/ly-thong-2/*.final.mp4 (-14 LUFS)
npm run export -- ly-thong-2      # exports/ly-thong-2/{youtube,ngan}: video, bìa, srt, mô tả có chương, caption
```

Hướng dẫn đầy đủ cho người và agent: `.claude/skills/loi-ke-phan-dien-video/SKILL.md`. Tinh thần mùa: `series/`.

## Cấu trúc

```
series/                    kinh thánh từng mùa (giọng kể, luật hình, đăng bài)
src/episodes/<tập>/        script.md · Episode.tsx · caption.json · timing*.json (tạo bởi voice)
src/kit/                   theme (màu, chữ, khổ) · paper (giấy, đêm, camera) · sets (phông, đạo cụ)
                           cards (tiêu đề, sách, kết) · track (dựng tập, chuyển cảnh, khung dọc, phụ đề)
                           sound (nhạc/tiếng theo cột âm) · timing · thumb (ảnh bìa)
src/characters/Person.tsx  nhân vật Đông Hồ tham số (vai, tư thế, biểu cảm, cử chỉ, đồ cầm, quầng sáng)
tools/                     import-doc · script · voice · sound.py · stills · render · master · export
```

## Trạng thái mùa 1

| Tập | Kịch bản | Lồng tiếng | Cảnh | Bìa/caption |
|---|---|---|---|---|
| 1 Gốc đa | ✔ | ✔ dài 4:24 · ngắn 1:19 | ✔ 15 cảnh | ✔ |
| 2 Miếu chằn tinh | ✔ (cần phần in đậm) | — | — | ✔ |
| 3 Cửa hang | ✔ (cần phần in đậm) | — | — | ✔ |
| 4 Tiếng đàn | ✔ (cần phần in đậm) | — | — | ✔ |
