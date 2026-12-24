# Chuẩn mỹ thuật và âm thanh

Mục tiêu: nhìn ảnh chụp bất kỳ chỗ nào của game cũng thấy cùng một bàn tay vẽ. Luật có dấu ✔ được kiểm tự động.

## Hình

| Thứ | Quy cách |
| --- | --- |
| Kiểu | Pixel art nhìn từ trên chếch xuống, viền tối, ánh sáng từ trên bên trái |
| Nhân vật | Khung 104 × 108, chân đặt ở điểm (52, 84). 3 hướng: xuống, ngang, lên; bên trái là lật của bên phải. Từ T13: mỗi dáng một file ở `hinh/than/`, màu tóc, áo, da đổi lúc chạy theo [29](29-viec-T13-ngoai-hinh.md) |
| Quái | Khung 64 × 64 hoặc 48 × 48, 6 khung hình |
| Boss | Khung 112 × 112, 5 khung hình |
| Biểu tượng | 32 × 32 |
| Nền vùng | 1536 × 1248, tối đa 200 màu, sinh bằng `cong-cu/hinh/tao-nen.py` |
| Atlas ✔ | Rộng tối đa 2048, cao tối đa 4096 |
| Tổng tài nguyên ✔ | Tải lúc mở game (`atlas.webp`, `atlas.json`, `am-thanh/`, file nền lớn nhất, file thân lớn nhất) dưới 5 MB; mỗi file `nen/` dưới 1,2 MB; mỗi file `hinh/than/` dưới 400 KB; cả `public/assets/` dưới 35 MB (nới từ 20 MB ngày 24/12/2026: thầy giao thế giới hoành tráng, mỗi đại lục hơn 5 khu; người chơi chỉ tải khu đang đứng và khu kế bên) |

- Chỉ phóng số nguyên lần. Bản lớn cho chiêu hợp phải làm mịn bằng `s2x` trong công cụ đóng gói, không phóng thẳng khung nhỏ.
- Bóng nằm dưới mọi thứ đứng trên đất. Vật xếp lớp theo toạ độ y của chân.
- Không trộn bộ hình khác kiểu vào cùng một màn. Muốn dùng bộ mới thì ghép thử một ảnh cạnh hình đang có và chờ duyệt.
- Ảnh trong `public/assets/hinh/` và `nen/` là WebP **không mất chất lượng**, lưu bằng `luu_webp` trong `cong-cu/hinh/luu_anh.py` (hàm này so lại từng điểm ảnh). Riêng `hinh/than/` là PNG.
- Không sửa `atlas.webp` bằng tay. Sửa nguồn trong `cong-cu/hinh/nguon/` rồi chạy `python3 cong-cu/hinh/dong-goi-atlas.py`, xem lại ảnh kiểm ở `cong-cu/hinh/ra/`.

## Màu tám linh căn

Người chơi nhận ra linh căn bằng màu, nên một màu chỉ mang một nghĩa. Bảng gốc ở `data/elements.ts`.

| Linh căn | Sáng | Tối | Dáng hiệu ứng |
| --- | --- | --- | --- |
| Kim | `#f4d873` | `#a8842c` | mảnh sắc, tia thẳng |
| Mộc | `#7fd36a` | `#3a7a35` | gai, dây leo, lá |
| Thủy | `#58aeea` | `#24619a` | sóng, xoáy tròn |
| Hỏa | `#ff8142` | `#b53a1c` | cột lửa, vệt cháy trên đất |
| Thổ | `#cfa468` | `#7c5a2e` | cọc đá, nứt đất, bụi |
| Băng | `#b2eef6` | `#4d9db2` | gai băng, vòng sương |
| Phong | `#c4f2cc` | `#5aa57c` | vệt cong, lốc |
| Lôi | `#cfa8ff` | `#6b48b4` | tia gãy, chớp trắng |

- **Đỏ trên mặt đất là của quái.** Chỉ vùng sắp bị đánh mới được dùng `#d8301c`, `#ff5a3a`. Chiêu của người chơi không vẽ vùng đỏ đặc dưới đất.
- Vệt đòn của người chơi: lõi trắng, thân màu sáng, rìa màu tối.

## Cảm giác đánh

| Thứ | Trần |
| --- | --- |
| Khựng hình khi trúng ✔ | 0,12 giây; riêng boss chết 0,2 giây |
| Rung màn hình ✔ | 14; đòn thường 0–3, chiêu hợp 8–14 |
| Đèn động | 22 cái cùng lúc |
| Hiệu ứng che nhân vật | không quá 0,3 giây |

- ✔ Máy bật "giảm chuyển động" thì không rung.
- Mỗi đòn trúng có đủ ba tín hiệu: chớp trắng trên quái, tia lửa màu linh căn, tiếng.
- Quái phải báo trước mỗi đòn: áp sát ít nhất 0,45 giây, bắn 0,6 giây, húc 0,8 giây, boss 0,85 giây.
- Phân bậc bằng độ lớn: đòn thường nhỏ, đòn kết vừa, chiêu nối lớn, chiêu hợp chiếm sân. Đòn nhỏ không được loè hơn đòn lớn.

## Âm thanh

- MP3, một kênh, 24.000 Hz, khoảng 40 kbps, cắt sạch khoảng lặng đầu. Hiệu ứng dài tối đa 1,5 giây.
- Âm lượng khi phát từ 0,2 đến 0,7. Cùng một tiếng không lặp lại trong 0,045 giây (`playSound` đã lo).
- Lệnh chuyển: `ffmpeg -i vao.wav -ac 1 -ar 24000 -b:a 40k ra.mp3`.
- Thêm tiếng thì thêm mã vào `SOUND_IDS` trong `src/assets.ts` và một dòng trong [06-nguon-va-giay-phep.md](06-nguon-va-giay-phep.md).
