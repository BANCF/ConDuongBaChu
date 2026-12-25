# Thiết kế hệ thống game tu tiên

> **Bản chụp ngày 22/12/2026** của tài liệu thiết kế trên Claude Docs. Bản trên Claude Docs là bản gốc, chỉ thầy Bằng sửa. Không sửa file này.
>
> Ba chỗ đã cũ so với game đang chạy, làm theo tài liệu kia:
> - Chiêu thức, khí ấn, chuỗi đòn: theo [04-he-chieu-thuc.md](04-he-chieu-thuc.md).
> - Thứ tự làm, khu, nhiệm vụ, mở khóa lúc đầu: theo [08](08-lo-trinh-backlog.md) và [23](23-the-gioi.md).
> - Cấu trúc thư mục, định dạng file dữ liệu, phiên bản thư viện: theo [01-kien-truc.md](01-kien-truc.md).

Bản 1 là game chơi đơn trên trình duyệt, đi từ Luyện Khí tới hết Độ Kiếp (8 cảnh giới), với mọi con số và nội dung nằm trong file dữ liệu để sửa mà không đụng vào code.

## Từ truyện vào game

Mỗi hệ thống lớn của game bắt đầu từ một chi tiết có sẵn trong truyện. Chi tiết truyện lấy từ hai tài liệu nhóm cung cấp (Linh Căn & Dị Thuộc Tính; Vũ Khí, Pháp Bảo & Rèn Đúc) và các trang tổng hợp của độc giả, nên tác giả cần duyệt lại cột đầu.

| Trong truyện | Thành cơ chế gì | Có ở bản 1 |
| --- | --- | --- |
| Hệ Thống Bá Chủ giao nhiệm vụ, phát thưởng | Bảng nhiệm vụ, cửa hàng, triệu hoán, tất cả nằm trong một giao diện | Có |
| Tam tu: Linh Tu, Thể Tu, Hồn Tu, mỗi đường một cảnh giới | Chia tu vi cho một, hai hoặc cả ba đường; Tam Tu Đồng Cấp mở thưởng riêng | Đủ ba |
| Linh Tu chia Tiên tu và Ma tu | Chọn Tiên đạo hoặc Ma đạo lúc tạo nhân vật | Có |
| Có [nhân vật yêu tộc](https://conduongbachu.com/bach-to-mai/) | Yêu tu là một xuất thân chọn được, có bản thể và yêu hình | Chưa |
| Ngũ hành, linh căn biến dị, đa linh căn càng nhiều càng mạnh | Chọn 1–3 linh căn, ghép thuộc tính thành phản ứng | Có |
| 15 đại cảnh giới, mỗi cảnh 4 kỳ | Cấp độ nhân vật | 8 cảnh đầu, tới Độ Kiếp |
| Yêu thú chia theo giai, ngang hàng cảnh giới | Cấp của quái | Nhất đến Bát Giai |
| Phẩm cấp Hoàng, Huyền, Địa, Thiên, Linh, mỗi cấp 4 tiểu phẩm | Độ hiếm của trang bị, công pháp, võ kỹ | Đủ 5 cấp |
| Vũ khí bản mệnh lớn lên cùng chủ, độ kiếp cùng chủ | Vũ khí chính theo người chơi suốt game | Có |
| Binh Nhân Tộc: 11 vũ khí có linh trí | Vũ khí hiếm có nhiệm vụ và lời thoại riêng | Một phần |
| Linh Giới Châu có 6 tiểu khu | Căn cứ riêng: tu luyện, trồng linh dược, nuôi linh ngư | Có |
| Thí Luyện Tháp và các tháp, chiến đài | Màn chơi lặp lại theo tầng | Thí Luyện Tháp |
| Băng Thiên Đại Lục, Việt Long Tinh | Bản đồ | Mở đầu ở Việt Long Tinh, chia thành nhiều đại lục. Người chơi chọn đại lục xuất phát |

Người chơi là một tu sĩ riêng sống cùng thời với Lạc Nam và gặp anh ở các mốc lớn. Làm vậy thì sau này lên online không có cảnh ai cũng là Lạc Nam. Game bỏ toàn bộ nội dung 18+.

## Sức mạnh nhân vật

Lên một đại cảnh giới thì mạnh gấp 2,6 lần; lên một kỳ thì cộng thêm 25% chỉ số gốc của cảnh đó. Thầy cho nâng ngày 25/12/2026 (T55), trước đó là 2,2 lần và 18%.

### Thang cảnh giới

| Bậc | Linh Tu | Thể Tu | Yêu thú |
| --- | --- | --- | --- |
| 1 | Luyện Khí | Nhất Chuyển | Nhất Giai |
| 2 | Trúc Cơ | Nhị Chuyển | Nhị Giai |
| 3 | Kim Đan | Tam Chuyển | Tam Giai |
| 4 | Nguyên Anh | Tứ Chuyển | Tứ Giai |
| 5 | Hóa Thần | Ngũ Chuyển | Ngũ Giai |
| 6 | Luyện Hư | Lục Chuyển | Lục Giai |
| 7 | Hợp Thể | Thất Chuyển | Thất Giai |
| 8 | Độ Kiếp | Bát Chuyển | Bát Giai |
| 9 | Chân Tiên | Cửu Chuyển | Cửu Giai |
| 10 | Cực Tiên | Thập Chuyển | Thập Giai |
| 11 | Ất Tiên | Ất Thể | Ất Yêu |
| 12 | Ngọc Tiên | Ngọc Thể | Ngọc Yêu |
| 13 | Tiên Vương | Thể Vương | Yêu Vương |
| 14 | Tiên Tôn | Thể Tôn | Yêu Tôn |
| 15 | Tiên Đế | Thể Đế | Yêu Đế |

Thầy chốt ngày 23/12/2026: bản đầu đi tới bậc 8. Linh tu và Thể tu là **cùng một bậc, cùng sức mạnh**, chỉ khác tên; nhân vật hiện tên theo đại đạo đầu tiên. Hồn tu dùng tên Linh tu. Sức mạnh chia vào ba mạch Linh, Thể, Hồn bằng Yêu đan, Tinh huyết, Yêu hồn rơi từ yêu thú, luyện hóa khi ngồi thiền (cùng ngày thầy đổi, bỏ điểm đạo), xem [11](11-viec-T02-tu-vi-canh-gioi.md).

Bậc 1–12 chia Sơ kỳ, Trung kỳ, Hậu kỳ, Viên mãn. Bậc 13–15 chia Giả, Đại, Địa, Thiên. Wiki độc giả còn nhắc Thánh Cảnh và Đạo Cảnh ở phần sau, nên cần hỏi tác giả thang đầy đủ.

### Chỉ số gốc trước khi tính đại đạo và xuất thân

| Cảnh giới | Sinh lực, Sơ kỳ → Viên mãn | Công | Thủ | Linh lực |
| --- | --- | --- | --- | --- |
| Luyện Khí | 200 → 350 | 20 → 35 | 10 → 18 | 100 → 145 |
| Trúc Cơ | 520 → 910 | 52 → 91 | 26 → 46 | 180 → 225 |
| Kim Đan | 1.352 → 2.366 | 135 → 237 | 68 → 118 | 260 → 305 |
| Nguyên Anh | 3.515 → 6.152 | 352 → 615 | 176 → 308 | 340 → 385 |
| Hóa Thần | 9.140 → 15.994 | 914 → 1.599 | 457 → 800 | 420 → 465 |
| Luyện Hư | 23.763 → 41.585 | 2.376 → 4.158 | 1.188 → 2.079 | 500 → 545 |
| Hợp Thể | 61.783 → 108.121 | 6.178 → 10.812 | 3.089 → 5.406 | 580 → 625 |
| Độ Kiếp | 160.636 → 281.113 | 16.064 → 28.111 | 8.032 → 14.056 | 660 → 705 |

Linh lực là linh khí trong người, dùng để ra chiêu. Quái và trùm có thêm bảng sức riêng theo kỳ, xem [62](62-viec-T55-canh-gioi.md).

### Công thức sát thương

```
sát thương = Công × hệ số chiêu × Công / (Công + Thủ đối phương) × áp chế
chí mạng: 10%, gây gấp 1,5
áp chế khi đánh kẻ cao hơn 1, 2, 3, 4 kỳ (T55):
  gây ra    × 0,77 ; 0,6 ; 0,47 ; 0,37
  nhận vào  × 1,4 ; 1,75 ; 2,15 ; 2,6
đánh kẻ thấp hơn thì ngược lại, bảng đủ ở docs/62
```

Áp chế giữ đúng cảm giác của truyện. Trong mô phỏng, Luyện Khí Trung kỳ đứng đánh ba con Hậu kỳ cùng lúc thì mất hơn nửa máu, năm con thì phần lớn là gục; Luyện Khí Viên mãn gặp một con Trúc Cơ Hậu kỳ thì gục cả 12 lượt.

### Tu vi cần để lên kỳ

| Cảnh giới | Sơ kỳ | Trung kỳ | Hậu kỳ | Viên mãn | Thời gian chơi | Cộng dồn |
| --- | --- | --- | --- | --- | --- | --- |
| Luyện Khí | 600 | 810 | 1.020 | 1.230 | khoảng 1 giờ 15 phút | 1,2 giờ |
| Trúc Cơ | 1.440 | 1.940 | 2.450 | 2.950 | khoảng 1 giờ 35 phút | 2,8 giờ |
| Kim Đan | 3.460 | 4.670 | 5.880 | 7.080 | khoảng 2 giờ 5 phút | 4,9 giờ |
| Nguyên Anh | 8.290 | 11.200 | 14.100 | 17.000 | khoảng 2 giờ 40 phút | 7,5 giờ |
| Hóa Thần | 19.910 | 26.870 | 33.840 | 40.810 | khoảng 3 giờ 30 phút | 11 giờ |
| Luyện Hư | 47.780 | 64.500 | 81.220 | 97.940 | khoảng 4 giờ 30 phút | 15,6 giờ |
| Hợp Thể | 114.660 | 154.790 | 194.930 | 235.060 | khoảng 5 giờ 55 phút | 21,5 giờ |
| Độ Kiếp | 275.190 | 371.500 | 467.820 | 564.140 | khoảng 7 giờ 40 phút | 29 giờ |

Người đơn linh căn đi hết Độ Kiếp trong khoảng 29 giờ chơi, song linh căn khoảng 34 giờ, tam linh căn khoảng 40 giờ. Cách tính: 12 giây mỗi quái kể cả đi lại, một nửa tu vi đến từ nhiệm vụ. Mỗi quái thường cho tu vi gấp 1,85 lần cảnh trước, từ 10 ở Luyện Khí tới 731 ở Độ Kiếp. Bế quan trong Chí Tôn Giới rút ngắn phần cày, mục Căn cứ ghi rõ.

## Tự do xây nhân vật

Người chơi ghép bốn lựa chọn: xuất thân, đại đạo, linh căn và vũ khí. Trong mô phỏng, 21 cách ghép xuất thân với đại đạo chỉ chênh nhau khoảng 10% sức mạnh, nên không có lựa chọn nào là sai. Linh căn và vũ khí có mục riêng.

### Tu một, hai hay cả ba đường

Theo truyện, mỗi đại đạo có cảnh giới riêng. Tu vi kiếm được đổ vào đường nào là do người chơi chia. Cảnh giới hiển thị tính trên tổng tu vi theo thang Linh Tu; game dùng mức này để mở bản đồ và tính áp chế.

| Kiểu | Mỗi đường thấp hơn cảnh giới tổng | Mỗi đường nhận | Được riêng |
| --- | --- | --- | --- |
| Đơn tu | 0 | 100% | Tuyệt kỹ cuối của đường đó |
| Song tu | khoảng 0,8 cảnh giới | 54% | Một nội tại hợp đạo theo cặp |
| Tam tu | khoảng 1,25 cảnh giới | 37% | Tam Tu Đồng Cấp khi cả ba đường cùng cảnh giới |

**Tam Tu Đồng Cấp:** theo truyện, trạng thái này mở các tầng thử thách như Bất Hủ Thần Tháp, cho thưởng riêng và chiêu hợp kích. Trong game, nó mở Bất Hủ Thần Tháp, thêm 5% mọi chỉ số và 1 chiêu hợp kích ba đường. Mức 5% chưa nằm trong mô phỏng.

### Mỗi đại đạo cho gì ở mức 100%

| Đại đạo | Được | Đổi lại | Kiểu chiêu |
| --- | --- | --- | --- |
| Linh Tu | Công +18% | Sinh lực −10% | Thuật ngũ hành, đánh xa, diện rộng |
| Thể Tu | Sinh lực +22%, Thủ +35% | Công −4% | Lao tới, đỡ đòn, phản đòn |
| Hồn Tu | Chí mạng thêm 15 điểm %, hồi chiêu −20%, xuyên 30% Thủ | Sinh lực −4% | Khống chế, ảo ảnh, triệu hồn |

### Nội tại hợp đạo

| Cặp | Nội tại |
| --- | --- |
| Linh và Thể | Thuật trúng đích tạo một lớp khiên mỏng |
| Linh và Hồn | Chiêu chí mạng rút ngắn hồi chiêu |
| Thể và Hồn | Đỡ đúng lúc làm đối phương choáng |

Tuyệt kỹ và nội tại hợp đạo chưa nằm trong mô phỏng, nên phải đo lại khi có bản chơi được.

### Xuất thân

| Xuất thân | Được | Đổi lại | Lên tu vi | Thiên Kiếp |
| --- | --- | --- | --- | --- |
| Tiên tu | Mang thêm 1 bình hồi sinh lực, chia lại tu vi nửa giá | Không có | Đều từ mọi nguồn | Như bảng đột phá |
| Ma tu | Công +10%, hồi sinh lực bằng 1,2% sát thương gây ra | Sinh lực −8%, sát khí cao thì bị truy sát | Nhanh khi diệt quái, chậm khi bế quan | Thêm 2 đợt sét và một ải tâm ma |
| Yêu tu | Cứ 30 giây hóa yêu hình 10 giây: Công +30%, Thủ +20%. Sinh lực +2% | Khi ở yêu hình không dùng vũ khí, chỉ dùng chiêu bản thể | Hấp thu yêu đan, cảnh giới gọi theo giai | Phải chịu ở bản thể, không hóa hình |

Theo truyện, Tiên tu và Ma tu là hai nhánh của Linh Tu. Game để lựa chọn này áp cho cả nhân vật để Ma tu chơi khác hẳn; Thể Tu và Hồn Tu dùng chung cho cả hai. Yêu tu chọn một bản thể: hổ, hồ ly, xà, ưng hoặc quy, mỗi bản thể có bộ chiêu riêng. Quỷ tu, Phật tu có thể thêm sau bằng cùng khung dữ liệu.

### Đổi build

- **Đại đạo:** chia lại tu vi giữa ba đường miễn phí tới hết Trúc Cơ. Ở Kim Đan tốn 2.000 linh thạch mỗi lần, mỗi cảnh sau gấp khoảng 2,9 lần. Tiên tu trả nửa giá. Tổng tu vi giữ nguyên.
- **Linh căn:** đổi ở Ngũ Sắc Giới, nơi truyện dùng để chuyển hóa linh căn. Mở từ Kim Đan.
- **Vũ khí:** đổi lúc nào cũng được, thuần thục từng loại được giữ.
- **Tiên tu và Ma tu:** chuyển qua lại bằng nhiệm vụ nhập ma, tẩy ma. Yêu tu chọn lúc tạo nhân vật và không đổi.
- **Lưu build:** 3 bộ, chuyển nhanh khi ở trong thành.

### Vài build mẫu

| Build | Xuất thân | Đại đạo | Linh căn | Vũ khí | Lối chơi |
| --- | --- | --- | --- | --- | --- |
| Pháp sư kính | Tiên tu | Linh | Hỏa, Lôi | Trượng, Cung | Đứng xa, kích Thiêu Đốt Chuỗi lên bầy quái |
| Thành đồng | Tiên tu | Thể | Thổ, Băng | Quyền, Trọng kiếm | Áp sát, đỡ đòn, Băng Giáp chắn sát thương |
| Cuồng ma | Ma tu | Linh, Thể | Hỏa | Đao, Kích | Lao vào bầy quái, sống nhờ hồi sinh lực |
| Dẫn hồn | Ma tu | Hồn | Ám | Cầm, Chủy | Giam cầm, ăn mòn sinh lực từ xa |
| Thợ săn đêm | Yêu tu, hồ ly | Linh, Hồn | Phong | Chủy, Phiến | Né liên tục, hóa hình để kết liễu |
| Vạn pháp | Tiên tu | Cả ba | Hỏa, Ám, Lôi | Thương, Cầm | Ba thuộc tính như Tần Mộng Ảnh, đổi phản ứng theo từng boss |

## Linh căn và thuộc tính

Linh căn quyết định chiêu mang thuộc tính gì. Theo truyện, càng nhiều linh căn càng mạnh nhưng tu luyện càng chậm, nên game cho chọn 1–3 linh căn lúc tạo nhân vật và mở thêm về sau.

### Ngũ hành và dị thuộc tính

| Thuộc tính | Vai trò trong game | Nhánh kỹ năng | Cách có |
| --- | --- | --- | --- |
| Kim | Sắc bén, xuyên giáp, rèn đồ tốt hơn | — | Chọn lúc tạo nhân vật |
| Mộc | Hồi phục, trồng linh dược tốt hơn | — | Chọn lúc tạo nhân vật |
| Thủy | Giảm sát thương nhận, hồi linh lực | — | Chọn lúc tạo nhân vật |
| Hỏa | Diện rộng, bùng nổ, luyện đan và rèn đồ tốt hơn | — | Chọn lúc tạo nhân vật |
| Thổ | Hộ thể, cộng hưởng với Băng | — | Chọn lúc tạo nhân vật |
| Băng | Làm chậm, đóng băng | Khống chế | Biến dị từ Thủy, nhiệm vụ từ Trúc Cơ |
| Phong | Chạy nhanh, né đòn, tương sinh với Mộc | Cơ động | Biến dị từ Mộc, nhiệm vụ từ Trúc Cơ |
| Lôi | Bạo kích, phá phòng ngự, choáng; chịu Thiên Kiếp tốt hơn | Dồn sát thương | Biến dị từ Hỏa, nhiệm vụ từ Trúc Cơ |
| Dị Hỏa | Gieo tâm ma, mê hoặc | Dồn sát thương | Thu phục trong bí cảnh, từ Kim Đan |
| Dị Mộc | Hút sinh lực để hồi cho mình | Dồn sát thương | Thu phục trong bí cảnh, từ Kim Đan |
| Quang | Tăng tốc đánh và tốc thi chiêu | Chưa rõ | Nhiệm vụ từ Nguyên Anh |
| Ám | Che tầm nhìn, giam cầm, ăn mòn sinh lực | Khống chế | Nhiệm vụ từ Nguyên Anh |
| Không Gian | Dịch chuyển, trói không gian | Khống chế | Nhiệm vụ từ Luyện Hư |
| Thời Gian | Làm chậm thời gian, kéo dài hồi chiêu của địch | Cơ động | Nhiệm vụ từ Hợp Thể |

Vai trò và nhánh kỹ năng lấy từ tài liệu nhóm. Cột “Cách có” do game đặt: biến dị thay cho linh căn gốc và không tính thêm vào số linh căn. Thang Vĩnh Hằng và Đạo của linh căn nằm sau Độ Kiếp nên chưa làm.

### Đa linh căn

| Số linh căn | Tốc độ tu vi | Sức mạnh chiêu cùng cảnh giới | Đan đột phá cần | Tới hết Độ Kiếp |
| --- | --- | --- | --- | --- |
| 1, đơn | 100% | 100% | gấp 1 | khoảng 29 giờ |
| 2, song | 85% | khoảng 118% | gấp 1,5 | khoảng 34 giờ |
| 3, tam | 72% | khoảng 132% | gấp 2 | khoảng 40 giờ |

Ở cùng thời gian chơi, ba kiểu gần ngang nhau; ở cùng cảnh giới, đa linh căn mạnh hơn rõ. Đơn linh căn lên nhanh nhưng dễ bị khắc chế, vì một số quái kháng 50% một thuộc tính. Sức mạnh của song và tam linh căn gồm thêm 6% và 12% sát thương chiêu, cộng với phản ứng thuộc tính. Đây là mục tiêu tính tay, chưa chạy mô phỏng trận.

**Diễn Nguyên Công**, truyền thừa của Bất Hủ Cổ Tộc, cho bắt đầu với 1 linh căn rồi diễn sinh thêm mà không bị chậm tu luyện. Đề xuất: mỗi đại cảnh giới diễn sinh thêm 1 linh căn, tối đa 5, là phần thưởng chuỗi nhiệm vụ lớn ở chương cuối.

### Phản ứng thuộc tính

Chiêu có thuộc tính để lại ấn trên mục tiêu trong 4 giây. Chiêu thuộc tính khác đánh vào sẽ kích phản ứng và xóa ấn.

| Ghép | Phản ứng | Nguồn |
| --- | --- | --- |
| Hỏa + Lôi | Thiêu Đốt Chuỗi: nổ mạnh, đốt lan sang mục tiêu gần | Truyện |
| Băng + Thủy | Hàn Vực: vùng băng làm chậm mạnh, đóng băng diện rộng | Truyện |
| Thổ + Băng | Băng Giáp: tạo khiên cho người dùng | Truyện ghi cộng hưởng, hiệu ứng do game đặt |
| Phong + Mộc | Tương Sinh: hồi sinh lực, tăng tốc chạy | Truyện ghi tương sinh, hiệu ứng do game đặt |
| Băng + Hỏa | Băng Diễm: sát thương lớn lên một mục tiêu | Theo Băng Diễm Hoàng Điểu, hiệu ứng do game đặt |
| Hỏa + Mộc | Cháy Lan: đốt theo thời gian trên diện rộng | Game đặt |
| Kim + Lôi | Dẫn Lôi: xuyên giáp tăng mạnh trong 5 giây | Game đặt |

Đánh vào quái có hệ bị khắc thì thêm 25% sát thương, theo ngũ hành tương khắc cổ: Kim khắc Mộc, Mộc khắc Thổ, Thổ khắc Thủy, Thủy khắc Hỏa, Hỏa khắc Kim. Phần này do game đặt, chờ tác giả duyệt.

### Cây kỹ năng dị thuộc tính

Theo tài liệu nhóm, dị thuộc tính chia ba nhánh: Khống Chế Tuyệt Đối (Băng, Không Gian, Ám), Cơ Động Biến Huyễn (Phong, Thời Gian), Dồn Sát Thương (Lôi, Dị Hỏa, Dị Mộc). Mỗi dị thuộc tính có một cây 9 nút: 6 nút chỉ số nhỏ, 2 chiêu và 1 nội tại cuối. Mỗi lần lên kỳ được 1 điểm, tới Độ Kiếp Viên mãn có 32 điểm.

## Đột phá và Thiên Kiếp

Lên kỳ trong cùng cảnh giới thì tự động khi đầy tu vi. Lên đại cảnh giới phải qua hai ải: ngưng tụ, rồi tự tay né Thiên Kiếp.

*Diagram: Trượt đột phá thì mất ít tu vi nhưng lần sau dễ hơn (Đột phá đại cảnh giới)*

Viên mãn, đầy tu vi\
Dùng đan đột phá\
Ngưng tụ?\
Thiên Kiếp 60 giây\
Lên đại cảnh giới\
Mất 10% tu vi, lần sau +10% tỉ lệ\
được\
trượt\
gục\
trụ được\
tu lại

| Đột phá lên | Tỉ lệ ngưng tụ | Trung bình số lần | 95% người chơi qua trong | Số đợt sét |
| --- | --- | --- | --- | --- |
| Trúc Cơ | 80% | 1,2 | 2 lần | 3 |
| Kim Đan | 75% | 1,3 | 2 lần | 5 |
| Nguyên Anh | 70% | 1,4 | 3 lần | 7 |
| Hóa Thần | 65% | 1,5 | 3 lần | 9 |
| Luyện Hư | 60% | 1,6 | 3 lần | 11 |
| Hợp Thể | 55% | 1,7 | 3 lần | 13 |
| Độ Kiếp | 50% | 1,8 | 4 lần | 15 |

Mỗi lần trượt cộng 10% tỉ lệ, tối đa 95%. Sét luôn hiện vùng cảnh báo trước khi đánh, nên trụ được hay không là do tay chơi. Các số lần ở bảng chỉ tính ải ngưng tụ.

**Mỗi đại đạo đột phá riêng.** Linh Tu qua Thiên Kiếp như sơ đồ. Thể Tu qua lôi kiếp đúc thể ở Cửu Thiên Sơn trong Linh Giới Châu: đứng trong vùng sét và chịu đủ thời gian. Hồn Tu qua ải tâm ma: đấu với bóng của chính mình. Hai ải sau do game đặt dựa trên tài liệu nhóm.

**Vật phẩm và thuộc tính giúp đột phá:** Định Hồn Quan giữ nguyên tu vi khi trượt. Linh căn Lôi nhận ít hơn 20% sát thương sét. Khi lên đại cảnh giới, vũ khí bản mệnh độ kiếp cùng chủ và lên phẩm.

**Trận cuối bản 1** là Thiên Kiếp lên Chân Tiên khi Độ Kiếp Viên mãn: 9 đợt sét lớn và một ải tâm ma. Qua được thì nhận danh hiệu và Hóa Tiên Đài, còn việc lên Chân Tiên mở khi có phần truyện tiếp.

## Vũ khí, chiêu thức, công pháp

Có 12 loại vũ khí theo các nhóm trong truyện, mang hai loại cùng lúc và đổi được giữa trận. Trong mô phỏng, cả 12 loại chỉ chênh nhau khoảng 5%; vũ khí đánh xa yếu hơn một chút vì khó bị đánh trúng. Pháp khí như chuông, kính, bát nằm ở ô pháp bảo.

| Loại | Nhịp đánh | Hệ số mỗi đòn | Tầm | Nét riêng | Vũ khí có tên trong truyện | Bản |
| --- | --- | --- | --- | --- | --- | --- |
| Kiếm | 0,5 giây | 1,0 | Gần | Đòn thứ ba phóng kiếm khí | Thanh Liên, Phượng Tâm, Hắc Ngục, Bát Đại Hư Không, Phu Quân, Tam Thiên Huyết Diệp Việt, Lạc Hồng, Họa Ảnh, Trùng Dương | Thử |
| Trượng | 0,9 giây | 1,6 | Xa | Đòn mang thuộc tính linh căn | Luyện Thi Thần Trượng, Cầm Hải Xích | Thử |
| Đao | 1,0 giây | 2,0 | Gần | Quét rộng, đẩy lùi | Hấp Huyết Đao, Hắc Nguyệt Đao | 1 |
| Thương | 0,8 giây | 1,56 | Vừa | Đâm xuyên hàng quái | Sát Chiến Thiên Thương | 1 |
| Quyền | 0,3 giây | 0,66 | Rất gần | Trúng liên tục thì tích khiên | Chưa có | 1 |
| Cung | 0,7 giây | 1,26 | Xa | Giữ để bắn mạnh | Bắc Đẩu Cung, Lạc Thần Cung, Tuyệt Mệnh Cung | 1 |
| Trọng kiếm | 1,4 giây | 2,95 | Gần | Phá giáp, làm choáng | Vô Danh Trọng Kiếm | 2 |
| Kích | 0,9 giây | 1,75 | Vừa | Chém quét hình vòng cung | Giao Vương Kích, Xích Tà Kích | 2 |
| Chủy | 0,25 giây | 0,58 | Rất gần | Đánh sau lưng dễ chí mạng, tẩm độc | Nanh Bạc | 2 |
| Liềm | 0,7 giây | 1,22 | Vừa | Mục tiêu dưới 20% sinh lực nhận thêm 50% sát thương | Lãnh Huyết Liềm | 2 |
| Phiến | 0,6 giây | 1,14 | Vừa | Gom quái, đẩy đạn | Loan Vũ Phiến | 2 |
| Cầm | 0,8 giây | 1,42 | Xa | Sóng âm lan, gây nhiễu loạn | Huyết Dẫn Vong Hồn Cầm | 2 |

Ai cũng cầm được mọi loại vũ khí. Quyền là loại game tự thêm cho Thể Tu, chờ tác giả duyệt.

**Cách đặt tên vũ khí của game:** dùng từ Hán Việt, ghép theo thứ tự ý cảnh, uy lực, loại binh khí. Sáu tên đang dùng trong bản thử, do game tự đặt:

| Loại | Tên | Chiêu riêng |
| --- | --- | --- |
| Kiếm | Thái Hư Lưu Quang Kiếm | Cửu Nhận Du Long |
| Đao | Đoạn Nhạc Huyền Sát Đao | Liệt Địa Trảm |
| Thương | Phá Quân Kinh Hồng Thương | Kinh Hồng Xuyên Vân |
| Quyền | Huyền Nhạc Trấn Ma Thủ | Bách Liệt Băng Sơn |
| Cung | Trục Nguyệt Xuyên Tiêu Cung | Tinh Vũ Mãn Thiên |
| Trượng | Cửu Khúc Linh Khu Trượng | Linh Khu Pháp Trận |

**Vũ khí có tên** là đồ hiếm, rơi từ boss hoặc thưởng nhiệm vụ chính. Mỗi món có một chiêu riêng theo mô tả của tài liệu nhóm, ví dụ Hắc Ngục Kiếm giam cầm và đốt linh lực, Phượng Tâm Kiếm đặt ấn Hỏa Phượng. Phẩm cấp và cảnh giới rơi của từng món chờ tác giả xếp.

**Dị Binh**, như Tam Thiên Huyết Diệp Việt Kiếm và Hấp Huyết Đao, mạnh hơn món cùng phẩm 15% nhưng phản phệ: mỗi lần dùng chiêu mất 3% sinh lực.

**Binh Nhân Tộc** gồm 11 vũ khí có linh trí. Mỗi món có chuỗi nhiệm vụ thức tỉnh và lời thoại riêng; thức tỉnh xong thì mở chiêu thứ hai. Bản 1 đề xuất làm 3 món thuộc ba kiểu đánh khác nhau: Lạc Hồng Kiếm, Sát Chiến Thiên Thương, Lạc Thần Cung.

**Chiêu thức:** 4 ô chiêu và 1 ô lướt né; tam tu có 5 ô chiêu. Chiêu lấy từ vũ khí, đại đạo hoặc xuất thân, xếp tùy ý. Chiêu cơ bản hệ số 2,2, hồi 4 giây. Dùng vũ khí nào nhiều thì thuần thục vũ khí đó và mở thêm chiêu.

**Công pháp:** 1 chủ tu và 2 phụ tu. Chủ tu cho nội tại lớn và quyết định thuộc tính. Phụ tu cho chỉ số nhỏ hơn.

**Linh căn:** chiêu mang thuộc tính của linh căn, chi tiết ở mục Linh căn và thuộc tính. Yêu tu dùng huyết mạch của bản thể thay cho linh căn theo cùng luật. Tên các công pháp, võ kỹ của truyện do nhóm điền vào file dữ liệu.

## Trang bị và phẩm cấp

Mặc đủ bộ Cực phẩm đúng cảnh giới thì mạnh thêm 25%. Con số này giữ thấp để cảnh giới và tay chơi vẫn quan trọng hơn đồ.

**Tám ô:** hai vũ khí, y phục, áo choàng, ngoa, mặt nạ, nhẫn, pháp bảo. Nhãn thuật không phải đồ mặc mà là chiêu của Hồn Tu.

**Phẩm cấp theo tài liệu nhóm:** Hoàng, Huyền, Địa, Thiên, Linh, mỗi cấp chia Sơ, Trung, Thượng, Cực phẩm. Bản 1 xếp Hoàng Cấp cho Luyện Khí và Trúc Cơ, Huyền Cấp cho Kim Đan và Nguyên Anh, Địa Cấp cho Hóa Thần và Luyện Hư, Thiên Cấp cho Hợp Thể, Linh Cấp cho Độ Kiếp. Cách xếp này do game đặt. Đồ thấp hơn một cấp chỉ còn nửa tác dụng.

| Tiểu phẩm | Đủ bộ cộng | Tỉ lệ khi rơi đồ | Dòng phụ |
| --- | --- | --- | --- |
| Hạ phẩm | 10% | 60% | 0 |
| Trung phẩm | 15% | 28% | 1 |
| Thượng phẩm | 20% | 10% | 2, mở nội tại của món đồ |
| Cực phẩm | 25% | 2% | 3 |

Năm món cùng loại, cùng phẩm rèn thành một món phẩm cao hơn và luôn thành công. Người đen vẫn có đường lên đồ tốt.

### Đồ trong tài liệu nhóm dùng thế nào

| Nhóm | Dùng ở bản 1 | Để sau, lý do |
| --- | --- | --- |
| Y phục | Món tăng giáp, kháng chậm, giảm hồi lướt, chặn một đòn chí tử | Món cần tổ đội hoặc giấu tu vi: chỉ có nghĩa khi online |
| Sáo trang | Huyết Sắc: đủ 2 món thì cuồng nộ khi dưới 30% sinh lực | Phi Tiên: cần hệ thống bay |
| Mặt nạ | Giảm sát thương địch quanh mình, miễn hoảng sợ, thấy bẫy | Giấu tên, sao chép đối thủ: để online |
| Pháp bảo | Chuông, kính, bát, đài; mỗi món một kỹ năng, hồi 45 giây | Không có |
| Nhẫn | Tăng ô chứa, tăng lực đòn đánh | Không có |
| Tổ phù, cổ ngữ | Dùng một lần, mang tối đa 2 tấm | Không có |
| Bí tự Binh, Lục Đạo Luân Hồi Tâm | Không | Nhân 10 sát thương và hồi sinh đủ chỉ số sẽ phá cân bằng; hợp làm cảnh truyện hoặc phần sau Độ Kiếp |

## Rèn đúc và vũ khí bản mệnh

Mỗi người chơi có một vũ khí bản mệnh theo suốt game, nên không phải bỏ vũ khí yêu thích khi lên cảnh giới.

| Phần | Cách chạy | Khi nào |
| --- | --- | --- |
| Nhận bản mệnh | Chọn một vũ khí để kết nối, đổi được nhưng mất nửa tu vi của nó | Trúc Cơ |
| Lớn cùng chủ | Nhận thêm tu vi bằng 20% số chủ kiếm được khi đánh, không trừ của chủ | Trúc Cơ |
| Độ kiếp cùng chủ | Chủ qua đại cảnh giới thì vũ khí lên phẩm cấp phù hợp | Mỗi lần đột phá |
| Đổi nguyên tố | Dùng nguyên liệu hiếm như Lôi Đình Tinh Thạch, Băng Tinh Thần Ngọc | Kim Đan |
| Ghép phôi | 2–4 phôi, độ thuần cao thì dòng chỉ số ẩn tốt hơn | Chương 2 |
| Khảm linh hồn | Hồn yêu thú cùng nguyên tố với vũ khí thì mở nội tại | Chương 3 |

Hai dòng cuối là hạng mục tài liệu nhóm còn để chờ. Đề xuất: chỉ số ngẫu nhiên nằm trong khoảng ±10% và hiện rõ khoảng đó trước khi rèn, để may rủi không quyết định sức mạnh.

## Căn cứ và thí luyện

Linh Giới Châu là căn cứ riêng, mở dần theo cảnh giới để người mới không bị ngợp.

| Khu | Tác dụng trong game | Mở ở |
| --- | --- | --- |
| Thủy Tinh Cung | Sảnh chính, kho đồ, nâng cấp các khu | Trúc Cơ |
| Linh Dược Điền | Trồng dược liệu luyện đan | Trúc Cơ |
| Cực Lạc Suối | Hồi phục, tăng 10% tu vi trong 30 phút | Kim Đan |
| Cửu Thiên Sơn | Ải đột phá của Thể Tu | Kim Đan |
| Hoan Lạc Hải | Nuôi linh ngư, lấy nguyên liệu | Nguyên Anh |
| Cung Đình Thụ | Linh quả tăng chỉ số vĩnh viễn, tối đa 5% | Hóa Thần |

- **Ngũ Sắc Giới:** đổi linh căn, từ Kim Đan.
- **Chí Tôn Giới:** bế quan khi thoát game, nhận 20% tốc độ tu vi thường, tối đa 8 giờ mỗi ngày, từ Nguyên Anh.
- **Thí Luyện Tháp:** 80 tầng, 10 tầng mỗi cảnh giới, thưởng một lần mỗi tầng.
- **Bất Hủ Thần Tháp:** chỉ vào được khi Tam Tu Đồng Cấp.

Tác dụng của các khu lấy từ tài liệu nhóm. Mốc mở và con số do game đặt.

## Quái và boss

Boss phải thắng bằng né đòn, dù chọn build nào. Mặc đủ bộ mà dính 80% số đòn thì build trung bình chỉ thắng 9%.

| Loại | Sinh lực so với gốc | Công so với gốc | Thời gian hạ | Sinh lực người chơi mất |
| --- | --- | --- | --- | --- |
| Thường | 0,7 | 0,5 | khoảng 4 giây | 4% |
| Tinh anh | 2,4 | 0,9 | khoảng 15 giây | 34% |
| Boss | 15,4 | 1,76 | 50–75 giây tùy build | tùy tay chơi |

### Tỉ lệ thắng boss cùng cấp của 21 kiểu tu

| Dính bao nhiêu đòn | Không có đồ, trung bình (thấp–cao) | Đủ bộ Cực phẩm, trung bình (thấp–cao) |
| --- | --- | --- |
| 20% | 100% (99–100%) | 100% |
| 40% | 49% (31–69%) | 100% (99–100%) |
| 60% | 1% (0–2%) | 86% (64–99%) |
| 80% | 0% | 9% (2–39%) |

**Luật cho boss:** 3 đòn khác nhau, đòn nào cũng hiện vùng đỏ trên đất ít nhất 0,8 giây trước khi đánh, đổi nhịp khi còn 50% sinh lực. Mỗi bản đồ có 3 loại quái thường, 1 tinh anh và 1 boss.

Các tỉ lệ trên là kết quả 400–2.000 trận mô phỏng bằng máy cho mỗi trường hợp, mang 3 bình hồi sinh lực (Tiên tu 4 bình), chưa tính linh căn. Quái thường và tinh anh đo với chỉ số gốc. Khi có bản chơi được phải đo lại bằng người thật.

## Nhiệm vụ và Hệ Thống

Mọi nhiệm vụ đều đi qua giao diện Hệ Thống, vì trong truyện đó là nơi giao việc và phát thưởng.

| Loại | Số lượng bản 1 | Mục đích | Thưởng chính |
| --- | --- | --- | --- |
| Chính tuyến | 40, 5 mỗi cảnh giới | Kể cốt truyện, mở bản đồ | Tu vi, công pháp |
| Hệ Thống giao | 32, 4 mỗi cảnh giới | Thử thách có điều kiện, ví dụ hạ boss không dính đòn | Điểm Hệ Thống |
| Phụ | 32, 4 mỗi cảnh giới | Kể chuyện nhân vật phụ, dạy cơ chế, mở dị thuộc tính | Linh thạch, đồ |
| Hằng ngày | 3 mỗi ngày | Cho người chơi quay lại | Tu vi, nguyên liệu |

**Mục tiêu nhiệm vụ gồm 6 kiểu:** hạ quái, thu thập, nói chuyện, đến nơi, đạt cảnh giới, thắng boss có điều kiện. Ghép sáu kiểu này là đủ cho cả bản 1 mà không phải viết thêm code.

**Điểm Hệ Thống** đổi đồ trong cửa hàng hoặc dùng cho triệu hoán. Triệu hoán hiện rõ tỉ lệ, có mốc chắc chắn ra đồ sau 30 lần, và không bán bằng tiền thật.

**Quà tân thủ** mở ngay khi Hệ Thống kích hoạt: chọn 1 trong 6 vũ khí của bản 1, kèm một công pháp nhập môn.

## Kinh tế

Người chơi nên tiêu khoảng 85% số linh thạch kiếm được trong mỗi cảnh giới. Dư nhiều hơn thì tiền mất giá, dư ít hơn thì phải cày.

| Cảnh giới | Linh thạch mỗi quái | Kiếm được cả cảnh | Nên có chỗ tiêu |
| --- | --- | --- | --- |
| Luyện Khí | 5 | 1.830 | 1.550 |
| Trúc Cơ | 11 | 5.230 | 4.450 |
| Kim Đan | 24 | 14.970 | 12.720 |
| Nguyên Anh | 53 | 42.810 | 36.390 |
| Hóa Thần | 117 | 122.440 | 104.070 |
| Luyện Hư | 258 | 350.170 | 297.640 |
| Hợp Thể | 567 | 1.001.490 | 851.270 |
| Độ Kiếp | 1.247 | 2.864.250 | 2.434.610 |

Một nửa số kiếm được đến từ quái, nửa còn lại từ nhiệm vụ.

**Chỗ tiêu:** đan đột phá và đan hồi phục 40%, rèn đồ 40%, học và nâng chiêu 20%.

Bản 1 chỉ có hai loại tiền là linh thạch và điểm Hệ Thống. **Không làm chợ giữa người chơi**: Điều 57 Nghị định 147/2024 cấm người chơi mua bán vật phẩm ảo với nhau. Thay bằng cửa hàng của game.

## Kiến trúc và dữ liệu

Lõi luật chơi chạy được khi không có trình duyệt. Nhờ vậy chạy thử cân bằng được bằng máy, và máy chủ dùng lại đúng lõi đó. Đã thử ngày 22/12/2026, còn phải sửa để một trận có nhiều nhân vật: xem [13](13-kien-truc-online.md).

*Diagram: Máy chủ và trang game dùng chung một lõi luật chơi (Kiến trúc · nét đứt là phần làm sau)*

Dữ liệu (file JSON) · cảnh giới, vũ khí, quái, · nhiệm vụ, lời thoại · Zod báo lỗi nếu nhập sai\
Lõi luật chơi · TypeScript thuần, có test · sát thương, đột phá, rơi đồ, · nhiệm vụ, túi đồ\
Phaser 4 · bản đồ, hoạt ảnh, âm thanh, · điều khiển, giao diện\
Lưu game · chơi thử: trên máy người chơi · có tài khoản: Supabase, từ O02\
Máy chủ Colyseus · từ O06, chạy lại lõi này · để chống hack

| File | Chứa gì | Ai sửa |
| --- | --- | --- |
| `realms.json` | Cảnh giới, chỉ số, tu vi, tỉ lệ đột phá | Người cân bằng |
| `weapons.json`, `skills.json` | Vũ khí, chiêu, hệ số, hồi chiêu | Người cân bằng |
| `arts.json` | Công pháp, thuộc tính, phẩm cấp | Nhóm nội dung |
| `enemies.json`, `drops.json` | Quái, boss, đồ rơi | Người cân bằng |
| `quests.json` | Nhiệm vụ, điều kiện, thưởng | Nhóm nội dung |
| `story/*.ink` | Lời thoại có rẽ nhánh | Nhóm nội dung, tác giả duyệt |
| `maps/*.tmj` | Bản đồ vẽ bằng Tiled | Họa sĩ |
| paths.json, origins.json | Đại đạo, hợp đạo, xuất thân, bản thể yêu tu | Người cân bằng |
| elements.json, reactions.json | Thuộc tính, phản ứng, tương khắc, cây kỹ năng | Người cân bằng |
| items.json, forge.json, base.json | Trang bị, vũ khí có tên, rèn đúc, bản mệnh, căn cứ | Nhóm nội dung, người cân bằng |

Một nhiệm vụ trong `quests.json`, nội dung chỉ để làm mẫu:

```
{
  "id": "ht_001",
  "loai": "he_thong",
  "ten": "Bước đầu tu hành",
  "can": { "canhGioi": 1, "ky": 1 },
  "mucTieu": [
    { "kieu": "ha_quai", "id": "soi_rung", "soLuong": 10 }
  ],
  "thuong": { "tuVi": 100, "linhThach": 50, "diemHeThong": 1 },
  "tiepTheo": "ht_002"
}
```

## Asset dùng được

Bản thử nên dùng Ninja Adventure làm bộ chính: đủ nhân vật, quái, boss, bản đồ, nhạc trong một phong cách, giấy phép CC0 dùng thoải mái. Hình riêng của truyện thay vào sau.

| Gói | Có gì | Giấy phép | Dùng vào đâu |
| --- | --- | --- | --- |
| [Jade Pass](https://github.com/Wanghl-WHU/JadePass-Godot) | 302 hình tiên hiệp nhìn từ trên: 8 nhân vật có dáng đánh, 5 boss, quái, phép, nhà, cây, biểu tượng | MIT, phải kèm thông báo bản quyền | Bộ hình chính của bản thử hiện tại. Tác giả ghi hình vẽ có AI hỗ trợ |
| [game-assets (psy88620)](https://github.com/psy88620/game-assets) | Hơn 40 âm thanh, trong đó có mẫu thu thật của Kenney; hình 32x32 kiểu phương Tây | CC0 | Âm thanh của bản thử hiện tại |
| [Ninja Adventure](https://pixel-boy.itch.io/ninja-adventure-asset-pack) | Hơn 50 nhân vật, hơn 30 quái, 9 boss, bản đồ 16x16, 37 bài nhạc, hơn 100 âm thanh | CC0 | Dự phòng: quái, nhạc, hiệu ứng |
| [Xianxia Pixel Pack](https://willyee.itch.io/xianxia-pixel-pack) | 24 hiệu ứng chiêu, 30 chân dung, 36 biểu tượng vũ khí, 3 boss | CC0 | Hiệu ứng, chân dung, biểu tượng. Nhân vật vẽ góc nhìn ngang nên không hợp bản đồ nhìn từ trên. Hình tạo bằng AI |
| [Kenney RPG Audio](https://kenney.nl/assets/rpg-audio) | 50 âm thanh | CC0 | Tiếng nhặt đồ, mở túi, bước chân |
| [LPC Character Generator](https://github.com/LiberatedPixelCup/Universal-LPC-Spritesheet-Character-Generator) | Ghép nhân vật từ nhiều lớp quần áo, tóc | Mỗi phần một loại: CC0, CC-BY, CC-BY-SA, OGA-BY, GPL | Nhân vật phụ. Phải ghi tên từng tác giả; phần CC-BY-SA và GPL buộc chia sẻ lại hình đã sửa |
| [Jianghu: Immortal Peaks](https://infreak.itch.io/jianghu-immortal-peaks/devlog/1808731/immortal-peaks-is-out) | 217 ô địa hình, 10 công trình, 139 biểu tượng tu luyện, giao diện; 32x32 và 16x16 | Chưa xác nhận, giá gốc 9,99 USD | Hợp chủ đề nhất. Đọc giấy phép trước khi mua |
| [Xianxia Pixel UI Pack](https://ruins0707.itch.io/xianxia-pixel-ui) | 39 hình giao diện: khung thoại, thanh máu, ô đồ | Kết quả tìm kiếm ghi miễn phí cho cả thương mại, chưa mở được trang để xác nhận | Giao diện |

Mỗi gói tải về ghi một dòng vào `CREDITS.md`: tên, link, giấy phép, ngày tải. Không lấy hình từ Bát Hoang Lục, vì điều khoản của game đó cấm sao chép.

## Mã nguồn mở và skill hỗ trợ

Dùng Phaser 4, vì bản này đã phát hành chính thức và repo có sẵn 33 skill cho AI lập trình.

### Thư viện và khung mẫu

Tất cả đều dùng giấy phép MIT, phiên bản kiểm tra trên npm ngày 21/12/2026.

| Tên | Phiên bản | Dùng làm gì | Khi nào |
| --- | --- | --- | --- |
| [Phaser](https://github.com/phaserjs/phaser) | 4.3.0 | Khung game | Ngay |
| [template-vite-ts](https://github.com/phaserjs/template-vite-ts) | mẫu chính chủ | Khởi tạo dự án Phaser, Vite, TypeScript | Ngay |
| [Zod](https://www.npmjs.com/package/zod) | 4.6.7 | Kiểm tra file dữ liệu | Ngay |
| [inkjs](https://www.npmjs.com/package/inkjs) | 2.4.0 | Chạy lời thoại rẽ nhánh | Bản 1 |
| [EasyStar.js](https://www.npmjs.com/package/easystarjs) | 0.4.4 | Quái tìm đường | Bản 1 |
| [Colyseus](https://www.npmjs.com/package/colyseus) | 0.18.12 | Máy chủ nhiều người chơi | Giai đoạn 4 |
| [ts-online-game-template](https://github.com/ASteinheiser/ts-online-game-template) | mẫu tham khảo | Cách ghép Phaser với Colyseus, máy chủ tính toàn bộ | Giai đoạn 4 |

### Skill cho Claude Code và Antigravity

| Nguồn | Skill cần lấy | Giúp việc gì |
| --- | --- | --- |
| [Phaser, thư mục skills](https://github.com/phaserjs/phaser/tree/master/skills) | `phaser4-core`, `scenes`, `tilemaps`, `physics-arcade`, `animations`, `input-keyboard-mouse-touch`, `particles` | Viết đúng cú pháp Phaser 4 |
| [awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills), Apache-2.0 | `rpg` | Chỉ số, trang bị, nhiệm vụ |
| Cùng bộ | `save-systems`, `dialogue-systems` | Lưu game nhiều phiên bản, lời thoại |
| Cùng bộ | `game-ai`, `game-feel`, `level-design` | Quái, cảm giác đánh, bố cục bản đồ |
| Cùng bộ | `web-game-playtest` | Chạy thử game trên trình duyệt |

Claude Code đọc skill ở `.claude/skills/`, Antigravity đọc ở `.agents/skills/`. Bộ gamedev viết theo Phaser 4.2.1 còn npm đã là 4.3.0, nên khi hai bên khác nhau thì theo skill của Phaser. Đây là hướng dẫn mà AI sẽ làm theo, vì vậy đọc qua từng file trước khi cài.

## Thứ tự làm

**Đổi ngày 22/12/2026:** phần online làm trước, thứ tự đang chạy nằm ở [08](08-lo-trinh-backlog.md). Bảng dưới là kế hoạch cũ, giữ lại để tra nội dung từng giai đoạn.

Chỉ sang giai đoạn sau khi giai đoạn trước đạt điều kiện ở cột cuối.

| Giai đoạn | Làm gì | Xong khi |
| --- | --- | --- |
| 1. Bản thử | 1 bản đồ, Kiếm và Trượng, 3 đại đạo mỗi đường 1 chiêu, linh căn Hỏa và Thủy, 3 quái, 1 boss, 1 lần Thiên Kiếp, lưu game | 5 người chơi thử và muốn chơi lại |
| 2a. Bản 1, chương 1 | Luyện Khí tới Kim Đan, Tiên tu và Ma tu, 6 vũ khí, ngũ hành, Băng, Phong, Lôi, vũ khí bản mệnh, 4 bản đồ | Người mới chơi hết Luyện Khí không cần hướng dẫn |
| 2b. Bản 1, chương 2 | Nguyên Anh và Hóa Thần, Quang, Ám, Dị Hỏa, Dị Mộc, ghép phôi, đủ các khu căn cứ, thêm 3 bản đồ | Người chơi chương 1 quay lại chơi tiếp |
| 2c. Bản 1, chương 3 | Luyện Hư tới Độ Kiếp, Không Gian, Thời Gian, khảm linh hồn, trận Thiên Kiếp cuối, thêm 3 bản đồ | Có người đi hết Độ Kiếp |
| 3. Bản 2, online nhẹ | Yêu tu, 6 vũ khí còn lại, tài khoản, lưu đám mây, bảng xếp hạng | Có người chơi đều mỗi tuần |
| 4. Nhiều người chơi | Máy chủ chung, tổ đội, tông môn | Đã rõ thủ tục cấp phép G1 |

### Việc nhóm cần cung cấp

- [ ] Văn bản đồng ý của tác giả: phạm vi, nền tảng, donate, người duyệt
- [ ] Tác giả duyệt cột “Trong truyện” và thang cảnh giới đầy đủ, gồm cả thang của Hồn Tu và luật ma tu, yêu tu
- [ ] Chọn đoạn truyện làm bản 1, có mở đầu, cao trào và trùm cuối
- [ ] Danh sách tên công pháp, võ kỹ, pháp bảo, yêu thú trong đoạn đó
- [ ] Người viết lời thoại và họa sĩ vẽ nhân vật chính

### Câu hỏi cho tác giả từ hai tài liệu

- [ ] Việt Long Tinh gồm những đại lục nào, mỗi đại lục có cảnh vật và thế lực gì?
- [ ] Tài liệu ghi ngũ hành dùng cho giai đoạn “Linh Cảnh → Tiên Ma”, còn thang tu vi bắt đầu từ Luyện Khí. Linh Cảnh nằm ở đâu?
- [ ] Dị thuộc tính nào có được trước Độ Kiếp, và có bằng cách nào?
- [ ] Quang thuộc nhánh kỹ năng nào?
- [ ] Vũ khí có tên nào xuất hiện trước Độ Kiếp, phẩm cấp từng món là gì?
- [ ] Băng và Thời Không kết hợp với thuộc tính nào, ra hiệu ứng gì? Đây là phần bị cắt chữ trong tài liệu PDF.

## Nguồn

- Cảnh giới, thể tu, yêu thú, phẩm cấp: [Gaming.vn](https://gaming.vn/canh-gioi-con-duong-ba-chu/)
- Ba đại đạo, Hệ Thống giao nhiệm vụ: [Thaudiotruyen](https://thaudiotruyen.com/con-duong-ba-chu/)
- Linh Giới Châu, triệu hoán: đoạn trích kết quả tìm kiếm của [Truyenaudiocv](https://truyenaudiocv.org/con-duong-ba-chu), chưa mở cả trang
- Thánh Cảnh, Đạo Cảnh: đoạn trích kết quả tìm kiếm của [wiki độc giả](https://conduongbachu-akaytruyen.fandom.com/vi/wiki/H%E1%BB%87_Th%E1%BB%91ng_Tu_Luy%E1%BB%87n), trang này không mở được
- Cấm sao chép hình: [Điều khoản Bát Hoang Lục](https://bathoangluc.online/dieu-khoan.html)
- Mọi con số cân bằng: thiết kế riêng cho game này, chạy thử bằng mô phỏng ngày 21/12/2026

* Linh căn, dị thuộc tính, tam tu: tài liệu nhóm “Hệ Thống Linh Căn & Dị Thuộc Tính”, nhận ngày 22/12/2026
* Phẩm cấp, vũ khí, pháp bảo, căn cứ, bản mệnh: tài liệu nhóm “Hệ Thống Vũ Khí, Pháp Bảo & Rèn Đúc”, nhận ngày 22/12/2026
* Số liệu tới Độ Kiếp và 12 loại vũ khí: tính và mô phỏng lại ngày 22/12/2026
