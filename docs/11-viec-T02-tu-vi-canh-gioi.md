# T02: tu vi, linh khí, ngồi thiền, ba mạch

Cần T22 xong trước (bảng nhân vật đã chừa chỗ). Đọc [23](23-the-gioi.md) và [31](31-viec-T22-bang-nhan-vat.md).

**Viết lại ngày 23/12/2026 theo quyết định của thầy Bằng:**

- Tu vi có được bằng cách đánh quái. Quái cảnh giới cao hơn mình cho nhiều tu vi hơn, thấp hơn thì ít đi hoặc không còn.
- Quái chết để lại linh khí. Ngồi thiền để hấp thu linh khí thành tu vi.
- **Bỏ điểm đạo.** Ba mạch lớn bằng ba thứ rơi từ yêu thú: Yêu đan nuôi mạch Linh, Tinh huyết nuôi mạch Thể, Yêu hồn nuôi mạch Hồn. Luyện hóa khi ngồi thiền.
- Ngồi thiền bằng phím V; điện thoại có nút Thiền hiện ra khi ngồi được.

Tu vi tính trên máy người chơi, ghi vào bản lưu. Người chơi tự sửa được, chấp nhận trong lúc thử kín; từ O08 máy chủ tính lại bằng đúng `src/core/progress.ts`.

## Vòng chơi

Đánh quái → tu vi vào ngay một phần, phần lớn thành linh khí tích trong đan điền, thỉnh thoảng rơi Yêu đan, Tinh huyết, Yêu hồn → đan điền đầy thì tìm chỗ vắng ngồi thiền 20 tới 30 giây: linh khí thành tu vi, đồ rơi luyện hóa vào mạch → đủ tu vi thì lên kỳ, chỉ số tăng → đi bãi khó hơn.

## Kết quả nộp

| Kết quả | Đặt ở | Quy cách |
| --- | --- | --- |
| Bảng số | `src/data/realms.ts` (đã có tên), `src/data/tu-vi.ts` | Chỉ dữ liệu |
| Công thức | `src/core/progress.ts` | `kyIndex`, `realmFactor`, `expToNext`, `killReward`, `diffMult`, `gainExp`, `meditateStep`, `refineStep`, `machCap` |
| Rơi đồ | `src/core/drops.ts` | Tỉ lệ, đảm bảo rơi, chia theo mạch đã chọn |
| Chỉ số theo cảnh giới và mạch | `src/core/rules.ts` (`heroStats`), `src/core/foes.ts` | |
| Ngồi thiền | `src/core/thien.ts`, `src/render/thien.ts` | |
| Thanh tu vi, đan điền, nút Thiền | `src/ui/hud.ts`, `src/ui/nhan-vat.ts` | |
| Bản lưu `version` 4 | `src/save/schema.ts` | Kèm hàm nâng từ 3 |
| Bài kiểm | `cong-cu/test/luat/tu-vi.test.ts`, `cong-cu/test/hinh/tu-vi.spec.ts` | |

## 1. Cảnh giới và chỉ số

8 đại cảnh giới, mỗi cảnh 4 kỳ. Đánh số kỳ liền từ 0 (Luyện Khí Sơ kỳ) tới 31 (Độ Kiếp Viên mãn): `kyIndex = (bậc − 1) × 4 + (kỳ − 1)`.

Hệ số chỉ số: `2,6^(bậc − 1) × (1 + 0,25 × (kỳ − 1))`, nhân vào sinh lực, công, thủ của cả người và quái (T55 nâng từ 2,2 và 0,18, xem [62](62-viec-T55-canh-gioi.md)). Chỉ số hiện tại trong game đúng bằng Luyện Khí Sơ kỳ.

Lên kỳ trong cùng cảnh giới thì tự động. Đầy Viên mãn thì tu vi đứng yên, thanh ghi "Chờ đột phá" (đột phá làm ở T03).

| Bậc | Cảnh giới | Tu vi cần: Sơ | Trung | Hậu | Viên mãn | Tu vi gốc mỗi quái thường |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Luyện Khí | 600 | 810 | 1.020 | 1.230 | 10 |
| 2 | Trúc Cơ | 1.440 | 1.940 | 2.450 | 2.950 | 18 |
| 3 | Kim Đan | 3.460 | 4.670 | 5.880 | 7.080 | 34 |
| 4 | Nguyên Anh | 8.290 | 11.200 | 14.100 | 17.000 | 63 |
| 5 | Hóa Thần | 19.910 | 26.870 | 33.840 | 40.810 | 116 |
| 6 | Luyện Hư | 47.780 | 64.500 | 81.220 | 97.940 | 214 |
| 7 | Hợp Thể | 114.660 | 154.790 | 194.930 | 235.060 | 396 |
| 8 | Độ Kiếp | 275.190 | 371.500 | 467.820 | 564.140 | 731 |

Lên kỳ: hồi đầy sinh lực, vòng sáng màu linh căn thứ nhất, chữ "Luyện Khí Trung kỳ", tiếng `level_up`. Không dừng game.

## 2. Tu vi từ quái, theo chênh lệch

Tu vi một con: `gốc(bậc của quái) × (1 + 0,12 × (kỳ của quái − 1)) × loại × chênh lệch × linh căn × xuất thân × nhịp`.

- **Nhịp** = 1/3 (`KILL_PACE`). Bot đo ngày 23/12 dọn bầy bằng chiêu đánh lan, hạ khoảng 27 con mỗi phút; với gốc nguyên bản thì Luyện Khí Sơ kỳ tới Viên mãn chỉ mất 9 tới 17 phút. Hạ còn 1/3 để về khoảng 35 tới 50 phút. Cột gốc trong bảng trên giữ nguyên để dễ đối chiếu.

- **Loại:** quái thường 1, tinh anh 3, trùm 10.
- **Linh căn:** 1 linh căn 100%, 2 là 85%, 3 là 72%.
- **Chênh lệch**, `d = kyIndex(quái) − kyIndex(người)`:

| d | Màu tên quái | Nhân tu vi | Nhân tỉ lệ rơi |
| --- | --- | --- | --- |
| từ +4 | Đỏ | 1,5 | 1,5 |
| +3 | Cam | 1,3 | 1,3 |
| +2 | Cam | 1,2 | 1,2 |
| +1 | Vàng | 1,1 | 1,1 |
| 0 | Trắng | 1 | 1 |
| −1 | Xanh lá | 0,8 | 0,8 |
| −2 | Xanh lá | 0,5 | 0,5 |
| −3 | Xám | 0,2 | 0,2 |
| từ −4 | Xám | 0 | 0 |

- Áp chế giữ như cũ: đánh kẻ cao hơn n đại cảnh thì gây ra × `max(0,2 ; 1 − 0,35n)`, nhận vào × `(1 + 0,35n)`. Quái đỏ cho nhiều nhưng rất đau.
- Tên và cảnh giới của quái hiện trên đầu khi quái để ý mình hoặc mình đánh trúng nó, tô màu theo bảng. Tinh anh và trùm luôn hiện.
- **Chia phần:** 40% thành tu vi ngay, 60% thành linh khí vào đan điền.
- Ma tu được thêm 15% từ quái. Nhiệm vụ cho tu vi thẳng, không qua đan điền.

## 3. Đan điền và ngồi thiền

- Đan điền chứa tối đa linh khí bằng **25% tu vi cần của kỳ hiện tại** (Luyện Khí Sơ kỳ: 150). Đầy thì linh khí mới bay mất, hiện chữ "Đan điền đầy, nên ngồi thiền" một lần.
- **Bắt đầu thiền:** phím V, hoặc nút Thiền trên điện thoại. Nút chỉ hiện khi ngồi được. Từ T32 là ô hoa sen nhỏ cuối thanh tu vi, góc trái trên.
- **Ngồi được khi:** không có quái đang để ý mình trong 160 đơn vị, 3 giây vừa rồi không bị đánh, không đang qua cổng.
- **Đang thiền:** đứng yên, linh khí xoáy quanh người, mỗi giây luyện hóa 1/40 sức chứa đan điền thành tu vi (đầy đan điền mất 40 giây; trước T55 là 20). Sinh lực và linh lực hồi như trong vùng an toàn.
- **Đứt khi:** di chuyển, ra chiêu, bị đánh, bấm V lần nữa. Phần đã luyện hóa giữ nguyên.
- **Linh tuyền:** chỗ có linh khí đậm (giếng Tuyết Khê Thôn là chỗ đầu tiên, khai trong `spots` của khu với mã `linh_tuyen`). Ngồi trong vòng linh tuyền thì nhanh gấp đôi.
- Ma tu thiền chậm hơn 30%. Tiên tu và Yêu tu như thường.
- Dáng ngồi xếp bằng chưa có hình. Bản đầu nhân vật đứng yên, mắt nhắm không cần vẽ, linh khí xoáy và vòng sáng dưới chân thay thế. Dáng ngồi làm cùng T13.

## 4. Ba thứ rơi và ba mạch

| Mạch | Thứ rơi | Nâng mỗi tầng |
| --- | --- | --- |
| Linh | Yêu đan | Công +2,5% |
| Thể | Tinh huyết | Sinh lực +3%, Thủ +3% |
| Hồn | Yêu hồn, mang hệ của quái | Bạo kích +1 điểm %, Xuyên giáp +2%, Giảm hồi chiêu +1% (tối đa 40% cả thảy) |

- Phần nâng theo tầng cộng **thêm** vào phần mạch có sẵn khi chọn đại đạo (`PATH_SHARE` giữ nguyên).
- **Tỉ lệ rơi một món:** quái thường 2,5%, tinh anh 12%, trùm chắc chắn 2 món (hạ từ 8% và 35% cùng lúc với nhịp tu vi, xem kiểm số). Nhân thêm cột tỉ lệ rơi ở bảng chênh lệch. Quái xám từ −4 không rơi.
- **Đảm bảo rơi:** 50 con liền không rơi thì con thứ 51 chắc chắn rơi (chỉ tính quái chưa xám).
- **Rơi món gì:** chọn ngẫu nhiên đều trong các mạch nhân vật đã chọn. Người tu một mạch nhận toàn món của mạch đó, người tu ba mạch nhận chia ba. Nhờ vậy tổng số tầng như nhau dù tu mấy mạch.
- Món rơi là một viên sáng trên đất, tự hút vào người khi đi gần 60 đơn vị, hiện chữ "+1 Yêu hồn (Băng)".
- **Luyện hóa:** chỉ khi đang thiền. Ở bảng nhân vật, nút "+" của mạch sáng lên khi có món và chưa chạm trần; bấm thì luyện 1 tầng mất 3 giây. Bật "Tự luyện hóa" trong Cài đặt thì đang thiền tự luyện lần lượt.
- **Tầng cần:** mỗi tầng tốn 3 món nhân bậc cảnh giới (Luyện Khí 3 món, Trúc Cơ 6, ...).
- **Tự luyện hóa** chọn mạch đang ít tầng nhất trong số mạch luyện được, để người tu nhiều mạch lên đều.
- **Trần tầng:** tổng tầng của cả ba mạch không quá `3 × (kyIndex + 1) + 5 × (bậc − 1)`. Luyện Khí Sơ kỳ được 3 tầng, Trung kỳ 6, Viên mãn 12, Trúc Cơ Sơ kỳ 20. Món thừa giữ lại chờ lên kỳ.
- **Thiên phú:** mỗi 10 tầng trong một mạch mở một thiên phú của mạch đó. Thiết kế thiên phú làm ở việc riêng sau T02; T02 chỉ hiện "Thiên phú: sắp có" khi chạm mốc. Đã làm ở T81, xem [89](89-viec-T81-kinh-mach-do.md): tầng thứ mười là đại huyệt phải xung theo tỉ lệ.
- Yêu hồn có hệ ngũ hành. T02 chỉ đếm tổng; hệ dùng cho khảm hồn vào vũ khí (T10).

Kiểm số (sửa sau khi đo bằng bot 23/12): Luyện Khí Sơ kỳ cần 600 tu vi, một con cùng kỳ cho 10/3 nên cần khoảng 180 con nếu chỉ đánh quái. Tỉ lệ 2,5% cộng đảm bảo rơi thành thực tế khoảng 3,5% mỗi con, ra khoảng 6 món mỗi kỳ, tức 2 tầng. Tinh anh và trùm bù phần còn lại cho đủ trần 3 tầng mỗi kỳ. Khi có nhiệm vụ (T08) thì cần ít con hơn, món dư giữ lại cho lúc lên kỳ.

## 5. Bảng nhân vật và màn chơi

- Thanh tu vi trên bảng nhân vật chạy thật: "Tu vi 287 / 600", dưới ghi "Còn 313 tu vi để lên Luyện Khí Trung kỳ".
- Thêm dòng "Linh khí trong đan điền 90 / 150" có thanh màu lam.
- Ba ô mạch hiện số tầng ("Tầng 2") thay cho phần trăm, nút "+" chạy thật như mục 4. Dưới là số món đang có của từng loại.
- Thanh máu góc trái thêm một thanh tu vi mảnh màu vàng dưới thanh linh lực, và chấm sáng nhỏ khi đan điền đầy.
- Bảng nhân vật đang mở thì vẫn thiền được; nút "+" là cách luyện hóa chính.

## 6. Quái và bãi

- Cảnh giới quái lấy từ `Pack.realm`, `Pack.stage` như hiện có, không chạy theo người chơi. Chế độ `fight` cũ theo người chơi lúc vào trận.
- **Sói bìa thôn quá yếu:** `scale` cũ 0,5 làm tay không hạ 3 con chỉ mất 9 tới 16 giây. Đổi thành 1,3: bot tay không, không né hạ 3 con trong 20,7 tới 35,7 giây, mất tối đa 56% sinh lực, khớp docs/27 (20 tới 45 giây, dưới 60%). Bài đo `cong-cu/test/can-bang/soi-thon.test.ts`. T35 đo lại nhiều lượt cho cả bốn đại lục thấy 1,3 làm mất 60 tới 80% sinh lực, hạ còn 1,15 ở Băng Thiên và U Nguyên, 1,1 ở Hoàng Sa, 1,2 ở Hải Châu.
- Bãi có `scale` thì nhân thêm vào sinh lực, công và tu vi nhận được.
- Chữ nổi sát thương ở cảnh giới cao tới hàng nghìn: viết gọn `12,4k`.

## 7. Bản lưu version 4

Thêm vào `progress` (đã có `realm`, `stage`, `exp`, `failStreak`):

```ts
linhKhi: number;                                   // linh khí trong đan điền
items: { yeuDan: number; tinhHuyet: number; yeuHon: Partial<Record<ElementId, number>> };
mach: { linh: number; the: number; hon: number };  // số tầng
dropPity: number;                                  // số con liền chưa rơi
```

Hàm nâng từ 3: giữ nguyên cảnh giới và tu vi, mọi số mới bằng 0.

## Nghiệm thu

- [ ] Bài kiểm so đủ 32 mốc chỉ số với bảng hệ số, sai số dưới 1.
- [ ] Tu vi một con đúng theo bảng chênh lệch ở 9 mức d, cả 3 loại quái, cả 3 số linh căn, Ma tu.
- [ ] Quái thấp hơn 4 kỳ trở lên cho 0 tu vi và không rơi gì.
- [ ] 40% vào thẳng, 60% vào đan điền; đan điền đầy thì phần thừa mất, chữ báo hiện đúng một lần.
- [ ] Thiền: không ngồi được khi có quái để ý trong 160 đơn vị hoặc vừa bị đánh; đứt khi đi, ra chiêu, bị đánh; linh tuyền nhanh gấp đôi; Ma tu chậm 30%.
- [ ] Rơi đồ: 10.000 con giả lập cho tỉ lệ trong khoảng 3,2% tới 3,8% (2,5% gốc cộng đảm bảo rơi, kỳ vọng 3,48%); không bao giờ quá 50 con liền không rơi; người tu ba mạch nhận mỗi loại khoảng một phần ba.
- [ ] Luyện hóa chỉ khi đang thiền, đúng giá món theo bậc, không vượt trần tầng.
- [ ] Lên kỳ đúng lúc, phần dư chuyển sang kỳ sau, một lần nhận nhiều vẫn lên được nhiều kỳ; Viên mãn đầy thì đứng yên.
- [ ] Tải lại trang còn nguyên tu vi, linh khí, món, tầng. Bản lưu version 3 mở được.
- [ ] `npm run can-bang`: người tu 1, 2, 3 mạch cùng số tầng ở Luyện Khí Viên mãn có tỉ lệ thắng lệch nhau không quá 10 điểm.
- [ ] Đi một vòng Băng Thiên từ Luyện Khí Sơ kỳ tới Viên mãn bằng bot giả lập: mất khoảng 35 tới 50 phút chơi (chưa tính nhiệm vụ), ghi số vào HANDOFF-LOG.
- [ ] Nút Thiền trên điện thoại ngang không đè nút khác, rộng ít nhất 44 điểm ảnh.

## Ngoài phạm vi

Đột phá và Thiên Kiếp (T03), thiên phú, khảm hồn (T10), túi đồ (T09), đan dược, bế quan khi thoát game, chia lại tu vi giữa các mạch.
