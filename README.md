# Con Đường Bá Chủ

Game tu tiên hành động nhìn từ trên xuống, chạy trên trình duyệt, làm cho cộng đồng độc giả truyện "Con đường bá chủ". Tên game là tên tạm.

Bản hiện tại (0.5.0): thế giới bốn đại lục có thôn, nhiệm vụ, bí cảnh, trùm và thiên kiếp lên Trúc Cơ; 6 vũ khí, 8 linh căn, 3 đại đạo, ba yêu thân; nhân vật lưu trên máy hoặc trên tài khoản. Đưa lên mạng: [docs/huong-dan/phat-hanh.md](docs/huong-dan/phat-hanh.md).

## Chạy lần đầu

Cần Node.js từ 22.

```
npm ci
npm run dev
```

Mở http://localhost:5180.

| Phím | Việc |
| --- | --- |
| WASD | Di chuyển |
| J, chuột trái | Đánh, giữ để ra hết chuỗi |
| K, chuột phải | Trọng kích: giữ rồi thả |
| Phím cách | Lướt né, bấm J ngay sau để ra đòn sau lướt |
| 1 đến 6 | Chiêu: khởi, nối, hợp, xuất thân |
| Q, H, Esc | Đổi vũ khí, hồi sinh lực, tạm dừng |

## Kiểm

```
npm run kiem-tra                    # kiểu, định dạng, luật chơi, quy chuẩn
npm run can-bang                    # bảng sát thương và bot
npx playwright install chromium     # chỉ một lần
npm run test:hinh                   # mở game thật, chụp ảnh 4 cỡ màn hình
npm run build:mot-file              # một file HTML để gửi người chơi thử
```

## Tài liệu

| File | Nội dung |
| --- | --- |
| [AGENTS.md](AGENTS.md) | Luật cho AI lập trình, Antigravity tự đọc |
| [docs/00](docs/00-thiet-ke-tong-the.md) | Thiết kế tổng thể tới hết Độ Kiếp |
| [docs/01](docs/01-kien-truc.md) | Kiến trúc, lệnh, cách đặt tên trong code |
| [docs/02](docs/02-chuan-my-thuat.md) | Chuẩn hình, màu, tiếng, cảm giác đánh |
| [docs/03](docs/03-chuan-giao-dien.md) | Chuẩn giao diện và lời văn |
| [docs/04](docs/04-he-chieu-thuc.md) | Vũ khí, linh căn, khí ấn, chiêu |
| [docs/05](docs/05-can-bang.md) | Cân bằng |
| [docs/06](docs/06-nguon-va-giay-phep.md) | Sổ nguồn và giấy phép |
| [docs/07](docs/07-quy-trinh.md) | Quy trình giao việc và duyệt |
| [docs/08](docs/08-lo-trinh-backlog.md) | Lộ trình, backlog |
| [docs/09](docs/09-noi-dung-truyen.md) | Bốn đại lục, nhân vật phụ, nhiệm vụ, chỗ chờ tác giả |
| [docs/13](docs/13-kien-truc-online.md) | Kiến trúc online, tài khoản, máy chủ, ghi chú luật |
| [docs/23](docs/23-the-gioi.md) | Thế giới: khu, bãi quái, nhiệm vụ, bản lưu |

Giấy phép của hình, tiếng, thư viện: [GIAY-PHEP-BEN-THU-BA.md](GIAY-PHEP-BEN-THU-BA.md). Mã nguồn và nội dung riêng của dự án: chưa chọn giấy phép, mặc định giữ mọi quyền.
