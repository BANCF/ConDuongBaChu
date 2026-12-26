# Việc T72: Vẽ lại yêu thú, trùm, dân làng, cây và đồ vật nét cao

## Vì sao

Hình cũ (Jade Pass, MIT) là hình điểm ảnh nhỏ, phóng lên ba lần thì gồ ghề, đứng cạnh giao diện và chiêu đã vẽ tay trông lệch hẳn. Làm trơn bằng thuật toán (T65, T70) chỉ đỡ răng cưa, không thêm được nét. Thầy muốn hình đẹp ngang Võ Lâm, Bát Hoang Lục.

## Cách làm

1. `cong-cu/hinh/mau_ve.py` xếp các khung cũ thành tờ mẫu nền hồng, ghi `to_ve.json`.
2. Bộ tạo ảnh AI (Gemini, qua Antigravity) vẽ lại đúng tờ mẫu ấy ở nét cao: giữ nguyên ô, dáng, hướng nhìn, màu chính; chỉ thêm chi tiết và ánh sáng.
3. `cong-cu/hinh/dong_ve.py <tranh gốc> <tờ mẫu>` tách nền, so khớp từng con với bóng của khung cũ để tìm đúng cỡ và chỗ đặt chân, xếp vào các tờ trong `public/assets/hinh/ve/`, ghi `src/data/khung-ve.ts`. Khung đổi màu (`_reu`, `_cat`, `_den`...) và khung thu nhỏ (`_nho`) tự suy ra từ tranh mới, không phải vẽ thêm.
4. Trong game, `drawSprite` (`src/render/view.ts`) hỏi `tamVe` (`src/render/khung-ve.ts`): khung có tranh mới thì vẽ tranh mới, chưa có hoặc tờ còn đang tải thì vẽ hình cũ đã làm trơn. Luật chơi, tầm đánh, bóng, thanh máu không đổi vì cỡ và chỗ chân giữ nguyên.

Tranh gốc chưa cắt và tờ mẫu để ngoài kho, ở `BUILD/Conduongbachu/nguon-hinh-T65/`.

## Đã vẽ lại

| Nhóm | Số khung |
| --- | --- |
| Yêu thú (tờ `qu-1` tới `qu-7`) | toàn bộ, trừ sứa (`m/sua`) thêm sau |
| Năm trùm: Hổ Vương, Chu Tước cũ, Long, Quỷ, A Tu La (tờ `tr-nam`) | 25 |
| Người trong thôn và nhân vật có tên (`dan-1`) | 17 |
| Cây (`cay-1`), đồ vật ngoài trời (`vat-1`) cùng các bản đổi màu | 16 và 36, cộng bản đổi màu |
| Bốn trùm Tứ Tượng (`tr-bachho`, `tr-chutuoc`, `tr-thuonglong`, `tr-huyenvu`) | mỗi con 5 dáng |
| Nhà cửa, sạp, cổng (`nha-1` tới `nha-3`) cùng các bản đổi màu theo vùng | toàn bộ |
| Linh thú theo người (`thu-2`), đồ vật thêm (`vat-2`) | toàn bộ |
| Công trình: cột đá, thuyền, lưu ly, khe trời, cổng ngọc... (`to-1`, `to-2`) | 21, cộng bản đổi màu |

Chưa vẽ, còn dùng hình cũ làm trơn: bốn vật cao lớn ở tờ mẫu `to-3` (cổ thụ, hải đăng, trụ Kim Ô, cột rồng) và vài vật lẻ của bí cảnh. Bốn vật này cần ô to mới đủ nét nên tách khỏi `to-1`, `to-2`. Khung nào vẽ ra không hơn 1,35 lần hình cũ thì `dong_ve.py` bỏ, giữ hình cũ.

## Nhân vật chính

- Tấm Hiệp Khách làm trơn lại từ tranh gốc; thêm tấm cho Tuyết Nữ và Võ Tăng.
- Nhuộm màu (`src/render/nguoi-net.ts`): nét viền nâu quanh mặt, mí mắt, bóng da không bị tính là viền áo nữa (trước đây thành viền xanh quanh mặt); nếp gấp và nét viền xuống hẳn màu tối.
- Người chơi được cộng chút nắng ấm (`NANG` trong `src/render/ve-nguoi.ts`) để da không nhợt dưới ánh trời ngả xanh và tách khỏi nền.

## Tốc độ

- Sang khu thì nạp trước các tờ có vật của khu (`napVeKhu` trong `src/ui/nap-khu.ts`), màn chuyển cảnh chờ nạp xong rồi mới mở, có mốc chờ tối đa nên mạng chậm vẫn vào được.
- Mỗi tờ dưới 420 KB, cạnh không quá 2048. Vẽ thẳng một ảnh, không thêm lượt vẽ nào so với trước; bớt được phần làm trơn bằng card đồ họa cho khung đã có tranh.
- Tùy chọn "Nhẹ" và máy không có card đồ họa vẫn dùng hình cũ.

## Bài kiểm

`luat/khung-ve`: khung có thật trong atlas, nằm trọn trong tờ, tờ nhẹ và không thừa, cỡ trên màn hình không lệch hình cũ, một con đã vẽ lại thì đủ mọi dáng, chưa có tranh thì trả về hình cũ.
