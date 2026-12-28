# T84: Thần thú, linh thú biết đánh và nuôi được

Thầy giao: linh thú được thêm sức mạnh, nạp tiền thì có con độc quyền. Trước đây linh thú chỉ đi theo cho đẹp và thêm công năng nhỏ (nhặt đồ, linh thạch, ngồi thiền, hồi máu).

## Người chơi thấy gì

- Linh thú đang theo **tự đánh** con ở gần chủ: đòn thường mỗi 1,6 giây và một chiêu riêng. Nó không chịu đòn, không kéo quái tới.
- Bảng Thú có thêm mục **Bồi dưỡng**: cấp, sao, yêu kỹ, xem sức đang thêm cho chủ.
- Chỉ con đang theo mới thêm sức. Đổi con khác thì đổi sức.

## Tám con

| Con | Hệ | Thêm cho chủ ở hệ số 1 | Chiêu |
|---|---|---|---|
| Bích Giáp Quy | Mộc | sinh lực 5%, thủ 8% | Bích Giáp Hộ Thân: khiên 8% sinh lực |
| Ngân Vân Hổ | Kim | công 3,5%, bạo 1,2% | Ngân Vân Phác: vồ một con, choáng |
| Tiểu Kim Điêu | Kim | sức chiêu 3,5%, chạy 1,2% | Kim Vũ Tam Kích: bổ nhào ba lần |
| Lam Vĩ Hồ | Băng | linh lực 8%, sức chiêu 3% | Tam Vĩ Lam Hỏa: ba đốm lửa lam, chậm |
| **Thanh Lân Ấu Long** | Mộc | công 5%, sức chiêu 5% | Thanh Long Thổ Tức: hơi thở năm nhịp |
| **Phần Thiên Ấu Tước** | Hỏa | bạo 2%, sức chiêu 5% | Phần Thiên Hỏa Vũ: bảy đốm lửa rơi, cháy |
| **Trấn Hải Ấu Quy** | Thủy | sinh lực 8%, thủ 12% | Trấn Hải Địa Chấn: dậm đất, chậm, khiên 10% |
| **Canh Kim Ấu Hổ** | Kim | công 5%, xuyên giáp 4% | Canh Kim Tam Trảm: ba vuốt lên cả vòng |

Bốn con in đậm là độc quyền nạp. Thanh toán thật **chưa nối** (chờ P02), hiện chỉ hiện trong bảng với nhãn sắp mở; nhân vật thử mở sẵn cả tám.

## Nuôi

- **Cấp** tối đa 60, trần theo cảnh giới của chủ (Luyện Khí sơ kỳ 4, mỗi kỳ thêm 2). Hạ yêu thú cho 1, tinh anh 6, trùm 40, nhân bậc cảnh giới của con bị hạ. Cho ăn tạp vật cũng lên cấp.
- **Sao** 0 tới 6: tốn tinh thạch và linh thạch, tỉ lệ thành từ 100% xuống 25%. Xịt mất nguyên liệu, **không mất sao, không mất thú**, lần sau dễ thêm 5%.
- **Yêu kỹ** 12 loại, ba bậc Phàm, Linh, Thần (70%, 25%, 5%). Học bằng Thú Ngữ Phiến: tinh anh rơi 4%, trùm rơi chắc, hoặc đổi 20 Duyên Ngọc. Mở thêm ô ở sao 2, 4, 6. Khóa được yêu kỹ muốn giữ.
- Hệ số sức = (0,5 + 0,5 × cấp / 60) × (1 + 12% mỗi sao).

## Sức đo được

`can-bang/than-thu`: đánh một con đứng yên trong 60 giây, lượng máu lấy được so với lúc không mang thú.

| Lúc nào | Bốn con thường | Bốn con độc quyền |
|---|---|---|
| Luyện Khí, cấp 4 | thêm 1 tới 4% | thêm 4 tới 10% |
| Nguyên Anh, cấp 28, 2 sao | thêm 6 tới 11% | thêm 8 tới 20% |
| Độ Kiếp, cấp 60, 6 sao | thêm 12 tới 21% | thêm 12 tới 32% |

Con độc quyền hơn con thường nhiều nhất chừng một phần mười ở cùng mức nuôi. Thầy thấy chênh ít quá hay nhiều quá thì sửa ở `LINH_LUC`.

## Trong mã

- `src/data/than-thu.ts`: bảng số. `src/core/than-thu.ts`: nuôi. `src/core/than-thu-tran.ts`: đi theo, chọn con để đánh. `src/combat/thu-chieu.ts`, `thu-chieu-lon.ts`: hình chiêu. `src/ui/the-nuoi-thu.ts`: bảng Bồi dưỡng.
- Bản lưu 26: `prog.thu.nuoi` (cấp, sao, yêu kỹ từng con) và `prog.thu.phien`. Bản cũ mở lên thì mọi con ở cấp 1.
- Thú chỉ ra đòn trong thế giới, không ra đòn ở sân tập.

## Kiểm

`luat/than-thu`, `luat/thu-cuoi`, `can-bang/than-thu`, `hinh/than-thu`.
