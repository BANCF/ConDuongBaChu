# 67. Việc T60: chữ và ô không đè nhau trên điện thoại

**Trạng thái: chờ duyệt (25/12/2026).** Ba chỗ hỏng đã thấy, đều ở màn điện thoại. Hai chỗ đầu làm bài kiểm trên GitHub đỏ, vì máy đó không có phông của game nên chữ rộng hơn. Người chơi mạng chậm, phông chưa tải xong cũng gặp đúng cảnh này.

## 1. Ba chỗ cần sửa

1. **Tên khu `#mid` đè dòng theo dõi hoặc hàng nút, điện thoại ngang (844 × 390).** Bài `hinh/nhiem-vu.spec.ts`, ca "trang Nhiệm vụ: danh sách, chi tiết, bật tắt theo dõi, bố cục". `#mid` rộng hết màn, đứng ở mép trên, nên tên khu dài thì chạm vào dòng việc bên trái hoặc nút bên phải. Cách nên làm: đưa `#mid` xuống dưới hàng nút (khoảng 62 điểm), giới hạn bề ngang trong khoảng trống giữa cột trái và bản đồ nhỏ, chữ dài thì xuống dòng.
2. **Bản đồ Thế giới: tên "Băng Thiên" đè "Thượng Không Phù Châu", điện thoại ngang.** Bài `hinh/hiem-dia.spec.ts`, ca "thẻ Thế giới có tranh gần của vùng giữa". Ca này có sẵn phần đo với phông Verdana. Bản đồ thấp thì các tên phải nhỏ lại hoặc dời chỗ, nhưng chữ không dưới 13px và vùng chạm vẫn từ 44 × 44px. Năm tên đại lục, "Hiểm Địa", "Thượng Không Phù Châu" và các tên đất nhỏ không cái nào chạm cái nào, kể cả tên đang có dòng "Bạn đang ở đây".
3. **Điện thoại dọc (390 × 844): bảng tin `#news` che ô lướt né `#pad`.** Bảng tin phải nằm chỗ không đè ô chiêu, cần điều khiển, dòng việc, thanh sinh lực. Đo cả lúc có ba tin dài cùng lúc.

## 2. Cách làm

- Sửa bằng CSS trước (`src/styles/main.css`, `nhiem-vu.css`, `the-gioi.css`). Cần dời tên trên bản đồ thì sửa dữ liệu chỗ đặt trong `src/data/`, không vẽ lại tranh.
- Một thứ chỉ có một chỗ đặt cho mỗi cỡ màn: có quy tắc cũ thừa thì gộp lại, đừng chồng thêm quy tắc đè lên.
- Tên khu hiện trong khi đang có thanh máu trùm `#boss`, dòng trạng thái bí cảnh `#secretBar`, hoặc thẻ tháp `#thapThe`: không được đè lên các khối đó.
- Không đổi máy tính (rộng từ 1001px).

## 3. Bài kiểm thêm

- `nhiem-vu.spec.ts`: ca ở mục 1.1 đo thêm một lần với phông rộng (cách chèn phông y như `hiem-dia.spec.ts`: `addStyleTag` với `Verdana, "DejaVu Sans", sans-serif`), tên khu dài nhất trong game, ở cả ba cỡ màn của file.
- `nhiem-vu.spec.ts` hoặc `man-hinh.spec.ts`: ca mới cho mục 1.3, ba tin dài cùng lúc, đo giao nhau với ô chiêu, cần điều khiển, dòng việc.
- Không nới số đo nào đang có. Bài kiểm sai thật thì nói lý do trong báo cáo, đừng sửa cho xanh.

## 4. Nghiệm thu

- [x] `nhiem-vu`, `hiem-dia`, `phu-chau`, `dai-luc`, `giang-ho`, `man-hinh`, `trai-nghiem`, `nguoi-moi`, `it-chu` xanh, có phần phông rộng.
- [x] Đã mở ảnh chụp ra xem: điện thoại ngang có tên khu dài, bản đồ Thế giới điện thoại ngang (phông game và phông rộng), điện thoại dọc có ba tin dài.
