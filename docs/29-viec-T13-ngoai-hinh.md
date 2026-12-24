# T13: ngoại hình nhân vật

Phần A làm được ngay, không cần việc nào xong trước. Phần B cần T06 xong trước, vì cả hai đổi bản lưu và màn tạo nhân vật. Đọc mục "Ngoại hình và bản thể" ở [09](09-noi-dung-truyen.md) và [02](02-chuan-my-thuat.md).

Thầy Bằng chốt ngày 22/12/2026: có nam và nữ; chọn dáng, màu tóc, màu áo, màu da; không chọn khuôn mặt; dáng nữ đang cầm đồ thì gỡ ra; Yêu tu chọn bản thể.

## Phần A: thử hình, dừng chờ thầy duyệt

Luật ở [02](02-chuan-my-thuat.md): hình mới phải ghép thử cạnh hình đang có và chờ duyệt. Phần này chỉ làm công cụ và ảnh, **không sửa `src/`, không sửa `public/`**.

| Kết quả nộp | Đặt ở | Quy cách |
| --- | --- | --- |
| Bản đã gỡ đồ | `cong-cu/hinh/nguon/than/<mã dáng>/` | Chép từ Jade Pass rồi sửa. Giữ nguyên bản gốc trong `jade-pass/` |
| Hàm dùng chung | `cong-cu/hinh/chung.py` | Chuyển `L`, `cells`, `cell64`, `cell48`, `held`, `under`, `over`, `fighter`, `hue` ra đây. `dong-goi-atlas.py` chạy ngay khi bị import nên không import nó; nó import lại từ `chung.py` |
| Công cụ dựng thân | `cong-cu/hinh/than.py` | Dùng hàm của `chung.py`, không chép lại |
| Ảnh dáng | `cong-cu/hinh/ra/thu-than.png` | Xem dưới |
| Ảnh màu | `cong-cu/hinh/ra/thu-mau.png` | Xem dưới |
| Ảnh yêu hình | `cong-cu/hinh/ra/thu-yeu.png` | Xem dưới |

**Gỡ đồ cầm sẵn.** Bảy dáng và đồ phải gỡ ở bảng trong [09](09-noi-dung-truyen.md).

- Xóa điểm ảnh của đồ trong mọi khung: đứng, đi, đánh, niệm chú (`magic/<tên>_cast.png`), ngã (`magic/<tên>_fall.png`).
- Chỗ đồ che mất thân (tay, vạt áo) thì tô lại bằng màu của chính phần thân kề bên, theo đúng nét viền tối của bộ hình. Không để lỗ trong suốt giữa người.
- Được sửa tay từng điểm ảnh trong `nguon/than/`, hoặc viết hàm gỡ như `bare()` và phần lọc màu trong `sage()`. Cách nào cũng phải chạy lại ra đúng ảnh.
- Hổ có `tiger_fall` mà không có `tiger_cast`. Ô niệm chú của yêu hình hổ thì dùng khung đánh.

**Cầm vũ khí.** Mỗi dáng phải cầm được đủ 6 vũ khí (`kiem`, `dao`, `thuong`, `quyen`, `cung`, `truong`), 3 hướng, đúng 14 khung theo thứ tự của `fighter()`, để `heroFrame` trong `src/render/hero-pose.ts` không phải đổi cách đếm khung. Điểm cầm và góc chỉnh bằng bảng số cho từng dáng, như bảng `P` trong `sage()`. `hiep_khach` giữ nguyên cách dựng hiện tại của `hero()`.

**Màu.** Chia điểm ảnh của mỗi dáng thành ba nhóm: tóc, áo, da. Mỗi nhóm là một dải màu đậm nhạt. Đổi màu thì thay cả dải, giữ chênh lệch sáng tối, để nét vẽ không bị bệt. Công cụ xuất bảng nhóm màu của từng dáng ra `cong-cu/hinh/ra/nhom-mau.json`, phần B dùng lại.

- Đề xuất 8 màu tóc, 8 màu áo, 5 màu da. Màu đầu của mỗi danh sách là màu gốc của dáng.
- Ba màu áo đầu tiên trùng màu theo xuất thân hiện nay (Tiên tu, Ma tu, Yêu tu), để nhân vật cũ giữ đúng màu.
- Không dùng `#d8301c` và `#ff5a3a` cho áo: đó là màu vùng sắp bị quái đánh.
- `vo_tang` đầu trọc: bỏ nhóm tóc.

**Ba ảnh nộp.** Phóng đúng 3 lần, nền xám `#3a3440` và nền tuyết lấy từ `tuyet.png`, mỗi ô có chữ ghi mã.

1. `thu-than.png`: mỗi dáng một hàng. Đứng 3 hướng, một khung đi, một khung đánh với `kiem`, `cung`, `truong`, `quyen`, một khung ngã. Hàng đầu là `hiep_khach` hiện tại để so.
2. `thu-mau.png`: `cam_nu` và `hiep_khach`, mỗi dáng đủ 8 màu tóc, 8 màu áo, 5 màu da (đổi từng nhóm một, hai nhóm kia giữ màu gốc).
3. `thu-yeu.png`: yêu hình hồ ly, hổ, rắn, 3 hướng, cạnh người đứng.

**Nghiệm thu phần A**

- [ ] Ba ảnh mở ra xem được, đủ ô.
- [ ] Không còn điểm ảnh nào của đồ cũ: công cụ in số điểm ảnh còn mang màu đặc trưng của từng món đồ, phải là 0. Ghi bảng số vào log.
- [ ] Phóng 6 lần xem tay cầm vũ khí ở 3 hướng: vũ khí dính tay, không trôi giữa khung.
- [ ] Sau khi tách `chung.py`, thêm cho `dong-goi-atlas.py` tham số `--ra <thư mục>` (không có thì ghi vào `public/assets/hinh/` như cũ), chạy ra thư mục tạm và so với `public/assets/hinh/atlas.png` theo từng điểm ảnh (không so byte của file PNG): giống hệt. Không chép đè vào `public/`. `git status` không có file nào trong `src/` hay `public/` bị đổi.

Xong thì ghi `HANDOFF-LOG.md`, trạng thái "Chờ duyệt", dừng lại. Thầy xem ảnh, gạch dáng nào không dùng và chốt màu, rồi mới làm phần B.

## Phần B: làm thật

Cần T06 xong và phần A được duyệt.

Thầy dặn 24/12/2026: **hình nhân vật phải đổi theo trang bị đang mặc**. Từ T31, mỗi món ở `src/data/trang-bi.ts` có trường `look` ghi mã hình khi mặc; món đang mặc đọc ở `prog.gear.eq`. Phần B vẽ các mã đó và ghép vào thân.

| Kết quả nộp | Đặt ở | Quy cách |
| --- | --- | --- |
| Dữ liệu | `src/data/ngoai-hinh.ts` | Dáng, màu tóc, màu áo, màu da, bản thể. Tên hiện lấy đúng [09](09-noi-dung-truyen.md) |
| Kiểu | `src/types.ts` | `Look`, `BeastId`, thêm vào `Build` |
| Hình thân | `public/assets/hinh/than/<mã>.png`, `.json` | Mỗi dáng một file, xuất từ `than.py` |
| Ảnh xem trước | `public/assets/hinh/than/xem.png` | Đứng 3 hướng của mọi dáng, cho màn tạo nhân vật |
| Đổi màu lúc chạy | `src/render/ngoai-hinh.ts` | Hàm thuần nhận điểm ảnh và `Look`, trả điểm ảnh đã đổi |
| Nạp và đổi khung | `src/main.ts`, `src/render/scene.ts`, `src/render/hero-pose.ts` |  |
| Màn tạo nhân vật | `src/ui/menu.ts`, `index.html`, `main.css` |  |
| Yêu hình | `src/render/hero.ts`, `src/core/step.ts` | Theo bản thể |
| Lưu | `src/save/schema.ts`, `migrate.ts` | `version` kế tiếp (T31 đã dùng 6, T32 dùng 7) |
| Bài kiểm | `cong-cu/test/luat/ngoai-hinh.test.ts`, `cong-cu/test/hinh/ngoai-hinh.spec.ts` |  |

### Dữ liệu và bản lưu

```ts
type BodyId = 'hiep_khach' | 'vo_tang' | 'anh_ve' | 'cam_nu' | 'tuyet_nu' | 'liep_nu' | 'nu_tuong';
type BeastId = 'ho_ly' | 'ho' | 'xa' | 'ung' | 'quy';
interface Look {
  sex: 'nam' | 'nu';
  body: BodyId;
  hair: number; // vị trí trong danh sách màu tóc
  cloth: number; // màu áo
  skin: number; // màu da
}
interface Build {
  // các trường cũ giữ nguyên
  look: Look;
  beast?: BeastId; // chỉ có khi org == 'yeu'
}
```

- Dáng phải cùng giới với `sex`. Số màu phải nằm trong danh sách. Bản thể khóa thì không chọn được. `validateBuild` chặn hết các trường hợp sai, vì sau này máy chủ nhận `Build` từ người chơi (O02).
- Nâng bản lưu từ `version` 4 lên 5: nhân vật cũ nhận `hiep_khach`, nam, màu áo theo xuất thân cũ, tóc và da màu gốc. Yêu tu cũ nhận `ho_ly`. **Nhân vật cũ phải trông y như trước.**
- Dáng bị thầy gạch ở phần A thì không có trong `BodyId`.

### Hình lúc chạy

- Bỏ các khung `h/<vũ khí>/<xuất thân>/...` khỏi `atlas.png`. Thân nhân vật chuyển sang `hinh/than/`, mỗi dáng một file dưới 400 KB.
- Chỉ nạp dáng đang dùng. Đổi màu một lần khi vào game, ra một bộ khung mới, cất lại theo `Look`. Giữ tối đa 8 bộ cùng lúc, bộ cũ nhất bị giải phóng (để sau này nhiều người chơi cùng khu).
- Chỉ `main.ts` và `render/scene.ts` được gọi Phaser, như [01](01-kien-truc.md). Hàm đổi màu trong `render/ngoai-hinh.ts` không gọi Phaser, nên chạy được trong bài kiểm.
- Yêu hình: `ho_ly` dùng `m/fox` như hiện nay; `ho` dùng khung của `cast/tiger`, `xa` dùng `cast/viper`, đều nằm trong file thân riêng `than/yeu_ho.png`, `than/yeu_xa.png`. Yêu hình không đổi màu theo `Look`.

### Màn tạo nhân vật

- Thêm phần "Ngoại hình": hai nút Nam, Nữ; ô dáng có ảnh; ô màu tóc, áo, da; nút "Ngẫu nhiên"; khung xem trước tự xoay 3 hướng, mỗi hướng 1,2 giây, bấm vào thì đổi hướng ngay.
- Đổi giới thì chọn dáng đầu tiên của giới đó, giữ màu đang chọn nếu dáng mới có nhóm màu đó.
- Chọn Yêu tu thì hiện thêm hàng "Bản thể". Ưng tộc, Quy tộc mờ đi, ghi "Sắp có", không bấm được.
- Ô màu có tên màu cho trình đọc màn hình. Dùng được chỉ bằng bàn phím.
- Ba cỡ màn hình của [03](03-chuan-giao-dien.md) phải vừa. Không vừa một màn thì chia hai bước: "Căn cơ" (đại lục, xuất thân, đại đạo, linh căn) và "Ngoại hình", có nút quay lại.
- Màn chọn ô lưu hiện thêm hình nhỏ của nhân vật trong mỗi ô.

### Đã làm thế nào (24/12/2026)

- **Ghép lúc chạy, một tấm hình cho mỗi nhân vật.** `cong-cu/hinh/xuat_than.py` xuất mỗi dáng một file 64 × 64 mỗi khung, nửa dưới là mặt nạ chia nhóm: tóc, áo, áo phụ, da mặt, giày, bàn tay, đai, váy lót. `src/render/ngoai-hinh.ts` đổi màu từng nhóm, đặt vũ khí bằng phép xoay giống hệt công cụ Python, rồi thêm mũ, vai giáp, ngọc bội, túi, mặt nạ. `src/render/than-nhan-vat.ts` ghép lại khi đổi đồ hay đổi màu, đưa cho Phaser thành texture `n`; khung tên `h/<ô cầm>/<hướng>/<khung>`, ô cầm 0 là tay không, 1 và 2 là hai vũ khí.
- **Đồ mặc hiện lên người:** bảng `WEAR` ở `src/data/ngoai-hinh.ts`, khóa là trường `look` của món. Áo nhuộm cả bộ và viền, giáp có vai lông sói, giày và đai nhuộm nhóm của mình, hộ oản là vòng quanh cổ tay, quyền sáo nhuộm bàn tay, vũ khí lấy đúng hình của món đang cầm. Trấn Yêu Tháp, U Minh Nhãn, Tụ Linh Đăng, Trấn Hồn Linh không đeo trên người nên không hiện. Ảnh vệ, cầm nữ, tuyết nữ giấu tay nên không thấy hộ oản và quyền sáo.
- **Thêm món mới:** đặt `look`, thêm một dòng vào `WEAR`; cần hình rời thì vẽ trong `do_mac.py` rồi chạy `xuat_than.py`. Bài `luat/ngoai-hinh` bắt món nào thiếu.
- **Tùy chọn** "Đồ mặc hiện trên người" trong Cài đặt: Đủ bộ, Ẩn mũ, Chỉ vũ khí (thấy đúng màu áo đã chọn lúc tạo).
- **Khác với dự kiến ở trên:** nạp cả bảy dáng lúc mở game vì tổng chỉ khoảng 370 KB, đỡ phải chờ khi có người chơi khác; không cần file `xem.png` vì ảnh ở màn tạo cũng ghép lúc chạy; yêu thân người hổ, người rắn nằm trong `atlas.png` (`y/ho`, `y/xa`); màn tạo giữ một trang cuộn, không chia hai bước.
- Nhân vật cũ: khung ghép lệch atlas cũ nhiều nhất 4 điểm ảnh; riêng Ma tu và Yêu tu cũ thì vũ khí giờ giữ màu thật, trước bị nhuộm theo áo.
- Atlas giảm từ 2,6 MB xuống 2,2 MB, còn 971 khung.

### Nghiệm thu phần B

- [ ] Tạo nhân vật nữ, mỗi dáng một lần, vào thế giới: thấy đúng dáng, đúng màu ở 3 hướng, khi chạy, đánh, ngã. Ảnh chụp ở 3 cỡ màn hình.
- [ ] Đủ 6 vũ khí trên mọi dáng: chạy bài kiểm "mọi chiêu của mọi vũ khí vẽ được" của `man-hinh.spec.ts` lần lượt với từng dáng.
- [ ] Bản lưu `version` 4 mở được. Chụp nhân vật cũ trước và sau khi nâng: lệch dưới 1% số điểm ảnh.
- [ ] Yêu tu ba bản thể mở được hóa hình ra đúng yêu hình. Bản lưu có `ung` hay `quy` thì bị từ chối như mã lạ.
- [ ] `validateBuild` từ chối: dáng khác giới, số màu ngoài danh sách, `beast` khi không phải Yêu tu.
- [ ] Đổi qua lại 8 kiểu `Look` khác nhau 20 lần: bộ nhớ hình không tăng dần. Ghi số đo.
- [ ] `npm run can-bang` ra đúng bảng số cũ: ngoại hình không đổi chỉ số.
- [ ] `npm run kiem-tra` và `npm run test:hinh` xanh, đã mở ảnh ra xem.

## Ngoài phạm vi

- Bộ chiêu riêng cho từng bản thể: việc T19, xem [44](44-viec-T19-yeu-than.md).
- Đổi ngoại hình sau khi đã tạo nhân vật, chân dung, chọn khuôn mặt.
- Hình cho Ưng tộc, Quy tộc, và yêu hình đủ hai giới.
- Thêm `look` vào dữ liệu trên mạng: O02 làm, dùng đúng kiểu `Look` ở trên.
