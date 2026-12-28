# T110: Hai mươi bốn công pháp bậc cao, thần thông hai thức

Bổ sung 24 công pháp bậc cao (Thiên cấp Thượng phẩm tới Linh cấp Cực phẩm, bậc `g` từ 14 tới 19), mỗi phẩm 4 quyển thuộc 4 hệ khác nhau, tổng đủ 3 quyển cho mỗi hệ trong tám hệ. Mỗi thần thông đều theo cơ chế **hai thức**: thức một nổ khi đủ điều kiện và để lại trên sân một vật sống 4 tới 4,5 giây (tối đa 2 vật cùng lúc); người chơi phải làm đúng việc với vật đó thì thức hai mới bung, không làm gì thì vật tan.

| Mục | Đường dẫn |
| --- | --- |
| Dữ liệu 24 công pháp & 24 thần thông | `src/data/cong-phap-tan-c.ts`, `src/data/than-thong-tan-c.ts` |
| Nối vào bảng chung | `src/data/cong-phap.ts`, `src/data/than-thong.ts`, `src/skills/than-thong-hinh.ts` |
| Phần chung đặt vật, dò việc, tự dọn | `src/skills/than-thong-hai-thuc.ts` |
| Hình & tác dụng ba mẻ (8 quyển/mẻ) | `src/skills/than-thong-tan-c-1.ts`, `than-thong-tan-c-2.ts`, `than-thong-tan-c-3.ts` |
| Bài kiểm luật, cân bằng và hình | `cong-cu/test/luat/cong-phap-tan-c.test.ts`, `can-bang/than-thong-hai-thuc.test.ts`, `hinh/cong-phap-tan-c.spec.ts` |

## Phân bố chỉ tiêu

- **Phẩm và bậc `g`:** mỗi phẩm `g` 14, 15, 16, 17, 18, 19 đúng 4 quyển (2 bán ở Tàng Kinh Các chia đều bốn đại lục, 2 rơi từ trùm; 4 hướng khác nhau: công, thủ, thân pháp, linh lực hoặc chiêu).
- **Hệ:** mỗi hệ kim, mộc, thủy, hỏa, thổ, băng, lôi, phong đúng 3 quyển; không hai quyển nào cùng hệ trong cùng một phẩm.
- **Lúc chạy:** `danh` (3), `ket` (3), `bao` (3), `ha` (3), `biDanh` (3), `luot` (3), `chieu` (3), `nhip` (3).
- **Việc phải làm với vật:** lướt xuyên qua (4), đánh trúng bằng đòn thường (4), đứng trong đủ lâu (4), dụ quái vào (3), đổi vũ khí cạnh vật (3), tung chiêu qua (3), rời khỏi đủ xa (3).

## Thiên cấp Thượng phẩm (bậc g = 14)

| Công pháp | Hệ | Chỗ lấy | Lúc chạy | Vật để lại | Việc phải làm | Thức hai | Sức đo được |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Kiếm Bia Đoạn Không Kinh | Kim | Tàng Kinh Các Băng Thiên | Đòn kết (9,5s) | Bia kiếm đá cắm nghiêng (4s) | Lướt xuyên qua bia | Rút cự kiếm chém chữ X thủy mặc phá giáp | 30,3% (riêng thức một 17,3%) |
| Thanh Liên Tụ Sinh Điển | Mộc | Đoạn Nhẫn Kiếm Chủ (Táng Giáp Nguyên) | Bị đánh (9,5s) | Đài sen ngọc xoay cánh (4,5s) | Đứng trong đài sen 1s | Sen nở rừng lá ngọc quét rộng, làm chậm và hồi 4% máu | 22,4% (riêng thức một 11,0%) |
| Cam Tỉnh Tụ Triều Kinh | Thủy | Tàng Kinh Các U Nguyên | Tung chiêu (9,5s) | Giếng nước bát giác xoáy sâu (4,5s) | Tung chiêu qua giếng | Phun cột triều đôi cánh sóng thần, chậm 3s và hồi 8% khí | 23,9% (riêng thức một 13,4%) |
| Xích Lô Luyện Diễm Quyết | Hỏa | Xích Lô Kiếm Khôi (Đoạn Kiếm Tàn Lô) | Bạo kích (9s) | Đỉnh lò đồng ba chân đỏ rực (4s) | Đánh trúng lò bằng đòn thường | Đỉnh vỡ phun năm tia lửa và dung nham thiêu đốt 4s | 31,0% (riêng thức một 11,5%) |

## Thiên cấp Cực phẩm (bậc g = 15)

| Công pháp | Hệ | Chỗ lấy | Lúc chạy | Vật để lại | Việc phải làm | Thức hai | Sức đo được |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Phương Ấn Trấn Hoang Điển | Thổ | Trầm Uyên Hạm Linh (Trầm Hạm Hải) | Đòn thường thứ 6 (9,5s) | Ấn đá vuông khắc triện (4,5s) | Dụ quái vào ấn đá | Thạch ấn phóng to đè sập choáng 0,5s và tạo khiên 10% | 26,9% (riêng thức một 15,8%) |
| Sương Chung Tĩnh Tâm Kinh | Băng | Tàng Kinh Các Hoàng Sa | Tự vận chuyển (10s) | Chuông băng trong suốt treo nổi (4,5s) | Đánh trúng chuông bằng đòn thường | Ba vòng sóng âm băng phá nổ tinh thể, làm chậm 3,5s | 23,7% (riêng thức một 14,2%) |
| Lôi Nhãn Khai Thiên Giải | Lôi | Trầm Khoang Cơ Tướng (Tinh Vụ Trầm Khoang) | Hạ quái (9s) | Mắt sét hình thoi dựng dọc (4,5s) | Rời xa mắt sét 95 bước | Cột sét có nhánh giáng xuống tâm mắt và lan ba nhánh | 28,4% (riêng thức một 12,2%) |
| Phù Ảnh Đoạt Phong Kinh | Phong | Tàng Kinh Các Hải Châu | Lướt né (9,5s) | Bóng gió dáng người cầm kiếm (4s) | Đổi vũ khí cạnh bóng | Song phong nhận trăng khuyết chém chéo và tăng tốc 2,5s | 30,7% (riêng thức một 14,3%) |

## Linh cấp Hạ phẩm (bậc g = 16)

| Công pháp | Hệ | Chỗ lấy | Lúc chạy | Vật để lại | Việc phải làm | Thức hai | Sức đo được |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Thiên Qua Sát Trận Điển | Kim | Tàng Kinh Các Băng Thiên | Đòn thường thứ 7 (11s) | Giá kích cắm chéo đôi thương vàng (4,5s) | Đổi vũ khí cạnh giá kích | Đôi kích xoay thành vòng chém thủy mặc phá giáp 4,5s | 29,7% (riêng thức một 12,8%) |
| Thủy Kính Huyền Ba Kinh | Thủy | Tuyết Vực Hồ Vương (Huyền Băng Hồ) | Bạo kích (11s) | Tấm gương nước tròn dựng đứng (4,5s) | Tung chiêu qua gương | Phản chiếu ba luồng thủy kích dài, chậm 3,5s và hồi 8% khí | 26,7% (riêng thức một 16,4%) |
| Cổ Tháp Trấn Nguyên Kinh | Thổ | Xích Diễm Cự Nhân (Xích Diễm Hiệp) | Bị đánh (11,5s) | Tháp đá ba tầng chạm phù (4,5s) | Đứng trong vòng tháp 1,1s | Sóng địa mạch hai nhịp cùng bóng núi ép choáng 0,55s | 26,5% (riêng thức một 16,5%) |
| Phong Kỳ Đoạn Vân Quyết | Phong | Tàng Kinh Các Hoàng Sa | Lướt né (11s) | Cờ lệnh lụa gió phấp phới (4s) | Lướt xuyên qua cờ gió | Giật cờ cuốn đôi vòi rồng hút quái và chém trăng khuyết | 26,7% (riêng thức một 12,5%) |

## Linh cấp Trung phẩm (bậc g = 17)

| Công pháp | Hệ | Chỗ lấy | Lúc chạy | Vật để lại | Việc phải làm | Thức hai | Sức đo được |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Cổ Thụ Linh Căn Kinh | Mộc | Cự Cốt Đạo Hồn (Cự Cốt Lĩnh) | Tự vận chuyển (11,5s) | Cây linh non tán sáng rễ lan (4,5s) | Dụ quái vào tán cây | Rễ bật trói choáng 0,5s, làm chậm 3,5s và hút 4% sinh lực | 31,9% (riêng thức một 15,4%) |
| Xích Đăng Phần Dã Điển | Hỏa | Tàng Kinh Các U Nguyên | Đòn kết (11s) | Lồng đèn lục giác lửa treo nổi (4s) | Rời xa đèn 100 bước | Đèn vỡ bung cánh hỏa phượng thiêu đốt rộng 4s | 27,4% (riêng thức một 13,9%) |
| Hàn Trụ Toái Tuyết Kinh | Băng | Hàn Tủy Cốt Mẫu (Cự Tủy Hàn Cung) | Hạ quái (11s) | Lăng trụ pha lê băng sáu cạnh (4,5s) | Đánh trúng cột bằng đòn thường | Sáu mảnh băng trăng khuyết văng tỏa làm chậm 4s | 32,1% (riêng thức một 10,9%) |
| Lôi Cổ Chấn Tiêu Kinh | Lôi | Tàng Kinh Các Hải Châu | Tung chiêu (11,5s) | Mặt trống sấm dựng trên giá (4,5s) | Đứng cạnh trống 1s | Ba hồi trống gọi ba cột sét có nhánh, hồi 8% khí và choáng | 25,9% (riêng thức một 13,8%) |

## Linh cấp Thượng phẩm (bậc g = 18)

| Công pháp | Hệ | Chỗ lấy | Lúc chạy | Vật để lại | Việc phải làm | Thức hai | Sức đo được |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Kiếm Luân Đoạn Giới Kinh | Kim | Tàng Kinh Các Băng Thiên | Bạo kích (11,5s) | Bánh xe kiếm luân xoay lơ lửng (4,5s) | Lướt xuyên qua kiếm luân | Cuốn bánh xe kiếm chém đường thủy mặc dài phá giáp 5s | 33,2% (riêng thức một 16,9%) |
| Viêm Môn Liệt Nhật Điển | Hỏa | Vong Nguyệt Quỷ Vương (Vong Nguyệt Cổ Tự) | Lướt né (11,5s) | Vòm cổng lửa hình cung đỏ rực (4s) | Tung chiêu xuyên qua cổng lửa | Hóa cột lửa và bóng Kỳ Lân lao nổ thiêu đốt 4,5s | 27,5% (riêng thức một 14,3%) |
| Thạch Cục Sơn Hà Điển | Thổ | Lôi Minh Chương Vương (Lôi Minh Hải Nhai) | Bị đánh (12s) | Bàn cờ đá bát quái kẻ ô sáng (4,5s) | Dụ quái lên bàn cờ | Trồi cột núi từ các giao điểm nghiền sập, choáng 0,6s | 27,6% (riêng thức một 16,6%) |
| Nguyệt Đài Ngưng Sương Kinh | Băng | Tàng Kinh Các Hải Châu | Tự vận chuyển (12s) | Đài trăng khuyết băng tỏa sương (4,5s) | Đổi vũ khí cạnh nguyệt đài | Trăng khép tròn vỡ băng nguyệt thực, chậm 4s và hồi 10% khí | 34,4% (riêng thức một 12,0%) |

## Linh cấp Cực phẩm (bậc g = 19)

| Công pháp | Hệ | Chỗ lấy | Lúc chạy | Vật để lại | Việc phải làm | Thức hai | Sức đo được |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Vạn Hoa Hồ Lô Kinh | Mộc | Tàng Kinh Các U Nguyên | Hạ quái (11,5s) | Bầu hồ lô ngọc xanh rỉ linh dịch (4,5s) | Đứng dưới hồ lô 1s | Hồi 5% máu và xả luồng vạn hoa gai rộng làm chậm 3,5s | 34,8% (riêng thức một 12,6%) |
| Thương Châu Tụ Uyên Kinh | Thủy | Kiếp Lôi Môn Tướng (Đoạn Thiên Môn) | Đòn thường thứ 8 (11,5s) | Viên hải châu lớn trên đài sóng (4,5s) | Đánh trúng châu bằng đòn thường | Mở xoáy hút quái rồi phun rồng nước và hồi 10% linh lực | 25,7% (riêng thức một 12,3%) |
| Thiên Lôi Cột Giới Điển | Lôi | Kiếp Ảnh Thiên Vệ (Đoạn Môn Kiếp Cảnh) | Tung chiêu (12s) | Trụ đồng thu lôi tích tia điện (4,5s) | Rời xa trụ lôi 105 bước | Giáng kiếp lôi rồng sét xuống trụ, nổ lưới sét nhánh rộng | 27,1% (riêng thức một 12,9%) |
| Cuồng Vân Phù Chu Kinh | Phong | Tàng Kinh Các Hoàng Sa | Đòn kết (12s) | Bóng thuyền mây xanh ngọc nổi (4s) | Lướt xuyên qua vân chu | Đạp thuyền mây lao xé trận bằng nét thủy mặc và cánh gió | 26,6% (riêng thức một 13,6%) |
