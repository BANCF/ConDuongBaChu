# Việc T73: Nước, dung nham, biển mây sống

## Vì sao

Sông, biển, hồ dung nham và biển mây trước đây là hình vẽ chết trong tấm nền, chỉ có một lớp gợn phủ nhẹ lên trên (T67). Đây là phần chiếm nhiều màn hình nhất ở Hải Châu, Hoàng Sa và Thượng Không Phù Châu.

## Cách làm

- `cong-cu/hinh/ve_nuoc.py [thư mục xem thử] [khu...]` dò màu tấm nền theo bảng màu gốc (`src/data/chat-dat.ts`), đối chiếu lưới chặn đường của khu, rồi ghi mặt nạ khoảng cách tới bờ vào `public/assets/nen/nuoc/<khu>.webp` (một phần tư cỡ nền, cả bộ 56 khu dưới 400 KB) và `src/data/nuoc.ts` (loại mặt, bốn màu từ tối tới sáng). Khu vực thẳm, đảo treo thì lấy phần lưới chặn trừ vách đá.
- `src/render/shader-nuoc.ts` là mã vẽ, `src/render/nuoc.ts` đặt một tấm phủ cả bản đồ ngay trên nền (độ sâu 1), dưới bóng, dưới bông súng và mọi vật.
- Ba loại:
  - **Nước**: màu đậm dần theo khoảng cách tới bờ, sóng lăn tăn có sườn sáng tối, vân nắng khúc xạ, đốm lấp lánh, viền bọt ôm bờ và hai lượt sóng chạy vào; mưa thì có vòng loang; đêm có dải bạc trăng rọi. Màu lấy từ bảng màu của khu nên đầm máu ra đỏ, đầm lầy ra xanh rêu.
  - **Dung nham**: vỏ đá nguội trôi chậm, khe nứt rực sáng, mép bờ nóng, bọt nổ lách tách.
  - **Biển mây, vực thẳm**: hai tầng mây cuộn, tầng xa trôi lệch theo khung nhìn cho thấy chiều sâu, mây bò lên mép đảo. Khu tối thì thành sương vực.
- Khu có mặt mới thì lớp gợn cũ của T67 nghỉ.

## Tốc độ và dự phòng

- Điểm ngoài mặt nạ bỏ ngay từ dòng đầu, khu không có nước thì tấm ẩn hẳn.
- Bật "Nhẹ" hoặc "Gọn", máy không có card đồ họa, hoặc mặt nạ chưa tải: vẫn là nền vẽ sẵn và lớp gợn cũ.
- Máy bật giảm chuyển động thì mặt nước đứng yên.
- Sang khu chỉ giữ mặt nạ của khu đang đứng.

## Chưa làm

Đồng muối gương `hs_kinh`, vách băng `bt_dong` giữ nguyên hình vẽ. Lôi Trì ở `pc_loi`, ruộng bậc thang ở `pc_ruong` và hồ dung nham nhỏ giữa `hc_dao` còn là hình chết vì mỗi khu mới nhận một loại mặt.

## Bài kiểm

`quy-chuan/nuoc`: mặt nạ đủ, đúng cỡ, nhẹ, màu đúng thứ tự. `hinh/nuoc`: ba loại mặt hiện đúng khu, đổi khu gọn, bật Gọn thì tắt.
