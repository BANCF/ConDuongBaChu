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
