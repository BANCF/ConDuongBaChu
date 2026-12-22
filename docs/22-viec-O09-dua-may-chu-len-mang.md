# O09: đưa máy chủ trận lên mạng

Cần O08 xong trước. Đọc [13](13-kien-truc-online.md). **Mốc 2:** nhóm thử kín chơi chung được mỗi ngày.

## Việc cần làm

Máy chủ trận chạy ổn trên mạng, tự bật lại khi hỏng, thầy biết lúc nào có chuyện.

| Kết quả nộp | Đặt ở | Quy cách |
| --- | --- | --- |
| Gói chạy | `may-chu/Dockerfile`, `may-chu/compose.yml` | Node 22 trở lên, không chạy bằng quyền root |
| Đưa lên | `.github/workflows/may-chu.yml` | Thầy bấm tay |
| Theo dõi | `/khoe`, `/so-lieu` | `/khoe` công khai chỉ trả sống hay không, `/so-lieu` cần khóa |
| Đo tải | `may-chu/cong-cu/do-tai.ts` | Dùng bot của O06 |
| Sổ tay | `docs/huong-dan/may-chu.md` | Bật, tắt, cập nhật, quay lại, xem log, đổi khóa |

## Bối cảnh

Colyseus cần một tiến trình Node chạy liên tục và giữ kết nối WebSocket, nên không đặt được ở nơi chỉ chứa trang tĩnh. Điều 54 của Nghị định 147 đòi có máy chủ tại Việt Nam khi cung cấp chính thức, và đặt gần người chơi thì trễ cũng thấp. Vì vậy ưu tiên thuê máy ảo trong nước.

## Dữ liệu và số liệu

| Thứ | Giá trị |
| --- | --- |
| Kết nối | `wss://`, chứng chỉ tự gia hạn |
| Trang được phép nối | chỉ địa chỉ của game, có danh sách |
| Tải phải chịu | 20 phòng, mỗi phòng 4 bot, chạy 30 phút |
| Thời gian một bước của cả phòng | 99% dưới 8 mili giây |
| Bộ xử lý | dưới 70% một nhân ở tải trên |
| Log | giữ 14 ngày, không có email, mã đăng nhập, địa chỉ IP đầy đủ |
| Báo cho thầy | máy chủ tắt quá 2 phút, lỗi trên 10 lần mỗi phút, ổ đĩa trên 80% |

Trên máy của thầy, riêng phần tính toán của một trận một người mất khoảng 2,2 mili giây cho mỗi giây chơi. Con số này chỉ để ước lượng, máy thuê phải đo lại.

## Nghiệm thu

- [ ] Đạt tải trên ở đúng máy sẽ dùng. Ghi cấu hình, giá thuê, số đo.
- [ ] Độ trễ từ 4G của ba nhà mạng trong nước, ghi số đo.
- [ ] Giết tiến trình: tự bật lại dưới 10 giây, trang báo và cho vào phòng mới.
- [ ] Cập nhật bản mới khi có trận đang chạy: trận đó đánh xong bình thường.
- [ ] Trang web khác không nối vào máy chủ được.
- [ ] Quay lại bản trước trong 5 phút theo sổ tay, thầy tự làm thử.
- [ ] 10 người thử kín chơi chung một buổi, ghi lỗi và góp ý vào `HANDOFF-LOG.md`.

## Lưu ý

- Ngoài phạm vi: nhiều máy chủ, tự tăng giảm máy.
- **Thầy cần làm:** thuê máy, trỏ tên miền, dán khóa bí mật vào máy chủ. Không gửi khóa qua chat, không đưa vào kho.
