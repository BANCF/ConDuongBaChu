# 91. Việc T83: Tẩy luyện, khảm ngọc và thưởng đủ bộ

**Trạng thái: chờ duyệt (27/12/2026).** Antigravity viết luật và số, Claude kiểm, sửa bố cục và chạy cân bằng.

Ba việc mới cho trang bị, nối tiếp cường hóa +15 ([90](90-viec-T82-cuong-hoa-15.md)). Cả ba làm tại lò rèn và ở thẻ món đồ.

## 1. Tẩy luyện dòng phụ

- Gieo lại các dòng phụ của một món. Kết quả hiện ở cột "Mới tẩy", chưa ghi đè: người chơi chọn **Giữ dòng cũ**, **Lấy dòng mới** hoặc **Tẩy tiếp**. Chọn bên nào nguyên liệu cũng đã tiêu.
- Khóa được số dòng ít hơn tổng số dòng một dòng, nhiều nhất 2. Mỗi dòng khóa nhân đôi nguyên liệu.
- Giá gốc: 6 yêu cốt, 1 tinh thạch hệ bất kỳ và linh thạch theo phẩm cấp của món (`giaTay` trong `src/core/gia.ts`).
- Màu dòng theo độ tốt so với mức cao nhất: dưới 80% xám, từ 80% lam, từ 90% tím, từ 97% vàng kim (Cực trị).

## 2. Khảm ngọc

| Ngọc | Chỉ số | Bậc 8 cho |
| --- | --- | --- |
| Xích Tinh Ngọc | Công | +2% |
| Bích Tủy Ngọc | Sinh lực | +2,5% |
| Trầm Nham Ngọc | Thủ | +5% |
| Tử Tiêu Ngọc | Bạo kích | +1% |
| Thương Minh Ngọc | Sát thương chiêu | +2% |
| Tố Nguyệt Ngọc | Hồi linh lực | +5% |

- Bậc b cho b/8 của mức bậc 8. Trần bậc có hiệu lực theo cảnh giới: 2 + số thứ tự cảnh giới (Luyện Khí là 0), nhiều nhất 8.
- Số lỗ theo phẩm của món: Hạ phẩm 0, Trung phẩm 1, Thượng phẩm 2, Cực phẩm 3.
- Ghép 3 viên cùng bậc thành 1 viên bậc trên: lên bậc 2 tới 5 chắc chắn, lên bậc 6 là 70%, bậc 7 là 55%, bậc 8 là 40%. Hỏng thì mất 1 viên. Nút Ghép hết chỉ gộp tới bậc 5.
- Nguồn: tinh anh 10% rơi viên bậc 1; trùm và rương bí cảnh cho một viên, bậc theo cảnh giới của trùm.
- Đồ vỡ khi cường hóa thì ngọc trên đồ mất theo, đúng tinh thần "xịt mất đồ".

## 3. Thưởng đủ bộ

Mười lăm bộ, mỗi cấp ba bộ, ghép từ các món đã có. Đủ 3 món được cộng chỉ số, đủ 5 món được thêm một nội tại. Mức cộng giảm khi người mặc chưa đủ cảnh giới dùng cấp đó (`capFit`).

| Bộ | Cấp | Năm món | Đủ 3 món | Đủ 5 món |
| --- | --- | --- | --- | --- |
| Hàn Tơ Tuyết Ảnh | Hoàng | Huyền Vũ Quan, Hàn Tơ Trường Bào, Đạp Tuyết Ngoa, Hàn Ngọc Bội, Túi Càn Khôn | thủ +8% | Hàn Sương Vòng |
| Truy Phong Liệp Ảnh | Hoàng | Tuyết Ẩn Đấu Lạp, Truy Phong Ngoa, Hổ Văn Hộ Oản, Ngân Hồ Yêu Đái, U Minh Nhãn | bạo kích +2% | Liệp Ảnh Ấn |
| Huyền Giáp Trấn Yêu | Hoàng | Lang Bì Giáp Y, Huyền Thiết Hộ Oản, Thú Văn Yêu Đái, Tĩnh Tâm Ngọc Bội, Trấn Yêu Tháp | sinh lực +4% | Thạch Bích Hộ Thân |
| Thanh Vân Tiêu Dao | Huyền | Vân Sa Đấu Lạp, Vân Cẩm Đạo Bào, Lưu Vân Ngoa, Thanh Loan Ngọc Bội, Nhiếp Hồn Cầm | giảm hồi chiêu +2,6% | Vân Vũ Phi Đao |
| Giao Long Hộ Hải | Huyền | Mặc Lân Chiến Giáp, Long Văn Hộ Oản, Giao Bì Yêu Đái, Huyết Phách Ngọc Bội, Tử Kim Hồ Lô | thủ +10,4% | Giao Long Hộ Thể |
| Tử Tinh Kỳ Lân | Huyền | Tử Vũ Kim Quan, Kỳ Lân Ngoa, Tinh Văn Hộ Oản, Ngọc Hoàn Yêu Đái, Phá Vọng Nhãn | công +5,2% | Kỳ Lân Sét Lửa |
| Hậu Thổ Sơn Hà | Địa | Hậu Thổ Kim Quan, Liệt Địa Ngoa, Ngưu Ma Yêu Đái, Địa Mạch Linh Bội, Sơn Hà Giới Chỉ | sinh lực +6,4% | Sơn Hà Trọng Áp |
| Thương Uyên Huyền Quy | Địa | Huyền Quy Trọng Giáp, Thanh Loa Bộ Vân Ngoa, Hàn Giao Hộ Oản, Hắc Diệu Ngọc Bội, Trấn Hải Linh Châu | thủ +12,8% | Uyên Thủy Hoàn Lưu |
| Liệt Diễm Trấn Ma | Địa | Quỷ Diện Chiến Khôi, Thiên Tàm Bảo Y, Viêm Văn Hộ Oản, Bát Quái Yêu Đái, Song Diễm Luân | sát thương chiêu +6,4% | Diễm Luân Hộ Vi |
| Tinh Hà Cửu Thiên | Thiên | Tinh Vũ Kim Quan, Cửu Thiên Tinh Bào, Đạp Tinh Ngoa, Ngân Hà Yêu Đái, Ngân Hà Hồ Lô | sát thương chiêu +7,6% | Ngân Hà Hấp Tinh |
| Kim Ô Xích Nhật | Thiên | Phượng Linh Quan, Thiên Ưng Hộ Oản, Kim Ô Yêu Đái, Xích Nhật Thiên Bội, Bạch Hồ Diện | công +7,6% | Xích Nhật Trục Ảnh |
| Bạch Long Minh Nguyệt | Thiên | Bạch Long Chiến Giáp, Truy Nguyệt Ngoa, Lôi Thần Hộ Oản, Minh Nguyệt Thiên Bội, Thiên Lôi Cổ | bạo kích +3,8% | Long Lôi Chấn Nguyệt |
| Thái Cực Đạo Tâm | Linh | Thái Cực Linh Y, Thánh Quang Hộ Oản, Luân Chuyển Yêu Đái, Đạo Tâm Linh Bội, Thái Sơ Chung | công +8,8% | Thái Cực Dưỡng Thế |
| Vạn Linh Sinh Liên | Linh | Vạn Linh Quan, Sinh Liên Ngoa, Phệ Linh Hộ Oản, Tinh Vân Yêu Đái, Ngộ Đạo Linh Thụ | giảm hồi chiêu +4,4% | Liên Hoa Tụ Linh |
| Cửu U Hư Không | Linh | Hư Không Khôi, Cửu U Long Giáp, Vô Cự Ngoa, Sinh Tử Linh Bội, Nhiếp Phách Phiên | bạo kích +4,4% | Hư Không Bạo Phách |

## 4. Bản lưu

`SAVE_VERSION` 23: thêm kho ngọc (`ngoc`) và danh sách ngọc trên từng món (`ng`). Bản cũ mở lên có kho ngọc rỗng.

## 5. Kiểm

- Bài luật: `tay-luyen.test.ts`, `ngoc-kham.test.ts`. Bài hình: `lo-ren-them.spec.ts` (máy tính và điện thoại ngang).
- Thầy thử: mở lò rèn, vào Tẩy luyện, khóa một dòng rồi tẩy; vào Khảm ngọc, ghép 3 viên lên bậc trên rồi khảm vào kiếm; mặc đủ 3 món một bộ rồi xem dòng "Đủ bộ" ở trang Nhân vật.
