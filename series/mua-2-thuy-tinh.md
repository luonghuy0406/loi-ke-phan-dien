# Mùa 2: Thủy Tinh – Mỗi năm một lần — kinh thánh series

<!-- Kịch bản từng tập: src/episodes/thuy-tinh-N/script.md. Cùng khuôn với Mùa 1 (series/mua-1-ly-thong.md). -->

## Luận điểm của mùa

Người ta kể ai đến trước. Không ai hỏi luật do ai viết.

Truyện gốc (Sơn Tinh, Thủy Tinh) được giữ nguyên mọi sự kiện:
- Vua Hùng thứ mười tám kén rể cho Mị Nương.
- Hai thần đến cầu hôn. Vua thách sính lễ: một trăm ván cơm nếp, một trăm nệp bánh chưng, voi chín ngà, gà chín cựa, ngựa chín hồng mao.
- Sơn Tinh đến trước, rước Mị Nương về núi.
- Thủy Tinh đến sau, dâng nước đánh Sơn Tinh. Nước dâng bao nhiêu, núi cao bấy nhiêu.
- Thủy Tinh thua, nhưng năm nào cũng dâng nước.

Mỗi tập hé ra một chi tiết bị bỏ qua:
- Bảng sính lễ toàn là thứ của núi rừng và đồng ruộng. Biển không có voi.
- Không ai hỏi Mị Nương muốn gì.
- Hạt nếp làm nên bánh chưng lớn lên từ chính phù sa của nước.

## Giọng kể

- **Người kể:** Thủy Tinh, ngôi thứ nhất, xưng "tôi". Giọng trầm, lạnh, chậm như nước sâu. Không gào thét, không mỉa mai.
- **Thái độ:** nhận mình sai (nước cuốn cả những người vô tội), nhưng không nhận mình ác. Cơn giận có lý do: thua một cuộc thi mà luật viết sẵn cho người kia.
- **Sơn Tinh không bị bôi đen:** chàng mạnh, đàng hoàng, chỉ đơn giản là sinh ra ở đúng phía của luật. Kẻ phản diện thật là một triều đình chọn rể bằng nỗi sợ lũ.
- **Mị Nương:** im lặng gần suốt mùa. Đúng một câu ở tập 3, và đó là câu không ai nghe.

## Hình ảnh

Giữ luật Mùa 1: 2D cel-shaded, 100% code, mỗi cảnh 3–5 cú máy.

- **Người kể trong ánh đèn dầu:** Thủy Tinh ngồi một mình trên con thuyền nan giữa cánh đồng ngập nước ban đêm, ngọn đèn dầu đặt ở mũi thuyền. Mặt nước phản chiếu đèn và trăng.
- **Người được chọn có quầng vàng:** lần này là Sơn Tinh. Quầng vàng ấm như nắng trên đỉnh núi, đẹp nhưng xa, luôn đứng cao hơn máy.
- **Bảng màu:** nước xanh chàm, bạc, ngọc bích (Thủy Tinh); núi đất son, lục, hổ phách (Sơn Tinh). Cung vua Phong Châu dùng màu Đông Sơn: đồng thau, nâu đất, hoa văn trống đồng.
- **Nhân vật cần thêm vào kit:**
  - Thủy Tinh: áo dài xanh ngọc, tóc buông ướt, vương miện vỏ ốc.
  - Sơn Tinh: áo nâu son, khăn quấn, cầm gậy thần.
  - Mị Nương: tóc búi cao, áo trắng ngà, yếm đỏ.
  - Vua Hùng: mũ lông chim, áo hoa văn trống đồng.
  - Lạc hầu.
  - Dân làng ven sông.
- **Đạo cụ cần vẽ:**
  - thuyền nan, đèn dầu trên mũi thuyền;
  - mặt nước lũ, sóng;
  - đê đất, núi mọc lên;
  - voi chín ngà, gà chín cựa, ngựa chín hồng mao;
  - mâm cơm nếp, nệp bánh chưng;
  - ngọc trai, san hô;
  - trống đồng;
  - cổng thành Phong Châu.

## Âm thanh

- **Nhạc chủ đề:** đàn bầu và sáo trúc như Mùa 1, thêm tiếng nước chảy làm nền chung của mùa.
- **Chữ ký của mùa:** tiếng **trống đồng** dồn một nhịp mỗi khi luật nghiêng về phía Sơn Tinh. Ví dụ: vua đọc sính lễ, cổng thành mở cho Sơn Tinh, núi mọc cao.
- Chuông chùa (chữ ký Mùa 1) không dùng ở mùa này.
- Tiếng sóng, mưa, sấm luôn đặt nhỏ, không lấn lời kể (≤ 0.45).

## Mở và kết cố định

- **Mở mỗi tập:** "Tôi là Thủy Tinh. Người ta kể chuyện Sơn Tinh đã mấy nghìn năm. Hôm nay, đến lượt tôi." Tập 1 đọc trọn câu, các tập sau mở bằng một câu móc riêng.
- **Câu hỏi kết mùa** (thẻ `Outro`, chữ nổi bật: "luật"): "Còn bạn, nếu luật do người khác viết, bạn có chịu thua không?"
  - Cần đổi tham số `text` của `Outro` khi dựng.
  - Hiện chữ được tô màu đang khớp theo `/Bụt/`; phải đổi thành `/luật/`.

## Giọng đọc

Đã chốt ngày 2026-12-08, tốc độ 1.0 (nhịp vừa như Mùa 1):

| Vai | Thẻ | Giọng |
|---|---|---|
| Thủy Tinh (người kể) | `@kể` | Thanh Bình (nam, giọng Bắc, phong cách kể chuyện) |
| Vua Hùng | `@vua` | Minh Đức (nam, giọng Bắc, phong cách tin tức) |
| Mị Nương | `@mị` | Ngọc Linh (nữ, giọng Bắc, phong cách kể chuyện) |

## Các tập

| Tập | Tên | Chi tiết bị bỏ qua | Câu móc bản ngắn |
|---|---|---|---|
| 1 | Lời cầu hôn | Vua hỏi ý Lạc hầu, không ai hỏi ý Mị Nương | Tôi là Thủy Tinh. Tôi đến cầu hôn, không phải đến gây chiến. |
| 2 | Sính lễ | Bảng sính lễ toàn thứ của núi. Biển không có voi. | Voi chín ngà. Biển của tôi không có con voi nào. |
| 3 | Buổi sáng | Tôi đến muộn một buổi sáng, và nước của tôi cuốn cả người vô tội | Tôi đến muộn một buổi sáng. Và tôi đã làm điều không thể rút lại. |
| 4 | Mỗi năm một lần | Phù sa của lũ làm nên hạt nếp gói bánh chưng | Năm nào tôi cũng đến. Người ta gọi đó là trả thù. |

## Đăng bài

**Tiêu đề YouTube:** "Thủy Tinh không phải kẻ ác? Sơn Tinh Thủy Tinh kể lại – Tập N: <tên>"

**Chữ trên thumbnail và caption TikTok / Reels:**

| Tập | Chữ trên thumbnail | Caption TikTok / Reels |
|---|---|---|
| 1 | "TÔI ĐẾN ĐỂ CẦU HÔN" | Hai người cầu hôn. Một người được hỏi ý. Không phải cô dâu. (Tập 1/4) |
| 2 | "BIỂN KHÔNG CÓ VOI" | Voi chín ngà, gà chín cựa, ngựa chín hồng mao. Bạn có thấy món nào của biển không? (Tập 2/4) |
| 3 | "TÔI ĐẾN MUỘN MỘT BUỔI SÁNG" | Đến muộn một buổi sáng, thua cả đời. Bạn có chịu không? (Tập 3/4) |
| 4 | "NGƯỜI TA GỌI ĐÓ LÀ TRẢ THÙ" | Năm nào tôi cũng đến. Không phải để đánh nhau. (Tập cuối) |

**Hashtag:**
- YouTube: #truyencotich #sontinhthuytinh #thuytinh
- TikTok: #truyencotich #cotichvietnam #sontinhthuytinh #thuytinh #phandien #kechuyen #LoiKePhanDien
- Facebook Reels: #truyencotich #sontinhthuytinh #LoiKePhanDien
