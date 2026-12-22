# T02: tu vi và cảnh giới

Cần O08 xong trước.

**Đổi ngày 22/12/2026 vì làm online trước:** người đã đăng nhập thì tu vi do máy chủ trận tính và ghi vào `character_progress`, người chơi thử thì ghi vào bản lưu trên máy. Cùng một công thức trong `src/core/progress.ts`. Trận chung: mỗi người nhận tu vi theo cảnh giới của mình, quái theo người cao nhất trong phòng (đề xuất, chờ thầy chốt khi tới lượt).

## Việc cần làm

Đánh quái được tu vi, đủ thì lên kỳ, chỉ số tăng theo. Người chơi thấy mình mạnh lên sau mỗi trận.

| Kết quả nộp | Đặt ở | Quy cách |
| --- | --- | --- |
| Bảng cảnh giới | `src/data/realms.ts` | 8 cảnh giới, chỉ dữ liệu |
| Công thức | `src/core/progress.ts` | `realmFactor`, `expToNext`, `gainExp`, `suppression` |
| Chỉ số người và quái theo cảnh giới | `src/core/rules.ts`, `src/core/foes.ts` | |
| Thanh tu vi, bảng lên kỳ | `src/ui/hud.ts`, `src/ui/screens.ts` | |
| Bài kiểm | `cong-cu/test/luat/canh-gioi.test.ts` | |

## Bối cảnh

Mỗi cảnh giới có 4 kỳ: Sơ kỳ, Trung kỳ, Hậu kỳ, Viên mãn. Lên kỳ thì tự động. Đầy Viên mãn thì dừng lại, chờ đột phá (T03). Chỉ số hiện tại trong game đúng bằng Luyện Khí Sơ kỳ.

## Dữ liệu và số liệu

Hệ số chỉ số: `2,2^(bậc − 1) × (1 + 0,18 × (kỳ − 1))`, nhân vào sinh lực, công, thủ của cả người và quái.

| Bậc | Cảnh giới | Tu vi cần: Sơ | Trung | Hậu | Viên mãn | Tu vi mỗi quái thường |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Luyện Khí | 600 | 810 | 1.020 | 1.230 | 10 |
| 2 | Trúc Cơ | 1.440 | 1.940 | 2.450 | 2.950 | 18 |
| 3 | Kim Đan | 3.460 | 4.670 | 5.880 | 7.080 | 34 |
| 4 | Nguyên Anh | 8.290 | 11.200 | 14.100 | 17.000 | 63 |
| 5 | Hóa Thần | 19.910 | 26.870 | 33.840 | 40.810 | 116 |
| 6 | Luyện Hư | 47.780 | 64.500 | 81.220 | 97.940 | 214 |
| 7 | Hợp Thể | 114.660 | 154.790 | 194.930 | 235.060 | 396 |
| 8 | Độ Kiếp | 275.190 | 371.500 | 467.820 | 564.140 | 731 |

- Cột cuối là `10 × (24/13)^(bậc − 1)`, làm tròn.
- Boss cho gấp 10 quái thường. Thắng trận thưởng thêm bằng 5 quái thường. Thua vẫn giữ tu vi đã nhặt.
- Tốc độ nhận theo số linh căn: 1 linh căn 100%, 2 là 85%, 3 là 72%. Làm tròn khi cộng, không làm tròn từng con.
- Áp chế khi đánh kẻ cao hơn n đại cảnh: gây ra × `max(0,2 ; 1 − 0,35n)`, nhận vào × `(1 + 0,35n)`. Thấp hơn thì không đổi.
- Quái trong trận theo đúng cảnh giới và kỳ của người chơi lúc vào trận.
- Lên kỳ giữa trận: hồi đầy sinh lực, vòng sáng màu linh căn thứ nhất, chữ "Luyện Khí Trung kỳ", tiếng `level_up`. Không dừng game.

Kiểm tay: Luyện Khí Viên mãn có 308 sinh lực, 30,8 công (chưa tính đại đạo, xuất thân). Trúc Cơ Sơ kỳ 440 và 44.

## Nghiệm thu

- [ ] Bài kiểm so đủ 32 mốc chỉ số với bảng trong `docs/00-thiet-ke-tong-the.md`, sai số dưới 1.
- [ ] Đánh một trận ở Luyện Khí Sơ kỳ thắng đủ 5 đợt (29 quái, 1 boss) thu đúng 440 tu vi với 1 linh căn, 374 với 2, 317 với 3.
- [ ] Lên kỳ đúng lúc, phần dư chuyển sang kỳ sau, một lần nhận nhiều vẫn lên được nhiều kỳ.
- [ ] Viên mãn đầy thì tu vi đứng yên, thanh ghi "Chờ đột phá".
- [ ] Tải lại trang còn nguyên cảnh giới và tu vi.
- [ ] `npm run can-bang` xanh ở Luyện Khí Sơ kỳ; thêm một lượt đo ở Viên mãn, tỷ lệ thắng lệch không quá 10 điểm.
- [ ] Thanh tu vi đọc được trên điện thoại dọc, không đè thanh máu.

## Lưu ý

- Ngoài phạm vi: chia tu vi cho từng đại đạo, đan dược, nhiệm vụ.
- Chữ nổi sát thương ở cảnh giới cao lên tới hàng nghìn: viết gọn `12,4k`.
- Đổi khuôn bản lưu thì tăng `version` và viết hàm nâng.
