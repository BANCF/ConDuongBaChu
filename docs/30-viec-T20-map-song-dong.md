# T20: map sống động, khung hình xa hơn, bản đồ kiểu game nhập vai

Làm trên nhánh `viec/T20-map-song-dong`, tách từ `viec/T06-khu-va-cong`. Đọc [23](23-the-gioi.md), [02](02-chuan-my-thuat.md), [03](03-chuan-giao-dien.md), [09](09-noi-dung-truyen.md).

Thầy Bằng xem map T06 ngày 23/12/2026: quá đơn giản, thiếu ngoại cảnh, người, quái con; khung hình quá gần, sau này đông người sẽ rối. Thầy đã xem ảnh thử và chốt **khung mức vừa, cảnh dày như ảnh thử**, thêm bản đồ nhỏ có chấm người, tên map, bấm ra bản đồ lớn.

Ảnh thử nằm ngoài kho, ở `BUILD/Conduongbachu/xem-thu-map/`: 2 và 5 là mức dày cảnh cần đạt, 7 là bản đồ nhỏ, 8 là bản đồ lớn. `bo-tri-thu.py` ở cùng chỗ là bố trí thử, dùng làm gợi ý, không chép nguyên: còn vài chỗ vật đè nhau, và người, thú trong đó đứng yên.

## Việc cần làm

Bước vào thôn là thấy một nơi có người đang sống. Ra đồng là thấy thú, dấu tích cũ, nhiều loại quái. Nhìn bản đồ là biết mình ở đâu, ai ở đâu, đi đâu tiếp.

| Đợt | Kết quả nộp | Đặt ở |
| --- | --- | --- |
| 1 | Ba mức khung hình, bản đồ nhỏ mới, bản đồ lớn | `src/render/view.ts`, `src/ui/minimap.ts`, `src/ui/ban-do.ts`, `index.html`, `src/styles/main.css` |
| 2 | Cảnh vật, nền đất, dân làng, thú, khói lửa cho bốn khu | `src/data/the-gioi/bang-thien/`, `src/data/the-gioi/nguoi.ts`, `src/render/dan-lang.ts`, `cong-cu/hinh/` |
| 3 | Ba loại quái mới, sói đầu đàn, nếp sống của quái | `src/data/quai.ts`, `src/core/packs.ts`, `src/core/foes.ts`, `src/render/foes.ts` |

Mỗi đợt một commit, có bài kiểm riêng, Claude kiểm xong mới sang đợt sau. Hết đợt 2 thì gửi ảnh cho thầy xem trước khi làm đợt 3.

## Đợt 1: khung hình

Gọi `z` là mức phóng tính theo công thức đang có trong `resize()`.

| Mức | Mức phóng | Màn 1920 × 1080 | Điện thoại 390 × 844, dpr 3 |
| --- | --- | --- | --- |
| Gần | `z` | 3, như hiện nay | 4 |
| Vừa, mặc định | `round(z × 2 / 3)`, riêng `z = 2` thì giữ 2 | 2, thấy rộng gấp 2,25 lần | 3 |
| Xa | `floor(z / 2)`, ít nhất 1 | 1 | 2 |

- Luôn là số nguyên. Hai mức ra cùng số thì gộp làm một, không để nút bấm mà không đổi gì. Ví dụ màn 1280 × 800 chỉ có hai mức: 2 và 1.
- Khung không được rộng hơn ảnh nền của khu. Rộng hơn thì tự tăng mức phóng cho tới khi vừa (Bạch Hổ Nhai nhỏ, mức xa sẽ gặp).
- Đổi bằng lăn chuột trên khung game, phím `-` và `=`, và một dòng "Khung hình" trong bảng tạm dừng (điện thoại dùng cách này). Nhớ theo máy, không ghi vào bản lưu nhân vật.
- Màn chọn nhân vật giữ nguyên.
- Quái hồi lại cách người chơi ít nhất **350** đơn vị thay cho 200, vì khung rộng hơn sẽ thấy quái hiện ra trước mặt. Hiện dần trong 0,6 giây.

## Đợt 1: bản đồ nhỏ

- Nền là **hình thật của khu thu nhỏ**: ảnh nền cộng nhà, cây trong `props`. Dựng một lần khi vào khu, dùng chung cho bản đồ lớn, rời khu thì giải phóng. Thêm nhà vào dữ liệu thì bản đồ tự có.
- Nhìn quanh người chơi, không phải cả khu: bề ngang khoảng 790 đơn vị. Tới bìa khu thì dừng, không để lộ khoảng đen.
- Trên cùng là tên khu. Dưới cùng là tọa độ người chơi (`x / 8, y / 8`, làm tròn) và chữ "M: bản đồ lớn" (cảm ứng thì ghi "Chạm: bản đồ lớn").

| Chấm | Màu | Nguồn |
| --- | --- | --- |
| Người chơi | mũi tên trắng, xoay theo hướng nhìn | |
| Nhân vật có tên | vàng `#ffd84a`, to | `npcs` |
| Dân làng | vàng sẫm `#d9b23c`, nhỏ | `folk` |
| Quái | đỏ `#ff5a4a`; đầu đàn và trùm to gấp rưỡi | quái đang sống |
| Cổng | thoi xanh `#78ecff`; ngoài tầm nhìn thì mũi tên ở mép kèm tên khu | `gates` |
| Có nhiệm vụ | dấu `!` xanh lá `#7dff8a` trên đầu chấm người | `game.markers`, T08 mới bật |
| Người chơi khác | xanh dương `#6fb4ff` | chừa sẵn, O04 mới bật |

- Cỡ phần hình (đổi ở T65, [docs/71](71-viec-T65-giao-dien-net.md)): hình tròn, đường kính 204 ở màn rộng từ 1600; 168 ở màn nhỏ hơn; 84 ở điện thoại ngang. Trước T65 là 236 × 190, 190 × 150, 120 × 80. Điện thoại dọc giữ cách cũ: ẩn sau nút "Bản đồ". Không đè nút, thanh máu, cụm nút chiêu.

## Đợt 1: bản đồ lớn

Mở bằng phím `M` hoặc chạm bản đồ nhỏ. Đóng bằng `M`, `Esc`, nút "Đóng".

- Hiện cả khu, cùng các chấm trên. Thêm chữ: tên nhân vật, tên nhà lớn, tên bãi quái kèm cảnh giới, tên khu ở mỗi cổng. Dân làng chỉ có chấm, không có chữ.
- Tên nhà lấy từ trường mới `places: { name, x, y }[]` của khu.
- Chữ đè nhau thì dời chữ, ưu tiên cổng, rồi người, rồi nhà. Không chữ nào bị cắt ở mép.
- Cột bên: chú giải màu, danh sách người trong khu kèm vai trò. Điện thoại dọc thì cột này nằm dưới bản đồ.
- **Game không dừng** khi mở bản đồ, vì sau này chơi chung. Vẫn đi được bằng phím. Bị đánh thì bản đồ tự đóng.
- Ngoài phạm vi: bấm vào bản đồ để tự đi, vì cần tìm đường. Đó là việc T21.

Không chép khung, biểu tượng, phông hay cách bày của game nào khác. Chỉ dùng màu, viền, phông ở [03](03-chuan-giao-dien.md).

## Đợt 2: cảnh vật bốn khu

Hình lấy từ `cong-cu/hinh/nguon/jade-pass/` (`town`, `village`, `locals`, `spirits`, `flora`, `mountain`), không vẽ mới, không tải thêm.

| Khu | Cụm cảnh phải có | Người và thú |
| --- | --- | --- |
| Tuyết Khê Thôn | Từ đường treo cờ, đèn lồng; dãy chợ 5 quầy; quán trà có bàn ghế ngoài trời; lò rèn; sân tập có hình nộm; sân khấu có trống, ghế; kho lúa có cối xay, rơm, hàng rào; bến cá; tường và hai chòi canh ở cổng đông; rừng thông quanh thôn | 4 người có tên, ít nhất 18 dân làng, 10 thú |
| Hàn Uyên Tuyết Nguyên | Trại lữ khách có lều, lửa; phế tích cột đổ; khu mộ; miếu nhỏ bên đường; xương thú; tháp canh cũ; rừng thông thưa, có lối mòn | Tiêu Vệ, 3 lữ khách, 12 thú hoang |
| Băng Phách Động | Cụm tinh thạch phát sáng, nhũ băng, bệ đá cổ, xe mỏ và đồ thợ mỏ bỏ lại, xương | Không có người |
| Bạch Hổ Nhai | Tượng đá hai bên lối vào, cờ rách, vết cào, xương quanh chỗ trùm | Không có người |

- **Độ dày:** thôn từ 150 vật, Tuyết Nguyên từ 130, động từ 70. Ở mức vừa trên màn 1920 × 1080, đứng bất kỳ đâu đi tới được cũng thấy ít nhất 6 vật, trừ mặt hồ.
- **Không rải đều.** Vật đi thành cụm có lý do: quầy có người bán, lửa có người ngồi. Giữa các cụm có khoảng trống để đi và đánh nhau.
- Lối đi giữa các cổng rộng từ 60 đơn vị, không vật cản. Quanh cổng 150 đơn vị không có quái, như cũ.
- **Nền đất** sửa trong `tao-nen.py`: lối mòn nối các cụm, ruộng phủ tuyết cạnh kho lúa, gờ tuyết, vết xe, dấu chân. Mặt nạ nước `*.nuoc.bin` phải giữ y nguyên từng byte.
- **Chuyển động nhỏ:** khói bếp từ nóc nhà, lửa trại, cờ và đèn lồng đung đưa, tuyết rơi, chân để lại dấu trên tuyết 4 giây. Máy bật "giảm chuyển động" thì tắt đung đưa và tuyết rơi. Đèn động vẫn tối đa 22, lấy 22 cái gần khung nhất.
- Vật ngoài khung thì không vẽ.

### Dân làng và thú

```ts
interface Folk {
  art: string;                         // 'n/0'..'n/15', 's/0'..'s/24'
  kind: 'dan' | 'tre' | 'thu';
  path: [number, number][];            // một điểm thì đứng tại chỗ
  wait: [number, number];              // nghỉ ở mỗi điểm, giây
  shy?: number;                        // người chơi lại gần hơn số này thì bỏ chạy
}
```

- Thêm `folk: Folk[]` vào `Zone`. Chỉ để nhìn: không va chạm, không bị đánh, không dùng bộ ngẫu nhiên của lõi, nên đặt ở `src/render/`.
- Dân đi 22 đơn vị mỗi giây, trẻ con 55, thú 30. Hươu, hạc, thỏ có `shy` 90: chạy ra xa, 20 giây sau mới về.
- Ít nhất một nửa dân làng có đường đi từ 2 điểm. Có người bán đứng ở quầy, lính đi tuần cổng, hai đứa trẻ đuổi nhau quanh giếng.
- Hình dân và thú chỉ có **một dáng đứng**, không có khung bước chân. Lúc đi thì nhún 1 đến 2 điểm ảnh theo nhịp bước và lật theo hướng; lúc đứng thì nhấp nhô 1 điểm ảnh.
- Đường đi không cắt qua nhà, nước. Có bài kiểm.

### Nhân vật có tên

- `src/data/the-gioi/nguoi.ts` có mã, tên, vai trò, hình, đúng [09](09-noi-dung-truyen.md). Đợt này chỉ cần 5 người: `hanbatung`, `thachdainguu`, `bachtocam`, `tieutuyet` ở thôn, `tieuve` ở Tuyết Nguyên. Khách áo tím chưa xuất hiện.
- Đứng tại chỗ, tên màu vàng hiện trên đầu khi người chơi trong 160 đơn vị. **Chưa nói chuyện được**, phần đó là T07.

## Đợt 3: quái

Thêm loại quái mà không thêm cách đánh mới: mỗi loại mượn hành vi của một loại đang có.

| Mã | Tên (Tự đặt) | Hình | Hành vi mượn | Sinh lực | Công | Tốc độ | Ở đâu |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `tuyet_vien` | Hàn Sơn Tuyết Viên | `wild/wildB2` | `truc` | × 1,5 | × 1,3 | × 0,85 | Tuyết Nguyên, 2 bãi × 2 con |
| `u_hon` | Băng Nguyên U Hồn | `wild/wildA2` | `den` | × 0,8 | × 1 | × 1,1 | Khu mộ ở Tuyết Nguyên, 1 bãi × 4 con |
| `thach_su` | Trấn Động Thạch Sư | `lion_motion` | `da` | × 1,6 | × 1,2 | × 0,8 | Băng Phách Động, 2 bãi × 2 con |
| `soi_dau_dan` | Sương Nha Lang Vương | sói đổi màu, to 1,5 lần | `da` | × 2,5 | × 1,3 | × 1 | Tuyết Nguyên, 1 con ở bãi sói xa cổng nhất |

- `Pack` thêm `loai?: string` và `nep?: 'dao' | 'ngu' | 'canh'`. `Foe` thêm `loai?`. Không có `loai` thì chạy y như cũ. **Không đổi các mã `truc`, `den`, `da`, `boss`.**
- Sói to 1,5 lần làm sẵn trong công cụ đóng gói (`s2x` rồi thu về), không phóng lúc vẽ.
- Nếp sống khi chưa thấy người: `dao` đi vòng trong bãi, thỉnh thoảng dừng; `ngu` nằm yên, chỉ để ý khi người vào trong 70 đơn vị; `canh` đứng quanh một vật như mộ hay bệ đá. Mỗi khu có quái dùng ít nhất hai nếp.
- Các bãi cũ giữ nguyên số con, vì nhiệm vụ ở [09](09-noi-dung-truyen.md) đếm theo đó. Bãi sói ở thôn không đổi: người mới còn tay không. Cả khu tối đa 40 quái.
- Sói đầu đàn tính là một Sương Nha Lang khi đếm nhiệm vụ. Cho tu vi gấp 3, T02 đọc từ trường `tv` trong `quai.ts`.

## Nghiệm thu

Đợt 1:

- [ ] Ba cỡ màn của [03](03-chuan-giao-dien.md) và 1920 × 1080: đổi hết các mức, không vỡ hình, không lộ mép ảnh nền. Tải lại vẫn nhớ mức.
- [ ] Bản đồ nhỏ và lớn: mọi cổng, người, quái đang sống có chấm đúng chỗ, sai lệch dưới 3 điểm ảnh. Bài kiểm so với dữ liệu.
- [ ] Bản đồ lớn mở, đóng được bằng phím, chuột, chạm. Không chữ nào đè nhau hay bị cắt, cả bốn khu.
- [ ] Vào khu mới, dựng hình bản đồ dưới 60 mili giây trên máy đang làm. Qua lại hai khu 20 lần, bộ nhớ không tăng dần.

Đợt 2:

- [ ] Đủ cụm cảnh, độ dày, số người và thú như bảng. Có bài kiểm đếm.
- [ ] Không vật nào trên nước, trên cầu, trên lối đi, hay đè lên vật khác. Bot đi từ thôn tới nhai rồi về không kẹt.
- [ ] Mặt nạ nước không đổi một byte.
- [ ] Khung hình ở mức vừa không thấp hơn bản T06 quá 10% trên cùng máy. Thử thêm với 20 người giả đứng trong thôn. Ghi số đo.
- [ ] Dung lượng theo [02](02-chuan-my-thuat.md): atlas trong 2048 × 4096, mỗi nền dưới 1,2 MB, lúc mở game dưới 5 MB. Ghi số đo.
- [ ] Ảnh bốn khu ở mức vừa, 1920 × 1080, để thầy so với ảnh thử.

Đợt 3:

- [ ] `npm run can-bang` ra đúng bảng số cũ, không lệch một đơn vị.
- [ ] Mỗi loại quái mới: hiện đúng tên, đánh được, bỏ cuộc và về bãi, hồi lại đúng luật.
- [ ] Quái ngủ không dậy khi đi ngang cách 80 đơn vị. Không quái nào hiện ra trong 350 đơn vị quanh người chơi.

Cả ba đợt: `npm run kiem-tra` và `npm run test:hinh` xanh.

## Lưu ý

- Bài kiểm hình T06 cho bản đồ nhỏ giữ nguyên, không sửa. Bài nào đỏ vì cỡ mới thì báo, không nới.
- Atlas thử khi thêm đủ hình cao 1495, còn dư chỗ. Mã hình: `n/0` tới `n/15`, `s/0` tới `s/24`. T07 dùng lại, không đóng gói lần nữa.
- Mỗi file trong `src/` dưới 750 dòng. `khu.ts` sẽ quá dài thì tách mỗi khu một file.
- Thêm hình thì thêm dòng vào [06](06-nguon-va-giay-phep.md).
- Ngoài phạm vi: nói chuyện, nhiệm vụ, tự đi, nhạc, ngày đêm, ba đại lục kia (T16 làm theo khuôn này).

## Thầy xem ảnh đợt 2, 23/12/2026

Thầy bảo: thôn phải có nhà dân, sầm uất hơn; Tuyết Nguyên và động thêm cây cối, cảnh vật, quái nhiều hơn; Bạch Hổ yếu quá, làm mạnh lên, sửa cả địa hình quanh trùm. Phần này thay cho chỗ nào ở trên nói khác.

### Đợt 2 bổ sung: cảnh

| Khu | Phải có thêm |
| --- | --- |
| Tuyết Khê Thôn | Từ 26 ngôi nhà (nay 11), trong đó ít nhất 15 nhà dân, xếp thành ba xóm có ngõ: xóm bắc sau Từ đường, xóm tây cạnh Nhà trọ, xóm đông nam sau Tửu lầu. Mỗi nhà dân có sân riêng: hàng rào, củi, rơm, chum, phơi đồ, gia súc. Từ 36 dân làng. Chợ kín hai bên đường, quầy san sát |
| Hàn Uyên Tuyết Nguyên | Từ 260 vật. Ba cánh rừng thông dày có lối xuyên qua, bụi cây tuyết, gốc đổ, tảng đá, dòng suối đóng băng nhỏ. Không còn khoảng trắng nào rộng quá 200 đơn vị, trừ mặt hồ và bãi quái |
| Băng Phách Động | Từ 150 vật. Rừng tinh thạch, cụm nhũ băng cao, nấm và rêu phát sáng, cột đá chia động thành các hốc, xác khôi lỗi, lán thợ mỏ bỏ hoang |
| Bạch Hổ Nhai | Làm lại, xem mục dưới |

- Vùng an toàn của thôn nới từ 330 lên 430 để ôm hết các xóm. Bãi sói vẫn ở ngoài.
- Nhà dân chỉ có hai dáng (`home`, `hut`), nên công cụ đóng gói làm thêm 3 màu mái cho mỗi dáng, kèm lật ngang, để các xóm không giống nhau.
- Cổng đông của thôn: bỏ cầu đá nằm trên đất liền, thay bằng cổng làng ghép từ tường, chòi canh, cờ.
- Đèn, lửa trên nền tuyết đang cháy trắng cả mảng. Hạ độ sáng để còn thấy vân tuyết: không điểm nền nào vượt 235 trên 255 ở cả ba màu.
- Ruộng cạnh kho lúa trông như tấm tôn. Vẽ lại: mép lượn, luống cong nhẹ, gốc rạ lộ qua tuyết.

- **Tắt hư ảnh rồng và khí tức quanh nhân vật** ở mọi chế độ: thầy thấy rối mắt, sau này thêm lại. Giữ mã, có cờ bật lại.

### Bạch Hổ Nhai: địa hình mới

Bỏ nền `tuyet.png` dùng chung, làm nền riêng `bt_nhai.png`, khu **1100 × 900** đơn vị. Sân cũ `tuyet` cho chế độ `fight` giữ nguyên.

- Mỏm núi treo giữa vực: quanh sân là vách đá và vực sâu có mây trôi, không đi vào được (dùng chung mặt nạ với nước).
- Từ cổng nam đi lên một con đường hẹp có bậc đá, hai hàng tượng sư tử, cờ rách, rồi mới tới sân.
- Sân đấu tròn rộng khoảng 520 đơn vị, nền nứt vỡ, vết cào lớn. Phía bắc là hang ổ của Bạch Hổ: cửa hang, xương chất đống.
- Bốn **cột băng** trong sân, là vật cản dùng được khi đánh trùm.
- Gió tuyết mạnh hơn hẳn các khu khác.
- Bản lưu đang đứng ở nhai mà tọa độ cũ rơi xuống vực thì đưa về đầu đường.

### Đợt 3 bổ sung: quái đông hơn

Trần mỗi khu là **70** con thay cho 40.

| Khu | Bãi và số con | Tổng |
| --- | --- | --- |
| Tuyết Nguyên | Sương Nha Lang 4 bãi × 7; Hàn Thạch Khôi 3 × 5; Hàn Sơn Tuyết Viên 3 × 2; Băng Nguyên U Hồn 2 × 5; Sương Nha Lang Vương 1 | 60 |
| Băng Phách Động | Huyễn Kính Yêu 5 × 6; Trấn Động Thạch Sư 3 × 2; Hàn Tủy Ngô Công 2 × 4 | 44 |
| Tuyết Khê Thôn | giữ nguyên 3 con sói gầy | 3 |

- Hàn Tủy Ngô Công (Tự đặt), mã `ngo_cong`, hình `wild/wildB4`, mượn hành vi `da`, sinh lực × 0,7, công × 0,9, tốc độ × 1,4.
- **Hồi từng con**, không đợi cả bãi chết: con nào chết thì 15 giây sau có con khác. Được hiện trong tầm nhìn, cách mọi người chơi ít nhất 160 đơn vị, chui lên từ tuyết trong 0,8 giây, lúc đó chưa đánh và chưa bị đánh. Lý do: khu đông người chơi mà bắt quái hồi ngoài tầm nhìn thì bãi trống mãi. Luật 350 đơn vị ở đợt 1 bỏ.
- Cùng lúc tối đa **8** con đuổi một người chơi. Con thứ 9 để ý thì đứng gầm gừ, chờ có chỗ.

### Hàn Uyên Bạch Hổ

Nay 2.900 sinh lực, người chơi gây khoảng 110 tới 170 mỗi giây, nên trận chỉ dài nửa phút. Chỉ đổi con trong thế giới (`loai: 'bach_ho'` trong `quai.ts`), trùm của chế độ `fight` giữ nguyên để `can-bang` không đổi.

| Thứ | Cũ | Mới, số khởi điểm |
| --- | --- | --- |
| Sinh lực | 2.900 | 12.000 |
| Công | 32 | 44 |
| Cỡ hình | 1 | 1,5 lần, làm sẵn trong công cụ đóng gói |
| Trận dài | khoảng 30 giây | 2 tới 4 phút |

Ba giai đoạn, đổi ở 65% và 30% sinh lực. Mỗi lần đổi: gầm, đẩy lùi người chơi, 1,5 giây không nhận sát thương.

| Giai đoạn | Đòn |
| --- | --- |
| 1 | Ba đòn cũ: giậm băng, tỏa đạn, lao húc. Thêm **vuốt quét** hình quạt phía trước khi người chơi đứng sát |
| 2 | Lao húc 2 lần liền. Thêm **vòng gai băng** khép từ ngoài vào, chừa một khe để thoát. Gọi 2 con Sương Nha Lang, một lần |
| 3 | Lao húc 3 lần liền, nhịp nghỉ ngắn đi 30%. Thêm **bão tuyết**: 6 vùng băng rơi liên tiếp quanh sân |

- **Húc trúng cột băng thì cột vỡ, Bạch Hổ choáng 2,5 giây và nhận thêm 30% sát thương.** Cột mọc lại sau 40 giây. Đây là cách đánh khôn, người chơi tự khám phá.
- Đòn nào cũng có vùng đỏ báo trước, ít nhất 0,85 giây theo [02](02-chuan-my-thuat.md). Không đòn nào một phát lấy quá 35% sinh lực đầy.
- Chỉnh số tới khi đạt: bot đứng im đánh, không né thắng dưới 15% số trận; bot biết bước ra khỏi vùng đỏ thắng từ 60% tới 90%, trận dài 2 tới 4 phút. Đo 36 bộ nhân vật như `can-bang`, để trong file kiểm riêng `cong-cu/test/can-bang/bach-ho.test.ts`, ghi bảng vào `HANDOFF-LOG.md`.
- T02, T14, T15 đổi sức người chơi thì đo lại bảng này.

### Nghiệm thu thêm

- [ ] Đếm đủ số nhà, vật, người, quái như các bảng trên.
- [ ] Bot đi từ thôn tới nhai rồi về, vào được mọi xóm và cả ba cánh rừng, không kẹt.
- [ ] Đủ 70 quái trong khu và 20 người giả: khung hình không thấp hơn bản T06 quá 10% ở mức vừa.
- [ ] Hạ một con: 15 giây sau có con khác, không hiện sát người. Không bao giờ quá 8 con cùng đuổi.
- [ ] Bạch Hổ đạt hai mức thắng ở trên; đổi giai đoạn đúng một lần mỗi mốc; ra khỏi vòng thì trận đặt lại đủ máu, đủ cột, hết sói gọi thêm.
- [ ] `can-bang` cũ không lệch một đơn vị.
