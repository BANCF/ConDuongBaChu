# T64: Lớp hiệu ứng chiêu thức nét cao (WebGL2)

## Mục tiêu

Nâng chất lượng hình ảnh chiêu thức của Linh Khư Ký lên độ phân giải thật của màn hình thông qua một lớp canvas WebGL2 độc lập (`#hd`), nằm trên `#cv` và dưới `#tx` cùng toàn bộ giao diện HUD.

## Kiến trúc `src/render/net/`

| File | Vai trò |
| --- | --- |
| `src/render/net/mau.ts` | Bảng ba tầng màu (lõi, sáng, đậm) cho đủ 8 linh căn (`hoa`, `bang`, `loi`, `kim`, `moc`, `thuy`, `tho`, `phong`) cùng các tông phụ; bộ ngẫu nhiên riêng (`netRand`) tách khỏi `rand()` của luật chơi. |
| `src/render/net/toa-do.ts` | Chuyển đổi tọa độ thế giới sang điểm ảnh màn hình khớp với `view.ts` (`PAD_X`, `PAD_Y`, `UNIT`, `cam.sx/sy`, `zoom`, `dpr`); kẹp cỡ đệm tối đa `1920x1080` và tự hạ chất lượng `1 -> 0.75 -> 0.5` khi khung hình chậm. |
| `src/render/net/loai.ts` | Định nghĩa 11 loại phần tử (`CHEM`, `SONG`, `NO`, `COT`, `SET`, `TIA`, `TRAN`, `CAU`, `KHOI`, `ANH`, `HINH`), 8 biến thể hệ, 9 ô hư ảnh `3x3` và bảng ánh xạ đủ 33 tên trong `VFX_ANIM`. |
| `src/render/net/shader-chung.ts` | Vertex shader instanced dùng chung và thư viện GLSL 300 es (`vnoise`, `fbm`, `voronoiEdge`, `triColor`). |
| `src/render/net/shader-chieu.ts` | 10 fragment shader thủ công có nhiễu fbm, tan rã dissolve, đổi hình tia sét mỗi 40 ms, trận pháp vẽ bằng SDF thuần (vòng đồng tâm, bát quái, sao đa giác, chữ triện giả) và biến thể nổ/cột theo từng linh căn. |
| `src/render/net/shader-hat.ts` | Hệ hạt riêng dạng mảng vòng `Float32Array` tối đa 3000 hạt (đốm lửa, tia lửa kéo theo vận tốc, mảnh băng tinh thể, giọt nước, lá, bụi đá, tia sét con). |
| `src/render/net/bloom.ts` | Khung đệm HDR `RGBA16F` (tự lùi `RGBA8` khi thiếu `EXT_color_buffer_float`/`half_float`), bộ lọc Dual-Kawase Bloom 5 tầng và tone mapping mềm giữ bão hòa sắc độ, xuất premultiplied alpha. |
| `src/render/net/he.ts` | Quản lý ngữ cảnh WebGL2, tạo `<canvas id="hd">` ngay sau `#cv`, kiểm tra GPU phần mềm, nạp lười `public/assets/hinh/hieu-ung.webp`, vẽ theo lô `drawArraysInstanced`, tự ẩn canvas (`display: none`) khi trống. |
| `src/render/net/binh.ts`, `binh-o.ts`, `shader-hinh.ts` | Binh khí nét cao: khung atlas nào thay bằng hình nào, vị trí từng hình trong `binh-khi.webp` (do `cong-cu/hinh/dong_binh.py` viết ra), shader hai lượt (thân hình, quầng sáng quanh viền). |
| `src/render/net/index.ts` | Giao diện vẽ tức thời (`net.chem`, `net.song`, `net.no`, `net.cot`, `net.set`, `net.tia`, `net.tran`, `net.cau`, `net.khoi`, `net.anh`, `net.hat`, `net.veVfx`). |

## Cách nối vào hệ thống vẽ

- `src/render/view.ts` re-export `net` để `src/combat/` và `src/skills/` chỉ phụ thuộc `src/render/view.ts` theo đúng luật kiến trúc.
- `src/render/scene.ts` gọi `net.khoiTao()` khi Phaser có WebGL.
- `view.ts` cập nhật kích thước trong `resize()`, độ mờ người chơi khác trong `setMo()`, và gọi `net.ketKhung()` ở cuối `endFrame()`. Tấm `public/assets/hinh/hieu-ung.webp` được nạp lười sau khi người chơi vào trận (không nằm trong lượt tải mở màn).
- `src/combat/fx.ts`, `src/combat/vfx.ts`, `src/render/shots.ts`, `src/render/aura.ts` và các chiêu ở `src/skills/*.ts` tự động dùng lớp nét cao khi `net.bat()` đúng, đồng thời không vẽ chồng hình pixel cũ; giữ nguyên `gfx.light` để chiếu sáng mặt đất.
- Khi thiếu WebGL2, gặp GPU phần mềm (SwiftShader, llvmpipe, Basic Render), bật chế độ Gọn (`fxLite`) hoặc mất ngữ cảnh, lớp nét cao tắt hẳn và quay về đường vẽ cũ.

## Tấm ảnh hư ảnh `hieu-ung.webp`

- Đóng từ `.viec/mau-hinh-ve.png` (lưới 3x3 ô: chém vàng, phượng lửa, rồng sét, băng nổ, vòng bát quái, lốc lá, chưởng vàng, sét tím, thiên thạch) bằng `cong-cu/hinh/dong_hieu_ung.py` ra `public/assets/hinh/hieu-ung.webp` (1024x1024, WebP chất lượng 86, nền đen).

## Binh khí nét cao `binh-khi.webp` (Claude, 26/12/2026)

Trước đó chiêu cuối vẫn phóng to thanh kiếm điểm ảnh lên 4 tới 8 lần, đứng cạnh lớp nét cao thì lộ khối vuông. Nay `drawSprite` tự đổi:

- `fly`, `flyB`, `daoh`, `daohB`, `spr`, `sprB` và bóng binh khí của chiêu trấn phái (`i/sword_van`, `i/spear_viem`...) thành hình vẽ tay 300 điểm ảnh, chọn theo linh căn chính (kiếm lửa, kiếm băng, thương sét...). Quái là phi kiếm hay bia kiếm giữ khung điểm ảnh bằng cờ `diem: 1`.
- Khung `b/chu_tuoc`, `b/tuoc`, `b/long`, `b/thuong_long` vẽ ở lớp trên cùng (bóng linh thú của chiêu) thành hư ảnh phượng và rồng. Trùm và linh thú đứng dưới đất không đổi.
- Khung `bu/`, `sl/`, `th/` ở lớp trên cùng thành chưởng cầu, vệt chém, vệt đâm nét cao; bầu dục phẳng của `gfx.ell(1, ...)` thành quả cầu sáng mềm.
- Hào Cung hiện thần cung theo hệ sau tay người bắn (`veBinh`).

## Màu chiêu theo nền đất

Ánh cộng sáng bị nuốt trên tuyết và cát. `showRegion` đo độ sáng trung bình của ảnh nền nhân ánh trời, báo cho lớp nét cao (`net.datNen`). Nền càng sáng thì chiêu càng bão hòa và che nền nhiều hơn. Chiêu cuối và thần thông hạ sáng cảnh khoảng 1,3 giây (`haSangCanh` trong `combat/vfx.ts`): nền sáng hạ nhiều nhất 46%, nền tối 16%, vào ra đều mượt, không chớp.

## Làm nét (T80, 26/12/2026)

Thầy chơi thử thấy chiêu vẽ được nhưng hơi mờ. Ba nguyên nhân và cách chữa:

- **Hư ảnh trong suốt.** Rồng, sen, băng, núi chỉ cộng sáng lên cảnh nên thấy cả quái phía sau. Nay `FS_ANH` vẽ hai lượt như binh khí: lượt 0 là thân tranh đặc (có làm nét, bóng hình lấy thêm từ mip nhỏ để lấp kẽ tối), lượt 1 chỉ cộng quầng mờ và đỉnh sáng.
- **Mép mềm.** Vòng, vệt, tia dùng `exp()` nên tắt dần 4 tới 5 điểm ảnh. Nay dùng `vach(d, k)` trong `shader-chung.ts`: lõi hẹp, mép khử răng cưa một điểm ảnh theo `fwidth`, hai bên giữ màu hệ. Nét mảnh mới nên dùng hàm này, đừng viết `exp(-abs(...))`. Lượt tổng hợp làm nét lớp sáng, ánh tỏa giảm từ 0,4 xuống 0,3 và phần thân sáng rõ che hẳn nền.
- **Tụt độ nét rồi ở luôn đó.** `BoDieuChinhChatLuong` hạ 1, 0,75, 0,5 khi máy khựng mà không bao giờ nâng lại. Nay mượt liền 10 giây thì nâng một bậc; vừa nâng lại chậm thì lần sau chờ gấp đôi, nhiều nhất 80 giây.

Đo trên RTX 2060 SUPER, 1920x1080, xả chiêu cuối liên tục: 144 khung/giây trước, 149 sau.
