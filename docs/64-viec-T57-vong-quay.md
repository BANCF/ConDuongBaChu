# 64. Việc T57: Vòng quay cơ duyên

**Trạng thái: đang làm (25/12/2026).** Thầy giao: "Các công pháp - vũ khí - vũ kĩ,... hiếm và mạnh cho vào 1 cái chức năng vòng quay may mắn để gacha. khoảng 2 tuần mở 1 vòng với 1-2 món hiếm như vậy". Trong truyện, Hệ Thống của Lạc Nam cũng mở một vòng quay sáu ô (chương 447): quay trúng ô nào thì ô đó mất, lượt sau giá gấp đôi, có lượt miễn phí để dành. Vòng quay của người chơi theo đúng luật ấy, vì luật này **ai cũng tính được**: quay hết vòng thì chắc chắn có đủ món hiếm.

## 1. Người chơi thấy gì

1. Trang Phúc lợi (phím N) có thêm mục **Vòng quay**, đứng ngay sau Điểm danh. Mục có chấm đỏ khi còn lượt miễn phí của kỳ này.
2. Bên phải là một đĩa tròn sáu ô, kim ở giữa chỉ lên. Mỗi ô có hình món, số lượng, và **tỉ lệ trúng lúc này** (phần trăm, một chữ số lẻ). Hai ô hiếm viền vàng, có quầng sáng thở nhẹ. Ô đã lấy thì tối đi, có dấu ✓, không còn tỉ lệ.
3. Dưới đĩa: nút **Quay** ghi giá của lượt này (Duyên Ngọc), nút **Lượt miễn phí** ghi số lượt đang có, số Duyên Ngọc đang có, dòng "Vòng này còn 9 ngày 4 giờ".
4. Bấm vào một ô thì hiện thẻ mô tả món đó: tên, phẩm cấp, chỉ số, nội tại, đúng như thẻ rê chuột trong Hành trang.
5. Quay: kim quay 2,6 giây rồi dừng đúng ô trúng, có tiếng lạch cạch chậm dần. Bấm lần nữa thì dừng ngay. Máy bật "giảm chuyển động" thì kim nhảy thẳng tới ô. Dừng xong hiện thẻ "Nhận được" ngay trên đĩa.
6. Có dòng **Kỳ sau:** tên hai món hiếm của kỳ tới và ngày mở, để người chơi biết mà để dành.
7. Kỳ mới mở thì bảng tin góc màn báo một lần: tên kỳ và hai món hiếm.
8. Có một dòng luật ngắn, luôn thấy: "Trúng ô nào thì ô đó mất. Quay hết sáu lượt là chắc chắn có đủ sáu món."

## 2. Luật

- **Kỳ:** dài 14 ngày, đổi lúc 0 giờ. Mốc gốc là thứ Hai 21/12/2026. Kỳ thứ k (đếm từ 0) dùng `VQ_KY[k % VQ_KY.length]`. Mọi người cùng một kỳ.
- **Giá sáu lượt:** 10, 20, 40, 80, 160, 320 Duyên Ngọc. Dùng lượt miễn phí thì lượt đó không mất ngọc, nhưng lượt sau vẫn lên giá như thường. Người chơi tự chọn lúc nào dùng.
- **Lượt miễn phí:** mỗi kỳ tặng một lượt khi mở trang lần đầu trong kỳ. Để dành được, tối đa 3 lượt.
- **Tỉ lệ:** trọng số của ô chia cho tổng trọng số các ô **còn lại**. Ô thường 10, ô hiếm 2. Con số hiện trên đĩa phải là chính con số dùng để rút, cùng một hàm.
- **Không gian lận bằng tải lại trang:** kết quả tính từ (hạt của nhân vật, số kỳ, lượt thứ mấy), không dùng `Math.random` lúc bấm. Tải lại rồi bấm lại vẫn ra ô cũ.
- **Hết sáu ô** thì nút Quay tắt, ghi "Đã lấy hết, chờ kỳ sau". Sang kỳ mới thì đủ sáu ô, giá về 10. Lượt miễn phí còn thừa giữ nguyên.
- **Quà ô thường** là gói quà của Phúc lợi (`Qua`), tính theo cảnh giới lúc quay.
- **Món hiếm** là trang bị, công pháp hoặc vũ kỹ. Công pháp, vũ kỹ đã biết rồi thì đổi thành 150 Duyên Ngọc, và nói rõ điều đó trước khi quay (dòng nhỏ dưới tên món). Túi trang bị đầy thì không cho quay, nói lý do.
- Không bán bằng tiền thật. Bản này chỉ dùng Duyên Ngọc kiếm khi chơi.

## 3. Cách làm

| File | Việc |
| --- | --- |
| `src/data/vong-quay.ts` (mới) | Chỉ dữ liệu: số ngày, giá, trọng số, bốn ô thường, danh sách kỳ. Kiểu `VqMon = { loai: 'gear' \| 'art' \| 'skill'; id: string; g?: number }` |
| `src/core/vong-quay.ts` (mới) | Luật, không đụng tới giao diện: `vqKy()` kỳ hiện tại (số kỳ, tên, giờ đóng, sáu ô), `vqTiLe()` tỉ lệ từng ô, `vqGia()`, `vqDeny()` lý do không quay được, `vqQuay(mienPhi)` trả về ô trúng, `vqRut(hat, ky, luot, trongSo)` hàm thuần để kiểm |
| `src/core/so-phuc-loi.ts`, `src/core/progress.ts`, `src/save/schema.ts`, `src/save/migrate.ts` | Thêm `vq: { hat, ky, o, mien, bao }` vào tiến độ: hạt gieo một lần lúc tạo, số kỳ đang ghi, các ô đã trúng, lượt miễn phí, kỳ đã báo tin. **Bản lưu 17**; bản 16 lên 17 thì gieo hạt mới, còn lại trống. Kiểm dữ liệu khi mở như các sổ khác (số nguyên, trong khoảng, ô không trùng) |
| `src/core/phuc-loi.ts` | `PlMuc` thêm `'vq'`, chấm đỏ khi còn lượt miễn phí chưa dùng của kỳ này |
| `src/ui/vong-quay.ts` (mới), `src/ui/trang-phuc-loi.ts`, `src/styles/vong-quay.css` (mới) | Mục trong trang Phúc lợi, đĩa, kim, thẻ món. Đĩa vẽ bằng `canvas` hoặc `conic-gradient`, hình món lấy từ hàm `art()` sẵn có. Không thêm file hình |
| `docs/03`, `docs/47` | Một dòng nói thêm mục Vòng quay |

Trao thưởng dùng hàm sẵn có: `giveQua` (gói quà), `makeGear` và `addGear` (trang bị), `learnArt` (công pháp), cách học vũ kỹ từ sách đang dùng ở `trang-tang-kinh`/`bi-kip`. Tin dùng `pushNews`. Giờ dùng `src/core/gio.ts` (`now`, `dayStart`, `DAY`, `clockText`, `dayText`), không gọi `Date.now()`.

Bốn ô thường: `{ coin: 220 }`, `{ dan: { hoi_xuan: 4, bao_linh: 1 } }`, `{ cot: 14, tinh: 2 }`, `{ ngoc: 30 }`.

> Từ 26/12/2026 danh sách kỳ là sáu đôi kỳ trân ở [85](85-viec-T56-ky-tran.md), thay cho sáu kỳ tạm dưới đây.

Danh sách kỳ: **món hiếm thật do Claude viết ở T56**. Bản này dùng tạm sáu kỳ, mỗi kỳ hai món Huyền cấp Cực phẩm đang có trong `src/data/trang-bi-huyen.ts` (vũ khí và pháp bảo khác nhau), tên kỳ tạm "Kỳ 1" tới "Kỳ 6". Viết sao cho Claude chỉ phải thay dữ liệu trong `src/data/vong-quay.ts`.

Thẻ tên và chữ: tiếng Việt có dấu, không gạch dài, không quá 140 ký tự một câu. Giọng Hệ Thống ngắn, lạnh, gọi "ký chủ". Không dùng chữ "gacha", "cược", "đặt cược".

## 4. Bài kiểm thêm

- `luat/vong-quay.test.ts`: kỳ đổi đúng mốc 14 ngày; giá sáu lượt; trúng thì ô mất, sáu lượt là đủ sáu món với mọi hạt; tỉ lệ cộng lại bằng 1 sau mỗi lượt; tải lại (chép tiến độ rồi quay lại) vẫn ra ô cũ; hai nhân vật khác hạt ra khác nhau; rút 20 000 hạt thì tần suất lượt đầu lệch tỉ lệ ghi trên đĩa dưới 1 điểm phần trăm; lượt miễn phí tặng một lần mỗi kỳ, không quá 3; hết ngọc, túi đầy, hết ô thì không quay được và không mất gì; món đã biết đổi thành ngọc; bản lưu 16 lên 17; dữ liệu hỏng bị từ chối.
- `luat` hoặc `quy-chuan`: mọi món trong `VQ_KY` có thật, không kỳ nào trùng hai món.
- `hinh/vong-quay.spec.ts`: ba cỡ màn (1280 × 800, 844 × 390, 390 × 844): mở trang, đĩa đủ sáu ô, chữ không tràn, nút từ 44 × 44px, chữ từ 13px, quay một lượt miễn phí rồi một lượt mất 20 ngọc, ô trúng tối đi, giá lượt sau đúng, bấm ô thì hiện thẻ món; chế độ giảm chuyển động.

## 5. Nghiệm thu

- [x] Các bài trên xanh, cùng `phuc-loi`, `trai-nghiem`, `hanh-trang`, `it-chu`.
- [x] Đã mở ảnh ra xem ba cỡ màn, trước và sau khi quay.
