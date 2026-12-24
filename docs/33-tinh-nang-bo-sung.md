# Tính năng bổ sung

Ngày 23/12/2026 thầy Bằng bảo xem game Bát Hoang Lục (chơi trên web) để học cái hay, và đề xuất thêm tính năng. File này ghi kết quả. **Chỉ học ý và cách sắp xếp; không lấy hình, tiếng, khung, biểu tượng, tên chiêu hay tên địa danh của game đó** (AGENTS.md).

## Đã xem gì ở game tham khảo

| Phần | Điều đáng học | Áp vào Linh Khư Ký |
| --- | --- | --- |
| Bảng nhân vật | Cột dọc sát trái, chỉ số chia nhóm | Đã làm ở T22 |
| Bảng Menu | Chia nhóm (Hay dùng, Nhân vật và tu luyện, Giao dịch, Tông môn, Sự kiện), mỗi mục ghi phím tắt | Nút Mục và hàng nút góc phải; thêm nhóm khi có thêm bảng |
| Bản đồ khu | Ghi dải cảnh giới của khu, tên lối ra ở mép, điểm truyền tống, bấm để tự đi | [32](32-mo-rong-the-gioi.md) và T21 |
| Bản đồ thế giới | Mỗi khu một ô hình nhỏ, đánh dấu trùm, bấm để truyền tống | [32](32-mo-rong-the-gioi.md) |
| Bảng kỹ năng | Thuần thục từng loại vũ khí lên tầng bằng cách đánh quái, tầng mở chiêu | Mục "Thuần thục vũ khí" dưới |
| Theo dõi nhiệm vụ | Góc trái dưới thanh máu: tên việc, tiến độ "1/6 Diệt ...", bấm để mở | T08 |
| Đồng hồ và thời tiết | Giờ trong game, nắng mưa, có nút tắt thời tiết | Mục "Ngày đêm và thời tiết" |
| Hiệu ứng chiêu | Cột sét, xoáy nước, lửa nổ, vòng phù văn dưới chân; sáng, nhiều lớp, to | T23 dưới |

## Đề xuất, xếp theo thứ tự nên làm

### 1. T23: hiệu ứng chiêu đẹp hơn

Thầy thích phần vẽ chiêu của game tham khảo. Hiện chiêu của mình vẽ bằng nét và chấm, chưa có lớp sáng.

- Lớp sáng hòa cộng (Phaser `BlendModes.ADD`) cho lõi chiêu, vệt kiếm, tia sét, lửa: chồng lên nhau thì sáng gắt như phát quang.
- Mỗi chiêu lớn có ba lớp: vòng phù văn dưới chân lúc vận công, thân chiêu, mảnh vụn và khói tan sau cùng.
- Chiêu theo hệ có hình riêng: Lôi thì cột sét đánh xuống, Thủy thì xoáy nước, Hỏa thì nổ lửa có tàn bay, Băng thì gai băng mọc, Phong thì lốc. Dùng các tấm hình hiệu ứng có sẵn trong `cong-cu/hinh/nguon/jade-pass/` (`bolt.png`, `fire.png`, `thunder.png`, `ice.png`, `wind.png`, `circle.png`, `magic/`), cùng giấy phép MIT.
- Chiêu cuối (Hợp) chớp sáng nhẹ cả màn 0,1 giây và rung màn theo lực.
- Chữ nổi sát thương bạo kích to hơn, có viền và nảy lên.
- Cài đặt thêm "Hiệu ứng: Đầy đủ / Gọn" cho máy yếu; điện thoại mặc định Gọn nếu đo thấy dưới 50 khung mỗi giây.
- Không đổi sát thương hay vùng trúng; chỉ là hình. Bài kiểm: mọi chiêu của mọi vũ khí vẽ không lỗi, khung hình không tụt dưới 55 trên máy tính khi ra liên tục chiêu cuối giữa 8 con quái.

### 2. Mở rộng thế giới

Xem [32](32-mo-rong-the-gioi.md): U Nguyên, Hoàng Sa, Hải Châu mỗi nơi 4 khu, rồi bản đồ thế giới và truyền tống.

### 3. Thuần thục vũ khí (xong ở T29, xem [35](35-viec-T29-vu-ky-cong-phap.md))

- Mỗi loại vũ khí (Kiếm, Đao, Thương, Quyền, Cung, Trượng) có thanh thuần thục riêng. Hạ quái khi đang cầm loại đó thì thanh tăng, theo cùng bảng chênh lệch cảnh giới của T02.
- Tầng thuần thục mở chiêu: tầng 1 có chiêu khởi, tầng 2 chiêu đại đạo đầu, tầng 3 chiêu đại đạo thứ hai và thứ ba, tầng 4 chiêu cuối (Hợp).
- Thay cho cách mở chiêu bằng nhiệm vụ đang ghi ở [27](27-viec-T15-khoi-dau-trang-tay.md): người chơi tự thấy mình giỏi lên vì luyện, đúng tinh thần truyện. Nhiệm vụ vẫn tặng vũ khí mới.

### 4. T08: nhiệm vụ và ô theo dõi

Ô theo dõi góc trái dưới thanh máu, tối đa 3 việc, mỗi việc một dòng tiến độ; bấm để mở bảng nhiệm vụ (phím J). Điện thoại ngang thu gọn thành một dòng.

### 5. Đồ giám yêu thú (phím U)

- Mỗi loại quái đã gặp có một trang: hình, tên, cảnh giới thường gặp, ở khu nào, hệ, rơi gì, đã hạ bao nhiêu.
- Hạ đủ 10, 50, 200 con mở thêm dòng mô tả về tập tính (viết như sách ghi chép của Văn Tử Kính ở [09](09-noi-dung-truyen.md)).
- Hợp với học sinh: đọc, sưu tầm, không cần đánh nhiều hơn.

### 6. Ngày đêm và thời tiết

- Một ngày trong game dài 24 phút thật. Đêm tối dần như hang Băng Phách Động đang làm, đèn lồng và lửa trại sáng lên.
- Thời tiết theo đại lục: tuyết rơi ở Băng Thiên, gió cát ở Hoàng Sa, mưa biển ở Hải Châu, đom đóm đêm ở U Nguyên.
- Chỉ là cảnh, không đổi luật đánh ở bản này. Có nút tắt trong Cài đặt.

**Đã làm ngày 24/12/2026 (chờ duyệt).** Giờ và trời suy ra từ đồng hồ thật nên mọi người chơi thấy cùng một bầu trời, sau này chơi chung không phải đồng bộ thêm gì.

| Việc | Cách chạy |
| --- | --- |
| Ngày đêm | Mỗi giờ trong game là một phút thật. Tối dần từ 17 giờ 30 tới 19 giờ 30, sáng dần từ 4 giờ 30 tới 6 giờ 30. Đêm là ánh trăng xanh, vẫn thấy rõ đường và quái |
| Nắng sớm, nắng chiều | Cảnh ngả hồng lúc mới sáng, ngả cam trước khi tối |
| Đèn | Nhà, đèn lồng, lửa trại, pháp trận tự sáng lên khi trời tối |
| Thời tiết | Bốn giờ trong game đổi một lần, chuyển từ từ. Băng Thiên có tuyết rơi và bão tuyết, U Nguyên mưa bụi, Hoàng Sa gió cát và bão cát, Hải Châu mưa biển và mưa giông có chớp xa |
| Dòng giờ | Dưới bản đồ nhỏ, ví dụ "Giờ Tuất, tuyết rơi" |
| Cài đặt | Thẻ Hình ảnh, mục Ngày đêm và thời tiết: Đầy đủ, Ngày đêm (không mưa tuyết), Tắt |

Hang, bí cảnh và Vấn Kiếp Đài không có trời. Số liệu ở `src/data/troi.ts`, luật ở `src/core/troi.ts`, phần vẽ ở `src/render/troi.ts`; muốn xem ngay một giờ nào thì gõ `T.fixSky({ h: 21, n: 'bão tuyết' })` ở bản dựng thử. Kiểm bằng `luat/troi` và `hinh/troi`.

### 7. T21: bấm bản đồ lớn để tự đi

Đã có trong backlog. Làm sau khi có bản đồ thế giới để dùng chung phần tìm đường.

### 8. Bảng kỹ năng (gộp vào T29: thẻ Vũ kỹ của bảng Tu luyện, phím P)

Xem chiêu của từng vũ khí: tên, mô tả, hệ, hồi chiêu, đã mở hay chưa, tầng thuần thục cần. Chỉ để đọc ở bản này.

### 9. Phúc lợi, kỳ ngộ theo giờ, lễ hội, ngoại trang (T41, T42)

Thầy giao ngày 25/12/2026 sau khi xem lại game tham khảo. Đã làm, chờ duyệt, xem [47](47-viec-T40-T41-T42-net-hon-phuc-loi-ngoai-trang.md). Điểm danh, việc hằng ngày, sự kiện theo giờ và lễ theo mùa đều chạy một mình được; lúc chơi mạng thì mọi người thấy cùng một lịch. Ngoại trang đổi bằng Duyên Ngọc kiếm khi chơi, không bán bằng tiền thật.

### Để dành cho lúc chơi mạng (O04 trở đi)

Trò chuyện, tổ đội, đạo hữu, bang hội, bảng xếp hạng, sự kiện theo giờ (ví dụ yêu thú kéo đến đánh thôn vào giờ cố định cho cả máy chủ).

## Không làm

- Tự động đánh: game là game hành động, tự đánh làm mất phần chơi chính và khiến học sinh treo máy.
- Nạp tiền, gói ưu đãi, rương mua bằng tiền, mã quà tặng bán ra ngoài.

## Nguồn hình hiệu ứng chiêu để xem thêm (thầy hỏi 23/12)

Chưa tải gì. Mỗi gói phải đọc tận giấy phép trong gói trước khi tải, rồi ghi vào `docs/06` như mọi nguồn khác. Chỉ nhận CC0 hoặc giấy phép cho dùng trong game có bán mà không bắt buộc bán kèm.

| Gói | Nơi | Có gì | Giấy phép ghi trên trang |
| --- | --- | --- | --- |
| PVFX Foundry, PVFX Foundry Thirteen (nerijs) | itch.io | Hiệu ứng đánh, nguyên tố, phòng thủ, trạng thái, cổng, nước | CC0 |
| Free Pixel Effects (cs5475) | GitHub, kho Godot | 12 vụ nổ, 10 tia chạm, 8 phép, 16 tới 64 px, 6 bộ màu, có JSON khung | Hai câu trái nhau (CC0 và "không bán lại"), phải đọc tệp LICENSE |
| Magic sparks/attacks for the DEVS (tornadogames) | itch.io | Tia phép, đòn phép, có bản pixel | CC0 |
| Gothicvania Magic Pack 9 (ansimuz) | OpenGameArt | Phép 64 × 64, 6 tới 12 khung | CC0 |
| Pixel FX Pack | OpenGameArt | Hiệu ứng làm bằng Pixel Fx Designer | CC0 |
| Kenney | kenney.nl | Hạt, khói, tia; đã dùng tiếng của Kenney | CC0 |

Không dùng: gói ghi CC-BY khi chưa sẵn chỗ ghi công trong game, gói trả tiền, và mọi hình cắt từ game khác (kể cả Bát Hoang Lục). Hiệu ứng của Bát Hoang Lục chỉ để học cách xếp lớp: lõi sáng, viền màu hệ, vụn bay, vòng phù văn dưới chân. Phần này làm ở T23.

