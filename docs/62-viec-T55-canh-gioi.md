# 62. Việc T55: cảnh giới nặng ký, quái và trùm mạnh hơn

**Trạng thái: chờ duyệt (25/12/2026).** Thầy giao: "tăng sức mạnh quái các thứ lên, nhất là boss. Chứ t luyện khí trung kì mà đấm quái luyện khí hậu kì 1 lúc mấy con còn được. Khi tăng bậc tu luyện thì phải tăng máu, linh khí cơ bản lên chứ. Với tốc độ hấp thu để hồi linh khí cũng vừa phải, nhanh quá k giống truyện".

Mọi con số nằm ở `src/data/canh-gioi.ts`, muốn chỉnh thì chỉnh ở đó.

## 1. Lên bậc là khác hẳn

| | Trước | Nay |
| --- | --- | --- |
| Lên một kỳ | thêm 18% chỉ số gốc | thêm **25%** |
| Lên một đại cảnh giới | gấp 2,2 lần | gấp **2,6 lần** |
| Linh lực tối đa | luôn 100 | 100 lúc đầu, **mỗi kỳ thêm 15, mỗi đại cảnh giới thêm 80** (Luyện Khí Viên mãn 145, Trúc Cơ Sơ kỳ 180) |

Lên kỳ thì hiện bảng tên cảnh giới mới kèm "Sinh lực +…, Linh lực +…, Công +…, Thủ +…". Qua Thiên Kiếp thì bảng kết quả có thêm dòng Linh lực.

## 2. Uy áp: chênh một kỳ đã thấy

Trước đây chỉ tính khi hơn kém cả đại cảnh giới. Nay tính theo từng kỳ:

| Quái hơn mình | −4 | −3 | −2 | −1 | ngang | +1 | +2 | +3 | +4 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Đòn mình lên nó | ×1,4 | ×1,3 | ×1,2 | ×1,1 | ×1 | ×0,77 | ×0,6 | ×0,47 | ×0,37 |
| Đòn nó lên mình | ×0,45 | ×0,55 | ×0,7 | ×0,85 | ×1 | ×1,4 | ×1,75 | ×2,15 | ×2,6 |

Bị ép từ hai kỳ trở lên thì hiện chữ "Cảnh giới áp chế" trên đầu, để người chơi hiểu vì sao đánh không ăn.

## 3. Quái và trùm

- Quái ngoài thế giới có bảng sức riêng theo kỳ (`SUC_QUAI`): sinh lực, công, và **nhịp ra đòn dày hơn**. Vạch báo trước giữ nguyên, để ai nhìn kỹ vẫn né được.
- Bãi Luyện Khí Sơ kỳ cố ý nhẹ, dành cho người vừa vào game.
- Quái đang vung đòn thì khó bị ngắt và khó bị hất hơn (`LI_DON`). Quái hơn cảnh giới thì gần như không đẩy nổi. Trước đây đấm liên tục là cả bầy đứng khựng, nên một mình đánh mấy con mạnh hơn vẫn được.
- Trùm: máu thêm 10 tới 25%, công thêm 25 tới 55%, nghỉ giữa hai chiêu ngắn đi tới 28%. Không tăng máu nhiều hơn, vì đo ra trận dài quá năm phút mà không khó thêm.
- Sét Thiên Kiếp: người chưa có gì trên mình mất 25% sinh lực mỗi tia (trước là 20%). Mặc giáp, luyện mạch Thể, tu Thể thì nhẹ dần, nhẹ nhất còn 35% của số đó.

## 4. Hồi linh lực, hồi máu

- Hồi theo **phần trăm của mức tối đa**, chậm hơn trước: đang đánh 4,5% mỗi giây, ngồi thiền thêm 7% nữa.
- Luyện hóa đầy đan điền khi thiền mất **40 giây** (trước là 20), ở linh tuyền 20 giây.
- Máu ngoài trận hồi 2,5% mỗi giây, trong thôn 12%.

## 5. Số đo

Máy đánh, không né, không uống bình, mặc đồ Hạ phẩm, 12 lượt mỗi dòng:

| Người | Đánh | Kết quả |
| --- | --- | --- |
| Luyện Khí Trung kỳ | 1 con Hậu kỳ | mất 14% máu |
| Luyện Khí Trung kỳ | **3 con Hậu kỳ cùng lúc** | mất 58% máu |
| Luyện Khí Trung kỳ | **5 con Hậu kỳ cùng lúc** | gục 8 trên 12 lượt |
| Luyện Khí Trung kỳ | 3 con Viên mãn | gục 10 trên 12 lượt |
| Luyện Khí Trung kỳ | 3 con ngang kỳ | mất 9% máu |
| Luyện Khí Viên mãn | 1 con Trúc Cơ Hậu kỳ | gục cả 12 lượt |
| Trúc Cơ Trung kỳ | 3 con Hậu kỳ | mất 86% máu |

Người mới tay không, không né, đánh ba con sói đầu tiên: mất 27 tới 47% máu, 20 tới 35 giây.

Bốn linh thú (trùm cuối chương đầu), người né vụng: BANG_TRUM

Chúa vùng Trúc Cơ, Kim Đan, Nguyên Anh trước người không mặc gì: trụ 69 tới 150 giây, đứng yên thì gục trong 25 giây.

## 6. Bài kiểm đổi khung, và vì sao

Thầy đổi luật nên vài khung cũ không còn nghĩa. Đổi có chủ ý, không phải cho xanh:

- Máy đánh trùm, đánh bí cảnh nay **có mặc đồ** (`cong-cu/test/bo-do.ts`: bốn mức tay trơn, chơi thường, chuẩn bị, cày kỹ). Trước đây khung đặt cho người tay trơn, mà nay tay trơn thì phải thua.
- Bài mới `can-bang/trum-chuan-bi`: tay trơn gần như không thắng, chuẩn bị thì có cửa, cày kỹ thì thắng phần lớn. Bài này giữ cho việc sắm đồ luôn đáng công.
- Chúa vùng Hậu kỳ, Kim Đan, Nguyên Anh: cho phép trận dài tới 160 giây (trước 120 và 150).
- Luật ghi cứng số cũ (308 máu, 20 giây thiền, 20% mỗi tia sét) đổi theo số mới.
