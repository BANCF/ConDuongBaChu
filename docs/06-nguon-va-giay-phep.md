# Sổ nguồn và giấy phép

Mọi file trong `public/assets/` phải có tên ở đây ✔. Không có dòng thì không được đưa vào game.

## Hình

| File | Từ đâu | Giấy phép |
| --- | --- | --- |
| `atlas.png`, `atlas.json` | Đóng gói từ [Jade Pass](https://github.com/Wanghl-WHU/JadePass-Godot), bản `902be87` ngày 18/12/2026: ghép vũ khí vào tay, đổi màu theo xuất thân và 8 linh căn; quái và trùm từ `jade-pass/wild/` (`bard3`..`bard5`, `wildA2`..`wildA5`, `wildB0`..`wildB2`, `wildB4`, `wildB5`, `lords0`..`lords4`) và `lion_motion`, `fox_motion`, `demon_motion`, `jiangshi_motion` (bản Sương Nha Lang Vương đổi màu + phóng 1,5× từ `wild/bard3`, bản Hàn Uyên Bạch Hổ phóng 1,5× từ `wild/lords2` bằng `s2x`); nhà, quầy chợ, sân khấu, chòi canh và công trình làng từ `jade-pass/town/` (`home`, `hut`, `inn`, `smith`, `barn`, `tavern`, `teahouse`, `stable`, `awning`, `cloth`, `fish`, `food`, `stage`, `lookout`, `fort`, `wall`, ...) và `jade-pass/village/` (`dock`, `sign`, `well`, `plank`, `basket`, `bench`, `cart`, `hay`, `mill`, `table`, `wheel`, ...); 16 dân làng từ `jade-pass/locals/` (`n/0`..`n/15`) và 25 thú từ `jade-pass/spirits/` (`s/0`..`s/24`). Mũi tên, tia đâm, quầng sáng, bóng do `dong-goi-atlas.py` tự vẽ. Hư ảnh rồng và khí tức do `rong.py` tự vẽ. Biểu tượng trang bị, pháp bảo, nguyên liệu của T31 do `ve_do.py` tự vẽ, một số món đổi màu từ biểu tượng Jade Pass. T32: bốn viên linh thạch do `ve_do.py` tự vẽ; `n/16` đổi màu từ `locals/6`, `p/tdabao` đổi màu mái từ `town/tavern`; biểu tượng tạp vật lấy từ `jade-pass/stock/` và `trophies/`. T24: Thương Long, Chu Tước, Huyền Vũ phóng 1,6× từ `jade-pass/wild/lords0`, `lords1`, `lords3`; cổ thụ, cột đá, xương rồng, dừa, thuyền, xác thuyền, san hô, lưới do `ve_vat.py` tự vẽ; T03: cổng Vấn Kiếp Đài, trụ dẫn lôi do `ve_vat.py` tự vẽ; T35: nấm lớn, tháp băng, hải đăng, trụ Kim Ô, xương rồng khổng lồ, tường thành dọc do `ve_mo_rong.py` tự vẽ; T19: linh hồ ba đuôi và sáu đuôi, cửu vĩ hư ảnh, vuốt hổ, mãng xà, rắn linh khí, khói độc (`y/...`) do `ve_yeu.py` tự vẽ; các vật đuôi `_nho`, `_reu`, `_dam`, `_cat`, `_den`, `_bien` là hình Jade Pass ở `flora/`, `mountain/`, `town/` thu nhỏ hoặc nhuộm màu | MIT, bắt buộc kèm thông báo bản quyền |
| `tuyet.png`, `truc.png`, `viem.png`, `dao.png` | Tự sinh bằng `cong-cu/hinh/tao-nen.py` | Của dự án |
| `tuyet.nuoc.bin`, `truc.nuoc.bin`, `viem.nuoc.bin`, `dao.nuoc.bin` | Mặt nạ ô nước, cùng công cụ | Của dự án |
| `bt_thon.png`, `bt_nguyen.png`, `bt_dong.png`, `bt_nhai.png` | Nền bốn khu Băng Thiên, tự sinh bằng `cong-cu/hinh/tao-nen.py` | Của dự án |
| `bt_thon.nuoc.bin`, `bt_nguyen.nuoc.bin`, `bt_dong.nuoc.bin`, `bt_nhai.nuoc.bin` | Mặt nạ ô nước và vực bốn khu Băng Thiên, cùng công cụ | Của dự án |
| `bc_bang_tinh.png`, `bc_bang_tinh.nuoc.bin` | Nền và mặt nạ vực của bí cảnh Băng Tinh Quật (T28), tự sinh bằng `cong-cu/hinh/tao-nen.py` | Của dự án |
| `vfx.png`, `vfx.json` | Hiệu ứng chiêu T23: 33 hiệu ứng từ [PVFX Foundry](https://nerijs.itch.io/pvfx-foundry) của nerijs, bản 1.4.0 tải ngày 24/12/2026 (gốc chép ở `cong-cu/hinh/nguon/pvfx/` kèm `LICENSE.txt`). `cong-cu/hinh/dong-goi-vfx.py` đổi sang ảnh xám rồi game tô màu theo 8 linh căn | CC0, ghi tên tác giả ở phần ghi công cho đẹp, không bắt buộc |
| `bt_lam.png`, `bt_lam.nuoc.bin` | Nền và mặt nạ lỗ nước của khu phụ Hàn Vụ Lâm (T24), tự sinh bằng `cong-cu/hinh/tao-nen.py` | Của dự án |
| `bc_kiem_trung.png`, `bc_kiem_trung.nuoc.bin` | Nền và mặt nạ vực của bí cảnh Tuyết Vực Kiếm Trủng (T24), tự sinh bằng `cong-cu/hinh/tao-nen.py` | Của dự án |
| `un_trai.png`, `un_moc.png`, `un_dam.png`, `un_truc.png`, `un_chieu.png` | Nền bốn khu và khu phụ của đại lục U Nguyên (T24 đợt 1), tự sinh bằng `cong-cu/hinh/khu_moi.py` với mô tả ở `khu_u_nguyen.py` | Của dự án |
| `un_trai.nuoc.bin`, `un_moc.nuoc.bin`, `un_dam.nuoc.bin`, `un_truc.nuoc.bin`, `un_chieu.nuoc.bin` | Mặt nạ ô nước của năm khu U Nguyên, cùng công cụ | Của dự án |
| `hs_tran.png`, `hs_coc.png`, `hs_thanh.png`, `hs_dai.png`, `hs_thach.png` | Nền bốn khu và khu phụ của Hoàng Sa Đại Lục (T24 đợt 2), tự sinh bằng `cong-cu/hinh/khu_moi.py` với mô tả ở `khu_hoang_sa.py` | Của dự án |
| `hs_tran.nuoc.bin`, `hs_coc.nuoc.bin`, `hs_thanh.nuoc.bin`, `hs_dai.nuoc.bin`, `hs_thach.nuoc.bin` | Mặt nạ nước và dung nham của năm khu Hoàng Sa, cùng công cụ | Của dự án |
| `hc_thon.png`, `hc_van.png`, `hc_loan.png`, `hc_tieu.png`, `hc_dao.png` | Nền bốn khu và khu phụ của Hải Châu Đại Lục (T24 đợt 3), tự sinh bằng `cong-cu/hinh/khu_moi.py` với mô tả ở `khu_hai_chau.py` | Của dự án |
| `hc_thon.nuoc.bin`, `hc_van.nuoc.bin`, `hc_loan.nuoc.bin`, `hc_tieu.nuoc.bin`, `hc_dao.nuoc.bin` | Mặt nạ biển và dung nham của năm khu Hải Châu, cùng công cụ | Của dự án |
| `bc_van_dang.png`, `bc_huyet_nguyet.png`, `bc_sa_tang.png`, `bc_hoa_linh.png`, `bc_than_lau.png`, `bc_cu_kinh.png` | Nền sáu bí cảnh của U Nguyên, Hoàng Sa, Hải Châu (T28), tự sinh bằng `cong-cu/hinh/khu_moi.py` với mô tả ở `khu_bi_canh.py` | Của dự án |
| `bc_van_dang.nuoc.bin`, `bc_huyet_nguyet.nuoc.bin`, `bc_sa_tang.nuoc.bin`, `bc_hoa_linh.nuoc.bin`, `bc_than_lau.nuoc.bin`, `bc_cu_kinh.nuoc.bin` | Mặt nạ nước, vách và dung nham của sáu bí cảnh, cùng công cụ | Của dự án |
| Trùm và vật của sáu bí cảnh trong `atlas.png` | Đằng Yêu, Hỏa Linh, Cốt Kình, Ảnh Long, Thi Vương, phiến đá, linh quả, xương sườn, bọt khí: tự vẽ bằng `cong-cu/hinh/ve_trum.py` | Của dự án |
| `van_kiep.png`, `van_kiep.nuoc.bin` | Nền và mặt nạ vực của Vấn Kiếp Đài (T03), bốn đại lục dùng chung, tự sinh bằng `cong-cu/hinh/khu_kiep.py` | Của dự án |
| `bt_thanh.png`, `bt_linh.png`, `bt_ho.png`, `un_thanh.png`, `un_co.png`, `un_tu.png`, `hs_kim.png`, `hs_cot.png`, `hs_hiep.png`, `hc_thanh.png`, `hc_san.png`, `hc_loi.png` | Nền bốn thành lớn và tám khu Trúc Cơ (T35), tự sinh bằng `cong-cu/hinh/khu_moi.py` với mô tả ở `khu_mo_rong.py`, `khu_thanh.py` | Của dự án |
| `bt_thanh.nuoc.bin`, `bt_linh.nuoc.bin`, `bt_ho.nuoc.bin`, `un_thanh.nuoc.bin`, `un_co.nuoc.bin`, `un_tu.nuoc.bin`, `hs_kim.nuoc.bin`, `hs_cot.nuoc.bin`, `hs_hiep.nuoc.bin`, `hc_thanh.nuoc.bin`, `hc_san.nuoc.bin`, `hc_loi.nuoc.bin` | Mặt nạ nước, vách, dung nham của 12 khu trên, cùng công cụ | Của dự án |
| `hiep_khach.png`, `vo_tang.png`, `anh_ve.png`, `cam_nu.png`, `tuyet_nu.png`, `liep_nu.png`, `nu_tuong.png`, `than.json` | Bảy dáng nhân vật (T13) ở `hinh/than/`, xuất bằng `cong-cu/hinh/xuat_than.py` từ Jade Pass (`hero`, `actions`, `sprint`, `cast/monk`, `shade`, `bard`, `frost`, `hunter`, `general` và `magic/`), đã gỡ đồ cầm sẵn; nửa dưới mỗi file là mặt nạ nhóm màu tự chia. `than.json` là chỗ cầm vũ khí và bảng màu | MIT như Jade Pass, bắt buộc kèm thông báo bản quyền |
| `do.png` | 15 vũ khí cầm tay (Jade Pass, một số đổi màu bằng `ve_do.py`) và nón, quan, vai giáp, ngọc bội, túi, mặt nạ tự vẽ bằng `cong-cu/hinh/do_mac.py` (T13) | MIT cho vũ khí, phần còn lại của dự án |
| `the-gioi.png` | Tranh Việt Long Tinh trong thẻ Thế giới của bản đồ lớn, tự vẽ bằng `cong-cu/hinh/ve_the_gioi.py`; bốn đại lục và đường bờ đều tự đặt, không theo bản đồ thật nào | Của dự án |
| `the-gioi-tuyet.png`, `the-gioi-truc.png`, `the-gioi-viem.png`, `the-gioi-dao.png` | Tranh gần của từng đại lục trong thẻ Thế giới (T35), cùng công cụ, vẽ ở cỡ gấp đôi rồi cắt | Của dự án |

Tác giả Jade Pass ghi rõ hình gốc được vẽ có AI hỗ trợ. Khi giới thiệu game phải nói đúng như vậy.

## Âm thanh

Tất cả lấy từ [game-assets](https://github.com/psy88620/game-assets), bản `4741995` ngày 12/12/2026, giấy phép CC0. Phần thu thật là của [Kenney](https://kenney.nl), cũng CC0.

| File | File gốc | Loại |
| --- | --- | --- |
| `arrow_hit.mp3` | `sounds/arrow_hit.wav` | game-assets, tổng hợp bằng code |
| `arrow_shoot.mp3` | `sounds/arrow_shoot.wav` | game-assets, tổng hợp bằng code |
| `boss_roar.mp3` | `sounds/boss_roar.wav` | game-assets, tổng hợp bằng code |
| `break_pot.mp3` | `sounds/break_pot.wav` | game-assets, tổng hợp bằng code |
| `chop.mp3` | `sounds/kenney/chop.wav` | Kenney, thu thật |
| `crit.mp3` | `sounds/kenney/impactPunch_heavy_003.wav` | Kenney, thu thật |
| `explosion.mp3` | `sounds/explosion.wav` | game-assets, tổng hợp bằng code |
| `fireball.mp3` | `sounds/fireball.wav` | game-assets, tổng hợp bằng code |
| `freeze.mp3` | `sounds/freeze.wav` | game-assets, tổng hợp bằng code |
| `hit_heavy.mp3` | `sounds/hit_heavy.wav` | game-assets, tổng hợp bằng code |
| `level_up.mp3` | `sounds/level_up.wav` | game-assets, tổng hợp bằng code |
| `magic_cast.mp3` | `sounds/magic_cast.wav` | game-assets, tổng hợp bằng code |
| `magic_hit.mp3` | `sounds/magic_hit.wav` | game-assets, tổng hợp bằng code |
| `parry.mp3` | `sounds/parry.wav` | game-assets, tổng hợp bằng code |
| `portal.mp3` | `sounds/portal.wav` | game-assets, tổng hợp bằng code |
| `punch.mp3` | `sounds/kenney/impactPunch_heavy_001.wav` | Kenney, thu thật |
| `slash.mp3` | `sounds/kenney/knifeSlice2.wav` | Kenney, thu thật |
| `swing.mp3` | `sounds/slash.wav` | game-assets, tổng hợp bằng code |
| `unlock.mp3` | `sounds/unlock.wav` | game-assets, tổng hợp bằng code |

## Phông chữ và thư viện

| Thứ | Nguồn | Giấy phép |
| --- | --- | --- |
| Be Vietnam Pro, Charm | Google Fonts, tải khi mở trang | SIL OFL 1.1 |
| Phaser 4.2.1 | https://phaser.io | MIT |
| @supabase/supabase-js 2.121.0 | https://github.com/supabase/supabase-js | MIT |

## Luật khi thêm

1. Mở tận nơi trang nguồn và đọc giấy phép. Không ghi theo trí nhớ hay theo trang tổng hợp.
2. Dùng được: CC0, MIT, CC-BY (phải ghi tên tác giả). Cần hỏi trước: CC-BY-SA, GPL, "miễn phí" mà không ghi giấy phép.
3. Không dùng: hình, tiếng, nhạc, giao diện, tên chiêu lấy từ game khác, kể cả đã sửa. Điều khoản của Bát Hoang Lục cấm sao chép.
4. Hình có AI tham gia thì ghi rõ ở cột nguồn.
5. Ghi: tên, link, bản hoặc ngày tải, giấy phép, đã sửa gì. Giấy phép buộc kèm thông báo thì thêm vào `GIAY-PHEP-BEN-THU-BA.md` và bảng "Nguồn và giấy phép" trong game.

## Nội dung truyện

Bối cảnh lấy từ truyện "Con đường bá chủ". Thầy Bằng cho biết tác giả đã đồng ý; văn bản đồng ý (phạm vi, nền tảng, donate) cần có trước khi phát hành rộng. Tên game "Linh Khư Ký" và tên bốn vùng hiện là tên tạm.
