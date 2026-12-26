# 63. Việc T56: Trang bị Địa, Thiên, Linh cấp

**Trạng thái: đợt 1 chờ thầy duyệt (26/12/2026), Antigravity làm, Claude giao và kiểm. Đợt 2 ở [77](77-viec-T56-dot-2-vu-ky.md), [78](78-viec-T56-cong-phap-cao.md); đợt 3 ở [85](85-viec-T56-ky-tran.md).** Thầy giao: "các trang bị, vũ khí, vũ kỹ, công pháp đều đang là hoàng cấp luyện khí, bán thêm các thể loại của các cấp đi, càng nhiều càng đặc sắc. Sức mạnh và tiêu hao cũng phải phù hợp với cấp độ."

Ba đợt: (1) trang bị, (2) vũ kỹ và công pháp, (3) kỳ trân cho vòng quay. File này nói đợt 1.

## 1. Số liệu

| Cấp | Hoàng | Huyền | Địa | Thiên | Linh |
| --- | --- | --- | --- | --- | --- |
| Hệ số `suc` | 1 | 1,3 | 1,6 | 1,9 | 2,2 |
| Lực công của vũ khí Cực phẩm | .10 | .13 | .16 | .19 | .22 |

- Mỗi cấp 32 món: 12 vũ khí (mỗi loại hai món), 12 món mặc, 8 pháp bảo. Dữ liệu ở `src/data/trang-bi-dia.ts`, `-thien.ts`, `-linh.ts`. Tên đã dò với truyện, không trùng vật có chủ.
- Dòng phụ của món từ Địa cấp trở lên nhân `suc[cấp] / suc[Huyền]`. Món Hoàng, Huyền giữ số cũ, bản lưu cũ không đổi.
- **Đồ thấp cấp hơn cảnh giới:** như cũ, mỗi cấp thấp hơn còn một nửa.
- **Đồ cao cấp hơn cảnh giới** (mới): cầm được, nhưng chỉ phát huy tới sức của cấp mình cộng thêm 8% mỗi cấp vượt: `suc[cấp của người] / suc[cấp của món] × (1 + 0,08 × số cấp vượt)`. Lên cảnh giới thì món tự mở ra hết sức. Nhờ vậy mua sớm vẫn đáng tiền mà không phá trận đấu.
- Giá theo quy chuẩn sẵn có ở docs/38: mỗi cấp gấp bốn.

## 2. Nội tại theo khuôn

96 món có 96 nội tại. Mỗi nội tại khai một `khuon` trong dữ liệu, phần đánh và vẽ nằm ở `src/core/noi-tai-cap.ts`, mỗi khuôn một hàm.

| `k` | Lúc chạy làm gì | Tham số |
| --- | --- | --- |
| `roi` | `n` vật rơi từ trời xuống quanh mục tiêu, mỗi vật gây `v` công trong bán kính `r` | n, r, h |
| `xich` | chuyền qua `n` quái gần, mỗi bước xa nhất `r`, mỗi con chịu `v` công | n, r, h |
| `vung` | vùng dưới đất bán kính `r` tồn tại `l` giây, `n` nhịp chia đều, mỗi nhịp `v` công | n, r, l, h |
| `song` | `n` vòng sóng lan từ người (lúc `bao` thì từ mục tiêu) tới `r`, mỗi vòng `v` công, mỗi con một lần một vòng | n, r, h |
| `lao` | `n` vật lao thẳng tới `r`, xòe đều trong góc `goc` độ quanh hướng nhìn (360 là tỏa tròn), trúng con nào `v` công, mỗi con tối đa hai lần một lượt | n, r, goc, h |
| `bay` | `n` vật tự tìm quái gần, `v` công mỗi vật | n, h |
| `quay` | `n` vật xoay quanh người ở bán kính `r` trong `l` giây, chạm quái gây `v` công, cùng một con cách nhau 0,5 giây | n, r, l, h |
| `no` | nổ bán kính `r`, `v` công; `cho` là số giây chờ trước khi nổ tại chỗ cũ | r, cho, h |
| `hut` | kéo quái thường và tinh anh trong `r` về giữa trong 0,5 giây rồi nổ `v` công; trùm không bị kéo, vẫn chịu nổ | r, h |
| `khien` | khiên bằng `v` sinh lực trong `l` giây (`addShield`) | l |
| `giam` | đòn phải chịu giảm `v` trong `l` giây, dùng chung sổ với Kim Giáp Hộ (lấy mức cao hơn) | l |
| `hoi` | hồi `v` sinh lực chia đều trong `l` giây | l |
| `linh` | hồi `v` linh lực ngay (`napLinh`) | |
| `tang` | sát thương tăng `v` trong `l` giây, chồng tới `n` tầng | n, l |
| `nhanh` | tốc chạy tăng `v` trong `l` giây | l |
| `an` | dấu trên quái `l` giây, nó nhận thêm `v` sát thương; nhiều dấu thì lấy dấu mạnh nhất, không cộng | l, h |
| `neu` | sát thương tăng `v` khi đúng điều kiện: `xa` (quá 96), `gan` (dưới 40), `dayMau` (trên 80%), `yeuMau` (dưới 30%), `minhYeu` (mình dưới 40%), `trum` (tinh anh và trùm), `dot` (đang cháy) | neu |

`tt` là thứ kèm theo: `choang` (giây), `cham` (giây), `dot` (giây), `day` (lực đẩy). `he` là hệ, quyết định màu và tiếng. `h` là vật vẽ. Nội tại không để lại ấn và không kích phản ứng (`NT`).

## 3. Cửa hàng

- Đa Bảo Các: trên lưới hàng vũ khí và lưới hàng đồ mặc có một hàng thẻ cấp: Hoàng, Huyền, Địa, Thiên, Linh. Mở ra ở cấp hợp với mình. Cấp nào cũng xem và mua được.
- Món vượt cảnh giới có dòng: "Vượt cảnh giới: hiện phát huy N%".
- Quầy quý: thêm một món trấn quầy, cao hơn cảnh giới một cấp, Thượng phẩm, giá gấp rưỡi.
- Quái, rương, trùm rơi đồ đúng cấp cảnh giới của chúng.

## 4. Hình

Tranh nét cao vẽ theo tờ (h1 tới h6), `cong-cu/hinh/dong_vat.py` đóng vào `vat.webp`, `ve_cap.py` thu thành hình ô đồ điểm ảnh cho atlas. Món chưa có tranh tạm mượn hình Huyền cấp đổi màu.

## 5. Bài kiểm

- **Bài kiểm luật mới (`cong-cu/test/luat/cap-cao.test.ts`):** kiểm đủ 32 món mỗi cấp (Địa, Thiên, Linh), mỗi loại vũ khí 2 món, mọi món đều mạnh hơn món cấp dưới cùng ô và cùng chỉ số chính; cả 96 nội tại kích đúng khuôn, có nét vẽ trên màn và giữ đúng giây nghỉ; chưa có mục tiêu thì không tính giây nghỉ; khuôn hút không kéo trùm nhưng vẫn gây nổ lên trùm; công thức `capFit` vượt cấp và hệ số dòng phụ từ Địa cấp trở lên; mua đồ Hạ phẩm mọi cấp, món trấn quầy giá gấp rưỡi và cấp cao nhất không có món trấn quầy.
- **Bài kiểm hình mới (`cong-cu/test/hinh/cap-cao.spec.ts`):** chụp Đa Bảo Các ở ba cỡ màn (1280x800, 1280x720, 844x390) với hàng thẻ cấp Địa, Thiên, Linh (nút cao ít nhất 44px, chữ từ 13px, hiện dòng vượt cảnh giới, kiểm bố cục sạch) và chụp 12 nội tại tiêu biểu đang chạy.
- **Cập nhật bài kiểm cũ theo luật mới ở mục 1 và 3:**
  - `cong-cu/test/luat/huyen-cap.test.ts`: `gearCapAt` cho cảnh giới `[1, 2, 3, 4, 5, 8]` đổi từ `[0, 0, 1, 1, 1, 1]` sang `[0, 0, 1, 1, 2, 4]` vì nay đã có Địa, Thiên, Linh cấp; kiểm quầy quý ở Luyện Khí và Kim Đan cho phép đúng 1 món trấn quầy cấp trên.
  - `cong-cu/test/luat/quay-quy.test.ts`: quầy quý có `QUAY.mon + 1` món ở các cấp dưới Linh cấp (gồm 1 món trấn quầy cấp trên, giá tính theo `rarePrice`).
  - `cong-cu/test/luat/trang-bi.test.ts`: `capFit(4, 1)` đổi từ `1` sang `(1 / 1,3) * 1,08` theo công thức đồ vượt cảnh giới ở mục 1.
  - `cong-cu/test/hinh/lo-ren.spec.ts`: số ô quầy quý ở Luyện Khí đổi từ 12/11 sang 13/12 do có thêm 1 món trấn quầy cấp trên.

- `cong-cu/test/quy-chuan/trang-bi.test.ts`: trần 25% của chỉ số chính là trần cho Hoàng, Huyền cấp. Từ Địa cấp trần nhân theo `suc[cấp] / suc[Huyền]`, vì theo bảng ở mục 1 món Linh cấp phải hơn món Huyền cấp cùng ô; giữ trần cũ thì cấp cao không còn ý nghĩa.
- **Claude kiểm thêm:** 96 hình ô đồ không được trùng nhau (đổi sắc theo từng món trong `ve_cap.py`), 30 vũ khí mới có hình cầm trên tay (`than/do.png`).

## 6. Còn lại

Không còn. Vũ kỹ, công pháp ở đợt 2; kỳ trân và tranh riêng cho 48 món Thiên, Linh cấp ở đợt 3 (26/12/2026).
