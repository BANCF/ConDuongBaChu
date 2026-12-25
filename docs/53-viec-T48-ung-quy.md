# T48: Mở Ưng tộc và Quy tộc

Trạng thái: chờ duyệt (25/12/2026). Claude tự đề ra, nối tiếp T19 ([44](44-viec-T19-yeu-than.md)): năm bản thể của Yêu tu thì hai cái còn ghi "Sắp có".

> T51 ([57](57-viec-T51-yeu-hinh.md)) đã làm lại hình: Ưng tộc hóa Đại bằng, Quy tộc hóa Huyền Quy. `ve_ung.py`, `ve_quy.py`, `ve_dai_yeu.py` không còn trong kho. Luật chơi và số không đổi.

## Có gì mới

| | Ưng tộc | Quy tộc |
| --- | --- | --- |
| Yêu hình | Ưng nhân: đầu ưng, cánh lông vũ, vuốt vàng | Quy nhân: lão quy râu trắng, mai lục giác viền vàng |
| Lối đánh | Nhanh nhất, bổ xuống từ trên cao | Chậm mà lì, đứng giữa bầy cho quái tự đau |
| Nét riêng | Thêm 15% bạo kích | Bị đánh thì dội lại quanh mình, cách nhau ít nhất nửa giây |
| Đòn thường | Ưng trảo: vuốt hẹp mà gắt, lông vũ văng theo | Giáp quyền: tấm giáp đập tới, sóng dội hai bên |

| Ô | Ưng tộc | Trông ra sao |
| --- | --- | --- |
| 1 | Ưng Kích Trường Không | Vút lên cao, đôi cánh linh khí mở ra, bổ xuống hai vuốt bắt chéo |
| 2 | Song Dực Cuồng Phong | Hai cột lốc cuốn từ hai bên, nhập làm một rồi hút quái vào giữa |
| 3 | Phi Vũ Hồi Phong | Chín lông vũ bắn hình quạt, treo một nhịp rồi quay mũi bay về |
| 4 | Cự Bằng Già Thiên | Đại bằng dang cánh che trời, mưa lông vũ, rồi bổ thẳng xuống |

| Ô | Quy tộc | Trông ra sao |
| --- | --- | --- |
| 1 | Toàn Giáp Phá Trận | Thu mình vào mai xoay tít lao xuyên bầy, hết đà thì đập xuống |
| 2 | Trấn Hải Thủy Vực | Mặt nước mở quanh chân bốn giây, vân mai nổi lên, đi đâu theo đó |
| 3 | Huyền Giáp Phản Chấn | Sáu phiến giáp xoay quanh người, bị đánh thì dội lại, hết giờ thì bung |
| 4 | Bối Sơn Trấn Hải | Cự quy đội ba ngọn núi trồi lên, giậm hai lần rung cả vùng |

Mốc mở bốn ô giống ba bản thể cũ. Hình hiệu ứng tô xám rồi nhuộm theo linh căn của ô chiêu.

## Luật

- Bạo kích của Ưng tộc cộng thẳng vào tỉ lệ bạo kích, chỉ khi đang ở yêu hình.
- Đòn dội của Quy tộc tính cả khi khiên đỡ hộ. Đang bật Huyền Giáp Phản Chấn thì đòn dội mạnh hơn, rộng hơn; mỗi lần đỡ làm lúc bung ra mạnh thêm, tối đa bốn lần.
- Đang cuộn trong mai thì không trúng đòn.
- Hổ tộc trước đây ghi "đỡ đòn tốt nhất", nay là Quy tộc; số của Hổ tộc giữ nguyên.

## Số đo

Đo 25/12/2026 bằng `can-bang/yeu-than`, sát thương mỗi giây, trung bình ba bộ linh căn:

| Bản thể, lúc đang hóa hình | 1 con | 4 con cụm | 6 con tản |
| --- | --- | --- | --- |
| Hồ tộc | 140 | 306 | 199 |
| Hổ tộc | 132 | 349 | 300 |
| Xà tộc | 125 | 326 | 236 |
| Ưng tộc | 126 | 294 | 255 |
| Quy tộc | 110 | 257 | 284 |

| Cả vòng 60 giây (hóa hình rồi chờ) | Mỗi giây | So với không hóa hình |
| --- | --- | --- |
| Hồ tộc | 167 | 1,32 |
| Hổ tộc | 161 | 1,26 |
| Xà tộc | 175 | 1,38 |
| Ưng tộc | 149 | 1,17 |
| Quy tộc | 159 | 1,25 |
| Tiên tu, Ma tu | 141, 168 | |

Lệch không quá 20% so với trung bình năm bản thể nên giữ nguyên số. Quy tộc đánh lẻ yếu nhất vì đổi lấy thủ gấp đôi; Ưng tộc bù bằng tốc chạy 1,45.

## Phần mã

| Phần | Ở đâu |
| --- | --- |
| Số liệu | `src/data/yeu-than.ts` (`bao`, `phan`, `YEU_PHAN`), `src/data/skills.ts`, `src/data/icons.ts` |
| Luật | `beastCrit`, `phanDon` ở `src/core/yeu-than.ts`, gọi từ `src/core/damage.ts` |
| Đòn thường, đòn dội | `src/combat/yeu-hinh.ts` |
| Chiêu | `src/skills/yeu-ung.ts`, `src/skills/yeu-quy.ts` |
| Hình | `cong-cu/hinh/ve_ung.py`, `ve_quy.py` (hai thân, đổi từ dáng Jade Pass), `ve_dai_yeu.py` (đại bằng, lông vũ, mai, cự quy; tự vẽ) |

Bài kiểm: `luat/yeu-than`, `can-bang/yeu-than`, `hinh/yeu-than`, `hinh/ngoai-hinh`. Bản lưu không đổi số.

## Để dành

- Ngưng Kim Đan thì yêu hình lớn thêm một bậc như linh hồ mọc sáu đuôi ở Trúc Cơ: Hổ nhân, Xà nhân, Ưng nhân, Quy nhân đều chưa có.
