# T06: khu, cổng, bãi quái

Cần T01 xong trước. Đọc [23](23-the-gioi.md).

## Việc cần làm

Người chơi đi lại tự do trong một đại lục gồm bốn khu nối nhau, quái sống sẵn ở các bãi. Làm Băng Thiên trước, ba đại lục kia để T16.

| Kết quả nộp | Đặt ở | Quy cách |
| --- | --- | --- |
| Bốn khu của Băng Thiên | `src/data/the-gioi/bang-thien/khu.ts` | Đúng kiểu `Zone` ở [23](23-the-gioi.md) |
| Bản đồ theo khu | `src/core/world.ts`, `src/render/view.ts`, `frame.ts` | Kích thước lấy từ khu, không còn hằng số |
| Nền đất | `cong-cu/hinh/tao-nen.py`, `public/assets/nen/<mã khu>.webp` | Sinh bằng công cụ, không vẽ tay |
| Bãi quái, hồi lại, bỏ cuộc | `src/core/packs.ts` | Chế độ chơi mới `world` |
| Bản đồ nhỏ, tên khu | `src/ui/minimap.ts`, `hud.ts` | |
| Lưu chỗ đứng | `src/save/schema.ts`, `migrate.ts` | `version` 2 |
| Luật dung lượng mới | `cong-cu/test/quy-chuan/giao-dien.test.ts` | Thay bài "tổng dung lượng dưới 5 MB", xem mục Dung lượng |
| Bài kiểm | `cong-cu/test/luat/the-gioi.test.ts`, `cong-cu/test/hinh/the-gioi.spec.ts` | |

## Bối cảnh

- Hiện mỗi vùng là một sân 720 × 560 đơn vị, vẽ trong ảnh 1536 × 1248. `MAP_W`, `MAP_H`, `WORLD_W`, `WORLD_H` được dùng ở `core/world.ts`, `core/state.ts`, `core/step.ts`, `combat/seals.ts`, `render/frame.ts`. Đổi thành `world.w`, `world.h`. Sân `fight` và `train` giữ đúng 720 × 560.
- `stepGame` rải quái theo đợt khi `mode == 'fight'`. Giữ nguyên nhánh đó, thêm nhánh `world` gọi `stepPacks`.
- `endGame` chỉ dùng cho `fight`. Ở `world`, gục thì về vùng an toàn.

## Dữ liệu và số liệu

| Khu | Cỡ, đơn vị | Ảnh nền, điểm ảnh | Có gì |
| --- | --- | --- | --- |
| `bt_thon` Tuyết Khê Thôn | 1360 × 1060 | 2560 × 2048 | Vùng an toàn bán kính 330 ở giữa, 8 tới 12 nhà, giếng, lò rèn, bến băng. Một bãi 3 Sương Nha Lang `scale` 1,15 ở bìa đông (T02 chỉnh từ 0,5 lên 1,3, T35 đo nhiều lượt rồi hạ còn 1,15 để tay không hạ 3 con mất 20 tới 45 giây và dưới 60% sinh lực) |
| `bt_nguyen` Hàn Uyên Tuyết Nguyên | 1360 × 1060 | 2560 × 2048 | 7 bãi: 4 bãi Sương Nha Lang (5 con), 3 bãi Hàn Thạch Khôi (3 con). Hồ băng chắn đường, cầu gỗ |
| `bt_dong` Băng Phách Động | 1360 × 820 | 2560 × 1664 | 5 bãi Huyễn Kính Yêu (4 con). Tối, chỉ sáng quanh đèn và người |
| `bt_nhai` Bạch Hổ Nhai | 720 × 560 | 1536 × 1248 | Trùm. Dùng lại nền `tuyet.webp` hiện có |

- Cảnh giới: `bt_thon` Luyện Khí Sơ kỳ; `bt_nguyen` Sơ kỳ gần cổng tây, Trung kỳ ở nửa đông; `bt_dong` Hậu kỳ; trùm Viên mãn. Hệ số chỉ số có ở T02, trước đó coi như bằng 1.
- Cỡ ảnh: viền 192 điểm ảnh hai bên, 176 trên dưới, chia hết cho 8 vì mặt nạ nước chia ô 8 × 8.
- Mỗi ảnh nền dưới 1,2 MB. Chỉ giữ tối đa 2 khu trong bộ nhớ hình, khu cũ phải được giải phóng.
- `every`: quái thường 25 giây.
- Qua cổng: đứng vào vòng cổng 0,4 giây, tối màn 0,25 giây, hiện tên khu 2 giây. Không có quái trong 150 đơn vị quanh cổng.
- Cổng `need` chưa đạt thì hiện một câu nói rõ cần gì, không im lặng.
- Bản đồ nhỏ: góc phải trên, ở điện thoại dọc thì ẩn sau một nút. Hiện cổng, vùng an toàn, người chơi, sau này thêm mục tiêu nhiệm vụ.
- Tự lưu khi qua cổng, khi vào vùng an toàn, và như T01.
- Bấm vào biển chỉ đường (`village/sign`) thì hiện tên khu mà mỗi cổng dẫn tới.

## Dung lượng

Bài kiểm cũ bắt **cả thư mục** `public/assets/` dưới 5 MB, hiện đã dùng khoảng 2,5 MB. Ba nền mới, mỗi nền tới 1,2 MB, sẽ làm bài đó đỏ. Claude đề xuất ngày 22/12/2026, đi cùng gói việc này: đổi luật theo cái người chơi thật sự phải tải. Việc này được phép sửa bài kiểm đúng như bảng dưới, không nới thêm. Thầy muốn giữ luật cũ thì phải nén nền nhỏ hơn hoặc giảm cỡ khu.

| Luật mới | Số |
| --- | --- |
| Mỗi file trong `nen/` | dưới 1,2 MB |
| Mỗi file trong `hinh/than/` (có từ T13) | dưới 400 KB |
| Tải lúc mở game: `atlas.webp`, `atlas.json`, cả thư mục `am-thanh/`, cộng file nền lớn nhất và file thân lớn nhất | dưới 5 MB |
| Cả thư mục `public/assets/` | dưới 35 MB (nới từ 20 MB ngày 24/12/2026, xem [02](02-chuan-my-thuat.md)) |
| Atlas | rộng tối đa 2048, cao tối đa 4096, như cũ |

Sửa dòng "Tổng tài nguyên" ở [02](02-chuan-my-thuat.md) cho khớp. Ghi số đo thật của từng dòng vào log.

## Nghiệm thu

- [ ] Đi từ thôn tới nhai rồi quay về, không tải lại trang, không kẹt vào vật hay nước. Bot đi đủ mọi cổng trong bài kiểm.
- [ ] Tải lại trang ở giữa Tuyết Nguyên: vẫn đứng đúng chỗ.
- [ ] Đánh một bãi rồi chạy xa: quái bỏ cuộc, về bãi, hồi đầy. Chạy vào thôn: quái dừng ở mép vùng an toàn.
- [ ] Dọn sạch một bãi, đi chỗ khác 30 giây rồi về: quái có lại, không hiện ra ngay trước mặt.
- [ ] Gục ở đâu cũng tỉnh ở thôn, không mất gì.
- [ ] `npm run can-bang` ra đúng bảng số cũ, không lệch một đơn vị.
- [ ] Bản lưu `version` 1 mở được, đứng ở thôn, không mất vũ khí hay số trận.
- [ ] Qua lại hai khu 20 lần: bộ nhớ hình không tăng dần. Ghi số đo.
- [ ] Khung hình ở khu to không thấp hơn sân cũ quá 10% trên cùng máy. Ghi số đo.
- [ ] Ảnh chụp 4 khu ở 3 cỡ màn hình, nhìn ra được đâu là thôn, đồng, động, vách.
- [ ] `npm run kiem-tra` và `npm run test:hinh` xanh.

## Lưu ý

- Chưa có nhân vật phụ thì thôn có nhà, không có người. T07 thêm.
- Màn tạo nhân vật: nút "Vào trận" đổi thành "Bước vào thế giới". Vẫn chọn vũ khí như cũ, T15 mới bỏ. **Không đụng phần ngoại hình**: T13 làm sau, cũng sửa màn này và nâng bản lưu lên `version` 3.
- Máy mới: công cụ hình cần Pillow và numpy (`python -m pip install pillow numpy`). Playwright chưa tải trình duyệt riêng thì chạy `test:hinh` kèm `CHROMIUM_PATH` trỏ tới Chrome có sẵn.
- Bản một file chỉ gộp bốn khu Băng Thiên. Ba đại lục kia vẫn vào bằng sân cũ cho tới T16.
- Hình nhà lấy từ `jade-pass/town` qua `dong-goi-atlas.py`, thêm dòng vào [06](06-nguon-va-giay-phep.md).
- Ngoài phạm vi: nhiệm vụ, người, tu vi, tìm đường cho quái. Quái đi thẳng, bị chắn thì trượt theo mép như hiện nay.
