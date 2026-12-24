# T30 Màn hình người chơi

Thầy giao ngày 24/12/2026: "xem màn hình của người chơi còn thiếu gì thì bổ sung", làm game thu hút hơn, toàn quyền tự quyết. Làm cùng nhánh với T29 ([35](35-viec-T29-vu-ky-cong-phap.md)) vì phần lớn chỗ thiếu là chỗ báo cho người chơi biết mình đang lớn lên.

Cách rà: chụp màn chơi ở 3 cỡ (máy tính 1280×800, điện thoại ngang 844×390, điện thoại dọc 390×844), với nhân vật mới vừa nhận vũ khí và nhân vật đủ hai vũ khí; lúc đứng yên, lúc đánh bầy quái, lúc còn ít máu. So với cách các game tu tiên giữ chân người chơi: luôn có mục tiêu gần, thấy rõ mình tiến, mọi phần thưởng đều được báo.

## 1. Chỗ thiếu và cách xử lý

| # | Chỗ thiếu | Vì sao quan trọng | Xử lý |
| --- | --- | --- | --- |
| 1 | Ra đồng không ai chỉ nên làm gì tiếp | Người mới bỏ game khi không có mục tiêu gần | Dòng **Chỉ dẫn** dưới thanh máu, mục 2. Đã làm |
| 2 | Thanh tu vi chỉ là vệt màu, không có số | Không thấy mình tiến | Chữ "Tu vi 37%" trên thanh, thêm "đan điền đầy" khi cần ngồi thiền. Đã làm |
| 3 | Nhặt đồ, lên tầng, lĩnh ngộ chỉ có chữ nổi thoáng qua trên đầu | Đang đánh thì lỡ mất | **Bảng tin**: 4 dòng gần nhất, mỗi dòng 6 giây rồi mờ dần; cùng một dòng trong 3 giây gộp thành "×n". Đã làm |
| 4 | Không thấy trạng thái đang có | Không hiểu vì sao đánh đau hơn hay chạy nhanh hơn | **Dải hiệu ứng** dưới thanh máu: Khiên, Liên hoàn ×n, Cuồng nộ, Thần tốc, Yêu hình, Kim cương, kèm số giây còn lại. Đã làm |
| 5 | Sắp chết không có báo | Chết bất ngờ, ức chế | Viền đỏ quanh màn dưới 30% sinh lực, đập nhanh hơn dưới 15%. Tắt nhịp đập khi máy đặt giảm chuyển động. Đã làm |
| 6 | Thanh khiên chiếm một hàng cả khi không có khiên | Khung trái rối | Khiên thành dải mỏng đè đáy thanh máu, chỉ hiện khi có. Đã làm |
| 7 | Ngoài tu vi không có đường lớn lên nào | Chơi lâu thấy nhàm | Vũ kỹ và công pháp (T29), bảng Tu luyện phím P. Đã làm |
| 8 | Ô chiêu chưa mở bị giấu, rê chuột lên ô chiêu không ghi gì | Không biết sắp có gì, chiêu làm gì | Ô chưa mở vẫn hiện, phủ mờ, ghi "Tầng 3". Ô vừa mở sáng 3 giây. Rê chuột hiện tên, cảnh giới, hồi chiêu, linh lực, mô tả. Đã làm |
| 9 | Nút Nhiệm vụ bấm chỉ báo "sắp có"; trên máy tính hàng nút đè băng rôn tên khu khi thêm nút Tu luyện | Nút chết làm game trông dở | Ẩn nút tới khi làm T08. Phím T vẫn báo "sắp có". Đã làm |
| 10 | Chưa có nhiệm vụ và ô theo dõi nhiệm vụ | Mục tiêu dài hạn | Để T08 |
| 11 | Chưa có đồ giám yêu thú | Thú sưu tầm | Để T25 |
| 12 | Chưa có ngày đêm, thời tiết, nhạc nền | Thế giới trông tĩnh | Để T26, T12 |
| 13 | Chưa bấm bản đồ lớn để tự đi | Đi xa mỏi tay trên điện thoại | Xong ở T21 |

## 2. Dòng chỉ dẫn

Nằm ở chỗ dòng mục tiêu cũ (`#goal`), có chữ "Chỉ dẫn:" đứng trước. Chỉ hiện trong thế giới khi đã có vũ khí và không ở trong bí cảnh (lúc chưa có vũ khí thì dòng cũ "tìm thợ rèn" vẫn giữ). Mỗi lúc chỉ nói một việc, việc gấp nhất trước:

1. Tu vi Viên mãn đã đầy: báo đột phá Trúc Cơ sẽ mở ở bản sau.
2. Đan điền đầy mà chưa ngồi thiền: nhấn V (cảm ứng: bấm nút Thiền).
3. Có công pháp chưa vận mà còn ô trống: nhấn P, thẻ Công pháp.
4. Đủ món luyện một mạch: ngồi thiền rồi chọn mạch.
5. Có Bí cảnh lệnh và đã lên Trung kỳ: tới Bí Cảnh Môn.
6. Chiêu kế tiếp sắp lĩnh ngộ: "Thuần thục kiếm 32/90: lên Tiểu thành lĩnh ngộ ...".
7. Còn lại: hạ yêu thú cùng cảnh giới để tích tu vi, kèm phần trăm.

Mã ở `src/core/chi-dan.ts`.

## 3. Bảng tin ghi gì

Nhặt món T02, nhận Bí cảnh lệnh, mở rương, thuần thục lên tầng, lĩnh ngộ chiêu, chiêu lên cảnh giới vũ kỹ, công pháp lên tầng, lĩnh ngộ hoặc tâm đắc bí kíp, đột phá tiểu cảnh giới. Đổi khu, đổi ô lưu thì xóa.

Vị trí: máy tính ở bên trái, dưới khung nhân vật; điện thoại ở giữa phía dưới, trên hàng nút chiêu, để ngón cái không che. Mã ở `src/core/tin.ts` (dữ liệu) và `src/ui/hud-phu.ts` (vẽ).

## 4. Bài kiểm

- `cong-cu/test/hinh/tu-luyen.spec.ts`: nhân vật mới có 4 ô chiêu khóa và dòng chỉ dẫn đúng số; đủ thuần thục thì ô mở, sáng, bảng tin có dòng lĩnh ngộ; bảng Tu luyện ở 3 cỡ màn hình không đè, không tràn, chữ từ 13 điểm ảnh, nút từ 44 điểm ảnh.
- `cong-cu/test/luat/vu-ky.test.ts`: chỉ dẫn nhắc vận công pháp khi có ô trống.
- Các bài cũ về bố cục HUD (`man-hinh.spec.ts`, `the-gioi.spec.ts`) vẫn xanh với các phần mới.

## 5. Còn lại cho lần sau

- Ô theo dõi nhiệm vụ (T08) sẽ dùng chung chỗ với dòng chỉ dẫn: có nhiệm vụ thì hiện nhiệm vụ, xong hết thì về chỉ dẫn.
- Cài đặt (T04) thêm công tắc tắt bảng tin và viền đỏ cho ai không thích.
