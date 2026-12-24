# T10: vũ khí bản mệnh

**Trạng thái: chờ duyệt.** Một vũ khí nhỏ máu nhận chủ rồi lớn lên cùng nhân vật: đánh quái thì có linh tính, tới mốc thì lên phẩm, chủ độ kiếp thì nó lên cấp theo. Món đồ quý nhặt sớm không còn bị vứt đi khi lên cảnh giới mới.

## Nhận chủ

- Mở từ **Trúc Cơ**, ở thẻ **Bản mệnh** của lò rèn. Mỗi người chỉ có một món.
- Giá: một lần giá gốc của món, tính ở cấp hợp với cảnh giới của chủ, cộng 15 yêu cốt ([38](38-viec-T32-kinh-te.md)).
- Đổi sang món khác thì phải bấm hai lần. Món cũ thành vũ khí thường, giữ phẩm đang có; món mới nhận lại **nửa** tu vi.
- Bản mệnh không bán, không phân giải, không bỏ vào lò luyện được, kể cả khi lỡ chọn trúng.

## Linh tính chín trọng

Mỗi lần chủ hạ yêu thú, vũ khí nhận thêm **20%** số tu vi đó, không trừ của chủ. Chủ đã Viên mãn, tu vi không tăng nữa thì vũ khí vẫn lớn. Vũ khí cất trong túi thì không lớn.

| Trọng | Tu vi cộng dồn | Được gì |
| --- | --- | --- |
| Nhất | 0 | Đồng tâm: mỗi trọng thêm 0,8% lực công khi đang mặc |
| Nhị | 80 | |
| Tam | 220 | Khí linh tỉnh giấc: 5 giây một đòn vào quái gần nhất, 80% công, theo hệ của vũ khí |
| Tứ | 450 | |
| Ngũ | 800 | Thăng một phẩm, thêm dòng phụ của phẩm mới |
| Lục | 1.300 | |
| Thất | 2.000 | Khí linh hộ chủ: sinh lực dưới 30% thì khoác khiên 15% sinh lực trong 5 giây, nghỉ 40 giây |
| Bát | 3.200 | |
| Cửu | 5.000 | Thăng thêm một phẩm; khí linh đánh hai quái, nghỉ 4 giây |

Chơi hết Trúc Cơ thì vũ khí tới Lục trọng.

- **Hệ của khí linh:** theo hệ đã khai tương hợp, chưa khai thì theo linh căn đầu của chủ.
- **Khí linh chỉ ra tay khi chủ đang đánh nhau**, đi ngang bãi quái đang ngủ thì để yên. Đòn của nó không kéo theo phản ứng ngũ hành.
- **Độ kiếp cùng chủ:** chủ qua Thiên Kiếp sang cảnh giới dùng đồ cấp cao hơn thì vũ khí lên cấp theo, giữ nguyên phẩm.
- **Hình:** từ Tam trọng, một bóng vũ khí nhỏ lơ lửng sau vai. Để mục Khí tức quanh người ở mức Tắt thì bóng ẩn đi, đòn đánh vẫn có.

## File

`src/data/ban-menh.ts` (mọi con số), `src/core/ban-menh.ts` (luật), `src/render/ban-menh.ts` (hình), thẻ ở `src/ui/trang-lo-ren.ts`. Trong bản lưu, món nhận chủ có thêm `bm` (tu vi) và `bmP` (số lần thăng phẩm); bản lưu cũ đọc như thường nên version vẫn là 11.

## Nghiệm thu

- `luat/ban-menh`: nhận chủ đúng điều kiện và giá, mốc nào ra việc nấy, không bán hay luyện nhầm, không có vòng sinh lời, bản lưu giữ đủ.
- `can-bang/ban-menh`: Tam trọng thêm 3 tới 12% sát thương, Cửu trọng không quá 18%, chưa kể phần thăng phẩm. Đo 24/12, trung bình sáu vũ khí: đánh một quái thêm 6,3%, 8,7%, 12,4% ở Tam, Lục, Cửu trọng; đánh bốn quái thêm 3,3%, 5,7%, 11,1%.
- `hinh/lo-ren`: thẻ Bản mệnh ở ba cỡ màn hình, chữ không tràn.
