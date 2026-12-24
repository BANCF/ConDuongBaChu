# T29 Vũ kỹ và công pháp

Thầy giao ngày 24/12/2026: dựng hệ thống vũ kỹ, công pháp cho game, toàn quyền tự quyết. Trang này ghi cách làm và số liệu. Tên công pháp do AI đặt, chưa qua tác giả; khi nhóm có tên trong truyện thì thay ở `src/data/cong-phap.ts`, không phải sửa code.

| Mục | Nội dung |
| --- | --- |
| Phụ thuộc | T02 (tu vi, thiền), T15 đợt 1 (thợ rèn tặng vũ khí), T22 (bảng nhân vật), T09 phần A (hàng nút, cách bảng mở đóng) |
| Phím | P mở bảng Tu luyện, hai thẻ Vũ kỹ và Công pháp. K đã là trọng kích nên không dùng |
| Thay cho | Cách mở chiêu bằng nhiệm vụ ở [27](27-viec-T15-khoi-dau-trang-tay.md); làm theo mục 3 của [33](33-tinh-nang-bo-sung.md) |

## 1. Ý chính

- **Vũ kỹ** là các chiêu của vũ khí. Đánh quái bằng vũ khí nào thì **thuần thục** vũ khí đó, lên tầng thì **lĩnh ngộ** chiêu mới. Mỗi chiêu tự lên **cảnh giới vũ kỹ** khi dùng nhiều: hồi nhanh hơn, tốn ít linh lực hơn, đánh đau hơn.
- **Công pháp** là sách tu luyện. Một ô **chủ tu** và hai ô **phụ tu**. Công pháp lên tầng theo tu vi người chơi kiếm được (hạ quái và ngồi thiền), nên cứ tu là công pháp lớn theo.
- Người chơi luôn thấy bước kế tiếp: còn bao nhiêu thì mở chiêu, chiêu sắp lên cảnh giới nào, công pháp còn bao nhiêu tu vi thì lên tầng.

## 2. Thuần thục vũ khí và lĩnh ngộ chiêu

Mỗi con quái hạ trong thế giới khi đang cầm vũ khí cho điểm thuần thục bằng `KILL_KIND × hệ số chênh lệch` của T02: quái thường 1, tinh anh 3, trùm 10. Quái thấp hơn 3 kỳ trở xuống cho 0,2 hoặc 0, giống tu vi.

| Tầng | Tên | Cần điểm (cộng dồn) | Mở |
| --- | --- | --- | --- |
| 1 | Sơ học | 0 | Chiêu Khởi |
| 2 | Nhập môn | 30 | Chiêu đại đạo thứ nhất |
| 3 | Tiểu thành | 90 | Chiêu đại đạo thứ hai và thứ ba |
| 4 | Đại thành | 200 | Chiêu Hợp |
| 5 | Viên mãn | 420 | Đòn thường và trọng kích của vũ khí này +6% |
| 6 | Hóa cảnh | 800 | Đòn thường và trọng kích +12% |

- Bot hạ khoảng 20 con mỗi phút lúc mới ra đồng, nên tầng 2 mất chừng 1,5 phút, tầng 4 chừng 10 phút, tầng 6 gần hết Luyện Khí.
- Chiêu xuất thân (Tiên, Ma, Yêu) không theo vũ khí mà mở khi **một vũ khí bất kỳ tới Tiểu thành** (tầng 3). Bản nháp đầu định mở ở Luyện Khí Trung kỳ, nhưng tu vi lên chậm (35 tới 50 phút cả Luyện Khí) nên đổi sang thuần thục, để chiêu nào cũng mở bằng chính tay người chơi luyện.
- Ô chiêu chưa mở vẫn nằm đúng chỗ, phủ mờ, có ổ khóa và ghi "Tầng 2". Bấm thì báo cần gì. Như vậy phím 1 đến 6 không đổi chỗ khi mở thêm, và người chơi thấy trước chiêu sắp có.
- Lúc lĩnh ngộ: dòng "Lĩnh ngộ vũ kỹ: tên chiêu" vào bảng tin (xem [36](36-viec-T30-man-hinh-nguoi-choi.md)), ô chiêu sáng 3 giây, tiếng `unlock`. Không dừng game.
- Bấm ô chiêu chưa mở thì nhân vật nói "chưa lĩnh ngộ: cần Nhập môn" và không tốn linh lực. Rê chuột lên ô chiêu thì thấy tên, cảnh giới vũ kỹ, hồi chiêu, linh lực, mô tả.
- Sân luyện công và chế độ đánh đợt (bài đo cân bằng) mở đủ chiêu như cũ.
- Bản lưu cũ có vũ khí: mỗi vũ khí đang có được 200 điểm (Đại thành), nên đủ chiêu như trước.

## 3. Cảnh giới vũ kỹ

Mỗi lần ra chiêu khi có quái trong tầm chọn mục tiêu (200 đơn vị), trong thế giới, chiêu đó được 1 điểm.

| Cảnh giới | Cần lần | Sát thương | Hồi chiêu | Linh lực |
| --- | --- | --- | --- | --- |
| Nhập môn | 0 | +0% | 100% | 100% |
| Tiểu thành | 25 | +6% | 95% | 90% |
| Đại thành | 80 | +12% | 90% | 85% |
| Viên mãn | 200 | +20% | 85% | 80% |

- Sát thương chiêu cộng vào mọi đòn mang cờ chiêu (`sk`) sinh ra từ lần ra chiêu đó, kể cả đạn bay và đòn nổ chậm. Game nhớ chiêu nào sinh ra hiệu ứng nào (`ctx` trên `fx` và `shot`).
- Hồi chiêu nhân thêm sau phần giảm của chỉ số, trần giảm hồi 40% của T02 vẫn giữ cho phần chỉ số.

## 4. Công pháp

**Ô:** chủ tu mở từ đầu; phụ tu 1 mở ở Luyện Khí Trung kỳ; phụ tu 2 mở ở Luyện Khí Viên mãn. Đổi công pháp lúc nào cũng được, trừ khi đang trong bí cảnh.

**Phẩm cấp:** Luyện Khí chỉ có Hoàng cấp, chia bốn tiểu phẩm như docs/00.

| Tiểu phẩm | Tầng tối đa | Tu vi cần mỗi tầng (nhân với số tầng đang có) | Màu chữ |
| --- | --- | --- | --- |
| Hạ phẩm | 3 | 150 | xám trắng |
| Trung phẩm | 5 | 200 | lục |
| Thượng phẩm | 7 | 260 | lam |
| Cực phẩm | 9 | 330 | tím |

**Tu luyện:** mỗi điểm tu vi người chơi nhận (cả phần vào thẳng lẫn phần luyện hóa từ linh khí) cho công pháp chủ tu 1 điểm, mỗi phụ tu 0,5 điểm. Hợp linh căn (hệ của công pháp nằm trong linh căn đã chọn) thì nhanh thêm 20%.

**Hiệu quả:** mỗi công pháp có vài dòng số ở tầng 1. Lên mỗi tầng tăng thêm 25% số tầng 1. Ở ô phụ tu chỉ còn 40%. Chủ tu hợp linh căn thì thêm 25%.

| Dòng | Đi vào |
| --- | --- |
| Công, Sinh lực, Thủ | nhân vào chỉ số trong `heroStats` |
| Bạo kích, Xuyên giáp, Giảm hồi chiêu, Hút máu | cộng vào chỉ số, vẫn theo trần cũ |
| Sát thương chiêu, Sát thương đòn thường | nhân trong `hitFoe` |
| Sát thương hệ X | nhân khi đòn mang hệ X |
| Tu vi từ quái, Tốc độ thiền | nhân trong `loot.ts`, `thien.ts` |
| Hồi linh lực, Tốc chạy | nhân trong `step.ts` |

## 5. Danh sách công pháp Luyện Khí

Số là giá trị tầng 1 ở ô chủ tu.

| Mã | Tên | Phẩm | Hệ | Hiệu quả tầng 1 | Lấy ở đâu |
| --- | --- | --- | --- | --- | --- |
| `dan_khi` | Dẫn Khí Quyết | Sơ | không | Tu vi từ quái +6%, hồi linh lực +8% | Nhận kèm vũ khí đầu tiên |
| `thiet_cot` | Thiết Cốt Luyện Thân Pháp | Sơ | Thổ | Thủ +6%, sinh lực +4% | Tinh anh, rương bí cảnh |
| `phong_anh` | Phong Ảnh Bộ Kinh | Sơ | Phong | Tốc chạy +4%, sát thương đòn thường +4% | Tinh anh, rương bí cảnh |
| `thanh_moc` | Thanh Mộc Trường Xuân Công | Trung | Mộc | Sinh lực +6%, hút máu 0,4% | Tinh anh, rương bí cảnh |
| `thuy_nguyet` | Thủy Nguyệt Tĩnh Tâm Quyết | Trung | Thủy | Tốc độ thiền +12%, hồi linh lực +10% | Tinh anh, rương bí cảnh |
| `canh_kim` | Canh Kim Phá Giáp Kinh | Trung | Kim | Xuyên giáp +4%, sát thương hệ Kim +6% | Tinh anh, rương bí cảnh |
| `xich_diem` | Xích Diễm Luyện Tâm Kinh | Trung | Hỏa | Công +3%, sát thương hệ Hỏa +6% | Tinh anh, rương bí cảnh |
| `loi_am` | Lôi Âm Chấn Hồn Quyết | Trung | Lôi | Bạo kích +2%, sát thương hệ Lôi +6% | Tinh anh, rương bí cảnh |
| `huyen_bang` | Huyền Băng Hộ Thể Quyết | Thượng | Băng | Thủ +5%, sát thương hệ Băng +6%, sinh lực +3% | Băng Tinh Thủ Vệ |
| `bach_ho` | Bạch Hổ Sát Phạt Quyết | Thượng | Kim | Công +4%, sát thương đòn thường +5% | Bạch Hổ |
| `kiem_y` | Tuyết Vực Kiếm Ý Kinh | Thượng | không | Sát thương chiêu +5%, giảm hồi chiêu 2% | Kiếm Hồn cổ |
| `u_minh` | U Minh Nhiếp Hồn Thuật | Cực | không | Bạo kích +2%, xuyên giáp +3%, sát thương chiêu +3% | Rương Tuyết Vực Kiếm Trủng, rất hiếm |

**Rơi:** tinh anh 3%, rương bí cảnh 35%, trùm lần đầu chắc chắn rơi công pháp riêng, các lần sau 30%. Món rơi là **bí kíp**, nhặt là lĩnh ngộ ngay. Bí kíp trùng với công pháp đã có thì thành tâm đắc: cộng thẳng nửa số tu vi cần cho tầng kế tiếp của công pháp đó.

Ước lượng mạnh lên: cuối Luyện Khí, chủ tu Thượng phẩm tầng 5 với hai phụ tu Trung phẩm tầng 4 cho khoảng +12% sát thương và +10% sinh lực. Giữ thấp để cảnh giới và tay chơi vẫn quan trọng hơn.

## 6. Bảng Tu luyện (phím P)

- Mở bằng P, nút "Tu luyện" ở hàng menu; Esc đóng bảng trước Cài đặt; điện thoại bị đánh thì tự đóng, giống bảng nhân vật và Hành trang.
- **Thẻ Vũ kỹ:** thanh thuần thục của vũ khí đang cầm và vũ khí đổi, tên tầng, điểm tới tầng sau. Dưới là từng chiêu: biểu tượng, phím, tên, cảnh giới, thanh tiến độ, mô tả, hồi chiêu và linh lực sau khi giảm; chiêu chưa mở có ổ khóa và ghi tầng cần.
- **Thẻ Công pháp:** ba ô chủ tu và phụ tu (ô chưa mở ghi cảnh giới cần). Dưới là danh sách công pháp: tên tô màu phẩm, hệ, tầng x / tối đa, thanh tu vi tới tầng sau, dòng hiệu quả hiện tại, nhãn "Hợp linh căn". Nút "Chủ tu", "Phụ tu", "Gỡ". Công pháp chưa có hiện mờ, chỉ ghi chỗ lấy, để người chơi biết đi đâu săn.

## 7. Bản lưu

`progress` thêm:

```
mastery: { kiem: 37, ... }          // điểm thuần thục từng vũ khí
skillXp: { kiem_k: 12, ... }        // số lần dùng từng chiêu
arts: { known: { dan_khi: { t: 2, x: 40 } }, chu: 'dan_khi', phu: [null, null], boss: ['bach_ho'] }
```

Lên `SAVE_VERSION` mới. Đổi bản cũ: có vũ khí thì mỗi vũ khí 200 điểm thuần thục; có vũ khí thì nhận sẵn Dẫn Khí Quyết làm chủ tu.

## 8. Nghiệm thu

Bài kiểm luật ở `cong-cu/test/luat/vu-ky.test.ts`, bài kiểm trình duyệt ở `cong-cu/test/hinh/tu-luyen.spec.ts`.

- [x] Nhân vật mới nhận vũ khí: chỉ chiêu Khởi sáng, các ô khác có khóa. Hạ đủ 30 điểm thì chiêu đại đạo thứ nhất mở, có dòng báo, ô sáng.
- [x] Bản lưu cũ hai vũ khí: đủ chiêu như trước, có Dẫn Khí Quyết.
- [x] Dùng một chiêu 25 lần có quái gần: lên Tiểu thành, hồi chiêu và linh lực trên ô chiêu đổi đúng bảng.
- [x] Đạn bay và nổ chậm của chiêu nhận đúng phần sát thương của chiêu đã sinh ra nó (đo Cửu Tiêu Kiếm Lạc: Viên mãn gấp 1,2 lần Nhập môn).
- [x] Công pháp lên tầng theo tu vi, đúng tỉ lệ chủ tu, phụ tu, hợp linh căn. Đổi chủ tu thì chỉ số đổi theo.
- [x] Hạ Bạch Hổ lần đầu nhận Bạch Hổ Sát Phạt Quyết.
- [x] Bảng P mở, đóng, đổi thẻ ở 3 cỡ màn hình, chữ không nhỏ hơn 13 điểm ảnh, ô bấm từ 44 điểm ảnh trên cảm ứng.
- [x] `can-bang` 8/8 (nhân vật đo không có công pháp; bài đo dựng sẵn cho vũ khí 200 điểm thuần thục như bản lưu cũ).
- [x] `kiem-tra` và `test:hinh` xanh.
- [ ] Thầy chơi thử nhân vật mới và duyệt nhịp mở chiêu.
