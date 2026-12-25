# 60. Việc T53: trả lại khung cho ô chiêu

**Trạng thái: chờ duyệt (25/12/2026). Anti làm, Claude kiểm.** Thầy giao: "khung viền của các kĩ năng k được bỏ - m bỏ hết nhìn xấu". T52 ([59](59-viec-T52-it-chu.md)) bỏ khung ở mọi chỗ, thầy chỉ muốn bỏ ở hàng nút góc trên.

## 1. Người chơi thấy gì

1. Thanh chiêu `#pad` có khung trở lại ở **mọi ô**: đòn thường, chiêu nặng, các ô chiêu, lướt né, đổi vũ khí, bình máu. Cả máy tính, điện thoại ngang, điện thoại dọc. Khung và nền như trước T52: viền đồng, nền tối ngả màu linh căn, do `makeIcon()` vẽ.
2. **Không** đem chữ tên chiêu dưới ô trở lại. Tên và phím vẫn hiện khi rê chuột, điện thoại thì giữ ngón tay, như T52.
3. Phím tắt nằm ở góc trên trái của ô, đọc rõ trên mọi nền. Số bình còn lại và số giây hồi chiêu nằm trong khung.
4. Chiêu đang hồi: bóng tối phủ **lòng ô** (chừa viền khung) rồi rút dần, không cắt theo hình nữa. Vẫn có số giây.
5. Chấm nhịp đòn thường nằm trong khung, sát mép dưới. Chiêu vừa mở thì cả khung sáng viền vàng. Ô chưa dùng được (khóa, thiếu linh lực) vẫn phân biệt được như cũ.
6. Rê chuột vào ô thì khung sáng lên nhẹ.
7. **Giữ nguyên, không đụng**: hàng nút góc trên, nút bản đồ, khí ấn `#ob`, trạng thái, công pháp, kỳ ngộ, nút Nói. Những chỗ đó vẫn chỉ có hình, không khung.

## 2. Cách làm

- `src/ui/hud.ts`, hàm `buildPads`: các ô `#pad` dùng lại `makeIcon()`. `drawHud`: bóng hồi chiêu.
- `src/ui/icons.ts`: `skillIcon()` trả hình có khung. Dò hết chỗ gọi `skillIcon`, `bareIcon`, `O_CHIEU` trước khi đổi; chỗ nào ngoài `#pad` đang cần hình trơn thì giữ hình trơn.
- `src/styles/main.css`: các quy tắc `.sk`, `.ic`, `.sk.new`, `.dem`, `kbd`. Thanh chiêu không cao hơn T52 quá 6 điểm, để các khối neo phía trên không phải dời.
- File `src` dưới 750 dòng. Cỡ chữ từ 13px. Nút chạm từ 44 × 44px. Khung hình phải nét ở máy màn dày điểm ảnh.
- Mã thừa sau khi đổi thì xóa.

## 3. Luật đổi theo lời thầy, nên bài kiểm đổi theo

- `cong-cu/test/hinh/it-chu.spec.ts`, ca "hình đứng một mình": tách làm hai. Hàng nút góc trên, trạng thái: vẫn không viền, không nền, bốn góc trong suốt. Ô chiêu: **phải** có khung (điểm ảnh bốn góc đục, có viền đồng), đủ bốn cỡ màn. Không nới số đo nào khác.
- `docs/03-chuan-giao-dien.md`, dòng "Màn chơi ít chữ": ghi rõ ô chiêu có khung, hàng nút thì không.
- `docs/59-viec-T52-it-chu.md`: sửa các dòng về khung ô chiêu và bóng hồi chiêu, ghi "đổi ở T53".

## 4. Nghiệm thu

- [x] Bốn cỡ màn trong `it-chu` đều xanh, có ca kiểm khung ô chiêu.
- [x] `man-hinh`, `trai-nghiem`, `than-thong`, `tu-luyen` xanh, không sửa số đo.
- [x] Đã mở ảnh chụp ra xem: máy tính, điện thoại ngang, điện thoại dọc; có một chiêu đang hồi, một ô khóa, ô bình máu.
