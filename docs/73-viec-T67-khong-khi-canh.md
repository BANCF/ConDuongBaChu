# T67: Lớp không khí cảnh vật sống động và ánh sáng WebGL2

**Trạng thái: chờ thầy duyệt (26/12/2026).** Antigravity làm, Claude giao việc và kiểm.

## Mục tiêu
Nâng chiều sâu cảnh vật và ánh sáng cho Linh Khư Ký mà vẫn giữ độ nét của hình điểm ảnh đã làm nét (T66), giữ rõ quái và vòng đỏ báo đòn, không cháy trắng trên tuyết và giữ tốc độ cao (144+ khung/giây ở 1920x1080 trên GPU rời).

## Kiến trúc
Lớp không khí dùng chung canvas `#hd` và ngữ cảnh WebGL2 của lớp hiệu ứng chiêu thức (T64), chỉ thêm một lượt vẽ không khí trước lượt vẽ chiêu thức:

1. **Gió và rung cây cỏ (`src/render/net/gio.ts`)**
   - `conGio(t, sucNen)`: sóng gió tổng hợp nhiều tần số tạo cơn mạnh cơn nhẹ tự nhiên.
   - `gocLacCay`: xoay cây có `q.sway` lệch pha theo vị trí và mạnh dần theo cơn gió.
   - `gocRungCo`: rung nhẹ theo gió cho bụi cỏ, hoa và rung mạnh hơn khi nhân vật chạy ngang qua gần.

2. **Lượt nền nửa độ phân giải và hạt trời GPU (`src/render/net/khong-khi.ts`, `src/render/net/khong-khi-shader.ts`)**
   - Khung đệm MRT nửa độ phân giải xuất cùng lúc `outSolid` (sương, mây, bóng mây, bọt nước) và `outHdr` (tia nắng, sóng sáng mặt nước, dung nham), giúp tiết kiệm băng thông GPU.
   - **Mặt nước và dung nham**: nạp mặt nạ `WATER_MASK[bgKey]` thành texture R8 một lần khi đổi khu. Mặt nước có gợn sóng sáng, điểm lấp lánh dịu và mép bọt sát bờ; dung nham có vân nóng chảy cam đỏ chạy chậm; Vấn Kiếp Đài có biển mây trôi quanh rìa đài.
   - **Sương và bóng mây**: hai lớp nhiễu fbm trôi ngược chiều theo tọa độ thế giới, kẹp độ mờ tối đa 0,22 (thoáng hơn ở giữa màn hình để không che quái); bóng mây trôi nhẹ ban ngày trên vùng ngoài trời.
   - **Tia nắng xuyên tán**: chùm sáng mềm có nhiễu chạy dọc, đổi màu theo giờ (sáng vàng nhạt, trưa kem ấm, chiều cam, đêm trăng xanh rất nhẹ).
   - **Hạt trời 3 tầng gần xa trên GPU**: tính hoàn toàn trong vertex shader từ `gl_InstanceID` và thời gian, không mô phỏng CPU (bông tuyết 6 cánh xoay và chùm mềm, cánh hoa đào và lá xoay 3D, tàn lửa chớp sáng, đom đóm đêm thở sáng, bụi nắng, bụi linh khí trong hang, mưa đầu sáng kèm vòng gợn chạm đất, gió cát).

3. **Đèn, lửa trại, khói bếp, đồ rơi và cổng khu (`src/render/net/canh-khong-khi.ts`, `src/render/net/nhip.ts`)**
   - Nguồn sáng `q.l` trong `frame.ts` dùng quầng HDR nhiều tầng thở nhẹ kèm tia bốn cánh mảnh; đèn lồng đung đưa ánh theo gió; lửa trại có ngọn lửa shader, khói mềm và tàn lửa; khói bếp nhà dân dùng khói mềm thay ô vuông.
   - Đồ rơi (`src/core/roi.ts`): cột sáng cao dần theo phẩm (0 trắng tới 4 cam), vòng sáng dưới đất, đốm bay lên, phẩm cao nhất có tia xoay; lúc nảy có vòng sáng nhỏ, lúc bay về người có vệt sáng kéo theo và đốm sáng khi nhặt.
   - Cổng khu, Truyền Tống Trận, bí cảnh, Vấn Tâm Tháp, kỳ ngộ, điểm nhiệm vụ, Vấn Kiếp Đài: dùng trận pháp nét cao `net.tran` xoay chậm kèm màn sáng dâng mỏng; cổng khóa màu cam xỉn xoay chậm hơn; lúc đứng chờ dịch chuyển sáng dần rồi bùng lên.
   - Nhịp thế giới: quái chết tan thành đốm linh khí theo hệ; quái và trùm hiện ra có vòng khói đất; trùm và tinh anh có vòng khí thế mờ thở nhẹ (không dùng đỏ tươi để tránh nhầm với vòng đỏ báo đòn); lên cấp và đột phá có cột sáng vàng nhiều tầng, vòng phù văn và hạt xoắn; hồi máu/linh lực có đốm xanh/lam bay lên.

## Tự tắt an toàn và hiệu năng
- Khi bật chế độ Gọn (`fxLite`), không có WebGL2 hoặc gặp GPU phần mềm, lớp không khí tắt hẳn cùng `#hd` và mọi nơi tự động rơi về đường vẽ cũ.
- Khi bật `reducedMotion`: tắt hạt trời, tắt rung cây cỏ, giữ tia nắng và lửa đứng yên dịu.
- Cấu hình không khí và bộ đệm instance tái sử dụng tĩnh, không cấp phát object mới mỗi khung và không gọi `rand()` của luật đánh.

## Claude kiểm
- Đọc hết phần thay đổi, xem 14 cảnh ở 1920 x 1080 (làng, rừng, tuyết, sa mạc, hang, biển mây, đêm, bão): không che quái và vòng báo đòn, tuyết không cháy trắng.
- Số khung hình đo trên máy thầy: Hàn Uyên Tuyết Nguyên lúc bão tuyết 166,7 xuống 163,9; Vọng Triều Ngư Thôn lúc mưa bão giữ 166,7.
- Còn một lỗi nhỏ: mép cầu gỗ ở Vọng Triều Ngư Thôn có chút bọt nước.
