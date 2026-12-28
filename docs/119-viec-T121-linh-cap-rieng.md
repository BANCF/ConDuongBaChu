# Việc T121: Sáu thần thông Linh cấp, mỗi quyển một dáng riêng

Gỡ lỗi đốm trúng đòn lóa trắng lặp cục xoáy vàng của hệ kim, làm gọn dấu choáng trên đầu quái, và dựng lại phần hình cho sáu thần thông Linh cấp (đã hoàn tất cả vòng 1 và vòng 2). Toàn bộ sát thương, tầm, hồi chiêu, điều kiện chạy, số tia, choáng và khiên giữ nguyên như bản cũ (chỉ căn lại mốc gây sát thương tối đa 0,15 giây cho khớp nhịp hình). Khi tắt lớp nét cao (`net.bat()` là `false`), cả sáu quyển vẫn vẽ đủ ba nhịp qua `gfx`.

## Phần A: Đốm trúng đòn dùng chung và dấu choáng trên đầu quái

- Sửa `noTrung`, `burstFx` cỡ nhỏ (`r * sc <= 28`), `hitFoe` và `net.veVfx` (`trung`, `bao_kich`) để đốm trên thân quái nhỏ gọn (bán kính tối đa 14 tới 16 đơn vị), tan dưới 0,25 giây, không dùng tranh xoáy trắng vàng `kim/no` và không mở vòng sóng đè che bầy quái.
- Giảm độ lóa của vòng hiện chiêu lúc đổi công pháp (`flourish`) và đổi bảy đốm bay quanh người của `tinh_ha` thành sao bốn cánh lam tím gọn nhẹ.
- **Vòng 2 (dấu choáng):** 3 tới 5 chấm vàng mờ xếp hàng trên đầu mỗi quái trúng đòn là do `veTrangThaiQuai` trong `src/render/quai-xac.ts` vẽ 3 đốm `KieuDenLua.DEN` cỡ lớn (bán kính 8 tới 11) xoay ngang khi `e.stun > 0`. Đã thay bằng một dấu sao choáng nhỏ sắc nét có viền đậm sát ngay đầu quái.
- **Vòng 2 (`catDuoi` trên shader `FS_ANH`):** Hỗ trợ làm mờ dần phần đáy hư ảnh (`catDuoi`) mà không đổi đường vẽ cũ của các chiêu khác, dùng để làm tan chân pháp tướng vào sương vàng và cắt bỏ vòng sáng tròn dưới cổ tay bàn tay Phật.

## Phần B: Ba nhịp Tụ, Bung, Dư chấn của sáu thần thông

Phần vẽ được tách ra ba file gọn dưới 600 dòng: `src/skills/than-thong-linh-ve.ts`, `src/skills/than-thong-linh-ve-2.ts`, `src/skills/than-thong-linh-ve-3.ts`.

### 1. Nhất Niệm Khai Thiên (`khai_thien`)

- **Tụ (0,00 tới 0,50 giây):** Trời dịu tối, một đường sáng vàng trắng mảnh sắc lẹm vạch chéo xuyên suốt màn hình.
- **Bung (0,50 tới 1,34 giây):** Mở đầu bằng khoảnh khắc 0,115 giây lõi trắng sắc rạch xuyên suốt màn hình, rồi hai mép rách gãy khúc so le tách rộng để lộ khe tối sâu ở giữa (nửa trên tối mực u huyền, nửa dưới vàng hổ phách); đất hai bên nứt gãy trượt lệch nhau theo đường chéo, không có cục nổ tròn.
- **Dư chấn (1,34 tới 2,44 giây):** Hai làn sáng tối dạt ra hai bên, vết sẹo trời khép mảnh lại, các khe nứt đất trượt lệch đỏ vàng rồi nguội dần.

### 2. Kiếp Lôi Diệt Thế (`thanh_tieu_loi_dien`)

- **Tụ (0,00 tới 0,32 giây):** Xoáy mây đen tím nằm ngang hội tụ trên cao phía trên bầy quái, kèm các tia hồ quang chạy quanh mắt xoáy.
- **Bung (0,32 tới 1,10 giây):** Nhiều tia sét tím phân nhánh từ xoáy mây giáng lần lượt xuống từng mục tiêu theo thứ tự từ ngoài vào trong; tia cuối cùng bện ba thân lớn nhất giáng vào tâm bầy.
- **Dư chấn (1,10 tới 2,00 giây):** Mây đen tan dần trên cao, mặt đất hằn lại mạng vết cháy đen hình nhánh cây ánh tím rồi mờ đi.

### 3. Quần Tinh Hộ Mệnh (`tinh_ha`)

- **Tụ (0,00 tới 0,32 giây):** Nền tinh vân thu nhỏ và mờ hẳn làm nền sâu phía sau để chòm bảy ngôi sao Bắc Đẩu đúng dáng cái gáo (lõi trắng sáng rõ, nét nối mảnh lam tím) nổi bật trên đầu nhân vật.
- **Bung (0,24 tới 1,64 giây):** Từng ngôi sao rời chòm lao chéo xuống to và sắc rõ với đuôi sao băng dài thuôn (lõi trắng mảnh, thân lam tím rực), sao thứ bảy to nhất, chạm đất chỉ tóe sao gọn. Một dải màu lam tím sao trời duy nhất, không băng, không cột vàng, không vòng sét tím.
- **Dư chấn (1,64 tới 2,68 giây):** Bảy điểm sao chạm đất nối nhau thành đồ hình sao trên mặt đất cùng bụi sao bay lên rồi tan.

### 4. Hàn Tủy Nguyệt Vực (`han_tuy_nguyet_dien`)

- **Tụ (0,00 tới 0,38 giây):** Vầng trăng lớn mờ nhuộm lam nhạt hiện sau lưng nhân vật, sương lạnh bò sát mặt đất tỏa sáu luồng quanh chân mà vẫn để rỗng tâm quanh nhân vật.
- **Bung (0,38 tới 0,78 giây):** Sương đất kết thành sáu cánh hoa băng cong nhọn có gân sương, từng con quái bị khóa tại chỗ trong lồng tinh thể băng đa giác sắc cạnh rồi vỡ bung thành mảnh băng.
- **Dư chấn (0,78 tới 1,86 giây):** Mảnh băng văng sắc, vầng trăng mờ và sáu cánh hoa băng sát đất nhạt dần tới khi tan hết.

### 5. Kim Ô Phần Không (`kim_o_huy_dien`)

- **Tụ (0,00 tới 0,34 giây):** Chim lửa Kim Ô hiện trọn hình ở góc sân nghiêng mình lấy đà, hai luồng gió lửa mềm vút ra phía trước báo đường bay chéo.
- **Bung (0,34 tới 0,90 giây):** Chim nối liền không đứt nhịp sang pha lao chéo, nghiêng mình bổ nhào theo góc bay kèm hai bóng mờ lửa phía sau và dải lửa cong mềm nối liền vào đầu cánh (đã bỏ các que thẳng rời và bỏ ba chân mảnh nửa vời); bầy quái trúng đòn bốc các lưỡi lửa cong mềm tự nhiên dọc vệt bay.
- **Dư chấn (0,90 tới 1,94 giây):** Vệt cháy thuôn đầu uốn lượn trên đất còn lưỡi lửa thấp, khói tro và ngọn lửa cong trên thân quái tàn dần.

### 6. Hạo Kim Lưỡng Chưởng (`hao_kim_phap_kinh`)

- **Tụ (0,00 tới 0,40 giây):** Pháp tướng vàng nhiều tay nâng cao hẳn sau lưng nhân vật (trọn vầng quang, đầu, thân và sáu tay nằm trên đầu người, phần chân tan mềm vào sương vàng), hai bàn tay vàng khổng lồ đã cắt bỏ vòng sáng dưới cổ tay mở rộng hai bên bầy quái.
- **Bung (0,40 tới 0,90 giây):** Hai bàn tay nghiêng mạnh khép như vỗ ép vào chỗ bầy quái (không phủ thân nhân vật, giữ khép gọn 0,12 giây), tạo khe chấn dọc sắc cạnh và hai sóng áp lực bật ngang, không dùng cục xoáy vàng tròn.
- **Dư chấn (0,90 tới 2,00 giây):** Mặt đất hằn đôi vết miết đất đầu thuôn tự nhiên (thay thanh vàng kẻ thước) gặp khe nứt dọc ở giữa, pháp tướng và bụi vàng tan dần.

## Số đo trước và sau

Mục tiêu:
- Đo bằng `node kiem-anti.mjs phim`: trắng cả khung dưới 6%, quanh nhân vật dưới 30%, khung người bị che trên 30% bằng 0.
- Đo bằng `node kiem-anti.mjs hinh linh-cap-rieng` (trên cảnh sạch không cột sáng đột phá và không vòng đổi công pháp): ở khung thân nhân vật (48 x 74 px, ngoài nhịp khép 0,2 giây của hai bàn tay và lúc chim bay ngang), ít nhất 60% điểm ảnh lệch dưới 60 mức sáng so với ảnh không chiêu.

| Mã thần thông | Tên chiêu | Trắng trước (cả khung / quanh người) | Trắng sau (cả khung / quanh người) | Khung bị che > 30% | Độ rõ thân nhân vật (Tụ / Bung / Dư chấn) |
| --- | --- | --- | --- | --- | --- |
| `khai_thien` | Nhất Niệm Khai Thiên | 30% / 97% | 0.1% / 1% | 0 / 15 | 81.5% / 82.2% / 81.6% |
| `thanh_tieu_loi_dien` | Kiếp Lôi Diệt Thế | 19% / 97% | 0.0% / 0% | 0 / 15 | 99.5% / 98.7% / 94.1% |
| `tinh_ha` | Quần Tinh Hộ Mệnh | 23% / 98% | 0.2% / 2% | 0 / 20 | 99.1% / 94.0% / 96.6% |
| `han_tuy_nguyet_dien` | Hàn Tủy Nguyệt Vực | 16% / 97% | 0.0% / 1% | 0 / 15 | 75.7% / 85.5% / 83.4% |
| `kim_o_huy_dien` | Kim Ô Phần Không | 10% / 79% | 0.0% / 0% | 0 / 15 | 98.3% / 96.8% / 98.3% |
| `hao_kim_phap_kinh` | Hạo Kim Lưỡng Chưởng | 16% / 98% | 0.0% / 0% | 0 / 20 | 99.5% / 97.7% / 93.3% |

## Ghi chú tài nguyên hình

Toàn bộ sáu quyển đều dùng tranh và hư ảnh sẵn có trong kho (không thêm file hình mới). Nếu đợt sau muốn nâng thêm độ riêng của hai dáng đặc thù, có thể vẽ bổ sung: 1 ô hư ảnh Tam Túc Kim Ô dang cánh bổ nhào (256 x 256, WebP nền trong suốt) và 1 ô bàn tay Phật nhìn nghiêng khép ngang (256 x 256, WebP nền trong suốt, không vòng sáng dưới cổ tay).
