# T56 đợt 2b: Hai mươi công pháp Địa, Thiên, Linh cấp

Bổ sung thang bậc `ART_GRADES` từ 7 tới 19 (Huyền cấp cực phẩm tới Linh cấp cực phẩm), hai mươi quyển công pháp bán ở Tàng Kinh Các kèm hai mươi thần thông cảnh lớn dựng trên bộ khuôn `src/skills/dai-chieu.ts`, cùng bìa sách riêng cho cấp Địa, Thiên, Linh.

| Mục | Đường dẫn |
| --- | --- |
| Thang bậc & nối danh sách | `src/data/cong-phap.ts`, `src/data/than-thong.ts` |
| Dữ liệu 20 quyển & thần thông | `src/data/cong-phap-cao.ts`, `src/data/than-thong-cao.ts` |
| Hình & đòn thần thông | `src/skills/than-thong-dia.ts`, `than-thong-thien.ts`, `than-thong-linh.ts` |
| Khuôn cảnh lớn & vòng quanh người | `src/skills/dai-chieu.ts`, `src/skills/than-thong.ts`, `src/skills/than-thong-hinh.ts` |
| Bìa sách Địa, Thiên, Linh | `src/ui/sach-ve.ts` |
| Bài kiểm | `cong-cu/test/luat/cong-phap-cao.test.ts`, `cong-cu/test/hinh/cong-phap-cao.spec.ts` |

## 1. Lưu ý mã trùng đã đổi

Hai mã trong danh sách giao bị trùng với mã đã tồn tại trong `ARTS`, nên đã thêm hậu tố `_c` theo quy ước:

- `dia_mach` trùng với `MON_ARTS.dia_mach` (Đại Địa Mạch Động Công) -> đổi thành **`dia_mach_c`** (Địa Mạch Quy Nguyên Công).
- `hau_tho` trùng với `ARTS.hau_tho` (Hậu Thổ Trấn Nhạc Kinh) -> đổi thành **`hau_tho_c`** (Thái Sơ Hậu Thổ Kinh).

## 2. Thang bậc công pháp mở rộng (`ART_GRADES`)

| Bậc `g` | Tên phẩm cấp | Tầng tối đa (`max`) | Tu vi mỗi tầng (`need`) |
| --- | --- | --- | --- |
| 7 | Huyền cấp cực phẩm | 9 | 940 |
| 8 | Địa cấp hạ phẩm | 6 | 1300 |
| 9 | Địa cấp trung phẩm | 7 | 1650 |
| 10 | Địa cấp thượng phẩm | 8 | 2050 |
| 11 | Địa cấp cực phẩm | 9 | 2500 |
| 12 | Thiên cấp hạ phẩm | 7 | 3300 |
| 13 | Thiên cấp trung phẩm | 8 | 4100 |
| 14 | Thiên cấp thượng phẩm | 9 | 5000 |
| 15 | Thiên cấp cực phẩm | 9 | 6000 |
| 16 | Linh cấp hạ phẩm | 8 | 8000 |
| 17 | Linh cấp trung phẩm | 9 | 9800 |
| 18 | Linh cấp thượng phẩm | 9 | 12000 |
| 19 | Linh cấp cực phẩm | 9 | 15000 |

## 3. Bảng 20 công pháp và thần thông

Độ mạnh `v` và chỉ số `fx` ghi ở tầng 1, ô chủ tu. Mọi quyển đều `shop: 1`. Địa cấp cần Nguyên Anh và bán riêng theo từng đại lục (mỗi đại lục 2 quyển); Thiên cấp cần Luyện Hư; Linh cấp cần Hợp Thể.

| Mã | Công pháp | Bậc | Hệ | Vùng | Chỉ số `fx` (tầng 1) | Thần thông | Lúc chạy | Hồi / Nhịp | Độ mạnh `v` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `ngoc_lo` | Huyền Sương Ngọc Lộ Kinh | 8 (Địa hạ) | Băng | Băng Thiên | Thủ +7%, Linh lực +11%, Hệ +12% | Sương Hoa Mãn Địa | Tự vận chuyển | 5 giây | 155% (x3 đóa) |
| `bach_luyen` | Bách Luyện Canh Kim Điển | 10 (Địa thượng) | Kim | Băng Thiên | Thủ +6%, Xuyên giáp +6,5%, Hệ +12,5% | Kiếm Trận Hộ Pháp | Đòn kết | 5,5 giây | 390% |
| `dia_mach_c` | Địa Mạch Quy Nguyên Công | 8 (Địa hạ) | Thổ | U Nguyên | Thủ +9,5%, Thiền +14%, Hệ +10% | Thạch Long Hộ Mạch | Bị đánh trúng | 10,5 giây | 520% + khiên 16% |
| `u_lam` | U Lâm Vạn Đằng Kinh | 10 (Địa thượng) | Mộc | U Nguyên | Công +6%, Hút máu +1%, Hệ +11% | Cổ Mộc Thức Tỉnh | Hạ quái | 1,5 giây | 220% |
| `xich_sa` | Xích Sa Liệt Dương Quyết | 9 (Địa trung) | Hỏa | Hoàng Sa | Công +7%, Đòn thường +6%, Hệ +12,5% | Liệt Dương Tam Luân | Đòn thường | Mỗi 7 đòn | 140% + thiêu đốt |
| `dai_mac` | Đại Mạc Cô Phong Kinh | 11 (Địa cực) | Phong | Hoàng Sa | Tốc chạy +8,5%, Bạo kích +4,5%, Hệ +14% | Sa Bạo Liên Thành | Lướt né | 6 giây | 500% |
| `trieu_sinh` | Triều Sinh Vạn Lý Kinh | 9 (Địa trung) | Thủy | Hải Châu | Linh lực +14,5%, Thiền +14%, Hệ +10,5% | Long Ngư Vọng Nguyệt | Tung chiêu | 7,5 giây | 460% |
| `loi_truong` | Lôi Trướng Kinh Đào Quyết | 11 (Địa cực) | Lôi | Hải Châu | Bạo kích +5%, Giảm hồi +3,5%, Hệ +14,5% | Lôi Vân Trướng | Bạo kích | 4,5 giây | 250% (5 nhịp) |
| `huyet_lien` | Huyết Liên Hóa Sinh Kinh | 12 (Thiên hạ) | Chung | Mọi nơi | Sinh lực +12,5%, Hút máu +1,5%, Công +7,5% | Huyết Liên Mãn Khai | Hạ quái | 1,6 giây | 270% + hồi 5% máu |
| `bang_phach` | Vạn Cổ Băng Phách Điển | 12 (Thiên hạ) | Băng | Mọi nơi | Thủ +9,5%, Giảm hồi +4%, Chiêu +7,5%, Hệ +14% | Băng Quan Phong Ma | Tung chiêu | 8 giây | 820% + đóng băng |
| `dung_duong` | Thái Ất Dung Dương Kinh | 13 (Thiên trung) | Hỏa | Mọi nơi | Công +8,5%, Bạo kích +4,5%, Xuyên giáp +6,5%, Hệ +15,5% | Dung Dương Trụy Địa | Đòn kết | 6 giây | 420% + vũng lửa |
| `ngu_phong` | Vô Tướng Ngự Phong Điển | 13 (Thiên trung) | Phong | Mọi nơi | Tốc chạy +9,5%, Đòn thường +7,5%, Giảm hồi +4,5%, Hệ +15% | Thiên Phong Vũ Dực | Lướt né | 6,5 giây | 330% |
| `loi_the` | Vạn Kiếp Lôi Thể Kinh | 14 (Thiên thượng) | Lôi | Mọi nơi | Bạo kích +5,5%, Sinh lực +10,5%, Thủ +8%, Hệ +16,5% | Lôi Thân Phản Phệ | Bị đánh trúng | 11,5 giây | 580% + khiên 15% |
| `kiem_tam` | Vô Trần Kiếm Tâm Điển | 14 (Thiên thượng) | Kim | Mọi nơi | Công +8%, Xuyên giáp +7,5%, Đòn thường +8%, Hệ +16,5% | Kiếm Tâm Thông Minh | Đòn thường | Mỗi 6 đòn | 225% |
| `nhat_nguyet` | Nhật Nguyệt Đồng Huy Điển | 15 (Thiên cực) | Chung | Mọi nơi | Chiêu +9%, Linh lực +16%, Giảm hồi +5%, Tu vi +8,5% | Nhật Nguyệt Luân Chuyển | Tự vận chuyển | 5,5 giây | 410% (4 nhịp) |
| `kien_moc` | Kiến Mộc Thông Thiên Kinh | 16 (Linh hạ) | Mộc | Mọi nơi | Sinh lực +15%, Hút máu +1,5%, Thiền +19%, Hệ +16% | Kiến Mộc Che Trời | Bị đánh trúng | 12 giây | 680% + khiên 22% + hồi 10% máu |
| `van_thuy` | Quy Khư Vạn Thủy Kinh | 17 (Linh trung) | Thủy | Mọi nơi | Linh lực +19,5%, Chiêu +9,5%, Giảm hồi +5,5%, Hệ +17,5% | Vạn Thủy Quy Khư | Tung chiêu | 9,5 giây | 760% |
| `hau_tho_c` | Thái Sơ Hậu Thổ Kinh | 17 (Linh trung) | Thổ | Mọi nơi | Thủ +13%, Sinh lực +13,5%, Xuyên giáp +8%, Hệ +17,5% | Hậu Thổ Phong Thiên | Đòn kết | 6,5 giây | 580% + choáng |
| `tinh_ha` | Tinh Hà Vạn Tượng Kinh | 18 (Linh thượng) | Chung | Mọi nơi | Bạo kích +6,5%, Chiêu +10%, Tu vi +11%, Tốc chạy +9% | Quần Tinh Hộ Mệnh | Tự vận chuyển | 6 giây | 720% (7 sao) |
| `khai_thien` | Khai Thiên Diễn Đạo Kinh | 19 (Linh cực) | Chung | Mọi nơi | Công +10,5%, Xuyên giáp +9%, Đòn thường +9,5%, Giảm hồi +6% | Nhất Niệm Khai Thiên | Tung chiêu | 12 giây | 980% (mạnh nhất, cảnh ~2 giây) |

## 4. Thay đổi ở bài kiểm cũ

- `cong-cu/test/quy-chuan/trang-bi.test.ts`: mục kiểm tra bìa sách trong `ATLAS` đổi sang kiểm khung nền Huyền cấp `4 + (a.g % 4)` khi `a.g >= 8`, vì bìa Địa, Thiên, Linh cấp được vẽ nối tiếp trên nền Huyền cấp ngay tại `src/ui/sach-ve.ts` (`cutIcon` / `iconSize`) với màu gấm, viền và dấu sao riêng theo từng cấp thay vì tạo thêm ảnh vào `atlas.webp`.
- `cong-cu/test/hinh/than-thong.spec.ts`:
  - Đổi số lượng vũ kỹ mỗi vũ khí từ `8 / 4` thành `15 / 8` (tăng thêm 4 quyển Địa, Thiên, Linh mỗi vũ khí và 3 quyển dùng chung từ T56 đợt 2a).
  - Bấm thẻ cấp Huyền (`[data-do="cap"][data-arg="1"]`) trước khi chọn `cp:cuu_han` ở bài kiểm kệ Huyền cấp, vì Tàng Kinh Các đã chia thẻ theo từng cấp (mặc định mở thẻ Hoàng cấp khi nhân vật đang ở Luyện Khí).

Cân lại 26/12/2026: tám thần thông đổi sát thương (Vô Tướng Ngự Phong giảm, bảy cái còn lại tăng) vì đo bằng bài `can-bang/than-thong` thì lệch nhau quá xa trong cùng một cấp. Bảng trên đã là số mới.
