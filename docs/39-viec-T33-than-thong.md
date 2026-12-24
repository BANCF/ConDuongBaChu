# T33 Thần thông của công pháp, vũ kỹ học từ sách

Thầy giao ngày 24/12/2026: "Bán thêm nhiều công pháp, vũ kỹ khác nhưng làm công pháp với vũ kỹ nào thì phải có hiệu ứng đầy đủ, đừng có để học xong một cái lắp vào dùng không ra hiệu ứng gì."

| Mục | Nội dung |
| --- | --- |
| Phụ thuộc | T32 (giá sách), T31 (Tàng Kinh Các, thay chiêu) |
| Số liệu | `src/data/than-thong.ts`, `src/data/cong-phap.ts`, `src/data/skills.ts` (trường `g`) |
| Chạy | `src/skills/than-thong.ts` (lúc nào chạy), `than-thong-hinh.ts` (hình và tác dụng), `sach-can.ts`, `sach-xa.ts` (vũ kỹ) |

**Luật cho mọi công pháp, vũ kỹ thêm sau này:**

- Công pháp nào cũng phải có một **thần thông** trong `POWERS` và `POWER_RUN`. Vũ kỹ nào cũng phải có hàm chiêu vẽ hình và gây tác dụng.
- `luat/than-thong.test.ts` chạy từng quyển trong game thật và đòi: có hình mới hiện ra, và có tác dụng (sát thương, hồi, khiên hoặc linh lực). Thiếu một trong hai thì bộ kiểm hỏng, không gộp được.
- Giá lấy từ [38](38-viec-T32-kinh-te.md), không ghi giá riêng.

## 1. Người chơi thấy gì

- Vừa lắp công pháp vào ô: vòng phù văn dưới chân, luồng khí màu theo hệ, chữ "Vận <tên công pháp>". Lần đầu thần thông chạy thì tên thần thông hiện trên đầu.
- Trên màn chơi có một ô nhỏ cho mỗi công pháp đang vận. Đang hồi thì ô tối, loại đếm đòn thì hiện số đòn.
- Trang Công pháp, bảng thuộc tính cạnh sách và Tàng Kinh Các đều ghi thần thông làm gì, ra lúc nào.
- Vũ kỹ mới học xong thì dòng chỉ dẫn nhắc mở trang Vũ kỹ (phím L) kéo vào ô nối.

## 2. Hai mươi ba công pháp

Dấu * là quyển mới. Độ mạnh ghi ở tầng 1, ô chủ tu.

| Công pháp | Phẩm | Hệ | Thần thông | Ra lúc | Tác dụng |
| --- | --- | --- | --- | --- | --- |
| Dẫn Khí Quyết | Sơ | Chung | Linh Khí Quy Thân | Hạ quái | Hạ quái thì ba đốm linh khí bay về thân, hồi 8% linh lực. |
| Thiết Cốt Luyện Thân Pháp | Sơ | Thổ | Thạch Khải Hộ Thân | Bị đánh trúng, hồi 8 giây | Bị đánh thì đá quây quanh người thành khiên 8% sinh lực trong 5 giây. |
| Phong Ảnh Bộ Kinh | Sơ | Phong | Tàn Ảnh Phong Trảm | Lướt né, hồi 2 giây | Lướt né để lại hai tàn ảnh, mỗi bóng tự chém một nhát 40% công. |
| Liệt Hỏa Thổ Nạp Công * | Sơ | Hỏa | Hỏa Tinh Phụ Thể | Ra đòn thường thứ 4 | Cứ bốn đòn thường, một quả cầu lửa tự tìm quái và nổ 32% công. |
| Bích Ba Dưỡng Khí Quyết * | Sơ | Thủy | Bích Ba Cuộn Trào | Lướt né, hồi 3 giây | Lướt né thì sóng nước cuộn theo hướng lướt, đẩy quái, gây 55% công. |
| Tuyết Tâm Ngưng Khí Quyết * | Sơ | Băng | Hàn Vụ Phản Thân | Bị đánh trúng, hồi 6 giây | Bị đánh thì hàn khí bung ra quanh người, gây 90% công và làm chậm 3 giây. |
| Thanh Mộc Trường Xuân Công | Trung | Mộc | Xuân Diệp Hồi Sinh | Tự vận chuyển, hồi 5 giây | Sinh lực dưới bảy phần thì cứ 5 giây lá xanh xoay quanh người, hồi 3% sinh lực. |
| Thủy Nguyệt Tĩnh Tâm Quyết | Trung | Thủy | Thủy Nguyệt Liên Ba | Tung chiêu, hồi 4 giây | Tung chiêu thì trăng nước tỏa hai lớp sóng, mỗi lớp 50% công, hồi 6 linh lực. |
| Canh Kim Phá Giáp Kinh | Trung | Kim | Canh Kim Kiếm Khí | Ra đòn thường thứ 5 | Cứ năm đòn thường, một vầng kim nhận bay xuyên cả hàng quái, gây 60% công. |
| Xích Diễm Luyện Tâm Kinh | Trung | Hỏa | Xích Diễm Hỏa Liên | Ra đòn kết, hồi 2 giây | Đòn kết nở một vòng sen lửa quanh người, gây 20% công và đốt cháy 2 giây. |
| Lôi Âm Chấn Hồn Quyết | Trung | Lôi | Lôi Âm Liên Hoàn | Bạo kích, hồi 1 giây | Bạo kích thì sét giáng xuống rồi lan sang ba quái gần đó, mỗi con 35% công. |
| Truy Phong Ngự Khí Kinh * | Trung | Phong | Truy Phong Tam Nhận | Tung chiêu, hồi 4 giây | Tung chiêu thì ba lưỡi gió xòe ra trước mặt, mỗi lưỡi xuyên quái gây 70% công. |
| Hậu Thổ Trấn Nhạc Kinh * | Trung | Thổ | Địa Long Phiên Thân | Ra đòn kết, hồi 3 giây | Đòn kết làm đất trồi một đường trước mặt, gây 90% công và choáng. |
| Hàn Tinh Dẫn Nguyệt Quyết * | Trung | Băng | Hàn Tinh Trụy Địa | Bạo kích, hồi 1,5 giây | Bạo kích gọi một ngôi sao băng rơi trúng quái, nổ 50% công và làm chậm. |
| Huyền Băng Hộ Thể Quyết | Thượng | Băng | Huyền Băng Hộ Phiến | Bị đánh trúng, hồi 7 giây | Ba mảnh băng bay quanh người. Bị đánh thì vỡ tung, gây 180% công và đóng băng quái gần. |
| Bạch Hổ Sát Phạt Quyết | Thượng | Kim | Bạch Hổ Liệt Trảo | Ra đòn kết, hồi 4 giây | Đòn kết gọi bóng Bạch Hổ vồ tới trước, để lại ba vết vuốt gây 190% công. |
| Tuyết Vực Kiếm Ý Kinh | Thượng | Chung | Kiếm Ý Tam Thanh | Tung chiêu, hồi 3 giây | Tung chiêu thì ba thanh kiếm ý hiện sau lưng rồi tự tìm quái, xuyên qua cả hàng, mỗi nhát 80% công. |
| Phần Thiên Liệt Diễm Kinh * | Thượng | Hỏa | Phần Thiên Hỏa Vũ | Tung chiêu, hồi 5 giây | Tung chiêu gọi bốn quả hỏa thạch rơi quanh mục tiêu, mỗi quả 60% công. |
| Vạn Mộc Hồi Xuân Kinh * | Thượng | Mộc | Vạn Mộc Đằng La | Tự vận chuyển, hồi 5 giây | Cứ 5 giây, dây leo trồi lên trói ba quái gần nhất, gây 180% công và hút sinh lực. |
| Cửu Tiêu Thần Lôi Kinh * | Thượng | Lôi | Thần Lôi Thiên Phạt | Ra đòn thường thứ 6 | Cứ sáu đòn thường, ba cột thần lôi đánh xuống mục tiêu và quái gần, mỗi cột 42% công. |
| Huyền Minh Trọng Thủy Kinh * | Thượng | Thủy | Trọng Thủy Quy Khư | Tung chiêu, hồi 8 giây | Tung chiêu mở xoáy nước giữa bầy, hút quái vào tâm, sáu nhịp mỗi nhịp 50% công. |
| U Minh Nhiếp Hồn Thuật | Cực | Chung | U Minh Dẫn Hồn | Hạ quái, hồi 0,6 giây | Hạ quái thì hồn hỏa bay sang con gần nhất, gây 130% công và mang sinh lực về. |
| Hỗn Nguyên Vô Cực Công * | Cực | Chung | Hỗn Nguyên Ngũ Châu | Tự vận chuyển, hồi 1,1 giây | Năm viên châu ngũ hành xoay quanh người, lần lượt bay vào quái gần, mỗi viên 95% công. |

- Lên mỗi tầng: thần thông mạnh thêm 8%. Chủ tu hợp linh căn: thêm 15%. Ô phụ tu: vẫn ra đủ hình, lực còn một nửa.
- Đòn của thần thông có hệ để cộng sát thương hệ, nhưng không để lại ấn và không kích phản ứng.
- Chỉ chạy trong thế giới. Tay không thì loại đếm đòn chưa chạy.
- Bán ở Tàng Kinh Các: mọi quyển Sơ, Trung phẩm, bốn quyển Thượng phẩm mới và Hỗn Nguyên Vô Cực Công. Bốn quyển Huyền Băng, Bạch Hổ, Kiếm Ý, U Minh vẫn chỉ rơi từ trùm và rương, bày trên kệ cho biết chỗ tìm.

## 3. Mười sáu vũ kỹ

Mỗi vũ khí có hai quyển riêng, thêm bốn quyển vũ khí nào cũng dùng được. Đặt vào ô nối. Màu đổi theo linh căn như chiêu cũ.

| Vũ kỹ | Vũ khí | Phẩm | Hồi (giây) | Linh lực | Tác dụng |
| --- | --- | --- | --- | --- | --- |
| Kiếm Vũ Lưu Quang | Kiếm | Trung | 7 | 24 | Mưa kiếm trút xuống một vùng. Mỗi phi kiếm hộ thân gọi thêm hai thanh. |
| Lưỡng Nghi Kiếm Trận | Kiếm | Thượng | 9 | 32 | Tám thanh kiếm cắm thành trận xoay ba giây, chém dồn mọi quái bên trong rồi cùng nổ. |
| Bán Nguyệt Phi Trảm | Đao | Trung | 6,5 | 24 | Chém ra vầng đao khí bay đi rồi quay về, rạch hai vết nứt. Bay qua vết nứt cũ thì vết nứt nổ. |
| Cuồng Đao Lục Trảm | Đao | Thượng | 8,5 | 30 | Sáu nhát chém liền tay rồi một nhát bổ mạnh, đòn nào trúng cũng hút sinh lực. |
| Thương Xuất Du Long | Thương | Trung | 6,5 | 24 | Mũi thương hóa rồng lao thẳng, xuyên cả hàng quái và để lại một ngọn thương. |
| Lê Hoa Loạn Vũ | Thương | Thượng | 8,5 | 30 | Mười bốn mũi đâm như hoa lê rụng, kết bằng một thương dài xuyên giáp. |
| Khai Sơn Chưởng Ấn | Quyền | Trung | 7 | 24 | Bàn tay khổng lồ ép từ trên xuống, in dấu chưởng trên đất, choáng cả vùng. |
| Thiên Thủ Quyền Ảnh | Quyền | Thượng | 8,5 | 30 | Hộ pháp nghìn tay hiện sau lưng, quyền ra như mưa rồi dồn thành một nắm đấm lớn. |
| Xuyên Vân Tam Tiễn | Cung | Trung | 6,5 | 24 | Ba mũi tên lớn xé mây bay xuyên mọi quái trên đường, mũi giữa đóng tinh ấn. |
| Linh Phượng Phi Tiễn | Cung | Thượng | 9 | 32 | Mũi tên hóa linh phượng lao tới mục tiêu rồi bung lửa linh khí, càng nhiều tinh ấn càng mạnh. |
| Linh Cầu Bạo Liệt | Trượng | Trung | 7 | 24 | Quả cầu lớn dần trôi tới mục tiêu, hút quái theo rồi nổ, để lại một trận nhãn. |
| Cửu Cung Tỏa Linh | Trượng | Thượng | 9 | 34 | Kẻ chín ô cung dưới đất trói quái, rồi từng ô lần lượt nổ. |
| Linh Khí Tam Đạn | Mọi vũ khí | Sơ | 5 | 16 | Ba viên linh đạn tự tìm quái và nổ. Cầm vũ khí nào cũng dùng được. |
| Súc Địa Thành Thốn | Mọi vũ khí | Trung | 7 | 20 | Đất rút ngắn dưới chân, hiện ra sau lưng mục tiêu, nổ ở cả hai đầu. Vũ khí nào cũng dùng được. |
| Linh Thuẫn Hộ Thân | Mọi vũ khí | Trung | 10 | 24 | Vỏ linh khí chặn đòn, năm lần đẩy quái ra xa. Vũ khí nào cũng dùng được. |
| Thiên Cương Chấn Ấn | Mọi vũ khí | Thượng | 10 | 36 | Ấn lớn từ trời nện xuống, choáng gần một giây. Vũ khí nào cũng dùng được. |

Cần thuần thục vũ khí: Sơ phẩm từ Sơ học, Trung phẩm từ Nhập môn, Thượng phẩm từ Tiểu thành (`SACH_TIER`).

## 4. Số đo

`npm.cmd run can-bang -- than-thong`, đặt `THU=1` để in bảng.

| Thần thông | Sát thương thêm khi cày một bầy |
| --- | --- |
| Sơ phẩm | 3% tới 6% (Dẫn Khí, Thiết Cốt không gây sát thương) |
| Trung phẩm | 5% tới 11% (Thanh Mộc chỉ hồi) |
| Thượng phẩm | 6% tới 15% |
| Hỗn Nguyên Vô Cực Công | khoảng 20% |

U Minh Dẫn Hồn chỉ ra khi hạ quái nên bài đo trên cọc không thấy số.

Vũ kỹ, sát thương mỗi giây hồi so với ba chiêu nối sẵn có của cùng vũ khí: Trung phẩm ngang trung bình, Thượng phẩm cao hơn 11% tới 34%, và không quyển nào vượt chiêu nối mạnh nhất quá 1,35 lần. Quyển dùng chung thấp hơn vì ai cũng dùng được.

## 5. Nghiệm thu

- ✔ 23 công pháp, quyển nào vận vào cũng có hình và có tác dụng (41 bài luật).
- ✔ 16 vũ kỹ dùng được với đúng vũ khí, có hình, gây sát thương hoặc tạo khiên.
- ✔ Chụp trong game từng thần thông và từng vũ kỹ, tự xem hết: `hinh/than-thong.spec.ts`. Đã sửa những cái lóa trắng cả màn.
- ✔ Mua ở Tàng Kinh Các, kéo vào ô nối, hàng nút đổi theo, bấm là ra chiêu.
- Chờ thầy chơi thử.

## 6. Tên

Tên 11 công pháp mới, 23 thần thông và 16 vũ kỹ đều Tự đặt, không lấy từ truyện hay game khác. Đổi tên ở ba tệp số liệu trên.

## 7. Hướng tiếp: thêm công pháp, vũ kỹ (T36)

Thầy giao ngày 24/12/2026: công pháp và vũ kỹ sau này còn phải mở rộng. Đề xuất, chưa làm:

- **Huyền cấp trước**, vì Trúc Cơ (T03) cần có sách để đi tiếp. Mỗi đại đạo ít nhất ba công pháp Huyền cấp, mỗi vũ khí ít nhất hai vũ kỹ Huyền cấp.
- **Mỗi đại lục có sách riêng** chỉ mua hoặc rơi ở đó, để người chơi có lý do sang đại lục khác.
- Điều kiện như T33: quyển nào cũng có thần thông hoặc chiêu nhìn thấy được, có bài luật, có ảnh chụp trong game, sát thương nằm trong khung của mục 4.
- Giá lấy từ `GIA_GOC.sach` nhân `GIA_CAP` theo cấp. Tên ghi vào [09](09-noi-dung-truyen.md).

## 8. Huyền cấp (T36, đã làm 24/12/2026)

Mười hai công pháp, mười hai vũ kỹ. Mỗi đại lục giữ riêng ba quyển mỗi loại, kệ nơi khác chỉ bày cho biết bán ở đâu. Người Trúc Cơ mới chép được. Không rơi từ tinh anh hay rương.

| Công pháp | Bán ở | Phẩm | Hệ | Thần thông | Ra lúc | Tác dụng (tầng 1, chủ tu) |
| --- | --- | --- | --- | --- | --- | --- |
| Cửu Hàn Phong Nguyệt Kinh | Băng Thiên | Sơ | Băng | Cửu Hàn Phong Lộ | Tung chiêu, hồi 5 giây | Tung chiêu thì mặt đất đóng băng thành một đường dài, trụ băng trồi lên gây 320% công và làm chậm. |
| Thái Bạch Kim Tinh Điển | Băng Thiên | Trung | Kim | Vạn Nhận Triều Tâm | Ra đòn kết, hồi 4,5 giây | Đòn kết gọi chín thanh kim nhận vây quái thành vòng rồi cùng đâm vào giữa, gây 270% công. |
| Thái Hư Ngự Kiếm Chân Giải | Băng Thiên | Thượng | Chung | Thái Hư Kiếm Luân | Tự vận chuyển, hồi 4 giây | Có quái gần thì cứ 4 giây, vầng kiếm lớn quay hai vòng quanh người, gây 260% công. |
| Thanh Đế Trường Sinh Điển | U Nguyên | Sơ | Mộc | Thanh Đế Linh Thụ | Bị đánh trúng, hồi 9 giây | Bị đánh thì linh thụ mọc lên, thành khiên, hồi sinh lực và trói quái gần gốc, gây 280% công. |
| Cửu Thiên Cương Phong Quyết | U Nguyên | Trung | Phong | Cương Phong Long Quyển | Lướt né, hồi 5 giây | Lướt né để lại một cơn lốc đuổi theo quái, hút chúng vào giữa, gây 400% công. |
| Dạ Du Nhiếp Phách Kinh | U Nguyên | Thượng | Chung | Bách Quỷ Dạ Hành | Hạ quái, hồi 1,2 giây | Hạ quái thì cổng u hồn mở ra, năm hồn hỏa bay đi tìm quái khác, mỗi hồn nửa của 170% công. |
| Địa Tâm Viêm Long Kinh | Hoàng Sa | Sơ | Hỏa | Viêm Long Xuất Địa | Ra đòn thường thứ 7 | Cứ bảy đòn thường, rồng lửa cuộn từ đất lên ngay dưới quái, gây 110% công và thiêu đốt. |
| Vạn Nhạc Trấn Ma Công | Hoàng Sa | Trung | Thổ | Vạn Nhạc Trấn Thân | Bị đánh trúng, hồi 9 giây | Bị đánh thì năm ngọn núi nhô lên quanh người thành khiên rồi sập ra ngoài, gây 380% công và choáng. |
| Đại Nhật Kim Ô Chân Kinh | Hoàng Sa | Thượng | Hỏa | Kim Ô Tuần Thiên | Tự vận chuyển, hồi 4,5 giây | Kim Ô cõng mặt trời bay qua đầu, lần lượt rọi lửa xuống ba quái gần, mỗi con 125% công. |
| Nguyệt Triều Huyền Công | Hải Châu | Sơ | Thủy | Hải Thượng Minh Nguyệt | Tung chiêu, hồi 6 giây | Tung chiêu thì trăng mọc sau lưng, ba lớp triều tràn tới trước, đủ ba lớp gây 150% công. |
| Tử Tiêu Ngự Lôi Chân Quyết | Hải Châu | Trung | Lôi | Tử Tiêu Lôi Võng | Bạo kích, hồi 3,5 giây | Bạo kích thì lưới sét giăng giữa năm quái gần nhau, chớp ba nhịp, mỗi con chịu 200% công. |
| Bắc Minh Côn Bằng Kinh | Hải Châu | Thượng | Phong | Côn Bằng Phù Dao | Tung chiêu, hồi 7 giây | Tung chiêu thì bóng Côn Bằng sải cánh quét một dải dài trước mặt, gây 440% công và hất quái đi. |

| Vũ kỹ | Vũ khí | Bán ở | Phẩm | Hồi (giây) | Linh lực | Tác dụng |
| --- | --- | --- | --- | --- | --- | --- |
| Hoành Giang Kiếm Khí | Kiếm | Băng Thiên | Sơ | 8 | 28 | Kiếm khí nằm ngang như dòng sông, ba lớp nối nhau tràn tới, lớp cuối đẩy bật quái. |
| Thiên Hà Kiếm Lạc | Kiếm | Hải Châu | Trung | 10 | 36 | Dải ngân hà vắt ngang trời, kiếm từ đó đổ xuống thành dòng rồi nổ ở giữa bầy. |
| Phần Sơn Đoạn Nhạc | Đao | Hoàng Sa | Sơ | 8,5 | 30 | Bóng đao khổng lồ chém xuống, đất nứt thành rãnh dài rồi rãnh nổ thêm lần nữa. |
| Huyết Nguyệt Luân Vũ | Đao | U Nguyên | Trung | 9,5 | 34 | Ba vầng đao luân quay quanh người, nở ra rồi khép lại, trúng quái thì hút sinh lực. |
| Kinh Lôi Cửu Thiểm | Thương | Hải Châu | Sơ | 8,5 | 30 | Mũi thương hóa chớp đâm chín lần, mỗi lần một con, kết bằng một tiếng nổ lớn. |
| Thiên Trụ Phá Vân Thương | Thương | Hoàng Sa | Trung | 10 | 36 | Ném thương lên trời, tám ngọn thương cắm thành vòng rồi trụ thương khổng lồ rơi vào giữa. |
| Hổ Khiếu Sơn Hà | Quyền | Băng Thiên | Sơ | 8,5 | 30 | Bóng hổ hiện ra gầm ba tiếng, sóng âm quét trước mặt làm quái choáng và văng lùi. |
| Toái Tinh Băng Quyền | Quyền | U Nguyên | Trung | 9,5 | 34 | Sáu quyền đục sáu hố trên đất, quyền cuối làm mọi hố cùng nổ. |
| Phù Tang Nhật Tiễn | Cung | Hoàng Sa | Sơ | 8,5 | 30 | Mũi tên cõng vầng dương cày thẳng qua bầy quái rồi chìm xuống nổ ở cuối đường. |
| Mãn Thiên Tinh Vũ | Cung | U Nguyên | Trung | 10 | 36 | Chòm sao hiện trên trời, tên sao rơi kín một vùng rồi một cột sáng đánh xuống. |
| Thương Hải Cuồng Lan | Trượng | Hải Châu | Sơ | 8,5 | 30 | Ba lớp sóng lớn dâng lên trước mặt rồi đổ xuống, lớp sau cao hơn lớp trước. |
| Tinh La Kỳ Bàn | Trượng | Băng Thiên | Trung | 10 | 38 | Bàn cờ hiện dưới đất, quân đen quân trắng rơi thành thế rồi cả bàn cùng nổ. |

- Giá: `GIA_SACH_HUYEN`, 3.000 tới 45.000 linh thạch hạ phẩm theo phẩm; cấp trên nữa nhân 8. Quyển kém nhất vẫn đắt hơn Thượng phẩm Hoàng cấp.
- Thuần thục cần có: Sơ phẩm Đại thành, Trung và Thượng phẩm Viên mãn (`SACH_TIER`).
- Số đo: Huyền Sơ phẩm thêm 9% tới 18% sát thương khi cày một bầy, Trung phẩm 12% tới 19%, Thượng phẩm 25% tới 27%. Vũ kỹ Huyền cấp mỗi giây hồi bằng 1,2 tới 1,9 lần trung bình ba chiêu nối sẵn có, không quá 1,6 lần chiêu mạnh nhất.
- Bìa sách Huyền cấp màu đêm, vành trăng và sao bạc; trúc giản vũ kỹ Huyền cấp bằng ngọc đêm. Tự vẽ ở `ve_do.py`.
- Hình và tác dụng ở `src/skills/than-thong-huyen.ts`, `sach-huyen-can.ts`, `sach-huyen-xa.ts`. Tên 12 công pháp, 12 thần thông, 12 vũ kỹ đều Tự đặt.
- Còn để sau: Huyền cấp Cực phẩm (rơi từ trùm cảnh giới Trúc Cơ), Địa cấp.
