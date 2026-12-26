# 87. Việc T59: Tọa kỵ và linh thú

**Trạng thái: chờ duyệt (26/12/2026).**

Thầy giao: "Thú cưỡi, linh thú hiếm bán giá cao, tiền quý: món nào cũng có hai đường, nạp hoặc cày lâu".

Đường "nạp" lúc này là đổi bằng tiền quý **Duyên Ngọc** kiếm trong game. Chưa nối tiền thật, đúng như docs/13 và docs/47: chưa có giấy phép thì không nhận tiền. Khi nào nối thì chỉ cần thêm chỗ mua Duyên Ngọc, giá các con không phải đổi.

## 1. Người chơi thấy gì

1. Trang **Thú** trong sách (phím `I`): bên phải là sáu tọa kỵ và bốn linh thú, hình động; bên trái là con đang xem với chính nhân vật của mình ngồi trên lưng, đứng lại, chạy, xoay ba hướng.
2. Dưới hình là hai đường của con đó: thanh **Duyên** kèm nút Ký khế ước, và nút đổi bằng Duyên Ngọc.
3. Có tọa kỵ rồi thì cạnh thanh tu vi có hình con thú. Bấm vào, hoặc phím `X`, là lên lưng; bấm lại là xuống.
4. Bật một lần là đủ: vào trận thì tự xuống, yên khoảng một giây rưỡi thì tự lên lại.
5. Linh thú lẽo đẽo theo sau lưng, người dừng thì nó dừng cạnh chân.
6. Người khác trong khu cũng thấy mình cưỡi con gì, dắt con gì.

## 2. Các con

| Con | Bậc | Đổi (Duyên Ngọc) | Cày (duyên, lễ linh thạch) | Gom duyên ở | Được gì |
| --- | --- | --- | --- | --- | --- |
| Ô Vân Mã | Hạ phẩm | 160 | 300, 400 | mọi đại lục | chạy nhanh hơn 25% |
| Bạch Kiếm Mã | Trung phẩm | 380 | 900, 1.500 | U Nguyên | 30% |
| Phong Tuyết Ưng | Thượng phẩm | 680 | 1.800, 4.000 | Băng Thiên | 35% |
| Viêm Lân Câu | Cực phẩm | 980 | 2.800, 9.000 | Hoàng Sa | 40% |
| Đạp Tuyết Thiên Mã | Cực phẩm | 1.080 | 3.200, 10.000 | Hiểm địa giữa | 40% |
| Tử Dực Sư Vương | Thần phẩm | 1.680 | 5.000, 20.000 | Thượng Không | 45% |
| Bích Giáp Quy | Trung phẩm | 320 | 800, 1.200 | Hải Châu | ngoài trận hồi sinh lực nhanh hơn 50% |
| Ngân Vân Hổ | Thượng phẩm | 560 | 1.600, 3.500 | Băng Thiên | yêu thú rơi thêm 12% linh thạch |
| Tiểu Kim Điêu | Thượng phẩm | 560 | 1.600, 3.500 | Hoàng Sa | hút đồ rơi từ xa hơn |
| Lam Vĩ Hồ | Cực phẩm | 860 | 2.600, 8.000 | U Nguyên | ngồi thiền nhanh hơn 12% |

**Truyện ghi gì.** Tọa kỵ là yêu thú ký khế ước chủ tớ từ lúc linh trí còn thấp. Bạch Kiếm Mã kéo xe, trán có sừng như kiếm. Phong Tuyết Ưng là thú cưỡi của đội cảnh vệ. Đạp Tuyết Thiên Mã trắng như ngọc, có lông vũ. Tử Dực Sư Vương bờm tím, có cánh đại bằng. Bốn con này lấy tên và nét tả từ truyện, là giống loài chứ không phải con riêng của nhân vật nào. Sáu con còn lại tự đặt, ghi ở docs/09.

## 3. Luật

- Hạ yêu thú được duyên: thường 1, tinh anh 5, trùm 15, cộng cho **mọi** con của đại lục đang đứng mà mình chưa có. Không mất đi, không có hạn, không giới hạn mỗi ngày.
- Đủ duyên thì ký khế ước, tốn linh thạch làm lễ. Không đủ thì chưa ký được, không mất gì.
- **Không con nào thêm sức đánh hay sức đỡ.** Tọa kỵ chỉ nhanh hơn ngoài trận. Linh thú mỗi con một việc lặt vặt. Nên ai đổi ngay cũng không mạnh hơn người cày.
- Xuống lưng khi: đánh, dùng chiêu, lướt, tụ lực, trúng đòn, bị yêu thú nhắm, ngồi thiền, hóa yêu thân, bay theo cột gió. Trong bí cảnh, tháp, đài Thiên Kiếp thì không cưỡi được.

## 4. Cách làm

| File | Việc |
| --- | --- |
| `src/data/thu-cuoi.ts` | mười con, giá, duyên, công năng |
| `src/render/tam-thu.ts` | mở tấm hình, nhịp chạy, nhịp thở |
| `src/data/thu-tam.ts` | cỡ ô và chỗ ngồi từng nhịp, máy sinh ra |
| `src/core/thu-cuoi.ts`, `so-thu.ts`, `phuc-thu.ts` | gom duyên, ký, đổi, lên xuống; sổ trống và công năng |
| `src/save/thu.ts` | bản lưu **19** |
| `src/render/thu-cuoi.ts` | tải tấm khi cần, vẽ thú hai lớp kẹp người ngồi ở giữa, linh thú đi theo |
| `src/ui/trang-thu.ts`, `thu-ve-the.ts`, `thu-nut.ts` | trang Thú, hình động, nút cưỡi |
| `src/net/tin-khu.ts` | khuôn tin số 2: thêm con đang cưỡi, con đang theo |
| `cong-cu/hinh/yeu3d/` | `ngua.mjs`, `canh.mjs`, `toa-ky.mjs` là mô hình; `dung-ky.mjs` dựng dáng, `mau_ky.py` ghép tờ mẫu, `dong_ky.py` cắt tranh |

**Hình.** Cả mười con đều là tranh vẽ, tranh gốc ở `nguon-hinh-T65/` ngoài kho. Có hai kiểu tấm:

- **Ba hướng** (`ky-<con>.webp`, nay có Viêm Lân Câu và Tử Dực Sư Vương): 15 dáng vẽ đè lên tờ mẫu dựng từ mô hình 3D. Phần thân nằm gần người xem hơn chỗ ngồi lấy theo độ sâu của mô hình, cất thành mặt nạ nửa cỡ trong tấm hình.
- **Một hướng** (`roi-<con>.webp`, tám con còn lại): một bức nhìn nghiêng, `cong-cu/hinh/roi_ky.py` uốn từng chân, đuôi, cánh, đầu theo khớp xương ghi trong `roi_ky.json` ra năm nhịp. Đi hướng nào con thú và người cưỡi cũng nhìn nghiêng (`THU_MOT` trong `thu-tam.ts`). Có tranh ba hướng thì bỏ `ky-<con>.webp` vào thư mục tranh gốc rồi đóng lại, mã không phải sửa.

`src/render/tam-thu.ts` ghép mặt nạ lại lúc tải: đầu, cổ, cánh gần thì che người; nhìn ngang thì chân người buông ngoài yên.

Các bước thay tranh:

1. Dáng ba hướng mới: `node cong-cu/hinh/yeu3d/dung-ky.mjs` (khoảng 7 phút, cần Chrome), rồi `python cong-cu/hinh/yeu3d/mau_ky.py <mẫu>`; vẽ đè từng tờ `ky-<con>.png`, cất thành `ky-<con>.webp`.
2. Chỉnh khớp của con một hướng: sửa `roi_ky.json`, xem thử bằng `python cong-cu/hinh/roi_ky.py <tranh gốc> xem.png <con>`.
3. `git checkout origin/main -- public/assets/hinh/vat.webp src/data/hinh-net.ts` nếu biểu tượng đổi.
4. `python cong-cu/hinh/yeu3d/dong_ky.py <tranh gốc> <mẫu>`, rồi `python cong-cu/hinh/dong_vat.py <tranh gốc> --noi`, rồi Prettier hai file `src/data/thu-tam.ts`, `hinh-net.ts`.
5. Cả `public/assets` phải dưới 50 triệu byte (nay 49,49 triệu). Quá thì hạ `quality` trong `dong_ky.py`.

**Mức chuyển động.** Thầy thấy cánh vỗ ở máy trường mà đứng yên ở máy nhà: Windows máy nhà tắt "Hiệu ứng hoạt ảnh", trò chơi theo đó mà giảm chuyển động. Nay Cài đặt, thẻ Hình, tiếng có mục **Chuyển động**: Theo máy, Đủ, Giảm (`datChuyenDong` trong `src/core/env.ts`, áp cho cả hình trong trận và các khối giảm chuyển động của CSS). Máy đang tắt hoạt ảnh mà người chơi chưa chọn thì có một câu nhắc ở bảng tin.

## 5. Nghiệm thu

- [x] `luat/thu-cuoi`: hai đường có được, gom duyên theo đại lục, lên xuống đúng lúc, tốc chạy, công năng, bản lưu 18 lên 19, dữ liệu hỏng.
- [x] `hinh/thu-cuoi`: cưỡi đủ sáu con ba hướng, trang Thú trên máy tính và điện thoại ngang.
- [x] Thay mười con bằng tranh vẽ, mở ảnh xem trong game.
- [x] `it-chu`: máy tắt hoạt ảnh thì có câu nhắc, chọn Đủ thì hình và giao diện chuyển động lại.
- [ ] Chạy trọn `luat`, `quy-chuan`, `can-bang`, và các bài hình đụng tới sách, bản lưu, người chơi khác.
