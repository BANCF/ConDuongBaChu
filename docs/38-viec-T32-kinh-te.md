# T32 Quy chuẩn giá, linh thạch bốn phẩm, Đa Bảo Các

Thầy giao ngày 24/12/2026: đồ rơi hơi ít, tăng một chút; mở Đa Bảo Các của Các chủ Thiên Vạn Bảo để bán món vụn lấy linh thạch; linh thạch chia Hạ, Trung, Thượng, Cực phẩm; giá công pháp theo bậc linh thạch; lập một bộ tính giá làm quy chuẩn; hạ sức mạnh của kiếm; nút Thiền không nằm giữa màn hình.

| Mục | Nội dung |
| --- | --- |
| Phụ thuộc | T31 (trang bị, lò rèn, Tàng Kinh Các) |
| Thay cho | Các con số giá và tỉ lệ rơi ở [37](37-viec-T31-sach-trang-bi.md) mục 3, 4, 5 |
| Số liệu | `src/data/gia.ts`, hàm tính ở `src/core/gia.ts` |

**Luật:** món mới, sách mới, việc rèn mới đều lấy giá từ hai tệp trên. Không ghi giá riêng ở nơi khác; có bài kiểm chặn.

## 1. Linh thạch bốn phẩm

| Phẩm | Màu | Đổi ra Hạ phẩm |
| --- | --- | --- |
| Hạ phẩm | Trắng xám | 1 |
| Trung phẩm | Lục | 10 |
| Thượng phẩm | Lam | 100 |
| Cực phẩm | Tím | 1000 |

Mười viên phẩm dưới đổi một viên phẩm trên. Tỉ lệ này Tự đặt, vì tra truyện không thấy ghi rõ; đổi thì sửa một số `LINH_THACH_RATE`. Túi chỉ giữ một con số tính theo Hạ phẩm, lúc hiện mới tách thành bốn phẩm, nên người chơi không phải đi đổi tiền.

## 2. Bảng giá gốc, Hoàng cấp

Tính bằng viên Hạ phẩm.

| Loại | Sơ phẩm | Trung phẩm | Thượng phẩm | Cực phẩm |
| --- | --- | --- | --- | --- |
| Công pháp, vũ kỹ | 80 (80 hạ) | 450 (45 trung) | 2400 (24 thượng) | 12000 (12 cực) |
| Trang bị | 40 | 160 | 800 | 4000 |
| Tạp vật | 3 | 8 | 25 | 80 |

Sách được chọn số để **trả vừa bằng linh thạch cùng phẩm với quyển sách**. Mỗi cấp cao hơn (Huyền, Địa, Thiên, Linh) nhân 4, vì linh thạch rơi gấp đôi mỗi đại cảnh giới và một cấp ứng với hai đại cảnh giới.

| Nguyên liệu | Mua của Đa Bảo Các | Bán lại |
| --- | --- | --- |
| Yêu cốt | 12 | 3 |
| Tinh thạch | 60 | 15 |
| Yêu đan, Tinh huyết, Yêu hồn | 80 | 20 |

## 3. Công thức

| Việc | Giá |
| --- | --- |
| Bán trang bị | 25% giá gốc, thêm 10% giá gốc mỗi bậc cường hóa trước khi nhân 25% |
| Bán tạp vật | Đủ 100% giá gốc |
| Bán nguyên liệu | 25% giá mua |
| Cường hóa bậc 1 tới 5 | 15%, 30%, 50%, 80%, 120% giá gốc của món, cộng yêu cốt như T31 |
| Khai tương hợp | 50% giá gốc của món, cộng 3 tinh thạch |
| Tinh luyện | 20% giá gốc của món sẽ ra lò, cộng 5 món cùng phẩm |

**Không được có vòng sinh lời.** Bài `luat/da-bao.test.ts` thử mua rồi bán, cường hóa rồi bán, tinh luyện rồi bán, phân giải rồi bán, ở mọi phẩm. Thêm loại hàng mới thì phải qua bài này.

## 4. Rơi đồ

| Món | Quái thường | Tinh anh | Trùm | Rương |
| --- | --- | --- | --- | --- |
| Linh thạch | 1 tới 3 | 10 tới 18 | 100 tới 150 | 60 tới 100 |
| Trang bị | 3% (trước 2%) | 28% (trước 20%) | 2 tới 3 món (trước 2) | 1 tới 2 món |
| Yêu cốt | 10% (trước 8%) | 1 | 4 | |
| Tinh thạch | | 30% (trước 25%) | 1 | 1 |
| **Tạp vật** (mới) | 30% | 1 | 4 | |

Phẩm của tạp vật gieo theo bảng phẩm của trang bị. Con nào để lại món đó: sói để lại da, nanh; hồn để lại tàn hồn thạch; quái đá để lại linh khoáng. Bảng ở `src/data/tap-vat.ts`, đã khai sẵn cho cả bốn đại lục.

## 5. Đa Bảo Các

- Thiên Vạn Bảo, Các chủ (thầy đặt tên), đứng trước tòa nhà ngói vàng sau dãy chợ Tuyết Khê Thôn. Đứng cạnh nhấn E.
- **Bán:** chọn món rồi bán một, bán cả chồng, bán hết tạp vật, bán gộp các món Sơ phẩm chưa rèn. Món đang mặc không bao giờ nằm trong danh sách bán.
- **Mua:** yêu cốt, tinh thạch tám hệ, món luyện mạch đúng đại đạo của mình.
- **Mua lại:** 12 món trang bị vừa bán, đúng giá đã bán. Rời game thì hết, không ghi vào bản lưu.
- Bảng thuộc tính của mọi món có thêm dòng giá Đa Bảo Các mua. Túi đồ có thêm mục Tạp vật.
- Đứng trong thôn mà túi có tạp vật thì dòng chỉ dẫn nhắc ghé bán.

## 6. Kiếm

Bot tu Linh và Thể, đuổi quái ở Tuyết Nguyên. Trước khi sửa, kiếm hạ quái nhanh hơn trung bình năm món kia 48% (ba hạt, mỗi hạt ba phút), chủ yếu nhờ hai chiêu lan và kiếm khí nhịp cuối.

| Chỗ sửa | Trước | Sau |
| --- | --- | --- |
| Kiếm Liên: tầm, hệ số | 78, 0,38 + 0,06 mỗi ấn | 62, 0,29 + 0,045 mỗi ấn |
| Cửu Tiêu: tầm, cự kiếm, kiếm nhỏ | 72, 2,9 + 0,5 mỗi ấn, 0,4 | 64, 2,5 + 0,42 mỗi ấn, 0,32 |
| Nhịp 4 chuỗi đòn, kiếm khí nhịp 4 | 1,05, 0,45 | 0,95, 0,36 |

Đo lại sau khi sửa, tám hạt ngẫu nhiên, mỗi hạt hai phút game:

| Vũ khí | Quái mỗi phút | Linh thạch nhặt mỗi phút | Tính cả tiền bán đồ |
| --- | --- | --- | --- |
| Cung | 40 | 75 | 279 |
| Đao | 38 | 87 | 208 |
| Thương | 38 | 87 | 219 |
| **Kiếm** | **33** | **79** | **376** |
| Quyền | 29 | 80 | 274 |
| Trượng | 28 | 59 | 127 |

Kiếm giờ ngang trung bình năm món kia (33 so với 34,5). Cột cuối dao động mạnh vì thỉnh thoảng rơi một món Cực phẩm. Bot luôn đủ sinh lực và không nghỉ, nên người chơi thật chậm hơn: tính khoảng một nửa. Theo đó quyển Trung phẩm mất vài phút, Thượng phẩm khoảng 20 phút, Cực phẩm khoảng hai giờ.

Số đo này nhảy tới ±20% giữa hai hạt, nên muốn so vũ khí thì phải đo từ tám hạt trở lên: `CAY=kiem PHUT=2 HAT=101,102,103,104 npm run can-bang -- cay-quai`.

## 7. Nút thiền

Từ nút chữ to giữa màn thành ô hoa sen 46 điểm ảnh ngay cuối thanh tu vi, góc trái trên. Đan điền đầy thì ô sáng nhấp nháy; đang thiền thì viền vàng. Phím V giữ nguyên.

## 8. Bản lưu

`SAVE_VERSION` 7: thêm `junk`, khóa dạng `nanh.0` (món và phẩm). Nhân vật cũ giữ nguyên mọi thứ, túi tạp vật trống. Món lạ thì bỏ, số hỏng thì từ chối.

## 9. Nghiệm thu

- ✔ Giá mọi thứ lấy từ một chỗ; không có vòng sinh lời.
- ✔ Bán, bán gộp, mua, mua lại đúng số; túi đầy thì không mua lại được và không mất gì.
- ✔ Bốn cỡ màn 1280 × 800, 1366 × 650, 844 × 390, 390 × 844: không đè, không tràn, chữ từ 13 điểm ảnh.
- ✔ Kiếm không hơn trung bình năm món kia quá 20%.
- [ ] Thầy chơi thử, duyệt nhịp kiếm linh thạch và giá.

## 10. Hướng tiếp: Đa Bảo Các mua bán mọi thứ (T34)

Thầy giao ngày 24/12/2026: vũ khí mới chỉ có rèn, chưa có chỗ mua; sau này Đa Bảo Các mua và bán tất cả mọi thứ. Phần dưới là đề xuất, chưa làm.

| Hàng | Bán ra hiện nay | Khi làm T34 |
| --- | --- | --- |
| Vũ khí | Không | Đủ mọi loại vũ khí đã mở, Sơ và Trung phẩm luôn có; Thượng phẩm vài món mỗi lượt hàng |
| Trang bị | Không | Như vũ khí, bảy ô còn lại |
| Cực phẩm | Không | Không bán, để phần này cho trùm, rương và tinh luyện |
| Yêu cốt, tinh thạch, món luyện mạch | Có | Giữ |
| Đan dược | Chưa có món này trong game | Thêm khi có đan dược |
| Công pháp, vũ kỹ | Tàng Kinh Các bán | Vẫn mua ở Tàng Kinh Các; Đa Bảo Các chỉ có quyển hiếm theo lượt hàng |

- Giá bán ra bằng giá gốc `GIA_GOC.trangBi`, mua vào vẫn 25%. Món bán ở quầy không có dòng phụ đẹp sẵn: dòng phụ gieo lúc nhập hàng và người mua xem được trước khi trả tiền.
- Hàng đổi lượt theo số quái đã hạ hoặc số lần qua bí cảnh, không theo giờ thật, để người chơi không phải canh giờ.
- Phải qua `luat/da-bao.test.ts`: mua về rồi bán, phân giải, tinh luyện, cường hóa đều không được lời. Mua năm món Sơ phẩm (200) rồi tinh luyện là chỗ dễ lọt nhất.
- Vẫn không làm chợ giữa người chơi.
- Nhân vật mới hiện chỉ có một vũ khí thợ rèn tặng, chưa có cách nào lấy món thứ hai ([27](27-viec-T15-khoi-dau-trang-tay.md) để ở nhiệm vụ lúc Viên mãn). Khi bán vũ khí phải quyết luôn: mua loại vũ khí khác có mở được ô thứ hai không.
