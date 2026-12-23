# Nhật ký bàn giao

Mới nhất ở trên. Mẫu:

```
## 2026-12-25, T01, Anti, Chờ duyệt
- Đã làm:
- File chính:
- Kiểm: lệnh nào, kết quả gì. Ô nghiệm thu chưa đạt:
- Tự quyết định:
- Đề xuất, chờ thầy:
```

## 2026-12-23, T13A (vòng sửa ảnh thứ 2), Gemini Neon, Chờ duyệt
- Đã làm:
  1. Hổ tộc nhìn ngang (`yeu_ho`, `r1c0`, `r1c1`, `r1c2`, `r1c5`): thêm `_fix_tiger_side_legs()` trong `cong-cu/hinh/than.py` xóa mảng đen vuông ở ống chân trước (`r1c0`, `r1c5`) và thanh đen mảnh chân sau (`r1c5`), vẽ lại ống chân lông cam có vằn (`#c58345`, `#945332`, `#613629`, `#201d31`) kèm viền tối 1 px liền với bàn chân (lấy màu và nét từ chân sau cùng khung), đồng thời lấp lỗ 1 px chân sau `r1c0` và làm mượt gấu quần giữa hai chân ở `r1c0`, `r1c1`, `r1c2`, `r1c5`.
  2. Màu da `cam_nu` và soi đủ 7 dáng: thêm `sample_skin_ramp()` (ánh xạ theo độ sáng thực giữ nguyên chênh lệch sáng tối) và loang 4-hướng từ màu lõi `loi` trong `region_mask()` / `doi_mau()` + `nhom-mau.json`. Mở rộng dải `da` cho `cam_nu` (`#77768a`, `#a4a1ac`, `#f29474`, `#ffbe91`, `#d2ced0`, `#fff1d7`, `#fffff2`, `vung.da`: `0.15..0.37`, `loi`: `["#ffbe91", "#fff1d7"]`) để mặt đổi đều mượt ở cả 4 màu da mà không chạm mắt, tóc, hoa cài, váy hay tay áo; áp dụng tương tự cho `hiep_khach` (hết chấm xám dưới mắt và hết loang áo lót/ủng trắng), `tuyet_nu` (hết vết xám cằm và hết ố váy trắng, không chạm tóc bạc), `anh_ve` (hết chấm trắng trán `#fffff2`, không chạm băng đô/ủng), `liep_nu` (không chạm trâm cài tóc/cổ tay áo), `nu_tuong` (hết chấm vàng má `#ffdb83`, không chạm mũ/váy) và `vo_tang` (giới hạn `y_den=0.68` giữ sạch xà cạp trắng).
  3. Xà tộc (`yeu_xa`): thêm `viper_top_mask()` vào `clean_viper()` nối áo xanh lục (dùng đúng bảng màu `#81aa45`, `#447040`, `#224435` của chính áo đó) che kín ngực, vai và bắp tay trên ở cả 18 khung trong `cong-cu/hinh/nguon/than/yeu_xa/than.png`, giữ nguyên mặt và bàn tay.
  4. Liệp nữ (`liep_nu`): thêm `paint_hunter_leggings()`, `clean_hunter_cast()`, `clean_hunter_fall()` tô quần bó tối màu (`#545268`, `#38364c`, `#242234`) che kín đùi từ vạt váy xuống tới ống giày ở đủ mọi khung trong `than.png` (18 khung), `cast.png` (6 khung) và `fall.png` (2 khung), giữ nguyên trâm cài tóc, mặt, tay và cổ tay áo trắng; bảng màu quần tách khỏi bảng màu tóc của `liep_nu` nên đổi màu tóc không dính quần.
  5. Chạy lại `python cong-cu/hinh/than.py` xuất đủ `thu-than.png`, `thu-mau.png`, `thu-yeu.png`, `nhom-mau.json` và làm mới `thu-sua.png` phóng to 6× chỉ gồm 4 mục trên (trước = ảnh ở commit `e2e407a`, sau đặt cạnh nhau; mục 2 đủ 4 màu da `cam_nu` kèm `hiep_khach` `mat_ong`/`dong_nau`; mục 1, 3, 4 đủ 3 hướng cùng các khung tiêu biểu `r1c5`, `r0c4`, `cast`, `fall`).
- File chính: `cong-cu/hinh/than.py`, `cong-cu/hinh/nguon/than/yeu_ho/than.png`, `cong-cu/hinh/nguon/than/yeu_xa/than.png`, `cong-cu/hinh/nguon/than/liep_nu/{than,cast,fall}.png`; các ảnh và bảng màu sinh ra trong `cong-cu/hinh/ra/` (`thu-than.png`, `thu-mau.png`, `thu-yeu.png`, `thu-sua.png`, `nhom-mau.json`). Không đụng `src/`, `public/`, `jade-pass/` hay các dáng đã đạt.
- Kiểm:
  - Bảng số điểm ảnh đồ cũ / vùng cần sửa (trước -> sau): `vo_tang` `0 -> 0`, `anh_ve` `227 -> 0`, `cam_nu` `744 -> 0`, `tuyet_nu` `139 -> 0`, `liep_nu` (cung, tên, đùi cả 3 file) `1167 -> 0`, `nu_tuong` `898 -> 0` (`find_dark_rods`: `1 -> 0`), `yeu_ho` `842 -> 0`, `yeu_xa` (hở bụng/vai/ngực cả 18 khung) `588 -> 0`.
  - Kiểm rò màu: `cam_nu` đổi đủ 4 màu da `face_changed=31`, lệch `0` px trên hoa cài, mắt, váy/tay áo; `hiep_khach` đổi đủ 4 màu da `face_changed=21`, lệch `0` px dưới cổ; `liep_nu` đổi màu tóc lệch `0` px trên màu quần bó.
  - Kiểm atlas (`python cong-cu/hinh/dong-goi-atlas.py --ra cong-cu/hinh/ra/kiem-atlas-tmp`): kích thước `(1417, 2048, 4)`, lệch `0` điểm ảnh so với `public/assets/hinh/atlas.png`, `atlas.json` giống hệt (`True`). Đã xóa thư mục tạm.
  - Đã mở xem trực tiếp đủ 4 ảnh nộp (`thu-sua.png`, `thu-than.png`, `thu-mau.png`, `thu-yeu.png`) và các ảnh phóng to kiểm tra đủ 18 khung `yeu_xa`, 26 khung `liep_nu`, 4 khung `yeu_ho` và 7 dáng đổi màu da.
  - `npm.cmd run kiem-tra`: xanh (`tsc --noEmit`, `prettier --check`, 9/9 file, 136/136 bài đạt).
- Tự quyết định:
  - Dùng thêm khóa `"loi"` (danh sách màu lõi da để loang 4-hướng trong vùng `y_tu..y_den`) trong `nhom-mau.json` và `sample_skin_ramp()` ánh xạ theo độ sáng thực để xử lý đồng loạt các điểm sáng/bóng xám và má hồng trên mặt mà không phải sửa tay ảnh gốc `hiep_khach` trong `jade-pass/` và không làm đổi hoa cài/tóc bạc/áo váy; phần B (`src/render/ngoai-hinh.ts`) có thể chép nguyên thuật toán nhẹ này.
  - Tô quần bó tối màu của `liep_nu` bằng bộ màu xám than riêng (`#545268`, `#38364c`, `#242234`) sát tông bộ hình Jade Pass nhưng tách khỏi bảng màu tóc (`#201d31`, `#333049`, `#505069`) để đổi màu tóc không loang xuống quần.
  - Với `yeu_xa`, kéo vải xanh lục che kín từ cổ áo qua vai và bắp tay trên tới sát cổ tay/vòng tay xanh (giữ mặt và bàn tay) để liền mạch thành dáng áo tu sĩ kín đáo; trong `thu-sua.png` bổ sung thêm `yeu_ho r1c5`, `hiep_khach` `mat_ong`/`dong_nau`, `yeu_xa danh (r0c4)`, `liep_nu cast` và `fall` bên cạnh đủ 3 hướng và 4 màu da theo yêu cầu.
- Đề xuất, chờ thầy: xem `cong-cu/hinh/ra/thu-sua.png` cùng 3 ảnh `thu-than.png`, `thu-mau.png`, `thu-yeu.png` để duyệt phần A trước khi sang phần B.

## 2026-12-23, T13A (vòng sửa sau review), Gemini Neon, Chờ duyệt
- Đã làm:
  1. `nu_tuong`: gỡ sạch cán thương tối dọc còn sót tại cột `x=25` ở hướng ngang (`r1c0`, `r1c2`, mở rộng mặt nạ `x=16..25, y=18..58`, bảo toàn áo choàng đỏ sau lưng ở `r2c0..2`); bổ sung hàm kiểm hình dạng `find_dark_rods()` bắt cột/đoạn tối mảnh dài > 8 px nằm ngoài thân (độc lập với màu).
  2. `liep_nu`: phóng to 10× đối chiếu `cast/hunter.png`, `magic/hunter_cast.png` và `magic/hunter_fall.png` xác nhận vật màu cam–kem–xanh ở sau đầu (`y=22..29`) gắn trực tiếp vào búi tóc, xoay theo đầu ở khung trúng đòn (`r1c5`) và tách biệt hoàn toàn với ống tên ngang hông (`y=36..44`) — chắc chắn là **trâm cài tóc / dây buộc búi tóc**, nên giữ nguyên; đồng thời dọn thêm 2 chấm viền cũ còn sót ở `r0c5` và `r1c1`.
  3. `hiep_khach`: bổ sung quy tắc tách vùng `vung` (`toc`: `y_tu=0.0, y_den=0.42`) vào `NHOM_MAU_DANG` (`nhom-mau.json`) và `doi_mau()` trong `than.py` (kèm gộp `#505069` vào `toc` trong vùng đầu) để đổi màu tóc không chạm quần, giày hay viền thân dưới; cũng giới hạn `vung.toc` cho `anh_ve` (`0.0..0.45`) và `cam_nu` (`0.0..0.85`).
  4. `cam_nu`: thu hẹp vùng màu da bằng `vung.da` (`y_tu=0.14, y_den=0.36`, khoảng hở tự nhiên giữa mặt và cổ áo ở `dy=14..15`) trong `nhom-mau.json` và `than.py`, để đổi da sang `dong_nau` chỉ đổi mặt, giữ váy kem và tay áo sạch hoàn toàn.
  5. Yêu hình `xa` (`cast/viper.png` -> `cong-cu/hinh/nguon/than/yeu_xa/than.png`): viết `clean_viper()` vẽ vải áo xanh lục (lấy đúng bảng màu `#224435`, `#447040`, `#81aa45` từ chính áo của hình) che kín phần bụng/eo hở ở cả 18 khung (giữ nguyên bản gốc trong `jade-pass/`).
  6. Yêu hình `ho` (`cast/tiger.png` -> `cong-cu/hinh/nguon/than/yeu_ho/{than,fall}.png`): viết `clean_tiger()` gỡ sạch thanh đao cong và chắn tay xanh ở cả 18 khung, vá lại quần/ống chân ở các khung nhìn ngang (`r1c0`, `r1c1`, `r1c2`, `r1c5`), cập nhật `ve_thu_yeu()` dùng bản đã sửa.
  7. Giữ dòng `__pycache__/` trong `.gitignore` và commit cùng. Xuất lại `thu-than.png`, `thu-mau.png`, `thu-yeu.png`, `nhom-mau.json`, và tạo thêm `cong-cu/hinh/ra/thu-sua.png` (phóng to 4× đặt trước/sau cạnh nhau cho đủ 6 mục).
- File chính: `cong-cu/hinh/than.py`, `cong-cu/hinh/nguon/than/nu_tuong/than.png`, `cong-cu/hinh/nguon/than/liep_nu/than.png`, `cong-cu/hinh/nguon/than/yeu_ho/{than,fall}.png`, `cong-cu/hinh/nguon/than/yeu_xa/than.png`, `.gitignore`; ảnh và bảng màu sinh ra trong `cong-cu/hinh/ra/` (`thu-than.png`, `thu-mau.png`, `thu-yeu.png`, `thu-sua.png`, `nhom-mau.json`).
- Kiểm:
  - Số điểm ảnh đồ cũ / vùng cần sửa (trước -> sau): `vo_tang` `0 -> 0`, `anh_ve` `227 -> 0`, `cam_nu` `744 -> 0`, `tuyet_nu` `139 -> 0`, `liep_nu` `750 -> 0`, `nu_tuong` `898 -> 0`, `yeu_ho` `842 -> 0`, `yeu_xa` `140 -> 0`.
  - Kiểm hình dạng `find_dark_rods()` trên `nu_tuong`: bản cũ (commit `602e670`) bị bắt `1` cột dọc dài 19 px (`r1c0`, `x=25, y=41..59`, 7 điểm nhô mảnh); bản mới = `0` (`than=0, cast=0, fall=0`).
  - Kiểm rò màu: `hiep_khach` đổi đủ 7 màu tóc lệch `0` điểm ảnh dưới cổ (`y > 60`); `cam_nu` đổi đủ 4 màu da lệch `0` điểm ảnh trên váy/áo (`y > 58`).
  - Kiểm atlas (`python cong-cu/hinh/dong-goi-atlas.py --ra cong-cu/hinh/ra/kiem-atlas-tmp`): so từng điểm ảnh với `public/assets/hinh/atlas.png` `(1417, 2048, 4)` lệch `0` điểm ảnh, `atlas.json` giống hệt (`True`). Không sửa file nào trong `src/` hay `public/`.
  - Đã mở xem trực tiếp đủ 18 khung phóng 5× của `nu_tuong`, `liep_nu`, `yeu_xa`, `yeu_ho` và 4 ảnh nộp `thu-than.png`, `thu-mau.png`, `thu-yeu.png`, `thu-sua.png`.
  - `npm.cmd run kiem-tra`: xanh (`tsc --noEmit`, `prettier --check`, 9/9 file, 136/136 bài đạt).
- Tự quyết định:
  - Lưu bản sửa yêu hình vào `cong-cu/hinh/nguon/than/yeu_ho/` và `yeu_xa/` (khớp tên file phần B ở `docs/29`, giữ nguyên `jade-pass/`).
  - Bổ sung trường `"vung"` dùng tỷ lệ chiều cao `y_tu..y_den` trong `nhom-mau.json` để phần B (`src/render/ngoai-hinh.ts`) tái sử dụng trực tiếp.
- Đề xuất, chờ thầy: xem `cong-cu/hinh/ra/thu-sua.png` cùng 3 ảnh `thu-than.png`, `thu-mau.png`, `thu-yeu.png` để duyệt phần A trước khi sang phần B.

## 2026-12-22, T13A, Gemini Neon, Chờ duyệt
- Đã làm:
  - Tách các hàm dùng chung (`L`, `cells`, `cell64`, `cell48`, `held`, `under`, `over`, `fighter`, `hue`, `hero`, `bare`, `s2x`, `rot`, `pad`, `hx`) sang `cong-cu/hinh/chung.py`; `cong-cu/hinh/dong-goi-atlas.py` import lại từ `chung.py` và thêm tham số `--ra <thư mục>` (không có thì ghi vào `public/assets/hinh/` như cũ).
  - Viết `cong-cu/hinh/than.py` gỡ đồ cầm sẵn từ `jade-pass/` sang `cong-cu/hinh/nguon/than/<mã dáng>/{than,cast,fall}.png` (giữ nguyên bản gốc trong `jade-pass/`), lắp đủ 6 vũ khí (`kiem`, `dao`, `thuong`, `quyen`, `cung`, `truong`) trên 3 hướng × 14 khung theo thứ tự `fighter()` với bảng toạ độ tay `TAY` riêng từng dáng (`hiep_khach` giữ nguyên `hero()`), chia nhóm màu `toc`/`ao`/`da` (bỏ `toc` cho `vo_tang`, 8 màu tóc, 8 màu áo có 3 màu đầu khớp Tiên/Ma/Yêu và không dùng `#d8301c`/`#ff5a3a`, 5 màu da) xuất `cong-cu/hinh/ra/nhom-mau.json`, và xuất ba ảnh phóng 3x trên nền `#3a3440` xen nền tuyết từ `public/assets/nen/tuyet.png`: `thu-than.png`, `thu-mau.png`, `thu-yeu.png`.
  - Không sửa `src/`, không sửa `public/`, không làm phần B.
- File chính: `cong-cu/hinh/chung.py`, `cong-cu/hinh/dong-goi-atlas.py`, `cong-cu/hinh/than.py`, `cong-cu/hinh/nguon/than/{vo_tang,anh_ve,cam_nu,tuyet_nu,liep_nu,nu_tuong}/{than,cast,fall}.png`, `docs/08-lo-trinh-backlog.md`; ảnh và bảng màu sinh ra ở `cong-cu/hinh/ra/` (`thu-than.png`, `thu-mau.png`, `thu-yeu.png`, `nhom-mau.json`, nằm trong `.gitignore`).
- Kiểm:
  - Bảng số điểm ảnh đồ cũ còn sót (trước → sau gỡ đồ, kiểm toàn bộ khung của từng dáng):
    - `vo_tang` (Không): `0 -> 0`
    - `anh_ve` (Dao găm): `227 -> 0`
    - `cam_nu` (Đàn): `744 -> 0`
    - `tuyet_nu` (Quạt/phất trần): `139 -> 0`
    - `liep_nu` (Cung, ống tên): `749 -> 0`
    - `nu_tuong` (Thương): `961 -> 0`
  - So atlas (`python cong-cu/hinh/dong-goi-atlas.py --ra cong-cu/hinh/ra/kiem-atlas`): so từng điểm ảnh với `public/assets/hinh/atlas.png` kích thước `(1417, 2048, 4)` lệch `0` điểm ảnh (`ATLAS_PNG_EQUAL: True`), `atlas.json` giống hệt (`ATLAS_JSON_EQUAL: True`). Đã xóa thư mục tạm sau khi so.
  - Đã mở xem trực tiếp ba ảnh `thu-than.png`, `thu-mau.png`, `thu-yeu.png`, năm ảnh phóng 4x trước/sau gỡ đồ và sáu ảnh phóng 6x tay cầm 5 vũ khí ở 3 hướng: đủ ô, không hở lỗ thân, vũ khí bám sát tay ở cả 3 hướng.
  - `npm.cmd run kiem-tra`: xanh (`tsc --noEmit`, `prettier --check`, 9 file, 136/136 bài đạt).
  - Ô nghiệm thu chưa đạt: không (4/4 ô phần A đã đạt).
- Tự quyết định:
  - Trong `cast/frost.png` (`tuyet_nu`), món đồ nhân vật cầm thực tế là quạt giấy trắng (tài liệu `docs/09` gọi tạm là phất trần); đã gỡ sạch toàn bộ quạt và vá ngực/tay áo theo `magic/frost_cast.png` (và `magic/bard_cast.png` cho `cam_nu`).
  - `tuyet_nu` trong ảnh gốc dùng chung dải màu bạc (`#505069`–`#d2ced0`) cho cả tóc và áo; hiện để dải bạc vào nhóm `toc` và dải xanh băng vào nhóm `ao` (không can thiệp mã hóa ẩn vào ảnh gốc). Tương tự, `cam_nu` dùng chung `#ffbe91`/`#fff1d7` cho mặt và vệt sáng tay áo/váy, còn `hiep_khach` dùng chung `#201d31`/`#333049` cho tóc và mảng tối trên quần/ủng (đã bỏ `#505069` khỏi nhóm tóc `hiep_khach` để giảm loang màu sang ống tay/ủng).
  - Yêu hình `ho_ly` (`fox_motion.png`) trong nguồn chỉ có 1 hướng nên hàng `ho_ly` trong `thu-yeu.png` bày các khung đứng/chạy/đánh/ngã cạnh người đứng; `ho` (không có `tiger_cast`, ô niệm chú dùng khung đánh) và `xa` bày đủ 3 hướng + đánh.
- Đề xuất, chờ thầy: mở xem `cong-cu/hinh/ra/thu-than.png`, `thu-mau.png`, `thu-yeu.png` để duyệt dáng, xác nhận giới tính của `anh_ve` và `nu_tuong`, chốt 8 màu tóc / 8 màu áo / 5 màu da (và xem có cần tách riêng bảng màu tóc–áo cho `tuyet_nu` ở phần B không).

## 2026-12-22, kế hoạch ngoại hình, Claude, Chờ duyệt
- Đã làm: thầy Bằng duyệt O01 (đăng nhập thử đạt), Claude gộp vào `main` và push. Thầy chốt: có nhân vật nữ, chọn dáng, màu tóc, áo, da; không chọn khuôn mặt; dáng nữ cầm sẵn đồ thì gỡ ra; Yêu tu chọn bản thể. Ghi vào `docs/09`, viết gói `docs/29` (T13 chia phần A thử hình và phần B làm thật), sửa T06 (luật dung lượng mới, lưu ý máy mới), T07 (xưng hô theo giới), T14 (`{goi}` trong lời thoại), T15, `docs/02`, `docs/23`, xếp lại `docs/08`. Thêm T19 (chiêu riêng từng bản thể). Không đổi code.
- Kiểm: đã mở xem `hero.png` và các bộ `cast/` của Jade Pass. Có sẵn đủ khung động: `bard`, `frost`, `hunter`, `general` (nữ), `monk`, `shade`, `tiger`, `viper`. Chỉ `sage` đang được dùng.
- Tự quyết định: tên 7 dáng và 5 bản thể (Tự đặt, ghi ở 09); luật dung lượng mới trong T06 (đề xuất, chờ thầy); thứ tự T13A → T06 → T13 → T07.
- Đề xuất, chờ thầy: xem ảnh thử của T13A rồi gạch dáng nào không dùng, chốt màu. `anh_ve` và `nu_tuong` cần thầy xác nhận giới khi xem ảnh.

## 2026-12-22, O01 (sửa sau trả lại), Gemini Neon, Chờ duyệt
- Đã làm:
  - `playwright.config.ts`: đặt `VITE_SUPABASE_URL: ''` và `VITE_SUPABASE_KEY: ''` sau `...process.env` trong `webServer.env`, để bài kiểm không dùng dự án Supabase thật từ `.env.local` và các bài cũ (`luu.spec.ts`, `man-hinh.spec.ts`) không kẹt ở màn đăng nhập.
  - `vite.config.ts`: đổi `server.port` thành `5180` và thêm `strictPort: true`.
  - Đổi cổng `5173` thành `5180` trong `README.md` và `docs/01-kien-truc.md`; giữ nguyên sửa đổi cổng của Claude trong `docs/huong-dan/bat-dang-nhap-google.md` và commit chung.
- File chính: `playwright.config.ts`, `vite.config.ts`, `README.md`, `docs/01-kien-truc.md`, `docs/huong-dan/bat-dang-nhap-google.md`.
- Kiểm:
  - `npm.cmd run kiem-tra`: xanh (9 file, 136/136 bài đạt).
  - `npm.cmd run test:hinh` (trên máy đang có `.env.local` thật, dùng `CHROMIUM_PATH` trỏ tới Chrome có sẵn vì bản `chromium_headless_shell-1260` chưa cài): xanh (28 passed, 2 skipped trên mobile như cấu hình cũ).
- Tự quyết định: dùng `CHROMIUM_PATH` trỏ tới Chrome có sẵn khi chạy `test:hinh`, không cài thêm trình duyệt hay sửa mã bài kiểm.
- Đề xuất, chờ thầy: duyệt và gộp nhánh `viec/O01-dang-nhap` vào `main`.

## 2026-12-22, O01, Gemini Neon, Chờ duyệt
- Đã làm:
  - Thêm `@supabase/supabase-js@2.121.0` (MIT, nạp động bằng `import()` khi có cấu hình), đổi `engines.node` thành `>=22` trong `package.json`, sửa `README.md`, cập nhật `docs/06-nguon-va-giay-phep.md`, `GIAY-PHEP-BEN-THU-BA.md`, `<dialog id="cred">`.
  - Tạo `.env.example`, plugin chặn khóa bí mật `sb_secret_` trong `vite.config.ts`, `src/net/config.ts`, `src/net/auth.ts` (`AuthPort`, `createOffAuth`, `createSupabaseAuth` PKCE + chờ 6 giây + xóa `code` khỏi URL + không lộ email), `src/net/fake-auth.ts` (chỉ nạp khi `VITE_GIA_LAP=1`, bị loại khỏi bản phát hành thường).
  - Thêm màn mở đầu `src/ui/login.ts` (`#login` đủ trạng thái `loading`, `guest`, `error`, nhắc mở Chrome/Safari + nút "Chép địa chỉ trang" cho trình duyệt trong Zalo/Facebook/Messenger, tự ẩn ở chế độ `off` và `file://`), thanh tài khoản (`#accountBar` + nút "Đăng xuất") trong `src/ui/saves.ts`, nối vòng đời xác thực trong `src/main.ts`.
  - Viết hướng dẫn từng bước `docs/huong-dan/bat-dang-nhap-google.md`.
- File chính: `.env.example`, `vite.config.ts`, `src/net/config.ts`, `src/net/auth.ts`, `src/net/fake-auth.ts`, `src/ui/login.ts`, `src/ui/saves.ts`, `src/main.ts`, `index.html`, `src/styles/main.css`, `playwright.config.ts`, `cong-cu/test/quy-chuan/kien-truc.test.ts`, `cong-cu/test/luat/dang-nhap.test.ts`, `cong-cu/test/hinh/dang-nhap.spec.ts`, `docs/huong-dan/bat-dang-nhap-google.md`.
- Kiểm:
  - `npm.cmd run kiem-tra`: xanh (9 file, 136 bài kiểm; thêm 10 bài kiểm đăng nhập/chặn `sb_secret_`/loại bỏ `fake-auth` khỏi `dist/` và 1 bài kiểm quy chuẩn chặn `core`, `combat`, `skills` import `net/`).
  - `npm.cmd run build:mot-file`: xanh (`dist/linh-khu-ky.html: 4.86 MB`). Chunk `@supabase/supabase-js` (`dist-sijg6NEf.js`, 224 kB) được tách nạp động.
  - `npm.cmd run test:hinh`: xanh (28 passed, 2 skipped trên mobile như cấu hình cũ). Đã mở xem đủ 12 ảnh `dang-nhap-*.png` ở cả 3 cỡ (`1280×800`, `844×390`, `390×844`).
  - Ô nghiệm thu chưa đạt / chờ thầy thử:
    - Đăng nhập Google thật trên máy thầy (cần thầy tạo dự án Supabase, OAuth Client Google, dán `.env.local` theo `docs/huong-dan/bat-dang-nhap-google.md`).
    - Các ô còn lại (chế độ không cấu hình, reload giữ/xóa phiên giả lập, hủy `access_denied`, quá hạn/mất mạng vào chơi thử, giữ phiên qua trận, chặn `sb_secret_`, màn mở đầu đẹp ở 3 cỡ + bàn phím) đều đạt qua bài kiểm tự động.
- Tự quyết định:
  - Trong bài kiểm `dang-nhap.test.ts`, đổi kiểm `not.toContain('sb_secret_')` trên toàn `dist/` thành kiểm không chứa giá trị khóa giả `sb_secret_bi_mat_123` và regex `/sb_secret_[A-Za-z0-9]{8,}/`, vì chính mã nguồn `@supabase/supabase-js` có chuỗi kiểm `key.startsWith("sb_secret_")`.
  - Ở cỡ ngang `844×390`, chữ trên nút `"Chơi thử không cần tài khoản"` xuống 2 dòng khá sát mép trên/dưới của nút `.big` (vẫn đọc rõ, không đè, không tràn); có thể thêm đệm dọc `#loginBtns .big` ở lần chỉnh giao diện sau nếu thầy muốn.
  - Giữ `src/net/fake-auth.ts` tách riêng và nạp động trong nhánh `if (import.meta.env.VITE_GIA_LAP === '1')` để Vite loại bỏ hoàn toàn khi dựng thường.
- Đề xuất, chờ thầy: làm theo `docs/huong-dan/bat-dang-nhap-google.md` để thử đăng nhập Google thật, rồi duyệt và gộp nhánh `viec/O01-dang-nhap` vào `main`.

## 2026-12-22, kế hoạch thế giới, Claude, Chờ duyệt nội dung
- Đã làm: thầy chốt game là thế giới theo cốt truyện, chọn đại lục nào thì có nhiệm vụ của đại lục đó, khởi đầu trắng tay. Viết lại `docs/08`, `docs/09`; thêm `docs/23` tới `docs/28`; sửa phụ thuộc ở `docs/11`, `12`, `13`, `15`, `16`; ghi chú phải viết lại ở `docs/17` tới `docs/21`.
- Kiểm: chỉ có tài liệu, không đụng `src/`.
- Tự quyết định: ghép 4 vùng cũ với 4 đại lục; tên khu, nhân vật phụ, nhiệm vụ; mọi số ghi "đề xuất".
- Thầy chốt thêm: tên ghi theo truyện, gồm cả "Hoàng Sa Đại Lục".
- Đề xuất, chờ thầy: 5 câu ở mục "Chờ tác giả hoặc thầy" của `docs/09`. Việc kế tiếp cho Anti: O01.

## 2026-12-22, T01 (sửa sau trả lại), Gemini Neon, Chờ duyệt
- Đã làm: sửa đúng 3 lỗi trả lại trên nhánh `viec/T01-luu-tien-trinh`:
  1. Bản lưu hỏng (`src/save/store.ts`, `src/ui/saves.ts`): theo dõi `backedUp` trên trạng thái `corrupt` và `hasCorruptBackup` trên trạng thái `empty`; thêm `discardCorruptSlot()` kiểm chắc `lkk.oX.hong` trùng nguyên văn trước khi xóa `lkk.oX`, chưa sao lưu được thì giữ nguyên `lkk.oX` và nhắc tải bản hỏng về trước; ô trống còn `lkk.oX.hong` vẫn hiện nút "Tải bản hỏng về".
  2. Bàn phím (`src/ui/saves.ts`): `renderSaves(focusTarget)` giữ/trả tiêu điểm đúng nút `(slot, data-act)` sau khi dựng lại (gồm xuất file, tải bản hỏng, nhập file bị từ chối, đóng hộp thoại bằng hủy hoặc `Esc`, hủy hộp chọn file). Ở sự kiện `cancel` của `<input type="file">`, chỉ trả tiêu điểm mà không xóa `pendingImportSlot` để không xung đột khi trình duyệt tự động gán file bằng `setInputFiles`.
  3. Cảnh báo lưu (`src/save/store.ts`): `writeError` tự tắt về `false` khi `setItem` ghi lại thành công và không còn ô nào nằm trong bộ nhớ tạm `memSlots`.
- File chính: `src/save/store.ts`, `src/ui/saves.ts`, `cong-cu/test/luat/luu.test.ts`, `cong-cu/test/hinh/luu.spec.ts`.
- Kiểm:
  - `npm.cmd run kiem-tra`: xanh (8 file, 125 bài kiểm; thêm bài kiểm `discardCorruptSlot` khi chặn chép `.hong`, `hasCorruptBackup`, và `writeError` chỉ tắt khi ghi lại hết ô tạm hoặc sau lỗi `setActiveSlot`).
  - `npm.cmd run test:hinh`: xanh (19 passed, 2 skipped trên mobile; thêm kiểm 3 lỗi trên trình duyệt thật). Đã mở xem lại 3 ảnh `chon-o-luu.png` (`1280×800`, `844×390`, `390×844`) bình thường, không vỡ bố cục.
  - Lưu ý: sau lần sửa cuối chỉ thay đổi selector `#saveDlg` trong `cong-cu/test/hinh/luu.spec.ts`, đã chạy lại `prettier --check` và `npm.cmd run test:hinh` xanh; `npm.cmd run kiem-tra` đã xanh ngay trước đó khi `src/` không đổi nữa.
- Tự quyết định: không sửa `docs/00` tới `docs/09`; `docs/08-lo-trinh-backlog.md` giữ trạng thái **Chờ duyệt**.
- Đề xuất, chờ thầy: duyệt và gộp nhánh `viec/T01-luu-tien-trinh` vào `main`.

## 2026-12-22, T01, Gemini Neon, Chờ duyệt
- Đã làm: thêm lớp lưu tiến trình 3 ô (`lkk.o1`, `lkk.o2`, `lkk.o3`, `lkk.dang`), kiểm khuôn chặt (`Object.hasOwn`, số lượng, trùng lặp, số hữu hạn không âm), nâng bản lưu theo từng bậc `n -> n+1`, chuyển khóa `lkk` cũ vào ô trống đầu tiên (giữ nguyên khi đầy 3 ô), sao lưu bản hỏng sang `lkk.oX.hong`, chặn ghi đè khi lỗi bộ nhớ nhưng vẫn chơi và xuất được file tạm, tự lưu (hết trận, đổi build gộp 0,5 giây, `visibilitychange`/`pagehide`), đếm `bossKills` tách khỏi trận thắng, `playSeconds` chỉ cộng trong trận/luyện công và không tính lúc tạm dừng, màn chọn ô lưu ở đầu game + nút "Đổi ô lưu" trong màn tạo nhân vật, hộp thoại `<dialog id="saveDlg">` cho xóa và ghi đè khi nhập file.
- File chính: `src/save/schema.ts`, `src/save/migrate.ts`, `src/save/store.ts`, `src/ui/saves.ts`, `src/ui/menu.ts`, `src/ui/screens.ts`, `src/core/state.ts`, `src/core/damage.ts`, `src/render/view.ts`, `src/main.ts`, `src/types.ts`, `index.html`, `src/styles/main.css`, `cong-cu/test/quy-chuan/kien-truc.test.ts`, `cong-cu/test/luat/luu.test.ts`, `cong-cu/test/hinh/man-hinh.spec.ts`, `cong-cu/test/hinh/luu.spec.ts`.
- Kiểm:
  - `npm.cmd run kiem-tra`: xanh (8 file, 124 bài kiểm; gồm 12 bài luật lưu/bossKills và 7 bài quy chuẩn kiến trúc mới chặn `core`, `combat`, `skills` import `save/`).
  - `npm.cmd run test:hinh`: xanh (18 passed, 2 skipped trên mobile như cấu hình cũ). Đã mở xem đủ 9 ảnh chụp trong `test-results/` ở cả 3 cỡ (`1280×800`, `844×390`, `390×844`) và tinh chỉnh CSS để màn chọn ô ở `844×390` vừa khít một khung hình.
  - `npm.cmd run build`: xanh (chạy trực tiếp trước khi chỉnh CSS và chạy lại tự động trong `webServer` của Playwright).
  - Ô nghiệm thu: tất cả 9/9 ô đạt (kiểm bằng `luu.test.ts` và `luu.spec.ts`). Chơi tay trực tiếp trên trình duyệt người dùng và điện thoại thật: chưa chạy.
- Tự quyết định:
  - Dùng `'error' in res` để thu hẹp kiểu union do `tsconfig.json` đang để `strict: false`, đảm bảo không dùng `any`.
  - Khi bấm "Bỏ, chơi mới" trên bản lưu hỏng, chỉ xóa `lkk.oX`, vẫn giữ lại bản sao lỗi `lkk.oX.hong` để người chơi có thể lấy lại nếu cần.
  - Trên `dien-thoai-doc` (`390×844`), ảnh `trong-tran.png` cho thấy nút `Âm: bật` hơi đè mép phải thanh máu `#hp` (lỗi có sẵn trước T01, chưa sửa để giữ đúng phạm vi).
- Đề xuất, chờ thầy:
  - Thêm lớp `save/` vào sơ đồ kiến trúc và thêm luật "`core`, `combat`, `skills` không import `save/`" vào `docs/01-kien-truc.md`.
  - Xem xét sửa vị trí `#top` / `#bars` ở cỡ dọc `390×844` trong một việc giao diện riêng.
  - Duyệt và gộp nhánh `viec/T01-luu-tien-trinh` vào `main`.

## 2026-12-22, kế hoạch online, Claude, Chờ duyệt
- Đã làm: thầy Bằng quyết định làm online trước. Viết `docs/13`, gói việc O01 tới O09 (`docs/14` tới `docs/22`), xếp lại backlog, sửa `docs/00`, `01`, `11`, `12`, `AGENTS.md` cho khớp. Không đổi code.
- Kiểm: SQL trong gói O02, O03, O08 chạy trên Postgres trong bộ nhớ với lược đồ `auth` giả, thử quyền bằng nhiều tài khoản. Chưa chạy trên Supabase thật. Lõi chạy bằng Node thuần, 12 trận xen kẽ khớp chạy riêng.
- Tự quyết định: giữ chế độ chơi thử không cần tài khoản; bỏ chợ giữa người chơi vì Điều 57 Nghị định 147/2024; T02, T03 đợi O08.
- Đề xuất, chờ thầy: số liệu đánh chung trong O05; nơi đặt trang và máy chủ; hỏi người rành luật về bản thử kín.

## 2026-12-22, khí tức và hư ảnh rồng, Claude, Chờ duyệt
- Đã làm: khi giao chiến có khí tức quanh chân và 2 tới 3 hư ảnh rồng bay vòng, màu và vụn khí theo linh căn. Ra chiêu thì rồng bung rộng, bay nhanh. Hết quái thì tắt dần.
- File chính: `src/render/aura.ts`, `src/data/aura.ts`, `cong-cu/hinh/rong.py`.
- Chỉ là hình, không đổi sát thương.
- Đề xuất, chờ thầy: thêm mục khí tức vào `docs/02` (rồng mờ tối đa 0,7 lúc thường, phía trước nhạt hơn phía sau, luôn bay cùng chiều); thêm nút tắt rồng vào T04.

## 2026-12-22, tách dự án, Claude, Chờ duyệt
- Đã làm: tách bản thử một file thành dự án TypeScript, chia theo lớp. Viết quy chuẩn, bài kiểm, công cụ tạo hình, gói việc T01 tới T03.
- Kiểm: so bản tách với bản thử ở 6 bộ nhân vật, mỗi bộ 70 giây, cùng hạt ngẫu nhiên, vị trí, sinh lực và số quái khớp hoàn toàn. Chụp màn hình ở 3 cỡ.
- Sửa kèm: câu mô tả Yêu tu ghi 10 giây trong khi chiêu là 9 giây.
- Chưa kiểm: điện thoại thật, Safari, máy cấu hình thấp. Phông chữ Google chưa xem được trên máy dựng.
- Đề xuất: duyệt thứ tự trong backlog, cập nhật phần chiêu thức của tài liệu thiết kế gốc theo hệ khí ấn.
