# 44. Việc T19: bộ chiêu riêng cho yêu thân

> T51 ([57](57-viec-T51-yeu-hinh.md)) đã làm lại toàn bộ hình ở đây: yêu hình là yêu thú dựng khối, tên lúc hóa hình là Linh hồ, Mãnh hổ, Mãng xà. Luật chơi và số không đổi.

Yêu tu hóa hình thì đánh bằng thân yêu thú, không cầm vũ khí ([00](00-thiet-ke-tong-the.md)). Mỗi bản thể có lối đánh riêng, để chọn Hồ, Hổ hay Xà là chọn một cách chơi chứ không chỉ chọn hình.

## 1. Luật

- Chiêu xuất thân **Hiển Lộ Chân Thân** hóa hình 9 giây, mỗi khí ấn đang giữ thêm nửa giây, hồi 30 giây.
- Đang hóa hình: bốn ô chiêu, đòn thường và nét riêng theo bản thể. Hết giờ thì về bộ chiêu vũ khí.
- Ô 1 mở sẵn, ô 2 mở ở Luyện Khí Hậu kỳ, ô 3 ở Viên mãn, ô 4 (tuyệt kỹ) ở Trúc Cơ. Lên đúng kỳ thì có bảng tin. Ô chưa mở ghi kỳ cần có.
- Màu và hệ của chiêu theo linh căn của nhân vật: ô 1 và 4 theo linh căn thứ nhất, ô 2 theo linh căn thứ hai, ô 3 theo linh căn thứ ba. Thiếu linh căn thì về linh căn thứ nhất.
- Chiêu yêu thân cũng lên cảnh giới như vũ kỹ khi ra chiêu gần quái.

## 2. Ba lối đánh

| | Hồ tộc | Hổ tộc | Xà tộc |
| --- | --- | --- | --- |
| Lối | Nhanh, luồn lách | Đứng mũi chịu sào | Bào mòn từ xa |
| Công, thủ, tốc | ×1,15, ×1,15, ×1,35 | ×1,18, ×1,7, ×1,15 | ×1,08, ×1,2, ×1,25 |
| Đòn thường | Nhanh, tầm 34 | Chậm, mạnh, đánh bật, tầm 38 | Tầm 52, gieo một tầng yêu độc |
| Nét riêng | Lướt né hồi nhanh gần gấp đôi | Thủ dày nhất | Yêu độc: tối đa 5 tầng, 4 giây, mỗi tầng 5% công mỗi nửa giây |

Tên và mô tả 12 chiêu ở `src/data/skills.ts`, bảng tên ở [09](09-noi-dung-truyen.md).

## 3. Chỗ sửa

| Phần | File |
| --- | --- |
| Số liệu bản thể, mốc mở, yêu độc | `src/data/yeu-than.ts` |
| Luật: ô chiêu, mốc mở, hệ, yêu độc | `src/core/yeu-than.ts` |
| Chiêu | `src/skills/yeu-ho-ly.ts`, `yeu-ho.ts`, `yeu-xa.ts` |
| Đòn thường và màn hóa hình | `src/combat/yeu-hinh.ts` |
| Hình | `cong-cu/hinh/ve_yeu.py`, đóng gói bằng `dong-goi-atlas.py` |

Hình hiệu ứng vẽ xám rồi nhuộm theo linh căn lúc chạy, nên một hình dùng cho cả tám linh căn. Thêm bản thể mới: thêm một mục trong `YEU_THAN`, bốn chiêu trong `SKILLS` và `SKILL_ICON`, một file chiêu, rồi mở `mo: true` trong `BEASTS`.

## 4. Cân bằng (đo ngày 24/12/2026)

Sát thương mỗi giây, vòng 60 giây có cả lúc chờ hóa hình, trung bình kiếm, quyền, trượng:

| | Mỗi giây | So với không hóa hình |
| --- | --- | --- |
| Hồ tộc | 167 | 1,32 |
| Hổ tộc | 161 | 1,26 |
| Xà tộc | 175 | 1,38 |
| Yêu tu không hóa hình | 127 | |
| Tiên tu | 141 | |
| Ma tu | 168 | |

Trước T19 hóa hình còn yếu hơn đánh bằng vũ khí (0,97 lần), nên Yêu tu không có lý do để hóa hình.

Kiếm Hồn cổ (bí cảnh) tăng sinh lực từ 7,5 lên 9,5 lần quái thường: Yêu tu đủ chiêu nên Hậu kỳ thắng 6/8 lượt, vượt trần 4/8. Sau chỉnh: Hậu kỳ 4/8, Viên mãn 6/8.

## 5. Nghiệm thu

- [x] `luat/yeu-than.test.ts`: bản thể nào cũng đủ bốn chiêu có tên, biểu tượng, sát thương; mở đúng mốc; ô đổi rồi trả lại; yêu độc tối đa 5 tầng.
- [x] `can-bang/yeu-than.test.ts`: ba bản thể lệch dưới 20%, ba xuất thân lệch dưới 25%.
- [x] `hinh/yeu-than.spec.ts`: 12 chiêu vẽ đúng màu linh căn, không quá trần số hình; ô chiêu và trang Vũ kỹ đúng ở bốn cỡ màn.

## 6. Đề xuất

- Ưng tộc và Quy tộc: đã mở ở T48 ([53](53-viec-T48-ung-quy.md)).
- Kim Đan: Hổ nhân và Xà nhân cũng nên đổi hình như linh hồ sáu đuôi.
