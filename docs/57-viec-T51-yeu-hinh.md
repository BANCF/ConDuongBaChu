# 57. Việc T51: làm lại hình yêu tộc lúc hóa hình và chiêu yêu thân

**Trạng thái: chờ duyệt (25/12/2026).** Thầy giao: "nhìn hình ảnh yêu tộc khi hóa hình đang hơi xấu, cả chiêu thức lẫn ngoại hình".

Trước T51: linh hồ là hình tự vẽ bằng nét tay, người hổ và người rắn nhỏ hơn cả người thường, hư ảnh là một mảng nhuộm phẳng một màu, vệt vuốt là bốn dải cong dày, mãng xà là ống tròn đè lên người. Hóa hình là chiêu xuất thân của Yêu tu mà nhìn yếu hơn lúc chưa hóa.

## 1. Người chơi thấy gì

- Hóa hình là thành **yêu thú thật**, không phải người đội lốt:

| Tộc | Yêu hình | Nét nhận ra |
| --- | --- | --- |
| Hồ tộc | Linh hồ lông trắng | Đuôi chót lửa xòe quạt: ba đuôi ở Luyện Khí, sáu đuôi ở Trúc Cơ, chín đuôi từ Kim Đan |
| Hổ tộc | Mãnh hổ | Vằn đen, bờm dựng, nanh dài, giáp vai sắt viền vàng |
| Xà tộc | Mãng xà | Cuộn khúc, cổ bạnh, sừng ngọc; chạy thì trườn lượn sóng |
| Ưng tộc | Đại bằng cánh vàng | Bay lơ lửng, vỗ cánh, bổ xuống bằng vuốt |
| Quy tộc | Huyền Quy | Mai núi viền vàng, tinh thể ngọc trên lưng, đầu rồng, đuôi rắn |

- Đứng thì thở và vẫy đuôi, chạy có sáu nhịp, đánh có lấy đà, ra đòn, thu về; trúng đòn thì giật mình. Mỗi con vẽ đủ ba hướng.
- Chiêu yêu thân: hư ảnh là **linh thú có khối, có sáng tối**, trong ở giữa và rực ở viền, nhuộm theo linh căn; vệt vuốt mảnh và sắc, có lõi trắng, rách dần rồi tan; thân mãng xà thon, có vảy, không đè lên người.
- Mỗi linh căn nhuộm hư ảnh bằng **hai sắc** (lòng đậm, chỗ sáng rực màu khác) nên có chiều sâu, không còn một mảng phẳng. Hư ảnh to rơi gần mình thì đứng sau lưng mình, không che người.
- Màn tạo nhân vật: bấm Yêu tu hay bấm một tộc thì nhân vật trên sân khấu **hóa hình ngay cho xem**.
- Ô chiêu, sách Vũ kỹ, thẻ chọn tộc dùng hình mới.
- Tên lúc hóa hình: Linh hồ, Mãnh hổ, Mãng xà, Đại bằng, Huyền Quy (trước là Hổ nhân, Xà nhân, Ưng nhân, Quy nhân).
- Luật chơi, sát thương, thời gian hồi, tầm đánh **không đổi**.

## 2. Cách làm

1. **Dựng khối rồi ép ra điểm ảnh.** `cong-cu/hinh/yeu3d/`: mỗi con là một danh sách khối nón tròn đầu (thân, chân, đuôi, từng lông vũ), shader đi tia trên card hình, có bóng đổ, che khuất, viền sáng. `diem.py` gộp ô, thêm viền trong và nét ngoài, rút về 32 màu. Dùng Chrome và `playwright-core` có sẵn, không thêm thư viện.
2. **Thân mỗi yêu hình một tấm** `public/assets/hinh/yeu/<tên>.webp`, lưới 14 cột 3 hàng, chỉ tải khi có người cần (mình là Yêu tu, hoặc thấy người chơi khác là Yêu tu). Chưa tải xong hoặc tải hỏng thì dùng một khung có sẵn trong atlas, game vẫn chơi được. `src/data/yeu-tam.ts` là bảng cỡ ô, sinh ra, không sửa tay.
3. **Hư ảnh và vệt vuốt** nằm trong atlas như cũ, vẽ xám đủ dải tối tới sáng rồi nhuộm lúc chạy (`src/combat/hu-anh.ts`, màu ở `HU_TONE` trong `src/data/vfx.ts`).
4. Khung `y/` cũ không còn ai dùng thì bỏ khỏi atlas. `ve_ung.py`, `ve_quy.py`, `ve_dai_yeu.py` bỏ khỏi kho.
5. Yêu hình thêm 396 KB nên mười tấm nền to nhất được nén lại (`luu_nen` trong `cong-cu/hinh/luu_anh.py`: làm tròn màu về bội số 3, lệch nhiều nhất 1 trên 255 nên mắt không thấy), nhẹ đi 954 KB. Cả `public/assets` còn 39,4 MB, trần vẫn 40 MB.
6. Vòng phù văn dưới chân có một đoạn "cột sáng" bị nhuộm thành cây cột đặc. Trước giờ thân người che khuất nên không ai thấy, con thú bốn chân thì lộ ra giữa bụng. `BO_COT` ở `src/combat/vfx.ts` bỏ đoạn đó cho mọi chiêu.

14 nhịp: 0 tới 3 đứng, 4 tới 9 chạy, 10 lấy đà, 11 ra đòn, 12 thu về, 13 trúng đòn.

## 3. Không làm

- Không đổi số sát thương, thời gian, tầm, thứ tự mở chiêu. Bảng cân bằng của T19, T48 giữ nguyên.
- Không lấy mẫu hình của game nào. Không tả lại hình trong truyện tranh.
- Không đụng hình Bạch Hổ, Chu Tước, Thương Long, Huyền Vũ của đại lục.

## 4. Nghiệm thu

- [x] `luat/yeu-than`, `can-bang/yeu-than` xanh, số không đổi.
- [x] Mỗi yêu hình đủ 3 hướng 14 nhịp, cỡ ô khớp với tấm; tấm nào cũng dưới 400 KB; cả `public/assets` dưới 40 MB.
- [x] `hinh/yeu-than`: hóa hình, đòn thường, 20 chiêu vẽ được, đúng màu linh căn, không quá trần số hình; hỏng tấm thì vẫn chơi được.
- [x] Ảnh trước và sau cho thầy ở `BUILD/Conduongbachu/anh-T51/`.
