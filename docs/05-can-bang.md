# Cân bằng

Đo bằng máy trước, bằng người chơi thật sau. Chạy `npm run can-bang`, mất khoảng 20 giây.

## Khung cho phép, kiểm tự động

| Đo gì | Khung |
| --- | --- |
| Chuỗi đòn, 8 linh căn trên cùng vũ khí | lệch không quá 40% so với trung bình của vũ khí đó |
| Chuỗi đòn, 6 vũ khí, một mục tiêu | lệch không quá 25% so với trung bình chung |
| Cả bộ chiêu, 6 vũ khí, một mục tiêu | lệch không quá 35% |
| Bot đứng đánh, không né, 36 trận | thắng từ 60% đến 98% |

Hạ khung để bài kiểm xanh là không được. Muốn đổi khung thì đề xuất kèm lý do.

## Số đo ngày 22/12/2026

Sát thương mỗi giây, nhân vật Tiên tu Linh Tu ở Luyện Khí, đánh cọc gỗ.

| Vũ khí | Chuỗi đòn, 1 mục tiêu | Chuỗi đòn, 4 mục tiêu | Cả bộ chiêu, tu ba đường, 1 và 4 mục tiêu |
| --- | --- | --- | --- |
| Kiếm | 53 | 81 | 124 và 289 |
| Đao | 40 | 125 | 127 và 462 |
| Thương | 42 | 106 | 128 và 409 |
| Quyền | 55 | 109 | 147 và 472 |
| Cung | 52 | 102 | 173 và 336 |
| Trượng | 41 | 99 | 107 và 259 |

Bot thắng 35 trên 36 trận (97%), mỗi trận 56–108 giây.

## Điều cần để mắt

- Bot không né mà vẫn thắng 97%, sát trần 98%: trận hiện tại dễ. Nên tăng độ khó sau khi có người chơi thử, đừng chỉnh theo bot.
- Trượng tu ba đường yếu hơn Trượng tu Hồn (107 so với 112), vì khí ấn bị chia cho ba chiêu nối.
- Cung mạnh nhất khi đánh một mục tiêu và lại đứng xa an toàn.
- Thể Tu gây ít sát thương nhất ở mọi vũ khí. Đó là chủ ý, đổi lấy sinh lực và khiên.

## Nguyên tắc chỉnh

- Mỗi lần chỉ đổi một số, ghi số cũ và số mới vào `HANDOFF-LOG.md`.
- Ưu tiên chỉnh hệ số và hồi chiêu trong `data/`. Đổi cơ chế là việc phải duyệt.
- Người thua phải biết vì sao. Quái mạnh lên bằng nhiều đòn hơn hoặc nhịp dày hơn, không bằng bỏ báo trước.
- Bảng chỉ số tới hết Độ Kiếp ở [00-thiet-ke-tong-the.md](00-thiet-ke-tong-the.md), mục Sức mạnh nhân vật.
