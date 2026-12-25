# O07A: Thấy nhau trong khu

Trạng thái: chờ duyệt (25/12/2026). Tách từ [O07](20-viec-O07-sanh-va-choi-chung.md) và làm trước máy chủ riêng, vì thầy muốn "có người chơi đăng nhập, tạo nhân vật, chơi online luôn".

## Người chơi thấy gì

- Đứng cùng một khu thì thấy nhau: đúng dáng người, màu tóc, đồ đang mặc, ngoại trang, vũ khí đang cầm. Tên màu xanh nhạt trên đầu, đứng gần thì có thêm danh hiệu. Trên bản đồ là chấm xanh.
- Thấy nhau đi, lướt, đánh thường, trọng kích, tung chiêu có đủ hiệu ứng, hóa yêu hình, ngồi thiền, bay theo cột gió.
- Bấm phím R (hoặc nút Nói) để nói một trong tám câu có sẵn, chữ hiện trong khung trên đầu. Không có ô gõ chữ tự do, vì chat phải có người quản lý nội dung.
- Bấm vào một người thì hiện thẻ: cảnh giới, xuất thân, linh căn, tông môn, đồ đang mặc. Không muốn thấy ai thì bấm "Ẩn người này".
- Cài đặt, thẻ "Hình, tiếng": Người chơi khác **Đủ**, **Gọn** (thấy người, không dựng chiêu), **Tắt**.

**Chưa có:** đánh chung một con yêu thú, tổ đội, tỷ thí. Mỗi người vẫn đánh bầy của máy mình, nên thấy người khác múa kiếm ở bãi quái mà con quái thì không giống nhau. Phần đó cần máy chủ (O04 tới O06).

## Chạy thế nào

- **Đã đăng nhập:** tin đi qua kênh Realtime của Supabase, dự án sẵn có, không phải dựng thêm máy chủ, không phải chạy lệnh SQL nào.
- **Chơi thử:** các cửa sổ mở cùng một máy thấy nhau, để thử nhanh. Mở hai cửa sổ cạnh nhau, đừng để cửa sổ này che kín cửa sổ kia: trình duyệt cho trang bị che ngủ.
- Bí cảnh, Vấn Tâm Tháp, Vấn Kiếp Đài là chỗ riêng của từng người, không nối.

### Ván dựng lại

Mỗi người chơi khác có một **ván riêng** (`trongVan` ở `src/core/state.ts`): có quái, đạn, hiệu ứng, bộ nhân vật, tiến trình riêng. Nhận được "người này vừa ra chiêu X về phía Y" thì trỏ sang ván đó rồi gọi đúng hàm chiêu đang có. Vì vậy chiêu nào cũng dựng lại được mà không phải viết thêm, còn sát thương, tinh ấn, rung màn, tin báo thì nằm lại trong ván đó. Đây cũng là phần nền của [O04](17-viec-O04-nhieu-nhan-vat.md) (`withMatch`, `actAs`).

### Tin

| Tin | Khi nào | Nội dung |
| --- | --- | --- |
| Giới thiệu | vào khu, có người hỏi, đổi đồ | đạo hiệu, bộ nhân vật, cảnh giới, mã đồ mặc, ngoại trang, tông môn |
| Lô | 0,16 tới 1,2 giây một lần | các mốc trên đường đi và các động tác, kèm giờ của người gửi |
| Câu nói | bấm chọn câu | số thứ tự của câu |
| Hỏi, rời | gặp người lạ, đi khỏi khu | mã phiên |

- Người nhận phát lại trễ một nhịp theo đồng hồ của người gửi, nên tin tới giật cục mà người vẫn đi mượt.
- Mã phiên ngẫu nhiên, đổi mỗi lần sang khu. **Không gửi** email, tên Google hay mã tài khoản.
- Tin nào tới cũng coi là dữ liệu bẩn: sai khuôn thì bỏ, số thì kẹp, mã nào cũng phải có trong bảng của game, chữ duy nhất nhận là đạo hiệu và phải đúng luật đặt tên. Một người gửi quá 14 tin mỗi giây thì phần thừa bị bỏ.
- Theo dõi tối đa 24 người, dựng hình 12 người gần nhất. Hiệu ứng của người khác mờ còn 60% để không che đòn báo trước của yêu thú.

### Càng đông gửi càng thưa

Mỗi tin đi tới mọi người trong khu nên tổng số tin tăng theo bình phương số người. Gói miễn phí của Supabase cho khoảng 100 tin mỗi giây và 2 triệu tin mỗi tháng (thầy xem lại số này trong trang quản lý, họ có thể đổi). Nhịp gửi vì vậy là `n² / 80` giây, từ 0,16 tới 1,2 giây: 2 người thì 6 lô mỗi giây, 9 người thì gần 1 lô mỗi giây. Đủ cho thử kín khoảng 10 người. Đông hơn thì cần máy chủ riêng, lúc đó chỉ viết thêm một bản `MoKenh`, phần còn lại giữ nguyên.

## Phần mã

| Phần | Ở đâu |
| --- | --- |
| Trỏ sang ván của người khác | `trongVan`, `moVanKhac` ở `src/core/state.ts`; `datProg` ở `progress.ts`; `lang` ở `events.ts` |
| Ghi động tác của mình | `src/core/ghi-dong.ts`, gọi từ đòn thường, chiêu, trọng kích, lướt, cột gió |
| Dựng lại người khác | `src/core/dong-dao.ts`, phần bước chung ở `src/core/buoc-chung.ts` |
| Khuôn tin, đường truyền, nối theo khu | `src/net/tin-khu.ts`, `kenh-khu.ts`, `noi-khu.ts` |
| Vẽ | `src/render/dong-dao.ts`; mỗi người một tấm hình `nA` tới `nL` ở `than-nhan-vat.ts` |
| Giao diện | `src/ui/dong-dao.ts`, `src/styles/dong-dao.css`, câu nói ở `src/data/loi-noi.ts` |

Bài kiểm: `luat/thay-nhau`, `hinh/thay-nhau` (hai cửa sổ thật).

## Việc của thầy

1. Đăng nhập bằng hai tài khoản Google khác nhau trên hai máy, vào cùng một khu, xem có thấy nhau không. Tôi không thử được trên Supabase thật.
2. Nếu không thấy: vào Supabase, mục Realtime, Settings, xem "Allow public access" có đang bật không.

## Để dành

- Khóa kênh cho riêng người đã đăng nhập (kênh `private` và quyền trên `realtime.messages`): cần chạy một file SQL, nên để lúc mở rộng.
- Đánh chung một bầy yêu thú, tổ đội: O04 tới O06.
