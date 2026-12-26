# 89. Việc T81: Kinh mạch đồ và thiên phú

**Trạng thái: chờ duyệt (26/12/2026).** Lời hứa "thiên phú: sắp có" ở docs/11 mục 4 nay có thật.

Ba mạch trước đây chỉ là ba con số tăng dần. Nay mỗi tầng mạch là một huyệt trên đồ hình người ngồi thiền; cứ mười huyệt thì gặp một đại huyệt phải **xung**, thông được thì có một khiếu để học thiên phú.

## 1. Người chơi thấy gì

1. Trang Nhân vật có nút **Mở kinh mạch đồ**, có chấm đỏ khi còn khiếu chưa dùng (chấm đỏ hiện cả ở thẻ Nhân vật). Kinh mạch đồ là trang con của Nhân vật, không thêm thẻ thứ mười hai.
2. Nửa trái: hình người ngồi thiền, huyệt đã thông sáng dần lên theo đường kinh, đại huyệt kế tiếp nhấp nháy kèm tên. Dưới hình là việc luyện: nguyên liệu, tỉ lệ xung, nút bấm.
3. Nửa phải: ba nhánh thiên phú của mạch đang xem, mỗi nhánh bốn bậc, bậc bốn là chiêu bị động đổi cách đánh.

## 2. Luật

- **Mười tầng một đại huyệt.** Chín huyệt nhỏ luôn thông. Đại huyệt thứ 1 tới 12 thông theo tỉ lệ 100, 85, 75, 65, 58, 50, 45, 40, 35, 30, 25, 20%.
- **Xung hỏng** thì mất nguyên liệu của lần đó và 20% sinh lực, tầng giữ nguyên, lần sau thêm 10 điểm phần trăm; thông rồi thì số cộng dồn về 0.
- **Tự luyện hóa** chỉ luyện huyệt nhỏ, gặp đại huyệt thì dừng, người chơi tự bấm.
- **Một đại huyệt một khiếu**, khiếu mạch nào học thiên phú mạch đó, phải học bậc dưới trước.
- **Tẩy khiếu** trả lại mọi khiếu của một mạch, tốn `200 × 2^(đại cảnh giới − 1)` linh thạch, bấm hai lần.
- Trần tầng giữ như docs/11, nên khiếu có hạn: Luyện Khí Viên mãn tối đa 1 khiếu, tới Nguyên Anh Viên mãn khoảng 6 khiếu cho cả ba mạch. Không thể học hết, phải chọn.
- Thiên phú chỉ chạy trong thế giới. Sân luyện, đấu với người khác và bài đo cân bằng không tính (như nội tại trang bị).

## 3. Ba mạch, chín nhánh

| Mạch | Nhánh | Hướng chơi | Bậc bốn |
| --- | --- | --- | --- |
| Nhâm mạch (Linh) | Linh Hải | linh lực dồi dào, ra chiêu liên tục | Linh Hải Vô Nhai |
| | Liệt Khí | dồn kình vào chiêu | Cửu Trọng Kình |
| | Hợp Linh | mạnh quanh chiêu cuối | Tứ Linh Truy Nguyệt |
| Đốc mạch (Thể) | Kim Thân | đỡ đòn, nguy thì có khiên | Kim Thân Bất Hoại |
| | Huyết Hải | hồi máu, càng nguy càng dữ | Tử Chiến |
| | Hậu Thổ | bị đánh thì đánh trả | Địa Chấn |
| Xung mạch (Hồn) | Sát Ý | kết liễu kẻ sắp gục | Truy Sát |
| | Truy Phong | lướt né rồi phản kích | Ảnh Bạo |
| | Nhiếp Hồn | bạo kích ghim chân, nổ ấn | Hồn Ấn |

Đủ 36 thiên phú và số của chúng ở `src/data/kinh-mach.ts`. Tên đại huyệt là tên huyệt có thật trong y học cổ truyền; tên nhánh và tên thiên phú đều Tự đặt.

## 4. Cách làm

| File | Việc |
| --- | --- |
| `src/data/kinh-mach.ts` | huyệt và chỗ trên hình, tỉ lệ xung, 9 nhánh, 36 thiên phú; chỉ dữ liệu |
| `src/core/so-kinh-mach.ts`, `kinh-mach.ts` | sổ trống, khiếu, học, tẩy, phần cộng chỉ số |
| `src/core/kinh-mach-luc.ts` | thiên phú chạy trong trận |
| `src/core/progress.ts`, `thien.ts` | xung đại huyệt, tự luyện hóa dừng ở đại huyệt |
| `src/save/kinh-mach.ts`, `migrate.ts` | bản lưu 20 lên **21**: người cũ giữ nguyên tầng và có sẵn khiếu tương ứng |
| `src/ui/trang-kinh-mach.ts`, `src/styles/kinh-mach.css` | trang Kinh mạch đồ |
| `src/ui/sach.ts` | trang con; bảng trang dựng lúc mở sách để không vướng vòng nhập |
| `src/styles/sach-net.css` | điện thoại ngang: chỉ thẻ đang mở viết chữ, thẻ khác là hình to, hết cảnh chữ đè hình |

## 5. Nghiệm thu

- [x] `luat/kinh-mach`: tên, nhánh, bậc, hình có thật; huyệt nhỏ luôn thông; xung hỏng đúng giá; khiếu và thứ tự học; tẩy; cộng chỉ số; hiệu ứng trong trận; bản lưu.
- [x] `hinh/kinh-mach`: máy tính và điện thoại ngang, bố cục đạt chuẩn ở cả ba mạch, khai khiếu, tẩy khiếu bấm hai lần.
- [ ] Thầy chơi thử: thiên phú bậc bốn có thấy khác tay không.
