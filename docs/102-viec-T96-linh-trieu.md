# 102. T96: linh triều, yêu thú lên bậc theo người chơi

Thầy nói ngày 27/12/2026: "Các quái đang quá nhiều con level thấp, leo đến Nguyên Anh gần như là clear map rồi."

## Vì sao

Đếm mọi bãi quái ngoài thế giới trước khi sửa:

| Cảnh giới | Khu | Loài | Con |
| --- | --- | --- | --- |
| Luyện Khí | 20 | 29 | 645 |
| Trúc Cơ | 20 | 53 | 987 |
| Kim Đan | 4 | 16 | 220 |
| Nguyên Anh | 4 | 16 | 208 |
| Hóa Thần tới Độ Kiếp | 0 | 0 | 0 |

Bốn phần năm số quái nằm ở hai cảnh giới đầu. Từ Hóa Thần không còn con nào cho đủ tu vi.

## Luật

1. **Dưới Kim Đan:** thế giới giữ nguyên bậc ghi trong từng khu, để người mới tập đi đúng đường.
2. **Từ Kim Đan:** bãi nào thấp bậc hơn người chơi thì lên bằng bậc người chơi. Kỳ tính theo chỗ cũ (`KY_TRIEU`): khu đầu đường ở Sơ kỳ, khu cuối đường và khu hiểm ở Viên mãn. Bãi cao bậc hơn thì không hạ. Chúa vùng, linh thú canh giữ và bí cảnh cũng theo luật này, đồ rơi và rương lên bậc theo.
3. **Không đổi:** thôn đầu của mỗi vùng (nơi tỉnh lại sau khi gục), bãi riêng của nhiệm vụ.
4. **Thủ lĩnh biến dị:** bầy từ ba con, bậc Kim Đan trở lên, có 45% khả năng có một con đầu bầy to hơn, thân ngả màu, tính là tinh anh.

| Tính nết | Khác gì | Cách đánh |
| --- | --- | --- |
| Cuồng Bạo | Dưới nửa máu thì đánh đau và nhanh hẳn | Để dành chiêu mạnh kết liễu nhanh |
| Thiết Giáp | Phòng thủ gấp ba, chậm | Phá giáp, đánh lâu |
| Tật Phong | Chạy nhanh, ra đòn dày | Khống chế trước |
| Bất Diệt | Ngơi tay 2,5 giây là lành lại | Bám đánh liên tục |
| Bạo Liệt | Gục xuống thì nổ, có vòng báo gần một giây | Hạ xong phải lùi |

5. **Chỉ dẫn "nên săn ở đâu":** nhiều nơi ngang sức thì ưu tiên Thượng Không Phù Châu, rồi Hiểm Địa Tứ Lục, rồi tới quê.
6. Lên đại cảnh giới mới thì bảng tin báo linh triều dâng.

## Mã

- `src/data/linh-trieu.ts`: mọi số. `src/core/linh-trieu.ts`: tính bậc, gọi trong `getZone` nên bản đồ, chỉ dẫn, kỳ ngộ, chỗ thả quái tự khớp nhau. `src/core/bien-di.ts`: thủ lĩnh.
- Không thêm gì vào bản lưu.

## Kiểm

`luat/linh-trieu` (kỳ nào của tám đại cảnh giới cũng có từ 10 khu cho đủ tu vi), `can-bang/linh-trieu` (bậc 3, 5, 8 cày được 12 tới 90 con mỗi phút ở khu cũ, chúa vùng cũ trụ 20 tới 270 giây, đứng yên thì gục), `hinh/linh-trieu`.

## Còn lại

Khu cũ lên bậc thì vẫn là loài cũ. Vùng đất và loài mới cho Hóa Thần tới Độ Kiếp làm ở T97.
