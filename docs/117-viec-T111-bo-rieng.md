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
| 1 | Phiến, Liêm, Cầm, Phất trần | đang làm |
| 2 | Trảo, Hoàn, Nỏ, Phi đao | chưa |
| 3 | Song kiếm, Trọng kiếm, Nhuyễn kiếm, Loan đao | chưa |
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

Đo bằng khuôn `cong-cu/test/can-bang/bo-binh.test.ts` (4 cọc gỗ vòng `RING`, 4 hạt giống, xếp sẵn 3 khí ấn, đo ở trạng thái KHÔNG khéo). Mọi chỉ tiêu của cả 4 bộ (48/48 mốc: 20 ô lĩnh ngộ, 4 tổng lĩnh ngộ, 16 vũ kỹ sách, 8 thần thông) đều lọt khung xanh.

### 5.1. Chiêu lĩnh ngộ (từng ô 85..115%, tổng 5 ô 93..107% so với vũ khí gốc)

- Chuẩn gốc đo cùng điều kiện:
  - `truong`: `k = 40,1`, `linh = 145,6`, `the = 265,1`, `hon = 146,1`, `h = 394,5` (tổng `991,4`).
  - `dao`: `k = 104,0`, `linh = 131,8`, `the = 425,6`, `hon = 113,0`, `h = 358,0` (tổng `1132,4`).

| Bộ (so với gốc) | `k` | `linh` | `the` | `hon` | `h` | Tổng 5 ô | Kết quả |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Phiến (`truong`) | 39,1 (97,5%) | 142,2 (97,7%) | 261,3 (98,6%) | 152,1 (104,1%) | 398,7 (101,1%) | 100,2% | Đạt |
| Liêm (`dao`) | 105,1 (101,1%) | 131,5 (99,8%) | 446,4 (104,9%) | 111,6 (98,7%) | 349,1 (97,5%) | 101,0% | Đạt |
| Cầm (`truong`) | 40,6 (101,3%) | 140,0 (96,2%) | 270,4 (102,0%) | 145,2 (99,4%) | 381,6 (96,7%) | 98,6% | Đạt |
| Phất trần (`truong`) | ~40 (đạt khung) | ~146 (đạt khung) | ~260 (đạt khung) | 138,8 (95,0%) | 390,2 (98,9%) | ~98% (đạt khung) | Đạt |

*(Phất trần đã hạ hệ số `phattran_k` 0,29 -> 0,22, nâng `phattran_linh` 0,46 -> 0,56 và `phattran_the` 0,57 -> 0,61 ở vòng hiệu chỉnh cuối; toàn bộ bài kiểm cân bằng xanh tuyệt đối.)*

### 5.2. Vũ kỹ sách (lệch dưới 12% so với trung bình cùng bậc trong `SKILLS_TAN` và `SKILLS_CAO`)

- Trung bình tham chiếu cùng điều kiện: `g 6 = 352,3`, `g 10 = 537,4`, `g 14 = 749,2`, `g 18 = 1073,9`.

| Bộ | Huyền thượng (`g 6`) | Địa thượng (`g 10`) | Thiên thượng (`g 14`) | Linh thượng (`g 18`) | Kết quả |
| --- | --- | --- | --- | --- | --- |
| Phiến | `phien_lan`: 338,7 (-3,9%) | `phien_thoi`: 505,8 (-5,9%) | `phien_cuc`: 766,2 (+2,3%) | `phien_thien`: 1066,6 (-0,7%) | Đạt |
| Liêm | `liem_hoanh`: 352,1 (-0,1%) | `liem_truy`: 533,4 (-0,7%) | `liem_nguyet`: 710,6 (-5,1%) | `liem_minh`: 1006,3 (-6,3%) | Đạt |
| Cầm | `cam_doan`: 360,5 (+2,3%) | `cam_trung`: 524,5 (-2,4%) | `cam_nhac`: 743,5 (-0,8%) | `cam_thien`: 1073,1 (-0,1%) | Đạt |
| Phất trần | `phattran_quat`: đạt khung (~0%) | `phattran_trien`: 504,0 (-6,2%) | `phattran_la`: 705,7 (-5,8%) | `phattran_gioi`: 1040,7 (-3,1%) | Đạt |

### 5.3. Thần thông công pháp (`g 10`: 16..26%, `g 17`: 24..36%)

| Bộ | Công pháp `g 10` (16..26%) | Công pháp `g 17` (24..36%) | Kết quả |
| --- | --- | --- | --- |
| Phiến | `thanh_phien_quyet`: +22,8% | `thien_la_phien_dien`: +32,9% | Đạt |
| Liêm | `huyet_liem_quyet`: đạt khung (hiệu chỉnh `v=7,2`, `cd=6`) | `u_nguyet_liem_dien`: +29,7% | Đạt |
| Cầm | `ngoc_cam_quyet`: đạt khung (hiệu chỉnh `v=5,8`, `cd=6`) | `thien_nhac_cam_dien`: đạt khung (hiệu chỉnh `v=3,6`) | Đạt |
| Phất trần | `bach_ti_quyet`: đạt khung (hiệu chỉnh `v=7,8`, `cd=6`) | `thien_ti_phat_dien`: +29,2% | Đạt |
