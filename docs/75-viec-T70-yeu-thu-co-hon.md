# Việc T70: Yêu thú và trùm có hồn, đánh sướng tay

## Mục tiêu

Nâng cấp hoàn toàn cảm giác sống động và phản hồi chiến đấu của yêu thú, tinh anh, trùm, linh thú và người trong thôn ở lớp vẽ, giữ nguyên toàn bộ luật chơi, vị trí, máu, tầm đánh và bộ số ngẫu nhiên `rand()`.

## Những phần đã làm

1. **Chuyển động tính từ hình sẵn có, neo ở chân (`src/render/quai-dong.ts`, `src/render/foes.ts`)**
   - **Đứng**: thở co giãn 2 đến 3% lệch pha theo `e.ph`, thỉnh thoảng nhún và nghiêng đầu nhẹ.
   - **Đi / chạy**: nhún theo bước chân, đổ người về hướng chạy, rải bụi nhỏ dưới chân khi chạy nhanh. Quái bay (đèn, hồn, phi kiếm, phi yêu) lượn lên xuống và nghiêng theo hướng bay.
   - **Lấy đà (`win`, `aim`)**: rụt người xuống, lùi nhẹ ngược hướng mục tiêu, run tăng dần và sáng chuyển mượt theo màu hệ, bỏ hẳn kiểu chớp hồng 13 lần mỗi giây.
   - **Ra đòn / lao (`run`, `strikeT > 0`)**: vươn dài theo hướng đánh kèm 2 đến 3 bóng mờ phía sau khi lao nhanh.
   - **Trúng đòn (`e.flash`)**: giật lùi ra xa người chơi 3 đến 6 đơn vị (trùm giật rất ít, chỉ đổi tọa độ vẽ, không đổi `e.x, e.y`), dẹt người một nhịp và bật viền sáng mảnh theo hệ chiêu.
   - **Trạng thái**: choáng lảo đảo kèm 3 sao xoay nét cao; đóng băng có khối băng trong ánh phản chiếu và vỡ tung thành mảnh băng tinh thể khi tan; cháy, độc, chậm bám người nhẹ bằng lớp `net`.

2. **Chết (`src/render/quai-dong.ts`, `src/combat/fx.ts`, `src/render/frame.ts`)**
   - Bể xác chết tối đa 24 ô tái sử dụng ở lớp vẽ, không cấp phát object mỗi khung.
   - Quái thường tan trong 0,52 giây (ngã nghiêng, trượt nhẹ, tan sáng từ dưới lên kèm đốm linh khí hệ).
   - Trùm tan trong 1,25 giây (run nứt sáng, bùng cột sáng và sóng xung kích rồi tan dần).
   - Tự động tắt khung xác đứng im cũ trong `game.fx` khi nhận xác từ `killFoe` để không vẽ chồng.

3. **Hiện ra và khí thế (`src/render/quai-dong.ts`)**
   - Bốn kiểu hiện ra theo vùng và loại quái: tuyết trồi băng, đất nứt, nước loang, trận triệu hồi cho quỷ hồn. Trùm đổ bóng to xuống đất trước rồi đáp đất bùng sóng và nứt.
   - Khí thế tinh anh và trùm dùng trận pháp xoay chậm, sương hệ dịu và đốm bay lên, đổi sắc và mạnh hơn ở giai đoạn sau (`e.rg`, `e.phase`), tránh sắc đỏ của vùng báo đòn `bao-don.ts`.

4. **Thanh máu nét cao, dấu nguyên tố và khung trùm (`src/render/quai-thanh.ts`, `src/render/text.ts`, `src/ui/hud.ts`, `src/styles/main.css`, `src/styles/net.css`)**
   - Thanh máu trên đầu quái vẽ trên canvas độ phân giải thật `#tx`, bo tròn, bóng mềm, ánh sáng mép trên, vệt trắng tụt theo sau, viền vàng cho tinh anh và trùm trong khu, thích ứng mọi mức `zoom` kể cả 2,5 lần.
   - Dấu nguyên tố (`e.sk`) và ấn hệ (`e.mark`) vẽ thành ngọc tròn phát sáng có chiều sâu và phản chiếu trắng.
   - Thanh máu trùm `#boss` dùng khung chạm vàng (`trum.webp`) và biển tên (`bien-den.webp`), có vệt trắng tụt theo sau (`--trail`), vạch giai đoạn (`.boss-tick`), hiện ra và biến mất mượt.

5. **Người trong thôn (`src/render/dan-lang.ts`, `src/render/quai-thanh.ts`, `src/render/text.ts`)**
   - Dân làng, trẻ con, thú và nhân vật có tên thở nhẹ mượt, đi nhún và nghiêng tự nhiên, bóng mềm.
   - Dấu `!` và `?` nhiệm vụ vẽ nét cao, nảy nhẹ và có quầng sáng vàng ấm.

## Tương thích và hiệu năng

- Chế độ Gọn (`fxLite`) hoặc không có WebGL2: giữ đầy đủ chuyển động co giãn, nhún, lấy đà, giật lùi, thanh máu nét cao và bỏ các phần gọi `net`.
- Giảm chuyển động (`reducedMotion`): tắt run, giật lùi, bóng mờ, nảy dấu nhiệm vụ và chuyển động dân làng.
- Không cấp phát object mỗi khung, không gọi `rand()`.

## Claude thêm khi kiểm

- Hình trùm ở tấm nét cao trước đây không được làm trơn nên lộ ô vuông. Nay mức làm trơn theo cỡ hình: trùm 1, quái và yêu thân 0,8, cây đá nhà 0,66, người và biểu tượng giữ nét chấm (`mucTron` trong `src/render/tam-net.ts`).
