# T35: mở rộng thế giới lần hai

**Trạng thái: cả ba bước xong, chờ duyệt.** Thầy giao ngày 24/12/2026: năm khu mỗi đại lục là ít, thế giới phải hoành tráng. Kế hoạch ba bước ở [32](32-mo-rong-the-gioi.md), mục "Lần mở rộng thứ hai".

## Bước 1: mỗi đại lục thêm ba khu

Từ khu 1 có một con đường mới dẫn ra **thành lớn**, sau thành là hai khu **Trúc Cơ**. Mỗi đại lục giờ có 8 khu, cả thế giới 32 khu và 8 bí cảnh.

| Đại lục | Thành lớn | Khu Trúc Cơ thứ nhất | Khu Trúc Cơ thứ hai |
| --- | --- | --- | --- |
| Băng Thiên | Hàn Nguyệt Thành: thành đá dưới tuyết | Vạn Tùng Tuyết Lĩnh: rừng tùng, vách đá, miếu cũ | Huyền Băng Hồ: mặt hồ đóng băng, lính chết đứng |
| U Nguyên | Dạ Lan Thành: phố đèn lồng quanh cổ thụ | Linh Cô Cốc: nấm to bằng nhà, bào tử độc | Vong Nguyệt Cổ Tự: chùa hoang trong sương |
| Hoàng Sa | Kim Ô Thành: trụ vàng, chợ lều, hai ốc đảo | Cốt Long Sa Hải: bộ xương rồng giữa biển cát | Xích Diễm Hiệp: hẻm sông lửa |
| Hải Châu | Trấn Hải Thành: thành cảng, hải đăng, kênh đào | Vạn San Quần Đảo: bảy hòn đảo nối cầu gỗ | Lôi Minh Hải Nhai: vách đá sấm sét, xác thuyền |

- **Thành lớn** rộng 1480 × 1160, không có yêu thú, hơn 40 người dân đi lại, đủ lò rèn, Tàng Kinh Các, Đa Bảo Các, linh tuyền, Truyền Tống Trận. Ai cũng vào được, không cần cảnh giới. Đa Bảo Các trong thành dễ gặp hàng Thượng phẩm hơn khu 1 ([38](38-viec-T32-kinh-te.md)).
- **Khu Trúc Cơ:** mỗi khu 48 tới 61 yêu thú từ Trúc Cơ Sơ kỳ tới Hậu kỳ. Khu cuối có một **chúa vùng** Viên mãn đứng một mình, 90 giây hiện lại.
- **Chúa vùng** có bộ đòn riêng, đòn nào cũng hiện vùng đỏ trước (`src/data/chua-vung.ts`, `src/core/chua-vung.ts`): Hồ Vương lướt thẳng hai nhịp, Quỷ Vương quét quạt trước rồi sau lưng, Cự Nhân đạp đất rồi nứt vành ngoài và để lại đất cháy, Chương Vương giăng lưới sét. Còn nửa máu thì nổi giận, ra đòn nhanh và nhiều nhịp hơn. Choáng tan nhanh gấp ba.
- 16 loài quái mới ở `src/data/quai-truc-co.ts`, có tạp vật riêng và đủ ba dòng đồ giám. Tên ở [09](09-noi-dung-truyen.md).

## Bước 2: khu Trúc Cơ Hậu kỳ và khu hiểm

Mỗi đại lục thêm ba khu nối sau khu Trúc Cơ thứ hai, cả thế giới 44 khu.

| Đại lục | Khu thứ nhất | Khu thứ hai | Khu hiểm |
| --- | --- | --- | --- |
| Băng Thiên | Cửu Tiêu Tuyết Đỉnh: bậc đá lên trời, sư tử đá | Băng Phong Phế Thành: phố chết trong băng | Vô Quang Băng Uyên: vực tối, đốm sáng xanh |
| U Nguyên | Bỉ Ngạn Hoa Nguyên: đồng hoa đỏ | Vong Xuyên Cổ Độ: bến đò, đèn trôi sông | Vạn Mộ Lĩnh: đồi mộ trong sương |
| Hoàng Sa | Cổ Sa Phế Đô: kinh đô cột gãy | Lưu Ly Kính Hồ: hồ muối hồng, tinh thể | Phần Thiên Hỏa Ngục: sông dung nham |
| Hải Châu | Long Cung Di Chỉ: cung điện chìm | Mê Vụ Đảo: năm đảo trong sương | Vô Đáy Hải Uyên: đáy biển tối |

- **28 loài quái mới** ở `src/data/quai-hau-ky.ts`, bốn chúa vùng mới với đòn quay tròn (`xoay`).
- **Khu hiểm:** quái thêm 25% sinh lực, gần gấp đôi sát thương, tu vi thêm 30% (`HIEM` trong `src/core/packs.ts`). Trên bản đồ có dấu đỏ viền cam và dòng "Khu hiểm".
- Nền lưu WebP nên 12 khu chỉ thêm khoảng 8 MB.

## Bước 3: Hiểm Địa Tứ Lục

Vùng hoang ở chính giữa, dành cho **Kim Đan**, bốn đại lục đều có đường vào: Băng Phong Phế Thành, Vong Xuyên Cổ Độ, Lưu Ly Kính Hồ, Mê Vụ Đảo mỗi nơi thêm một cổng. Cả thế giới giờ 49 khu. Tên và chuyện ở [09](09-noi-dung-truyen.md).

| Khu | Kiểu |
| --- | --- |
| Đoạn Lộ Dịch Trạm | Trạm nghỉ an toàn: lò rèn, Tàng Kinh Các, Đa Bảo Các, linh tuyền, Truyền Tống Trận |
| Vạn Ti Khô Lâm, Táng Cốt Cổ Đạo, Xích Chướng Đại Trạch | Sơ kỳ, Trung kỳ, Hậu kỳ. Mỗi khu ba loài và một chúa vùng |
| Phùng Thiên Đài | Khu hiểm, cần Kim Đan Hậu kỳ, toàn quái Viên mãn |

- **Linh khí mỏng, theo truyện:** ngồi thiền và hồi linh lực ngoài lúc đánh chỉ còn một nửa, bù lại yêu thú cho thêm 15% tu vi (`MONG` trong `src/data/tu-vi.ts`). Trên bản đồ có dòng "Linh khí mỏng".
- **Địa hình mới, mạng tơ:** giẫm vào thì chậm chân, và nhện quanh đó tỉnh dậy.
- **Ba đòn mới của chúa vùng**, đều báo trước ít nhất 0,85 giây: `gom` ba vành khép dần từ ngoài vào giữa; `tu` quạt trước sau rồi quạt hai bên, nổi giận thêm nhịp chéo; `mua` rơi khắp sân nhưng chừa khe, chỗ rơi để lại độc hoặc tơ. Bốn chúa vùng mới ở `src/data/chua-vung.ts`.
- **Đường vào mở và đóng theo truyện:** cần Kim Đan Sơ kỳ. Từ Luyện Hư Trung kỳ tới trước Độ Kiếp Sơ kỳ vùng này bị Huyết Linh Tông chiếm, cổng và trận đều chặn; mở bản lưu cũ đang đứng trong vùng thì về khu 1 quê nhà.
- **Không phải đại lục:** không chọn làm quê, không có thành lớn, tông môn, bí cảnh hay Vấn Kiếp Đài riêng. Kệ sách, Bí cảnh lệnh ở đây tính theo quê người chơi (`landRegion` trong `src/core/world.ts`).
- 16 loài quái ở `src/data/quai-kim-dan.ts`. Vật mới (mạng nhện, kén, cột mốc, khe trời) vẽ bằng `cong-cu/hinh/ve_hiem_dia.py`, năm khu mô tả ở `khu_hiem_dia.py`.

### Chương ba: vá trời

Sáu việc chính `tl1` tới `tl6`, ba việc phụ. Khách áo tím chờ ở Đoạn Lộ Dịch Trạm như đã hẹn. Phá xong trận máu ở một đại lục là nhận được (`sauMot` trong `src/types-nv.ts`). Khâu xong thì khe trời trên Phùng Thiên Đài đổi hình (`doi` trong `HIEM_DIA_PLACES`).

## Chương hai: bốn trận máu

Mỗi đại lục thêm bốn việc chính nối sau chương đầu (`bt7` tới `bt10`, tương tự `un`, `hs`, `hc`). Việc đầu yêu cầu lên Trúc Cơ. Cả bốn nơi cùng một chuyện: có kẻ vẽ trận máu, mỗi trận là một phần tư của "một cái cửa", và ở đâu cũng đã có một kẻ lặng lẽ giữ cho trận khỏi khép kín (con cáo, con quỷ quét chùa, người khổng lồ lửa, con chương hứng sét). Bốn trận cùng hướng về Hiểm Địa Tứ Lục, vùng hoang giữa bốn đại lục: đó là chỗ của bước 3.

"Xong chương đầu" vẫn là sáu việc đầu (`CHAPTER_ONE` trong `src/core/nhiem-vu.ts`), nên Vấn Kiếp Đài và việc ở đại lục khác mở như cũ.

## Thẻ Thế giới hai mức

Bấm M, chọn Thế giới: mở thẳng tranh gần của đại lục đang đứng, 11 chấm và đường mòn. Hướng của bốn đại lục theo truyện ([45](45-du-lieu-truyen.md)). Nút "Cả Việt Long Tinh" lùi ra tranh lớn; bấm tên một đại lục để vào. Sáu tranh đều do `cong-cu/hinh/ve_the_gioi.py` vẽ, vị trí chấm ở `src/data/the-gioi/ban-do.ts`.

## Cách làm một khu mới

1. Viết mô tả trong `cong-cu/hinh/khu_mo_rong.py` (thành thì dùng khung ở `khu_thanh.py`), chạy `python khu_moi.py <mã> --xem` để xem và để máy tự soát: vật chắn đường, bãi quái đè cổng, chỗ không tới được. Bãi quái lỗi thì máy gợi ý chỗ gần nhất đặt được.
2. Hết lỗi thì chạy không có `--xem`: ra `public/assets/nen/<mã>.png`, mặt nạ nước, và file khu trong `src/data/the-gioi/`.
3. Thêm khu vào `khu.ts` của đại lục, vào `city` hoặc `far` trong `dai-luc.ts`, chấm vào `ban-do.ts` rồi chạy lại `ve_the_gioi.py`; tên vào docs/09, file vào docs/06.

## Nghiệm thu

- `luat/dai-luc`: 49 khu nối thông hai chiều, đi bộ tới được mọi cổng, người, bãi quái; thành đủ dịch vụ; khu cuối đúng một chúa vùng; chấm trên tranh không chồng nhau.
- `luat/chua-vung`: đòn nào cũng báo trước ít nhất 0,7 giây, một phát không quá 35% sinh lực.
- `luat/hiem-dia`: đường vào mở và đóng đúng kỳ, linh khí mỏng, mạng tơ, chương ba, bản lưu.
- `can-bang/vung-kim-dan`: người Kim Đan cày được, chúa vùng không quá dễ hay quá khó.
- `can-bang/vung-truc-co`: người mới lên Trúc Cơ cày 15 tới 90 con mỗi phút; chúa vùng trụ 15 giây tới 2 phút trước người Trúc Cơ Hậu kỳ, đứng yên 25 giây thì gục.
- `luat/nhiem-vu`, `luat/thoai`: chương hai nối đúng, mọi chỗ phải tới đi được.
- `hinh/dai-luc`: chụp mọi khu, dịch chuyển bằng thẻ Thế giới ở ba cỡ màn hình.

## Còn lại

- Khu cho Nguyên Anh: làm ở T49 ([54](54-viec-T49-phu-chau.md)). Khu cho Hóa Thần trở lên: chưa làm.
- **Trần dung lượng của cả `public/assets` nâng từ 35 lên 40 MB, chờ thầy duyệt.** Năm nền mới thêm khoảng 4 MB, tổng thành khoảng 36,7 MB. Đã thử giảm số màu nhưng đá bị lệch màu thấy rõ, nên không làm. Người chơi chỉ tải khu đang đứng và khu kề bên; trần lúc mở game (5 MB), trần mỗi nền (1,2 MB) giữ nguyên.
