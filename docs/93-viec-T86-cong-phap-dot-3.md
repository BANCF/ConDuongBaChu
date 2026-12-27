# T86 đợt 1: Hai mươi bốn công pháp và thần thông mới

Bổ sung 24 công pháp mới (2 Hoàng, 10 Địa, 7 Thiên, 5 Linh cấp), mỗi quyển gắn một thần thông riêng có điều kiện kích và thưởng lối đánh chủ động (đứng yên tụ khí, áp sát, căn hàng thẳng, dồn bầy, lướt né sát đòn, đánh vào quái mang ấn hoặc trạng thái, nối chiêu, giữ sinh lực thấp).

| Mục | Đường dẫn |
| --- | --- |
| Dữ liệu 24 công pháp & 24 thần thông | `src/data/cong-phap-tan.ts`, `src/data/than-thong-tan.ts` |
| Nối vào bảng chung | `src/data/cong-phap.ts`, `src/data/than-thong.ts`, `src/skills/than-thong-hinh.ts` |
| Hình & tác dụng thần thông | `src/skills/than-thong-tan-dia.ts`, `than-thong-tan-thien.ts`, `than-thong-tan-linh.ts` |
| Bài kiểm luật & hình | `cong-cu/test/luat/cong-phap-tan.test.ts`, `cong-cu/test/hinh/cong-phap-tan.spec.ts` |

## 1. Chỉ tiêu đạt được

| Cấp | Thêm mới | Bậc `g` | Phân bố hệ | Chỗ lấy |
| --- | --- | --- | --- | --- |
| Hoàng cấp | 2 | 2, 3 | thổ, lôi | 2 quyển rơi thường |
| Địa cấp | 10 | 8, 8, 8, 9, 9, 9, 10, 10, 11, 11 | đủ 8 hệ + 2 không hệ | 4 Tàng Kinh Các bốn đại lục, 6 chúa vùng Kim Đan và Nguyên Anh |
| Thiên cấp | 7 | 12, 12, 13, 13, 14, 14, 15 | mộc, thủy, thổ, hỏa, kim, băng, lôi | 4 Tàng Kinh Các, 3 trùm hóa hình |
| Linh cấp | 5 | 16, 16, 17, 18, 19 | kim, hỏa, lôi, băng, phong | 2 Tàng Kinh Các, 3 trùm mạnh nhất |

Phân bố lúc chạy trong 24 quyển: `danh` (3), `ket` (4), `bao` (3), `ha` (3), `biDanh` (3), `luot` (3), `chieu` (3), `nhip` (2). Mọi hồi chiêu đạt tối thiểu (Địa >= 6 giây, Thiên >= 8 giây, Linh >= 10 giây; đếm đòn >= 5 đòn). Hiệu ứng một lần dưới 1,5 giây.

## 2. Bảng hai mươi bốn công pháp mới

Cột "Sức (ước tính)" tính theo bài `can-bang/than-thong` (24 giây trên bốn cọc, tầng 1 chủ tu; ba quyển `ha` không tính được trên cọc bất tử nên ghi lực mỗi lần hạ quái).

| Công pháp | Bậc `g` | Hệ | Chỗ lấy | Thần thông | Lúc chạy | Sức (ước tính) | Cách chơi |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Thạch Cố Trấn Nguyên Công | 2 (Hoàng thượng) | Thổ | Rơi thường | Thạch Bàn Cố Nguyên | Bị đánh (6s) | ~9% + khiên 10% | Đứng yên đón đòn; dưới 60% máu khiên và lực chấn tăng 50% |
| Chấn Lôi Phá Trận Quyết | 3 (Hoàng cực) | Lôi | Rơi thường | Chấn Lôi Xuyên Hạch | Đòn kết (5s) | ~13% | Căn ít nhất 2 quái thẳng hàng trước mặt; con phía sau đau thêm 35% |
| Không Minh Tụ Tức Quyết | 8 (Địa hạ) | Chung | Tàng Kinh Các U Nguyên | Không Minh Khí Xung | Tự vận chuyển (7s) | ~18% + hồi 8% linh lực | Đứng yên tụ khí khi có quái trong tầm 110 để nạp linh lực và đẩy nhịp |
| Cổ Đằng Phược Mạch Kinh | 8 (Địa hạ) | Mộc | Thiên Ti Thù Mẫu | Mộc Ti Đan Võng | Tung chiêu (7s) | ~20% + chậm 3s | Dồn ít nhất 2 quái gần nhau để giăng lưới; từ 3 con tăng 40% |
| Sa Lôi Khai Mạch Giải | 8 (Địa hạ) | Lôi | Tàng Kinh Các Hoàng Sa | Lôi Châm Ngũ Trận | Bạo kích (6s) | ~20% | Giữ cự ly 25 tới 105; trúng quái có ấn hay trạng thái thì sét nhảy thêm 2 con |
| Hoàng Thổ Phục Ma Điển | 9 (Địa trung) | Thổ | Trấn Lộ Cốt Soái | Phục Địa Thạch Bích | Bị đánh (8s) | ~20% + khiên 12% | Để ít nhất 2 quái áp sát quanh thân rồi hứng đòn dựng đôi vách đá ép choáng |
| Xích Linh Phần Ảnh Quyết | 9 (Địa trung) | Hỏa | Xích Lân Xà Hậu | Xích Xà Nhiễu Trận | Đòn thường (6 đòn, 6s) | ~19% + thiêu đốt | Đứng yên giữ thế đánh đủ 6 đòn; quái đang cháy chịu thêm 45% |
| Thái Vi Chuyển Khí Kinh | 9 (Địa trung) | Chung | Lục Tý Thạch Tướng | Âm Dương Nghịch Xung | Lướt né (6,5s) | ~19% | Lướt sát quái để kéo nổ; vừa né xuyên đòn địch tăng 50% và hồi 6% máu |
| Ngân Ba Đảo Hải Kinh | 10 (Địa thượng) | Thủy | Tàng Kinh Các Hải Châu | Nghịch Lưu Thủy Kính | Bạo kích (6,5s) | ~21% + chậm | Bạo kích trong tầm 95; đánh vào quái bị chậm hay mang ấn thì dội thêm nhịp 2 |
| Thanh Phong Cắt Ảnh Kinh | 10 (Địa thượng) | Phong | Bách Vĩ Diên Vương | Phong Diên Đoạn Tuyến | Lướt né (7s) | ~21% | Lướt sát qua mặt quái căng 6 sợi chỉ gió; vừa né sát đòn nổ thêm nhịp 45% |
| Tứ Cực Hàn Uyên Điển | 11 (Địa cực) | Băng | Tàng Kinh Các Băng Thiên | Hàn Uyên Tỏa Phách | Hạ quái (6s) | 420% mỗi lần hạ | Hạ một con giữa bầy để bắn 4 mũi băng sang địch còn lại; quái chậm đau thêm 45% |
| Đoạn Kim Tứ Tượng Lục | 11 (Địa cực) | Kim | Thủ Điện Ngọc Tướng | Tứ Phương Kim Tỏa | Đòn kết (6,5s) | ~21% + phá giáp | Áp sát trong tầm 62 ra đòn kết; mục tiêu mang ấn thì nhịp cắt hai bạo kích |
| Xuân Lâm Tức Sinh Kinh | 12 (Thiên hạ) | Mộc | Tàng Kinh Các | Thanh Đằng Trảm Ảnh | Đòn thường (7 đòn, 8s) | ~24% + hút máu | Đứng yên áp sát đánh đủ 7 đòn; trúng từ 2 quái tăng 35% và hồi 4% máu |
| Uy Hải Đảo Triều Kinh | 12 (Thiên hạ) | Thủy | Trọng Thủy Hóa Hình | Trọng Thủy Áp Đỉnh | Tung chiêu (8,5s) | ~25% + chậm | Dồn ít nhất 2 quái lại một chỗ; đang nối chiêu thì lực ép tăng 40% |
| Cửu Nhạc Trầm Uyên Điển | 13 (Thiên trung) | Thổ | Mẫu Thổ Hóa Hình | Trầm Nhạc Hợp Kình | Đòn kết (8s) | ~24% + choáng | Áp sát trong tầm 65 ra đòn kết kẹp đôi chưởng đá; quái mang ấn/trạng thái đau thêm 45% |
| Tinh Hỏa Phần Khung Kinh | 13 (Thiên trung) | Hỏa | Tàng Kinh Các | Phượng Linh Đạp Diễm | Hạ quái (8s) | 540% mỗi lần hạ | Hạ quái khi còn địch quanh đó để phượng lao nối 3 con; quái cháy nổ thêm 40% |
| Bạch Kiếm Đoạn Trần Giải | 14 (Thiên thượng) | Kim | Canh Kim Hóa Hình | Bạch Hổ Trảm Cương | Bạo kích (8s) | ~24% + phá giáp | Áp sát trong tầm 78 khi bạo kích; đánh sau lưng hay vào quái có ấn tăng 45% |
| Hàn Quy Ngưng Phách Điển | 14 (Thiên thượng) | Băng | Tàng Kinh Các | Huyền Quy Trấn Hàn | Bị đánh (10s) | ~25% + khiên 18% | Đứng yên hoặc để 2 quái áp sát khi trúng đòn; dưới 60% máu tăng 45% khiên và lực |
| Tiêu Lôi Sóc Không Kinh | 15 (Thiên cực) | Lôi | Tàng Kinh Các | Tử Lôi Liệt Giới | Tung chiêu (9s) | ~26% | Căn ít nhất 2 quái thẳng hàng; có 2 khí ấn hay đang nối chiêu tăng 40% |
| Hạo Kim Pháp Tướng Kinh | 16 (Linh hạ) | Kim | Tàng Kinh Các | Hạo Kim Lưỡng Chưởng | Đòn kết (10s) | ~28% | Dồn ít nhất 2 quái trước mặt khi ra đòn kết; còn khiên hay dưới 65% máu chưởng hai tăng 45% |
| Chu Diễm Liệt Không Kinh | 16 (Linh hạ) | Hỏa | Tàng Kinh Các | Kỳ Lân Phần Dã | Đòn thường (8 đòn, 10s) | ~29% + thiêu đốt | Đứng yên tụ đủ 8 đòn thường; quái đang cháy hay mang ấn chịu thêm 45% |
| Vạn Lôi Quấn Uyên Điển | 17 (Linh trung) | Lôi | Cửu Khúc Lôi Man | Lôi Mãng Quấn Thiên | Hạ quái (10s) | 720% mỗi lần hạ | Hạ quái giữa bầy gọi lôi long quật vòng sét; quái choáng/mang ấn bị kéo vào tâm, đau thêm 45% |
| Tinh Sương Đoạn Tuyết Điển | 18 (Linh thượng) | Băng | Tinh Dực Nga Mẫu | Băng Hồn Tĩnh Vực | Tự vận chuyển (10,5s) | ~29% + đóng băng | Đứng yên tụ khí khi có 2 quái gần; quái bị chậm hay đóng băng chịu thêm 40% |
| Vô Hình Ngự Hư Kinh | 19 (Linh cực) | Phong | Phong Tủy Hóa Hình | Ma Ảnh Đoạn Hư | Lướt né (10s) | ~29% | Lướt sát quái hiện ma ảnh chém chữ X; vừa né xuyên đòn địch nhát hai bạo kích và tăng 50% |
