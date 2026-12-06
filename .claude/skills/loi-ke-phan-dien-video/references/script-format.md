# script.md — định dạng kịch bản

Một file cho cả hai bản. `tools/script.mjs` đọc, `tools/voice.mjs` lồng tiếng.

```md
# Tập 1 – Gốc đa
<!-- ghi chú, bị bỏ qua -->
@kể = Đức Trí, tốc độ 0.95          giọng người kể (VieNeu) và tốc độ (đừng dưới ~0.9: chậm quá gây chán)
@mẹ = Mai Anh, tốc độ 0.95        giọng phụ: dòng lời bắt đầu bằng [mẹ] đọc bằng giọng này
@mở = Tôi là Lý Thông. …            chữ to 3 giây đầu bản ngắn (móc)
@tiếp = Tập 2: Miếu chằn tinh       thẻ tập sau ở cảnh kết
@nhịp = ô                           (tuỳ chọn) mỗi cảnh dài ít nhất bằng ô thời gian của nó

## 0:00–0:20 ★ mo-dau              mốc giờ trong kịch bản gốc · ★ = có trong bản ngắn · id cảnh
hình: mô tả hình (để người dựng đọc; chương YouTube lấy vế đầu)
lời: lời kể bản dài. Nhiều dòng được.
[mẹ nghẹn] Con chết thì mẹ sống với ai?      dòng của giọng khác, kèm cảm xúc (buồn, nghẹn…)
ngắn: lời bản ngắn (phần in đậm); bỏ trống = đọc nguyên `lời`
âm: Đàn bầu ngân dài, tiếng giấy lật         từ khoá → nhạc/tiếng (xem src/kit/sound.tsx)
chờ: 4      giây im trước khi đọc (mặc định 1)
giữ: 6      giây giữ hình sau khi đọc xong (mặc định 1.4–4.5 theo ô)
```

- `lời: (im lặng)` hoặc `(không lời)` = cảnh không lời; bản dài dài bằng ô thời gian.
- Mỗi câu là một nhịp lồng tiếng; câu dài quá 25 chữ nên tách.
- Trích lời người khác trong lời kể dùng nháy đơn: `Mẹ tôi bảo: 'Thằng Sanh có trời che chở…'` — vẫn giọng người kể, trừ khi muốn giọng riêng thì tách dòng `[mẹ] …`.
- Độ dài: bản dài = tổng (chờ + lời + giữ) mỗi cảnh, thường ngắn hơn mốc giờ gốc ~20%. Muốn sát mốc gốc thì `@nhịp = ô`.
- Bản ngắn: móc 3 s + các cảnh ★ đọc `ngắn:` liền mạch (nghỉ 0.45 s), cảnh không lời giữ tối đa 2.5 s.
