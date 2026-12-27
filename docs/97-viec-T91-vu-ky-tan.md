# 97. Việc T91: 60 vũ kỹ mới và 16 công pháp mới

Chia rõ năm bậc phẩm cấp (Hoàng, Huyền, Địa, Thiên, Linh), mỗi cấp khác hẳn nhau về nhịp ra chiêu, hình dáng và không gian trận địa. Toàn bộ tên Hán Việt tự đặt, không trùng truyện hay dữ liệu cũ. Mỗi chiêu một biểu tượng riêng, chụp từ chính hình chiêu trong game (`cong-cu/hinh/ghep_chieu.py`, `dong_dang.py --chieu`). Mốc cảnh giới để luyện từng phẩm ở [94](94-viec-T85-linh-luc-tu-vi.md). Sức đo ở các bảng dưới là số lúc Antigravity làm xong, trước khi áp hệ số chung của T85.

## 1. Sửa nốt T86 (Phần 0)

- `src/data/than-thong-tan.ts`: điều chỉnh hệ số `v` của `doan_kim_luc` (x 0,6 -> 2,28), `hao_kim_phap_kinh` (x 0,85 -> 6,12), `bach_kiem_than_giai` (x 0,8 -> 4,32), `thanh_phong_buoc` (x 0,9 -> 4,68); nâng `tieu_loi_soc_kinh` (đo được 13,0%) và `chu_diem_liet_kinh` (đo được 16,8%) vào khung 12 tới 28%.
- `src/skills/than-thong-tan-dia.ts` (`xich_linh_quyet`): ghi nhận danh sách quái đang cháy ngay lúc ra chiêu rồi mới bắn, chỉ những con đó mới được thưởng 45%.

## 2. Bảng 60 vũ kỹ mới

Mọi chiêu đo trung bình sát thương một lần tung lên bốn cọc gỗ (bài kiểm `cong-cu/test/can-bang/vu-ky-tan.test.ts`). Chiêu cùng bậc `g` lệch dưới 12%, cùng một vũ khí thì bậc cao hơn mạnh hơn bậc thấp 6 tới 12% mỗi bậc.

### Mẻ 1: Hoàng cấp (6 chiêu, g 3, một nhịp gọn dưới 0,6 giây)

| Mã | Tên | Phẩm (g) | Vũ khí | MP | Hồi (s) | Chỗ lấy | Hình chính & cách trúng | Cách dùng khéo | Sức đo được |
|---|---|---|---|---|---|---|---|---|---|
| `kiem_nhanh` | Lược Ảnh Nhất Kiếm | Hoàng cực (3) | Kiếm | 36 | 9 | Tàng Kinh Các | Nét kiếm trăng khuyết thủy mặc đen viền trắng chém đường thẳng 135 | Ra chiêu ngay sau lướt né mạnh thêm 40% | 262,3 |
| `dao_ngang` | Hoành Không Đoạn Lãng | Hoàng cực (3) | Đao | 38 | 9,2 | Tàng Kinh Các | Vệt đao trăng khuyết hai màu quét quạt 115 kèm tàn tro | Quái mang trạng thái hay ấn chịu thêm 40% | 284,9 |
| `thuong_diem` | Điểm Tinh Phá Giáp | Hoàng cực (3) | Thương | 36 | 9 | Tàng Kinh Các | Tia thương sắc mảnh xuyên thẳng 140 | Trúng ở nửa xa (tầm 70 tới 140) mạnh thêm 45% | 265,5 |
| `quyen_thau` | Thấu Cốt Trực Quyền | Hoàng cực (3) | Quyền | 36 | 8,8 | Tàng Kinh Các | Cú đấm chấn khí bùng sóng nhọn xuyên tầm gần 72 | Áp sát trong tầm 50 tăng 40% và phá giáp | 275,1 |
| `cung_xuyen` | Phá Phong Nhất Tiễn | Hoàng cực (3) | Cung | 37 | 9 | Tàng Kinh Các | Một mũi tên nén khí xé gió xuyên thẳng 195 | Đứng yên bắn từ xa hơn 75 mạnh thêm 45% | 267,1 |
| `truong_chan` | Đoạn Thủy Khai Ba | Hoàng cực (3) | Trượng | 38 | 9,4 | Tàng Kinh Các | Nện trượng bung vòng sóng sắc cắt rộng 68 quanh mục tiêu | Dồn từ 3 quái trở lên trong vùng mạnh thêm 40% | 279,6 |

### Mẻ 2: Huyền cấp (13 chiêu, g 6 và 7, hai nhịp dưới 1 giây có khống chế hoặc di chuyển)

| Mã | Tên | Phẩm (g) | Vũ khí | MP | Hồi (s) | Chỗ lấy | Hình chính & cách trúng | Cách dùng khéo | Sức đo được |
|---|---|---|---|---|---|---|---|---|---|
| `kiem_phan` | Hồi Phong Chiết Ảnh | Huyền thượng (6) | Kiếm | 60 | 10 | Băng Thiên | Lướt xuyên 110 chém trăng khuyết rồi bật tia ngang | Đánh từ sau lưng mục tiêu mạnh thêm 45% và bạo kích | 345,6 |
| `kiem_tuong` | Tứ Tượng Tỏa Kiếm | Huyền cực (7) | Kiếm | 68 | 10,8 | U Nguyên | Bốn phi kiếm đóng bốn góc giật tia sét vào giữa | Có từ 2 khí ấn kiếm tăng 40% và làm chậm | 374,2 |
| `dao_truy` | Truy Phong Đảo Trảm | Huyền thượng (6) | Đao | 60 | 9,5 | Hoàng Sa | Quạt đao kéo quái vào rồi lùi bổ nét thủy mặc | Ra chiêu sau lướt né tăng 40% và hút sinh lực | 384,2 |
| `dao_sat` | Đoạn Cốt Liên Phách | Huyền cực (7) | Đao | 70 | 9,8 | Hải Châu | Đôi nhát đao cắt chữ X 92, nhịp hai làm choáng | Quái mang trạng thái hay ấn chịu thêm 45% | 410,8 |
| `thuong_hoi` | Hồi Mã Xuyên Tâm | Huyền thượng (6) | Thương | 60 | 10 | Băng Thiên | Nhảy lùi 55 quét đẩy rồi phóng thương xuyên 155 | Đứng cách mục tiêu từ 65 tới 145 tăng 45% | 350,4 |
| `thuong_cuon` | Toàn Long Quét Vĩ | Huyền cực (7) | Thương | 70 | 11 | Hoàng Sa | Xoay thương lốc hút 80 rồi nện mũi sét có nhánh | Dồn từ 3 quái trở lên trong vòng mạnh thêm 40% | 380,1 |
| `quyen_ngat` | Đoạn Mạch Liên Chấn | Huyền thượng (6) | Quyền | 60 | 10 | U Nguyên | Lướt ngắn 65 đấm choáng rồi giật khuỷu hất tung | Áp sát trong tầm 52 hoặc nối chiêu tăng 45% | 348,7 |
| `quyen_phach` | Liệt Không Song Ấn | Huyền cực (7) | Quyền | 70 | 11 | Hải Châu | Đôi chưởng ảnh kẹp ngang 85 vỗ sập tâm trận | Quái đang choáng hoặc chậm chịu thêm 45% | 377,7 |
| `cung_lui` | Tật Ảnh Hồi Cung | Huyền thượng (6) | Cung | 62 | 10,2 | Hoàng Sa | Nhảy lùi 60 rải chông chậm rồi bắn đôi tên cắt chéo | Ra chiêu ngay sau lướt né tăng 40% | 345,0 |
| `cung_giang` | Chấn Lôi Phá Thước | Huyền cực (7) | Cung | 72 | 11,2 | Băng Thiên | Tên đóng neo sét có nhánh dài 185 rồi giật nổ hàng | Có ít nhất 2 quái thẳng hàng mạnh thêm 40% | 376,0 |
| `truong_goi` | Huyền Qua Dẫn Triều | Huyền thượng (6) | Trượng | 62 | 10,2 | Hải Châu | Mở vòng kéo tụ 82 rồi đẩy sóng tròn hất văng | Đang nối chiêu khác (liên hoàn) tăng 40% | 345,8 |
| `truong_thap` | Trấn Hồn Tiểu Tháp | Huyền cực (7) | Trượng | 72 | 11,2 | U Nguyên | Chụp bóng tháp nén choáng 66 rồi vỡ 6 mảnh quang | Quái mang trạng thái hay ấn chịu thêm 45% | 376,0 |
| `chung_than` | Lăng Ba Chuyển Thân | Huyền thượng (6) | Chung | 64 | 10,5 | Băng Thiên | Lướt vòng 100 để tàn ảnh chém gọng kìm hai phía | Đánh từ sau lưng hoặc vừa lướt né mạnh thêm 40% | 346,7 |

### Mẻ 3: Địa cấp (14 chiêu, đủ bốn phẩm cho mọi vũ khí, ba nhịp + vùng nhỏ 1,3 tới 1,8 giây + binh khí/thú khí)

| Mã | Tên | Phẩm (g) | Vũ khí | MP | Hồi (s) | Chỗ lấy | Hình chính & cách trúng | Cách dùng khéo | Sức đo được |
|---|---|---|---|---|---|---|---|---|---|
| `kiem_mac` | Thủy Mặc Đoạn Giang | Địa trung (9) | Kiếm | 106 | 11 | Băng Thiên | Ba cự kiếm thủy mặc chém giao nhau, để vùng mực sáng 1,6s | Đang nối chiêu khác (liên hoàn) tăng 40% | 455,0 |
| `kiem_tuyet` | Hàn Sương Kiếm Trủng | Địa cực (11) | Kiếm | 124 | 12 | Hải Châu | Sáu kiếm băng mọc thành bia rồi chém ngang, để vùng sương 1,8s | Quái đang chậm hoặc mang ấn chịu thêm 45% | 525,5 |
| `dao_ho` | Bạch Hổ Liệt Đao | Địa trung (9) | Đao | 106 | 10,5 | U Nguyên | Hư ảnh Bạch Hổ lao theo cự đao, để rãnh nứt 1,6s rồi nổ | Đánh từ sau lưng hay quái phá giáp mạnh thêm 45% | 476,3 |
| `dao_nghiep` | Nghiệp Hỏa Phá Ngục | Địa cực (11) | Đao | 126 | 12 | Hoàng Sa | Cự đao bổ mở vũng dung nham sôi 1,8s rồi bùng cột lửa | Dồn từ 3 quái trở lên trong vũng mạnh thêm 40% | 548,1 |
| `thuong_phuong` | Hỏa Phượng Xuyên Vân | Địa trung (9) | Thương | 106 | 11 | Hoàng Sa | Ném thương hóa phượng bay vòng rải tro 1,6s rồi đâm chéo | Quái đang cháy hoặc mang ấn chịu thêm 45% | 449,0 |
| `thuong_set` | Phích Lịch Định Hải | Địa cực (11) | Thương | 126 | 12 | Hải Châu | Cự thương cắm giữa trời kéo sét nhánh xuống vùng nước 1,8s | Có từ 2 khí ấn thương tăng 40% và choáng | 532,8 |
| `quyen_quy` | Huyền Quy Trấn Nhạc | Địa hạ (8) | Quyền | 98 | 10,2 | Băng Thiên | Bóng Huyền Quy ép tạo khiên, để vùng giáp đá chấn 1,35s | Còn khiên hoặc dưới 65% máu mạnh thêm 40% | 413,9 |
| `quyen_long` | Nộ Long Phá Đỉnh | Địa thượng (10) | Quyền | 116 | 11,5 | U Nguyên | Quyền kình hóa rồng húc 130, để hố khí nổ sau 1,7s | Áp sát trong tầm 55 lúc tung chiêu tăng 40% | 468,4 |
| `cung_truc` | Thanh Trúc Tiễn Lâm | Địa hạ (8) | Cung | 98 | 10,2 | U Nguyên | Mũi tên hóa khóm trúc sắc trồi lên thành vùng gai 1,6s | Đứng yên bắn từ xa hơn 75 mạnh thêm 45% | 408,4 |
| `cung_nguyet` | Hàn Nguyệt Đoạn Hồn | Địa thượng (10) | Cung | 116 | 11,5 | Băng Thiên | Ba tia trăng hội tụ mở vùng nguyệt ảnh 1,7s rồi sập | Quái mang trạng thái hay ấn chịu thêm 45% | 483,8 |
| `truong_lien` | Thanh Liên Dưỡng Sát | Địa hạ (8) | Trượng | 98 | 10,2 | Hải Châu | Đài sen mộc khí mở vùng 1,6s hút sinh lực rồi bung cánh | Dồn từ 3 quái trong đài sen tăng 40% và hồi máu | 416,0 |
| `truong_dinh` | Thạch Đỉnh Trấn Ma | Địa thượng (10) | Trượng | 116 | 11,5 | Hoàng Sa | Đỉnh đá úp xuống nứt đất giữ vùng 1,7s rồi phun khí nổ | Đứng yên tụ chiêu mạnh thêm 35% và choáng lâu | 487,8 |
| `chung_kiem` | Ngũ Hành Linh Kiếm | Địa trung (9) | Chung | 108 | 11 | Băng Thiên | Năm binh khí ngũ sắc cắm thành vùng 1,6s rồi cùng nổ | Đang nối chiêu khác (liên hoàn) tăng 40% | 445,4 |
| `chung_long` | Bàn Long Thổ Châu | Địa cực (11) | Chung | 128 | 12 | U Nguyên | Rồng khí lượn thả linh châu tạo vùng xoáy hút 1,8s rồi nổ | Ra chiêu ngay sau lướt né mạnh thêm 40% | 522,0 |

### Mẻ 4: Thiên cấp (14 chiêu, pháp tướng/thú khí lớn + vùng rộng biến đổi 2 tới 3 giây + nổ chốt)

| Mã | Tên | Phẩm (g) | Vũ khí | MP | Hồi (s) | Chỗ lấy | Hình chính & cách trúng | Cách dùng khéo | Sức đo được |
|---|---|---|---|---|---|---|---|---|---|
| `kiem_truc` | Thanh Trúc Kiếm Lâm | Thiên hạ (12) | Kiếm | 168 | 14 | Mọi Tàng Kinh Các | Pháp tướng gọi rừng trúc kiếm 2,4s đan chém rồi nổ | Đang nối chiêu khác (liên hoàn) tăng 40% | 570,3 |
| `kiem_thuy` | Mặc Hải Phần Kiếm | Thiên cực (15) | Kiếm | 208 | 16 | Mọi Tàng Kinh Các | Biển mực thủy mặc 2,7s cùng rồng nước, cự kiếm chẻ đôi | Có từ 3 khí ấn kiếm mạnh thêm 45% | 724,0 |
| `dao_loi` | Tử Lôi Bạo Đao | Thiên hạ (12) | Đao | 168 | 14 | Mọi Tàng Kinh Các | Rồng sét phủ lôi võng 2,4s sét nhánh rồi cự đao nổ | Quái mang trạng thái hay ấn chịu thêm 45% | 594,1 |
| `dao_tu` | Tu La Đoạn Hồn | Thiên cực (15) | Đao | 210 | 16 | Mọi Tàng Kinh Các | Ma Thần dựng cao, huyết vực 2,7s hút máu và ba đại trảm | Dưới 70% sinh lực hoặc còn khiên mạnh thêm 45% | 721,7 |
| `thuong_bang` | Băng Nguyên Phá Quân | Thiên thượng (14) | Thương | 194 | 15 | Mọi Tàng Kinh Các | Bạch Hổ gầm mở băng nguyên 2,6s trồi thương băng rồi nổ | Dồn từ 3 quái trên băng nguyên tăng 40% | 669,5 |
| `thuong_hoa` | Phần Thiên Phượng Thương | Thiên cực (15) | Thương | 210 | 16 | Mọi Tàng Kinh Các | Hỏa Phượng mở hỏa hải 2,7s rồi cự thương lửa giáng tâm | Quái đang cháy hoặc mang ấn chịu thêm 45% | 721,5 |
| `quyen_thach` | Cự Linh Khai Sơn | Thiên hạ (12) | Quyền | 168 | 14 | Mọi Tàng Kinh Các | Kim Thân mở vùng đá nứt 2,4s, sáu quyền rồi dậm nứt sân | Áp sát trong tầm 60 lúc ra chiêu tăng 40% | 574,4 |
| `quyen_bao` | Bão Phong Long Quyền | Thiên trung (13) | Quyền | 180 | 14,5 | Mọi Tàng Kinh Các | Giao long gió cuốn bão vực 2,5s kéo tâm rồi đấm lốc nổ | Ra chiêu sau lướt né mạnh thêm 45% | 617,8 |
| `cung_dau` | Bắc Đẩu Lạc Tinh | Thiên hạ (12) | Cung | 168 | 14 | Mọi Tàng Kinh Các | Bảy sao Bắc Đẩu trải lưới 2,4s mưa tên rồi cột quang nổ | Đứng yên bắn từ xa hơn 75 mạnh thêm 45% | 561,6 |
| `cung_loan` | Thanh Loan Mạn Vũ | Thiên thượng (14) | Cung | 194 | 15 | Mọi Tàng Kinh Các | Thanh Loan vẽ vòng lửa 2,6s bắn quạt lông rồi bổ chốt | Có ít nhất 2 quái thẳng hàng mạnh thêm 40% | 671,6 |
| `truong_am` | Âm Dương Nghịch Trận | Thiên trung (13) | Trượng | 182 | 14,5 | Mọi Tàng Kinh Các | Bát quái đen trắng 2,5s xoay hút đẩy rồi bùng sáng | Đang nối chiêu khác (liên hoàn) tăng 40% | 616,5 |
| `truong_moc` | Vạn Đằng Trấn Uyên | Thiên cực (15) | Trượng | 212 | 16 | Mọi Tàng Kinh Các | Pháp tướng Mộc Thần đan rừng dây 2,7s hút máu rồi siết nổ | Dồn từ 3 quái trở lên trong vùng tăng 45% | 731,9 |
| `chung_kimho` | Kim Hổ Phá Hoang | Thiên trung (13) | Chung | 180 | 14,5 | Mọi Tàng Kinh Các | Bạch Hổ mở kim vực 2,5s gầm bốn sóng rồi vồ xé chốt | Quái mang trạng thái hay ấn chịu thêm 45% | 626,2 |
| `chung_quy` | Huyền Quy Đạp Lãng | Thiên thượng (14) | Chung | 196 | 15,5 | Mọi Tàng Kinh Các | Huyền Quy mở thủy vực 2,6s tạo khiên, ba triều rồi dậm nổ | Còn khiên hoặc dưới 70% sinh lực mạnh thêm 45% | 663,0 |

### Mẻ 5: Linh cấp (13 chiêu, lĩnh vực 3 tới 4 giây, viền mọc vật, cột từ đỉnh trời, nhịp lặng trước cú chốt)

| Mã | Tên | Phẩm (g) | Vũ khí | MP | Hồi (s) | Chỗ lấy | Hình chính & cách trúng | Cách dùng khéo | Sức đo được |
|---|---|---|---|---|---|---|---|---|---|
| `kiem_vuc` | Vạn Kiếm Thần Vực | Linh hạ (16) | Kiếm | 248 | 18 | Mọi Tàng Kinh Các | Lĩnh vực kiếm trủng 3,3s, 10 bia kiếm viền, lặng rồi cự kiếm trời | Có từ 3 khí ấn kiếm mạnh thêm 45% | 800,9 |
| `kiem_khai` | Thái Hư Đoạn Giới | Linh cực (19) | Kiếm | 296 | 21 | Mọi Tàng Kinh Các | Lĩnh vực thủy mặc tinh không 3,3s (dấu đất 4s), cột đá viền, lặng rồi rạch trời | Đang nối chiêu khác (liên hoàn) mạnh thêm 45% | 1009,7 |
| `dao_nguc` | U Minh Đao Ngục | Linh trung (17) | Đao | 264 | 19 | Mọi Tàng Kinh Các | Lĩnh vực u ngục 3,3s (dấu đất 4s), 8 cự đao viền, cột sét đỏ, lặng rồi khép | Dưới 70% sinh lực hoặc còn khiên mạnh thêm 45% | 855,7 |
| `dao_hoang` | Hồng Hoang Phá Nhật | Linh cực (19) | Đao | 298 | 21 | Mọi Tàng Kinh Các | Lĩnh vực dung nham 3,3s (dấu đất 4s), trụ đá lửa viền, lặng rồi cột lửa trời | Quái mang trạng thái hay ấn chịu thêm 45% | 1027,2 |
| `thuong_trien` | Cửu Thiên Lôi Thương | Linh hạ (16) | Thương | 248 | 18 | Mọi Tàng Kinh Các | Lĩnh vực lôi trì 3,3s, 8 thương sét viền, lặng rồi thiên lôi giáng | Có ít nhất 2 quái thẳng hàng mạnh thêm 45% | 795,4 |
| `thuong_khung` | Thương Khung Long Vực | Linh cực (19) | Thương | 296 | 21 | Mọi Tàng Kinh Các | Lĩnh vực long uyên 3,3s (dấu đất 4s), trụ nước viền, đôi rồng, lặng rồi xuyên | Ra chiêu sau lướt né mạnh thêm 45% | 995,4 |
| `quyen_de` | Bất Hủ Kim Vực | Linh hạ (16) | Quyền | 248 | 18 | Mọi Tàng Kinh Các | Lĩnh vực kim đài 3,3s, 8 chuông vàng viền, lặng rồi cột quang | Áp sát trong tầm 60 lúc ra chiêu tăng 45% | 796,4 |
| `quyen_thien` | Băng Sơn Khai Địa | Linh cực (19) | Quyền | 298 | 21 | Mọi Tàng Kinh Các | Lĩnh vực sơn hải 3,3s (dấu đất 4s), 10 đỉnh núi viền, lặng rồi sụp chấn | Dồn từ 3 quái trở lên trong vực mạnh thêm 45% | 1012,9 |
| `cung_suong` | Vạn Lý Sương Vực | Linh hạ (16) | Cung | 250 | 18 | Mọi Tàng Kinh Các | Lĩnh vực băng nguyên 3,3s, 10 trụ băng viền, lặng rồi cột băng trời | Quái đang chậm hoặc đóng băng chịu thêm 45% | 783,1 |
| `cung_ngan` | Ngân Hà Xạ Nhật | Linh trung (17) | Cung | 266 | 19 | Mọi Tàng Kinh Các | Lĩnh vực tinh hà 3,3s (dấu đất 4s), trụ sao viền, lặng rồi thần tiễn bắn nhật | Đứng yên bắn từ xa hơn 75 mạnh thêm 45% | 848,6 |
| `truong_lam` | Kiến Mộc Thần Vực | Linh trung (17) | Trượng | 266 | 19 | Mọi Tàng Kinh Các | Lĩnh vực rừng thần 3,3s (dấu đất 4s), 10 cột mộc viền hồi máu, lặng rồi nổ | Dồn từ 3 quái trong lĩnh vực mạnh thêm 45% | 862,7 |
| `truong_diep` | Huyền Cơ Tinh Vực | Linh thượng (18) | Trượng | 280 | 20 | Mọi Tàng Kinh Các | Lĩnh vực tinh vân 3,25s (dấu đất 4s), 8 bia phù viền hút tâm, lặng rồi sụp | Đang nối chiêu khác (liên hoàn) mạnh thêm 45% | 920,2 |
| `chung_thien` | Hỗn Nguyên Thần Vực | Linh thượng (18) | Chung | 282 | 20 | Mọi Tàng Kinh Các | Lĩnh vực ngũ hành 3,3s (dấu đất 4s), 8 cột ngũ sắc viền, lặng rồi cột trời | Quái mang trạng thái hay ấn chịu thêm 45% | 930,3 |

## 3. Bảng 16 công pháp mới (Phần 2)

Đo phần trăm cộng thêm sát thương trong 24 giây ở đúng tu vi `TU_VI_CAN[g]` (khung Địa 12 tới 28%, Thiên 16 tới 32%, Linh 20 tới 36%, toàn bộ 16 quyển đạt khung).

| Mã | Tên công pháp | Phẩm (g) | Hệ | Chỗ lấy | Tên thần thông | Lúc chạy | Hồi (s) | Cách dùng khéo | Sức đo được |
|---|---|---|---|---|---|---|---|---|---|
| `canh_sat_kinh` | Canh Sát Phá Quân Kinh | Địa hạ (8) | Kim | Tàng Kinh Các Băng Thiên | Kim Qua Phá Giáp | Đòn kết | 6,5 | Áp sát tầm 65; quái mang ấn/trạng thái +45% | +22,8% |
| `thanh_truc_dien` | Thanh Trúc Dưỡng Mạch Điển | Địa trung (9) | Mộc | Hạ Mê Vụ Thụ Vương | Trúc Ảnh Tỏa Hồn | Tung chiêu | 7 | Dồn từ 2 quái; từ 3 con +40% | +14,3% |
| `luu_ly_hai_quyet` | Lưu Ly Tĩnh Hải Quyết | Địa thượng (10) | Thủy | Hạ Vong Xuyên Đà Công | Lưu Ly Triều Kính | Bạo kích | 6,5 | Tầm 30 tới 105; quái chậm/ấn dội thêm nhịp | +14,5% |
| `sa_diem_phan_kinh` | Sa Diễm Phần Thân Kinh | Địa cực (11) | Hỏa | Tàng Kinh Các Hoàng Sa | Xích Sa Bạo Luân | 6 đòn thường | 6,5 | Đứng yên đánh; quái đang cháy lúc ra +45% | +16,1% |
| `hau_tho_tru_dien` | Hậu Thổ Trụ Thiên Điển | Thiên hạ (12) | Thổ | Tàng Kinh Các | Thạch Trụ Khai Địa | Bị đánh | 9 | Đứng yên hay >=2 quái vây; dưới 60% máu +45% | +21,3% |
| `bang_tam_kinh` | Băng Tâm Đoạn Tuyết Kinh | Thiên hạ (12) | Băng | Hạ Băng Phong Thành Chủ | Băng Kính Toái Hồn | Tự vận | 8,5 | Đứng yên khi >=2 quái gần; chậm/đóng băng +40% | +18,2% |
| `tinh_loi_dien` | Kinh Lôi Chấn Hải Điển | Thiên trung (13) | Lôi | Tàng Kinh Các | Kinh Lôi Ngũ Chi | Bạo kích | 8,5 | Tầm 30 tới 110; có ấn/trạng thái nhảy thêm 2 con | +20,6% |
| `truy_van_phong_kinh` | Truy Vân Đoạn Ảnh Kinh | Thiên trung (13) | Phong | Hạ Lưu Ly Kính Vương | Thanh Phong Song Nguyệt | Lướt né | 8,5 | Lướt sát quái; vừa né xuyên đòn địch nổ thêm 50% | +20,7% |
| `thien_moc_sinh_dien` | Thiên Mộc Khai Hoa Điển | Thiên cực (15) | Mộc | Hạ Mộc Tâm Hóa Hình | Mộc Linh Tái Sinh | Hạ quái | 8,5 | Quanh xác còn địch; quái chậm/ấn +45% | +17,9% |
| `tram_nhac_tho_kinh` | Trầm Nhạc Khai Thiên Kinh | Thiên cực (15) | Thổ | Tàng Kinh Các | Cự Nhạc Áp Đỉnh | Đòn kết | 8,5 | Dồn >=2 quái; còn khiên hay dưới 65% máu +45% | +20,6% |
| `kim_o_huy_dien` | Kim Ô Diệu Thiên Điển | Linh hạ (16) | Hỏa | Hạ Địa Viêm Hóa Hình | Kim Ô Phần Không | Tung chiêu | 10,5 | Dồn >=2 quái; đang nối chiêu +45% | +22,6% |
| `bach_de_kim_kinh` | Bạch Đế Liệt Tinh Kinh | Linh trung (17) | Kim | Tàng Kinh Các | Bạch Đế Kiếm Ý | 8 đòn thường | 10 | Đứng yên đánh; từ sau lưng hay có ấn +45% | +27,8% |
| `han_tuy_nguyet_dien` | Hàn Tủy Vọng Nguyệt Điển | Linh trung (17) | Băng | Hạ Hàn Tủy Hóa Hình | Hàn Tủy Nguyệt Vực | Bị đánh | 10,5 | Đứng yên hay >=2 quái vây; dưới 60% máu +45% | +26,7% |
| `thuong_hai_thuy_kinh` | Thương Hải Quy Lưu Kinh | Linh thượng (18) | Thủy | Tàng Kinh Các | Cự Lãng Thôn Thiên | Tự vận | 10,5 | Đứng yên khi >=2 quái gần; chậm/ấn +40% | +29,2% |
| `thanh_tieu_loi_dien` | Thanh Tiêu Kiếp Lôi Điển | Linh cực (19) | Lôi | Hạ Lôi Tương Hóa Hình | Kiếp Lôi Diệt Thế | Hạ quái | 10 | Quanh xác còn địch; quái choáng/ấn +45% | +23,9% |
| `vo_nhai_phong_kinh` | Vô Nhai Ngự Phong Kinh | Linh cực (19) | Phong | Tàng Kinh Các | Cuồng Phong Trảm Giới | Lướt né | 10 | Lướt sát quái; vừa né xuyên đòn địch +50% bạo | +20,6% |

## 4. Hai vòng kiểm tra và chỉnh hình ảnh

- **Vòng 1:** phát hiện `netThuyMac` vẽ đa giác 7 đoạn thẳng bị gấp khúc thô; một số chiêu Hoàng cấp hơi mảnh trên nền tuyết sáng; `quyen_quy` vùng chốt bị nhạt; `screenFlash` ở các chiêu Linh cấp hơi chói làm mờ nhân vật. Đã viết lại `netThuyMac` bằng cung chém cong mượt hai lớp mực đen và viền trắng, giảm `screenFlash` Linh cấp xuống 0,14 tới 0,15, giữ lòng lĩnh vực trong thoáng, đậm nét cho 6 chiêu Hoàng cấp và tăng hình chốt `quyen_quy`.
- **Vòng 2:** kiểm tra lại ảnh sau dựng mới, phát hiện ảnh nổ chốt lớn ở `cung_ngan`, `chung_thien` và núi giữa của `hau_tho_tru_dien` còn tràn nhẹ che người chơi. Đã chuyển tranh chốt `cung_ngan` và `chung_thien` xuống lớp nền `lay: 0` gọn hơn, bỏ núi trung tâm ở `hau_tho_tru_dien` (giữ 4 trụ đá góc ngoài), hạ nhẹ độ chói `cotTuDinh` và chụp kiểm tra lại lần cuối.
