# 105. T98: đưa game tới tay người chơi, và màn chơi trên điện thoại

Thầy nói ngày 27/12/2026: "Check xem để game đến tay người chơi cần gì nữa thì hoàn thiện đi" và "Căn chỉnh lại vị trí, kích thước các phần trên điện thoại. Có một số cái quá to, che mất màn hình. Có cái bị căn lệch nữa."

## 1. Đã làm để phát hành được

- **Phông chữ nằm trong kho** (`public/assets/chu/`, giấy phép OFL). Trước đây tải từ Google: mạng chặn Google thì chữ đổi phông, hàng nút tràn, và máy kiểm trên GitHub đỏ vì đúng lý do này.
- **Mất mạng lúc tải hình** thì hiện câu báo và nút Tải lại. Trước đây màn chờ đứng mãi ở 44%.
- **Chúa vùng** lao quá dây xích trong lúc ra đòn không còn quay về hồi đầy máu khi người chơi vẫn đứng cạnh tổ.
- **Nội tại khi bị đánh** vẫn chạy khi khiên đỡ hết đòn.
- **Boss tăng máu cho vừa luật linh lực mới**: chiêu nay thưa hơn nhưng nặng tay hơn nên trận boss ngắn đi một phần tư. Bạch Hổ 13.400 lên 13.600, Thương Long 10.500 lên 12.400, Huyền Vũ 9.400 lên 10.000, Phong Tủy Hóa Hình 50 lên 58 lần, Lưu Ly Kính Vương 45 lên 50 lần. Quyền yếu khiên đi. Bài đo nay đánh 54 trận mỗi mức thay vì 18: chuẩn bị đủ thắng 31 tới 50%, đồ xịn né vụng 24 tới 28%.
- **Chúa vùng đang đánh dở không bỏ về**: người chơi còn đứng trong 200 đơn vị thì nó ra khỏi mép bãi thêm 160 vẫn đánh tiếp. Trước đây Xích Lân Xà Hậu còn 12% máu mà bị dụ lệch khỏi hang là quay về hồi đầy.
- **Nội tại hợp chiêu** của ba vũ khí Huyền cấp (Giao Xung, Ngọc Lâu, Huyền Âm Chấn) hoàn lại một ít linh lực, vì chiêu hợp giờ tốn linh lực nên ra thưa.
- Phần của Anti (T99, docs/106): góp ý, nhắc nghỉ 30 phút, thêm vào màn hình chính, nội quy, thẻ chia sẻ.
- Trang giới thiệu `trang-chu.html` (T95, docs/103).

## 2. Màn chơi trên điện thoại

| Phần | Trước | Nay |
| --- | --- | --- |
| Khối trái (chân dung, máu, linh lực) cao | 125 điểm | 75 điểm |
| Cụm nút chiêu | lưới ô vuông, nút đánh 92 | nút tròn xếp hai vòng cung quanh nút đánh 78, nằm trọn một góc |
| Bản đồ nhỏ | 84 | 62 |
| Hàng nút trên | hình 44 | hình 34, vùng chạm vẫn 44 |
| Cài đặt | tiêu đề, hoa văn, lời chào chiếm nửa bảng | chỉ còn thẻ và nút, bảng rộng 720 |

Chỗ đặt nút tính trong `src/ui/cung-nut.ts`. Cỡ nằm ở `src/styles/dien-thoai.css` (màn chơi) và `sach-dien-thoai.css` (các trang sổ). Hai file này nạp sau cùng trong `src/main.ts`; nạp sớm hơn thì cỡ cũ ở `net.css` thắng, khung nút rộng hơn hình 6 điểm và cả vòng cung lệch 3 điểm.

Các trang sổ: bảng chỉ số một cột khi nửa trang hẹp, hàng thẻ lọc tự xuống dòng, ô tìm lên ngang tên trang, nút xoay và chạy không đè lên nhân vật.

## 3. Bài kiểm

- `cong-cu/test/hinh/dien-thoai.spec.ts`: ba cỡ máy (667×375, 740×360, 844×390). Nút không đè nhau, không ra ngoài, từ 44 điểm; khối trái và cụm nút không lấn giữa màn; chữ trên cả 11 trang sổ không tràn, không đè.
- `cong-cu/test/luat/cung-nut.test.ts`: chỗ đặt nút.
- `overlaps` trong `chung.ts`: hai nút cùng tròn thì đo khoảng cách hai tâm. Trước đây bốn file mỗi file một bản đo khung vuông.
- `it-chu.spec.ts`: trên màn chạm ô chiêu là vành đồng tròn, bài kiểm theo vành đó. Máy tính giữ khung cũ, bài kiểm giữ nguyên.

## 4. Chỉ thầy làm được

1. GitHub, Settings, Pages: đổi Source sang **GitHub Actions**. Hiện trang bancf.github.io đang bày mã nguồn thô nên không chơi được.
2. GitHub, Settings, Secrets and variables, Actions, thẻ Variables: thêm `VITE_SUPABASE_URL` và `VITE_SUPABASE_KEY` (khóa công khai `sb_publishable_`).
3. Supabase: thêm địa chỉ trang vào Authentication, URL Configuration; chạy `supabase/migrations/0002_xoa_tai_khoan.sql` rồi `0003_noi_tran_ban_luu.sql`.
4. Đọc và duyệt trang riêng tư, nội quy; chọn nhãn tuổi (`AGE_LABEL` ở `src/ui/ban-thu.ts`).
5. Văn bản đồng ý của tác giả truyện trước khi mở rộng rãi.
6. Actions, Phát hành, Run workflow.
