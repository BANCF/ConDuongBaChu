# Cân bằng

Đo bằng máy trước, bằng người chơi thật sau. Chạy `npm run can-bang`, mất bảy tới tám phút. Đừng chạy việc nặng khác cùng lúc: hai bài dài nhất (trùm với bốn mức đồ, thiên kiếp) có hạn 120 giây, máy bận kín thì quá giờ dù số đo vẫn đúng; khi đó chạy riêng hai bài ấy.

## Khung cho phép, kiểm tự động

| Đo gì | Khung |
| --- | --- |
| Chuỗi đòn, 8 linh căn trên cùng vũ khí | lệch không quá 40% so với trung bình của vũ khí đó |
| Chuỗi đòn, 6 vũ khí, một mục tiêu | lệch không quá 25% so với trung bình chung |
| Cả bộ chiêu, 6 vũ khí, một mục tiêu | lệch không quá 35% |
| Bot đứng đánh, không né, 36 trận | thắng từ 60% đến 98% |
| Sáu vũ khí, người né vụng đánh bốn linh thú, 216 tới 648 trận (T45) | tỉ lệ thắng của món tốt nhất và món kém nhất cách nhau không quá 30 điểm; sức của từng món lệch không quá 30% so với trung bình; tính chung thắng 10 tới 45% |
| Nội tại Huyền cấp lúc cày đồng ở Kim Đan (T46, [51](51-viec-T46-trang-bi-huyen-cap.md)) | mỗi cái thêm 3 tới 15% sát thương, trừ bốn cái không thêm sát thương |

Sức là phần máu trùm lấy được trên mỗi thanh máu mình mất, tính trung bình bốn con. Người né vụng là máy biết đứng ngoài chờ nổ xong nhưng chỉ để ý được sáu phần mười vùng đỏ. Mỗi món đánh 36 trận một vòng; lệch quá 20 điểm thì đánh thêm, nhiều nhất ba vòng, vì 36 trận thì riêng may rủi đã lệch được chừng đó.
Khung riêng của từng việc (linh thú, bí cảnh, thiên kiếp, tháp, trùm với bốn mức đồ) ghi ở gói việc của nó và ở đầu từng file trong `cong-cu/test/can-bang/`.

Hạ khung để bài kiểm xanh là không được. Muốn đổi khung thì đề xuất kèm lý do.

## Số đo ngày 25/12/2026, sau T45

Sát thương mỗi giây, nhân vật Tiên tu Linh Tu ở Luyện Khí, đánh cọc gỗ.

| Vũ khí | Chuỗi đòn, 1 mục tiêu | Chuỗi đòn, 4 mục tiêu | Cả bộ chiêu, tu ba đường, 1 và 4 mục tiêu |
| --- | --- | --- | --- |
| Kiếm | 51 | 76 | 114 và 259 |
| Đao | 40 | 125 | 127 và 462 |
| Thương | 42 | 106 | 128 và 409 |
| Quyền | 55 | 109 | 147 và 472 |
| Cung | 42 | 91 | 146 và 325 |
| Trượng | 41 | 99 | 107 và 259 |

Bot không né thắng 34 trên 36 trận (94%), mỗi trận 64–119 giây.

Sáu vũ khí trong tay người né vụng, Luyện Khí Viên mãn, không trang bị gì thêm:

| | Kiếm | Đao | Thương | Quyền | Cung | Trượng |
| --- | --- | --- | --- | --- | --- | --- |
| Trước T45, thắng | 6% | 6% | 3% | 48% | 41% | 39% |
| Sau T45, thắng | 24% | 27% | 24% | 33% | 31% | 37% |
| Trước T45, thấy hết vùng đỏ thì thắng | 65% | 68% | 56% | 86% | 97% | 89% |
| Sau T45, thấy hết vùng đỏ thì thắng | 70% | 86% | 79% | 82% | 92% | 88% |

Mỗi ô 108 trận. Tính chung sáu món: 24% trước, 29% sau; thấy hết vùng đỏ thì 77% và 83%. Món kém được nâng lên gần món tốt, nên tính chung có dễ hơn vài điểm.

## Điều cần để mắt

- Bot không né mà vẫn thắng 94% ở sân đấu: năm đợt này dễ. Nên tăng độ khó sau khi có người chơi thử, đừng chỉnh theo bot.
- Trượng tu ba đường yếu hơn Trượng tu Hồn (107 so với 112), vì khí ấn bị chia cho ba chiêu nối.
- Mỗi đòn phải chịu nhân theo món đang cầm (`HO_THE`): kiếm 0,74, đao 0,77, thương 0,70, quyền 1,16, cung 1,08, trượng 1,12. Thêm chiêu hay vũ khí mới mà một món bỗng dễ sống hơn hẳn thì chỉnh ở đây trước.
- Thể Tu gây ít sát thương nhất ở mọi vũ khí. Đó là chủ ý, đổi lấy sinh lực và khiên.

## Nguyên tắc chỉnh

- Mỗi lần chỉ đổi một số, ghi số cũ và số mới vào `HANDOFF-LOG.md`.
- Ưu tiên chỉnh hệ số và hồi chiêu trong `data/`. Đổi cơ chế là việc phải duyệt.
- Người thua phải biết vì sao. Quái mạnh lên bằng nhiều đòn hơn hoặc nhịp dày hơn, không bằng bỏ báo trước.
- Bảng chỉ số tới hết Độ Kiếp ở [00-thiet-ke-tong-the.md](00-thiet-ke-tong-the.md), mục Sức mạnh nhân vật.
