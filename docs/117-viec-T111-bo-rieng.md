# 117. Việc T111: Bộ riêng cho mười sáu dạng binh khí mới

**Trạng thái: chờ duyệt.** Thầy giao 28/12/2026: quạt, lưỡi hái và các binh khí mới đang dùng chung chiêu, công pháp với sáu vũ khí gốc, phải có hẳn bộ của mình.

## 1. Một bộ gồm những gì

| Phần | Số lượng mỗi dạng | Ghi chú |
| --- | --- | --- |
| Chiêu tự lĩnh ngộ | 5: khởi, nối Linh, nối Thể, nối Hồn, hợp | Mở theo thuần thục như vũ khí gốc |
| Vũ kỹ học từ sách | 4: Huyền (g 6), Địa (g 10), Thiên (g 14), Linh (g 18) | Có hai ý cảnh mỗi quyển |
| Khí ấn | 1 | Nơi đặt, hình và tác dụng riêng |
| Công pháp | 2: Địa (g 10), Linh (g 17) | Thần thông chỉ vận khi cầm đúng dạng |
| Thuần thục | riêng | Chưa luyện lần nào thì khởi đầu bằng căn cơ của loại gốc, hạ con quái đầu tiên là tách hẳn |
| Vũ khí | 5 món mỗi dạng đã có từ T87 (docs/95) | Nút đánh và nút đổi vũ khí mang hình đúng món đang mặc |

Thế cầm, tầm đánh, hộ thể vẫn theo loại gốc vì đã cân ở T45, T104.

## 2. Bốn đợt

| Đợt | Dạng | Trạng thái |
| --- | --- | --- |
| 1 | Phiến, Liêm, Cầm, Phất trần | xong, chờ thầy xem |
| 2 | Trảo, Hoàn, Nỏ, Phi đao | xong, chờ thầy xem |
| 3 | Song kiếm, Trọng kiếm, Nhuyễn kiếm, Loan đao | đang làm |
| 4 | Phủ, Côn, Kích, Đinh ba | chưa |

Dạng chưa tới lượt vẫn dùng bộ của loại gốc, không hỏng gì.

## 3. Phần mã

- `src/types-binh.ts`: `BoId` là loại vũ khí gốc hoặc dạng. `src/data/bo-binh.ts`: tiền tố mã chiêu (`BO_PRE`, đã vào bản lưu, không đổi) và `BO_RIENG` liệt kê dạng đã có bộ.
- `src/core/bo-binh.ts`: `boCam()` bộ đang cầm, `boCua(k)` chiêu thuộc bộ nào, `meCua(b)` loại gốc, `boTen`, `anCua`, `anKieu`.
- Nội dung từng bộ: `src/data/bo/<tiền tố>.ts`, `src/skills/bo/<tiền tố>.ts`, `src/skills/bo/<tiền tố>-phap.ts`; khí ấn ở `src/combat/an-bo.ts`, `src/render/an-bo.ts`.
- Bản lưu không lên số: thuần thục và ô chiêu nhận thêm khóa là mã dạng.
- Bài kiểm: `cong-cu/test/luat/bo-binh.test.ts` chạy cho mọi dạng có tên trong `BO_RIENG`.

## 4. Thiết kế Đợt 1: 36 chiêu và 8 công pháp (Phiến, Liêm, Cầm, Phất trần)

### 4.1. Phiến (`phien`, khí ấn: Mắt Gió, đặt trên sân)

Mắt Gió là xoáy nhỏ hút nhẹ quái gần; chiêu quạt thổi qua đẩy Mắt Gió bay theo hướng quạt cắt quái dọc đường; hai Mắt Gió chạm nhau nhập thành lốc lớn hơn.

| Mã | Tên | Bậc | Hồi / MP | Dáng chiêu & hình chính | Cách dùng khéo (+40 tới 45%) |
| --- | --- | --- | --- | --- | --- |
| `phien_k` | Khởi Phong Triển Phiến | Lĩnh ngộ (khởi) | 5s / 18 | Phất đôi cánh gió chéo rải 3 Mắt Gió hình tam giác, lá bụi cuốn theo | Mắt Gió mới chạm ấn cũ nhập lốc mạnh thêm 40% |
| `phien_linh` | Tống Phong Du Vân | Lĩnh ngộ (Linh) | 6,5s / 24 | Luồng gió hẹp đẩy mọi Mắt Gió trước mặt bay vút cắt xuyên bầy | Đẩy từ 2 Mắt Gió cùng lượt mạnh thêm 42% |
| `phien_the` | Thanh Phong Hồi Vệ | Lĩnh ngộ (Thể) | 7,5s / 22 | Xoay màn gió quanh thân khoác khiên 12%, thổi bạt đạn địch và đẩy Mắt Gió ra ngoài | Thổi bạt đạn địch hoặc đẩy Mắt Gió gần thân mạnh thêm 42% |
| `phien_hon` | Hấp Phong Nhiếp Ảnh | Lĩnh ngộ (Hồn) | 7,5s / 24 | Xoáy tâm hút quái và mọi Mắt Gió ép tụ vào giữa làm chậm mạnh | Kéo nhập từ 2 Mắt Gió tại tâm mạnh thêm 44% |
| `phien_h` | Bát Phong Quyển Địa | Lĩnh ngộ (Hợp) | 15s / 40 | Tiêu hết Mắt Gió (từ 3 ấn) dựng đại long quyển cắt nhiều nhịp rồi bung nổ lá bụi | Có từ 4 Mắt Gió hoặc lốc đã nhập mạnh thêm 42% |
| `phien_lan` | Phất Lan Tả Hữu | Huyền thượng (g 6, Hoàng Sa) | 10s / 60 | Hai dải gió cong đối xứng tạt chéo từ hai sườn, bạt đạn và dồn Mắt Gió vào giữa | Quét qua ít nhất 1 Mắt Gió mạnh thêm 42% |
| `phien_thoi` | Tuyết Lãng Phiến Ba | Địa thượng (g 10, Băng Thiên) | 11,5s / 116 | Ba tầng sóng quạt đẩy dài mở hành lang gió 1,6s trôi Mắt Gió và bạt đạn | Có lốc đã nhập trong hành lang gió mạnh thêm 44% |
| `phien_cuc` | Lăng Tiêu Phong Vực | Thiên thượng (g 14) | 15s / 194 | Lĩnh vực gió xoáy 2,5s với 6 cột lốc viền, xoay tròn Mắt Gió rồi chém gọng gió chốt | Có từ 2 Mắt Gió trong lĩnh vực mạnh thêm 44% |
| `phien_thien` | Vạn Phong Quy Nhất Giới | Linh thượng (g 18) | 20s / 280 | Đại lĩnh vực bão thiên 3,4s với 8 vòi rồng viền, dải gió thủy mặc, nhịp lặng rồi đại cuồng phong | Có từ 3 Mắt Gió hoặc lốc đã nhập lúc mở giới mạnh thêm 45% |

- **Công pháp g 10 (`thanh_phien_quyet`)**: Thanh Lam Phiến Quyết (Tàng Kinh Các Hải Châu, hệ Phong) / Thần thông **Lạc Diệp Thôi Phong** (khi tung chiêu): đẩy Mắt Gió gần nhất bay cắt quái; trúng quái đang chậm tăng 42%.
- **Công pháp g 17 (`thien_la_phien_dien`)**: Thiên La Ngự Phiến Điển (rơi từ Trầm Uyên Hạm Linh `ham_linh`, hệ Phong) / Thần thông **Vô Biên Phong Trận** (đủ 6 đòn thường): gọi đôi cột gió bạt đạn cắt quanh Mắt Gió; có lốc nhập tăng 45%.

### 4.2. Liêm (`liem`, khí ấn: Hồn Ngân, bám trên quái)

Hồn Ngân là vệt liềm trăng khuyết khắc sau lưng quái; đòn và chiêu trúng ở rìa lưỡi (xa hơn nửa tầm) khắc thêm ấn; chiêu gặt thu mọi Hồn Ngân bay thành lát chém về người và hồi nhẹ sinh lực; quái dưới 30% sinh lực mang ấn chịu gặt mạnh hẳn (trùm chỉ tăng nhẹ, không giết ngay).

| Mã | Tên | Bậc | Hồi / MP | Dáng chiêu & hình chính | Cách dùng khéo (+40 tới 45%) |
| --- | --- | --- | --- | --- | --- |
| `liem_k` | Loan Nguyệt Khắc Hồn | Lĩnh ngộ (khởi) | 5s / 18 | Vung lưỡi hái trăng khuyết hai màu rộng ở tầm rìa, khắc 2 tới 3 Hồn Ngân | Trúng quái ở rìa lưỡi (xa hơn nửa tầm) mạnh thêm 42% và khắc thêm ấn |
| `liem_linh` | Thu Hồn Nhất Trảm | Lĩnh ngộ (Linh) | 6,5s / 24 | Gặt ngược thu mọi Hồn Ngân thành lát trăng bay về người, hồi 2% máu mỗi ấn (tối đa 6%) | Quái mang ấn dưới 30% sinh lực chịu thêm 45% (trùm thêm 15%) |
| `liem_the` | Hồi Liêm Hộ Tức | Lĩnh ngộ (Thể) | 7s / 22 | Lùi nửa bước khoác khiên 12%, xoay lưỡi hái đẩy quái sát thân ra đúng tầm rìa | Hất quái ra đúng khoảng rìa lưỡi mạnh thêm 42% và khắc Hồn Ngân |
| `liem_hon` | U Ảnh Câu Phách | Lĩnh ngộ (Hồn) | 7,5s / 24 | Ném lưỡi hái móc vòng cung kéo quái mang Hồn Ngân về đúng rìa và làm chậm | Móc trúng quái mang Hồn Ngân mạnh thêm 44% và hồi 3% sinh lực |
| `liem_h` | Vạn Hồn Quy Liêm | Lĩnh ngộ (Hợp) | 15s / 40 | Tiêu hết Hồn Ngân (từ 3 ấn), đại liềm thủy mặc chém vòng rộng gặt hồn mờ bay về, hồi 5% máu | Gặt quái dưới 30% máu hoặc từ 4 Hồn Ngân mạnh thêm 45% (trùm thêm 15%) |
| `liem_hoanh` | Hoành Nguyệt Tiệt Ảnh | Huyền thượng (g 6, U Nguyên) | 10s / 60 | Lướt nghiêng giữ cự ly rìa cắt chéo hai vầng trăng khuyết hình kéo | Trúng ở rìa lưỡi (tầm 55 tới 115) mạnh thêm 44% và khắc Hồn Ngân |
| `liem_truy` | Câu Hồn Đoạn Dạ | Địa thượng (g 10, Hoàng Sa) | 11,5s / 116 | Quăng đại liềm bay xoay số 8 để lại vệt liềm tối 1,6s rồi gặt ngược đường về | Cắt trúng quái mang Hồn Ngân ở rìa vòng bay mạnh thêm 44% |
| `liem_nguyet` | Tàn Nguyệt Thu Hồn Vực | Thiên thượng (g 14) | 15s / 194 | Lĩnh vực u nguyệt 2,5s với 6 bóng liềm dựng viền, chém rìa hai nhịp rồi thu hồn về tâm | Quái trong vực mang Hồn Ngân hoặc dưới 30% máu chịu thêm 44% (trùm thêm 15%) |
| `liem_minh` | Huyền Minh Đoạt Phách Giới | Linh thượng (g 18) | 20s / 280 | Đại lĩnh vực trăng khuyết 3,4s với 8 đại liềm viền, nhịp lặng rồi hai vầng liềm khép gặt hồn mờ | Có từ 3 Hồn Ngân hoặc quái dưới 30% máu mạnh thêm 45% (trùm thêm 15%) |

- **Công pháp g 10 (`huyet_liem_quyet`)**: Hàn Nguyệt Liêm Quyết (Tàng Kinh Các Băng Thiên, hệ Kim) / Thần thông **Nguyệt Duyên Đoạt Hồn** (đòn kết): chém thêm vành trăng ở rìa tầm và khắc Hồn Ngân; quái có ấn hoặc dưới 30% máu tăng 42%.
- **Công pháp g 17 (`u_nguyet_liem_dien`)**: U Nguyệt Thu Phách Điển (rơi từ Đoạn Nhẫn Kiếm Chủ `kiem_chu`, hệ Băng) / Thần thông **Tàn Phách Quy Liêm** (bạo kích): gọi bóng lưỡi hái thủy mặc cắt ngang và hồi 3% sinh lực; mục tiêu có Hồn Ngân tăng 45%.

### 4.3. Cầm (`cam`, khí ấn: Huyền Âm, xoay quanh người)

Năm dây đàn Cung Thương Giốc Chủy Vũ sáng dần quanh thân; gảy hai chiêu Cầm khác nhau liền nhau thành hòa âm mạnh thêm, lặp lại cùng một chiêu thành lạc điệu yếu đi 25%; chiêu hợp gảy hết dây đang sáng thành sóng âm nhiều lớp.

| Mã | Tên | Bậc | Hồi / MP | Dáng chiêu & hình chính | Cách dùng khéo (+40 tới 45%) |
| --- | --- | --- | --- | --- | --- |
| `cam_k` | Ngũ Âm Khởi Điệu | Lĩnh ngộ (khởi) | 5s / 18 | Gảy ba dây căng ngang bật sóng cong, tích 3 Huyền Âm quanh thân | Hòa âm nối sau chiêu Cầm khác mạnh thêm 42%; lặp chiêu yếu đi 25% |
| `cam_linh` | Thương Giốc Tề Minh | Lĩnh ngộ (Linh) | 6,5s / 24 | Kéo căng đôi dây sáng ngang bật hai vành sóng âm giao thoa cắt bầy | Đang hòa âm mạnh thêm 42% và bật thêm vành sóng phụ; lặp chiêu yếu 25% |
| `cam_the` | Thanh Hạc Phấn Điệu | Lĩnh ngộ (Thể) | 7,5s / 22 | Gảy điệu cao chạy nhanh 3,5s, hồi 14% linh lực, khoác khiên 10% và đẩy sóng quanh thân | Đang hòa âm mạnh thêm 42% và kéo dài tốc chạy; lặp chiêu yếu 25% |
| `cam_hon` | Dạ Khúc Thôi Miên | Lĩnh ngộ (Hồn) | 7,5s / 24 | Khúc trầm ru quái ngủ gật, sóng êm làm chậm mạnh 3,2s và khựng 0,55s (không choáng trùm) | Hòa âm khi có từ 2 Huyền Âm mạnh thêm 44%; lặp chiêu yếu 25% |
| `cam_h` | Ngũ Huyền Đại Hợp Tấu | Lĩnh ngộ (Hợp) | 15s / 40 | Tiêu hết Huyền Âm (từ 3 dây) gảy đại khúc, mỗi dây một lớp sóng âm đa tầng và nốt rung chốt | Hòa âm khi đủ 5 dây Huyền Âm mạnh thêm 45%; lặp chiêu yếu 25% |
| `cam_doan` | Đoạn Huyền Phá Trận | Huyền thượng (g 6, Hải Châu) | 10s / 62 | Búng đứt dây đàn căng dài xuyên hàng, hai đầu dây bật ngược sóng âm cắt chéo | Đang hòa âm sau chiêu Cầm khác mạnh thêm 42%; lặp chiêu yếu 25% |
| `cam_trung` | Trùng Lãng Cầm Đài | Địa thượng (g 10, U Nguyên) | 11,5s / 116 | Đài đàn năm dây nổi trên sân 1,7s, năm dây lần lượt rung tỏa năm vành sóng đồng tâm | Hòa âm khi có từ 3 Huyền Âm mạnh thêm 44%; lặp chiêu yếu 25% |
| `cam_nhac` | Cửu Khúc Nhạc Vực | Thiên thượng (g 14) | 15s / 194 | Lĩnh vực nhạc đài 2,5s với vòng ngũ âm và năm dây đàn căng ngang, ba hồi rồi hợp âm chốt | Hòa âm khi có từ 3 Huyền Âm mạnh thêm 44%; lặp chiêu yếu 25% |
| `cam_thien` | Thái Cổ Thiên Âm Giới | Linh thượng (g 18) | 20s / 280 | Đại lĩnh vực thiên nhạc 3,4s với tám trụ dây viền, nhịp lặng rồi năm tầng sóng thủy mặc chấn vang | Hòa âm khi có từ 4 Huyền Âm mạnh thêm 45%; lặp chiêu yếu 25% |

- **Công pháp g 10 (`ngoc_cam_quyet`)**: Thanh Ngọc Cầm Tâm Quyết (Tàng Kinh Các U Nguyên, hệ Mộc) / Thần thông **Hòa Âm Cộng Hưởng** (khi tung chiêu): bật dây sáng nối qua bầy quái và hồi 6% linh lực; đang hòa âm tăng 44%.
- **Công pháp g 17 (`thien_nhac_cam_dien`)**: Thiên Nhạc Nhiếp Hồn Điển (rơi từ Cự Cốt Đạo Hồn `cot_hon`, hệ Lôi) / Thần thông **Ngũ Âm Chấn Phách** (tự vận mỗi 9,5s): rung ba lớp sóng âm quanh người làm chậm quái; có từ 3 Huyền Âm tăng 45%.

### 4.4. Phất trần (`phat_tran`, khí ấn: Nút Vân Ti, đặt trên sân)

Các Nút Vân Ti nối nhau bằng sợi tơ trắng căng; quái băng qua tơ bị cứa và chậm; chiêu giật kéo quái theo sợi, chiêu siết khép vòng tơ, chiêu cuốn đạn địch hóa thành nút tơ mới; mạnh về phòng thủ, khống chế và đánh nhiều nhịp.

| Mã | Tên | Bậc | Hồi / MP | Dáng chiêu & hình chính | Cách dùng khéo (+40 tới 45%) |
| --- | --- | --- | --- | --- | --- |
| `phattran_k` | Vân Ti Bố Võng | Lĩnh ngộ (khởi) | 5s / 18 | Vung chùm tơ trắng mảnh uốn mềm đặt 3 Nút Vân Ti căng thành tam giác tơ | Quái đang bị chậm hoặc sẵn từ 4 Nút Vân Ti mạnh thêm 42% |
| `phattran_linh` | Dẫn Ti Khiên Hồn | Lĩnh ngộ (Linh) | 6,5s / 24 | Giật mạnh mọi sợi tơ đang căng kéo quái dọc theo dây và cứa nhiều nhịp | Giật trúng quái đang bị tơ làm chậm mạnh thêm 42% |
| `phattran_the` | Tịnh Trần Quyển Đạn | Lĩnh ngộ (Thể) | 7,5s / 22 | Xoay màn tơ tròn quanh thân khoác khiên 14%, cuốn đạn địch hóa thành Nút Vân Ti mới | Cuốn được đạn địch hoặc sẵn từ 4 Nút Vân Ti mạnh thêm 42% |
| `phattran_hon` | Thiên Ti Thúc Phược | Lĩnh ngộ (Hồn) | 7,5s / 24 | Khép siết vòng Nút Vân Ti co gọn về tâm, làm chậm 3s và khựng 0,55s (không choáng trùm) | Khép từ 4 Nút Vân Ti hoặc quái đang chậm mạnh thêm 44% |
| `phattran_h` | Bạch Ti Tỏa Thiên Võng | Lĩnh ngộ (Hợp) | 15s / 40 | Tiêu hết Nút Vân Ti (từ 3 nút) đan đại lưới tơ trắng cứa sáu nhịp rồi giật đứt nổ tinh quang | Có từ 4 Nút Vân Ti hoặc quái đang chậm mạnh thêm 44% |
| `phattran_quat` | Phất Tuyết Tảo Trần | Huyền thượng (g 6, Băng Thiên) | 10s / 60 | Quất ba roi tơ trắng mảnh hình quạt rộng cuốn đạn địch, đặt thêm 1 Nút Vân Ti cuối tầm | Trúng quái đang bị chậm hoặc cuốn được đạn địch mạnh thêm 42% |
| `phattran_trien` | Triền Vân Phược Hải | Địa thượng (g 10, Hải Châu) | 11,5s / 116 | Mạng tơ bát giác trên đất 1,8s cứa chậm nhiều nhịp rồi giật sập vào tâm | Sẵn từ 4 Nút Vân Ti hoặc quái đang chậm mạnh thêm 44% |
| `phattran_la` | Vạn Ti Thiên La Vực | Thiên thượng (g 14) | 15s / 194 | Lĩnh vực tơ bạc 2,6s với 6 trụ tơ viền, cuốn đạn địch và giật cắt nhiều hồi trước khi khép lưới | Đang có khiên hoặc sẵn từ 4 Nút Vân Ti mạnh thêm 44% |
| `phattran_gioi` | Tịnh Thế Ngân Ti Giới | Linh thượng (g 18) | 20s / 280 | Đại lĩnh vực ngân ti 3,5s với 8 trụ tơ viền, khoác khiên 14%, nhịp lặng rồi búng đứt nghìn sợi thủy mặc | Có từ 4 Nút Vân Ti hoặc quái đang chậm trong giới mạnh thêm 45% |

- **Công pháp g 10 (`bach_ti_quyet`)**: Bạch Ti Tịnh Tâm Quyết (Tàng Kinh Các Hoàng Sa, hệ Thủy) / Thần thông **Ngân Ti Phản Phược** (khi bị đánh): dựng khiên tơ 12% và tung mạng tơ cứa chậm quanh thân; có từ 2 Nút Vân Ti tăng 44%.
- **Công pháp g 17 (`thien_ti_phat_dien`)**: Thiên Ti Tịnh Trần Điển (rơi từ Kiếp Lôi Môn Tướng `mon_tuong`, hệ Băng) / Thần thông **Ngân Ti Phược Lôi** (đòn kết): giăng tơ nối các nút và quái gần cứa nhiều nhịp làm chậm; quái đang chậm hoặc từ 3 Nút Vân Ti tăng 45%.

## 5. Số đo cân bằng Đợt 1

Đo lại ngày 28/12/2026 bằng `cong-cu/test/can-bang/bo-binh.test.ts` (4 cọc gỗ, 4 hạt giống, xếp sẵn 3 khí ấn, trạng thái KHÔNG khéo). Đặt biến `THU=1` thì bài in ra đúng các bảng dưới.

### 5.1. Chiêu lĩnh ngộ so với vũ khí gốc (từng ô 85 tới 115%, tổng 93 tới 107%)

| Bộ | `k` | `linh` | `the` | `hon` | `h` | Tổng |
| --- | --- | --- | --- | --- | --- | --- |
| Phiến | 39,1 (97,5%) | 142,2 (97,7%) | 261,3 (98,6%) | 152,1 (104,1%) | 398,7 (101,1%) | 100,2% |
| Liêm | 105,1 (101,1%) | 131,5 (99,8%) | 446,4 (104,9%) | 111,6 (98,7%) | 349,1 (97,5%) | 101,0% |
| Cầm | 40,6 (101,3%) | 140,0 (96,2%) | 270,4 (102,0%) | 145,2 (99,4%) | 381,6 (96,7%) | 98,6% |
| Phất trần | 39,8 (99,3%) | 137,0 (94,1%) | 250,6 (94,5%) | 132,5 (90,7%) | 390,2 (98,9%) | 95,8% |

### 5.2. Vũ kỹ sách so với trung bình cùng bậc (lệch dưới 12%)

| Bộ | g 6 | g 10 | g 14 | g 18 |
| --- | --- | --- | --- | --- |
| Phiến | `phien_lan` 338,7 (-3,9%) | `phien_thoi` 505,8 (-5,9%) | `phien_cuc` 766,2 (2,3%) | `phien_thien` 1066,6 (-0,7%) |
| Liêm | `liem_hoanh` 352,1 (-0,1%) | `liem_truy` 533,4 (-0,7%) | `liem_nguyet` 710,6 (-5,1%) | `liem_minh` 1006,3 (-6,3%) |
| Cầm | `cam_doan` 360,5 (2,3%) | `cam_trung` 524,5 (-2,4%) | `cam_nhac` 743,5 (-0,8%) | `cam_thien` 1073,1 (-0,1%) |
| Phất trần | `phattran_quat` 347,8 (-1,3%) | `phattran_trien` 495,6 (-7,8%) | `phattran_la` 696,3 (-7,1%) | `phattran_gioi` 1031,6 (-3,9%) |

### 5.3. Thần thông (g 10: 16 tới 26%, g 17: 24 tới 36%)

| Công pháp | Bậc | Thêm sát thương |
| --- | --- | --- |
| `thanh_phien_quyet` | 10 | 22,8% |
| `thien_la_phien_dien` | 17 | 32,9% |
| `huyet_liem_quyet` | 10 | 21,8% |
| `u_nguyet_liem_dien` | 17 | 29,7% |
| `ngoc_cam_quyet` | 10 | 19,3% |
| `thien_nhac_cam_dien` | 17 | 27,5% |
| `bach_ti_quyet` | 10 | 21,3% |
| `thien_ti_phat_dien` | 17 | 26,6% |

## 6. Claude kiểm và sửa sau Đợt 1

- Bấm phím thật thì chiêu hợp của bộ riêng không ra, vì `castSlot` đếm ấn theo loại gốc. Đã hỏi theo `boCam()`, thêm bốn bài kiểm bấm ô chiêu trong `bo-dot-1.test.ts`.
- Vũ kỹ dùng chung ở `sach-xa.ts` khắc ấn cho bộ đang cầm thay vì cho loại gốc.
- Vết cứa dưới nửa điểm không còn hiện số 0 trên đầu quái.
- Vệt lưỡi hái cháy thành mảng trắng: dùng `vetGat`, `mucGat` trong `src/skills/bo/chung.ts`, `net.chem` có thêm `tranh` để giảm nét vẽ tay phủ lên. Dây đàn, tơ vẽ bằng `gfx.line` cho liền nét.
- Mười sáu dạng binh khí có tranh vẽ riêng trong `binh-khi.webp`, 36 chiêu có biểu tượng trong `vat.webp`.
- 44 nền khu ngoài Hoang Sa làm tròn màu về bội số của 8 để lấy chỗ, vẫn lưu không mất chất lượng.
- Trùm giữ hai công pháp (T110 và T111 chọn trùng bốn trùm) trước chỉ rơi quyển đầu. Giờ quyển chưa có rơi trước, ưu tiên quyển hợp binh khí đang cầm.

## 7. Thiết kế Đợt 2: 36 chiêu và 8 công pháp (Trảo, Hoàn, Nỏ, Phi đao)

### 7.1. Trảo (`trao`, khí ấn: Dấu Vuốt, bám trên quái)

Dấu Vuốt là ba vệt cào sáng theo màu linh căn bám trên thân con mồi; chiêu vồ nhảy liên tiếp từ con mồi này sang con mồi khác theo Dấu Vuốt (dùng `walkTo`, không xuyên tường); vồ từ sau lưng hoặc vồ con đang chảy máu (vết rách của đòn thường) mạnh thêm 42 tới 45%.

| Mã | Tên | Bậc | Hồi / MP | Dáng chiêu & hình chính | Cách dùng khéo (+42 tới 45%) |
| --- | --- | --- | --- | --- | --- |
| `trao_k` | Liệp Ảnh Khắc Trảo | Lĩnh ngộ (khởi) | 5s / 18 | Lao nhanh cào chéo bốn vệt rách liên tiếp khắc 3 Dấu Vuốt sáng lên con mồi | Cào từ sau lưng hay con đang chảy máu mạnh thêm 42% |
| `trao_linh` | Truy Ảnh Liên Phác | Lĩnh ngộ (Linh) | 6s / 24 | Vồ nhảy liên tiếp qua tối đa bốn con mồi mang Dấu Vuốt, mỗi bước cào ba vệt rách | Vồ từ sau lưng hay con đang chảy máu mạnh thêm 44% |
| `trao_the` | Hổ Bộ Nhiễu Bối | Lĩnh ngộ (Thể) | 7s / 22 | Lách vòng ra sau lưng mục tiêu gần nhất, khoác khiên 12%, tăng tốc chạy 3s và cào xoay quanh thân | Lách trúng sau lưng hay con đang chảy máu mạnh thêm 42% |
| `trao_hon` | Đoạn Cân Liệp Hồn | Lĩnh ngộ (Hồn) | 7s / 24 | Nhảy bổ khóa gân con mồi mang Dấu Vuốt làm chậm 3s, khựng 0,55s (không choáng trùm) và phá giáp | Bổ từ sau lưng hay con đang chảy máu mạnh thêm 44% |
| `trao_h` | Cuồng Thú Xé Bầy | Lĩnh ngộ (Hợp) | 15s / 40 | Tiêu hết Dấu Vuốt (từ 3 ấn), bóng mãnh thú mờ vồ liên hoàn qua các mục tiêu rồi xé năm vệt lớn, hồi 5% máu | Vồ sau lưng, con chảy máu hay tiêu từ 4 ấn mạnh thêm 45% |
| `trao_xe` | Tứ Trảo Toái Phong | Huyền thượng (g 6, U Nguyên) | 10s / 60 | Lướt sát cào chéo bốn vệt tạo chữ X sắc lẹm rồi vồ bồi sau lưng | Cào từ sau lưng hay con đang chảy máu mạnh thêm 42% |
| `trao_vo` | Bôn Thú Liệt Hầu | Địa thượng (g 10, Hoàng Sa) | 11,5s / 116 | Bóng mãnh thú vồ hai lượt hình chữ Z để rãnh cào sáng 1,6s rồi xé nổ | Vồ từ sau lưng hay con đang chảy máu mạnh thêm 44% |
| `trao_san` | Vạn Thú Liệp Vực | Thiên thượng (g 14) | 15s / 194 | Mở săn trường 2,5s với 6 bóng trảo viền, vồ chớp giữa các Dấu Vuốt rồi xé đôi sân | Có con chảy máu hay từ 4 Dấu Vuốt mạnh thêm 44% |
| `trao_cuong` | Thái Cổ Thú Hoàng Giới | Linh thượng (g 18) | 20s / 280 | Đại giới săn mồi 3,4s với 8 đại trảo viền, nhịp lặng rồi bóng mãnh thú giáng năm vệt rách trời | Có con chảy máu hay từ 4 Dấu Vuốt mạnh thêm 45% |

- **Công pháp g 10 (`liep_anh_trao_quyet`)**: Liệp Ảnh Trảo Tâm Quyết (Tàng Kinh Các Hoàng Sa, hệ Hỏa) / Thần thông **Tật Trảo Đột Bối** (đòn kết): vồ nhanh cào bốn vệt rách và khắc Dấu Vuốt; đánh sau lưng hay địch chảy máu tăng 44%.
- **Công pháp g 17 (`han_anh_trao_dien`)**: Hàn Ảnh Liệp Trảo Điển (rơi từ Tinh Dực Nga Mẫu `nga_mau`, hệ Băng) / Thần thông **Cuồng Thú Trục Ấn** (bạo kích): gọi bóng mãnh thú cào xuyên qua quái mang Dấu Vuốt và hồi 3% máu; địch chảy máu tăng 45%.

### 7.2. Hoàn (`hoan`, khí ấn: Hoàn Ảnh, xoay quanh thân)

Hoàn Ảnh là các vòng kim loại sáng nhỏ quay quanh thân; chiêu ném vòng bay ra đập nảy giữa quái hoặc mép sân rồi quay về; người chơi bước vào đúng đường vòng về thì bắt được vòng, được thêm 1 Hoàn Ảnh và mở trạng thái tiếp hoàn trong 4 giây giúp chiêu kế mạnh thêm 42 tới 45%; bắt hụt thì vòng rơi tắt.

| Mã | Tên | Bậc | Hồi / MP | Dáng chiêu & hình chính | Cách dùng khéo (+42 tới 45%) |
| --- | --- | --- | --- | --- | --- |
| `hoan_k` | Khởi Hoàn Toàn Ảnh | Lĩnh ngộ (khởi) | 5s / 18 | Phóng đôi vòng hoa văn nảy giữa hai quái rồi quay về để bắt, tích 3 Hoàn Ảnh quanh thân | Vừa bắt được vòng mạnh thêm 42% |
| `hoan_linh` | Liên Hoàn Khởi Bích | Lĩnh ngộ (Linh) | 6s / 24 | Ném đại hoàn nảy liên tiếp qua tối đa bốn quái hoặc mép sân rồi quay về để bắt | Vừa bắt được vòng mạnh thêm 44% |
| `hoan_the` | Trùng Hoàn Hộ Tịch | Lĩnh ngộ (Thể) | 7s / 22 | Dựng ba vòng kim loại lồng nhau xoay quanh thân khoác khiên 14%, chặn đạn địch và đẩy quái | Chặn được đạn hay vừa bắt vòng mạnh thêm 42% |
| `hoan_hon` | Tỏa Mạch Đại Hoàn | Lĩnh ngộ (Hồn) | 7s / 24 | Ném vòng lớn trùm từ trên xuống khóa chậm 3,2s và khựng 0,55s (không choáng trùm) rồi bật về để bắt | Vừa bắt vòng hay quái đang chậm mạnh thêm 44% |
| `hoan_h` | Cửu Hoàn Quy Tâm | Lĩnh ngộ (Hợp) | 15s / 40 | Tiêu hết Hoàn Ảnh (từ 3 ấn) tung dàn vòng lồng nhau đan chéo nảy khắp bầy rồi hội tâm ép nổ | Vừa bắt vòng hay tiêu từ 4 ấn mạnh thêm 45% |
| `hoan_song` | Song Luân Hồi Toàn | Huyền thượng (g 6, Hải Châu) | 10s / 60 | Tung hai vòng ngược chiều cắt số 8 quanh mục tiêu, chặn đạn rồi cùng bay về tay để bắt | Vừa bắt vòng hay từ 4 Hoàn Ảnh mạnh thêm 42% |
| `hoan_long` | Ngũ Hoàn Khóa Ảnh | Địa thượng (g 10, Băng Thiên) | 11,5s / 116 | Năm vòng lồng tầng quay trên sân 1,7s cắt chặn đạn rồi thu gọn nổ tâm, bật vòng về để bắt | Vừa bắt vòng hay từ 4 Hoàn Ảnh mạnh thêm 44% |
| `hoan_vuc` | Kim Luân Toàn Vực | Thiên thượng (g 14) | 15s / 194 | Mở vực hoàn 2,5s với 6 đại hoàn dựng viền, vòng nảy liên hoàn rồi lồng khép nổ tâm | Vừa bắt vòng hay từ 4 Hoàn Ảnh mạnh thêm 44% |
| `hoan_gioi` | Vạn Hoàn Quy Nhất Giới | Linh thượng (g 18) | 20s / 280 | Đại giới 3,4s với 8 vòng hoa văn viền, chặn đạn, nhịp lặng rồi chín vòng lồng trời ép sập | Vừa bắt vòng hay từ 4 Hoàn Ảnh mạnh thêm 45% |

- **Công pháp g 10 (`kim_luan_hoan_quyet`)**: Kim Luân Hồi Hoàn Quyết (Tàng Kinh Các Băng Thiên, hệ Thổ) / Thần thông **Hoàn Ảnh Chặn Phong** (tung chiêu): phóng vòng xoay chặn đạn nảy giữa quái rồi bay về để bắt; vừa bắt vòng tăng 44%.
- **Công pháp g 17 (`ngoc_hoan_tinh_dien`)**: Ngọc Luân Chuyển Hoàn Điển (rơi từ Thủ Điện Ngọc Tướng `ngoc_tuong`, hệ Kim) / Thần thông **Trùng Luân Phá Giáp** (đủ 6 đòn thường): dựng đôi vòng ngọc lồng xoay cắt quái và chặn đạn; từ 3 Hoàn Ảnh hay vừa bắt vòng tăng 45%.

### 7.3. Nỏ (`no`, khí ấn: Cơ Quan, đặt trên sân)

Cơ Quan là cỗ nỏ máy nhỏ sáng bánh răng và cánh nỏ đặt trên đất, tự động bắn tên mảnh thẳng tắp vào quái gần nhất theo nhịp thưa; chiêu bắn tên xuyên qua Cơ Quan thì Cơ Quan nạp thêm và bắn một loạt cùng hướng; đứng yên từ 0,6 giây (đã lên dây) thì chiêu mạnh thêm 42 tới 45%.

| Mã | Tên | Bậc | Hồi / MP | Dáng chiêu & hình chính | Cách dùng khéo (+42 tới 45%) |
| --- | --- | --- | --- | --- | --- |
| `no_k` | Bố Trận Cơ Nỏ | Lĩnh ngộ (khởi) | 5s / 18 | Bắn loạt tên thẳng và dựng 3 Cơ Quan nỏ máy hình tam giác trên đất tự tỉa quái | Đứng yên từ 0,6s hay xuyên Cơ Quan mạnh thêm 42% |
| `no_linh` | Liên Châu Vũ Tiễn | Lĩnh ngộ (Linh) | 6,5s / 24 | Mưa tên nỏ thân thẳng trút xuống vùng chọn, nạp mọi Cơ Quan gần cùng bắn loạt | Đứng yên từ 0,6s hay xuyên Cơ Quan mạnh thêm 44% |
| `no_the` | Thoái Bộ Tàng Cơ | Lĩnh ngộ (Thể) | 6,5s / 22 | Bật lùi khoác khiên 12%, bỏ lại bẫy răng cưa trên đất làm chậm và đặt thêm 1 Cơ Quan | Đứng yên từ 0,6s hay bẫy kích nổ mạnh thêm 42% |
| `no_hon` | Thiết Tỏa Cơ Giáp | Lĩnh ngộ (Hồn) | 7s / 24 | Bắn mũi tên neo xích xuyên qua Cơ Quan làm chậm 3s, khựng 0,55s (không choáng trùm) và phá giáp | Đứng yên từ 0,6s hay xuyên Cơ Quan mạnh thêm 44% |
| `no_h` | Cự Nỏ Phá Thành | Lĩnh ngộ (Hợp) | 15s / 40 | Tiêu hết Cơ Quan (từ 3 ấn) dựng cỗ nỏ thần khổng lồ lên dây, phóng mũi cự tiễn thẳng tắp xuyên hàng | Đứng yên từ 0,6s hay tiêu từ 4 ấn mạnh thêm 45% |
| `no_xuyen` | Xuyên Giáp Trọng Tiễn | Huyền thượng (g 6, Băng Thiên) | 10s / 60 | Bắn ba mũi tên nặng thân thẳng xuyên hàng, qua Cơ Quan kích hoạt loạt bắn phụ | Đứng yên từ 0,6s hay xuyên Cơ Quan mạnh thêm 42% |
| `no_bay` | Bát Môn Cơ Hãm | Địa thượng (g 10, Hải Châu) | 11,5s / 116 | Dựng vòng bánh răng cơ quan 1,7s liên tục phóng tên thẳng chéo vào tâm rồi kích nổ | Đứng yên từ 0,6s hay có Cơ Quan trong vòng mạnh thêm 44% |
| `no_tran` | Thiên Cơ Liên Nỏ Vực | Thiên thượng (g 14) | 15s / 194 | Mở trận địa cơ quan 2,5s với 6 nỏ máy viền xả tên thẳng vào tâm rồi bắn cự tiễn chốt | Đứng yên từ 0,6s hay từ 3 Cơ Quan mạnh thêm 44% |
| `no_than` | Thần Cơ Diệt Thế Giới | Linh thượng (g 18) | 20s / 280 | Đại trận 3,4s với 8 tháp nỏ viền, bánh răng xoay, nhịp lặng rồi cỗ nỏ thần bắn xuyên trời | Đứng yên từ 0,6s hay từ 3 Cơ Quan mạnh thêm 45% |

- **Công pháp g 10 (`thien_co_no_quyet`)**: Thiên Cơ Liên Nỏ Quyết (Tàng Kinh Các U Nguyên, hệ Mộc) / Thần thông **Cơ Nỏ Đồng Phát** (tung chiêu): nạp mọi Cơ Quan bắn loạt tên thẳng vào mục tiêu; đứng yên từ 0,6s tăng 44%.
- **Công pháp g 17 (`loi_co_no_dien`)**: Cửu Lôi Cơ Quan Điển (rơi từ Cửu Khúc Lôi Man `loi_man`, hệ Lôi) / Thần thông **Lôi Nỏ Tề Xạ** (đòn kết): dựng nỏ lôi bắn mũi cự tiễn xuyên thẳng và phá giáp; đứng yên từ 0,6s tăng 45%.

### 7.4. Phi đao (`phi_dao`, khí ấn: Ảnh Nhận, đặt trên sân)

Ảnh Nhận là thanh phi đao cắm đất có bóng người mờ đứng cạnh; chiêu thuấn thân hoán chỗ với một Ảnh Nhận (dùng `walkTo`, không xuyên tường), vừa tới nơi thì trong 1 giây ra chiêu mạnh thêm 42 tới 45%; các Ảnh Nhận đồng loạt phóng nhiều dao mảnh thẳng hàng về cùng một mục tiêu.

| Mã | Tên | Bậc | Hồi / MP | Dáng chiêu & hình chính | Cách dùng khéo (+42 tới 45%) |
| --- | --- | --- | --- | --- | --- |
| `phidao_k` | Bố Ảnh Tàng Nhận | Lĩnh ngộ (khởi) | 5s / 18 | Phóng chùm dao mảnh thẳng hàng cắm 3 Ảnh Nhận quanh mục tiêu để bóng mờ đứng chờ | Vừa thuấn thân trong 1s mạnh thêm 42% |
| `phidao_linh` | Quần Ảnh Tề Phi | Lĩnh ngộ (Linh) | 6,5s / 24 | Mọi Ảnh Nhận trên sân đồng loạt phóng loạt phi đao mảnh thẳng hàng tụ vào một mục tiêu | Vừa thuấn thân trong 1s mạnh thêm 44% |
| `phidao_the` | Hoán Ảnh Thoát Thân | Lĩnh ngộ (Thể) | 6,5s / 22 | Thuấn thân hoán chỗ với Ảnh Nhận xa quái nhất, khoác khiên 12%, bỏ bóng nổ đẩy chậm và mở 1s cường hóa | Hoán trúng Ảnh Nhận hay từ 3 ấn mạnh thêm 42% |
| `phidao_hon` | Ám Ảnh Xuyên Tỏa | Lĩnh ngộ (Hồn) | 7s / 24 | Thuấn thân tới Ảnh Nhận gần mục tiêu rồi phóng dao bóng khóa chậm 3s và khựng 0,55s (không choáng trùm) | Vừa thuấn thân trong 1s mạnh thêm 44% |
| `phidao_h` | Thiên Nhận Huyền Không | Lĩnh ngộ (Hợp) | 15s / 40 | Tiêu hết Ảnh Nhận (từ 3 ấn), treo hàng chục phi đao mảnh trên không rồi đồng loạt giáng xuống nổ bóng | Vừa thuấn thân trong 1s hay tiêu từ 4 ấn mạnh thêm 45% |
| `phidao_quat` | Phiến Ảnh Mạn Nhận | Huyền thượng (g 6, Hoàng Sa) | 10s / 60 | Lướt chéo phóng hai đợt phi đao xòe quạt mảnh thẳng hàng và cắm 1 Ảnh Nhận cuối tầm | Vừa thuấn thân trong 1s mạnh thêm 42% |
| `phidao_thuan` | Thuấn Ảnh Liên Nhận | Địa thượng (g 10, U Nguyên) | 11,5s / 116 | Bốn tàn ảnh bóng đen đứng vây mục tiêu 1,6s liên tục phóng dao cắt chéo rồi hoán bóng chốt | Vừa thuấn thân trong 1s mạnh thêm 44% |
| `phidao_vuc` | U Ảnh Nhận Vực | Thiên thượng (g 14) | 15s / 194 | Mở vực bóng 2,5s với 6 tàn ảnh viền phóng dao hội tụ nhiều hồi rồi đồng loạt thuấn chém tâm | Vừa thuấn thân trong 1s hay từ 3 ấn mạnh thêm 44% |
| `phidao_thien` | Vô Ảnh Thiên Nhận Giới | Linh thượng (g 18) | 20s / 280 | Đại giới bóng 3,4s với 8 tàn ảnh viền, nhịp lặng nghìn phi đao treo kín trời rồi đồng loạt giáng xuống | Vừa thuấn thân trong 1s hay từ 3 ấn mạnh thêm 45% |

- **Công pháp g 10 (`u_anh_phidao_quyet`)**: U Ảnh Phi Nhận Quyết (Tàng Kinh Các Hải Châu, hệ Thủy) / Thần thông **Tàn Ảnh Loạn Nhận** (lướt né): để lại tàn ảnh phóng loạt dao mảnh và mở 1s cường hóa; có Ảnh Nhận tăng 44%.
- **Công pháp g 17 (`anh_nhan_phong_dien`)**: Ảnh Nhận Tật Phong Điển (rơi từ Bách Vĩ Diên Vương `dien_vuong`, hệ Phong) / Thần thông **Thiên Ảnh Tề Phóng** (tung chiêu): gọi ba bóng tàn ảnh phóng quạt dao xuyên tụ; vừa thuấn thân trong 1s tăng 45%.

## 8. Số đo cân bằng Đợt 2

Đo ngày 28/12/2026 bằng `THU=1` với `cong-cu/test/can-bang/bo-binh.test.ts`, sau khi Claude sửa hình. Trảo và Hoàn so với `quyen`, Nỏ và Phi đao so với `cung`, trạng thái không khéo.

### 8.1. Chiêu lĩnh ngộ so với vũ khí gốc (từng ô 85 tới 115%, tổng 93 tới 107%)

| Bộ | Gốc | `k` | `linh` | `the` | `hon` | `h` | Tổng |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Trảo | `quyen` | 202,2 (99,5%) | 139,0 (101,3%) | 128,1 (98,6%) | 233,1 (99,4%) | 392,5 (99,4%) | 1094,8 (99,6%) |
| Hoàn | `quyen` | 202,3 (99,5%) | 137,6 (100,3%) | 130,4 (100,4%) | 237,8 (101,4%) | 392,3 (99,3%) | 1100,4 (100,1%) |
| Nỏ | `cung` | 76,7 (90,4%) | 237,7 (97,2%) | 116,2 (98,1%) | 172,1 (94,4%) | 262,8 (104,0%) | 865,5 (98,0%) |
| Phi đao | `cung` | 84,6 (99,7%) | 244,3 (99,9%) | 119,2 (100,7%) | 188,3 (103,2%) | 256,6 (101,6%) | 893,0 (101,1%) |

### 8.2. Vũ kỹ sách so với trung bình cùng bậc (lệch dưới 12%)

| Bộ | g 6 | g 10 | g 14 | g 18 |
| --- | --- | --- | --- | --- |
| Trảo | `trao_xe` 355,4 (0,9%) | `trao_vo` 548,1 (2,0%) | `trao_san` 761,8 (1,7%) | `trao_cuong` 1084,8 (1,0%) |
| Hoàn | `hoan_song` 353,6 (0,4%) | `hoan_long` 520,5 (-3,1%) | `hoan_vuc` 733,1 (-2,1%) | `hoan_gioi` 1056,8 (-1,6%) |
| Nỏ | `no_xuyen` 331,4 (-5,9%) | `no_bay` 523,0 (-2,7%) | `no_tran` 737,6 (-1,5%) | `no_than` 1037,5 (-3,4%) |
| Phi đao | `phidao_quat` 364,7 (3,5%) | `phidao_thuan` 519,1 (-3,4%) | `phidao_vuc` 731,4 (-2,4%) | `phidao_thien` 1063,4 (-1,0%) |

### 8.3. Thần thông (g 10: 16 tới 26%, g 17: 24 tới 36%)

| Công pháp | Bậc | Tăng |
| --- | --- | --- |
| Liệp Ảnh Trảo Tâm Quyết (`liep_anh_trao_quyet`) | 10 | 22,9% |
| Hàn Ảnh Liệp Trảo Điển (`han_anh_trao_dien`) | 17 | 29,4% |
| Kim Luân Hồi Hoàn Quyết (`kim_luan_hoan_quyet`) | 10 | 22,9% |
| Ngọc Luân Chuyển Hoàn Điển (`ngoc_hoan_tinh_dien`) | 17 | 32,7% |
| Thiên Cơ Liên Nỏ Quyết (`thien_co_no_quyet`) | 10 | 19,3% |
| Cửu Lôi Cơ Quan Điển (`loi_co_no_dien`) | 17 | 28,6% |
| U Ảnh Phi Nhận Quyết (`u_anh_phidao_quyet`) | 10 | 21,5% |
| Ảnh Nhận Tật Phong Điển (`anh_nhan_phong_dien`) | 17 | 30,1% |

## 9. Claude kiểm và sửa sau Đợt 2

- Ba chiêu sinh quá 60 vật vẽ cùng lúc vì mỗi tia trúng mỗi quái nở một đốm nổ. Có `noTrung` trong `src/combat/fx.ts`: mỗi quái nhiều nhất một đốm trong 0,22 giây; `phidao_quat` từ 115 còn 53, `no_xuyen` từ 93 còn 54.
- Cả bầy cùng nổ phản ứng ngũ hành một lúc thì chỉ hai con đầu vẽ sóng chấn, chớp, sét nối. Sát thương không đổi, vũ khí nào cũng nhẹ hơn.
- Ảnh Nhận trước là hộp xám: nay là tàn ảnh của chính nhân vật, nhuộm tối, viền sáng theo hệ (`bongToiVienSang`).
- Dao đang bay trước vẽ bằng cả chùm dao: thêm hình một thanh lẻ `phidao1` tách từ tờ gốc.
- Vệt cào của Trảo trước là chuỗi hạt: nay mỗi vuốt một lưỡi liềm mảnh, xếp đồng tâm (`vetCaoTrao`).
- Hoàn Ảnh quanh người trước mất hút trên nền tuyết: nay là vòng vẽ tay bay quanh thân.
- Chiêu hợp của Trảo cho phần nổ linh căn nối sau cú xé 0,38 giây cho rõ nhịp.
- 36 chiêu có biểu tượng riêng trong `vat.webp`.
- Trần vật vẽ có bài kiểm riêng `cong-cu/test/luat/bo-dem.test.ts` cho mọi bộ: năm cọc, ba linh căn, chiêu thường tới 60, chiêu hợp tới 80. Ba chiêu đợt 1 (`phien_linh`, `phien_thoi`, `phattran_linh`) vượt nên cũng đã sửa.

## 10. Thiết kế Đợt 3: 36 chiêu và 8 công pháp (Song kiếm, Trọng kiếm, Nhuyễn kiếm, Loan đao)

### 10.1. Song kiếm (`song_kiem`, khí ấn: Song Kiếm Ảnh, xoay quanh người)

Song Kiếm Ảnh là các cặp kiếm ảnh nhỏ một sáng một tối bay quanh thân. Mỗi chiêu thuộc thế Dương (sáng) hoặc thế Âm (tối); tung chiêu khác thế với chiêu vừa ra trong 4 giây sẽ kích hoạt Âm Dương luân chuyển mạnh thêm 42 tới 45%. Chiêu hợp nhập hai thế thành một.

| Mã | Tên | Bậc | Thế | Hồi / MP | Dáng chiêu & hình chính | Cách dùng khéo (+42 tới 45%) |
| --- | --- | --- | --- | --- | --- | --- |
| `songkiem_k` | Nhật Nguyệt Khởi Song | Lĩnh ngộ (khởi) | Dương | 5s / 18 | Chém đôi vệt kiếm đối xứng một sáng một tối đan chéo chữ X, sinh 3 Song Kiếm Ảnh | Ra sau chiêu thế Âm trong 4 giây mạnh thêm 42% |
| `songkiem_linh` | Âm Dương Giao Thác | Lĩnh ngộ (Linh) | Âm | 6,5s / 24 | Lao đôi đường kiếm sáng tối xoay ngược nhau kiểu thái cực qua bầy quái nhiều nhịp | Ra sau chiêu thế Dương trong 4 giây mạnh thêm 44% |
| `songkiem_the` | Lưỡng Nghi Hộ Chuyển | Lĩnh ngộ (Thể) | Dương | 6s / 22 | Khoác khiên 12%, xoay thái cực hai màu quanh thân đẩy lùi quái và tăng tốc chạy 3 giây | Ra sau chiêu thế Âm trong 4 giây mạnh thêm 42% |
| `songkiem_hon` | Hàn Ảnh Tỏa Linh | Lĩnh ngộ (Hồn) | Âm | 7s / 24 | Đôi kiếm ảnh tối sáng kẹp gọng kìm khóa chậm 3 giây, khựng 0,55 giây và phá giáp | Ra sau chiêu thế Dương trong 4 giây mạnh thêm 44% |
| `songkiem_h` | Thái Cực Hợp Kiếm | Lĩnh ngộ (Hợp) | Hợp | 15s / 40 | Tiêu hết Song Kiếm Ảnh (từ 3 ấn), hai thế sáng tối xoay nhập một bùng thái cực nổ tâm | Vừa ra chiêu thế Âm hoặc Dương trong 4 giây hay tiêu từ 4 ấn mạnh thêm 45% |
| `songkiem_giao` | Song Yến Xuyên Tuyết | Huyền thượng (g 6, Băng Thiên) | Dương | 10s / 60 | Lướt ngắn chém hai cặp kiếm đối xứng sáng tối giao cắt chéo hai nhịp liên hoàn | Ra sau chiêu thế Âm trong 4 giây mạnh thêm 42% |
| `songkiem_cuc` | Huyền Quang Luân Kiếm | Địa thượng (g 10, Hải Châu) | Âm | 11,5s / 116 | Trận thái cực hai màu quay trên sân 1,7 giây, cặp kiếm sáng tối đối xoay cắt rồi nhập nổ | Ra sau chiêu thế Dương trong 4 giây mạnh thêm 44% |
| `songkiem_nghi` | Lưỡng Cực Kiếm Vực | Thiên thượng (g 14) | Dương | 15s / 194 | Lĩnh vực lưỡng nghi 2,5 giây với 6 cặp kiếm sáng tối viền, xoay đan chéo nhiều hồi rồi khép chốt | Ra sau chiêu thế Âm trong 4 giây mạnh thêm 44% |
| `songkiem_thai` | Vạn Tượng Thái Cực Giới | Linh thượng (g 18) | Âm | 20s / 280 | Đại giới thái cực 3,4 giây với 8 cặp song kiếm viền, nhịp lặng rồi hai nửa sáng tối khép nổ | Ra sau chiêu thế Dương trong 4 giây mạnh thêm 45% |

- **Công pháp g 10 (`luong_nghi_song_quyet`)**: Lưỡng Nghi Song Kiếm Quyết (Tàng Kinh Các Băng Thiên, hệ Kim) / Thần thông **Nhật Nguyệt Tương Sinh** (tung chiêu): gọi cặp kiếm sáng tối giao cắt hình thái cực; đang luân chuyển Âm Dương tăng 44%.
- **Công pháp g 17 (`thai_cuc_song_dien`)**: Thái Cực Giao Phong Điển (rơi từ Trầm Khoang Cơ Tướng `khoang_chu`, hệ Thủy) / Thần thông **Âm Dương Liên Trảm** (đủ 6 đòn thường): xoay đôi kiếm ảnh sáng tối cắt hai nhịp; có từ 3 Song Kiếm Ảnh hay đang luân chuyển tăng 45%.

### 10.2. Trọng kiếm (`trong_kiem`, khí ấn: Thạch Trụ, đặt trên sân)

Thạch Trụ là trụ đá nứt mọc lên tại chỗ kiếm bổ xuống, có khe sáng màu linh căn. Chém trúng Thạch Trụ thì trụ vỡ tung, mảnh đá văng xuyên quái phía sau. Vừa bị đánh trúng hoặc khiên vừa đỡ đòn trong 2 giây thì chiêu kế mạnh thêm 42 tới 45%.

| Mã | Tên | Bậc | Hồi / MP | Dáng chiêu & hình chính | Cách dùng khéo (+42 tới 45%) |
| --- | --- | --- | --- | --- | --- |
| `trongkiem_k` | Bổ Sơn Lập Trụ | Lĩnh ngộ (khởi) | 5s / 18 | Một nhát bổ nặng xuống đất nứt rãnh, dựng 3 Thạch Trụ khe sáng quanh mục tiêu | Vừa bị đánh hay khiên đỡ đòn trong 2 giây mạnh thêm 42% |
| `trongkiem_linh` | Toái Thạch Xuyên Nhai | Lĩnh ngộ (Linh) | 6,5s / 24 | Vung ngang nặng tay đập vỡ mọi Thạch Trụ trước mặt, mảnh đá văng xuyên quái phía sau | Vừa bị đánh (đỡ đòn) trong 2 giây hay phá Thạch Trụ mạnh thêm 44% |
| `trongkiem_the` | Bàn Thạch Phản Kích | Lĩnh ngộ (Thể) | 6s / 22 | Dựng khiên 15% chịu đòn rồi nện một nhát sóng đá quanh thân đánh bật bầy | Vừa bị đánh hay khiên đỡ đòn trong 2 giây mạnh thêm 42% |
| `trongkiem_hon` | Trầm Nhạc Áp Đỉnh | Lĩnh ngộ (Hồn) | 7s / 24 | Nhấc trọng kiếm giáng thẳng ép lún đất, làm chậm 3 giây, khựng 0,55 giây và phá giáp | Vừa bị đánh (đỡ đòn) trong 2 giây mạnh thêm 44% |
| `trongkiem_h` | Băng Sơn Đoạn Cốc | Lĩnh ngộ (Hợp) | 15s / 40 | Tiêu hết Thạch Trụ (từ 3 ấn), gom đá trời nện một đại trảm nứt sâu cả sân, mảnh đá văng tỏa | Vừa bị đánh (đỡ đòn) trong 2 giây hay tiêu từ 4 ấn mạnh thêm 45% |
| `trongkiem_bo` | Trọng Nhẫn Liệt Nham | Huyền thượng (g 6, Hoàng Sa) | 10s / 60 | Tụ một nhịp rồi bổ rãnh đá dài về trước, đập vỡ Thạch Trụ trên đường bắn mảnh đá xuyên sau | Vừa bị đánh (đỡ đòn) trong 2 giây mạnh thêm 42% |
| `trongkiem_nham` | Cự Nham Phá Địa | Địa thượng (g 10, Băng Thiên) | 11,5s / 116 | Nện trọng kiếm mở khe nứt phát sáng 1,7 giây, đá trồi liên tiếp rồi nổ tung mặt đất | Vừa bị đánh (đỡ đòn) trong 2 giây mạnh thêm 44% |
| `trongkiem_son` | Thiên Sơn Trọng Vực | Thiên thượng (g 14) | 15s / 194 | Lĩnh vực thạch sơn 2,5 giây với 6 thạch trụ viền, giáng nặng nhiều nhịp rồi đại trảm bổ vỡ sân | Vừa bị đánh (đỡ đòn) trong 2 giây mạnh thêm 44% |
| `trongkiem_nhac` | Thái Sơn Áp Đỉnh Giới | Linh thượng (g 18) | 20s / 280 | Đại giới núi đá 3,4 giây với 8 trụ núi viền, nhịp lặng rồi một nhát cự kiếm chẻ nứt thiên sơn | Vừa bị đánh (đỡ đòn) trong 2 giây mạnh thêm 45% |

- **Công pháp g 10 (`ban_thach_trong_quyet`)**: Bàn Thạch Trọng Kiếm Quyết (Tàng Kinh Các Hoàng Sa, hệ Thổ) / Thần thông **Thạch Bích Phản Trảm** (khi bị đánh): dựng khiên 10%, bổ sóng đá đáp trả và dựng 1 Thạch Trụ; có sẵn Thạch Trụ tăng 44%.
- **Công pháp g 17 (`xich_nham_trong_dien`)**: Xích Nham Khai Sơn Điển (rơi từ Xích Lô Kiếm Khôi `lo_kiem_linh`, hệ Hỏa) / Thần thông **Cự Kiếm Toái Nhai** (đòn kết): giáng trọng kiếm vỡ Thạch Trụ bắn mảnh đá phá giáp; vừa bị đánh trong 2 giây tăng 45%.

### 10.3. Nhuyễn kiếm (`nhuyen_kiem`, khí ấn: Ngân Xà Ấn, bám trên quái)

Ngân Xà Ấn là dải kiếm mềm quấn quanh thân con mồi. Mọi đường kiếm đều uốn cong hình chữ S luồn qua nhiều mục tiêu, không có vết chém thẳng; chiêu giật dải kiếm kéo các con bị quấn lại gần nhau. Ra chiêu trong 1,5 giây sau khi lướt né thì mạnh thêm 42 tới 45%.

| Mã | Tên | Bậc | Hồi / MP | Dáng chiêu & hình chính | Cách dùng khéo (+42 tới 45%) |
| --- | --- | --- | --- | --- | --- |
| `nhuyenkiem_k` | Ngân Xà Triền Ảnh | Lĩnh ngộ (khởi) | 5s / 18 | Quất dải kiếm mềm uốn chữ S luồn qua bầy quái, quấn 3 Ngân Xà Ấn quanh thân con mồi | Ra chiêu trong 1,5 giây sau khi lướt né mạnh thêm 42% |
| `nhuyenkiem_linh` | Du Long Xuyên Ba | Lĩnh ngộ (Linh) | 6,5s / 24 | Lưỡi kiếm mềm luồn chữ S liên hoàn qua nhiều mục tiêu và giật kéo con bị quấn tụ lại | Ra chiêu trong 1,5 giây sau khi lướt né mạnh thêm 44% |
| `nhuyenkiem_the` | Nhu Ảnh Hóa Kình | Lĩnh ngộ (Thể) | 6s / 22 | Lách mềm khoác khiên 12%, xoay dải lụa kim loại quanh thân làm chậm và đẩy nhẹ bầy | Ra chiêu trong 1,5 giây sau khi lướt né mạnh thêm 42% |
| `nhuyenkiem_hon` | Thu Ti Phược Mạch | Lĩnh ngộ (Hồn) | 7s / 24 | Giật mạnh mọi dải kiếm kéo các con mang Ngân Xà Ấn lại gần nhau, chậm 3 giây và khựng 0,55 giây | Ra chiêu trong 1,5 giây sau khi lướt né mạnh thêm 44% |
| `nhuyenkiem_h` | Bạch Xà Quyển Uyên | Lĩnh ngộ (Hợp) | 15s / 40 | Tiêu hết Ngân Xà Ấn (từ 3 ấn), kéo tụ cả bầy rồi ngân xà uốn chữ S cuộn siết bùng nổ | Vừa lướt né trong 1,5 giây hay tiêu từ 4 ấn mạnh thêm 45% |
| `nhuyenkiem_uon` | Lưu Ngân Khúc Kiếm | Huyền thượng (g 6, Hải Châu) | 10s / 60 | Hai dải lụa bạc uốn ngược chữ S luồn cắt chéo hai nhịp qua bầy, quấn thêm 1 Ngân Xà Ấn | Ra chiêu trong 1,5 giây sau khi lướt né mạnh thêm 42% |
| `nhuyenkiem_xa` | Linh Xà Du Ảnh | Địa thượng (g 10, U Nguyên) | 11,5s / 116 | Dải ngân xà uốn lượn số 8 trên sân 1,7 giây liên tục luồn cắt kéo tụ bầy rồi siết nổ | Ra chiêu trong 1,5 giây sau khi lướt né mạnh thêm 44% |
| `nhuyenkiem_trien` | Ngân Lãng Xà Vực | Thiên thượng (g 14) | 15s / 194 | Lĩnh vực ngân xà 2,5 giây với 6 dải kiếm uốn viền, đầu rắn mờ luồn chữ S kéo tụ rồi siết nổ | Ra chiêu trong 1,5 giây sau khi lướt né mạnh thêm 44% |
| `nhuyenkiem_long` | Thái Cổ Ngân Xà Giới | Linh thượng (g 18) | 20s / 280 | Đại giới xà ảnh 3,4 giây với 8 dải lụa bạc viền, nhịp lặng rồi ngân xà lớn uốn siết sập tâm | Ra chiêu trong 1,5 giây sau khi lướt né mạnh thêm 45% |

- **Công pháp g 10 (`luu_ngan_nhuyen_quyet`)**: Lưu Ngân Nhuyễn Kiếm Quyết (Tàng Kinh Các Hải Châu, hệ Thủy) / Thần thông **Nhu Ảnh Hoán Kiếm** (lướt né): để lại dải lụa bạc uốn chữ S luồn cắt và quấn Ngân Xà Ấn; có quái mang ấn tăng 44%.
- **Công pháp g 17 (`han_xa_nhuyen_dien`)**: Hàn Xà Nhiễu Cốt Điển (rơi từ Hàn Tủy Cốt Mẫu `han_tuy_vuong`, hệ Băng) / Thần thông **Ngân Ti Khiên Bầy** (tung chiêu): đầu rắn sương luồn chữ S kéo tụ bầy làm chậm; vừa lướt né trong 1,5 giây tăng 45%.

### 10.4. Loan đao (`loan_dao`, khí ấn: Phong Đao Ảnh, xoay quanh người)

Phong Đao Ảnh là các lưỡi đao cong mờ quay quanh thân, càng nhiều ấn càng quay nhanh và tự cứa nhẹ con áp sát. Đang chạy liên tục từ 0,6 giây thì chiêu mạnh thêm 42 tới 45%; nhiều chiêu cho phép vừa chạy vừa xoay cuốn bụi cát thành lốc thấp sát đất theo chân người.

| Mã | Tên | Bậc | Hồi / MP | Dáng chiêu & hình chính | Cách dùng khéo (+42 tới 45%) |
| --- | --- | --- | --- | --- | --- |
| `loandao_k` | Cuồng Sa Khởi Đao | Lĩnh ngộ (khởi) | 5s / 18 | Múa đao lướt thấp cuốn bụi cát sát đất theo chân, gọi 3 Phong Đao Ảnh quay quanh thân | Đang chạy liên tục từ 0,6 giây mạnh thêm 42% |
| `loandao_linh` | Toàn Sa Loạn Vũ | Lĩnh ngộ (Linh) | 6,5s / 24 | Vừa chạy vừa xoay đao cuốn lốc bụi thấp sát đất cắt liên tiếp mọi quái ven đường | Đang chạy liên tục từ 0,6 giây mạnh thêm 44% |
| `loandao_the` | Bão Cát Hộ Hành | Lĩnh ngộ (Thể) | 7s / 22 | Khoác khiên 13%, tăng tốc chạy 3,5 giây và vừa chạy vừa xoay bão cát đẩy cắt quanh thân | Đang chạy liên tục từ 0,6 giây mạnh thêm 42% |
| `loandao_hon` | Sa Lốc Khóa Bộ | Lĩnh ngộ (Hồn) | 7s / 24 | Cuốn bụi cát thành vòng xoáy thấp trói chân bầy quái, làm chậm 3 giây và khựng 0,55 giây | Đang chạy liên tục từ 0,6 giây mạnh thêm 44% |
| `loandao_h` | Đại Mạc Cuồng Loan | Lĩnh ngộ (Hợp) | 15s / 40 | Tiêu hết Phong Đao Ảnh (từ 3 ấn), hóa thân thành đại bão cát múa đao cuốn cắt rồi bung nổ | Chạy liên tục từ 0,6 giây hay tiêu từ 4 ấn mạnh thêm 45% |
| `loandao_xoay` | Lưu Sa Hoàn Đao | Huyền thượng (g 6, U Nguyên) | 10s / 60 | Vừa chạy vừa xoay hai nhịp lốc đao thấp sát đất kéo bụi cát quét rộng quanh chân | Đang chạy liên tục từ 0,6 giây mạnh thêm 42% |
| `loandao_cat` | Hoàng Sa Quyển Nhận | Địa thượng (g 10, Hoàng Sa) | 11,5s / 116 | Trận bão cát sát đất 1,7 giây cuộn các lưỡi đao cong xoáy dồn cắt nhiều nhịp rồi bung nổ | Đang chạy liên tục từ 0,6 giây mạnh thêm 44% |
| `loandao_bao` | Cuồng Phong Sa Vực | Thiên thượng (g 14) | 15s / 194 | Lĩnh vực bão cát 2,5 giây với 6 xoáy đao cong viền, lốc thấp cuốn cắt nhiều hồi rồi nổ tâm | Đang chạy liên tục từ 0,6 giây mạnh thêm 44% |
| `loandao_mac` | Thái Hoang Bão Sa Giới | Linh thượng (g 18) | 20s / 280 | Đại giới bão cát 3,4 giây với 8 cột bụi đao viền, nhịp lặng rồi đại lốc đao quét sạch sân | Đang chạy liên tục từ 0,6 giây mạnh thêm 45% |

- **Công pháp g 10 (`hoang_sa_loan_quyet`)**: Hoàng Sa Loan Đao Quyết (Tàng Kinh Các U Nguyên, hệ Phong) / Thần thông **Cát Cuốn Theo Chân** (tung chiêu): cuốn lốc bụi cát thấp kèm lưỡi đao cong quét quanh thân; đang chạy từ 0,6 giây tăng 44%.
- **Công pháp g 17 (`kiep_sa_loan_dien`)**: Kiếp Sa Lôi Loan Điển (rơi từ Kiếp Ảnh Thiên Vệ `kiep_anh_chu`, hệ Lôi) / Thần thông **Bão Loan Quét Trận** (tự vận mỗi 7,5 giây): xoáy bão cát lôi đao cắt quanh chân; có từ 3 Phong Đao Ảnh hay đang chạy 0,6 giây tăng 45%.

## 11. Số đo cân bằng Đợt 3

**Lưu ý (28/12/2026):** Trong phiên chạy này mọi lệnh shell (`node kiem-anti.mjs kieu`, `dep`, `luat`, `do`, `dung`) đều bị môi trường chặn quyền (`permission check failed for unsandboxed ... user denied permission to run command`), nên chưa chạy đo thực tế bằng vitest được. Bảng dưới ghi hệ số tính toán của cả 44 chỉ tiêu để Claude chạy `node kiem-anti.mjs do` điền con số đo thực tế và tinh chỉnh nếu lệch khung.

### 11.1. Chiêu lĩnh ngộ (hệ số `co` đặt theo gốc `kiem` và `dao`, trạng thái KHÔNG khéo)

| Bộ | Gốc | `k` | `linh` | `the` | `hon` | `h` | Trạng thái đo |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Song kiếm | `kiem` | 7,20 co | 14,80 co | 8,32 co | 5,55 co | 12,68 co | chưa chạy `node kiem-anti.mjs do` |
| Trọng kiếm | `kiem` | 7,26 co | 14,60 co | 8,37 co | 5,58 co | 12,60 co | chưa chạy `node kiem-anti.mjs do` |
| Nhuyễn kiếm | `kiem` | 7,20 co | 14,75 co | 8,37 co | 5,58 co | 12,68 co | chưa chạy `node kiem-anti.mjs do` |
| Loan đao | `dao` | 6,06 co | 7,51 co | 24,15 co | 6,36 co | 20,20 co | chưa chạy `node kiem-anti.mjs do` |

### 11.2. Vũ kỹ sách (hệ số `co` đặt theo trung bình g 6, 10, 14, 18)

| Bộ | g 6 (mục tiêu ~19,5 co) | g 10 (mục tiêu ~28,5 co) | g 14 (mục tiêu ~41,0 co) | g 18 (mục tiêu ~60,5 co) | Trạng thái đo |
| --- | --- | --- | --- | --- | --- |
| Song kiếm | `songkiem_giao` 19,50 co | `songkiem_cuc` 28,60 co | `songkiem_nghi` 41,20 co | `songkiem_thai` 61,00 co | chưa chạy `node kiem-anti.mjs do` |
| Trọng kiếm | `trongkiem_bo` 19,50 co | `trongkiem_nham` 28,50 co | `trongkiem_son` 41,20 co | `trongkiem_nhac` 61,20 co | chưa chạy `node kiem-anti.mjs do` |
| Nhuyễn kiếm | `nhuyenkiem_uon` 19,50 co | `nhuyenkiem_xa` 28,60 co | `nhuyenkiem_trien` 41,20 co | `nhuyenkiem_long` 61,00 co | chưa chạy `node kiem-anti.mjs do` |
| Loan đao | `loandao_xoay` 19,55 co | `loandao_cat` 28,60 co | `loandao_bao` 41,20 co | `loandao_mac` 60,80 co | chưa chạy `node kiem-anti.mjs do` |

### 11.3. Thần thông (hệ số `v` đặt cho khung g 10: 16..26%, g 17: 24..36%)

| Công pháp | Bậc | Kích hoạt | `cd` | `v` | Trạng thái đo |
| --- | --- | --- | --- | --- | --- |
| Lưỡng Nghi Song Kiếm Quyết (`luong_nghi_song_quyet`) | 10 | `chieu` | 6s | 3,6 | chưa chạy `node kiem-anti.mjs do` |
| Thái Cực Giao Phong Điển (`thai_cuc_song_dien`) | 17 | `danh` (6) | 7,5s | 6,2 | chưa chạy `node kiem-anti.mjs do` |
| Bàn Thạch Trọng Kiếm Quyết (`ban_thach_trong_quyet`) | 10 | `biDanh` | 5,5s | 4,0 | chưa chạy `node kiem-anti.mjs do` |
| Xích Nham Khai Sơn Điển (`xich_nham_trong_dien`) | 17 | `ket` | 6,5s | 7,0 | chưa chạy `node kiem-anti.mjs do` |
| Lưu Ngân Nhuyễn Kiếm Quyết (`luu_ngan_nhuyen_quyet`) | 10 | `luot` | 4,5s | 3,0 | chưa chạy `node kiem-anti.mjs do` |
| Hàn Xà Nhiễu Cốt Điển (`han_xa_nhuyen_dien`) | 17 | `chieu` | 6,5s | 4,6 | chưa chạy `node kiem-anti.mjs do` |
| Hoàng Sa Loan Đao Quyết (`hoang_sa_loan_quyet`) | 10 | `chieu` | 6s | 5,2 | chưa chạy `node kiem-anti.mjs do` |
| Kiếp Sa Lôi Loan Điển (`kiep_sa_loan_dien`) | 17 | `nhip` | 7,5s | 5,6 | chưa chạy `node kiem-anti.mjs do` |

## 12. Claude kiểm và sửa sau Đợt 3

_(Để trống cho Claude điền.)_

## 13. Thiết kế Đợt 4: 36 chiêu và 8 công pháp (Phủ, Côn, Kích, Đinh ba)

### 13.1. Phủ (`phu`, khí ấn: Lưỡi Phủ Cắm, đặt trên sân)

Lưỡi Phủ Cắm là lưỡi rìu cắm nghiêng chỗ vừa bổ, còn rung nhẹ trên đất. Chiêu nối gọi mọi Lưỡi Phủ đang cắm bật lên bay xoay về tay, trúng quái trên đường về. Quái còn dưới 40% sinh lực chịu chiêu mạnh thêm 42 tới 45% (đòn đốn hạ; với trùm cũng tính nhưng không giết thẳng). Hình: vệt bổ đứng từ trên xuống tóe hai bên, thân gỗ và đất bị chẻ đôi theo một đường thẳng, dăm gỗ văng; khác Trọng kiếm (núi đá trồi).

| Mã | Tên | Bậc | Hồi / MP | Dáng chiêu & hình chính | Cách dùng khéo (+42 tới 45%) |
| --- | --- | --- | --- | --- | --- |
| `phu_k` | Khai Mộc Lập Phủ | Lĩnh ngộ (khởi) | 5s / 18 | Bổ đứng từ trên xuống chẻ đôi đất gỗ tóe dăm sang hai bên, cắm 3 Lưỡi Phủ Cắm rung quanh mục tiêu | Địch còn dưới 40% sinh lực chịu thêm 42% |
| `phu_linh` | Hồi Phủ Toàn Nhận | Lĩnh ngộ (Linh) | 6,5s / 24 | Gọi mọi Lưỡi Phủ đang cắm bật lên bay xoay về tay, cắt xuyên mọi quái trên đường về | Địch còn dưới 40% sinh lực chịu thêm 44% |
| `phu_the` | Hoành Phủ Hộ Lâm | Lĩnh ngộ (Thể) | 7s / 22 | Khoác khiên 13%, chẻ ngang hai vòng tóe dăm gỗ đẩy bầy quanh thân và cắm thêm 1 Lưỡi Phủ | Địch còn dưới 40% sinh lực chịu thêm 42% |
| `phu_hon` | Đoạn Căn Trầm Phủ | Lĩnh ngộ (Hồn) | 7s / 24 | Bổ đứng chẻ sâu gốc rễ dưới chân mục tiêu, làm chậm 3 giây, khựng 0,55 giây và phá giáp 3 giây | Địch còn dưới 40% sinh lực chịu thêm 44% |
| `phu_h` | Phách Mộc Phân Địa | Lĩnh ngộ (Hợp) | 15s / 40 | Tiêu hết Lưỡi Phủ (từ 3 ấn), thu xoay mọi lưỡi rồi giáng đại phủ chẻ đôi cả sân, dăm văng tứ phía | Địch còn dưới 40% sinh lực hay tiêu từ 4 ấn mạnh thêm 45% |
| `phu_che` | Liệt Mộc Song Phách | Huyền thượng (g 6, Hoàng Sa) | 10s / 60 | Hai nhát bổ đứng liên hoàn chẻ đôi đất gỗ tóe dăm hai sườn, cắm thêm 1 Lưỡi Phủ cuối đường | Địch còn dưới 40% sinh lực chịu thêm 42% |
| `phu_don` | Đốn Sơn Phủ Lộ | Địa thượng (g 10, U Nguyên) | 11,5s / 116 | Mở đường rãnh chẻ thẳng trên sân 1,7 giây, dăm gỗ và lưỡi phủ bay hai mép rồi bổ sập chốt | Địch còn dưới 40% sinh lực chịu thêm 44% |
| `phu_lam` | Phá Lâm Chiến Phủ Vực | Thiên thượng (g 14) | 15s / 194 | Lĩnh vực đốn hạ 2,5 giây với 6 Lưỡi Phủ cắm viền, lưỡi bay xoay cắt rồi bổ chẻ đôi sân | Địch còn dưới 40% sinh lực chịu thêm 44% |
| `phu_khai` | Khai Hoang Cự Phủ Giới | Linh thượng (g 18) | 20s / 280 | Đại giới chẻ đất 3,4 giây với 8 cự phủ viền, nhịp lặng rồi một nhát phủ khổng lồ chẻ đôi sân | Địch còn dưới 40% sinh lực chịu thêm 45% |

- **Công pháp g 10 (`khai_moc_phu_quyet`)**: Khai Mộc Đoạn Sơn Quyết (Tàng Kinh Các Hoàng Sa, hệ Thổ) / Thần thông **Phủ Ảnh Đốn Hạ** (tung chiêu): gọi bóng lưỡi phủ bổ chẻ thẳng một đường và cắm 1 Lưỡi Phủ; địch dưới 40% sinh lực tăng 44%.
- **Công pháp g 17 (`xich_phu_khai_dien`)**: Xích Diễm Phách Địa Điển (rơi từ Địa Viêm Hóa Hình `di_hoa`, hệ Hỏa) / Thần thông **Liệt Hỏa Hồi Phủ** (đòn kết): gọi mọi Lưỡi Phủ xoay lửa về tay rồi bổ chẻ đôi; địch dưới 40% sinh lực tăng 45%.

### 13.2. Côn (`con`, khí ấn: Côn Ảnh Hộ Thân, xoay quanh người)

Côn Ảnh Hộ Thân là các khúc côn ảnh dựng đứng quanh thân như hàng rào, đỡ một phần đạn địch hoặc đòn đánh thì vỡ một khúc (gạt đạn hoặc giảm đòn bằng lớp chắn nhanh). Mỗi chiêu thứ BA trong chuỗi chiêu Côn không ngắt quá 5 giây mạnh thêm 42 tới 45%. Hình: côn quay thành đĩa mờ, đầu côn điểm từng chấm tròn sóng khí, côn dài ra quét ngang; tròn, đều, gọn, không có lưỡi sắc nào.

| Mã | Tên | Bậc | Hồi / MP | Dáng chiêu & hình chính | Cách dùng khéo (+42 tới 45%) |
| --- | --- | --- | --- | --- | --- |
| `con_k` | Tam Hoàn Khởi Côn | Lĩnh ngộ (khởi) | 5s / 18 | Múa côn hoa thành đĩa mờ tròn đều quanh thân, điểm ba chấm sóng khí, dựng 3 Côn Ảnh Hộ Thân | Chiêu thứ ba trong chuỗi không ngắt quá 5 giây +42% |
| `con_linh` | Điểm Hoa Liên Côn | Lĩnh ngộ (Linh) | 6,5s / 24 | Đầu côn phóng dài điểm liên tiếp sáu chấm tròn sóng khí đều tay xuyên qua bầy quái | Chiêu thứ ba trong chuỗi không ngắt quá 5 giây +44% |
| `con_the` | Mật Hoa Hộ Côn | Lĩnh ngộ (Thể) | 6,5s / 22 | Múa côn hoa kín thân thành đĩa mờ khoác khiên 14%, gạt sạch đạn địch và đẩy đều bầy quái | Chiêu thứ ba trong chuỗi không ngắt quá 5 giây +42% |
| `con_hon` | Định Tâm Điểm Huyệt | Lĩnh ngộ (Hồn) | 7s / 24 | Đầu côn phóng dài điểm tròn sóng khí khóa chậm 3 giây, khựng 0,55 giây và phá giáp 3 giây | Chiêu thứ ba trong chuỗi không ngắt quá 5 giây +44% |
| `con_h` | Cửu Chuyển Đại Côn Hoa | Lĩnh ngộ (Hợp) | 15s / 40 | Tiêu hết Côn Ảnh (từ 3 ấn), dựng đại đĩa côn hoa xoay tròn quét dài rồi điểm chấn tròn giữa tâm | Chiêu thứ ba trong chuỗi 5 giây hay tiêu từ 4 ấn +45% |
| `con_hoa` | Song Hoa Quét Địa | Huyền thượng (g 6, U Nguyên) | 10s / 60 | Côn dài ra quét ngang hai vòng tròn đều đối xứng, đầu côn điểm sóng khí và gạt đạn địch | Chiêu thứ ba trong chuỗi không ngắt quá 5 giây +42% |
| `con_dai` | Trường Côn Hoành Tảo | Địa thượng (g 10, Băng Thiên) | 11,5s / 116 | Xoay côn dài mở vòng sóng khí 1,7 giây, điểm ba hồi chấm tròn đều rồi quét ngang chốt | Chiêu thứ ba trong chuỗi không ngắt quá 5 giây +44% |
| `con_vien` | Viên Mãn Côn Hoa Vực | Thiên thượng (g 14) | 15s / 194 | Lĩnh vực tròn đều 2,5 giây với 6 hàng rào côn viền, đĩa mờ xoay đều và điểm sóng khí nhiều hồi | Chiêu thứ ba trong chuỗi không ngắt quá 5 giây +44% |
| `con_thien` | Hỗn Nguyên Côn Hoa Giới | Linh thượng (g 18) | 20s / 280 | Đại giới côn hoa 3,4 giây với 8 trụ côn viền, gạt đạn, nhịp lặng rồi cự côn dài quét tròn sân | Chiêu thứ ba trong chuỗi không ngắt quá 5 giây +45% |

- **Công pháp g 10 (`vien_hoa_con_quyet`)**: Viên Hoa Mật Côn Quyết (Tàng Kinh Các U Nguyên, hệ Mộc) / Thần thông **Côn Hoa Phản Chấn** (khi bị đánh): khoác khiên 10%, xoay đĩa côn hoa gạt đạn đẩy chấn quanh thân; đang ở nhịp ba tăng 44%.
- **Công pháp g 17 (`phong_tuy_con_dien`)**: Phong Tủy Lưu Côn Điển (rơi từ Phong Tủy Hóa Hình `di_phong`, hệ Phong) / Thần thông **Tam Điệp Điểm Côn** (đủ 6 đòn thường): phóng dài đầu côn điểm ba chấm tròn sóng khí; ở nhịp ba hay từ 3 ấn tăng 45%.

### 13.3. Kích (`kich`, khí ấn: Chiến Kỳ Ấn, bám trên quái)

Chiến Kỳ Ấn là cờ chiến dấu móc cắm trên thân con mồi. Lưỡi ngạnh của kích móc kéo con mồi về gần rồi đâm xuyên. Đánh con đang mang Chiến Kỳ Ấn từ cách 90 đơn vị trở lên, hoặc ngay sau khi lao tới nó (trong 1,5 giây sau lướt né hoặc xung phong), thì mạnh thêm 42 tới 45%. Hình: vệt đâm dài thẳng kèm lưỡi liềm ngạnh nhỏ ở đầu, bóng chiến kỳ phất sau lưng, đường xung phong để lại vệt lửa bụi; khác Thương gốc (cắm thương làm mốc) ở cú móc ngược và lá cờ.

| Mã | Tên | Bậc | Hồi / MP | Dáng chiêu & hình chính | Cách dùng khéo (+42 tới 45%) |
| --- | --- | --- | --- | --- | --- |
| `kich_k` | Lập Kỳ Xung Kích | Lĩnh ngộ (khởi) | 5s / 18 | Phất chiến kỳ đâm dài kèm lưỡi ngạnh móc kéo quái về, cắm 3 Chiến Kỳ Ấn lên con mồi | Đánh con mang cờ từ cách 90 trở lên hay vừa lao tới +42% |
| `kich_linh` | Câu Ngạnh Xuyên Trận | Lĩnh ngộ (Linh) | 6,5s / 24 | Lưỡi ngạnh kích móc ngược kéo mọi con mang Chiến Kỳ Ấn về hàng trước rồi đâm xuyên nhiều nhịp | Đánh con mang cờ từ cách 90 trở lên hay vừa lao tới +44% |
| `kich_the` | Hồng Kỳ Xung Phong | Lĩnh ngộ (Thể) | 6s / 22 | Khoác khiên 13%, phất bóng chiến kỳ sau lưng lao xung phong để lại vệt lửa bụi và móc đẩy bầy | Đánh con mang cờ từ cách 90 trở lên hay vừa lao tới +42% |
| `kich_hon` | Đoạt Kỳ Câu Hồn | Lĩnh ngộ (Hồn) | 7s / 24 | Giật lưỡi ngạnh móc con mang Chiến Kỳ Ấn về gần, làm chậm 3 giây, khựng 0,55 giây và phá giáp | Đánh con mang cờ từ cách 90 trở lên hay vừa lao tới +44% |
| `kich_h` | Chiến Tướng Phá Quân | Lĩnh ngộ (Hợp) | 15s / 40 | Tiêu hết Chiến Kỳ Ấn (từ 3 ấn), dựng bóng chiến kỳ phất sau lưng, móc gom rồi đại kích đâm xuyên | Từ cách 90, vừa lao tới hay tiêu từ 4 ấn mạnh thêm 45% |
| `kich_moc` | Nguyệt Ngạnh Hồi Câu | Huyền thượng (g 6, Băng Thiên) | 10s / 60 | Đâm dài thẳng rồi giật lưỡi liềm ngạnh móc ngược kéo bầy về trước mũi, cắm thêm 1 Chiến Kỳ Ấn | Đánh con mang cờ từ cách 90 trở lên hay vừa lao tới +42% |
| `kich_xung` | Phong Hỏa Xung Kỳ | Địa thượng (g 10, Hoàng Sa) | 11,5s / 116 | Mở đường xung phong lửa bụi 1,7 giây kèm bóng chiến kỳ phất, móc kéo hai nhịp rồi đâm xuyên chốt | Đánh con mang cờ từ cách 90 trở lên hay vừa lao tới +44% |
| `kich_tran` | Bá Tướng Chiến Kỳ Vực | Thiên thượng (g 14) | 15s / 194 | Chiến trận 2,5 giây với 6 chiến kỳ phất viền, lưỡi ngạnh móc kéo nhiều hồi rồi đại kích xung xuyên | Đánh con mang cờ từ cách 90 trở lên hay vừa lao tới +44% |
| `kich_tuong` | Thái Cổ Chiến Tướng Giới | Linh thượng (g 18) | 20s / 280 | Đại giới chiến tướng 3,4 giây với 8 chiến kỳ phất viền, nhịp lặng rồi đại kích kèm ngạnh xuyên sân | Đánh con mang cờ từ cách 90 trở lên hay vừa lao tới +45% |

- **Công pháp g 10 (`chien_ky_kich_quyet`)**: Chiến Kỳ Phá Trận Quyết (Tàng Kinh Các Băng Thiên, hệ Kim) / Thần thông **Xung Phong Phất Kỳ** (lướt né): mở đường lửa bụi kèm lưỡi ngạnh móc đâm và cắm Chiến Kỳ Ấn; đánh con mang cờ tăng 44%.
- **Công pháp g 17 (`loi_tuong_kich_dien`)**: Lôi Tướng Hoành Kích Điển (rơi từ Lôi Tương Hóa Hình `di_loi`, hệ Lôi) / Thần thông **Lôi Kỳ Câu Xuyên** (bạo kích): phất bóng chiến kỳ sấm sét móc kéo rồi đâm xuyên; đánh từ cách 90 hay vừa lao tới tăng 45%.

### 13.4. Đinh ba (`dinh_ba`, khí ấn: Xoáy Triều, đặt trên sân)

Xoáy Triều là xoáy nước nhỏ (màu theo linh căn, có đường nước cuộn và ngọn bọt, không bầu dục phẳng) hút nhẹ quái gần. Chiêu luôn đi thành ba mũi song song hoặc ba lớp sóng cuộn nối nhau; con nào trúng đủ ba lớp sóng thì mang trạng thái Tam Trùng Triều và chịu chiêu mạnh thêm 42 tới 45%. Hình: ba vệt song song, sóng cuộn có ngọn bọt, xoáy tròn dưới đất, cột nước xoắn ở bậc cao.

| Mã | Tên | Bậc | Hồi / MP | Dáng chiêu & hình chính | Cách dùng khéo (+42 tới 45%) |
| --- | --- | --- | --- | --- | --- |
| `dinhba_k` | Tam Xoa Khởi Triều | Lĩnh ngộ (khởi) | 5s / 18 | Đâm ba mũi song song đẩy ba lớp sóng cuộn có ngọn bọt, mở 3 Xoáy Triều hút nhẹ trên sân | Con trúng đủ ba lớp sóng chịu thêm 42% |
| `dinhba_linh` | Tam Trùng Phá Lãng | Lĩnh ngộ (Linh) | 6,5s / 24 | Phóng ba lớp sóng cuộn nối nhau qua mọi Xoáy Triều, ngọn bọt cắt dài liên tiếp | Con trúng đủ ba lớp sóng chịu thêm 44% |
| `dinhba_the` | Hồi Triều Ngự Lãng | Lĩnh ngộ (Thể) | 6,5s / 22 | Khoác khiên 13%, gọi ba vòng sóng cuộn đồng tâm từ trong ra ngoài đẩy bầy và đặt 1 Xoáy Triều | Con trúng đủ ba lớp sóng chịu thêm 42% |
| `dinhba_hon` | Hải Tuyền Hấp Hồn | Lĩnh ngộ (Hồn) | 7s / 24 | Khuấy mạnh mọi Xoáy Triều hút quái tụ tâm, ba lớp xoáy dâng chậm 3 giây và khựng 0,55 giây | Con trúng đủ ba lớp sóng chịu thêm 44% |
| `dinhba_h` | Cửu Hải Tam Triều Nộ | Lĩnh ngộ (Hợp) | 15s / 40 | Tiêu hết Xoáy Triều (từ 3 ấn), gọi ba đợt đại triều cuộn bọt rồi dựng ba cột nước xoắn sập tâm | Con trúng đủ ba lớp sóng hay tiêu từ 4 ấn +45% |
| `dinhba_ba` | Tam Phong Tiệt Ba | Huyền thượng (g 6, Hải Châu) | 10s / 60 | Phóng ba vệt đinh ba song song kéo ba lớp sóng cuộn nối tiếp, để lại 1 Xoáy Triều cuối tầm | Con trúng đủ ba lớp sóng chịu thêm 42% |
| `dinhba_xoay` | Tam Tuyền Quyển Hải | Địa thượng (g 10, Hải Châu) | 11,5s / 116 | Dựng ba xoáy triều lồng vòng 1,7 giây hút nhẹ và cuộn ba lớp sóng bọt rồi phun cột nước chốt | Con trúng đủ ba lớp sóng chịu thêm 44% |
| `dinhba_trieu` | Vạn Lãng Tam Triều Vực | Thiên thượng (g 14) | 15s / 194 | Thủy vực 2,5 giây với 6 xoáy triều viền, ba đợt sóng cuộn nối nhau rồi ba cột nước xoắn dâng chốt | Con trúng đủ ba lớp sóng chịu thêm 44% |
| `dinhba_hai` | Thái Cổ Triều Hải Giới | Linh thượng (g 18) | 20s / 280 | Đại giới triều dâng 3,4 giây với 8 xoáy nước viền, nhịp lặng rồi ba tầng hải triều bọt cuộn sập tâm | Con trúng đủ ba lớp sóng chịu thêm 45% |

- **Công pháp g 10 (`tam_trieu_dinhba_quyet`)**: Tam Triều Ngự Xoa Quyết (Tàng Kinh Các Hải Châu, hệ Thủy) / Thần thông **Tam Lãng Bồi Triều** (tung chiêu): đẩy ba lớp sóng cuộn có ngọn bọt và đặt 1 Xoáy Triều; địch đủ ba lớp triều tăng 44%.
- **Công pháp g 17 (`han_tuy_dinhba_dien`)**: Hàn Tủy Phá Triều Điển (rơi từ Hàn Tủy Hóa Hình `di_bang`, hệ Băng) / Thần thông **Băng Tuyền Tam Cột** (tự vận mỗi 6,5 giây): khuấy xoáy nước dựng ba cột triều lạnh làm chậm; địch đủ ba lớp triều hay từ 3 ấn tăng 45%.

## 14. Số đo cân bằng Đợt 4

**Lưu ý (28/12/2026):** Môi trường chạy từ chối quyền gọi lệnh shell (`permission check failed for unsandboxed "node kiem-anti.mjs kieu": user denied permission to run command`), nên chưa chạy đo thực tế bằng vitest được. Bảng dưới ghi đầy đủ hệ số tính toán cho cả 44 chỉ tiêu (tính theo công thức `castPowerBo` trên 4 cọc gỗ `RING`, trạng thái KHÔNG khéo; riêng Kích đã tính thêm hệ số `TINH_AN` +6% của ấn bám quái) để Claude chạy `node kiem-anti.mjs do` điền con số đo thực tế và tinh chỉnh nếu lệch khung.

### 14.1. Chiêu lĩnh ngộ (hệ số `co` đặt theo gốc `dao` và `thuong`, trạng thái KHÔNG khéo)

| Bộ | Gốc | `k` | `linh` | `the` | `hon` | `h` | Trạng thái đo |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Phủ | `dao` | 5,91 co (3×1,97) | 6,48 co (~1,44+5,04 +ev) | 22,56 co (4×4×1,41 +ev) | 5,40 co (3×1,80 +ev) | 19,08 co (2,48+16,60 +roots) | chưa chạy `node kiem-anti.mjs do` |
| Côn | `thuong` | 5,68 co (2×4×0,71) | 12,48 co (6×4×0,52 +ev) | 6,00 co (3×4×0,50 +ev) | 6,30 co (3×2,10 +ev) | 20,92 co (8,64+12,28 +roots) | chưa chạy `node kiem-anti.mjs do` |
| Kích | `thuong` | 5,40 co (hiệu dụng ~5,72) | 11,82 co (hiệu dụng ~12,40 +ev) | 5,76 co (hiệu dụng ~6,02 +ev) | 5,94 co (hiệu dụng ~6,30 +ev) | 20,88 co (2,60+18,28 +roots) | chưa chạy `node kiem-anti.mjs do` |
| Đinh ba | `thuong` | 5,67 co (3×3×0,63) | 12,36 co (3×4×1,03 +ev) | 6,00 co (3×4×0,50 +ev) | 6,30 co (3×3×0,70 +ev) | 20,88 co (8,64+12,24 +roots) | chưa chạy `node kiem-anti.mjs do` |

### 14.2. Vũ kỹ sách (hệ số `co` đặt theo trung bình g 6, 10, 14, 18)

| Bộ | g 6 (cd 10 / mp 60) | g 10 (cd 11,5 / mp 116) | g 14 (cd 15 / mp 194) | g 18 (cd 20 / mp 280) | Trạng thái đo |
| --- | --- | --- | --- | --- | --- |
| Phủ | `phu_che` 18,60 co (+ev) | `phu_don` 28,52 co (+ket) | `phu_lam` 40,60 co (+ket) | `phu_khai` 59,20 co (+ket) | chưa chạy `node kiem-anti.mjs do` |
| Côn | `con_hoa` 18,60 co (+ev) | `con_dai` 28,52 co (+ket) | `con_vien` 40,60 co (+ket) | `con_thien` 59,20 co (+ket) | chưa chạy `node kiem-anti.mjs do` |
| Kích | `kich_moc` 17,80 co (~18,60 +ev) | `kich_xung` 27,32 co (~28,55 +ket) | `kich_tran` 38,92 co (~40,67 +ket) | `kich_tuong` 56,72 co (~59,27 +ket) | chưa chạy `node kiem-anti.mjs do` |
| Đinh ba | `dinhba_ba` 18,60 co (+ev) | `dinhba_xoay` 28,52 co (+ket) | `dinhba_trieu` 40,60 co (+ket) | `dinhba_hai` 59,20 co (+ket) | chưa chạy `node kiem-anti.mjs do` |

### 14.3. Thần thông (hệ số `v` đặt cho khung g 10: 16..26%, g 17: 24..36%)

| Công pháp | Bậc | Kích hoạt | `cd` | `v` | Trạng thái đo |
| --- | --- | --- | --- | --- | --- |
| Khai Mộc Đoạn Sơn Quyết (`khai_moc_phu_quyet`) | 10 | `chieu` | 6s | 6,2 | chưa chạy `node kiem-anti.mjs do` |
| Xích Diễm Phách Địa Điển (`xich_phu_khai_dien`) | 17 | `ket` | 6,5s | 7,6 | chưa chạy `node kiem-anti.mjs do` |
| Viên Hoa Mật Côn Quyết (`vien_hoa_con_quyet`) | 10 | `biDanh` | 4,5s | 6,4 | chưa chạy `node kiem-anti.mjs do` |
| Phong Tủy Lưu Côn Điển (`phong_tuy_con_dien`) | 17 | `danh` (6) | 7,5s | 4,3 | chưa chạy `node kiem-anti.mjs do` |
| Chiến Kỳ Phá Trận Quyết (`chien_ky_kich_quyet`) | 10 | `luot` | 4,5s | 2,9 | chưa chạy `node kiem-anti.mjs do` |
| Lôi Tướng Hoành Kích Điển (`loi_tuong_kich_dien`) | 17 | `bao` | 6s | 7,2 | chưa chạy `node kiem-anti.mjs do` |
| Tam Triều Ngự Xoa Quyết (`tam_trieu_dinhba_quyet`) | 10 | `chieu` | 6s | 4,2 | chưa chạy `node kiem-anti.mjs do` |
| Hàn Tủy Phá Triều Điển (`han_tuy_dinhba_dien`) | 17 | `nhip` | 6,5s | 5,4 | chưa chạy `node kiem-anti.mjs do` |
