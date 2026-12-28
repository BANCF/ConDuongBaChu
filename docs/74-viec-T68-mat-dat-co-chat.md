# 74. Việc T68: Mặt đất có chất, vào khu không khựng

**Trạng thái: chờ thầy duyệt (26/12/2026).** Tiếp T66 và T67 trong đợt đại tu đồ họa. Sau T66, nền đất đã nét nhưng còn là những mảng màu phẳng. T68 cho cỏ có lá, đá có vân, và gỡ chỗ game đứng hình khi qua khu.

## 1. Mặt đất có chất

1. **Tám loại vân:** cỏ, tuyết, đất sỏi, đá lát, cát, đất rừng, băng, ván gỗ (thêm ở T77, cho cầu ván). Mỗi loại một ô 512 điểm liền mép, nằm chung tấm `hinh/chat-dat.webp` (107 KB), vẽ hoàn toàn bằng thuật toán.
2. **Tự biết chỗ nào phủ gì.** Bảng màu gốc của từng tấm nền nằm ở `src/data/chat-dat.ts`. Lúc làm nét, card đồ họa so màu từng điểm với bảng: gần màu cỏ thì phủ cỏ, gần màu đường thì phủ sỏi, đá lát phủ vân đá, ván cầu phủ thớ gỗ chạy dọc ván, nước để nguyên. Màu gốc của khu không đổi, vân chỉ làm đậm nhạt.
3. **Không thấy ô lặp:** hai lượt lấy vân lệch nhau, đổi chỗ theo nhiễu lớn.
4. Làm một lần lúc nạp khu, lúc chơi không tốn thêm.

## 2. Vào khu không khựng

Số đo trên máy thầy (RTX 2060 SUPER, 1920 x 1080), khung dài nhất trong 1,5 giây sau khi qua khu:

| Khu | Trước | Sau |
| --- | --- | --- |
| Vọng Triều Ngư Thôn | 340 ms | 54 tới 60 ms |
| Hàn Uyên Tuyết Nguyên | 360 ms | 56 tới 82 ms |
| Thanh Lam Trúc Hải | 1.110 tới 1.680 ms | 71 tới 81 ms |
| Cốt Long Sa Hải | 1.130 tới 1.770 ms | 66 tới 74 ms |
| Phi Bộc Phù Điền | 700 tới 900 ms | 59 tới 60 ms |

Bốn nguyên nhân, bốn cách sửa:

1. **Làm nét cả tấm nền trong một nhịp** tốn 0,4 tới 0,65 giây card đồ họa. Nay chia thành dải, mỗi khung một dải, tự chỉnh cỡ dải theo giờ đo được trên card: 2,5 ms mỗi khung lúc đang chơi, 15 ms lúc màn còn che. Phép tính cho tấm nền rút còn khoảng một phần ba, nhìn không khác.
2. **Lỗi có từ T01:** đứng gần hai cổng thì mỗi khung lại đổi khu nạp trước, nạp đi nạp lại mãi. Nay chỉ nạp khu của cổng gần nhất.
3. **Giải mã ảnh trên luồng chính** 55 tới 90 ms. Nay giải mã ngoài luồng, đưa lên card 12 tới 19 ms.
4. **Mở game lần đầu** bị chặn khoảng 5 giây để dịch chương trình của card đồ họa. Nay giao dịch song song ngay lúc mở trang, trong khi hình còn đang tải; phần phải chờ còn khoảng 1 giây.

Qua cổng thì màn che giữ thêm một nhịp (thường 0,2 tới 0,4 giây) để mở ra là thấy nền nét ngay. Quá 1,2 giây thì mở màn với tấm gốc, làm nốt lúc chơi.

## 3. File

| File | Việc |
| --- | --- |
| `cong-cu/hinh/ve_chat_dat.py` | vẽ tám ô vân |
| `cong-cu/hinh/xuat_chat_dat.py` | lấy bảng màu gốc từ các công cụ vẽ nền, ghi `src/data/chat-dat.ts` |
| `src/render/chat-dat.ts` | mã phủ vân trên card đồ họa, độ đậm từng loại |
| `src/render/nen-khu.ts` | giữ tối đa hai tấm nền, làm nét từng dải, tấm chờ |
| `src/render/net/dich-som.ts` | dịch chương trình song song |
| `src/render/lam-net.ts`, `tam-net.ts`, `src/ui/nap-khu.ts` | nối vào các chỗ trên |

Vẽ nền khu mới: chạy lại `xuat_chat_dat.py` rồi prettier file dữ liệu. Bài kiểm `luat/chat-dat` báo nếu thiếu bảng màu.

## 4. Bài kiểm

- `luat/chat-dat`: nền nào cũng có bảng màu, tấm vân đúng cỡ và nhẹ, đứng giữa hai cổng chỉ nạp trước một lần.
- `hinh/net-that`: qua khu xong thì nền đã là bản nét, không nạp lặp.

## 5. Nghiệm thu cho thầy

1. Vào Thanh Lam Trúc Hải, Cốt Long Sa Hải, Hàn Uyên Tuyết Nguyên: cỏ, cát, tuyết có vân, không thấy ô lặp.
2. Đi qua năm cổng liên tiếp: màn tối rồi sáng đều, không đứng hình.

## 6. Sân lát đá (T77, 28/12/2026)

Sân trong thôn, thành trước là gạch kẻ hàng như bức tường nằm dưới đất. Nay 35 khu lát lại bằng phiến đá không đều: mỗi viên một sắc, cạnh vát theo nắng, khe có rêu, cát hay tuyết của vùng lấn vào, vài viên nứt.

- Card đồ họa lát một lần lúc làm nét tấm nền (`latDa` trong `src/render/chat-dat.ts`), lúc chơi không tốn thêm. Màu viên đá lấy từ chính chỗ đó nên giữ được vệt sáng, bóng tối của tranh gốc.
- Chỗ nào là sân thì ghi ở mặt nạ `public/assets/nen/da/<khu>.webp` (35 file, 35 KB), do `cong-cu/hinh/ve_da.py` dựng. Danh sách ở `src/data/san-da.ts`.
- 14 khu giữ gạch cũ vì sân có hoa văn vẽ đè dày (tổ ong, vòng trận, rễ cây); tên khu ở `GIU_NGUYEN` trong `ve_da.py`.
- Thử nhanh một mảng nền không cần mở game: `node cong-cu/hinh/thu_san.mjs <nền> <ra.png> x y rộng cao [0 là gạch cũ]`.
- Nét viền sẫm quanh đường và mép tuyết được làm mềm đi.
