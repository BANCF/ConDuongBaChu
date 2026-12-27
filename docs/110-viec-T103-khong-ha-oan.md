# T103: Không hạ hiệu ứng oan

Thấy khi đọc mã phần tự giảm tải. Đây là nguy cơ suy từ luật đo, chưa có máy nào báo lại là bị hạ oan.

## Vì sao dễ hạ oan

Game đo 8 giây đầu, trung bình dưới 50 khung mỗi giây thì chuyển "Hiệu ứng chiêu" sang Gọn. Gọn **tắt hẳn** lớp nét cao: mất tranh động, đèn, bóng, khí trời. Tám giây đầu lại là lúc đang nạp hình, nên máy khỏe cũng có thể bị hạ, và lần chậm thứ hai còn ghi nhớ sang các lần mở sau.

## Đã đổi

| | Trước | Nay |
|---|---|---|
| Lúc bắt đầu đo | ngay khi vào | sau 5 giây, đang qua cổng thì đo lại |
| Kết luận chậm | một lượt 8 giây | hai lượt 6 giây liền nhau |
| Mức chậm | dưới 50 khung | dưới 42 khung |
| Lớp nét cao tự bớt độ phân giải | từ dưới 41 khung | từ dưới 47 khung, nên bớt trước khi phải tắt |

- Dấu "máy chậm" ghi từ bản cũ không đọc nữa, máy nào cũng được đo lại công bằng.
- Người chơi tự chọn Gọn hay Đầy đủ thì vẫn theo người chơi.
- Chiêu thứ tư của đao ("Đao hồn") thay đĩa đen với que cắm bằng trận pháp, khí cuộn và lửa hồn vẽ tay, ở mức Gọn cũng bỏ đĩa đen.

## Kiểm

`cong-cu/test/luat/do-may.test.ts`.
