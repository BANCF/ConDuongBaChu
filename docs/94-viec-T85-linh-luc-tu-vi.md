# 94. T85: tu vi cần để luyện và linh lực phải tốn

Thầy giao ngày 26/12/2026: "Công pháp linh cấp đang bá quá", "spam chiêu nhiều quá, thành game vô não", và nhắc rằng trong truyện Trúc Cơ mà vận công pháp Linh cấp thì tốn rất lớn. Mọi số nằm ở `src/data/linh-luc.ts`.

## Luật

1. **Tu vi cần.** Mỗi bậc phẩm có một mốc cảnh giới (`TU_VI_CAN`), dùng chung cho công pháp và vũ kỹ từ sách. Chưa tới mốc thì tiệm sách chưa cho chép.

| Cấp | Hạ | Trung | Thượng | Cực |
| --- | --- | --- | --- | --- |
| Hoàng | Luyện Khí Sơ kỳ | Luyện Khí Sơ kỳ | Luyện Khí Trung kỳ | Luyện Khí Viên mãn |
| Huyền | Trúc Cơ Sơ kỳ | Trúc Cơ Trung kỳ | Trúc Cơ Viên mãn | Kim Đan Sơ kỳ |
| Địa | Kim Đan Hậu kỳ | Kim Đan Viên mãn | Nguyên Anh Sơ kỳ | Nguyên Anh Hậu kỳ |
| Thiên | Nguyên Anh Viên mãn | Hóa Thần Sơ kỳ | Hóa Thần Hậu kỳ | Luyện Hư Sơ kỳ |
| Linh | Luyện Hư Hậu kỳ | Hợp Thể Sơ kỳ | Hợp Thể Hậu kỳ | Độ Kiếp Sơ kỳ |

2. **Cưỡng vận.** Có sách cao hơn sức mình (rơi, quay được, sư môn cho) thì vẫn vận được, nhưng mỗi kỳ còn thiếu thì sức còn 92% của mức trước (đáy 22%), tốn thêm 12% linh lực (tối đa thêm 200%), hồi linh lực chậm đi 4%. Linh lực cạn trong lúc cưỡng vận thì bị phản phệ, mất 8% sinh lực.
3. **Thứ gì mạnh cũng tốn.** Thần thông tự vận, nội tại trang bị từ Địa cấp đều rút linh lực; vũ khí vượt cảnh giới làm mọi thứ tốn hơn 12% mỗi cấp vượt.
4. **Đánh có nhịp.** Hai chiêu cách nhau ít nhất 0,55 giây. Đòn thường trúng, đòn kết, hạ quái thì nạp lại một phần linh lực, nên phải đan đòn thường vào giữa các chiêu. Bù lại mỗi chiêu ngoài thế giới nặng tay hơn 2,3 lần và để lại một lớp hộ thể ngắn.

## Kết quả đo

Người máy đánh trong bãi quái ngang sức: trước đây ra 47 tới 58 chiêu mỗi phút, nay 19 tới 23. Số quái hạ mỗi phút giữ trong khung cũ.

## Kiểm

`luat/linh-luc`, `can-bang/than-thong`, `can-bang/cay-quai`, `can-bang/sau-vu-khi`, `can-bang/trum-vung`, `can-bang/trum-vung-cao`.
