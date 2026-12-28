# 114. Việc T107: 48 Liên Chiêu Vũ Kỹ

Liên chiêu kết nối 2 hoặc 3 vũ kỹ theo đúng thứ tự và đúng cửa sổ nhịp (mở sau 0,35 giây, đóng sau 2,6 giây) kèm điều kiện nhịp giữa (trúng 1 đòn thường, vừa lướt né, đổi vũ khí, quái đang mang trạng thái, hoặc lùi ra xa) để kích hoạt cú chốt riêng biệt. Nghỉ 12 giây cho loại 2 chiêu, 20 giây cho bộ ba. Hai liên chiêu không chốt cùng một lúc. Chỉ hoạt động trong thế giới (`game.mode == 'world'`), không thêm khí ấn, không hoàn linh lực, không giảm hồi chiêu, choáng tối đa 0,6 giây (không choáng trùm), khiên tối đa 8% sinh lực.

Khung sát thương đo trên 4 cọc gỗ (không mang ý cảnh, `cong-cu/test/can-bang/lien-chieu.test.ts`): loại 2 chiêu thêm 12 tới 18% tổng sát thương 2 chiêu gốc; bộ ba thêm 18 tới 26% tổng 3 chiêu; đổi binh thêm 14 tới 20% tổng 2 chiêu. Toàn bộ 48 liên chiêu đều vào đúng khung.

## Mẻ 1: Hoàng và Huyền, 2 chiêu (12 liên chiêu)

| Mã | Tên | Chuỗi | Nhịp | Cú chốt | Sức đo được |
| --- | --- | --- | --- | --- | --- |
| `lc_kiem_h1` | Khai Hạp Lưu Quang | `kiem_k` -> `kiem_vu` | Trúng 1 đòn thường | 4 phi kiếm tụ vòng chém chữ thập trăng khuyết, làm chậm 1,8s | +15,4% |
| `lc_kiem_x1` | Chiết Ảnh Khai Giang | `kiem_phan` -> `kiem_ha` | Vừa lướt né | Đôi nhát thủy mặc cắt chữ thập kèm tia xuyên, phá giáp 2,5s | +15,3% |
| `lc_dao_h1` | Hấp Phong Đoạn Lãng | `dao_the` -> `dao_ngang` | Trúng 1 đòn thường | Gom nhẹ quái thường rồi đại đao bổ nứt đất, khiên 6% sinh lực | +13,9% |
| `lc_dao_x1` | Nguyệt Luân Liệt Cốt | `dao_luan` -> `dao_sat` | Quái mang trạng thái | Đôi lưỡi trăng khuyết kẹp nổ tâm, choáng 0,45s | +16,7% |
| `lc_thuong_h1` | Định Trận Phá Điểm | `thuong_k` -> `thuong_diem` | Trúng 1 đòn thường | 3 dây khí tụ về mũi thương phóng tia xuyên dài, phá giáp 2,5s | +15,1% |
| `lc_thuong_x1` | Toàn Long Hồi Thứ | `thuong_cuon` -> `thuong_hoi` | Lùi ra xa | Lốc khí xoắn dọc mũi thương phóng tia sét nhánh xuyên hàng | +15,1% |
| `lc_quyen_h1` | Chưởng Ấn Toái Cốt | `quyen_an` -> `quyen_thau` | Trúng 1 đòn thường | Đấm vỡ chưởng ấn dưới đất bung vòng chấn, choáng 0,4s | +16,8% |
| `lc_quyen_x1` | Hổ Khiếu Song Phách | `quyen_ho` -> `quyen_phach` | Quái mang trạng thái | Đôi chưởng thủy mặc kẹp ngang vang sóng hổ, khiên 6% sinh lực | +14,8% |
| `lc_cung_h1` | Xuyên Vân Phá Phong | `cung_van` -> `cung_xuyen` | Lùi ra xa | 3 vệt gió chụm thành một mũi tên sáng xuyên dài 195 | +15,3% |
| `lc_cung_x1` | Hồi Cung Dẫn Lôi | `cung_lui` -> `cung_giang` | Vừa lướt né | Tam giác sét nhánh nối 3 mũi tên ghim giật nổ, làm chậm 2s | +15,2% |
| `lc_truong_h1` | Linh Cầu Khai Ba | `truong_cau` -> `truong_chan` | Trúng 1 đòn thường | Quả linh cầu nứt vỡ bung hai lớp sóng vòng, làm chậm 2s | +15,2% |
| `lc_truong_x1` | Dẫn Triều Trấn Tháp | `truong_goi` -> `truong_thap` | Trúng 1 đòn thường | Kéo tụ quái thường rồi bảo tháp hạ nén sập, choáng 0,5s | +15,2% |

## Mẻ 2: Địa cấp, 2 chiêu (6 liên chiêu)

| Mã | Tên | Chuỗi | Nhịp | Cú chốt | Sức đo được |
| --- | --- | --- | --- | --- | --- |
| `lc_kiem_d1` | Mặc Giang Sương Trủng | `kiem_mac` -> `kiem_tuyet` | Trúng 1 đòn thường | Nét thủy mặc ngang kèm 4 kiếm băng mọc dọc chém khép, chậm 2,2s | +15,9% |
| `lc_dao_d1` | Bạch Hổ Phần Ngục | `dao_ho` -> `dao_nghiep` | Trúng 1 đòn thường | Ba vệt cháy nổ nối tiếp dọc đường chém đại đao, phá giáp 2,5s | +14,8% |
| `lc_thuong_d1` | Phượng Vũ Lôi Hải | `thuong_phuong` -> `thuong_set` | Quái mang trạng thái | Đôi cánh lửa dẫn cột sét nhánh bổ xuống mũi thương, choáng 0,45s | +15,5% |
| `lc_quyen_d1` | Huyền Quy Nộ Đỉnh | `quyen_quy` -> `quyen_long` | Trúng 1 đòn thường | Giáp lục giác vỡ mảnh chấn kèm quyền rồng xuyên tâm, khiên 7% | +14,8% |
| `lc_cung_d1` | Trúc Lâm Hàn Nguyệt | `cung_truc` -> `cung_nguyet` | Lùi ra xa | Lưỡi trăng khuyết cắt ngang kèm 6 tia trúc sáng bắn hội tụ, chậm 2s | +15,6% |
| `lc_truong_d1` | Thanh Liên Trấn Đỉnh | `truong_lien` -> `truong_dinh` | Trúng 1 đòn thường | Đài sen 5 cánh khép tâm kèm cổ đỉnh nện sập mặt đất, choáng 0,5s | +15,2% |

## Mẻ 3: Thiên cấp, 2 chiêu (6 liên chiêu)

| Mã | Tên | Chuỗi | Nhịp | Cú chốt | Sức đo được |
| --- | --- | --- | --- | --- | --- |
| `lc_kiem_t1` | Trúc Lâm Mặc Kiếm | `kiem_truc` -> `kiem_thuy` | Trúng 1 đòn thường | Cự kiếm thủy mặc chẻ đôi sân kèm tia mực dài 168 | +15,8% |
| `lc_dao_t1` | Tử Lôi Tu La | `dao_loi` -> `dao_tu` | Quái mang trạng thái | 4 tia sét kéo về đôi đại đao chém thủy mặc chữ X, phá giáp 3s | +15,2% |
| `lc_thuong_t1` | Băng Hỏa Phá Vân | `thuong_bang` -> `thuong_hoa` | Trúng 1 đòn thường | Vòng băng nứt vỡ gặp cự thương lửa giáng chéo nổ hai màu, chậm 2,5s | +15,8% |
| `lc_quyen_t1` | Khai Sơn Bão Long | `quyen_thach` -> `quyen_bao` | Vừa lướt né | Vòng xoáy cuốn 6 mảnh đá ép nổ giữa trận, khiên 7% | +15,2% |
| `lc_cung_t1` | Bắc Đẩu Thanh Loan | `cung_dau` -> `cung_loan` | Lùi ra xa | Chòm 5 sao nối dây sáng dẫn bóng Thanh Loan lao chéo bung tro | +15,7% |
| `lc_truong_t1` | Âm Dương Vạn Đằng | `truong_am` -> `truong_moc` | Trúng 1 đòn thường | Bát quái đảo chiều thu hẹp cùng 6 tia gai siết nổ tâm, choáng 0,55s | +14,9% |

## Mẻ 4: Linh cấp, 2 chiêu (6 liên chiêu)

| Mã | Tên | Chuỗi | Nhịp | Cú chốt | Sức đo được |
| --- | --- | --- | --- | --- | --- |
| `lc_kiem_l1` | Vạn Kiếm Thái Hư | `kiem_vuc` -> `kiem_khai` | Trúng 1 đòn thường | 6 bia kiếm quy tia vào đường rạch thủy mặc dài 185 | +15,2% |
| `lc_dao_l1` | U Minh Hồng Nhật | `dao_nguc` -> `dao_hoang` | Quái mang trạng thái | 4 cự đao khép ngục kéo cột lửa trời đánh sập, phá giáp 3s | +16,4% |
| `lc_thuong_l1` | Cửu Lôi Long Khung | `thuong_trien` -> `thuong_khung` | Vừa lướt né | Đôi tia sét nhánh quấn cự thương xuyên dài 180 rồi nổ cột lôi | +15,3% |
| `lc_quyen_l1` | Kim Đài Băng Sơn | `quyen_de` -> `quyen_thien` | Trúng 1 đòn thường | Chuông kim ngân sóng kèm đỉnh núi ép sập nứt đất, khiên 8% | +15,0% |
| `lc_cung_l1` | Sương Vực Ngân Hà | `cung_suong` -> `cung_ngan` | Lùi ra xa | Trụ băng khúc xạ thần tiễn tách 3 luồng sao quét quạt, chậm 2,5s | +15,3% |
| `lc_truong_l1` | Kiến Mộc Huyền Cơ | `truong_lam` -> `truong_diep` | Trúng 1 đòn thường | Vòng tinh vân xoay thu 6 tia rễ rồi nổ sập tâm, choáng 0,55s | +15,0% |

## Mẻ 5: Bộ ba, 3 chiêu từ Địa cấp trở lên (6 liên chiêu, nghỉ 20 giây)

| Mã | Tên | Chuỗi | Nhịp | Cú chốt | Sức đo được |
| --- | --- | --- | --- | --- | --- |
| `lc_kiem_b3` | Tam Tầng Kiếm Hải | `kiem_lac` -> `kiem_hai` -> `kiem_sen` | Trúng 1 đòn thường | Đài sen mọc 8 phi kiếm xoay hội tụ thành cột kiếm nổ bung | +22,5% |
| `lc_dao_b3` | Cuồng Long Đoạn Thiên | `dao_nolong` -> `dao_mathan` -> `dao_khai` | Trúng 1 đòn thường | Bóng rồng dẫn đường đao thủy mặc siêu dài xẻ đôi đất, phá giáp 3s | +21,9% |
| `lc_thuong_b3` | Giao Long Quán Nhật | `thuong_mua` -> `thuong_giao` -> `thuong_nhat` | Trúng 1 đòn thường | Cự thương xuyên qua 3 vòng sáng nổ dây chuyền, choáng 0,55s | +22,3% |
| `lc_quyen_b3` | Kim Thân Cửu Sơn | `quyen_thach` -> `quyen_kim` -> `quyen_son` | Trúng 1 đòn thường | 4 đỉnh núi khép sập từ 4 góc kèm chưởng ấn giáng tâm, khiên 8% | +22,1% |
| `lc_cung_b3` | Tinh Nguyệt Cửu Dương | `cung_dau` -> `cung_trang` -> `cung_cuunhat` | Trúng 1 đòn thường | Nhật nguyệt khép vòng phóng cột thần tiễn nổ sóng kép | +22,7% |
| `lc_truong_b3` | Băng Tinh Quy Trận | `truong_ky` -> `truong_bang` -> `truong_sao` | Trúng 1 đòn thường | Bàn cờ băng gọi 5 tia sao băng lao hội tụ nổ vỡ, choáng 0,55s | +22,2% |

## Mẻ 6: Đổi binh, 2 chiêu khác vũ khí (12 liên chiêu, 12 cặp vũ khí khác nhau)

| Mã | Tên | Chuỗi | Nhịp | Cú chốt | Sức đo được |
| --- | --- | --- | --- | --- | --- |
| `lc_doi_kd` | Kiếm Dẫn Đao Phân | `kiem_nhanh` -> `dao_nguyet` | Đổi vũ khí | Bóng kiếm và bóng đao cắt chéo chữ thập trăng khuyết hai màu | +16,9% |
| `lc_doi_dt` | Đao Khai Thương Phá | `dao_cuong` -> `thuong_long` | Đổi vũ khí | Bóng đao bổ rạch rãnh sáng rồi bóng trường thương đâm xuyên, phá giáp 2,5s | +18,3% |
| `lc_doi_tq` | Kinh Lôi Phá Quyền | `thuong_loi` -> `quyen_ngat` | Đổi vũ khí | Bóng thương cắm dẫn sét nhánh kèm quyền đấm nổ vòng lôi, choáng 0,45s | +17,7% |
| `lc_doi_qc` | Băng Quyền Nhật Tiễn | `quyen_bang` -> `cung_nhat` | Đổi vũ khí | 3 dấu quyền sáng thành hàng bị mũi tên bóng cung bắn xuyên nổ liên hoàn | +17,3% |
| `lc_doi_ctr` | Tinh Vũ Hải Trận | `cung_tinh` -> `truong_hai` | Đổi vũ khí | Bóng cung rải 5 mũi sao cùng Pháp Trượng cuốn sóng nổ giữa bầy, chậm 2s | +17,1% |
| `lc_doi_trk` | Cửu Cung Kiếm Trận | `truong_cung` -> `kiem_tuong` | Đổi vũ khí | Pháp Trượng dựng trận 4 góc cùng 4 phi kiếm giật sét chéo, choáng 0,45s | +17,4% |
| `lc_doi_kt` | Kiếm Hải Thương Lâm | `kiem_hai` -> `thuong_mua` | Đổi vũ khí | Bóng kiếm và bóng thương xoay đôi phóng 6 tia cắm vòng nổ | +16,9% |
| `lc_doi_tc` | Long Thủ Phụng Tiễn | `thuong_giao` -> `cung_phung` | Đổi vũ khí | Mũi tên ghim kéo dây khí nối bóng cung và trường thương giật nổ hai đầu | +17,0% |
| `lc_doi_ck` | Lôi Võng Liên Kiếm | `cung_vong` -> `kiem_sen` | Đổi vũ khí | Bóng cung giăng lưới sét lục giác cùng bóng kiếm xoay cắt kín vòng, choáng 0,45s | +16,9% |
| `lc_doi_dq` | Lôi Đao Cách Quyền | `dao_loi` -> `quyen_cach` | Đổi vũ khí | Bóng đao dựng rãnh sét bị nắm đấm quyền thúc sóng nổ tung, khiên 7% | +16,7% |
| `lc_doi_qtr` | Bất Hủ Tứ Tượng | `quyen_de` -> `truong_tutuong` | Đổi vũ khí | Bát quái Pháp Trượng cùng 4 chưởng ấn ép từ 4 phương nổ hội tụ, khiên 7% | +17,2% |
| `lc_doi_trd` | Quy Khư Huyết Đao | `truong_khu` -> `dao_huyethai` | Đổi vũ khí | Hố xoáy Pháp Trượng hút quái vào đường đại đao thủy mặc chém ngang | +17,3% |

## Vòng kiểm tra và sửa hình ảnh

- Chụp đủ 48 cú chốt chia 6 dòng chỉ tiêu (`cong-cu/test/hinh/lien-chieu.spec.ts`), mở xem toàn bộ 48 ảnh ở vòng 1.
- Vòng sửa 1: bỏ thanh đen thẳng ở `lc_dao_d1` thay bằng 3 vệt cháy nứt tự nhiên; bổ sung hàm vẽ bóng Pháp Trượng riêng (`veTruongLc`) cho 4 liên chiêu Đổi binh có Trượng để không rơi về hình kiếm; dùng đúng hình pháp khí sẵn có (`thap`, `dinh`, `an`, `chuong`) cho `lc_truong_x1`, `lc_truong_d1`, `lc_quyen_h1`, `lc_quyen_l1`; hạ độ chói đèn và nổ chồng ở `tranhNoLc`, `chuThapLc`, `lc_kiem_l1`, `lc_kiem_b3`, `lc_cung_b3` và mở lớn cặp song binh khí để giữ rõ nhân vật và hai món vũ khí; dựng lại và chụp kiểm chứng vòng 2 xanh 6/6.

## Giao diện (Claude)

- **Trên thanh chiêu**: ra chiêu mở đầu xong, ô chiêu nối tiếp có vành vàng. Vành mờ là còn thiếu nhịp giữa, vành sáng là bấm được, vành cạn dần theo cửa sổ 2,6 giây. Với liên chiêu đổi binh thì vành nằm ở ô đổi vũ khí trước.
- **Trang Vũ kỹ**: nút "Liên chiêu" mở bảng 48 liên chiêu theo vũ khí, ghi chuỗi chiêu, nhịp giữa, cú chốt; cái nào đã học đủ chiêu thì sáng lên. Rê vào một chiêu cũng thấy các liên chiêu có chiêu đó.

## Luật "Trúng 1 đòn thường"

Phi kiếm của kiếm ấn tự bay ra nên không tính. Trước khi vá, cả bốn liên chiêu kiếm loại này tự đủ nhịp sau 0,3 giây mà người chơi không phải làm gì. Đòn phụ kiểu đó mang cờ `phu` trong `HitOptions`.
