# Chuẩn giao diện

Giao diện là HTML và CSS đặt trên khung hình game. Màu và cỡ chữ lấy từ `src/styles/main.css`. Dấu ✔ là có kiểm tự động.

## Màu

| Biến | Mã | Dùng cho |
| --- | --- | --- |
| `--ink` | `#140f1e` | Viền, thanh dưới cùng |
| `--lac` | `#1d1624` | Nền bảng (màu sơn mài) |
| `--lac2` | `#2a2030` | Nền ô chọn |
| `--paper` | `#f3ead8` | Chữ chính |
| `--soft` | `#c3b6a4` | Chữ phụ |
| `--son` | `#c93a26` | Nút chính. Mỗi màn chỉ một nút |
| `--gold` | `#e0b064` | Ô đang chọn, đề mục nhỏ, viền khi dùng bàn phím |
| `--line` | `#4a3a44` | Viền ô chưa chọn |

Cần màu mới thì thêm biến ở đầu file và một dòng ở bảng này. Màu linh căn lấy từ `data/elements.ts`, màu tiểu phẩm lấy từ `data/pham-cap.ts`.

Màu bốn phẩm linh thạch ([T32](38-viec-T32-kinh-te.md)): hạ `#d5e6ea`, trung `#8fdc7a`, thượng `#7fb8ff`, cực `#c79bff`. Số linh thạch luôn hiện kèm hình viên đúng phẩm, dùng hàm `tien()` ở `src/ui/sach-mon.ts`.

Màu riêng của cuốn sách ([T31](37-viec-T31-sach-trang-bi.md)), khai ở đầu `src/styles/sach.css`:

| Biến | Mã | Dùng cho |
| --- | --- | --- |
| `--muc` | `#2f2019` | Chữ chính trên giấy |
| `--muc2` | `#5f4530` | Chữ phụ trên giấy |
| `--son-dam` | `#7d2114` | Đề mục, triện, chữ cần chú ý |
| `--dem` | `#1b1319` | Nền ô đồ, để viền màu phẩm nổi lên |

## Chữ

- `Charm` chỉ dùng cho tên game và tên chương. Mọi chỗ khác dùng `Be Vietnam Pro`.
- ✔ Máy tính: nhỏ nhất 13px. Đoạn đọc dài từ 15px. Đề mục 18px, đậm.
- ✔ Điện thoại (T118, thầy chê chữ to đau mắt ngày 28/12/2026): mọi cỡ nhân `--chu` (cầm ngang 0,74, cầm dọc 0,85), nhỏ nhất 10,5px và 11px. Viết `font-size: max(var(--chu-nho), 14px * var(--chu))`, không viết số trần. Nút vẫn cao từ 44px.
- ✔ Tên người, tên quái, số sát thương vẽ trong cảnh lấy cỡ ở `src/render/co-chu.ts`; trên điện thoại số bạo kích không quá 13px.
- ✔ Chữ và nền chênh nhau ít nhất 4,5:1.
- Cả hai phông phải hiện đủ dấu tiếng Việt. Thử bằng câu "Ngự kiếm vượt chín tầng trời, ỷ thế ẩn mình".

## Bố cục

- ✔ Ba cỡ phải chạy được: 1280 × 800, 844 × 390, 390 × 844. Không tràn ngang, nút không đè nhau, không nút nào ra ngoài màn hình.
- ✔ Nút trong bảng cao từ 44px. Nút chiêu trên điện thoại từ 44 × 44px.
- ✔ Chừa phần tai thỏ và thanh vuốt bằng `env(safe-area-inset-*)`.
- Trong trận, vùng giữa màn hình để trống. Thông tin nằm ở mép.
- ✔ **Màn chơi ít chữ** (thầy chốt 25/12/2026, [59](59-viec-T52-it-chu.md), [60](60-viec-T53-khung-chieu.md)): hàng nút góc trên, nút bản đồ, khí ấn, trạng thái, công pháp, kỳ ngộ, thời tiết chỉ có hình, không khung ô vuông, không nền (vẽ bằng `bareIcon()`). Riêng các ô chiêu trong thanh chiêu `#pad` **giữ khung viền đồng** (`makeIcon()`), không ghi chữ tên chiêu bên dưới. Tên và phím nằm trong nhãn rê chuột, màn chạm thì giữ ngón tay. Thêm nút mới thì ghi `data-nhan`, `data-nhan-phim`, `aria-label`, không dùng `title`. Chỉ để chữ khi là con số, là việc phải làm ngay, hoặc là tin hiện vài giây rồi mất.
- ✔ Cuốn sách (Nhân vật, Hành trang, Vũ kỹ, Công pháp, Phúc lợi gồm cả Vòng quay cơ duyên, Lò rèn, Tàng Kinh Các) nằm giữa màn nên bị đánh thì tự đóng, trên mọi máy.
- ✔ Bảng thuộc tính của món đồ, chiêu, công pháp mở ngay cạnh món đang chỉ, không che món đó, không để ở đáy bảng.
- ✔ Ô đồ to theo màn, không nhỏ hơn 44 điểm ảnh.
- Góc vuông, viền mảnh, không bo tròn, không kính mờ, không chuyển màu tím.
- Cảm ứng: cần ảo hiện ở nơi ngón trái chạm xuống, cụm nút bên phải.

## Trạng thái phải có

Mỗi màn mới cần đủ: đang tải, trống (nói người chơi làm gì tiếp), lỗi (nói chuyện gì xảy ra và cách sửa), và dùng được bằng bàn phím ✔ (`:focus-visible`). `Esc` luôn đóng bảng đang mở.

## Lời văn

- Nút ghi việc sẽ xảy ra: "Vào trận", "Đánh lại". Không ghi "OK", "Xác nhận".
- Cùng một thứ gọi một tên ở mọi nơi: sinh lực, linh lực, khí ấn, chiêu khởi, chiêu nối, chiêu hợp, trọng kích, linh căn, đại đạo, xuất thân.
- ✔ Mô tả chiêu tối đa 110 ký tự, nói người chơi thấy gì và được gì. Có số thì ghi số.
- Không dấu gạch ngang dài, không biểu tượng cảm xúc, không chữ tiếng Anh khi đã có từ Việt.
