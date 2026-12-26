# 90. Việc T82: Cường hóa tới +15, vỡ đồ và Hộ Khí Phù

**Trạng thái: chờ duyệt (26/12/2026).**

Mở trần cường hóa trang bị từ +5 lên +15 theo ba chặng rủi ro: an toàn tới +5, tụt bậc ở +6 và +7, vỡ mất hẳn từ +8 trở đi. Bổ sung Hộ Khí Phù, hoạt cảnh búa đập trên đe và hào quang bốn mức nhìn thấy ngay trên vũ khí đang cầm.

## 1. Bảng số 15 bậc

| Bậc lên | Cộng dồn chỉ số chính | Tỉ lệ thành công | Yêu cốt | Hệ số linh thạch (`GIA_REN.cuong`) | Khi xịt (không bật phù) |
| --- | --- | --- | --- | --- | --- |
| +1 tới +5 | +8%, +16%, +24%, +32%, +40% | 100% | 2, 3, 5, 8, 12 | 0,15 · 0,3 · 0,5 · 0,8 · 1,2 | Không xịt |
| +6, +7 | +47%, +54% | 90%, 80% | 15, 18 | 1,6 · 2,1 | Tụt một bậc |
| +8 tới +10 | +61%, +68%, +75% | 70%, 60%, 50% | 22, 26, 30 | 2,7 · 3,4 · 4,2 | Vỡ tan, mất hẳn món |
| +11 tới +15 | +84%, +93%, +102%, +111%, +120% | 40%, 32%, 25%, 20%, 15% | 35, 40, 46, 52, 60 | 5,2 · 6,4 · 7,8 · 9,4 · 11,2 | Vỡ tan, mất hẳn món |

- Mọi lần đập xịt đều mất yêu cốt và linh thạch.
- Vũ khí bản mệnh (có `bm`) không bao giờ vỡ: xịt từ +8 trở đi chỉ rơi về +7.
- Mọi bước gieo xác suất dùng `rand()` trong `src/core/math.ts`.

## 2. Hộ Khí Phù

- Mã lưu mới: `prog.mat.hoPhu` (số nguyên không âm), biểu tượng `i/charm` có sẵn trong atlas.
- Khi bật công tắc dùng Hộ Khí Phù ở bậc từ +6 trở đi: đập xịt thì giữ nguyên đồ và nguyên bậc, chỉ mất 1 lá phù cùng yêu cốt và linh thạch. Đập thành công không mất phù.
- Ba nguồn có Hộ Khí Phù: trùm thường rơi tỉ lệ 8% mỗi con, Thú Vương kỳ ngộ chắc chắn tặng 1 lá, và mua trực tiếp 40 Duyên Ngọc mỗi lá ngay tại trang Cường hóa. Đã ghi rõ trên trang Đồ giám yêu thú (mục Để lại của trùm) và thẻ phần thưởng Thú Vương ở trang Phúc lợi.

## 3. Giao diện lò rèn và hào quang trên người

1. **Trang Cường hóa (`src/ui/trang-lo-ren.ts`, `src/styles/cuong-hoa.css`):** món đặt trên đe to, bảng trước và sau theo đúng `REN.cong`, thanh 15 nấc chia ba đoạn màu (1-5 an toàn, 6-7 tụt bậc, 8-15 vỡ đồ), tỉ lệ thành công chữ to kèm hậu quả viết thẳng ("Xịt thì vỡ, mất hẳn món này" tô đỏ khi có thể vỡ), công tắc Hộ Khí Phù và nút mua 40 Duyên Ngọc.
2. **Xác nhận không dùng hộp thoại trình duyệt:** đập món có thể vỡ mà chưa bật phù thì lần bấm đầu đổi nút thành **"Đập, chấp nhận vỡ"**, bấm lần hai mới đập.
3. **Cảnh rèn (`src/ui/lo-ren-de.ts`, `src/ui/lo-ren-cuong.ts`):** lò lửa, đe và búa lớn vẽ bằng SVG, món nằm trên đe. Búa nện ba nhát trong 0,8 giây, nhát cuối nín lâu hơn. Kết quả chỉ gieo khi nhát cuối chạm đe: trước lúc đó chưa mất gì, túi đồ bên phải cũng không lộ trước, đóng sách sớm thì nhát ấy không tính. Thành công có nan sáng vàng; vỡ thì tám mảnh cắt từ chính hình món đồ văng ra rồi rơi xuống nền. Bấm liên tiếp ở +1 tới +5 thì mỗi lần chỉ một nhát 0,2 giây. Trên điện thoại, bấm đập thì trang tự cuộn về cảnh rèn.
4. **Bảng tin:** có dòng riêng khi lên +10, +13, +15 và khi vỡ đồ.
5. **Hào quang bốn mức (`src/render/cuong-hoa.ts` và `cell()` trong `src/ui/sach-mon.ts`):** vũ khí đang cầm và viền ô đồ trong túi/đang mặc đổi sắc theo bốn mức: **+7 Lam quang** (lam nhạt), **+10 Tử quang** (tím), **+13 Kim quang** (vàng kim), **+15 Xích kim** (đỏ vàng rực có đốm lửa bay). Lớp trên người vẽ bằng hàm có sẵn của `src/render/net` (`tia`, `song`, `denLua`, `hat`), tự tắt theo `reducedMotion` và `fxLite`.
6. **Phân giải và tinh luyện:** yêu cốt trả về khi phân giải tính theo bảng `REN.cot` 15 bậc; nút chọn nhanh ở Tinh luyện và Phân giải bỏ qua món từ +10 trở lên (vẫn bấm chọn tay được).

## 4. Bản lưu và việc phụ

| File | Thay đổi |
| --- | --- |
| `src/data/trang-bi.ts`, `src/data/gia.ts` | `REN` 15 bậc (`cong`, `tiLe`, `cot`, `anToan`, `tutBac`, `khoaNhanh`), `HO_KHI_PHU`, `REN_HAO`, `GIA_REN.cuong` |
| `src/core/ren.ts`, `trang-bi.ts`, `roi.ts`, `ky-ngo.ts`, `phuc-loi.ts` | `cuongHoa`, `buyHoPhu`, `renBonus`, `renTier`, rơi Hộ Khí Phù từ trùm và Thú Vương |
| `src/save/schema.ts`, `migrate.ts`, `hanh-trang.ts`, `core/progress.ts` | Nâng `SAVE_VERSION` từ **21** lên **22**, thêm `mat.hoPhu` (mặc định 0), kiểm dữ liệu hỏng và `r <= 15` |
| `src/ui/lo-ren-cuong.ts`, `lo-ren-de.ts`, `trang-lo-ren.ts`, `sach-mon.ts`, `trang-do-giam.ts`, `trang-phuc-loi.ts`, `styles/cuong-hoa.css` | Giao diện cường hóa +15, hoạt cảnh búa và mảnh vỡ, thẻ viền ô đồ 4 mức |
| `src/render/cuong-hoa.ts`, `ve-nguoi.ts`, `hero.ts` | Hào quang bốn mức trên vũ khí đang cầm |
| `src/dev/nhan-vat-thu.ts`, `src/data/cong-tich-sau.ts` | Nhân vật thử mức "Mở hết" lên +15, thêm 50 Hộ Khí Phù và 99.999 yêu cốt; công tích `tt_cuong_hoa` kéo mốc tới +15 (tổng sổ giữ 883/900 Duyên Ngọc) |

## 5. Nghiệm thu

- [x] `luat/cuong-hoa`: đủ 15 số và đúng chiều tăng/giảm, đo 20.000 lần mỗi bậc +6..+15 lệch dưới 1,5 điểm phần trăm, +1..+5 không bao giờ xịt, tụt bậc, vỡ mất đồ ở cả ô mặc và túi, bản mệnh rơi về +7, Hộ Khí Phù giữ đồ và chỉ mất khi xịt, mua 40 Duyên Ngọc, nguồn rơi trùm và Thú Vương, thiếu nguyên liệu không đập được, bản lưu 21 lên 22 và dữ liệu hỏng.
- [x] `hinh/cuong-hoa`: máy tính 1280 × 800 và điện thoại ngang 844 × 390, bố cục `GOOD_LAYOUT`, bấm hai lần mới đập khi có thể vỡ, vỡ thì món biến mất khỏi túi, đồ +15 có hào quang trên ô đồ và trên người nhân vật.
