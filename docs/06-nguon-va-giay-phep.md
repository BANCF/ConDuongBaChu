# Sổ nguồn và giấy phép

Mọi file trong `public/assets/` phải có tên ở đây ✔. Không có dòng thì không được đưa vào game.

## Hình

| File | Từ đâu | Giấy phép |
| --- | --- | --- |
| `atlas.webp`, `atlas.json` | Đóng gói từ [Jade Pass](https://github.com/Wanghl-WHU/JadePass-Godot), bản `902be87` ngày 18/12/2026: ghép vũ khí vào tay, đổi màu theo xuất thân và 8 linh căn; quái và trùm từ `jade-pass/wild/` (`bard3`..`bard5`, `wildA2`..`wildA5`, `wildB0`..`wildB2`, `wildB4`, `wildB5`, `lords0`..`lords4`) và `lion_motion`, `fox_motion`, `demon_motion`, `jiangshi_motion` (bản Sương Nha Lang Vương đổi màu + phóng 1,5× từ `wild/bard3`, bản Hàn Uyên Bạch Hổ phóng 1,5× từ `wild/lords2` bằng `s2x`); nhà, quầy chợ, sân khấu, chòi canh và công trình làng từ `jade-pass/town/` (`home`, `hut`, `inn`, `smith`, `barn`, `tavern`, `teahouse`, `stable`, `awning`, `cloth`, `fish`, `food`, `stage`, `lookout`, `fort`, `wall`, ...) và `jade-pass/village/` (`dock`, `sign`, `well`, `plank`, `basket`, `bench`, `cart`, `hay`, `mill`, `table`, `wheel`, ...); 16 dân làng từ `jade-pass/locals/` (`n/0`..`n/15`) và 25 thú từ `jade-pass/spirits/` (`s/0`..`s/24`). Mũi tên, tia đâm, quầng sáng, bóng do `dong-goi-atlas.py` tự vẽ. Hư ảnh rồng và khí tức do `rong.py` tự vẽ. Biểu tượng trang bị, pháp bảo, nguyên liệu của T31 do `ve_do.py` tự vẽ, một số món đổi màu từ biểu tượng Jade Pass. T32: bốn viên linh thạch do `ve_do.py` tự vẽ; `n/16` đổi màu từ `locals/6`, `p/tdabao` đổi màu mái từ `town/tavern`; biểu tượng tạp vật lấy từ `jade-pass/stock/` và `trophies/`. T24: Thương Long, Chu Tước, Huyền Vũ phóng 1,6× từ `jade-pass/wild/lords0`, `lords1`, `lords3`; cổ thụ, cột đá, xương rồng, dừa, thuyền, xác thuyền, san hô, lưới do `ve_vat.py` tự vẽ; T03: cổng Vấn Kiếp Đài, trụ dẫn lôi do `ve_vat.py` tự vẽ; T35: nấm lớn, tháp băng, hải đăng, trụ Kim Ô, xương rồng khổng lồ, tường thành dọc do `ve_mo_rong.py` tự vẽ; T19: khói độc (`y/khoi`) do `ve_yeu.py` tự vẽ; T41: hộp quà, Duyên Ngọc, vật của năm lễ, áo ngoại trang, khối đá trời do `ve_le.py` tự vẽ; T42: hình hào quang và vết chân (`nt/...`) do `ve_hao.py` tự vẽ; T43: Vấn Tâm Tháp và bia tâm do `ve_thap.py`, tám biểu tượng phúc do `ve_phuc.py` tự vẽ; T46: mười vũ khí Huyền cấp do `ve_binh.py`, áo, mũ, đai, ngọc bội, mặt nạ Huyền cấp do `ve_huyen.py` tự vẽ, còn giày, hộ oản, quyền sáo, lầu ngọc, hồ lô, mắt vàng, bàn cờ, đàn, như ý, gương lấy từ `jade-pass/relic/`, `arms/claw`, `gourd`, `trophies/4` rồi đổi màu; T47: 14 binh khí trấn phái do `ve_binh.py`, thiết kỵ, cánh đào, răng ma do `ve_tran.py` tự vẽ, tám món còn lại đổi màu từ `arms/halberd`, `arms/trident`, `arms/monk`, `arms/crossbow`, `arms/claw`, `relic/brush`; T51: khung chân dung, hư ảnh và mai cuộn của năm yêu hình (`y/...`) tự dựng khối bằng `cong-cu/hinh/yeu3d/`; vệt vuốt, rãnh vuốt, đất nứt, vòng gầm, tấm giáp, lông vũ do `ve_vuot.py` tự vẽ; các vật đuôi `_nho`, `_reu`, `_dam`, `_cat`, `_den`, `_bien` là hình Jade Pass ở `flora/`, `mountain/`, `town/` thu nhỏ hoặc nhuộm màu | MIT, bắt buộc kèm thông báo bản quyền |
| `tuyet.webp`, `truc.webp`, `viem.webp`, `dao.webp` | Tự sinh bằng `cong-cu/hinh/tao-nen.py` | Của dự án |
| `tuyet.nuoc`, `truc.nuoc`, `viem.nuoc`, `dao.nuoc` | Mặt nạ ô nước, cùng công cụ | Của dự án |
| `bt_thon.webp`, `bt_nguyen.webp`, `bt_dong.webp`, `bt_nhai.webp` | Nền bốn khu Băng Thiên, tự sinh bằng `cong-cu/hinh/tao-nen.py` | Của dự án |
| `bt_thon.nuoc`, `bt_nguyen.nuoc`, `bt_dong.nuoc`, `bt_nhai.nuoc` | Mặt nạ ô nước và vực bốn khu Băng Thiên, cùng công cụ | Của dự án |
| `bc_bang_tinh.webp`, `bc_bang_tinh.nuoc` | Nền và mặt nạ vực của bí cảnh Băng Tinh Quật (T28), tự sinh bằng `cong-cu/hinh/tao-nen.py` | Của dự án |
| `hinh/tranh/hoa.webp`, `thuy.webp`, `bang.webp`, `loi.webp`, `phong.webp`, `tho.webp`, `kim.webp`, `moc.webp`, `chung.webp` | Tranh động của chiêu T89: 29 dải hình của [KanaWorks SAKUGA VFX](https://github.com/kanaworksai-hue/kanaworks-sakuga-vfx) (Tokyo AI Visuals LLC), tải ngày 27/12/2026. `cong-cu/hinh/dong_tranh_dong.py` chọn khung, cắt sát, thu nhỏ, xếp mỗi linh căn một tấm; game nhuộm màu lúc vẽ | KanaWorks_AI VFX Asset License 1.0: miễn phí kể cả thương mại khi tổng thu một năm dưới 1 triệu USD; buộc ghi `VFX: KanaWorks_AI (@KanaWorks_AI)` ở nơi người chơi thấy; cấm phát lại thành gói hình, cấm nhận là mình vẽ |
| `vfx.webp`, `vfx.json` | Hiệu ứng chiêu T23: 33 hiệu ứng từ [PVFX Foundry](https://nerijs.itch.io/pvfx-foundry) của nerijs, bản 1.4.0 tải ngày 24/12/2026 (gốc chép ở `cong-cu/hinh/nguon/pvfx/` kèm `LICENSE.txt`). `cong-cu/hinh/dong-goi-vfx.py` đổi sang ảnh xám rồi game tô màu theo 8 linh căn | CC0, ghi tên tác giả ở phần ghi công cho đẹp, không bắt buộc |
| `bt_lam.webp`, `bt_lam.nuoc` | Nền và mặt nạ lỗ nước của khu phụ Hàn Vụ Lâm (T24), tự sinh bằng `cong-cu/hinh/tao-nen.py` | Của dự án |
| `bc_kiem_trung.webp`, `bc_kiem_trung.nuoc` | Nền và mặt nạ vực của bí cảnh Tuyết Vực Kiếm Trủng (T24), tự sinh bằng `cong-cu/hinh/tao-nen.py` | Của dự án |
| `un_trai.webp`, `un_moc.webp`, `un_dam.webp`, `un_truc.webp`, `un_chieu.webp` | Nền bốn khu và khu phụ của đại lục U Nguyên (T24 đợt 1), tự sinh bằng `cong-cu/hinh/khu_moi.py` với mô tả ở `khu_u_nguyen.py` | Của dự án |
| `un_trai.nuoc`, `un_moc.nuoc`, `un_dam.nuoc`, `un_truc.nuoc`, `un_chieu.nuoc` | Mặt nạ ô nước của năm khu U Nguyên, cùng công cụ | Của dự án |
| `hs_tran.webp`, `hs_coc.webp`, `hs_thanh.webp`, `hs_dai.webp`, `hs_thach.webp` | Nền bốn khu và khu phụ của Hoàng Sa Đại Lục (T24 đợt 2), tự sinh bằng `cong-cu/hinh/khu_moi.py` với mô tả ở `khu_hoang_sa.py` | Của dự án |
| `hs_tran.nuoc`, `hs_coc.nuoc`, `hs_thanh.nuoc`, `hs_dai.nuoc`, `hs_thach.nuoc` | Mặt nạ nước và dung nham của năm khu Hoàng Sa, cùng công cụ | Của dự án |
| `hc_thon.webp`, `hc_van.webp`, `hc_loan.webp`, `hc_tieu.webp`, `hc_dao.webp` | Nền bốn khu và khu phụ của Hải Châu Đại Lục (T24 đợt 3), tự sinh bằng `cong-cu/hinh/khu_moi.py` với mô tả ở `khu_hai_chau.py` | Của dự án |
| `hc_thon.nuoc`, `hc_van.nuoc`, `hc_loan.nuoc`, `hc_tieu.nuoc`, `hc_dao.nuoc` | Mặt nạ biển và dung nham của năm khu Hải Châu, cùng công cụ | Của dự án |
| `bc_van_dang.webp`, `bc_huyet_nguyet.webp`, `bc_sa_tang.webp`, `bc_hoa_linh.webp`, `bc_than_lau.webp`, `bc_cu_kinh.webp` | Nền sáu bí cảnh của U Nguyên, Hoàng Sa, Hải Châu (T28), tự sinh bằng `cong-cu/hinh/khu_moi.py` với mô tả ở `khu_bi_canh.py` | Của dự án |
| `bc_van_dang.nuoc`, `bc_huyet_nguyet.nuoc`, `bc_sa_tang.nuoc`, `bc_hoa_linh.nuoc`, `bc_than_lau.nuoc`, `bc_cu_kinh.nuoc` | Mặt nạ nước, vách và dung nham của sáu bí cảnh, cùng công cụ | Của dự án |
| Trùm và vật của sáu bí cảnh trong `atlas.webp` | Đằng Yêu, Hỏa Linh, Cốt Kình, Ảnh Long, Thi Vương, phiến đá, linh quả, xương sườn, bọt khí: tự vẽ bằng `cong-cu/hinh/ve_trum.py` | Của dự án |
| `van_kiep.webp`, `van_kiep.nuoc` | Nền và mặt nạ vực của Vấn Kiếp Đài (T03), bốn đại lục dùng chung. Mặt nạ do `cong-cu/hinh/khu_kiep.py` sinh; nền từ T101 **vẽ bằng bộ tạo ảnh AI**, ghép bằng `cong-cu/hinh/nen_dai_thap.py` | Của dự án, có AI tạo ảnh |
| `bt_thanh.webp`, `bt_linh.webp`, `bt_ho.webp`, `un_thanh.webp`, `un_co.webp`, `un_tu.webp`, `hs_kim.webp`, `hs_cot.webp`, `hs_hiep.webp`, `hc_thanh.webp`, `hc_san.webp`, `hc_loi.webp` | Nền bốn thành lớn và tám khu Trúc Cơ (T35), tự sinh bằng `cong-cu/hinh/khu_moi.py` với mô tả ở `khu_mo_rong.py`, `khu_thanh.py` | Của dự án |
| `bt_thanh.nuoc`, `bt_linh.nuoc`, `bt_ho.nuoc`, `un_thanh.nuoc`, `un_co.nuoc`, `un_tu.nuoc`, `hs_kim.nuoc`, `hs_cot.nuoc`, `hs_hiep.nuoc`, `hc_thanh.nuoc`, `hc_san.nuoc`, `hc_loi.nuoc` | Mặt nạ nước, vách, dung nham của 12 khu trên, cùng công cụ | Của dự án |
| `bt_dinh.webp`, `bt_phe.webp`, `bt_vuc.webp`, `un_hoa.webp`, `un_do.webp`, `un_mo.webp`, `hs_lau.webp`, `hs_kinh.webp`, `hs_nguc.webp`, `hc_long.webp`, `hc_mu.webp`, `hc_uyen.webp` | Nền 12 khu Trúc Cơ Hậu kỳ và khu hiểm (T35 bước 2), tự sinh bằng `cong-cu/hinh/khu_moi.py` với mô tả ở `khu_buoc_hai.py` | Của dự án |
| `bt_dinh.nuoc`, `bt_phe.nuoc`, `bt_vuc.nuoc`, `un_hoa.nuoc`, `un_do.nuoc`, `un_mo.nuoc`, `hs_lau.nuoc`, `hs_kinh.nuoc`, `hs_nguc.nuoc`, `hc_long.nuoc`, `hc_mu.nuoc`, `hc_uyen.nuoc` | Mặt nạ nước, vách, dung nham của 12 khu trên, cùng công cụ | Của dự án |
| `tl_tram.webp`, `tl_lam.webp`, `tl_cot.webp`, `tl_dam.webp`, `tl_dai.webp` | Nền năm khu Hiểm Địa Tứ Lục (T35 bước 3), tự sinh bằng `cong-cu/hinh/khu_moi.py` với mô tả ở `khu_hiem_dia.py`; vật mới tự vẽ bằng `ve_hiem_dia.py` | Của dự án |
| `tl_tram.nuoc`, `tl_lam.nuoc`, `tl_cot.nuoc`, `tl_dam.nuoc`, `tl_dai.nuoc` | Mặt nạ nước, vách của năm khu trên, cùng công cụ | Của dự án |
| `pc_do.webp`, `pc_ruong.webp`, `pc_dien.webp`, `pc_loi.webp`, `pc_nhai.webp` | Nền năm khu Thượng Không Phù Châu (T49), tự sinh bằng `cong-cu/hinh/khu_moi.py` với mô tả ở `khu_phu_chau.py`; vật mới tự vẽ bằng `ve_phu_chau.py`, yêu thú mới bằng `ve_quai_troi.py` | Của dự án |
| `pc_do.nuoc`, `pc_ruong.nuoc`, `pc_dien.nuoc`, `pc_loi.nuoc`, `pc_nhai.nuoc` | Mặt nạ khoảng không quanh đảo của năm khu trên, cùng công cụ | Của dự án |
| `ct_tram.webp`, `ct_giap.webp`, `ct_ham.webp`, `ct_cot.webp`, `ct_mon.webp` | Nền năm khu Tinh Không Cổ Chiến Trường (T97), tự sinh bằng `cong-cu/hinh/khu_moi.py` với mô tả ở `khu_tinh_khong.py` | Của dự án |
| `ct_tram.nuoc`, `ct_giap.nuoc`, `ct_ham.nuoc`, `ct_cot.nuoc`, `ct_mon.nuoc` | Mặt nạ khoảng không quanh năm khu trên, cùng công cụ | Của dự án |
| `bc_kiem_lo.webp`, `bc_tinh_ngan.webp`, `bc_tuy_cung.webp`, `bc_kiep_dai.webp` | Nền bốn bí cảnh Tinh Không (T100), tự sinh bằng `cong-cu/hinh/khu_moi.py bcct` với mô tả ở `khu_bi_canh_tinh_khong.py` | Của dự án |
| `bc_kiem_lo.nuoc`, `bc_tinh_ngan.nuoc`, `bc_tuy_cung.nuoc`, `bc_kiep_dai.nuoc` | Mặt nạ khoảng không quanh bốn sân trên, cùng công cụ | Của dự án |
| `van_tam.webp`, `van_tam.nuoc` | Nền và mặt nạ vực trong lòng Vấn Tâm Tháp (T43), bốn đại lục dùng chung. Mặt nạ do `cong-cu/hinh/khu_thap.py` sinh; nền từ T101 **vẽ bằng bộ tạo ảnh AI**, ghép bằng `cong-cu/hinh/nen_dai_thap.py` | Của dự án, có AI tạo ảnh |
| `public/phim/{kiem,dao,thuong,quyen,cung,truong}.webm`, `public/phim/{khai_thien,thanh_tieu_loi_dien,tinh_ha,han_tuy_nguyet_dien,kim_o_huy_dien,hao_kim_phap_kinh}.webm` và ảnh bìa `.webp` cùng tên | Mười hai phim quay từ chính game cho trang giới thiệu (T120): sáu binh khí mỗi phim ba cảnh, sáu công pháp Linh cấp. Quay lại bằng `cong-cu/hinh/phim/quay.mjs` với hai file cảnh cạnh nó. Có tranh động của KanaWorks nên trang phải giữ dòng ghi công `VFX: KanaWorks_AI (@KanaWorks_AI)` | Của dự án; phần tranh động theo giấy phép KanaWorks |
| `trang-chu/cg-*.webp` (tám ảnh), `trang-chu/co-*.webp` (năm ảnh), `trang-chu/binh-khi.webp` | Ảnh chụp từ chính game và dải biểu tượng cắt từ `vat.webp` cho trang giới thiệu (T119), do `cong-cu/hinh/trang_chu.py` cắt | Của dự án; phần tranh động trong ảnh theo giấy phép KanaWorks |
| `tran-thap.webp` | Bệ trận truyền tống, bệ cổng qua khu, Vấn Tâm Tháp ở bốn thành (T101), trong `hinh/ve/`. **Vẽ bằng bộ tạo ảnh AI**, đóng bằng `cong-cu/hinh/dong_tran_thap.py` | Của dự án, có AI tạo ảnh |
| `hiep_khach.png`, `vo_tang.png`, `anh_ve.png`, `cam_nu.png`, `tuyet_nu.png`, `liep_nu.png`, `nu_tuong.png`, `than.json` | Bảy dáng nhân vật (T13) ở `hinh/than/`, xuất bằng `cong-cu/hinh/xuat_than.py` từ Jade Pass (`hero`, `actions`, `sprint`, `cast/monk`, `shade`, `bard`, `frost`, `hunter`, `general` và `magic/`), đã gỡ đồ cầm sẵn; nửa dưới mỗi file là mặt nạ nhóm màu tự chia. `than.json` là chỗ cầm vũ khí và bảng màu | MIT như Jade Pass, bắt buộc kèm thông báo bản quyền |
| `ho_ly3.webp`, `ho_ly6.webp`, `ho_ly9.webp`, `ho.webp`, `xa.webp`, `ung.webp`, `quy.webp` | Bảy tấm yêu hình (T51) ở `hinh/yeu/`, mỗi tấm 14 cột 3 hàng: tự dựng khối rồi ép ra điểm ảnh bằng `cong-cu/hinh/yeu3d/` (`dung-het.mjs`, rồi `dong_goi.py`), không dựa trên hình nào | Của dự án |
| `bang_con.webp` | Tọa kỵ Bắc Minh Băng Côn (T88) ở `hinh/ky/`. Tự dựng khối bằng Blender (`cong-cu/blender/bang_con.py`), không dùng mẫu hay ảnh ngoài | Của dự án |
| `o_van.webp`, `bach_kiem.webp`, `tuyet_ung.webp`, `viem_lan.webp`, `thien_ma.webp`, `tu_su.webp`, `giap_quy.webp`, `ngan_ho.webp`, `kim_dieu.webp`, `lam_ho.webp` | Sáu tọa kỵ và bốn linh thú (T59) ở `hinh/ky/`. **Vẽ bằng bộ tạo ảnh AI** (Gemini, qua Antigravity) theo mô tả tự viết của dự án; dáng của `viem_lan`, `tu_su` theo khối tự dựng ở `cong-cu/hinh/yeu3d/`. Tám con còn lại là một bức nhìn nghiêng, chuyển động do `cong-cu/hinh/roi_ky.py` uốn theo khớp xương. Đóng bằng `cong-cu/hinh/yeu3d/dong_ky.py`. Biểu tượng trong `vat.webp` cắt từ cùng tranh | Của dự án, có AI tạo ảnh |
| `au_long.webp`, `au_tuoc.webp`, `au_quy.webp`, `au_ho.webp` và bốn ô `m/thu_au_*` trong `vat.webp` (T84) | Bốn thần thú con ở `hinh/ky/`. **Vẽ bằng bộ tạo ảnh AI** (Gemini, qua Antigravity) theo mô tả tự viết của dự án, không lấy hình ngoài làm mẫu; bốn nhịp chạy uốn từ một tranh bằng `cong-cu/hinh/roi_ky.py` | Của dự án |
| 90 ô đồ mặc, pháp bảo `i/t0_*` tới `i/t4_*` trong `vat.webp`, `atlas.webp` (T92) | **Vẽ bằng bộ tạo ảnh AI** (Gemini, qua Antigravity) theo mô tả từng món ở docs/99; cắt bằng `cong-cu/hinh/dong_mac.py`, đóng bằng `dong_dang.py --mac` | Của dự án |
| 16 dạng binh khí trong `binh-khi.webp`, 144 ô chiêu `k/<mã chiêu>` của mười sáu bộ trong `vat.webp` (T111) | Binh khí **vẽ bằng bộ tạo ảnh AI** (Gemini, qua Antigravity) theo mô tả của dự án, đóng bằng `cong-cu/hinh/dong_binh.py`; ô chiêu ghép từ chính các tranh đó và hình có sẵn bằng `ghep_bo.py`. Tờ gốc giữ ngoài kho | Của dự án, có AI tạo ảnh |
| `hieu_0.webp`, `hieu_1.webp`, `hieu_2.webp`, `hieu_3.webp`, `hieu_4.webp` | Năm khung danh hiệu (T108) ở `hinh/hieu/`. **Vẽ bằng bộ tạo ảnh AI** (Gemini, qua Antigravity) theo mô tả tự viết; đóng bằng `cong-cu/hinh/dong_hieu.py` | Của dự án |
| `do.png` | 15 vũ khí cầm tay (Jade Pass, một số đổi màu bằng `ve_do.py`), 10 vũ khí Huyền cấp tự vẽ bằng `ve_binh.py`, 19 binh khí trấn phái tự vẽ hoặc đổi màu bằng `ve_binh.py`, `ve_huyen.py` (T47) và đồ mặc Huyền cấp tự vẽ bằng `do_huyen.py` (T46), cùng nón, quan, vai giáp, ngọc bội, túi, mặt nạ tự vẽ bằng `cong-cu/hinh/do_mac.py` (T13); hàng dưới là đồ đeo lưng và đồ cài đầu của ngoại trang, tự vẽ bằng `cong-cu/hinh/ve_lung.py` (T42) | MIT cho vũ khí, phần còn lại của dự án |
| `chan-dung.webp` | Chân dung 66 nhân vật có tên (T50), tự vẽ bằng thuật toán trong `cong-cu/hinh/ve_chan_dung.py`, không dựa trên hình hay ảnh nào | Của dự án |
| `vat.webp` | Biểu tượng nét cao cho món đồ, chiêu, nút (T65): **vẽ bằng bộ tạo ảnh AI** (Gemini, qua Antigravity) theo mô tả tự viết của dự án, không đưa hình của ai vào làm mẫu; tách nền, cắt ô và đóng tấm bằng `cong-cu/hinh/tach_nen.py`, `dong_vat.py`. Tờ gốc giữ ngoài kho | Của dự án, có AI tạo ảnh |
| 80 ô binh khí trong `vat.webp`, `atlas.webp`, `than/do.png` (T87) | Mười sáu dạng binh khí, mỗi dạng năm cấp. Tự dựng khối và chụp bằng Blender (`cong-cu/blender/mon.py`), không dùng mẫu hay ảnh ngoài | Của dự án |
| 60 biểu tượng vũ kỹ trong `vat.webp` (T91) | Chụp từ hình chiêu của chính game rồi ghép bằng `cong-cu/hinh/ghep_chieu.py` | Của dự án |
| `hieu-ung.webp` | Hư ảnh trong chiêu (T64, T56): phượng lửa, rồng sét, băng nổ, vòng bát quái, lốc lá, chưởng vàng, sét, thiên thạch, bạch hổ, kim thân, ma thần, sen, rồng nước, huyền quy, quỷ thủ, kỳ lân, trăng, mặt trời, tinh vân, hố đen, sóng thần, núi, kiếm luân, kiếm khí, núi lửa. **Vẽ bằng bộ tạo ảnh AI** như `vat.webp`, đóng bằng `cong-cu/hinh/dong_hieu_ung.py` | Của dự án, có AI tạo ảnh |
| `binh-khi.webp` | Binh khí nét cao bay trong chiêu (T64): kiếm, đao, thương, quyền sáo, cung theo hệ, chuông, tháp, ấn, đỉnh. **Vẽ bằng bộ tạo ảnh AI** như `vat.webp`, xoay và đóng bằng `cong-cu/hinh/dong_binh.py` | Của dự án, có AI tạo ảnh |
| `chat-dat.webp` | Vân mặt đất (T68): cỏ, tuyết, đất sỏi, đá lát, cát, đất rừng, băng, ván gỗ. Vẽ hoàn toàn bằng thuật toán trong `cong-cu/hinh/ve_chat_dat.py` | Của dự án |
| `nen/nuoc/*.webp` | Mặt nạ mặt nước, dung nham, biển mây của 56 khu (T73). Tính ra từ chính các tấm nền của dự án bằng `cong-cu/hinh/ve_nuoc.py` | Của dự án |
| `hinh/dang-nhap/nen-ngang.webp`, `nen-doc.webp`, `logo.webp`, `app-512.png`, `app-192.png`, `app-180.png`, `app-48.png` (T93) | Tranh nền, chữ logo, vầng nguyệt do Antigravity tạo bằng công cụ tạo ảnh từ mô tả của dự án, không đưa ảnh mẫu của ai vào; tách nền và ghép bằng `cong-cu/hinh/ghep_logo.py` | Của dự án |
| `hinh/dang-nhap/chia-se.jpg` (T99) | Ảnh xem trước khi chia sẻ link (1200×630), ghép từ `nen-ngang.webp` và `logo.webp` bằng `cong-cu/hinh/anh_chia_se.py` | Của dự án |
| `hinh/dang-nhap/dong-ngang.webp`, `dong-doc.webp` (T113) | Mặt nạ chuyển động cho nền WebGL trang chủ, tính từ `nen-ngang.webp` và `nen-doc.webp` của dự án bằng `cong-cu/hinh/mat_na_trang_chu.py` | Của dự án |
| `canh.webp` | Chín đôi cánh đeo lưng (T66). **Vẽ bằng bộ tạo ảnh AI** như `vat.webp`, đóng bằng `cong-cu/hinh/dong_canh.py` | Của dự án, có AI tạo ảnh |
| `hiep_khach.webp`, `tuyet_nu.webp`, `vo_tang.webp` | Tranh nhân vật ở `hinh/nguoi/` (T66), mỗi dáng một tấm 6 cột 3 hàng (cột 6 là dáng ngồi thiền, T101, `dong_ngoi.py`). **Vẽ bằng bộ tạo ảnh AI** như `vat.webp`, đóng bằng `cong-cu/hinh/dong_nguoi.py`; màu tóc, áo, da do game nhuộm | Của dự án, có AI tạo ảnh |
| `cay-1-dam.webp`, `cay-1.webp`, `dan-1.webp`, `nha-1-cat.webp`, `nha-1-dat.webp`, `nha-1-do.webp`, `nha-1-khac.webp`, `nha-1-nau.webp`, `nha-1-reu.webp`, `nha-1-xam.webp`, `nha-1.webp`, `nha-2-cat.webp`, `nha-2-nau.webp`, `nha-2-reu.webp`, `nha-2-tuyet.webp`, `nha-2-xam.webp`, `nha-2.webp`, `nha-3-cat.webp`, `nha-3.webp`, `qu-1.webp`, `qu-2.webp`, `qu-3.webp`, `qu-4.webp`, `qu-5.webp`, `qu-6.webp`, `qu-7.webp`, `thu-2.webp`, `to-1-cam.webp`, `to-1-cat.webp`, `to-1-tim.webp`, `to-1.webp`, `to-2.webp`, `tr-bachho.webp`, `tr-chutuoc.webp`, `tr-huyenvu.webp`, `tr-nam.webp`, `tr-thuonglong.webp`, `vat-1-bien.webp`, `vat-1-cat.webp`, `vat-1-den.webp`, `vat-1-reu.webp`, `vat-1.webp`, `vat-2-cat.webp`, `vat-2-reu.webp`, `vat-2.webp` | Yêu thú, trùm, linh thú, dân làng, nhà cửa, sạp, công trình, cây, đồ vật vẽ lại nét cao ở `hinh/ve/` (T72). **Vẽ bằng bộ tạo ảnh AI** (Gemini, qua Antigravity) dựa trên chính khung hình của Jade Pass và hình tự dựng của dự án làm mẫu, đóng bằng `cong-cu/hinh/mau_ve.py`, `dong_ve.py` | Phái sinh từ Jade Pass (MIT, giữ thông báo bản quyền), có AI vẽ lại |
| `bien-den.webp`, `bien-son.webp`, `chi-sen.webp`, `cuon.webp`, `dong.webp`, `khung.webp`, `nut-go.webp`, `nut-vang.webp`, `o.webp`, `thanh.webp`, `trum.webp`, `vong-ban-do.webp`, `vong-mat.webp` | Khung giao diện ở `hinh/khung/` (T65): **vẽ bằng bộ tạo ảnh AI** như trên, cắt bằng `cong-cu/hinh/dong_khung.py` | Của dự án, có AI tạo ảnh |
| `the-gioi.webp` | Tranh Việt Long Tinh trong thẻ Thế giới của bản đồ lớn, tự vẽ bằng `cong-cu/hinh/ve_the_gioi.py`; hướng của bốn đại lục và Hiểm Địa Tứ Lục theo truyện, đường bờ tự đặt, không theo bản đồ thật nào | Của dự án |
| `the-gioi-tuyet.webp`, `the-gioi-truc.webp`, `the-gioi-viem.webp`, `the-gioi-dao.webp`, `the-gioi-giua.webp` | Tranh gần của từng đại lục và Hiểm Địa Tứ Lục trong thẻ Thế giới (T35), cùng công cụ, cắt từ tranh lớn vẽ gấp đôi | Của dự án |
| `the-gioi-troi.webp` | Tranh gần của Thượng Không Phù Châu trong thẻ Thế giới (T49), tự vẽ bằng `cong-cu/hinh/ve_the_gioi_troi.py` | Của dự án |
| `the-gioi-sao.webp` | Tranh gần của Tinh Không Cổ Chiến Trường trong thẻ Thế giới (T97), tự vẽ bằng `cong-cu/hinh/ve_the_gioi_sao.py` | Của dự án |

Tác giả Jade Pass ghi rõ hình gốc được vẽ có AI hỗ trợ. Khi giới thiệu game phải nói đúng như vậy. Từ T65 có thêm biểu tượng, khung giao diện vẽ bằng bộ tạo ảnh AI, cũng phải nói rõ.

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
| `chu/*.woff2`: Be Vietnam Pro, Charm | Google Fonts, chép sẵn vào game từ 27/12/2026 (T98) | SIL OFL 1.1 |
| Phaser 4.2.1 | https://phaser.io | MIT |
| @supabase/supabase-js 2.121.0 | https://github.com/supabase/supabase-js | MIT |

## Luật khi thêm

1. Mở tận nơi trang nguồn và đọc giấy phép. Không ghi theo trí nhớ hay theo trang tổng hợp.
2. Dùng được: CC0, MIT, CC-BY (phải ghi tên tác giả). Cần hỏi trước: CC-BY-SA, GPL, "miễn phí" mà không ghi giấy phép.
3. Không dùng: hình, tiếng, nhạc, giao diện, tên chiêu lấy từ game khác, kể cả đã sửa. Điều khoản của Bát Hoang Lục cấm sao chép.
4. Hình có AI tham gia thì ghi rõ ở cột nguồn.
5. Ghi: tên, link, bản hoặc ngày tải, giấy phép, đã sửa gì. Giấy phép buộc kèm thông báo thì thêm vào `GIAY-PHEP-BEN-THU-BA.md` và bảng "Nguồn và giấy phép" trong game.

## Nội dung truyện

Bối cảnh lấy từ truyện "Con đường bá chủ". Thầy Bằng cho biết tác giả đã đồng ý; văn bản đồng ý (phạm vi, nền tảng, donate) cần có trước khi phát hành rộng. Tên game từ 27/12/2026 là "Con Đường Bá Chủ" (thầy Bằng chốt), lấy theo tên truyện nên phát hành rộng phải có thỏa thuận viết với tác giả; trước đó là "Linh Khư Ký".
