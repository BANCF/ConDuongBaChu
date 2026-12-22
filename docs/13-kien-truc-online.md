# Kiến trúc online

Đọc file này trước mọi việc mã O. Thầy Bằng duyệt hướng đi ngày 22/12/2026: có tài khoản trước, chơi chung sau. Cùng ngày thầy chốt thêm: game là **một thế giới theo cốt truyện**, nên dựng thế giới ([23](23-the-gioi.md)) xen giữa hai phần đó.

## Người chơi đi qua đâu

Mở trang → đăng nhập Google → chọn hoặc tạo nhân vật (3 nhân vật mỗi tài khoản, có đạo hiệu) → vào khu đầu tiên của đại lục đã chọn, thấy những người khác đang ở cùng khu.

Vẫn giữ "Chơi thử không cần tài khoản". Dữ liệu chơi thử nằm trên máy như T01, đăng nhập rồi thì được mời đưa lên tài khoản.

## Thế giới chung

- Mỗi khu là một phòng trên máy chủ. Mục tiêu 20 người một bản của khu, đông hơn thì mở bản thứ hai. **Số 20 chưa đo**, O04 đo rồi chốt.
- Qua cổng là chuyển phòng. Máy chủ giữ vị trí, tu vi, nhiệm vụ.
- Khu có trùm và đoạn cốt truyện: phòng riêng cho một người hoặc tổ đội tối đa 4.
- Nhiệm vụ, mở khóa, lời thoại là của từng người.
- Trong tài liệu cũ, "trận" và "phòng 4 người" nay hiểu là "khu".

## Các phần

| Phần | Làm gì | Nằm ở | Công cụ |
| --- | --- | --- | --- |
| Trang game | Vẽ, nhận phím, đoán trước chuyển động | Máy chủ trang tĩnh | Vite, Phaser |
| Tài khoản và dữ liệu | Đăng nhập, bảng nhân vật, quyền đọc ghi | Supabase | Postgres |
| Máy chủ trận | Chạy `src/core`, quyết định ai trúng, ai thắng | Máy chủ Node chạy liên tục | Colyseus |

- Chặng 1 tới 3 chỉ cần hai phần đầu. Chặng 4 thêm máy chủ.
- Trang game nói chuyện thẳng với Supabase, chỉ thấy dữ liệu của mình nhờ quyền theo dòng (RLS).
- Máy chủ trận dùng **đúng một bản** `src/core`, `src/combat`, `src/skills`, `src/data` với trang game. Không chép ra bản thứ hai.

## Ai được tin

| Dữ liệu | Ai ghi | Ghi chú |
| --- | --- | --- |
| Vùng, xuất thân, đại đạo, linh căn, vũ khí | Trang game | Máy chủ trận kiểm lại bằng `validateBuild` |
| Đạo hiệu | Trang game, một lần lúc tạo | Không trùng nhau |
| Thắng, thua, tu vi, cảnh giới, đồ | **Chỉ máy chủ trận**, từ O08 | Trang game gửi lên cũng không được ghi |

Trước O08, mọi tiến trình trong bản lưu là do máy người chơi tự ghi, sửa được. Chấp nhận trong lúc thử kín, và chưa làm bảng xếp hạng. Khi có máy chủ (O08), thầy chọn: xóa tiến trình thử kín hay giữ lại.

## Vì sao lõi hiện tại dùng được

Đã thử ngày 22/12/2026 trên bản T01: đóng gói `src/core` bằng `vite build --ssr`, chạy bằng Node 24, không có trình duyệt.

- 12 trận, mỗi trận 60 giây, chạy xen kẽ từng bước trong một tiến trình: kết quả giống hệt khi chạy riêng, 12 trên 12.
- Mỗi bước mất trung bình 0,037 mili giây, 99% dưới 0,12 mili giây (một nhân vật, máy của thầy, chưa tính mạng).

Cách làm: JavaScript chạy một luồng và `stepGame` không chờ gì, nên trước mỗi bước chỉ cần trỏ `game`, `build`, `world` và bộ sinh ngẫu nhiên sang trận cần chạy.

Còn thiếu: một trận mới có đúng một nhân vật (`game.p`), khí ấn chung một danh sách, phím đọc từ biến chung. O04 xử lý.

## Luật chung cho việc mã O

- Khóa công khai `sb_publishable_...` được nằm trong trang. Khóa `sb_secret_...` **không bao giờ** nằm trong `src/`, trong biến tên bắt đầu bằng `VITE_`, hay trong kho. Không dùng khóa kiểu cũ `anon`, `service_role`, vì Supabase bỏ dần từ đầu 2027.
- Mọi bảng: bật RLS, thu hết quyền rồi cấp lại từng quyền, trong cùng một file SQL. Có bài kiểm bằng hai tài khoản khác nhau.
- File SQL nằm ở `supabase/migrations/`, chỉ thêm file mới, không sửa file đã chạy.
- `core`, `combat`, `skills` không import `net/`, `save/`, `ui/`.
- Không có cấu hình Supabase thì game vẫn chạy như bản một người. Bài kiểm không gọi mạng thật.
- Không ghi email, mã đăng nhập, vé phòng vào log hay Console.

## Giấy phép và luật, phần của thầy

Đọc từ Công báo, Nghị định 147/2024/NĐ-CP. Đây là ghi chú để thiết kế, không thay cho tư vấn luật.

| Điều | Nói gì | Ảnh hưởng tới game |
| --- | --- | --- |
| 37 | Nhiều người chơi tương tác qua máy chủ là G1. Chỉ tương tác với máy chủ là G2 | Chặng 1 tới 3 giống G2, chặng 4 giống G1 |
| 39, 43 | G1 cần giấy phép và quyết định phát hành từng game | Cấp cho doanh nghiệp |
| 48, 52 | G2 cần giấy chứng nhận và giấy xác nhận từng game | Cũng cấp cho doanh nghiệp |
| 39, 48, 56 | Lưu họ tên, ngày sinh, số di động Việt Nam, xác thực bằng số đó. Dưới 16 tuổi thì cha mẹ đăng ký | Đăng nhập Google là chưa đủ khi mở công khai |
| 39, 48 | Dưới 18 tuổi: tối đa 60 phút mỗi ngày với một game. Hiện nhãn tuổi liên tục, khuyến cáo 30 phút một lần | Việc P01 |
| 54 | Có ít nhất một hệ thống máy chủ đặt tại Việt Nam | Chọn nơi đặt máy ở O09 |
| 57 | Người chơi không mua bán vật phẩm ảo với nhau, không đổi ra tiền | **Bỏ chợ giữa người chơi** |

- Trong các điều đã đọc (37 đến 57) không thấy ngoại lệ cho game miễn phí hay bản thử. Vì vậy trước khi có giấy phép chỉ chạy **thử kín** với danh sách mời, không quảng cáo, không nhận donate. Thử kín có cần giấy gì không thì phải hỏi người rành luật.
- Tên cơ quan có thể đã đổi từ sau ngày ban hành. Kiểm lại khi nộp hồ sơ.
- Vẫn cần văn bản đồng ý của tác giả truyện, ghi rõ có cho bản online.
