# Con Đường Bá Chủ: luật cho AI lập trình

Game tu tiên theo cốt truyện Con Đường Bá Chủ, một thế giới nhìn từ trên xuống, chạy trên trình duyệt. TypeScript, Vite, Phaser 4. Thầy Bằng quyết định và duyệt mọi thứ. Trả lời, ghi chú, tài liệu bằng tiếng Việt.

## Trước khi làm

1. Đọc gói việc được giao trong `docs/`. Không có mã việc trong `docs/08-lo-trinh-backlog.md` thì chỉ đề xuất, không tự làm.
2. Đọc `docs/01-kien-truc.md`, rồi tài liệu quy chuẩn của phần sắp đụng tới:
   - hình, màu, tiếng, cảm giác đánh: `docs/02-chuan-my-thuat.md`
   - màn hình, nút, chữ: `docs/03-chuan-giao-dien.md`
   - vũ khí, linh căn, chiêu, khí ấn: `docs/04-he-chieu-thuc.md`
   - số liệu: `docs/05-can-bang.md`
   - thêm file hình, tiếng, thư viện: `docs/06-nguon-va-giay-phep.md`
   - tên gọi, nội dung truyện: `docs/09-noi-dung-truyen.md`
   - khu, nhân vật phụ, nhiệm vụ, mở khóa: `docs/23-the-gioi.md`
   - đăng nhập, dữ liệu trên mạng, máy chủ, mọi việc mã O: `docs/13-kien-truc-online.md`

## Không được

- Sửa bài kiểm hay nới khung số để cho xanh. Bài kiểm sai thật thì nêu lý do và chờ duyệt.
- Tự thêm cốt truyện, nhân vật, địa danh ngoài `docs/09`. Thiếu thì để `TODO-NOI-DUNG` và ghi cần gì. Lời thoại được viết nháp khi gói việc yêu cầu, theo đúng tính cách ở `docs/09`, thầy duyệt.
- Lấy hình, tiếng, giao diện, tên chiêu của game khác. Thêm nội dung 18+.
- Thêm thư viện ngoài danh sách ở `docs/01-kien-truc.md`.
- Sửa tài liệu trong `docs/` khi chưa được duyệt, trừ cột trạng thái của việc đang làm trong `docs/08`. Thấy tài liệu sai thì ghi đề xuất vào `HANDOFF-LOG.md`.
- Đổi mã dữ liệu đã có (`kiem`, `hoa`, `truc`...), vì nằm trong bản lưu của người chơi.
- Ghi mật khẩu, khóa, token vào kho, vào log, hay vào biến tên bắt đầu bằng `VITE_` (trừ khóa công khai `sb_publishable_`).
- Chạy lệnh vào dự án Supabase thật hoặc máy chủ thật. Thầy tự chạy theo sổ tay.

## Xong nghĩa là

- `npm run kiem-tra` xanh.
- Đụng giao diện hoặc hình: `npm run test:hinh` xanh và đã mở ảnh trong `test-results/` ra xem.
- Đụng chiêu, quái, chỉ số: `npm run can-bang` xanh, bảng số ghi vào log.
- Có bài kiểm cho luật mới. Mọi ô trong mục nghiệm thu của gói việc đã được thử, ô nào chưa đạt thì nói rõ.
- `HANDOFF-LOG.md` và `AI-LOG.md` có dòng mới. Trạng thái để "Chờ duyệt". Chỉ thầy Bằng gộp nhánh.

Báo đúng sự thật: chưa chạy thì nói chưa chạy, hỏng thì dán lỗi.
