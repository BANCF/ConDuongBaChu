# T24: mở ba đại lục U Nguyên, Hoàng Sa, Hải Châu

Thầy giao 24/12/2026: "Mở thêm các map luôn đi". Bản thiết kế gốc ở [32](32-mo-rong-the-gioi.md); file này ghi cái đã làm, cách làm thêm khu mới và các số đã chốt. Làm từng đại lục, xong đại lục nào gộp đại lục đó.

| Đợt | Đại lục | Trạng thái |
| --- | --- | --- |
| 0 | Hàn Vụ Lâm, Tuyết Vực Kiếm Trủng (Băng Thiên) | Xong 24/12 |
| 1 | U Nguyên, thẻ Thế giới, Truyền Tống Trận | Xong 24/12 |
| 2 | Hoàng Sa | Xong 24/12 |
| 3 | Hải Châu | Xong 24/12 |
| 4 | Sáu bí cảnh còn lại | Chưa làm |

## 1. Người chơi thấy gì

- Chọn đại lục nào lúc tạo nhân vật thì bắt đầu ở khu 1 của đại lục đó. Gục ở đâu thì tỉnh ở khu 1 của đại lục đang đứng.
- Khu 1 đại lục nào cũng đủ thợ rèn (nhận vũ khí, Lò rèn), Tàng Kinh Các, Đa Bảo Các, chỗ thiền nhanh gấp đôi, Truyền Tống Trận.
- Phím M có hai thẻ: Khu này và Thế giới. Thẻ Thế giới là tranh bốn đại lục, bấm một khu thì hiện cảnh giới, yêu thú, địa hình nguy hiểm, có trận hay không.
- Mỗi đại lục có một linh thú giữ khu 4, lần đầu hạ được chắc chắn rơi bí kíp riêng của nó.

## 2. Các khu

| Mã | Tên | Cảnh | Yêu thú | Cảnh giới |
| --- | --- | --- | --- | --- |
| `un_trai` | Đăng Hỏa Trại | Trại gỗ giữa rừng đêm, đèn lồng, chợ đêm, hàng rào trúc | Đường Lang ngoài rào | Sơ kỳ |
| `un_truc` | Thanh Lam Trúc Hải | Rừng trúc, suối chia đôi khu, hai cầu gỗ | Đường Lang, Trúc Mộc Tinh, Trúc Ảnh Linh Hồ, tinh anh Đường Lang Vương | Sơ kỳ, Trung kỳ |
| `un_moc` | Cổ Mộc Khư | Tối, mười hai cổ thụ khổng lồ, rễ nổi, nấm sáng, tế đàn đổ | Quỷ Diện Đăng, Bích Lân Ngô Công, Cổ Mộc Yêu | Hậu kỳ |
| `un_dam` | Thương Long Đàm | Đài đá giữa đầm sâu, thác đổ phía bắc | Thanh Lam Thương Long | Viên mãn |
| `un_chieu` | Mê Vụ Chiểu (khu phụ) | Đầm sương, tầm nhìn ngắn, tám vũng độc | Vụ Chiểu U Hồn, Ngô Công, Trạch Lâm Nê Viên, Cổ Mộc Yêu | Hậu kỳ |
| `hs_tran` | Nguyệt Tuyền Trấn | Trấn ôm hồ trăng khuyết, dừa, chợ lều, trại đoàn buôn, tường thành | Dung Giáp Hạt ngoài tường | Sơ kỳ |
| `hs_coc` | Xích Sa Viêm Cốc | Cát đỏ, sông lửa chia đôi khu, hai cầu, tám chỗ đất cháy | Dung Giáp Hạt, Xích Diện La Sát, Sa Mạc Cuồng Lang, tinh anh Xích Giáp Hạt Vương | Sơ kỳ, Trung kỳ |
| `hs_thanh` | Trầm Sa Cổ Thành | Thành cổ vùi nửa trong cát lúc chiều tà, tháp giữa thành, tám chỗ cát lún | Hỏa Diện Đăng, Trầm Sa Thi Binh, Cổ Thành Thạch Vệ | Hậu kỳ |
| `hs_dai` | Chu Tước Đài | Đài đá nung giữa biển lửa, một cầu dẫn vào, chim lửa khắc trên sân | Xích Sa Chu Tước | Viên mãn |
| `hs_thach` | Phong Thực Thạch Lâm (khu phụ) | Rừng cột đá gió mài, bóng dài, sáu lốc cát đi lại | Sa Mạc Cuồng Lang, Phong Thực Sa Yêu, Dung Giáp Hạt, Xích Diện La Sát | Trung kỳ |
| `hc_thon` | Vọng Triều Ngư Thôn | Làng chài hoa đào sát biển, ba bến thuyền, chợ cá, sào phơi lưới, hải đăng | Thiết Giáp Trư ngoài làng | Sơ kỳ |
| `hc_van` | Thương Lãng Vân Đảo | Bảy hòn đảo nối nhau bằng mười cầu ván, thuyền neo quanh đảo | Thiết Giáp Trư, Tử Hải Chương Yêu, tinh anh Thâm Hải Chương Vương | Sơ kỳ, Trung kỳ |
| `hc_loan` | Trầm Chu Loan | Vịnh xác thuyền lúc chạng vạng, chín bãi triều lún chân, bến đò | U Minh Cương Thi, Tử Hải Chương Yêu, Thủy Kính Yêu | Hậu kỳ |
| `hc_tieu` | Huyền Vũ Tiều | Rạn đá khắc mai rùa giữa biển, sóng vỗ bốn bề, một cầu dẫn vào | Thương Lãng Huyền Vũ | Viên mãn |
| `hc_dao` | Lưu Huỳnh Tiêu Đảo (khu phụ, đi đò từ Trầm Chu Loan) | Đảo núi lửa cát đen, hồ dung nham, vân lưu huỳnh vàng, tám chỗ đất cháy | Dung Nham Thạch Quái, Lưu Huỳnh Hỏa Hồ, Thiết Giáp Trư, Tử Hải Chương Yêu | Hậu kỳ |

## 3. Địa hình nguy hiểm

Trường `bay` của khu, luật ở `src/core/bay.ts`, hình ở `src/render/dia-hinh.ts`. Chỉ tác động lên người chơi. Nửa giây một nhịp, không bao giờ làm gục hẳn. Đang lướt né thì không dính. Lần đầu giẫm vào thì có dòng nhắc.

| Mã | Tên | Mất máu mỗi nhịp | Tốc chạy còn |
| --- | --- | --- | --- |
| `doc` | Vũng độc | 2,5% | 82% |
| `lun` | Cát lún | 0 | 50% |
| `loc` | Lốc cát | 2% | 80% |
| `lua` | Đất cháy | 3,5% | 95% |

Lốc cát đi qua đi lại quanh chỗ của nó theo trường `di`, đứng trong thì bị cuốn văng ra. Linh thú cũng để lại vệt lửa tạm bằng `addFire`, tự tắt sau vài giây. Vừa trúng đòn thì địa hình không trừ thêm máu cho tới khi hết lúc bất tử.

## 4. Truyền Tống Trận

- Khu 1 và khu 3 mỗi đại lục có một trận. Đi vào trận là trận nhớ mình, lưu vào `progress.tran` (bản lưu version 8).
- Đứng trong trận nhấn E để mở thẻ Thế giới, chọn trận kia rồi dịch chuyển.
- Trong một đại lục: miễn phí, trận kia phải đã nhớ mình.
- Sang đại lục khác: tới thẳng khu 1, tốn 50 hạ phẩm linh thạch (`CROSS_COST`), cần Luyện Khí Trung kỳ (`CROSS_NEED`). Bản thiết kế cũ ghi Trúc Cơ, nhưng khu Trúc Cơ chưa có nên để vậy thì chưa ai sang được. Tự đặt, thầy đổi ở `src/data/gia.ts`.
- Vừa giao chiến trong 5 giây thì không dịch chuyển được.

## 5. Linh thú

Bảng đòn ở `src/data/linh-thu.ts`, đòn viết ở `src/core/linh-thu-don.ts`, trình tự ở `src/core/linh-thu.ts`. Ba giai đoạn (dưới 65% và dưới 30% sinh lực). Đòn nào cũng báo vùng đỏ trước ít nhất 0,85 giây; một phát không lấy quá 35% sinh lực đầy.

Khung số đo (`can-bang/linh-thu.test.ts`, 18 bộ nhân vật Viên mãn không trang bị): bot không né thắng dưới 20%, bot biết né trễ 0,25 giây thắng 55 tới 95%, trận trung vị 1,5 tới 4,5 phút.

| Linh thú | Sinh lực, công | Không né | Biết né | Trung vị | Bí kíp, thần thông |
| --- | --- | --- | --- | --- | --- |
| Hàn Uyên Bạch Hổ (T20) | xem [30](30-viec-T20-map-song-dong.md) | 8% | 78% | 213 giây | Bạch Hổ |
| Thanh Lam Thương Long | 19500, 80 | 0% | 67% | 191 giây | Thương Long Trường Sinh Quyết, Thương Long Xuất Đàm |
| Xích Sa Chu Tước | 19000, 80 | 0% | 67% | 200 giây | Chu Tước Niết Bàn Kinh, Chu Tước Hạ Phàm |
| Thương Lãng Huyền Vũ | 20000, 76 | 6% | 72% | 232 giây | Huyền Vũ Trấn Hải Công, Huyền Vũ Trấn Hải |

## 6. Thêm một đại lục hay một khu

1. Viết hàm khu trong `cong-cu/hinh/khu_<đại lục>.py`: màu đất, nước, đường, nhà, người, bãi quái, cổng. `khu_moi.py` vẽ nền, rải cây, kiểm đi thông rồi ghi thẳng `src/data/the-gioi/<đại lục>/<khu>.ts`. Không sửa tay file sinh ra.
2. `python cong-cu/hinh/khu_moi.py <mã khu> --xem` để xem thử, bỏ `--xem` để ghi vào kho. Mỗi khu mất khoảng 30 giây, chạy nhiều khu song song được.
3. Vật mới vẽ trong `ve_vat.py`, chạy `dong-goi-atlas.py`.
4. Khai khu vào `src/data/the-gioi/dai-luc.ts` (`ZONES`, `CONTINENTS`), người vào `nguoi.ts`, quái vào `quai.ts` và `tap-vat.ts`, vị trí trên tranh vào `ban-do.ts`, mở vùng ở `regions.ts`.
5. Bài kiểm `luat/dai-luc.test.ts` tự chạy cho mọi đại lục trong bảng: đi bộ tới được mọi chỗ, đường không bị chắn, bãi quái xa cổng, khu 1 đủ dịch vụ, tên có trong docs/09.

## 7. Nghiệm thu

- [x] Đi bộ từ khu 1 tới được mọi khu, mọi người, mọi bãi quái.
- [x] Nhân vật mới chọn đại lục nào thì vào khu 1 của đại lục đó, nhận vũ khí được.
- [x] Thẻ Thế giới và nút dịch chuyển dùng được trên máy tính, điện thoại ngang, điện thoại dọc.
- [x] Nền nạp trong bộ nhớ tối đa hai khu, mỗi nền dưới 1,2 MB.
- [x] Trận linh thú nằm trong khung số ở mục 5.
- [ ] Đo khung hình trên máy thật ở khu đông nhất (máy kiểm vẽ bằng phần mềm nên không đo được).
