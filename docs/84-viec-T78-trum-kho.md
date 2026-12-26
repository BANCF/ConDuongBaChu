# 84. Việc T78: trùm khó hẳn, thắng nhờ tay nghề

Thầy giao 26/12/2026: "tất cả boss khó hẳn lên, khả năng thắng chỉ tầm 4/8, phải có kỹ năng người chơi chứ không phải lấy đồ ra đè người".

## 1. Luật mới

Áp cho bốn linh thú, mười sáu chúa vùng và bảy trùm bí cảnh. Số nằm ở `TRUM` (`src/data/canh-gioi.ts`), luật ở `src/core/uy-trum.ts`.

- **Trùm khinh đồ.** Phần công, thủ, sinh lực do trang bị và đan dược cộng thêm chỉ còn tác dụng ít trước trùm (số mũ 0,25: đồ làm công gấp đôi thì trước trùm chỉ còn hơn 1,19 lần). Phần do cảnh giới, đại đạo, linh căn vẫn đủ. Ngoài bãi đồ vẫn mạnh như cũ, nên săn đồ vẫn đáng công lúc cày.
- **Đòn báo trước nặng hơn.** Một đòn nặng nhất lấy 42% sinh lực đầy (trước 35%).
- **Trúng liền thì đau dần.** Trúng thêm một đòn báo trước trong vòng 12 giây thì đòn sau nặng thêm 25%, cộng tối đa ba lần. Đang đầy sinh lực thì không gục vì đúng một đòn (trần 80%). Đây là chỗ phân biệt người né với người đứng ì.
- **Bình nhạt dần.** Uống bình liền nhau trong một trận trùm thì mỗi bình bớt 20% dược lực, đáy là 20%. Nghỉ uống 90 giây thì đủ lại. Trên đầu nhân vật hiện "dược lực còn 80%".
- Trùm không yếu đi sau khi người chơi gục (T54 giữ nguyên).

Vấn Tâm Tháp giữ như cũ: sức bóng đã tính theo sức người leo, và tháp là thang đo cho người có đồ.

## 2. Chiêu mới, chiêu sửa

- **Băng Tinh Thủ Vệ**: đập sàn dày hơn (3,8 giây một lần, trước 5). Ai đứng ngoài tầm đập thì băng trồi lên dưới chân, hai chỗ, nửa máu sau ba chỗ. Trước đây đứng xa bắn thì không sợ gì.
- **Kiếm Hồn cổ**: phóng kiếm 3,2 giây một lần (trước 4,2).
- **Cốt Kình Hồn**: người đứng sát thì nó cắn quét một quạt trước mặt; lao dày hơn, làn rộng hơn, choáng ngắn hơn.
- **Hỏa Linh**: đốm lửa đã dập thì lần tách sau không hiện lại, để người đánh gần không phải dập mãi ba đốm. Có 13 giây để dập (trước 10).
- **Tinh Dực Nga Mẫu**: thêm đòn lao và đòn rơi theo chân, bớt đòn hoa; bộ cũ né quá dễ.
- Vòng đập của Thủ Vệ nay nằm trong danh sách vùng đỏ chung như mọi trùm khác.

## 3. Số đo

Máy đánh biết chờ vùng đỏ nổ xong mới vào, biết uống bình. "Né khá" là để ý tám phần mười vùng đỏ, "né vụng" sáu phần mười. "Chuẩn bị" là bộ Trung phẩm +3, 5 Hồi Xuân; "cày kỹ" là bộ Thượng phẩm +5, 10 Hồi Xuân.

| Linh thú | Chuẩn bị, né khá | Cày kỹ, né khá | Cày kỹ, né vụng | Cày kỹ, đứng ì |
| --- | --- | --- | --- | --- |
| Hàn Uyên Bạch Hổ | 28% | 50% | 28% | 0% |
| Thanh Lam Thương Long | 44% | 61% | 17% | 0% |
| Xích Sa Chu Tước | 50% | 72% | 28% | 0% |
| Thương Lãng Huyền Vũ | 44% | 72% | 28% | 0% |

Mười sáu chúa vùng, 24 trận mỗi con, chuẩn bị và né khá (cày kỹ mà đứng ì: con nào cũng 0%):

| Chúa vùng | Thắng |
| --- | --- |
| Vong Nguyệt Quỷ Vương | 42% |
| Xích Diễm Cự Nhân | 58% |
| Lôi Minh Chương Vương | 42% |
| Băng Phong Thành Chủ | 54% |
| Vong Xuyên Đà Công | 54% |
| Lưu Ly Kính Vương | 58% |
| Mê Vụ Thụ Vương | 63% |
| Thiên Ti Thù Mẫu | 50% |
| Xích Lân Xà Hậu | 42% |
| Lục Tý Thạch Tướng | 46% |
| Bách Vĩ Diên Vương | 58% |
| Thủ Điện Ngọc Tướng | 42% |
| Tuyết Vực Hồ Vương | 33% |
| Trấn Lộ Cốt Soái | 38% |
| Cửu Khúc Lôi Man | 46% |
| Tinh Dực Nga Mẫu | 42% |

| Bí cảnh | Chuẩn bị, né khá | Chuẩn bị, đứng ì |
| --- | --- | --- |
| Băng Tinh Quật | 5/8 | 0/8 |
| Tuyết Vực Kiếm Trủng | 4/8 | 0/8 |
| Vạn Đằng Mê Lộ | 5/8 | 0/8 |
| Sa Táng Địa Cung | 6/8 | 2/8 |
| Hỏa Linh Hạp | 5/8 | 1/8 |
| Thận Lâu Hải Cung | 4/8 | 0/8 |
| Cự Kình Cốt Động | 5/8 | 2/8 |

Huyết Nguyệt Lâm không có trùm, giữ như cũ. Trận thắng linh thú dài chừng hai tới ba phút.

## 4. Bài kiểm đổi khung, và vì sao

Luật đổi theo lời thầy, không phải đổi cho xanh:

- `can-bang/trum-chuan-bi`: khung cũ là "cày kỹ thì thắng ít nhất 65% dù né vụng", trái hẳn luật mới. Khung mới: chuẩn bị và né khá thắng 27 tới 67%; cày kỹ mà đứng ì tối đa 12,5%, né vụng dưới 50%; cày kỹ và né khá tối đa 80%.
- `can-bang/bach-ho`, `linh-thu`: khung thắng 50 (45) tới 95% thành 25 tới 75%.
- `can-bang/sau-vu-khi`: đo người né khá thay vì né vụng, vì né vụng thì món nào cũng gần 0%.
- `can-bang/trum-vung`, `trum-vung-cao` (mới): đủ mười sáu chúa vùng, né khá thắng 30 tới 76%, cày kỹ mà đứng ì tối đa 17%.
- `can-bang/bi-canh-moi`: gộp cả Băng Tinh Quật và Tuyết Vực Kiếm Trủng (thay `bi-canh.test.ts`, `kiem-trung.test.ts`). Khung: né khá thắng 3 tới 6 trên 8, đứng ì không hơn người biết né. Máy đánh cũ bấm phím H để uống bình mà phím ấy chỉ chạy qua bàn phím thật, nên xưa nay nó chưa uống được bình nào và số đo cũ thấp hơn thật.
- `can-bang/vung-truc-co`, `vung-hau-ky`, `vung-kim-dan`, `vung-nguyen-anh`: chúa vùng được phép trụ tới 4 phút 30 giây.
- `luat/chua-vung`, `dai-luc`, `can-vu-khi`: trần một đòn 35% thành 42%, trúng liền 80%.
- `luat/uy-trum` (mới): từng luật ở mục 1.

## 5. Còn yếu

- Bí cảnh chỉ đo bốn lối tu, mỗi lối hai lượt, nên may rủi còn lệch chừng một tới hai trận trên tám.
- Người máy là người máy: thầy chơi thử thấy con nào quá tay hay còn dễ thì chỉnh riêng `hpMul`, `atMul` của con đó ở `src/data/quai*.ts`.
