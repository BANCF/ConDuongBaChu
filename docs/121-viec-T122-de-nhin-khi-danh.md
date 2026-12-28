# Việc T122: Trên điện thoại phải nhìn ra mình đang đánh

## Mục tiêu

Khi chơi trên điện thoại ngang (`844x390`, `667x375`) và dọc (`390x844`), người chơi nhìn rõ nhân vật của mình trong thôn đông nhà, trong hang tối và khi bị năm quái vây đánh nổ phản ứng dây chuyền: không bị lõi nổ trắng che mất thân người, không bị số sát thương hay tên quái đè lên thân, không bị nút hoa sen ngồi thiền đè chữ nhiệm vụ. Kèm sửa mép khe tối của chiêu `khai_thien` (T121) và chuẩn bị 6 ảnh so mức phóng (`1`, `1.25`, `1.5`) để chủ dự án chọn.

## Đã làm

1. **Số sát thương gọn, gộp nhịp, không che người (`src/core/so-sat-thuong.ts`, `src/core/damage.ts`, `src/render/co-chu.ts`, `src/render/text.ts`)**
   - Giới hạn tối đa 6 số trên màn hình cùng lúc (`MAX_SO = 6`). Đòn thường cùng nhịp (cửa sổ `0,08s`, trần giữ tổng `0,25s`, không kéo lùi tuổi số) gộp đúng tổng; chí mạng luôn đứng riêng.
   - Thứ tự nhường chỗ khi chạm trần: bỏ số thường cũ nhất, rồi số hồi máu, rồi gộp hai số chí mạng cũ nhất, cuối cùng mới tới số nhân vật mất máu (`-123`).
   - Giữ đúng nhịp gọi `rand(-6, 6)` trong `damage.ts` để không làm lệch chuỗi ngẫu nhiên của các bài kiểm cân bằng cũ.
   - Xếp số theo cung phía trên khung thân và đạo hiệu nhân vật, tách số trùng mép trên sang ngang, số chí mạng to và đậm rõ hơn số thường. Máy tính giữ nguyên cỡ chữ gốc.
2. **Tên quái gọn nhưng giữ đủ cảnh giới, tránh tuyệt đối khung thân nhân vật (`src/render/text.ts`, `src/render/xep-ten.ts`, `src/render/quai-thanh.ts`)**
   - Trên màn nhỏ (`manNho()`), chỉ hiện tên cho 1 con đang nhắm (`chonQuaiDangNham`), tinh anh và trùm; bầy thường chỉ giữ thanh máu mảnh và chỉnh lại `zScale` theo `zoom` để ngọc nguyên tố trên màn dpr 3 cân đối, không to choán thân người.
   - Giữ đủ cảnh giới (`Tên · Cảnh giới`) cho cả con đang nhắm trên điện thoại để người chơi biết mạnh yếu và giữ xanh `ten-noi.spec.ts`.
   - Thêm `placeFoeLabel` coi khung thân nhân vật là vùng cấm: khi quái đứng ngay dưới chân người thì dời tên xuống dưới chân quái hoặc sang hai bên, hết chỗ thì ẩn (`giao với khung thân = 0`).
3. **Nhân vật nổi rõ khỏi nền và không bị phản ứng dây chuyền lóa trắng che mất (`src/core/damage.ts`, `src/combat/fx.ts`, `src/render/net/bloom.ts`, `src/render/net/he.ts`, `src/render/net/index.ts`, `src/render/hero.ts`, `src/render/ve-nguoi.ts`, `src/render/view.ts`)**
   - Thêm viền bóng mảnh quanh dáng nhân vật của người chơi và một vòng định vị đơn màu ngà ấm dưới chân trên lớp `#tx`.
   - Trong `triggerReaction` (áp cho cả 7 phản ứng, không đổi sát thương, tầm, thời gian, số con trúng hay chuỗi `rand()`): nổ dây chuyền trong `0,2s` chỉ một con đầu (`chinh`) phát vụ nổ / cột sét / vòng băng / cụm gai chính, các con còn lại chỉ phát tia nhỏ.
   - Hiệu ứng nổ, cột, gai chạm khung thân người tắt lớp tranh phủ đục (`tranh: 0`) hoặc vẽ sau lưng ở nhánh fallback Phaser; gai mọc trùng đầu người được đẩy nhẹ ra mép ngoài vòng chân; lớp tổng hợp `#hd` (`bloom.ts`, `he.ts`) mở cửa sổ chuyển mờ quanh thân nhân vật để giữ nguyên vành lửa, tia sét, hạt văng bên ngoài mà không phủ lõi trắng lên mặt người; trần đèn động `tranDen` trong `view.ts` tự dịu theo độ sáng nền `nenCur` để nền tuyết ban ngày không làm cháy trắng tóc.
4. **Tách nút hoa sen ngồi thiền khỏi dòng nhiệm vụ (`src/styles/dien-thoai.css`)**
   - Trên điện thoại ngang và dọc, đặt `#bThien` gọn trong dải đầu góc trái và tạo khoảng đệm phía trên `#viec` cho cả trạng thái chưa cầm và đã cầm vũ khí. Không đổi bố cục máy tính.
5. **Tham số so mức phóng điện thoại ở bản kiểm (`src/render/nhin-thu.ts`, `src/render/view.ts`)**
   - Giữ nguyên mức phóng mặc định (`zoomDienThoai`). Thêm `?nhin=1.25` và `?nhin=1.5` chỉ chạy ở `localhost`, `127.0.0.1`, `[::1]` tại bản phát triển hoặc bản kiểm (`VITE_GIA_LAP=1`).
6. **Làm mềm mép khe tối `khai_thien` (`src/skills/than-thong-linh-ve.ts`)**
   - Vẽ khe tối bằng 7 lớp đa giác lông mềm (`SEG = 28`, dùng sẵn mảng đệm tĩnh), vuốt nhọn hai đầu, giữ nguyên nhịp chiêu.

## Bài kiểm và số đo

- **Bộ luật và quy chuẩn (`node kiem-anti.mjs luat`)**: xanh toàn bộ (`tsc, prettier, vitest: 0 0 0`), gồm `so-sat-thuong.test.ts` kiểm gộp tổng, giữ chí mạng, chuỗi 3s, thứ tự nhường chỗ, `placeFoeLabel` tránh khung thân, chọn quái nhắm và khóa `?nhin`.
- **Bài kiểm hình dễ nhìn (`node kiem-anti.mjs hinh de-nhin`, 10/10 xanh)**:
  - `844x390`: `maxSo = 6`, số đè thân `0.0%` (`<= 15%`), tên quái đè thân `0px`, `tenThuong = 1` (có `·`), hoa sen giao nhiệm vụ `0px`.
  - `667x375`: `maxSo = 6`, số đè thân `0.0%`, tên quái đè thân `0px`, `tenThuong = 1`, hoa sen giao nhiệm vụ `0px`.
  - `390x844`: `maxSo = 6`, số đè thân `0.0%`, tên quái đè thân `0px`, `tenThuong = 1`, hoa sen giao nhiệm vụ `0px`.
  - Độ rõ thân nhân vật (`tyLeRoThan >= 60%`) và điểm gần trắng (`R,G,B > 235 <= 10%`) khi 5 quái vây quanh đồng loạt nổ phản ứng ở 5 nhịp `60 / 120 / 180 / 260 / 400 ms`:
    - `844x390 hoa+loi`: rõ `70.6% / 70.6% / 71.4% / 90.0% / 78.5%`, trắng `5.5% / 5.6% / 5.2% / 1.4% / 0.9%`.
    - `844x390 hoa+moc`: rõ `74.8% / 76.3% / 72.7% / 89.3% / 80.3%`, trắng `5.6% / 5.2% / 4.9% / 0.7% / 1.3%`.
    - `844x390 bang+hoa`: rõ `70.0% / 70.3% / 68.2% / 92.4% / 83.3%`, trắng `4.3% / 4.3% / 4.0% / 2.3% / 0.8%`.
    - `844x390 bang+thuy`: rõ `69.0% / 68.9% / 69.0% / 86.4% / 83.7%`, trắng `3.3% / 3.5% / 3.3% / 1.6% / 1.7%`.
    - `1280x800 hoa+loi`: rõ `74.7% / 74.4% / 73.6% / 89.4% / 84.7%`, trắng `5.5% / 5.7% / 5.7% / 2.2% / 1.6%`.
    - `1280x800 hoa+moc`: rõ `79.5% / 80.1% / 78.9% / 93.7% / 88.6%`, trắng `5.3% / 5.1% / 5.3% / 1.2% / 1.5%`.
    - `1280x800 bang+hoa`: rõ `74.7% / 74.8% / 73.8% / 90.5% / 87.0%`, trắng `4.2% / 4.3% / 4.3% / 1.3% / 1.0%`.
    - `1280x800 bang+thuy`: rõ `74.3% / 74.0% / 74.4% / 91.6% / 89.3%`, trắng `3.3% / 3.4% / 3.3% / 0.9% / 1.4%`.
- **Các bài kiểm hình liên quan**:
  - `node kiem-anti.mjs hinh ten-noi`: `4/4` xanh (máy tính, laptop thấp, điện thoại ngang và dọc).
  - `node kiem-anti.mjs hinh linh-cap-rieng`: `2/2` xanh (độ rõ thân 6 thần thông đạt `81.6%` tới `99.9%`).
  - `node kiem-anti.mjs hinh hieu-ung`: `7/7` xanh.
  - `node kiem-anti.mjs hinh dien-thoai`: `6/6` xanh.
  - `node kiem-anti.mjs phim khai_thien`: trắng cả khung cao nhất `0.1%`, quanh nhân vật `1%`, che trên 30%: `0/15`.

## Ảnh so mức phóng (`844x390`) và ảnh phản ứng

Mức phóng thực đo: `?nhin=1` cho `zoom = 2`, `?nhin=1.25` cho `zoom = 2.5`, `?nhin=1.5` cho `zoom = 3`.

- Trong thôn (`bt_thon`, `640, 555`): `test-results/so-nhin/thon-1.png`, `thon-1.25.png`, `thon-1.5.png`.
- Cảnh năm quái vây đánh (`bt_nguyen`, `640, 500`): `test-results/so-nhin/danh-1.png`, `danh-1.25.png`, `danh-1.5.png`, `may-tinh-danh.png`.
- Ảnh 4 phản ứng (`hoa+loi`, `hoa+moc`, `bang+hoa`, `bang+thuy`) ở `844x390` và `1280x800`: `test-results/so-nhin/phan-ung/`.

## Điểm còn yếu

- Trên màn dọc `390x844`, dải nhắc tạm `"Xoay ngang màn hình để chơi"` (tự ẩn sau 7 giây đầu) có thể trùng vùng với số sát thương vừa bay lên trong vài giây đầu.
- Khi một con quái đứng ngay dưới chân nhân vật (cách khoảng 32-34 đơn vị), thanh máu mảnh và viên ngọc ấn hệ trên đầu con quái đó vẫn nằm sát vùng gót chân nhân vật.
- Ở `?nhin=1.5` (`zoom = 3`) trên `844x390`, nhân vật và quái rõ nhất nhưng khi cả 6 số xếp cùng lúc lên cung trên thì hàng số cao nhất sát mép trên màn hình.
