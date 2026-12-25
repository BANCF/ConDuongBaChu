# T45: Cân sáu vũ khí

Trạng thái: chờ duyệt (25/12/2026). Claude tự đề ra từ số đo của T44: người né vụng cầm quyền, cung, trượng qua linh thú dễ hơn hẳn người cầm kiếm, đao, thương, mà kiếm lại là món người đọc truyện dễ chọn nhất.

## Tìm thấy gì

1. **Một nửa chênh lệch là lỗi của máy đo.** Máy cũ né ra tới mép vùng đỏ rồi nhào vào đánh ngay, trúng đòn lúc đang vung tay. Người thật đứng ngoài chờ nổ xong. Đòn nào bước tới càng dài thì càng bị oan.
2. **Cung mạnh vì tinh ấn.** Mỗi dấu sao thêm 6%, nhân dồn. Đánh một con thì cả sáu dấu nằm trên nó, thành 42% cho mọi mũi tên và chiêu.
3. **Đánh gần ăn đòn nhiều hơn.** Để ý được sáu phần mười vùng đỏ thì thương mất 2,1 thanh máu mỗi phút, kiếm 1,8, quyền 1,1 (quyền có khiên từ nhịp phát kình).

## Đã đổi gì

| Chỗ | Trước | Sau |
| --- | --- | --- |
| Đòn phải chịu theo món đang cầm (`HO_THE` ở `data/weapons.ts`) | món nào cũng 1 | kiếm 0,74, đao 0,77, thương 0,70, quyền 1,16, cung 1,08, trượng 1,12 |
| Khiên của quyền mỗi nhịp phát kình trúng (`KHIEN_KINH`) | 2,5% sinh lực | 1,4% |
| Tinh ấn của cung (`TINH_AN`) | mỗi dấu thêm 6%, nhân dồn tới 42% | dấu đầu 6%, mỗi dấu chồng trên cùng một con thêm 1%, tối đa 11% |
| Sân luyện công, năm đợt (`WAVE_SUC` ở `data/foes.ts`) | đợt nào cũng như nhau | đợt 3, 4, 5 khỏe và đánh đau gấp 1,1, 1,2, 1,3 |
| Băng Tinh Thủ Vệ (trùm Băng Tinh Quật) | sinh lực 7, công 1,6 | 8 và 1,7 |
| Kiếm Hồn cổ (trùm Tuyết Vực Kiếm Trủng) | sinh lực 9,5, công 1,5 | 11,5 và 1,75 |
| Trần 35% sinh lực một đòn trùm (`capBossRawAt` ở `core/vung-do.ts`) | kẹp công của đòn | kẹp luôn cả phần nặng thêm của quyền, cung, trượng |
| Bóng thường trong Vấn Tâm Tháp, từ tầng 30 trở xuống | không kẹp, có đòn lấy tới 41% | kẹp ở 35% như trùm |
| Bóng trong Vấn Tâm Tháp theo vũ khí người leo (`THAP_VK`) | công 0,94, 0,94, 0,84, 1,4, 1,05, 1,5 | công 1,1, 1, 0,95, 1,2, 0,97, 1,34 |

Ba dòng về quái là để trả lại độ khó cũ: món gần cứng hơn thì ba chỗ đo bằng máy đánh gần dễ đi. Bóng trong tháp trước đây tự bù phần chênh giữa các món, nay chênh nằm ở `HO_THE` rồi nên bóng bù ít lại.

Người chơi thấy ở đâu: ô chọn vũ khí của thợ rèn có dòng "Hộ thể", bảng thuộc tính của vũ khí và trang Nhân vật ghi mức chịu đòn; đổi món bằng phím Q thì số ở trang Nhân vật đổi theo.

## Số đo

Phần trăm trận thắng của máy né vụng trước bốn linh thú, 108 trận mỗi ô, Luyện Khí Viên mãn, không trang bị gì thêm:

| Cách đo | Kiếm | Đao | Thương | Quyền | Cung | Trượng | Chung | Lệch |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Để ý sáu phần mười, trước | 6 | 6 | 3 | 48 | 41 | 39 | 24 | 45 |
| Để ý sáu phần mười, sau | 24 | 27 | 24 | 33 | 31 | 37 | 29 | 13 |
| Thấy hết vùng đỏ, trước | 65 | 68 | 56 | 86 | 97 | 89 | 77 | 41 |
| Thấy hết vùng đỏ, sau | 70 | 86 | 79 | 82 | 92 | 88 | 83 | 22 |

Các khung độ khó cũ không nới, tất cả vẫn đạt: Bạch Hổ đứng yên 14%, né 86%; Thương Long 6% và 78%; Chu Tước 6% và 72%; Huyền Vũ 6% và 78%; sân đấu 94%; Băng Tinh Quật Viên mãn 8/8, Trung kỳ 4/8; Kiếm Trủng Viên mãn 6/8, Hậu kỳ 4/8. Đo rộng 48 lượt thì Kiếm Trủng Hậu kỳ thắng 58%, Viên mãn 77%, trước T45 là 58% và 73%.

## Phần mã

- `src/data/weapons.ts`: `HO_THE`, `TINH_AN`, `KHIEN_KINH`. `src/core/damage.ts` đọc cả hai số đầu; `src/combat/combos.ts` đọc số thứ ba.
- `src/core/char-sheet.ts`: `takenText()` là câu nói với người chơi, dùng ở `ui/tho-ren.ts`, `ui/sach-mon.ts`; `ui/trang-nhan-vat.ts` ghi phần trăm.
- `cong-cu/test/bot-ne.ts`: cách đi đứng chung của hai máy đánh trùm, có thêm lối biết chờ (`cho: true`). Lối cũ giữ nguyên nên các khung cũ không đổi nghĩa.
- Bài kiểm mới: `luat/can-vu-khi.test.ts` (luật), `can-bang/sau-vu-khi.test.ts` (khung ở `docs/05`).

Kiếm 0,72 thì cân hơn một chút (thấy hết vùng đỏ thắng 74%), nhưng người cầm kiếm đứng yên đánh Bạch Hổ lại thắng 3 trên 6 trận, vượt khung 15% chung của bài Bạch Hổ. Nên dừng ở 0,74.

Đây là máy chơi, chưa phải người. Người chơi thử thấy món nào vẫn thiệt thì ghi lại, chỉnh `HO_THE` của món đó rồi chạy lại hai bài trên.
