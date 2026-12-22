# Quy trình làm việc

## Ai làm gì

| Ai | Việc |
| --- | --- |
| Thầy Bằng | Chọn việc, duyệt, gộp nhánh, nội dung truyện, làm việc với tác giả |
| Claude | Thiết kế, viết gói việc, quy chuẩn, soát kết quả khi được nhờ |
| Anti | Lập trình theo gói việc, tự kiểm, bàn giao |

## Một việc đi qua các bước

1. Thầy giao mã việc. Anti dùng `/bat-dau-viec`, làm trên nhánh `viec/T01-luu-tien-trinh`.
2. Đang làm mà gặp chỗ phải chọn: ảnh hưởng tới người chơi thì hỏi, còn lại chọn cách đơn giản và ghi log.
3. Thử bằng `/chay-thu`.
4. Nộp bằng `/ket-thuc-viec`, trạng thái "Chờ duyệt".
5. Thầy chơi thử, tick mục nghiệm thu, rồi gộp vào `main` hoặc trả lại kèm lý do.

Thầy duyệt nhanh trong 5 phút: chạy `npm run dev`, thử từng ô nghiệm thu, mở ảnh trong `test-results/`, xem GitHub có dấu xanh không.

## Mẫu gói việc

File `docs/NN-viec-<Mã>-<ten>.md`, đọc một mình là làm được:

1. **Việc cần làm** và bảng kết quả nộp: file nào, đặt đâu, quy cách.
2. **Bối cảnh**: phần thiết kế mà việc này cần.
3. **Dữ liệu và số liệu**: đủ con số, không bắt đoán.
4. **Nghiệm thu**: danh sách ô tick thử được.
5. **Lưu ý**: ngoài phạm vi, nội dung chờ thầy, log.

## Mẫu commit

`T01: lưu tiến trình vào máy người chơi`. Một commit một ý. Không đưa `node_modules`, `dist`, `test-results` vào kho.
