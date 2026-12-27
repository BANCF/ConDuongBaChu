# 111. Việc T105: Ý cảnh vũ kỹ

Khi một vũ kỹ có phẩm `g` đạt **Đại thành** (`skillRank = 2`), người chơi được chọn **một trong hai ý cảnh** khác hướng nhau (một thiên đánh, một thiên giữ mình / thân pháp / khống chế) miễn phí lần đầu. Đạt **Viên mãn** (`skillRank = 3`) thì ý cảnh mạnh thêm và có thêm một nét riêng. Đổi ý cảnh tốn linh thạch theo bậc: `200`, `800`, `3000`, `10000`, `30000`. Ý cảnh chỉ chạy trong thế giới (`game.mode == 'world'`).

## 1. Bảng 40 ý cảnh theo bậc

### Bậc 0: Hoàng cấp (8 ý cảnh, một nét dễ hiểu, đổi giá 200 linh thạch)

| Mã | Tên | Hướng | Cách đánh (Đại thành) | Nét thêm ở Viên mãn | Sức đo được (ĐT / VM) |
| --- | --- | --- | --- | --- | --- |
| `h_phan` | Hồi Nhận | Đánh | Xoay cổ tay chém ngược lại một cung trăng khuyết hai màu rộng trước mặt | Cung chém ngược rộng hơn và kéo thêm nét thủy mặc cắt sâu | +13,8% / +21,0% |
| `h_tach` | Phân Mang | Đánh | Từ đường khí chính tách ra ba tia sắc rẽ hình quạt xuyên qua hàng địch | Tia giữa bay xa hơn và nổ vỡ đốm sáng khi chạm mục tiêu đầu | +14,0% / +21,0% |
| `h_du` | Lưu Ảnh Thức | Đánh | Để lại một tàn ảnh mờ sau bước xuất chiêu, tự đâm chém lặp lại dọc đường đánh | Đường đánh của tàn ảnh dài hơn và bùng sáng ở mũi cuối tầm | +13,7% / +20,8% |
| `h_tu` | Liễm Tâm Phá | Đánh | Gom khí từ mép vùng mục tiêu co gấp về giữa rồi nổ gọn một nhịp | Vụ nổ giữa tâm tỏa thêm vòng sóng sắc quét rộng ra mép | +13,8% / +21,1% |
| `h_lui` | Triệt Bộ | Giữ | Trượt lùi nửa bước tạo khoảng cách và bỏ lại vòng khí làm chậm địch áp sát | Nhận thêm lớp hộ thể 5% sinh lực và tăng tốc chạy ngắn | +4,0% / +4,0% |
| `h_ho` | Bình Khí Thuẫn | Giữ | Tụ dư khí thành lớp thuẫn 6% sinh lực quanh thân và đẩy nhẹ địch đứng sát | Thuẫn dày lên 8% sinh lực và hồi nhẹ 2% sinh lực khi kết ấn | +4,2% / +4,2% |
| `h_giu` | Trệ Bộ Trận | Giữ | Vẽ vòng trận mỏng tại điểm đánh làm chậm địch trong vùng 2,2 giây | Địch thường đứng giữa vòng bị khựng choáng 0,35 giây (không choáng trùm) | +3,6% / +3,6% |
| `h_luot` | Phiêu Bộ | Giữ | Khí nâng gót giúp tăng tốc chạy 2 giây và rút 6% hồi chiêu vừa tung | Rút 9% hồi chiêu và hoàn lại 12% linh lực chiêu vừa dùng | +3,0% / +3,0% |

### Bậc 1: Huyền cấp (8 ý cảnh, có điều kiện, đổi giá 800 linh thạch)

| Mã | Tên | Hướng | Cách đánh (Đại thành) | Nét thêm ở Viên mãn | Sức đo được (ĐT / VM) |
| --- | --- | --- | --- | --- | --- |
| `x_song` | Song Ảnh Điệp | Đánh | Vung thêm vệt khí dọc đường đánh; nếu xiên >=2 địch hoặc vừa lướt né thì hiện nét thủy mặc cắt chéo | Nét cắt chéo kéo theo tia sáng xuyên cuối tầm và phá giáp nhẹ 2 giây | +14,9% / +22,4% |
| `x_truy` | Truy Ấn Lôi | Đánh | Phóng tia sét nhánh vào mục tiêu; địch mang ấn hay trạng thái bất lợi thì sét nhảy thêm sang 1 địch gần | Sét nhảy tối đa 2 địch kế bên và bùng nổ đốm sáng ở mục tiêu cuối | +13,4% / +21,2% |
| `x_tap` | Hội Phong Toàn | Đánh | Cuốn vòng khí trăng khuyết quanh điểm đánh; có >=2 địch trong tầm thì mở đôi cánh quạt khép lại | Đôi cánh quạt khép giữa tâm gây thêm vụ nổ tàn tro sắc gọn | +13,7% / +21,7% |
| `x_tram` | Khai Ấn Trảm | Đánh | Giáng lưỡi khí xuống tâm vùng; địch dưới 70% sinh lực hoặc có trạng thái ăn thêm vết cắt thủy mặc | Lưỡi khí để lại sóng chấn vòng thứ hai quét rộng ra mép vùng | +13,9% / +22,7% |
| `x_ne` | Hoán Ảnh Bộ | Giữ | Có địch áp sát trong tầm 55 thì lướt lệch né sang hông, không thì tăng tốc chạy; để tàn ảnh làm chậm địch | Tàn ảnh vỡ choáng ngắn địch thường 0,35s (không choáng trùm) và tặng thuẫn 5% | +5,3% / +5,4% |
| `x_hut` | Liễm Khí Hồi | Giữ | Thu linh khí dư quanh vùng đánh; chạm >=2 địch hoàn 14% linh lực chiêu và hồi 3% sinh lực | Hoàn tới 18% linh lực chiêu, hồi 4,5% sinh lực và làm chậm địch trong vùng | +5,3% / +5,3% |
| `x_khoa` | Ngưng Tỏa Khí | Giữ | Tung vòng khí làm chậm mục tiêu 2s; địch có ấn hay trạng thái bị ghìm choáng ngắn 0,35s | Vòng khóa lan sang 1 địch gần nhất và rút nhẹ 5% hồi chiêu vừa dùng | +2,7% / +2,7% |
| `x_giap` | Phản Kình Giáp | Giữ | Khoác thuẫn 5% sinh lực; khi dưới 70% máu hoặc >=2 địch sát thân nâng thuẫn lên 7,5% và đẩy lùi | Thêm hồi 3,5% sinh lực và giữ tốc chạy tăng 2 giây | +8,2% / +8,2% |

### Bậc 2: Địa cấp (8 ý cảnh, để lại vật trên đất, đổi giá 3000 linh thạch)

| Mã | Tên | Hướng | Cách đánh (Đại thành) | Nét thêm ở Viên mãn | Sức đo được (ĐT / VM) |
| --- | --- | --- | --- | --- | --- |
| `d_bia` | Khí Bia Trấn | Đánh | Cắm một bia khí xuống điểm đánh 1,8s, tỏa 2 nhịp chém vòng mảnh rồi vỡ nổ | Lúc bia vỡ bắn thêm 3 tia sáng xuyên hàng theo hình tam giác | +14,2% / +21,9% |
| `d_ranh` | Liệt Ngân Phún | Đánh | In lại rãnh khí nứt phát sáng dọc đường chiêu 1,6s rồi phun cột khí dọc rãnh | Hai đầu rãnh nổi thêm 2 đốm nổ phụ quét sạch địch bên mép | +13,5% / +22,9% |
| `d_hoa` | Khai Đài Ấn | Đánh | Nở ấn đài sen mỏng trên đất 1,8s xoay tích khí rồi bung 5 cánh chém tỏa ra | Cánh sen quét xa hơn và gom tàn tro bùng nổ thêm ở tâm đài | +13,7% / +20,6% |
| `d_chau` | Linh Châu Phục | Đánh | Để lại viên linh châu lơ lửng tại điểm rơi 1,5s, kéo nhẹ địch thường rồi nổ | Trước khi nổ, linh châu phóng 2 tia sét nhánh vào 2 địch gần nhất | +13,8% / +21,2% |
| `d_tuong` | Ngự Bích Trận | Giữ | Dựng vách khí mảnh trước mặt 2s đẩy chậm địch chạm tới và tặng thuẫn 6% sinh lực | Thuẫn lên 8% sinh lực và vách vỡ cuối giờ choáng ngắn địch thường 0,35s | +2,2% / +2,2% |
| `d_suong` | Trầm Trì Trệ | Giữ | Để lại vũng trận trệ khí trên đất 2,2s, liên tục làm chậm địch bước vào | Nhịp mở vũng giật choáng ngắn địch thường 0,4s (không choáng trùm) và hoàn 12% MP | +1,8% / +1,8% |
| `d_duong` | Thanh Tuyền Trận | Giữ | Mở vòng suối khí dưới chân 2,2s, hồi 4% sinh lực theo 2 nhịp và hoàn 12% MP chiêu | Tổng hồi 6% sinh lực, hoàn 18% MP chiêu và tặng thêm thuẫn 5% sinh lực | +1,7% / +1,7% |
| `d_neo` | Lưu Phù Định | Giữ | Đóng cọc phù tại chỗ xuất chiêu 2s đẩy chậm địch rượt theo và tăng tốc chạy 2s | Cuối giờ cọc phù kéo địch thường lùi về phía cọc và rút 8% hồi chiêu | +3,3% / +3,3% |

### Bậc 3: Thiên cấp (8 ý cảnh, hai nhịp rõ rệt, đổi giá 10000 linh thạch)

| Mã | Tên | Hướng | Cách đánh (Đại thành) | Nét thêm ở Viên mãn | Sức đo được (ĐT / VM) |
| --- | --- | --- | --- | --- | --- |
| `t_hoanh` | Song Nguyệt Trảm | Đánh | Nhịp 1 quét lưỡi trăng khuyết mở đường; 0,42s sau nhịp 2 chém thủy mặc ngược chiều khép gọng kìm | Điểm giao hai nhịp bật thêm tia sáng xuyên sâu phía trước | +13,4% / +20,9% |
| `t_loi` | Lôi Tiêu Nhị Kích | Đánh | Nhịp 1 đóng hai mũi dẫn khí hai bên mục tiêu; 0,46s sau nhịp 2 giáng sét nhánh nối hai điểm nổ | Nhịp 2 gọi thêm một cột sét mảnh đánh thẳng vào mục tiêu chính | +14,0% / +21,2% |
| `t_co` | Liễm Hư Bạo | Đánh | Nhịp 1 co vòng khí kéo nhẹ địch thường về giữa; 0,5s sau nhịp 2 nổ sóng kép từ tâm | Sóng nổ nhịp 2 nở thành hai lớp nối nhau quét xa hơn | +14,2% / +19,5% |
| `t_anh` | Liên Ảnh Kích | Đánh | Nhịp 1 hai tàn ảnh kẹp hai bên sườn chém ép vào; 0,42s sau nhịp 2 hợp nhất đâm xuyên tâm | Cú đâm xuyên nhịp 2 để lại làn tàn tro cắt thêm một vòng gọn | +14,5% / +21,3% |
| `t_don` | Nghịch Lưu Thuẫn | Giữ | Nhịp 1 dựng vòng thuẫn 6% sinh lực; 0,55s sau nhịp 2 bung sóng tròn đẩy lùi và làm chậm địch | Thuẫn lên 8% sinh lực và sóng nhịp 2 choáng ngắn địch thường 0,4s (không choáng trùm) | +3,4% / +3,5% |
| `t_phong` | Hồi Phong Bộ | Giữ | Nhịp 1 lướt lệch góc tránh đòn kèm tốc chạy 2s; 0,4s sau nhịp 2 thả gió cản chậm và rút 7% hồi chiêu | Rút 10% hồi chiêu, hoàn 14% linh lực chiêu và tặng thuẫn 5% sinh lực | +4,3% / +4,3% |
| `t_tinh` | Trừng Tâm Liên | Giữ | Nhịp 1 trải vòng phù làm chậm địch 2s; 0,54s sau nhịp 2 thu khí hồi 4% sinh lực và 14% linh lực | Hồi 6% sinh lực, hoàn 20% linh lực chiêu và tăng tốc chạy 1,8s | +2,3% / +2,3% |
| `t_ap` | Trọng Áp Nhị Điệp | Giữ | Nhịp 1 thả vòng sóng ép chậm địch 2s; 0,48s sau nhịp 2 giáng ấn khí choáng ngắn địch thường 0,4s | Choáng đạt 0,5s (không choáng trùm), phá giáp 2,5s và tặng thuẫn 5% sinh lực | +4,0% / +4,2% |

### Bậc 4: Linh cấp (8 ý cảnh, đổi một luật nhỏ của chiêu, đổi giá 30000 linh thạch)

| Mã | Tên | Hướng | Cách đánh (Đại thành) | Nét thêm ở Viên mãn | Sức đo được (ĐT / VM) |
| --- | --- | --- | --- | --- | --- |
| `l_doat` | Trảm Tàn Ấn | Đánh | Đổi luật kết chiêu: khóa địch yếu máu nhất; dưới 50% máu chém thủy mặc nặng, còn đầy máu phá giáp 3s | Vòng kết ấn nổ thêm làn tàn tro quét quanh mục tiêu bị khóa | +12,9% / +21,7% |
| `l_truyen` | Liên Mạch Dẫn | Đánh | Đổi luật lan truyền: nối tối đa 4 địch gần nhau bằng tia sét nhánh dẫn lực qua lại khắp bầy | Hai đầu dây nối cùng nổ cộng hưởng khi mạch sét khép kín | +15,9% / +21,4% |
| `l_quy` | Tụ Nhất Mang | Đánh | Đổi luật gom điểm: dồn toàn bộ dư khí thành 1 mũi sáng chắc chắn bạo kích đánh thẳng mục tiêu chính | Mặt đất dưới chân mục tiêu nứt sáng dội thêm một nhịp xuyên giáp | +14,9% / +21,4% |
| `l_dao` | Đảo Ảnh Phản | Đánh | Đổi luật hướng đánh: mở vết rách thủy mặc sau lưng mục tiêu chém ngược về phía người chơi xuyên hàng giữa | Nhát chém ngược kéo nhẹ địch thường về giữa đường cắt và nổ tàn tro | +14,5% / +21,5% |
| `l_hoan` | Hoàn Nguyên Phù | Giữ | Đổi luật tiêu hao: mỗi địch trong vùng hoàn 4% MP (trần 16%) và rút 2% hồi chiêu (trần 8%) | Trần hoàn MP lên 20%, rút hồi chiêu lên 10% và tặng thuẫn 5% sinh lực | +5,2% / +5,2% |
| `l_dich` | Hoán Vị Súc Ảnh | Giữ | Đổi luật đứng chỗ: dịch bước lệch trục né đòn, bỏ lại bóng tàn ảnh chỗ cũ nổ sóng đẩy chậm 2,2s | Tàn ảnh tan vỡ choáng ngắn địch thường 0,45s (không choáng trùm) và tặng thuẫn 6% | +3,2% / +3,2% |
| `l_hoa` | Hóa Kình Ngự Thân | Giữ | Đổi luật hộ thân: chuyển dư khí chiêu thành thuẫn 6,5% sinh lực (4s) và hồi 3,5% sinh lực | Thuẫn đạt trần 8% sinh lực, hồi 5,5% sinh lực và tăng tốc chạy 2,2s | +5,9% / +6,0% |
| `l_dinh` | Định Giới Trấn | Giữ | Đổi luật khống chế: rìa sáng co nhẹ giữ địch thường trong vùng, chậm 2,5s và choáng ngắn 0,4s | Choáng đạt trần 0,5s (không choáng trùm), phá giáp 3s và hoàn 12% MP chiêu | +4,5% / +4,5% |

## 2. Bảng chiêu và hai ý cảnh

### Hoàng cấp (22 chiêu, g = 0..3)

| Mã chiêu | Tên chiêu | Ý cảnh đánh | Ý cảnh giữ |
| --- | --- | --- | --- |
| `kiem_vu` | Kiếm Vũ Lưu Quang | `h_tu` (Liễm Tâm Phá) | `h_giu` (Trệ Bộ Trận) |
| `kiem_tran` | Lưỡng Nghi Kiếm Trận | `h_tu` (Liễm Tâm Phá) | `h_giu` (Trệ Bộ Trận) |
| `dao_nguyet` | Bán Nguyệt Phi Trảm | `h_tach` (Phân Mang) | `h_lui` (Triệt Bộ) |
| `dao_cuong` | Cuồng Đao Lục Trảm | `h_phan` (Hồi Nhận) | `h_ho` (Bình Khí Thuẫn) |
| `thuong_long` | Thương Xuất Du Long | `h_du` (Lưu Ảnh Thức) | `h_luot` (Phiêu Bộ) |
| `thuong_vu` | Lê Hoa Loạn Vũ | `h_du` (Lưu Ảnh Thức) | `h_luot` (Phiêu Bộ) |
| `quyen_an` | Khai Sơn Chưởng Ấn | `h_tu` (Liễm Tâm Phá) | `h_ho` (Bình Khí Thuẫn) |
| `quyen_anh` | Thiên Thủ Quyền Ảnh | `h_phan` (Hồi Nhận) | `h_ho` (Bình Khí Thuẫn) |
| `cung_van` | Xuyên Vân Tam Tiễn | `h_tach` (Phân Mang) | `h_lui` (Triệt Bộ) |
| `cung_phuong` | Linh Phượng Phi Tiễn | `h_tach` (Phân Mang) | `h_giu` (Trệ Bộ Trận) |
| `truong_cau` | Linh Cầu Bạo Liệt | `h_tach` (Phân Mang) | `h_giu` (Trệ Bộ Trận) |
| `truong_cung` | Cửu Cung Tỏa Linh | `h_tu` (Liễm Tâm Phá) | `h_giu` (Trệ Bộ Trận) |
| `chung_dan` | Linh Khí Tam Đạn | `h_tach` (Phân Mang) | `h_lui` (Triệt Bộ) |
| `chung_bo` | Súc Địa Thành Thốn | `h_du` (Lưu Ảnh Thức) | `h_luot` (Phiêu Bộ) |
| `chung_thuan` | Linh Thuẫn Hộ Thân | `h_phan` (Hồi Nhận) | `h_ho` (Bình Khí Thuẫn) |
| `chung_an` | Thiên Cương Chấn Ấn | `h_tu` (Liễm Tâm Phá) | `h_ho` (Bình Khí Thuẫn) |
| `kiem_nhanh` | Lược Ảnh Nhất Kiếm | `h_du` (Lưu Ảnh Thức) | `h_luot` (Phiêu Bộ) |
| `dao_ngang` | Hoành Không Đoạn Lãng | `h_phan` (Hồi Nhận) | `h_lui` (Triệt Bộ) |
| `thuong_diem` | Điểm Tinh Phá Giáp | `h_du` (Lưu Ảnh Thức) | `h_lui` (Triệt Bộ) |
| `quyen_thau` | Thấu Cốt Trực Quyền | `h_du` (Lưu Ảnh Thức) | `h_ho` (Bình Khí Thuẫn) |
| `cung_xuyen` | Phá Phong Nhất Tiễn | `h_tach` (Phân Mang) | `h_lui` (Triệt Bộ) |
| `truong_chan` | Đoạn Thủy Khai Ba | `h_tu` (Liễm Tâm Phá) | `h_giu` (Trệ Bộ Trận) |

### Huyền cấp (47 chiêu, g = 4..7)

| Mã chiêu | Tên chiêu | Ý cảnh đánh | Ý cảnh giữ |
| --- | --- | --- | --- |
| `kiem_ha` | Hoành Giang Kiếm Khí | `x_song` (Song Ảnh Điệp) | `x_ne` (Hoán Ảnh Bộ) |
| `kiem_lac` | Thiên Hà Kiếm Lạc | `x_tram` (Khai Ấn Trảm) | `x_hut` (Liễm Khí Hồi) |
| `dao_son` | Phần Sơn Đoạn Nhạc | `x_song` (Song Ảnh Điệp) | `x_giap` (Phản Kình Giáp) |
| `dao_luan` | Huyết Nguyệt Luân Vũ | `x_tap` (Hội Phong Toàn) | `x_giap` (Phản Kình Giáp) |
| `thuong_loi` | Kinh Lôi Cửu Thiểm | `x_song` (Song Ảnh Điệp) | `x_giap` (Phản Kình Giáp) |
| `thuong_tru` | Thiên Trụ Phá Vân Thương | `x_tram` (Khai Ấn Trảm) | `x_hut` (Liễm Khí Hồi) |
| `quyen_ho` | Hổ Khiếu Sơn Hà | `x_tap` (Hội Phong Toàn) | `x_giap` (Phản Kình Giáp) |
| `quyen_bang` | Toái Tinh Băng Quyền | `x_tram` (Khai Ấn Trảm) | `x_hut` (Liễm Khí Hồi) |
| `cung_nhat` | Phù Tang Nhật Tiễn | `x_truy` (Truy Ấn Lôi) | `x_khoa` (Ngưng Tỏa Khí) |
| `cung_tinh` | Mãn Thiên Tinh Vũ | `x_tram` (Khai Ấn Trảm) | `x_khoa` (Ngưng Tỏa Khí) |
| `truong_hai` | Thương Hải Cuồng Lan | `x_tap` (Hội Phong Toàn) | `x_hut` (Liễm Khí Hồi) |
| `truong_ky` | Tinh La Kỳ Bàn | `x_tram` (Khai Ấn Trảm) | `x_khoa` (Ngưng Tỏa Khí) |
| `cung_bh` | Lạc Hoa Phi Vũ | `x_truy` (Truy Ấn Lôi) | `x_khoa` (Ngưng Tỏa Khí) |
| `kiem_tv` | Vân Hải Tàng Kiếm | `x_tram` (Khai Ấn Trảm) | `x_hut` (Liễm Khí Hồi) |
| `kiem_lg` | Băng Lôi Song Kiếm | `x_truy` (Truy Ấn Lôi) | `x_ne` (Hoán Ảnh Bộ) |
| `thuong_dg` | Hỏa Vũ Liên Thương | `x_truy` (Truy Ấn Lôi) | `x_khoa` (Ngưng Tỏa Khí) |
| `thuong_bh` | Thiết Kỵ Xung Trận | `x_song` (Song Ảnh Điệp) | `x_ne` (Hoán Ảnh Bộ) |
| `truong_pa` | Phục Ma Kim Chung | `x_tap` (Hội Phong Toàn) | `x_giap` (Phản Kình Giáp) |
| `quyen_ht` | Mị Hồ Loạn Vũ | `x_song` (Song Ảnh Điệp) | `x_ne` (Hoán Ảnh Bộ) |
| `quyen_gt` | Giao Long Phá Hải | `x_tram` (Khai Ấn Trảm) | `x_giap` (Phản Kình Giáp) |
| `dao_ty` | Thú Vương Liệt Trảm | `x_tap` (Hội Phong Toàn) | `x_giap` (Phản Kình Giáp) |
| `truong_qt` | Huyền Quy Phản Hải | `x_tap` (Hội Phong Toàn) | `x_giap` (Phản Kình Giáp) |
| `truong_dt` | Minh Hỏa Đăng Trận | `x_tram` (Khai Ấn Trảm) | `x_hut` (Liễm Khí Hồi) |
| `quyen_dd` | Địa Long Phiên Thân | `x_tap` (Hội Phong Toàn) | `x_giap` (Phản Kình Giáp) |
| `truong_dc` | Đan Đỉnh Phần Hỏa | `x_tram` (Khai Ấn Trảm) | `x_hut` (Liễm Khí Hồi) |
| `kiem_hh` | Hạo Nhiên Nhất Kiếm | `x_song` (Song Ảnh Điệp) | `x_ne` (Hoán Ảnh Bộ) |
| `thuong_hc` | Hải Triều Long Quyển | `x_tap` (Hội Phong Toàn) | `x_hut` (Liễm Khí Hồi) |
| `dao_hh` | Hồng Triều Liên Trảm | `x_song` (Song Ảnh Điệp) | `x_giap` (Phản Kình Giáp) |
| `truong_bl` | Bút Tẩu Long Xà | `x_tram` (Khai Ấn Trảm) | `x_khoa` (Ngưng Tỏa Khí) |
| `cung_tc` | Thiên La Tinh Võng | `x_truy` (Truy Ấn Lôi) | `x_khoa` (Ngưng Tỏa Khí) |
| `kiem_bd` | Ám Dạ Thập Sát | `x_song` (Song Ảnh Điệp) | `x_ne` (Hoán Ảnh Bộ) |
| `dao_hm` | Ma Khẩu Thôn Thiên | `x_tram` (Khai Ấn Trảm) | `x_hut` (Liễm Khí Hồi) |
| `cung_ts` | Thất Sát Truy Hồn | `x_truy` (Truy Ấn Lôi) | `x_khoa` (Ngưng Tỏa Khí) |
| `thuong_hl` | Huyết Hà Đảo Quyển | `x_song` (Song Ảnh Điệp) | `x_hut` (Liễm Khí Hồi) |
| `kiem_phan` | Hồi Phong Chiết Ảnh | `x_song` (Song Ảnh Điệp) | `x_ne` (Hoán Ảnh Bộ) |
| `kiem_tuong` | Tứ Tượng Tỏa Kiếm | `x_tram` (Khai Ấn Trảm) | `x_khoa` (Ngưng Tỏa Khí) |
| `dao_truy` | Truy Phong Đảo Trảm | `x_tap` (Hội Phong Toàn) | `x_ne` (Hoán Ảnh Bộ) |
| `dao_sat` | Đoạn Cốt Liên Phách | `x_truy` (Truy Ấn Lôi) | `x_giap` (Phản Kình Giáp) |
| `thuong_hoi` | Hồi Mã Xuyên Tâm | `x_song` (Song Ảnh Điệp) | `x_ne` (Hoán Ảnh Bộ) |
| `thuong_cuon` | Toàn Long Quét Vĩ | `x_tap` (Hội Phong Toàn) | `x_hut` (Liễm Khí Hồi) |
| `quyen_ngat` | Đoạn Mạch Liên Chấn | `x_song` (Song Ảnh Điệp) | `x_ne` (Hoán Ảnh Bộ) |
| `quyen_phach` | Liệt Không Song Ấn | `x_tram` (Khai Ấn Trảm) | `x_giap` (Phản Kình Giáp) |
| `cung_lui` | Tật Ảnh Hồi Cung | `x_truy` (Truy Ấn Lôi) | `x_ne` (Hoán Ảnh Bộ) |
| `cung_giang` | Chấn Lôi Phá Thước | `x_truy` (Truy Ấn Lôi) | `x_khoa` (Ngưng Tỏa Khí) |
| `truong_goi` | Huyền Qua Dẫn Triều | `x_tap` (Hội Phong Toàn) | `x_hut` (Liễm Khí Hồi) |
| `truong_thap` | Trấn Hồn Tiểu Tháp | `x_tram` (Khai Ấn Trảm) | `x_khoa` (Ngưng Tỏa Khí) |
| `chung_than` | Lăng Ba Chuyển Thân | `x_song` (Song Ảnh Điệp) | `x_ne` (Hoán Ảnh Bộ) |

### Địa cấp (26 chiêu, g = 8..11)

| Mã chiêu | Tên chiêu | Ý cảnh đánh | Ý cảnh giữ |
| --- | --- | --- | --- |
| `kiem_hai` | Kiếm Hải Phiên Đào | `d_bia` (Khí Bia Trấn) | `d_tuong` (Ngự Bích Trận) |
| `kiem_sen` | Liên Đài Kiếm Vực | `d_hoa` (Khai Đài Ấn) | `d_duong` (Thanh Tuyền Trận) |
| `dao_nolong` | Cuồng Long Nộ Trảm | `d_ranh` (Liệt Ngân Phún) | `d_neo` (Lưu Phù Định) |
| `dao_mathan` | Ma Thần Đoạn Ngục | `d_ranh` (Liệt Ngân Phún) | `d_tuong` (Ngự Bích Trận) |
| `thuong_mua` | Bạo Vũ Lê Hoa Thương | `d_bia` (Khí Bia Trấn) | `d_tuong` (Ngự Bích Trận) |
| `thuong_giao` | Giao Long Hồi Thủ | `d_chau` (Linh Châu Phục) | `d_neo` (Lưu Phù Định) |
| `quyen_ap` | Tam Điệp Kim Chưởng | `d_bia` (Khí Bia Trấn) | `d_tuong` (Ngự Bích Trận) |
| `quyen_cach` | Bách Bộ Thần Quyền | `d_ranh` (Liệt Ngân Phún) | `d_neo` (Lưu Phù Định) |
| `cung_phung` | Phụng Vũ Thiêu Thiên | `d_chau` (Linh Châu Phục) | `d_suong` (Trầm Trì Trệ) |
| `cung_vong` | Cửu Thiên Lôi Võng | `d_hoa` (Khai Đài Ấn) | `d_suong` (Trầm Trì Trệ) |
| `truong_bang` | Thiên Lý Băng Phong | `d_hoa` (Khai Đài Ấn) | `d_suong` (Trầm Trì Trệ) |
| `truong_sao` | Lưu Tinh Truy Nguyệt | `d_chau` (Linh Châu Phục) | `d_duong` (Thanh Tuyền Trận) |
| `kiem_mac` | Thủy Mặc Đoạn Giang | `d_bia` (Khí Bia Trấn) | `d_tuong` (Ngự Bích Trận) |
| `kiem_tuyet` | Hàn Sương Kiếm Trủng | `d_bia` (Khí Bia Trấn) | `d_suong` (Trầm Trì Trệ) |
| `dao_ho` | Bạch Hổ Liệt Đao | `d_ranh` (Liệt Ngân Phún) | `d_neo` (Lưu Phù Định) |
| `dao_nghiep` | Nghiệp Hỏa Phá Ngục | `d_ranh` (Liệt Ngân Phún) | `d_tuong` (Ngự Bích Trận) |
| `thuong_phuong` | Hỏa Phượng Xuyên Vân | `d_chau` (Linh Châu Phục) | `d_neo` (Lưu Phù Định) |
| `thuong_set` | Phích Lịch Định Hải | `d_bia` (Khí Bia Trấn) | `d_suong` (Trầm Trì Trệ) |
| `quyen_quy` | Huyền Quy Trấn Nhạc | `d_hoa` (Khai Đài Ấn) | `d_duong` (Thanh Tuyền Trận) |
| `quyen_long` | Nộ Long Phá Đỉnh | `d_ranh` (Liệt Ngân Phún) | `d_neo` (Lưu Phù Định) |
| `cung_truc` | Thanh Trúc Tiễn Lâm | `d_chau` (Linh Châu Phục) | `d_suong` (Trầm Trì Trệ) |
| `cung_nguyet` | Hàn Nguyệt Đoạn Hồn | `d_chau` (Linh Châu Phục) | `d_suong` (Trầm Trì Trệ) |
| `truong_lien` | Thanh Liên Dưỡng Sát | `d_hoa` (Khai Đài Ấn) | `d_duong` (Thanh Tuyền Trận) |
| `truong_dinh` | Thạch Đỉnh Trấn Ma | `d_bia` (Khí Bia Trấn) | `d_duong` (Thanh Tuyền Trận) |
| `chung_kiem` | Ngũ Hành Linh Kiếm | `d_bia` (Khí Bia Trấn) | `d_duong` (Thanh Tuyền Trận) |
| `chung_long` | Bàn Long Thổ Châu | `d_hoa` (Khai Đài Ấn) | `d_neo` (Lưu Phù Định) |

### Thiên cấp (22 chiêu, g = 12..15)

| Mã chiêu | Tên chiêu | Ý cảnh đánh | Ý cảnh giữ |
| --- | --- | --- | --- |
| `kiem_luan` | Vạn Kiếm Quy Khư | `t_co` (Liễm Hư Bạo) | `t_tinh` (Trừng Tâm Liên) |
| `dao_khai` | Nhất Đao Khai Thiên | `t_hoanh` (Song Nguyệt Trảm) | `t_don` (Nghịch Lưu Thuẫn) |
| `thuong_nhat` | Quán Nhật Thần Thương | `t_loi` (Lôi Tiêu Nhị Kích) | `t_ap` (Trọng Áp Nhị Điệp) |
| `quyen_kim` | Kim Thân Vạn Ấn | `t_co` (Liễm Hư Bạo) | `t_don` (Nghịch Lưu Thuẫn) |
| `cung_trang` | Nguyệt Hoa Trầm Tinh | `t_loi` (Lôi Tiêu Nhị Kích) | `t_phong` (Hồi Phong Bộ) |
| `truong_khu` | Quy Khư Thôn Thiên | `t_co` (Liễm Hư Bạo) | `t_tinh` (Trừng Tâm Liên) |
| `chung_ngulong` | Ngũ Long Tỏa Thiên | `t_anh` (Liên Ảnh Kích) | `t_don` (Nghịch Lưu Thuẫn) |
| `chung_hai` | Tam Trùng Hải Khiếu | `t_hoanh` (Song Nguyệt Trảm) | `t_ap` (Trọng Áp Nhị Điệp) |
| `kiem_truc` | Thanh Trúc Kiếm Lâm | `t_co` (Liễm Hư Bạo) | `t_tinh` (Trừng Tâm Liên) |
| `kiem_thuy` | Mặc Hải Phần Kiếm | `t_hoanh` (Song Nguyệt Trảm) | `t_ap` (Trọng Áp Nhị Điệp) |
| `dao_loi` | Tử Lôi Bạo Đao | `t_loi` (Lôi Tiêu Nhị Kích) | `t_don` (Nghịch Lưu Thuẫn) |
| `dao_tu` | Tu La Đoạn Hồn | `t_hoanh` (Song Nguyệt Trảm) | `t_don` (Nghịch Lưu Thuẫn) |
| `thuong_bang` | Băng Nguyên Phá Quân | `t_loi` (Lôi Tiêu Nhị Kích) | `t_ap` (Trọng Áp Nhị Điệp) |
| `thuong_hoa` | Phần Thiên Phượng Thương | `t_anh` (Liên Ảnh Kích) | `t_phong` (Hồi Phong Bộ) |
| `quyen_thach` | Cự Linh Khai Sơn | `t_hoanh` (Song Nguyệt Trảm) | `t_ap` (Trọng Áp Nhị Điệp) |
| `quyen_bao` | Bão Phong Long Quyền | `t_anh` (Liên Ảnh Kích) | `t_phong` (Hồi Phong Bộ) |
| `cung_dau` | Bắc Đẩu Lạc Tinh | `t_loi` (Lôi Tiêu Nhị Kích) | `t_tinh` (Trừng Tâm Liên) |
| `cung_loan` | Thanh Loan Mạn Vũ | `t_loi` (Lôi Tiêu Nhị Kích) | `t_phong` (Hồi Phong Bộ) |
| `truong_am` | Âm Dương Nghịch Trận | `t_co` (Liễm Hư Bạo) | `t_tinh` (Trừng Tâm Liên) |
| `truong_moc` | Vạn Đằng Trấn Uyên | `t_co` (Liễm Hư Bạo) | `t_tinh` (Trừng Tâm Liên) |
| `chung_kimho` | Kim Hổ Phá Hoang | `t_anh` (Liên Ảnh Kích) | `t_don` (Nghịch Lưu Thuẫn) |
| `chung_quy` | Huyền Quy Đạp Lãng | `t_co` (Liễm Hư Bạo) | `t_don` (Nghịch Lưu Thuẫn) |

### Linh cấp (20 chiêu, g = 16..19)

| Mã chiêu | Tên chiêu | Ý cảnh đánh | Ý cảnh giữ |
| --- | --- | --- | --- |
| `kiem_sao` | Tinh Hà Nhất Kiếm | `l_quy` (Tụ Nhất Mang) | `l_hoan` (Hoàn Nguyên Phù) |
| `dao_huyethai` | Huyết Hải Vô Nhai | `l_doat` (Trảm Tàn Ấn) | `l_hoa` (Hóa Kình Ngự Thân) |
| `thuong_co` | Thái Cổ Long Hồn Thương | `l_dao` (Đảo Ảnh Phản) | `l_dich` (Hoán Vị Súc Ảnh) |
| `quyen_son` | Cửu Sơn Trấn Thế | `l_truyen` (Liên Mạch Dẫn) | `l_dinh` (Định Giới Trấn) |
| `cung_cuunhat` | Cửu Nhật Phần Không | `l_quy` (Tụ Nhất Mang) | `l_dich` (Hoán Vị Súc Ảnh) |
| `truong_tutuong` | Tứ Tượng Hồng Hoang | `l_truyen` (Liên Mạch Dẫn) | `l_hoan` (Hoàn Nguyên Phù) |
| `chung_kylan` | Kỳ Lân Đạp Thiên | `l_dao` (Đảo Ảnh Phản) | `l_dich` (Hoán Vị Súc Ảnh) |
| `kiem_vuc` | Vạn Kiếm Thần Vực | `l_truyen` (Liên Mạch Dẫn) | `l_hoan` (Hoàn Nguyên Phù) |
| `kiem_khai` | Thái Hư Đoạn Giới | `l_dao` (Đảo Ảnh Phản) | `l_dich` (Hoán Vị Súc Ảnh) |
| `dao_nguc` | U Minh Đao Ngục | `l_doat` (Trảm Tàn Ấn) | `l_hoa` (Hóa Kình Ngự Thân) |
| `dao_hoang` | Hồng Hoang Phá Nhật | `l_doat` (Trảm Tàn Ấn) | `l_hoa` (Hóa Kình Ngự Thân) |
| `thuong_trien` | Cửu Thiên Lôi Thương | `l_truyen` (Liên Mạch Dẫn) | `l_dinh` (Định Giới Trấn) |
| `thuong_khung` | Thương Khung Long Vực | `l_dao` (Đảo Ảnh Phản) | `l_dich` (Hoán Vị Súc Ảnh) |
| `quyen_de` | Bất Hủ Kim Vực | `l_doat` (Trảm Tàn Ấn) | `l_hoa` (Hóa Kình Ngự Thân) |
| `quyen_thien` | Băng Sơn Khai Địa | `l_truyen` (Liên Mạch Dẫn) | `l_dinh` (Định Giới Trấn) |
| `cung_suong` | Vạn Lý Sương Vực | `l_quy` (Tụ Nhất Mang) | `l_dinh` (Định Giới Trấn) |
| `cung_ngan` | Ngân Hà Xạ Nhật | `l_quy` (Tụ Nhất Mang) | `l_dich` (Hoán Vị Súc Ảnh) |
| `truong_lam` | Kiến Mộc Thần Vực | `l_truyen` (Liên Mạch Dẫn) | `l_hoan` (Hoàn Nguyên Phù) |
| `truong_diep` | Huyền Cơ Tinh Vực | `l_doat` (Trảm Tàn Ấn) | `l_hoan` (Hoàn Nguyên Phù) |
| `chung_thien` | Hỗn Nguyên Thần Vực | `l_truyen` (Liên Mạch Dẫn) | `l_dinh` (Định Giới Trấn) |

## 3. Vòng kiểm tra hình ảnh

- Chụp đủ 40 ý cảnh chia 5 bậc (`cong-cu/test/hinh/y-canh.spec.ts`), mở xem toàn bộ 40 ảnh.
- Sau vòng 1: hạ độ chói của `khienFx`, `tanAnhFx`, `tranhNoYc` để không lóa trắng nhân vật; chuyển vòng hút khí `tu` (`x_hut`, `t_tinh`, `l_hoan`) xuống chân nhân vật; tăng tương phản nét thủy mặc của `x_song` và `l_dao`; thêm 5 cánh quay cho `d_hoa` và quỹ đạo cầu sáng cho `d_chau`; chụp lại và kiểm chứng vòng 2 xanh.
