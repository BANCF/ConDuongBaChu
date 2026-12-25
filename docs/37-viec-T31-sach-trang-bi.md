# T31 Sách, trang bị, lò rèn, Tàng Kinh Các

> Từ 24/12/2026, giá và tỉ lệ rơi ở mục 3, 4, 5 đã thay bằng bộ quy chuẩn ở [T32](38-viec-T32-kinh-te.md). Các phần khác vẫn dùng.

Thầy giao ngày 24/12/2026, sau khi chê bảng Nhân vật, Túi đồ, Tu luyện cũ "quá AI". Thầy đã xem bản thử và chốt: kiểu **sách giấy cũ**; **cho học chiêu trái đại đạo**; phân cấp vũ khí, công pháp, vũ kỹ theo hệ năm cấp trong truyện; ô đồ phải to; sách phải đẹp.

| Mục | Nội dung |
| --- | --- |
| Phụ thuộc | T02 (món rơi, cảnh giới), T09 phần A, T29 (vũ kỹ, công pháp) |
| Thay cho | Bảng nhân vật của [31](31-viec-T22-bang-nhan-vat.md), Hành trang của [34](34-viec-T09-hanh-trang.md) (cả phần B), bảng Tu luyện của [35](35-viec-T29-vu-ky-cong-phap.md) mục giao diện |
| Phím | C Nhân vật, B Hành trang, L Vũ kỹ, P Công pháp. E cạnh thợ rèn mở Lò rèn, E cạnh Tô Mặc Thư mở Tàng Kinh Các |

## 1. Cuốn sách

- Một cuốn sách khung gỗ, hai trang giấy cũ, thẻ trang bên mép. Mở trang nào thì nhớ trang đó; Lò rèn và Tàng Kinh Các chỉ mở được khi đứng cạnh người.
- **Rê chuột vào món thì bảng thuộc tính mở ngay bên cạnh**, kèm bảng món đang mặc để so. Bấm (chạm) thì ghim bảng lại và hiện nút. Bảng không bao giờ che chính món đang xem, không tràn khỏi màn.
- Bấm đúp, chuột phải hoặc kéo thả để mặc, tháo. Kéo chiêu vào ô chiêu để đổi.
- Sách nằm giữa màn nên **bị đánh thì tự đóng, trên mọi máy**. Luật cũ "máy tính để mở" ở 31 và 34 bỏ. Lý do: bảng cũ nằm sát cạnh, còn sách che hết quái.
- Esc đóng sách trước, rồi mới mở Cài đặt. Mở sách không dừng game.
- Giấy, gỗ, trúc giản, triện vẽ bằng canvas lúc chạy (`src/ui/sach-ve.ts`), không dùng ảnh ngoài.
- Ô đồ to theo màn: ô túi tới 88 điểm ảnh, ô mặc tới 100 điểm ảnh, không nhỏ hơn 44.

## 2. Thang phẩm cấp

Một thang dùng chung cho vũ khí, trang bị, công pháp, vũ kỹ: **Hoàng, Huyền, Địa, Thiên, Linh**, mỗi cấp **Sơ, Trung, Thượng, Cực phẩm**. Bậc `g` đếm liền từ 0 (Hoàng Sơ) tới 19 (Linh Cực). Cấp cao hơn như Bất Hủ thì nối thêm vào cuối `CAP` ở `src/data/pham-cap.ts`, bản lưu không phải đổi.

| Tiểu phẩm | Màu | Sức mạnh so với Cực phẩm | Dòng phụ | Nội tại | Quái rơi | Trùm, rương rơi |
| --- | --- | --- | --- | --- | --- | --- |
| Hạ phẩm | Trắng | 40% | 0 | Chưa mở | 60% | 30% |
| Trung phẩm | Lục | 60% | 1 | Chưa mở | 28% | 42% |
| Thượng phẩm | Lam | 80% | 2 | Mở | 10% | 22% |
| Cực phẩm | Tím | 100% | 3 | Mở | 2% | 6% |

Đồ hay công pháp thấp hơn cảnh giới một cấp thì còn nửa tác dụng (theo docs/00). Đợt này chỉ có đồ Hoàng cấp, vì game mới mở tới Luyện Khí. Đồ Huyền cấp có từ [T46](51-viec-T46-trang-bi-huyen-cap.md).

## 3. Trang bị

Chín ô: vũ khí, vũ khí phụ, hộ oản, pháp bảo, mũ, áo, đai, giày, ngọc bội. Túi trang bị chứa 60 món; đầy thì món mới tự thành yêu cốt.

| Loại | Chỉ số chính ở Cực phẩm | Món |
| --- | --- | --- |
| Vũ khí | Công | Sáu món thợ rèn tặng, thêm hai món rơi mỗi loại vũ khí |
| Mũ | Sinh lực +8% | Tuyết Ẩn Đấu Lạp, Huyền Vũ Quan |
| Áo | Thủ +20% | Hàn Tơ Trường Bào, Lang Bì Giáp Y |
| Giày | Tốc chạy +4% | Đạp Tuyết Ngoa, Truy Phong Ngoa |
| Hộ oản | Sát thương đòn thường +8% | Huyền Thiết Hộ Oản, Hổ Văn Hộ Oản |
| Đai | Sinh lực +6% | Thú Văn Yêu Đái, Ngân Hồ Yêu Đái |
| Ngọc bội | Hồi linh lực +15% | Tĩnh Tâm Ngọc Bội, Hàn Ngọc Bội |
| Pháp bảo | Mỗi món một kiểu | Trấn Yêu Tháp (kiến trúc), Túi Càn Khôn (trữ vật), Tu La Diện (mặt nạ), U Minh Nhãn (nhãn hình), Tụ Linh Đăng (hỗ trợ tu luyện), Trấn Hồn Linh (đặc biệt) |

Tên món đều Tự đặt. Sáu nhóm pháp bảo lấy theo tài liệu truyện thầy gửi.

**Nội tại** (14 kiểu, mở từ Thượng phẩm) chạy theo sáu lúc: bạo kích, hạ quái, bị đánh, lướt, tung chiêu hợp, lúc gây sát thương. Hai món cùng nội tại thì lấy món mạnh hơn, không cộng dồn. Chỉ chạy trong thế giới. Số ở `PASSIVES`, `src/data/trang-bi.ts`.

**Tương hợp:** khai ở lò rèn, từ Trung phẩm. Món khai hệ trùng linh căn của mình thì đòn hệ đó mạnh thêm (tới 6% mỗi món ở Cực phẩm) và nội tại mạnh thêm 30%.

**Rơi:** quái thường 2%, tinh anh 20%, trùm 2 món, rương 1 tới 2 món. Yêu cốt: 8%, 1, 4. Tinh thạch: tinh anh 25%, trùm 1, phần lớn hợp linh căn. Linh thạch: 1 tới 3, 8 tới 14, 60 tới 90, rương 40 tới 70. Quái quá thấp so với mình thì không rơi. Vũ khí chỉ rơi loại mình đang dùng.

## 4. Lò rèn (Thạch Đại Ngưu)

| Việc | Tốn | Được |
| --- | --- | --- |
| Cường hóa, tối đa +5 | Yêu cốt 2, 3, 5, 8, 12; linh thạch 10, 20, 35, 55, 80 | Chỉ số chính +8% mỗi bậc, luôn thành công |
| Khai tương hợp | 3 tinh thạch cùng hệ, 60 linh thạch | Như mục 3; khai lại thì đổi hệ |
| Tinh luyện | 5 món cùng phẩm, linh thạch 30, 80, 200 | 1 món phẩm trên cùng loại món chọn đầu; giữ bậc cường hóa cao nhất |
| Phân giải | Món bỏ đi | Yêu cốt 1, 3, 8, 20 theo phẩm, thêm nửa số đã cường hóa |

Trước khi bấm, trang bên phải cho xem chỉ số sau khi rèn. Không có thất bại, không có mất đồ vì xui.

## 5. Tàng Kinh Các và thay chiêu

- Tô Mặc Thư giữ Tàng Kinh Các ở Tuyết Khê Thôn (Tự đặt).
- Từ T33 kệ có thêm vũ kỹ và công pháp mới, xem [39](39-viec-T33-than-thong.md); giá theo [38](38-viec-T32-kinh-te.md), không theo số dưới đây.
- Chép **công pháp**: Hạ phẩm 120, Trung phẩm 360 linh thạch. Bí kíp của trùm và rương bày trên kệ nhưng không bán.
- Chép **sách chiêu trái đại đạo** của vũ khí mình có: 300 linh thạch mỗi quyển. Dùng được khi thuần thục vũ khí tới Tiểu thành. **Chiêu trái đạo chỉ còn 80% sát thương**, ghi rõ trong bảng thuộc tính.
- Trang Vũ kỹ: hai ô chiêu nối của mỗi vũ khí đổi được giữa các chiêu đã học, bằng bấm hoặc kéo thả. Chiêu hợp và chiêu xuất thân không đổi chỗ.

## 6. Bản lưu

`SAVE_VERSION` 6, nâng từ 5 trong `src/save/migrate.ts`. Thêm `coin`, `mat` (yêu cốt, tinh thạch), `gear` (đang mặc, túi), `books`, cách xếp chiêu. Nhân vật cũ nhận lại vũ khí thợ rèn tặng ở phẩm Sơ, không mất gì. Món lạ, số sai trong bản lưu thì bỏ món đó, không làm hỏng cả bản lưu (`src/save/hanh-trang.ts`).

## 7. Mã nằm đâu

| Phần | File |
| --- | --- |
| Dữ liệu | `src/data/pham-cap.ts`, `src/data/trang-bi.ts` |
| Luật | `src/core/pham-cap.ts`, `trang-bi.ts`, `noi-tai.ts`, `roi.ts`, `ren.ts`, `cua-hang.ts` |
| Sách | `src/ui/sach.ts`, `sach-ve.ts`, `sach-mon.ts`, `sach-tip.ts`, `trang-*.ts`, `src/styles/sach.css` |
| Biểu tượng | `cong-cu/hinh/ve_do.py`, gọi từ `dong-goi-atlas.py` |

## 8. Số đo cân bằng

Bạch Hổ, bot Luyện Khí Viên mãn, chơi bằng bot trong `can-bang`:

| Đồ | Biết né, thắng | Trung vị | Không né, thắng |
| --- | --- | --- | --- |
| Không đồ, 36 trận | 78% | 208 giây | 6% |
| Đủ bộ Hạ phẩm, 18 trận | 78% | 194 giây | 0% |
| Đủ bộ Trung phẩm +1, có tương hợp, 18 trận | 83% | 153 giây | 17% |
| Đủ bộ Thượng phẩm +2, có tương hợp, 18 trận | 89% | 119 giây | 44% |

Đồ tốt rút ngắn trận rõ, nhưng không né thì vẫn thua quá nửa. Mười tám trận là ít, chỉ đọc chiều hướng.

## 9. Nghiệm thu

- ✔ Rê chuột vào món thì bảng mở ngay cạnh, không che món, không ra ngoài màn, ở bốn cỡ 1280 × 800, 1366 × 650, 844 × 390, 390 × 844.
- ✔ Mặc, tháo bằng bấm đúp, chuột phải, kéo thả; chỉ số nhân vật đổi theo.
- ✔ Nội tại, tương hợp, cường hóa, tinh luyện, phân giải đúng số ở trên.
- ✔ Chiêu trái đạo chỉ dùng được sau khi có sách, sát thương 80%.
- ✔ Bản lưu 5 nâng lên 6 không mất gì.
- ✔ Ô đồ từ 44 điểm ảnh, chữ từ 13 điểm ảnh, dùng được bằng bàn phím.
- [ ] Thầy chơi thử, duyệt nhịp rơi đồ và giá.

## 10. Để sau

- **Hình nhân vật đổi theo đồ đang mặc** (thầy dặn 24/12). Mỗi món đã có sẵn trường `look`; phần vẽ làm cùng T13 phần B ([29](29-viec-T13-ngoai-hinh.md)).
- Đồ Huyền cấp trở lên: làm khi mở Kim Đan.
- ~~Bán đồ lấy linh thạch~~: đã làm ở [T32](38-viec-T32-kinh-te.md), Đa Bảo Các.
- Kỹ năng bấm của pháp bảo (docs/00, hồi 45 giây).
