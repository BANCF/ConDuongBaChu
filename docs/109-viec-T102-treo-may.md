# T102: Treo máy ngồi thiền

Thầy giao: "thêm chức năng treo máy, ngồi thiền hấp thụ linh khí tăng tu vi, nhưng không vượt trội quá, cân bằng".

## Chơi thế nào

- Ngồi thiền (ô hoa sen, phím V) như cũ. Đan điền còn linh khí thì luyện linh khí đó trước, nhanh như cũ. **Đan điền cạn thì hấp thu thẳng linh khí đất trời**, chậm mà đều.
- Dưới chỗ ngồi có một dòng nhỏ: ngồi bao lâu, được bao nhiêu tu vi. Rê vào ô hoa sen thấy hôm nay còn bao nhiêu giờ đủ nhịp.
- **Rời máy vẫn tính**: ẩn tab, khóa màn hình, tắt hẳn game lúc đang ngồi thì coi như bế quan. Quay lại hiện "Xuất quan", số giờ và tu vi được. Ẩn tab thì quay lại vẫn đang ngồi.
- Bị đánh, bước đi, ra chiêu thì đứt như cũ. Không tự đánh quái.

## Con số (`src/data/treo-may.ts`)

Mốc so là người cùng cảnh giới đang đi săn: 27 con cùng kỳ mỗi phút (bot đo 23/12).

| Luật | Số |
|---|---|
| Nhịp ở nơi linh khí vừa | 10% đi săn, nhân với phần của bậc: 0,45 0,6 0,75 0,95 1,2 1,5 1,75 2 (T109) |
| Nơi đậm, linh tuyền, công pháp, linh thú | lấy căn bậc hai rồi chặn trong 0,5 tới 1,8, nên cao nhất 8% đi săn ở Luyện Khí, 36% ở Độ Kiếp |
| Giờ đủ nhịp | 6 giờ mỗi ngày, sau đó còn một phần năm |
| Một lần bế quan | tính nhiều nhất 10 giờ |

Một đêm tám tiếng so với cả bậc, ở nơi vừa:

| Bậc | Đi săn hết bậc | Tu vi mỗi phút, sơ kỳ tới viên mãn | Treo một đêm được | Trước T109 |
|---|---|---|---|---|
| Luyện Khí | 34 phút | 4,1 tới 5,5 | 51% | 51% |
| Trúc Cơ | 45 phút | 9,7 tới 13 | 51% | 51% |
| Kim Đan | 57 phút | 23 tới 31 | 50% | 50% |
| Nguyên Anh | 74 phút | 54 tới 73 | 49% | 46% |
| Hóa Thần | 97 phút | 125 tới 170 | 48% | 40% |
| Luyện Hư | 126 phút | 289 tới 393 | 46% | 30% |
| Hợp Thể | 164 phút | 624 tới 848 | 41% | 23% |
| Độ Kiếp | 213 phút | 1.316 tới 1.790 | 36% | 18% |

Treo chỉ cho tu vi (công pháp đang chạy lên theo như mọi tu vi khác). Linh thạch, đồ rơi, Yêu đan, thuần thục vũ khí đều phải đi săn; đầy tu vi ở Viên mãn thì đứng yên, vẫn phải tự lên Vấn Kiếp Đài. Người chỉ treo máy lên bậc với tay không, đánh không lại quái cùng bậc.

## T109: tu vi càng cao ngồi càng mạnh

Thầy nhắc: "tốc độ ngồi thiền phải mạnh lên theo tu vi chứ". Trước đó tu vi mỗi giây có tăng theo cảnh giới, nhưng tu vi cần để lên bậc tăng nhanh hơn (2,4 lần mỗi bậc so với 1,85 lần), nên càng lên cao ngồi thiền càng thấy yếu, mà màn hình cũng không có con số nào để thấy là nhanh lên.

- Phần của bậc nay tăng đều từ Luyện Khí tới Độ Kiếp. Ba bậc đầu giữ nguyên, Độ Kiếp nhanh gấp đôi trước.
- Dòng dưới chỗ ngồi thêm tu vi mỗi phút, rê vào ô hoa sen cũng thấy. Đây là nhịp thật lúc đó: hết giờ đủ nhịp thì tụt, tới linh tuyền thì tăng.
- Cảnh giới càng cao, dải linh khí xoáy vào người càng dày và sáng hơn một chút.
- Vẫn thua đi săn: treo trọn một ngày ở nơi vừa chưa đầy một bậc và chưa bằng hai giờ đi săn.

Hai luật cân bằng trong bài kiểm đổi theo lời thầy: trần so với đi săn từ 18% lên 36%; mốc "một ngày dưới một giờ rưỡi đi săn" thành "dưới hai giờ và chưa đầy một bậc". Sàn của "một đêm" siết lên từ 15% thành 35% bậc.

## Bản lưu 24

`progress.treo = { ngay, dung, moc }`: ngày của sổ, số giây đủ nhịp đã dùng, mốc giờ cuối còn đang thiền (0 là không thiền). Bản 23 nâng lên có sổ trống.

Vặn đồng hồ lùi: giữ sổ cũ, mốc ở tương lai thì không được gì. Vặn tới từng ngày thì vẫn ăn được phần của ngày đó, như Phúc lợi; chặn hẳn phải nhờ giờ máy chủ, để cho phần chơi mạng.

## Đổi so với trước

Ô hoa sen nay luôn hiện khi chỗ đứng yên ổn. Trước đây chỉ hiện khi có linh khí để luyện.

## Kiểm

`cong-cu/test/luat/treo-may.test.ts` (luật và cân bằng), `cong-cu/test/hinh/tu-vi.spec.ts` (ba cỡ màn hình).
