# T45: Cân sáu vũ khí

**Trạng thái: đang làm, dừng giữa chừng** (25/12/2026, nhánh `viec/T45-can-vu-khi`). Chưa gộp được: bộ số đang để trong mã làm đỏ 4 bài `can-bang`.

Việc này lòi ra lúc đo T44: người né vụng cầm quyền, cung, trượng qua linh thú dễ hơn hẳn người cầm kiếm, đao, thương. Kiếm lại là món người đọc truyện dễ chọn nhất.

## Tìm thấy gì

Đo 72 trận mỗi ô (bốn linh thú, mỗi con 18 trận), Luyện Khí Viên mãn, không trang bị gì thêm. Số trong bảng là phần trăm trận thắng.

1. **Một nửa chênh lệch là lỗi của máy đo.** Máy cũ né ra tới mép vùng đỏ rồi nhào vào đánh ngay, trúng đòn lúc đang vung tay. Người thật đứng ngoài chờ nổ xong. Đòn nào bước tới càng dài thì càng bị oan.
2. **Cung mạnh vì tinh ấn.** Mỗi dấu sao +6%, nhân dồn. Đánh một con thì cả 6 dấu nằm trên nó, thành +42% cho mọi mũi tên và chiêu. Cung gây 186 mỗi giây, năm món kia 110 tới 136.
3. **Đánh gần ăn đòn nhiều hơn thật.** Để ý được 6 phần 10 vùng đỏ thì thương mất 2,1 thanh máu mỗi phút, kiếm 1,7, quyền 1,1 (quyền có khiên từ nhịp phát kình).

| Cách đo | Kiếm | Đao | Thương | Quyền | Cung | Trượng |
| --- | --- | --- | --- | --- | --- | --- |
| Máy cũ, thấy hết vùng đỏ | 21 | 36 | 11 | 58 | 92 | 85 |
| Máy biết chờ, thấy 6 phần 10, chưa sửa gì | 4 | 7 | 1 | 39 | 38 | 38 |
| Máy biết chờ, thấy 6 phần 10, bộ số đang để trong mã | 26 | 18 | 24 | 43 | 25 | 39 |
| Máy biết chờ, thấy hết, bộ số đang để trong mã | 75 | 83 | 78 | 85 | 89 | 86 |

## Đã làm

- `cong-cu/test/bot-ne.ts`: gộp cách đi đứng của hai máy đo vào một chỗ, thêm lối **biết chờ** (`cho: true`): đứng ngoài vùng đỏ tới khi nổ xong, không giẫm đất cháy, đứng đúng tầm từng vũ khí. Lối cũ giữ nguyên, đo lại ra trùng từng con số, nên các khung cũ không đổi nghĩa.
- `src/data/weapons.ts`, ba số mới:
  - `HO_THE`, phần sát thương phải chịu theo vũ khí đang cầm: kiếm 0,70, đao 0,78, thương 0,65, còn lại 1.
  - `TINH_AN`: dấu đầu +6%, mỗi dấu chồng thêm trên cùng một con +1% (trước là +6% mỗi dấu, nhân dồn).
  - `KHIEN_KINH`: khiên của quyền, 2,5% sinh lực, vẫn như cũ, chỉ dời từ mã ra dữ liệu.

## Vướng ở đâu

Vũ khí gần cứng hơn thì **cả game dễ đi**, bốn khung độ khó cũ vỡ:

| Bài | Khung | Đo được |
| --- | --- | --- |
| Bạch Hổ, máy đứng yên không né | dưới 15% | 22% |
| Băng Tinh Quật, Trung kỳ, không né | 2 tới 6 trên 8 | 7 trên 8 |
| Kiếm Trủng, Hậu kỳ, không né | tối đa 4 trên 8 | 6 trên 8 |
| Sân đấu, không né | 60 tới 98% | 100% |

Không nới khung (`docs/05`). Phải giữ nguyên tổng độ khó, chỉ sửa tương quan: món gần bớt đòn thì món xa chịu nặng hơn một chút, hoặc bớt khiên của quyền.

Đang dò bốn bộ số thì dừng, mới có một dòng kết quả (Bạch Hổ, đứng yên, 108 trận mỗi bộ):

| Bộ số | Đứng yên thắng |
| --- | --- |
| Trước T45 | 11% |
| Bộ đang để trong mã | 19% |
| A: kiếm 0,8, đao 0,88, thương 0,75, quyền 1,1, cung 1,1, trượng 1,12 | 10% |
| B: kiếm 0,85, đao 0,9, thương 0,78, cung 1,1, trượng 1,1, khiên quyền 1,8% | 13% |

Bộ A và B có vẻ đúng hướng, nhưng chưa đo hai bí cảnh, sân đấu và độ lệch giữa sáu món.

## Làm tiếp

1. Chép `BUILD/Conduongbachu/cong-cu-claude/T45/zz-khung.test.ts` vào `cong-cu/test/can-bang/`, sửa `S` trong `do-khung.sh`, dò lại bốn bộ số. Lượt đầy đủ lâu hơn 10 phút, chạy nền.
2. Chọn bộ số: sáu món lệch nhau ít, bốn khung cũ xanh. Mỗi lần đổi ghi số cũ, số mới vào `HANDOFF-LOG.md`.
3. Viết bài đo cố định cho sáu vũ khí (lối biết chờ), ghi khung vào `docs/05-can-bang.md` kèm số đo mới.
4. Nói cho người chơi biết: ô chọn vũ khí ở thợ rèn (`src/ui/tho-ren.ts`) và trang Nhân vật ghi rõ mức chịu đòn. Sửa lời tinh ấn trong `SEAL_INFO`, đang còn ghi 6% mỗi dấu.
5. Xóa mọi file `zz-*`, chạy trọn các bài kiểm, rồi mới gộp.
