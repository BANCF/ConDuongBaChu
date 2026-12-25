# 69. Việc T63: ngoại trang rực rỡ

**Trạng thái: chờ duyệt (25/12/2026, Anti đã hoàn thành và kiểm bằng mắt qua nhiều vòng, chờ Claude kiểm và thầy duyệt).** Thầy giao: "Các ngoại trang đang quá xấu, nhìn xúc phạm, thà k có còn hơn. M làm cho đẹp vào, thêm hiệu ứng phát sáng các thứ, thêm nhiều ngoại trang nữa vào".

Mọi tên dưới đây là **Tự đặt**. Ngoại trang vẫn chỉ đổi hình, không thêm chỉ số.

## 1. Vì sao đang xấu

- Món nào cũng là hình vài chục điểm ảnh dán lên người, bé, đứng im, không sáng. Cánh dính như miếng vải, hào quang là vài mẩu hình bay lẻ tẻ.
- Áo chỉ đổi màu, nhìn không ra là món quý.
- Tủ ngoại trang bày hình tĩnh, không thấy hiệu ứng trước khi mua.

## 2. Đích phải đạt

Nhìn thoáng qua từ xa là biết người này mặc đồ quý: **bóng dáng to ra** (cánh rộng gấp hai tới ba lần thân), **có ánh sáng** (lớp sáng cộng màu, soi ra nền đất ban đêm), **có chuyển động** (vỗ, xoay, bay lên, lấp lánh), và **mỗi món một chất riêng** chứ không phải một hình đổi màu. Mẫu để đo: đặt cạnh nhau trong một ảnh, che tên đi vẫn phân biệt được từng món.

Không được: hình mờ nhòe lẫn với nét điểm ảnh của nhân vật; che mặt người; chói tới mức không thấy vòng đỏ báo đòn trên đất; giật hình.

## 3. Cách dựng

- **Hình vẽ bằng mã lúc vào game**, không thêm file hình (kho hình đã sát trần 40 MB). `src/render/nt-hinh.ts` vẽ ra canvas rồi đưa vào Phaser bằng `scene.textures.addCanvas`, vẽ một lần, giữ lại dùng. Đúng cỡ điểm ảnh của nhân vật (một điểm canvas bằng một điểm ảnh của tấm `n`), có viền tối, ít nhất năm bậc màu, sáng từ trên trái như nhân vật. Chỉ dựng hình của món đang cần (mặc, xem thử), không dựng cả tủ lúc mở game.
- **Lớp vẽ là dữ liệu, dùng chung cho game và tủ đồ.** `src/render/nt-lop.ts`: hàm thuần `lopNt(ids, t, dang)` trả về danh sách lệnh vẽ `{ hinh, x, y, z, sx, sy, xoay, mo, sang, mau, sau }` (x, y tính từ chân; `sang` là cộng màu; `sau` là nằm sau người). `dang` gồm hướng nhìn, đứng hay chạy hay ra đòn, vị trí đầu và vai lấy từ `BODY_SHEET.dang[body].dau`. Game vẽ bằng `drawSprite`, tủ đồ vẽ bằng canvas 2D với `globalCompositeOperation = 'lighter'` cho lớp `sang`. Hai nơi phải giống nhau.
- **Viền sáng quanh người** (áo quý từ bậc 2): từ tấm `n` đã ghép, tính sẵn tấm viền (nở mặt nạ một rồi hai điểm ảnh, trừ thân) lúc `syncHero` ghép lại, vẽ cộng màu phía sau, độ sáng thở nhẹ 1,6 giây một nhịp, chuyển qua lại hai màu của áo. Không dùng bộ lọc glow của Phaser cho từng khung.
- **Cánh** là hai nửa rời, mỗi nửa một hình, gốc xoay ở vai: đứng thì vỗ chậm biên độ nhỏ, chạy thì cụp ra sau và vỗ nhanh, ra đòn hay lướt né thì xòe hết cỡ. Có lớp sáng cộng màu ở đầu lông và vài đốm sáng rụng xuống. Nhìn trước và nhìn ngang thì nằm sau người, nhìn từ sau thì đè lên lưng; nhìn ngang thì cánh xa mờ và nhỏ hơn.
- **Trận pháp dưới chân** vẽ ép theo mặt đất (cao bằng 0,5 rộng), nằm dưới bóng người, xoay chậm, nét sáng cộng màu, bán kính 30 tới 40 đơn vị, độ mờ tối đa 0,55 để vòng đỏ báo đòn vẫn nổi hơn.
- **Đốm bay** (tàn lửa, cánh hoa, bông tuyết, tia điện, sao, khói mực): kho đốm cố định cấp sẵn, không tạo đối tượng mới mỗi khung. Một người nhiều nhất 60 lệnh vẽ, người chơi khác đứng gần nhiều nhất 24 lệnh mỗi người (bỏ đốm, giữ cánh, trận, viền).
- Cài đặt giảm chuyển động (`prefers-reduced-motion`, và mục giảm hiệu ứng nếu có) thì đứng yên, chỉ giữ hình và ánh sáng.
- Yêu hình (`p.form > 0`), gục, ngồi thiền: yêu hình và gục thì không vẽ; ngồi thiền thì vẽ bình thường, trận pháp sáng hơn một chút.

## 4. Danh sách món

Độ quý thêm bậc 4 "Thần phẩm" (màu đỏ kim `#ff7a4a`), có bảng màu riêng cho ngoại trang, không đụng `PHAM`.

### Y phục (dải màu 4 bậc cho áo, phụ, đai, giày như cũ, thêm `vien: [màu 1, màu 2]` và `dom` kiểu đốm)

| Mã | Tên | Bậc | Giá | Chất |
| --- | --- | --- | --- | --- |
| ao_phuong_hoang | Phượng Hoàng Niết Bàn Y | 4 | 1.680 | đỏ thắm vào vàng cam, viền lửa, tàn lửa bay lên |
| ao_long_de | Long Văn Đế Bào | 4 | 1.880 | đen huyền viền vàng kim, vảy vàng lấp lánh rơi |
| ao_bang_phach | Băng Phách Ngọc Cốt Y | 3 | 980 | trắng lam trong như băng, viền xanh lạnh, bông tuyết |
| ao_loi_dinh | Lôi Đình Chiến Y | 3 | 980 | tím than, viền điện tím trắng, tia điện chạy quanh |
| ao_huyet_nguyet | Huyết Nguyệt Ma Bào | 3 | 980 | đen đỏ, viền đỏ máu, khói đỏ |
| ao_tinh_ha | Thái Hư Tinh Hà Bào | 4 | 1.680 | xanh đêm, sao lấp lánh ngay trên vải, viền tím lam |
| ao_kim_o | Kim Ô Diệu Nhật Bào | 3 | 980 | vàng rực, viền nắng, hạt nắng |
| ao_bach_hoa | Bách Hoa Nghê Thường | 2 | 560 | hồng phấn pha tím, cánh hoa rơi quanh |
| ao_thanh_loan | Thanh Loan Vũ Y | 2 | 560 | xanh ngọc, lông vũ nhỏ bay |
| ao_u_minh | U Minh Dạ Hành Y | 2 | 560 | đen ánh lục, đốm lân tinh |

Tám áo cũ giữ mã và giá; áo bậc 2 trở lên thêm viền sáng, áo bậc 3 thêm đốm.

### Sau lưng

| Mã | Tên | Bậc | Giá | Chất |
| --- | --- | --- | --- | --- |
| lung_phuong_hoang | Phượng Hoàng Dực | 4 | 2.280 | cánh lửa nhiều tầng lông, đuôi lông dài cong, tàn lửa rụng |
| lung_hac_long | Hắc Long Dực | 3 | 1.380 | cánh màng rồng đen, xương sáng đỏ, vuốt ở khớp |
| lung_loi_dinh | Lôi Đình Dực | 3 | 1.380 | khung cánh bằng sét, nhánh sét đổi dáng liên tục |
| lung_van_kiem | Vạn Kiếm Dực | 4 | 2.280 | mỗi lông là một thanh kiếm sáng, xòe ra như quạt |
| lung_hao_quang | Hạo Quang Dực | 3 | 1.380 | ba đôi cánh sáng trắng vàng, trong suốt |
| lung_mong_diep | Mộng Điệp Dực | 3 | 1.180 | cánh bướm tím lam lớn, gân sáng, phấn rơi |
| lung_cuu_vi | Cửu Vĩ Linh Ảnh | 4 | 2.480 | chín đuôi cáo sáng xòe sau lưng, uốn lượn lệch nhịp |
| lung_bang_tinh | Băng Tinh Dực | 3 | 1.180 | cánh từ mảnh pha lê băng, rìa bắt sáng |
| lung_ma_liem | Huyết Ảnh Phi Phong | 2 | 760 | áo choàng đỏ đen dài, vạt bay theo hướng chạy, mép tan thành khói |

Món cũ: Hạc Vũ Dực và Băng Điệp Dực **vẽ lại theo cách mới** (to, vỗ, sáng). Kiếm Hạp, Bầu Rượu, Ô Giấy, Tuyết Hồ Cừu, Cần Trúc Lồng Đèn giữ hình cũ nhưng thêm chút sống: kiếm trong hạp lóe sáng, đèn lồng đung đưa và tỏa ấm, hồ cừu có tuyết bay.

### Hào quang

| Mã | Tên | Bậc | Giá | Chất |
| --- | --- | --- | --- | --- |
| hao_bat_quai | Bát Quái Trận Đồ | 2 | 620 | trận tám quẻ xoay dưới chân, thái cực ở giữa |
| hao_song_long | Song Long Hộ Thể | 4 | 2.080 | hai rồng sáng vàng và lam uốn quanh người, có đầu, sừng, râu |
| hao_phap_luan | Kim Quang Pháp Luân | 3 | 1.280 | vòng pháp luân vàng nhiều tầng sau vai, tia sáng quạt ra |
| hao_van_kiem | Kiếm Luân Quy Nhất | 3 | 1.280 | mười hai thanh kiếm sáng xếp vòng sau lưng, xoay chậm |
| hao_hong_lien | Hồng Liên Nghiệp Hỏa | 4 | 1.880 | sen lửa đỏ nở dưới chân, lửa liếm quanh cánh |
| hao_tinh_ha | Tinh Hà Tuyền | 3 | 1.280 | dải thiên hà xoắn quanh chân và lưng, sao chạy theo vòng |
| hao_loi_vong | Lôi Võng Hoàn | 2 | 720 | vòng điện, sét nhỏ đánh giữa các nút |
| hao_huyet_nguyet | Huyết Nguyệt Lâm Không | 3 | 1.280 | trăng máu lớn sau lưng, dơi nhỏ bay qua |

Sáu hào quang cũ vẽ lại cho to và sáng: Kiếm Ảnh Hoàn có vệt sáng kéo sau kiếm; Đài Sen Sáng nở nhiều lớp cánh; Tuyết Vũ có vòng gió; Lam Diễm to gấp đôi; Vòng Sao Đêm có dải sáng nối; Trăng Trong Lòng có quầng.

### Trên đầu (vẽ theo vị trí đầu, không dán vào tấm `n`)

| Mã | Tên | Bậc | Giá | Chất |
| --- | --- | --- | --- | --- |
| dau_long_quan | Kim Long Quan | 3 | 860 | mão vàng hai sừng rồng, ngọc đỏ sáng |
| dau_phuong_tram | Phượng Vũ Trâm | 3 | 860 | trâm phượng, lông đuôi dài rủ, đốm lửa |
| dau_ho_nhi | Linh Hồ Nhĩ | 2 | 480 | tai cáo trắng, đầu tai hồng, thỉnh thoảng vẫy |
| dau_ma_giac | Ma Tôn Giác | 3 | 860 | cặp sừng cong đen, rãnh đỏ sáng |
| dau_bang_quan | Băng Tinh Miện | 2 | 480 | miện băng, ánh lạnh |

Bốn món đầu cũ: thêm ánh lấp lánh nhẹ.

### Vết chân

| Mã | Tên | Bậc | Giá | Chất |
| --- | --- | --- | --- | --- |
| buoc_kim_lien | Bộ Bộ Sinh Liên | 3 | 780 | sen vàng nở dưới từng bước rồi tan thành hạt sáng |
| buoc_loi_an | Lôi Ấn | 2 | 460 | dấu chân điện, tia nhỏ bò ra |
| buoc_bang_hoa | Băng Hoa | 2 | 460 | hoa băng nứt ra trên đất |
| buoc_hoa_an | Hỏa Ấn | 2 | 460 | dấu lửa cháy lên rồi tàn |
| buoc_tinh_tran | Tinh Trần | 3 | 780 | dải bụi sao kéo dài sau gót |

Sáu vết chân cũ: to gấp rưỡi, có lớp sáng.

### Trọn bộ

Mặc đủ các món của một bộ thì có thêm hiệu ứng chung (chỉ hình): cột sáng nhạt bốc lên theo màu bộ, và lúc vừa mặc đủ thì lóe một lần. Khai ở `NT_BO` trong `src/data/ngoai-trang.ts`.

| Bộ | Món |
| --- | --- |
| Niết Bàn | ao_phuong_hoang, lung_phuong_hoang, dau_phuong_tram, hao_hong_lien, buoc_hoa_an |
| Đế Quân | ao_long_de, dau_long_quan, hao_song_long, buoc_kim_lien |
| Băng Phách | ao_bang_phach, lung_bang_tinh, dau_bang_quan, buoc_bang_hoa |
| Lôi Đình | ao_loi_dinh, lung_loi_dinh, hao_loi_vong, buoc_loi_an |
| Huyết Nguyệt | ao_huyet_nguyet, lung_hac_long, dau_ma_giac, hao_huyet_nguyet |
| Tinh Hà | ao_tinh_ha, lung_mong_diep, hao_tinh_ha, buoc_tinh_tran |
| Kiếm Tiên | ao_nguyet_bach, lung_van_kiem, hao_van_kiem |

## 5. Tủ ngoại trang

- Khung bên trái là **canvas chạy thật**: nhân vật cỡ 4 lần, mặc thử món nào thấy đúng hiệu ứng món đó, nền tối có trăng và núi để ánh sáng nổi. Nút Xoay người, nút **Chạy** (xem cánh lúc chạy).
- Thẻ món: khung theo màu bậc, món bậc 3 và 4 có viền sáng chạy; hình trên thẻ là một khung tiêu biểu vẽ từ chính `lopNt` (không phải hình cũ). Thẻ đang trỏ chuột thì hình trên thẻ chạy, còn lại đứng yên cho nhẹ.
- Thêm mục **Trọn bộ**: mỗi bộ một thẻ rộng, bấm vào là mặc thử cả bộ, ghi đã có mấy món, thiếu món nào.
- Sắp theo bậc từ cao xuống trong mỗi nhóm.

## 6. Kiểm

- Luật: mọi mã trong `NT_BO` có thật; mỗi món vẽ được (gọi `lopNt` ở ba hướng, đứng, chạy, ra đòn, cho ra ít nhất một lệnh, không NaN); một người không quá 60 lệnh, người khác không quá 24; giảm chuyển động thì hai mốc thời gian khác nhau cho cùng danh sách.
- Hình: tủ đồ ở ba cỡ màn không tràn; đi trong game với bộ Niết Bàn ở ngày và đêm, không lỗi, có vẽ lớp mới; ảnh bảng tổng (mọi món, một ô một món) để Claude và thầy xem.
- Mượt: mặc bộ nặng nhất đứng giữa thôn, thời gian vẽ mỗi khung không hơn lúc cởi hết quá 1,5 mili giây trên máy này.
