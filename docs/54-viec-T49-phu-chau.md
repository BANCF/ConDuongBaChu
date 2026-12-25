# T49: Thượng Không Phù Châu, vùng đất cho Nguyên Anh

**Trạng thái: chờ duyệt (25/12/2026).** Claude tự đề ra. Lên Nguyên Anh thì năm khu Hiểm Địa Tứ Lục đã cày hết, chỗ còn lại chỉ có tháp và Vấn Kiếp Đài. Thầy muốn thế giới hoành tráng, mở rộng map ([42](42-viec-T35-the-gioi-lon.md) mục "Còn lại").

## Người chơi thấy gì

Trên trời Việt Long Tinh có một vùng đảo trôi trên biển mây. Cổng vào ở hai nơi: thuyền mây ở Đoạn Lộ Dịch Trạm và bậc đá ở đảo đầu tiên của Cửu Tiêu Tuyết Đỉnh. Cần Nguyên Anh Sơ kỳ.

| Khu | Kiểu | Địa hình |
| --- | --- | --- |
| Vân Hải Độ | Trạm nghỉ an toàn: lò rèn, Tàng Kinh Các, Đa Bảo Các, linh tuyền, Truyền Tống Trận | Bến gỗ ở mép mây, thuyền túi gió neo sát bờ, cối xay gió, dây diều giăng khắp phố |
| Phi Bộc Phù Điền | Nguyên Anh Sơ kỳ | Ruộng bậc thang trên năm đảo, thác nước đổ khỏi mép đảo rồi tan thành mây |
| Trụy Tinh Cổ Điện | Nguyên Anh Trung kỳ | Cung điện ngọc trắng vỡ làm nhiều mảnh, mảnh nào cũng tự trôi |
| Lôi Trì Vân Uyên | Nguyên Anh Hậu kỳ | Đảo đá đen giữa mây giông, hồ sét, cột thu lôi cũ |
| Đoạn Tinh Nhai | Khu hiểm, Viên mãn | Rìa đảo cao nhất, trời đêm, bụi sao trôi ngang chân |

- **Cột gió**, địa hình mới: bước vào vòng gió xoáy trên mặt đất thì bị hất bay sang đảo khác. Đây là lối tắt; cầu dây vẫn nối đủ mọi đảo nên không biết cột gió vẫn đi hết khu. Đang bay thì không trúng đòn và không ra chiêu được. Đáp xuống có vòng gió đẩy quái quanh đó ra.
- **Mỗi khu ba loài quái mới và một chúa vùng.** Sáu dáng vẽ mới: linh dương sừng mây, diều thành yêu, sứa mây, chim sét, khôi lỗi ngọc, bướm sao.
- **Hai đòn mới của chúa vùng**, đều báo trước ít nhất 0,85 giây: `giat` thả ba dải dây dài quét ngang sân, chừa khe để đứng; `sao` rơi thành hàng nối nhau đuổi theo hướng người chạy, đổi hướng thì thoát.
- **Chương bốn:** sáu việc chính `tk1` tới `tk6`, ba việc phụ.

## Chuyện

Khâu xong khe trời thì sợi chỉ kéo căng, mà trời thì liền một tấm: chỗ này căng, chỗ khác chùng. Đảo trên biển mây bắt đầu hạ thấp dần. Người ở Vân Hải Độ sống bằng nghề kéo đảo: buộc đảo vào diều, thả diều lên cho gió nâng. Giờ gió đứng, diều rơi, mà diều rơi lâu ngày thì thành yêu.

Người chơi đi tìm vì sao gió đứng. Trụy Tinh Cổ Điện có bản đồ gió khắc trên sàn. Lôi Trì giữ ngọn lửa mồi cho bốn ngọn đèn gió. Trên Đoạn Tinh Nhai có một con bướm sao rất lớn làm tổ ngay trên sợi chỉ khâu, vì cả vòm trời chỉ có chỗ đó còn ấm hơi người. Nó nặng nên trời võng xuống. Nó không ác. Thắp đủ bốn đèn thì nó theo đèn mà đi, chỉ nới ra, gió về, đảo nổi lên.

Tên và người mới ghi ở [09](09-noi-dung-truyen.md); tất cả đã dò trong truyện, không trùng.

## Yêu thú

| Khu | Loài thường | Chúa vùng |
| --- | --- | --- |
| Phi Bộc Phù Điền | Vân Giác Linh Dương, Đoạn Tuyến Phong Diên, Vân Điền Đường Lang | Bách Vĩ Diên Vương: hệ phong, `giat`, `theo`, `quet` |
| Trụy Tinh Cổ Điện | Bạch Ngọc Khôi Lỗi, Vân Thủy Mẫu, Lạc Điện Cổ Kính | Thủ Điện Ngọc Tướng: hệ kim, `tu`, `xoay`, `dam`, `quet` |
| Lôi Trì Vân Uyên | Lôi Vũ Điểu, Lôi Trì Điện Xà, Lôi Bộc Thạch Nhân | Cửu Khúc Lôi Man: hệ lôi, `luoi`, `sao`, `gom`, `theo` |
| Đoạn Tinh Nhai | Tinh Trần Dạ Nga, Tinh Vẫn Thạch Vệ, Tinh Nhai Ảnh Khách | Tinh Dực Nga Mẫu: hệ băng, `sao`, `mua`, `giat`, `hoa` |

## Phải làm

1. `RegionId` thêm `'troi'`, không phải quê (`HomeRegion` loại ra), một `Land` tên `SKY` như `MIDDLE`. Khác `'giua'` ở chỗ không bao giờ đóng: vùng giữa bị chiếm thì trên này vẫn vào được, việc vẫn làm được.
2. Năm khu vẽ bằng `cong-cu/hinh/khu_phu_chau.py`, vật mới ở `ve_phu_chau.py`, quái mới ở `ve_quai_troi.py`.
3. `src/data/quai-nguyen-anh.ts`, `do-giam-nguyen-anh.ts`, bốn mục trong `chua-vung.ts`, tạp vật.
4. `src/core/cot-gio.ts`: cột gió. `Zone.gio` là danh sách cặp đi, tới.
5. Chương bốn ở `src/data/the-gioi/chuong-hai/phu-chau.ts`.
6. Tranh gần của vùng trên thẻ Thế giới, chấm và đường mòn.

## Không làm

- Không đổi số của khu cũ. Không thêm ô lưu mới nếu không bắt buộc.
- Không lấy hình hay tên khu của game khác.

## Nghiệm thu

- `luat/dai-luc`, `luat/chua-vung`, `luat/nhiem-vu`, `luat/thoai`: tính cả vùng mới.
- `luat/phu-chau`: cổng cần Nguyên Anh; cột gió đưa đúng chỗ, không rơi ra ngoài đảo, đang bay không trúng đòn; đi bộ vẫn tới được mọi chỗ; chương bốn nối đúng.
- `can-bang/vung-nguyen-anh`: người Nguyên Anh cày được, chúa vùng không quá dễ hay quá khó.
- `hinh/phu-chau`: chụp năm khu, cột gió, thẻ Thế giới ở ba cỡ màn.
- Cả `public/assets` vẫn dưới 40 MB.

## Số đo

Đo 25/12/2026 bằng `can-bang/vung-nguyen-anh`, người cùng cảnh giới, máy tự đánh.

| Khu | Hạ mỗi phút, kiếm / trượng | Mất sinh lực mỗi giây | Chúa vùng trụ được, kiếm / trượng | Mất bao nhiêu lần thanh máu cả trận | Đứng yên 25 giây |
| --- | --- | --- | --- | --- | --- |
| Phi Bộc Phù Điền | 43 / 43 | 0,4% / 0 | 36 / 33 giây | 0,6 / 0,6 | 1,2 / 1,8 |
| Trụy Tinh Cổ Điện | 45 / 19 | 0,2% / 6% | 48 / 47 giây | 1,3 / 0,9 | 1,1 / 1,6 |
| Lôi Trì Vân Uyên | 32 / 40 | 1,3% / 0,1% | 38 / 34 giây | 0,6 / 1,7 | 1,5 / 2,3 |
| Đoạn Tinh Nhai | 40 / 33 | 2,5% / 0,8% | 46 / 46 giây | 1,2 / 1,3 | 1,5 / 2,1 |

Khung giống Hiểm Địa Tứ Lục: 15 tới 90 con mỗi phút (khu hiểm từ 10), chúa vùng trụ 20 tới 150 giây, đứng yên 25 giây thì gục. Lần đầu Diên Vương và Lôi Man gục sau hơn 20 giây nên đã tăng sinh lực 34 lên 52 và 36 lên 54.

**Dung lượng:** năm nền mới 2,6 MB, cả `public/assets` 39,9 MB, sát trần 40 MB. Mây lúc đầu có lớp chấm hạt, bỏ đi thì nhẹ 0,56 MB mà nhìn sạch hơn. Khu kế tiếp chắc chắn phải nâng trần hoặc đổi cách làm nền, xem mục dưới.

## Để dành, chờ thầy

- Trần dung lượng: đang 39,9 trên 40 MB. Muốn mở thêm vùng cho Hóa Thần thì hoặc nâng trần lên 50 MB (người chơi vẫn chỉ tải khu đang đứng, không nặng thêm lúc mở game), hoặc vẽ nền bằng ô ghép.
