# T50: Chân dung cho mọi nhân vật có tên

**Trạng thái: chờ duyệt (25/12/2026).** Claude tự đề ra. Ngoài bản đồ có 17 dáng đứng dùng chung cho 65 người, nên trong khung thoại mười thợ rèn có cùng một mặt, phóng to từ hình nhỏ nên mắt mũi nhòe. Nói chuyện là lúc người chơi nhìn mặt nhân vật lâu nhất.

## Người chơi thấy gì

- Ai nói chuyện được cũng có **một khuôn mặt riêng**: 65 người trong `data/the-gioi/nguoi.ts` và người đoàn buôn. Tính cách đọc được trên mặt: Liễu Thư Hiên hay quên nên lúc nào cũng toát mồ hôi, Hỏa lão đầu cháy cả lông mày, Khổng Vô Tự nhắm mắt vì tìm sách bằng tay, khách áo tím che nửa mặt.
- Áo, mũ, tóc đi theo hình đứng ngoài bản đồ để nhìn là nhận ra.
- Mặt hiện ở khung thoại, Đa Bảo Các, Tàng Kinh Các, lò rèn và trang Nhiệm vụ.
- Ba người ở Vân Hải Độ đổi hình đứng cho đúng lời thoại: Cát Bà Bà là bà lão (`n/10`), Hà Tiểu Vân là bé gái (`n/9`), Tống Tri Vân là cô giữ sách (`n/4`).

## Phải làm

1. `cong-cu/hinh/ve_chan_dung.py` vẽ cả tấm bằng thuật toán, mỗi khung 52 x 54 điểm, 11 cột. Mỗi người là một dòng mô tả ở bảng `NGUOI`: tuổi, da, tóc, mắt, mày, miệng, râu, đồ đội, áo, đồ cài. Hai người giống hệt nhau thì script dừng.
2. Script ghi `public/assets/hinh/chan-dung.webp` (không mất chi tiết, 24 KB) và `src/data/chan-dung.ts` (ai ở khung nào). Không sửa tay hai file này.
3. `src/ui/chan-dung.ts` trả về khung mặt; hình phóng đúng hai lần, không làm nhòe. Tấm tải hỏng thì dùng hình đứng như cũ, game vẫn chơi được.

## Thêm người mới

Thêm một dòng vào bảng `NGUOI` (cùng mã với `nguoi.ts`), chạy `python cong-cu/hinh/ve_chan_dung.py --xem` để xem ở `cong-cu/hinh/ra/chan-dung.png`, ưng thì chạy lại không có `--xem`. Quên thì `luat/chan-dung` báo đỏ.

## Không làm

- Không vẽ chân dung cho người chơi: khung của người chơi vẫn là hình đang mặc đồ thật.
- Không lấy hình của game hay truyện tranh nào. Không đưa ảnh người thật vào.

## Nghiệm thu

- `luat/chan-dung`: ai có tên cũng có mặt, không thừa ai, mỗi người một khung, CSS cắt đúng cỡ tấm.
- `hinh/chan-dung`: khung thoại, ba cửa hàng và trang Nhiệm vụ ở bốn cỡ màn; hình phóng đúng hai lần, không đè, không tràn.
