# O06: máy chủ trận

> **Đổi ngày 22/12/2026, game thành thế giới chung ([23](23-the-gioi.md)).** Gói này viết cho phòng 4 người đánh theo đợt, chưa giao được. Còn dùng được phần vé vào, kiểm tin, giới hạn tốc độ, đóng gói. Viết lại: phòng là khu, chuyển khu, chỉ gửi những gì ở gần, giữ chỗ khi mất mạng.

Cần O05 xong trước. Đọc [13](13-kien-truc-online.md).

## Việc cần làm

Một máy chủ mở phòng cho 1 tới 4 người, tự chạy trận và gửi kết quả từng bước về máy người chơi. Thử bằng bot nối mạng, chưa cần giao diện.

| Kết quả nộp | Đặt ở | Quy cách |
| --- | --- | --- |
| Máy chủ | `may-chu/` có `package.json` riêng | Nhập lõi từ `../src`, không chép |
| Phòng trận | `may-chu/src/phong-tran.ts` | |
| Vé vào phòng | `may-chu/src/ve.ts` | Kiểm mã đăng nhập Supabase |
| Khuôn tin nhắn | `src/net/protocol.ts` | Dùng chung cho hai bên, có số bản |
| Bot nối mạng | `may-chu/cong-cu/bot.ts` | Dùng lại cho O09 |
| Bài kiểm | `may-chu/test/` | Vào được bằng `npm run kiem-tra:may-chu`, thêm vào GitHub |

## Bối cảnh

- Colyseus 0.18: `defineServer`, `defineRoom`, lớp `Room`, gói phía trình duyệt là `@colyseus/sdk`. Tên hàm đổi nhiều giữa các bản, nên mở https://docs.colyseus.io khi làm, không viết theo trí nhớ. Cần Node từ 22.
- Dựng `may-chu` bằng `vite build --ssr`. Cách này đã thử chạy được với lõi hiện tại.

## Dữ liệu và số liệu

**Phòng**

| Thứ | Giá trị |
| --- | --- |
| Số người | tối đa 4, bắt đầu được từ 1 |
| Kiểu | riêng tư có mã 5 ký tự, hoặc ghép nhanh |
| Mã phòng | chữ in và số, bỏ `0 O 1 I L`, sinh bằng bộ ngẫu nhiên an toàn |
| Bước trận | 1/60 giây, bù tối đa 5 bước mỗi lần, quá thì bỏ |
| Gửi trạng thái | 20 lần mỗi giây |
| Phòng chờ | tự đóng sau 5 phút không bắt đầu |
| Trận dài nhất | 15 phút |
| Mất kết nối | giữ chỗ 30 giây, nhân vật đứng yên và vẫn bị đánh |
| Chủ phòng rời | người vào sớm nhất còn lại làm chủ |

**Vào phòng:** trang gửi mã đăng nhập và mã nhân vật. Máy chủ kiểm chữ ký, hạn, nơi cấp của mã bằng bộ khóa công khai của Supabase (`/auth/v1/.well-known/jwks.json`, thư viện `jose`), đọc nhân vật bằng khóa bí mật, kiểm đúng chủ, kiểm người thử, chạy `validateSave`. Bộ nhân vật lấy từ cơ sở dữ liệu, **không** nhận từ trang. Một tài khoản chỉ ở một phòng.

**Người chơi gửi lên**

| Tin | Nội dung | Kiểm |
| --- | --- | --- |
| `nhap` | số thứ tự tăng dần, `HeroInput` | số hữu hạn, hướng dài tối đa 1, `skills` trong 0 tới 63 |
| `san_sang` | có hoặc không | chỉ trong phòng chờ |
| `bat_dau` | | chỉ chủ phòng, mọi người sẵn sàng |
| `cau_noi` | số 0 tới 5 | 1 lần mỗi 2 giây |

Tối đa 40 tin mỗi giây một người, quá 3 giây liền thì ngắt. Tin sai khuôn thì ngắt.

**Máy chủ gửi về**

| Loại | Nội dung |
| --- | --- |
| Trạng thái (đồng bộ tự động) | giờ trận, đợt; mỗi nhân vật: vị trí, góc, sinh lực, khiên, linh lực, vũ khí, hồi chiêu, gục, số thứ tự `nhap` đã xử lý; mỗi quái: loại, vị trí, sinh lực, trạng thái, ấn; khí ấn |
| Sự kiện `dong` | ai ra đòn gì, ở đâu, góc nào, nhắm ai, nhịp mấy |
| Sự kiện `bao` | vùng đỏ báo trước của quái: hình, vị trí, thời gian |
| Sự kiện `trung` | quái nào mất bao nhiêu, ai đánh, chí mạng, phản ứng. Gộp theo từng lần gửi |
| Sự kiện `ket_qua` | thắng thua, số liệu từng người |

- Không gửi hạt, tia lửa, chữ nổi, rung: máy người chơi tự vẽ từ sự kiện.
- `protocol.ts` có `PROTOCOL_VERSION`. Khác bản thì từ chối và báo "Có bản mới, tải lại trang".

**Khi tắt máy chủ để cập nhật:** ngừng nhận phòng mới, chờ trận đang chạy tối đa 5 phút, rồi tắt.

## Nghiệm thu

- [ ] 4 bot nối mạng đánh xong 10 trận, kết quả máy chủ khớp kết quả chạy lõi trực tiếp với cùng hạt ngẫu nhiên và cùng chuỗi đầu vào.
- [ ] Mã đăng nhập sai chữ ký, hết hạn, của dự án khác, nhân vật của người khác, người ngoài danh sách mời: đều bị từ chối, mỗi thứ một bài kiểm.
- [ ] Gửi vị trí, sát thương, bộ nhân vật giả: không có đường nào để máy chủ nhận.
- [ ] Gửi `NaN`, số vô cùng, chuỗi dài, 1.000 tin mỗi giây: người đó bị ngắt, phòng vẫn chạy.
- [ ] Ngắt mạng 10 giây rồi vào lại: đúng chỗ, đúng nhân vật. Quá 30 giây: ra khỏi trận, trận tiếp tục.
- [ ] Một phòng ném lỗi thì chỉ phòng đó đóng, phòng khác không sao.
- [ ] Dữ liệu gửi cho một người dưới 30 KB mỗi giây ở trận 4 người. Ghi số đo.
- [ ] Chạy 200 trận liền, bộ nhớ không tăng dần.

## Lưu ý

- Bí mật của máy chủ đọc từ biến môi trường, có `may-chu/.env.example`, không có trong kho và trong log.
- Bài kiểm dùng bộ khóa tự sinh và cơ sở dữ liệu giả, không gọi Supabase thật.
- Ngoài phạm vi: giao diện (O07), ghi kết quả (O08), đặt máy chủ (O09).
- Thêm dòng cho `colyseus`, `@colyseus/sdk`, `jose`, `zod` vào [06](06-nguon-va-giay-phep.md), đều MIT.
