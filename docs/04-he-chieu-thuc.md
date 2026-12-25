# Hệ chiêu thức

Hai ý gốc, thêm gì cũng phải theo:

1. **Vũ khí quyết định HÌNH, linh căn quyết định ĐỘNG TỪ.** Đổi linh căn là đổi việc đòn đánh làm ra, không chỉ đổi màu.
2. **Mọi chiêu của một vũ khí xoay quanh khí ấn của vũ khí đó.** Có chiêu tạo ấn, có chiêu dùng ấn, có chiêu nổ hết ấn.

## Vũ khí

| Mã | Khí ấn | Chuỗi đòn | Hình của đòn kết |
| --- | --- | --- | --- |
| `kiem` | Phi kiếm bay quanh thân, tự đâm quái gần | 4 nhịp | cung tròn quanh thân |
| `dao` | Vết nứt nằm lại trên đất, làm chậm | 3 nhịp nặng | quạt |
| `thuong` | Thương cắm trên sân làm mốc | 4 nhịp, đầu mũi mạnh hơn 25% | đường thẳng |
| `quyen` | Quyền cương trên người, +3% sát thương mỗi tầng | 5 nhịp, trúng liên tục đánh nhanh dần | điểm |
| `cung` | Tinh ấn trên người quái, +6% sát thương nhận vào, mỗi dấu chồng thêm +1% | 3 nhịp | điểm |
| `truong` | Trận nhãn trên đất, làm chậm | 3 nhịp | vòng |

Số liệu từng nhịp ở `data/combos.ts`, động tác ở `combat/combos.ts`.

## Động từ của linh căn

| Linh căn | Đòn làm gì | Dính sẵn khi trúng |
| --- | --- | --- |
| Kim | Tách mảnh, xuyên | Xuyên thêm 12% thủ |
| Mộc | Mọc gai, trói | Hồi 1,2 sinh lực |
| Thủy | Sóng đẩy hoặc xoáy hút | Hồi 1 linh lực |
| Hỏa | Để lại vệt cháy, nổ | Đốt 2 giây |
| Thổ | Dựng đá, choáng, tạo khiên | Thêm 1,2 khiên |
| Băng | Gai băng, đóng băng | Chậm 1,8 giây |
| Phong | Lốc cuốn, đi xa | Đẩy lùi |
| Lôi | Nảy sang quái khác | Thêm 8% chí mạng |

`elementVerb(linh căn, hình)` trong `combat/element-verbs.ts` nhận một trong năm hình: `line`, `fan`, `arc`, `ring`, `pt`.

Đủ 48 cặp vũ khí và linh căn, mỗi cặp một câu mô tả riêng trong `FINISHER_TEXT` ✔.

## Linh căn đi vào đâu

| Linh căn chọn thứ | Vào |
| --- | --- |
| 1 | Chuỗi đòn, đòn kết, chiêu khởi, chiêu hợp |
| 2 | Trọng kích, chiêu nối thứ nhất |
| 3 | Đòn sau lướt, chiêu nối thứ hai |

Thiếu linh căn thứ 2 hoặc 3 thì dùng cái đã có (`skillElement` và `rootAt` trong `core/rules.ts`). Chiêu hợp nổ đủ mọi linh căn. Ấn thuộc tính nằm trên quái 4 giây; đánh bằng linh căn khác thì kích phản ứng trong bảng `REACTIONS`.

## Khí ấn

- Mỗi vũ khí tối đa 6 ấn, sống 15 giây. Thêm một ấn thì cả bộ được tính lại 15 giây.
- Nguồn: đòn kết, chiêu khởi, chiêu xuất thân.
- Chiêu nối gọi `ensureSeals` để luôn có tối thiểu vài ấn mà chạy.
- Chiêu hợp cần từ 3 ấn, gọi `spendSeals` lấy hết. Càng nhiều ấn càng mạnh.
- Đổi vũ khí: ấn cũ bắn ra, một nửa chuyển sang món mới (`swapBurst`).

## Vòng chiêu

| Ô | Mã | Việc | Hồi chiêu ✔ | Linh lực ✔ |
| --- | --- | --- | --- | --- |
| Khởi | `<vũ khí>_k` | Tạo 3 ấn | 4–7 giây | tới 50 |
| Nối, mỗi đại đạo một chiêu | `_linh`, `_the`, `_hon` | Dùng ấn đang có, không mất hoặc mất một phần | 5–10 giây | tới 50 |
| Hợp | `_h` | Tiêu hết ấn | 12–20 giây | tới 50 |
| Xuất thân | `tien`, `ma`, `yeu` | Nuôi ấn | tự do | tự do |

- Linh Tu: nổ diện rộng. Thể Tu: lao vào ấn, khoác khiên. Hồn Tu: trói, kéo, hút sinh lực.
- Nối hai chiêu khác nhau trong 4 giây: +10% sát thương chiêu, cộng dồn tối đa 3 lần.
- Chỉ tu một đại đạo: chiêu hợp mạnh thêm 30%.

## Công thức

```
xuyên    = tối đa 0,85 ; xuyên của người + 0,5 nếu quái bị phá giáp + 0,12 nếu hệ Kim
sát thương = Công × hệ số × Công / (Công + Thủ × (1 − xuyên))
chí mạng × 1,5
là chiêu × thưởng số linh căn (1 ; 1,06 ; 1,12) × (1 + 0,1 × liên hoàn)
```

## Đặt tên chiêu

- ✔ Ba đến năm chữ Hán Việt, viết hoa từng chữ, không trùng.
- Tên phải tả đúng hình ảnh chiêu làm ra. Tên có số thì trên màn hình phải đếm được đúng số đó.
- ✔ Không dùng tên chiêu, tên vũ khí của game khác. Trước khi chốt, tìm cả cụm trên mạng.

## Thêm một chiêu

1. Tên, hồi chiêu, linh lực, mô tả vào `data/skills.ts`; biểu tượng vào `data/icons.ts`.
2. Hành động vào `skills/<vũ khí>.ts`, dùng lại mảnh ghép trong `skills/shared.ts` và mẫu hiệu ứng trong `combat/fx.ts`.
3. Chiêu phải chạm vào khí ấn. Không thì xem lại ý số 2 ở đầu trang.
4. `npm run kiem-tra`, `npm run can-bang`, rồi xem tận mắt trong sân luyện công với ít nhất Hỏa, Băng, Lôi.

## Thêm một công pháp hay vũ kỹ sách

Vận vào, lắp vào là phải thấy hình và thấy tác dụng (thầy dặn 24/12/2026). Chi tiết và luật ở [39](39-viec-T33-than-thong.md).

1. Vũ kỹ sách: làm như thêm một chiêu, thêm trường `g` (phẩm) ở `data/skills.ts`, hàm chiêu ở `skills/sach-can.ts` hoặc `skills/sach-xa.ts`. Không cần ấn vẫn dùng được, có ấn thì mạnh hơn.
2. Công pháp: chỉ số ở `data/cong-phap.ts`, thần thông ở `data/than-thong.ts`, hình và tác dụng ở `skills/than-thong-hinh.ts`.
3. ✔ `luat/than-thong.test.ts` chặn quyển nào không vẽ hình hoặc không có tác dụng.
4. Đừng để lóa: đèn `gfx.light` của thứ lặp nhiều lần giữ dưới 0,6, hình người và thú vẽ bằng `t` (nhuộm màu), không dùng `fill` cùng `add`.
