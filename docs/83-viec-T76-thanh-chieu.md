# Việc T76: Thanh chiêu sạch chữ, chiêu đầu không khựng

## Vì sao

Thầy xem Bát Hoang Lục và dặn: không cần mấy chữ phím tắt trên màn chơi. Đo khi gộp T72, T73, T75 còn thấy một lỗi khác: lần ra chiêu đầu sau khi vào khu, màn hình đứng gần 0,3 giây dù máy còn rảnh.

## Chữ phím

- Ô chiêu chỉ còn hình. Cài đặt, thẻ Phím có mục "Chữ phím trên ô chiêu": Tự chọn (mặc định, chỉ in khi còn Luyện Khí sơ kỳ để người mới biết bấm gì), Hiện, Ẩn. Luật ở `inChuPhim` trong `src/core/tuy-chon.ts`.
- Rê chuột lên ô chiêu thì nhãn ghi tên kèm phím, kể cả khi đã ẩn. Màn cảm ứng xưa nay không in phím.

## Cú khựng

Ghi vết trình duyệt thì thấy không phải lớp chiêu mà là phần trang trí CSS của dải ngọc liên hoàn (`filter: brightness` và bóng màu chạy động): trình duyệt phải dựng lối vẽ mới ngay lúc ngọc sáng lần đầu.

- Viên ngọc và vòng sáng khi hồi chiêu xong vẽ sẵn thành hình (`src/ui/ngoc.ts`), chỉ động bằng `transform` và `opacity`.
- Ô chiêu bỏ `filter: drop-shadow`, bóng hồi chiêu nằm ở lớp riêng nên không kéo cả ô vẽ lại từng khung hình.
- `he.ts` vẽ mồi mỗi loại hiệu ứng một lần ngoài màn hình để card đồ họa dựng sẵn.

| Đo ở Hàn Uyên Tuyết Nguyên, 1920x1080 | Trước | Sau |
| --- | --- | --- |
| Khựng ở chiêu đầu | 106 ms rồi 173 ms | 36 tới 40 ms |
| Khung hình trung bình khi ra chiêu liên tục | 158 | 157 tới 162 |

Luật nhớ cho lần sau: trên màn chơi không dùng `filter`, `box-shadow` trong `@keyframes`.
