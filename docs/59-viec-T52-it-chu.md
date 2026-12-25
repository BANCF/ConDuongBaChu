# 59. Việc T52: màn chơi ít chữ

**Trạng thái: chờ duyệt (25/12/2026).** Thầy giao: "cái chỗ nhân vật, túi đồ, tu luyện,... đang nhiều chữ quá - các game khác nó chỉ để icon và khi đưa chuột vào thì mới hiện ra chữ của cái icon đó cho tiết kiệm không gian trên màn hình. T nhìn nhiều chữ quá thấy khó chịu". Xem ảnh bản đầu, thầy giao thêm: "bỏ luôn cái viền ô vuông xung quanh đi - chỉ còn icon thôi".

Trước T52: sáu nút góc trên có chữ, chín ô chiêu có tên bên dưới, cột trái có tên ấn, tên trạng thái, tên khu (trùng với bản đồ nhỏ), tên và bước nhiệm vụ, một câu chỉ dẫn dài nằm mãi, bản đồ nhỏ có dòng giờ và dòng "M: bản đồ lớn", cả bầy quái con nào cũng mang tên.

## 1. Người chơi thấy gì

| Chỗ | Trước | Giờ | Rê chuột vào thì hiện |
| --- | --- | --- | --- |
| Khung ô vuông | Nút, ô chiêu, trạng thái, công pháp, kỳ ngộ, nút Nói đều nằm trong ô có viền và nền | Bỏ hết, chỉ còn hình. Quanh hình có quầng tối mỏng để trên tuyết hay cát vẫn rõ *(đổi ở T53: trả lại khung viền đồng cho các ô chiêu `#pad`, xem [60](60-viec-T53-khung-chieu.md))* | Hình sáng lên |
| Chiêu đang hồi | Tấm tối hình vuông rút dần | Bóng tối phủ đúng theo hình của chiêu rồi rút dần, có số giây *(đổi ở T53: bóng tối phủ lòng ô, chừa viền khung rồi rút dần, xem [60](60-viec-T53-khung-chieu.md))* | |
| Hàng nút góc trên | Hình và chữ | Chỉ hình, to hơn (44 điểm) | Tên và phím, ví dụ "Túi đồ B" |
| Thanh chiêu | Tên dưới từng ô | Chỉ hình và phím, thanh thấp đi 32 điểm nên thấy thêm đất | Tên hiện ngay; nán lại nửa giây thì mở bảng chiêu như cũ |
| Khí ấn | "Phi kiếm" và sáu chấm | Hình và sáu chấm | Tên và tác dụng |
| Trạng thái | "Yêu hình 39", "Khiên 149" | Ô hình có số | "Yêu hình 39 giây" |
| Thanh tu vi | "Tu vi 7%" | "7%" | "Tu vi", vạch lam là gì, đan điền đầy chưa |
| Tên khu ở cột trái | Có | Bỏ, vì bản đồ nhỏ đã ghi. Điện thoại dọc đang cất bản đồ thì vẫn hiện | |
| Vùng an toàn | Chữ sau tên khu | Tên khu trên bản đồ nhỏ thành xanh, có hình khiên | "Vùng an toàn, yêu thú không vào được đây" |
| Nhiệm vụ | Tên việc, bước, nơi: ba dòng | Một dòng: mũi tên, bước đang làm, khoảng cách. Vạch vàng là chính truyện, vạch lam là việc phụ | Tên việc, ở khu nào, bấm để tự đi tới |
| Chỉ dẫn | Câu dài nằm mãi | Câu mới hiện 7 giây rồi thu vào ngọn đèn nhỏ | Đọc lại cả câu; bấm vào thì câu hiện ra lại |
| Bản đồ nhỏ | Dòng giờ và thời tiết, dòng "M: bản đồ lớn" | Hình mặt trời hoặc trăng, hình tuyết, mưa, gió cát | "Giờ Tuất, bão tuyết"; "Bản đồ lớn M" |
| Kỳ ngộ | Tên, nơi mở, đồng hồ | Hình và đồng hồ. Đang dự thì thêm dòng làm tới đâu | Tên, ở khu nào, bấm để đi tới |
| Người chơi trong khu, nút Nói | Chữ | Hình người và con số; hình lời nói | Câu đủ |
| Tên quái | Con nào mất máu cũng có tên | Mỗi loại một con mang tên, là con gần nhất. Tinh anh, trùm như cũ | |
| Bảng tin | 4 dòng, 6 giây | 3 dòng, 5 giây | |

Điện thoại: không có chuột nên **giữ ngón tay** lên nút thì hiện tên, nhấc tay ra không tính là bấm. Chạm nhanh thì bấm như thường. Điện thoại ngang: bản đồ nhỏ chỉ còn mũi tên cổng, hết cảnh bốn cái tên đè nhau trong 120 × 80 điểm. Điện thoại dọc: nút gập và nút bản đồ thành hình; danh sách xổ xuống vẫn có chữ vì chỉ mở khi bấm.

Giữ chữ ở: tên và cảnh giới của mình, số trên thanh sinh lực và linh lực, nút việc trước mặt ("Nói chuyện E"), nút "Đang tới", thẻ mặc nhanh, tên khu lúc vừa vào, dòng bí cảnh và tháp, tên cổng trên bản đồ nhỏ (thầy từng đặt).

## 2. Cách làm

1. `src/ui/nhan-nut.ts`: một nhãn dùng chung `#nhan` cho cả màn chơi. Phần tử nào cần thì ghi `data-nhan`, thêm `data-nhan-phim` (mã việc, nên đổi phím trong Cài đặt là nhãn đổi theo), `data-phu` (dòng nhỏ), `data-ben` (phía đặt nhãn, ghi ở nút hoặc ở khối bao ngoài). Nhãn tự kẹp trong màn, tự mất khi nút bị sách, bản đồ lớn trùm lên. Không dùng `title` của trình duyệt trên màn chơi nữa: hiện chậm, kiểu của máy, điện thoại không có.
2. `src/ui/chi-dan-hud.ts`: dòng chỉ dẫn tách khỏi `tho-ren.ts`, thêm phần thu gọn. Đổi mỗi con số thì vẫn là câu cũ, không bật ra lại.
3. `src/ui/hinh-nho.ts`: bảy hình nhỏ chấm từng điểm trong mã (mặt trời, trăng, tuyết, mưa, gió cát, người, lời nói). Hình trong atlas thu xuống 15 điểm thì nát. Không thêm file hình.
4. Chữ bị bỏ khỏi màn vẫn nằm trong trang bằng lớp `.an-mat` nên trình đọc màn hình đọc được đủ.
5. `bareIcon()` trong `src/ui/icons.ts`: vẽ hình không khung từ atlas, đo phần nhìn thấy rồi phóng cho vừa ô nên chiêu nào cũng to đều; hình món đồ chỉ phóng số lần nguyên nên điểm ảnh không méo. Khung đồng cũ của `makeIcon()` dùng cho các bảng mở ra (thợ rèn, chọn thử) và *(đổi ở T53)* trả lại cho các ô chiêu `#pad`.
6. `src/styles/it-chu.css`: nhãn, trạng thái, ngọn đèn. Các khối neo trên thanh chiêu (nút nói chuyện, nút tự đi, thẻ mặc nhanh, thẻ tháp, bảng câu nói) hạ xuống 32 điểm theo thanh.

## 3. Luật từ giờ

Ghi ở [03](03-chuan-giao-dien.md): thứ gì thêm vào màn chơi thì là hình trước, tên nằm trong nhãn. Chỉ để chữ khi là con số, là việc phải làm ngay, hoặc là tin hiện vài giây rồi mất.

## 4. Nghiệm thu

- [x] `hinh/it-chu`: hàng nút và thanh chiêu không còn chữ, nút từ 44 điểm; rê chuột thì hiện đúng tên và phím, không ra ngoài màn, không che nút; giữ ngón tay hiện tên mà không mở; đổi phím thì nhãn đổi; chỉ dẫn thu lại sau 7 giây và mở lại được. Bốn cỡ màn.
- [x] `hinh/it-chu`: nút, ô chiêu, trạng thái không còn viền, không còn nền, bốn góc hình trong suốt. Bốn cỡ màn *(đổi ở T53: tách riêng kiểm khung viền đồng cho ô chiêu)*.
- [x] `quy-chuan/giao-dien`: nút trên màn chơi phải có `data-nhan` và `aria-label`, không có `title`.
- [x] `hinh/ten-noi`: cả bầy cùng loại chỉ một con mang tên.
- [x] Các bài hình cũ của màn chơi xanh, không sửa số đo nào.
- [x] Ảnh trước và sau ở `BUILD/Conduongbachu/anh-T52/`.
