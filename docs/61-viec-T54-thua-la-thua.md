# 61. Việc T54: thua là thua

**Trạng thái: chờ duyệt (25/12/2026).** Thầy giao: "bỏ luôn", nói về hai thứ T44 đã thêm: **quen đòn** (gục trước một trùm thì lần sau nó yếu đi) và **quen sét** (Thiên Kiếp đánh bật thì lần sau sét nhẹ đi).

## 1. Người chơi thấy gì

- Trùm lúc nào cũng đủ sức. Gục mười lần thì lần thứ mười một nó vẫn mạnh y như lần đầu. Muốn thắng thì né giỏi hơn, hoặc mạnh lên: lên kỳ, mặc đồ tốt hơn, luyện mạch, uống đan.
- Thiên Kiếp cũng vậy. Bảng ngưng tụ có thêm dòng **Muốn chịu được**, nói thẳng đang mất mấy phần sinh lực mỗi tia và làm gì để đỡ hơn.
- Hệ Thống vẫn nói vì sao gục và bày cách, như T44. Chỉ bỏ câu hứa "lần sau nó yếu đi".

## 2. Phần mã

- Xóa `src/core/quen-don.ts`, `src/save/quen.ts`, `cong-cu/test/can-bang/quen-don.test.ts`. Bỏ trường `quen` ở `Progress`, `SaveProgress`.
- Số bản lưu vẫn 16. Nhân vật cũ còn trường `quen` thì game không đọc tới, lần lưu sau là mất, không hỏng gì.
- Bài kiểm: `luat/nguoi-moi` (gục bao nhiêu lần trùm vẫn đủ sức, sét vẫn đủ mạnh, bản lưu cũ có `quen` vẫn mở được).
