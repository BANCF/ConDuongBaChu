# T15: khởi đầu trắng tay

Cần T08 xong trước. Đọc [23](23-the-gioi.md).

## Việc cần làm

Nhân vật mới chỉ có đại lục, xuất thân, đại đạo, linh căn. Không vũ khí, không chiêu, không bình. Mọi thứ mở dần bằng nhiệm vụ và tu vi.

**Từ 24/12/2026:** chiêu mở bằng thuần thục vũ khí theo T29 ([35](35-viec-T29-vu-ky-cong-phap.md)), không theo bảng nhiệm vụ dưới. Ô chiêu chưa mở vẫn hiện, có khóa. Ô vũ khí thứ hai mở ở Luyện Khí Hậu kỳ, món lắp vào mua ở Đa Bảo Các, nhặt hoặc rèn (T34, [38](38-viec-T32-kinh-te.md) mục 10).

| Kết quả nộp | Đặt ở | Quy cách |
| --- | --- | --- |
| Màn tạo nhân vật | `src/ui/menu.ts`, `index.html` | Bỏ phần vũ khí và danh sách chiêu |
| Tay không | `src/data/weapons.ts`, `src/combat/combos.ts` | Mã `tay`, không nằm trong danh sách chọn |
| Mở khóa | `src/data/unlocks.ts`, `src/core/unlocks.ts` | |
| Quà tân thủ | `src/ui/gift.ts` | Chọn 1 trong 6 vũ khí, có thử trước |
| Ô chiêu | `src/ui/hud.ts` | Ô chưa mở không hiện |
| Lưu | `src/save/schema.ts`, `migrate.ts` | `build.wp` dài 0 tới 2, `unlocks` |
| Bài kiểm | `cong-cu/test/luat/mo-khoa.test.ts`, `cong-cu/test/hinh/khoi-dau.spec.ts` | |

## Bối cảnh

- Khoảng 30 chỗ đọc `build.wp[...]` và cho là luôn có vũ khí. Thay bằng một hàm `heldWeapon()` trong `core/rules.ts`, trả `tay` khi chưa có.
- `validateBuild` trong `save/schema.ts` đang bắt đúng 2 vũ khí. Đổi thành 0 tới 2, vẫn cấm trùng và mã lạ.
- `skillsOf(w)` trả: Khởi, các chiêu đại đạo, Hợp, xuất thân. Thêm bước lọc theo `unlocks`.
- Hình: dùng dáng Quyền của thân đang chọn (T13), không có quầng sáng vũ khí.

## Dữ liệu và số liệu

**Mở khóa**

| Mã | Mở | Khi nào |
| --- | --- | --- |
| có sẵn | Đánh tay không, lướt né, chạy | Lúc tạo |
| `binh` | Bình hồi sinh lực, đủ số bình theo xuất thân | Xong việc số 1 |
| `vu_khi_1`, `khoi` | Vũ khí thứ nhất và chiêu Khởi (công pháp nhập môn), bảng Hệ Thống | Xong việc số 2, chọn 1 trong 6 |
| `trong_kich`, `xuat_than` | Trọng kích, chiêu xuất thân | Luyện Khí Trung kỳ |
| `dai_dao` | Các chiêu theo đại đạo đã chọn | Luyện Khí Hậu kỳ |
| `vu_khi_2`, `hop` | Vũ khí thứ hai (chọn trong 5 loại còn lại), đổi vũ khí, chiêu Hợp | Luyện Khí Viên mãn |

- Mỗi lần mở: dòng báo ngắn, ô chiêu mới sáng 3 giây, một câu nói phím nào. Không dừng game.
- Mở `trong_kich` trước khi có vũ khí thì chờ tới lúc có mới hiện.

**Tay không** (đề xuất, đo rồi báo thầy chốt)

| Thứ | Giá trị |
| --- | --- |
| Nhịp | 0,34 giây, chuỗi 3 đấm |
| Hệ số | 0,42 / 0,42 / 0,7 |
| Tầm | 26 đơn vị |
| Khí ấn, trọng kích, chiêu | không có |
| Linh căn | đòn thứ ba có tia sáng màu linh căn thứ nhất, không gây phản ứng |
| Đại đạo | đơn hay nhiều đường đều theo đường chọn đầu tiên: Linh Tu đòn ba bay xa thêm 40 đơn vị; Thể Tu đòn ba đẩy lùi và cho khiên bằng 5% sinh lực; Hồn Tu đòn ba làm chậm 1 giây |

Nhờ dòng cuối, ba đại đạo khác nhau ngay từ cú đấm đầu tiên.

**Quà tân thủ:** Hệ Thống đưa ra 6 vũ khí, bấm vào từng loại thì nhân vật múa thử (dùng lại `core/demo.ts`). Hỏi lại một lần trước khi nhận. Đóng bảng mà chưa chọn thì mở lại được từ bảng Hệ Thống, không mất.

## Nghiệm thu

- [ ] Tạo nhân vật mới: 4 lựa chọn căn cơ và phần ngoại hình của T13, không thấy vũ khí. Vào game không có ô chiêu nào ngoài đánh và lướt.
- [ ] Bot tay không hạ 3 con ở bìa thôn trong 20 tới 45 giây, mất dưới 60% sinh lực khi dính một nửa số đòn. Đủ 3 xuất thân × 3 đại đạo.
- [ ] Đi hết bảng mở khóa bằng bài kiểm, đúng thứ tự, tải lại trang ở từng bước.
- [ ] Đủ 6 vũ khí làm quà, không cái nào khiến việc số 3 khó hơn hẳn: thời gian bot lệch không quá 30%.
- [ ] Nhân vật cũ (hai vũ khí) vẫn đủ chiêu như trước.
- [ ] Không còn chỗ nào đọc thẳng `build.wp[...]` ngoài `heldWeapon` và phần lưu. Có bài kiểm quy chuẩn.
- [ ] `npm run can-bang` ra đúng bảng số cũ với nhân vật mở hết.
- [ ] `npm run kiem-tra` và `npm run test:hinh` xanh.

## Lưu ý

- Màn chọn ô lưu và bảng kết quả đang in tên hai vũ khí. Chưa có thì ghi "Tay không".
- Sân luyện công chỉ mở khi đã có vũ khí, dùng đúng những gì đã mở.
- Bài kiểm cũ dựng nhân vật đủ đồ qua `setBuild`, giữ nguyên cách đó.

## Phần nối với nhiệm vụ, làm ngày 24/12/2026

- Xong việc số 1 mới có bình hồi sinh lực. Xong việc số 2 thợ rèn mới đưa vũ khí; nói xong là bảng chọn mở ngay.
- Bãi quái riêng cho việc số 2 ở mỗi đại lục (sói gầy, Đường Lang non, bọ cạp nhỏ, heo con), chỉ có lúc đang làm việc đó. Ở khu 1 phía đông, gần cổng làng.
