# T07: nhân vật phụ và hộp thoại

Cần T20 và T13 xong trước (T13 cho giới tính để xưng hô). Đọc [23](23-the-gioi.md) và [09](09-noi-dung-truyen.md).

## Việc cần làm

Trong thôn có người. Lại gần, bấm một nút là nói chuyện được.

| Kết quả nộp | Đặt ở | Quy cách |
| --- | --- | --- |
| Danh sách nhân vật phụ | `src/data/the-gioi/nguoi.ts` | Mã, tên, hình, câu chào. Đủ 18 người trong [09](09-noi-dung-truyen.md) |
| Hình | `cong-cu/hinh/dong-goi-atlas.py`, `atlas.png` | `locals/0` tới `locals/15`, mã `n/0` tới `n/15` |
| Đứng, quay mặt, bấm được | `src/core/npcs.ts`, `src/render/npcs.ts` | |
| Hộp thoại | `src/ui/dialogue.ts`, `index.html`, `main.css` | |
| Bài kiểm | `cong-cu/test/luat/thoai.test.ts`, `cong-cu/test/hinh/thoai.spec.ts` | |

T20 đã đóng gói `n/0` tới `n/15`, đã có `nguoi.ts` với 5 người và đã vẽ họ đứng trong khu. Việc này bổ sung cho đủ 18 người và làm phần nói chuyện, không làm lại phần đó.

## Dữ liệu và số liệu

```ts
interface Npc { id: string; name: string; art: number; role: string; call: string; hello: string[] }  // call: cột "Gọi người chơi" của 09, ví dụ 'anh/chị'
interface Line { who: string; text: string }       // who: mã nhân vật, 'toi' là người chơi, 'he_thong' là Hệ Thống
interface Talk { id: string; lines: Line[]; choices?: { text: string; go: string }[] }
```

- Lại gần 44 đơn vị: trên đầu hiện dấu và nút "Nói chuyện". Phím `E`, chạm vào người, hoặc nút cảm ứng.
- Nhiều người ở gần thì chọn người gần nhất. Vừa nói xong thì 0,5 giây sau mới mở lại được, để bấm nhanh không bị mở lần hai.
- Hộp thoại ở cạnh dưới màn hình: mặt người nói phóng to 3 lần, tên, chữ hiện dần 40 chữ cái mỗi giây. Bấm lần một thì hiện hết câu, lần hai sang câu sau. Có nút "Bỏ qua" cho đoạn dài.
- Người đang nói chuyện không bị đánh, quái đang đuổi thì bỏ cuộc. Phòng chơi chung sau này cũng không dừng thời gian, nên luật là "không bị nhắm", không phải tạm dừng.
- Mỗi câu tối đa 140 ký tự để vừa điện thoại dọc trong 4 dòng, tính sau khi đã thay `{goi}`.
- Xưng hô theo giới tính (cần T13): trong câu, `{goi}` được thay bằng `call` của người đang nói. `call` có dấu `/` thì lấy chữ trước cho nam, chữ sau cho nữ; không có `/` thì dùng nguyên. Hàm thay đặt ở `src/core/`, có bài kiểm cho cả 18 người, hai giới.
- Hình chỉ có một dáng đứng: lật ngang theo hướng người chơi, nhấp nhô 1 điểm ảnh theo nhịp thở để không như tượng.
- Hệ Thống nói bằng khung riêng, viền khác màu, không có mặt.

Lời thoại viết trong gói T14. Việc này dùng câu chào ngắn cho từng người theo tính cách ở [09](09-noi-dung-truyen.md).

## Nghiệm thu

- [ ] Nói chuyện được bằng bàn phím, chuột, cảm ứng. Chỉ dùng bàn phím vẫn chọn được câu trả lời.
- [ ] Mở hộp thoại lúc đang bị đuổi: không mất sinh lực, không kẹt.
- [ ] Không câu nào tràn khung ở 390 × 844 và 844 × 390. Bài kiểm chạy qua mọi câu.
- [ ] Trình đọc màn hình đọc được tên và câu nói.
- [ ] Đang nói mà trang bị ẩn rồi quay lại: vẫn ở câu đó.
- [ ] `npm run kiem-tra` và `npm run test:hinh` xanh.

## Lưu ý

- Ngoài phạm vi: nhiệm vụ, cửa hàng, thoại rẽ nhánh phức tạp. Chưa cần `inkjs`.
- Atlas đang 2048 × 1417. Thêm hình mà quá 2048 × 2048 thì tách atlas thứ hai, không phóng ảnh lên 4096.
