# T08: nhiệm vụ và Hệ Thống

Cần T02 và T07 xong trước. Đọc [23](23-the-gioi.md) và [09](09-noi-dung-truyen.md).

## Việc cần làm

Người trong thôn giao việc, người chơi biết mình đang làm gì, đi đâu, làm xong được gì.

| Kết quả nộp | Đặt ở | Quy cách |
| --- | --- | --- |
| Luật nhiệm vụ | `src/core/quests.ts` | Hàm thuần, chạy được bằng Node, không biết giao diện |
| Sự kiện có nội dung | `src/core/events.ts` | `emit('ha_quai', { k, region, zone })`. Sự kiện cũ giữ nguyên |
| Nhiệm vụ mẫu | `src/data/the-gioi/bang-thien/nhiem-vu.ts` | `bt1`, `bt2`, `bt3` để kiểm máy, đủ 6 việc ở T14 |
| Bảng Hệ Thống | `src/ui/system-panel.ts` | Đang làm, đã xong, việc Hệ Thống giao |
| Dòng theo dõi, mũi tên chỉ đường | `src/ui/hud.ts`, `minimap.ts` | |
| Lưu | `src/save/schema.ts`, `migrate.ts` | Tăng `version` một bậc |
| Bài kiểm | `cong-cu/test/luat/nhiem-vu.test.ts`, `cong-cu/test/hinh/nhiem-vu.spec.ts` | |

## Dữ liệu và số liệu

```ts
type Goal =
  | { type: 'kill'; k: FoeKind; zone?: ZoneId; n: number }
  | { type: 'collect'; item: string; n: number }
  | { type: 'talk'; npc: string; talk: string }
  | { type: 'reach'; spot: string }
  | { type: 'realm'; realm: number; stage: number }
  | { type: 'boss'; region: RegionId; cond?: 'khong_dinh_don' }
  | { type: 'feat'; feat: 'ne_don' | 'phan_ung' | 'don_ket' | 'chuoi_sach'; n: number };
interface Quest {
  id: string; name: string; kind: 'chinh' | 'phu' | 'he_thong';
  region?: RegionId; giver?: string; turnIn?: string;    // trả việc cho ai, mặc định là người giao
  need?: Need; goals: Goal[]; ordered?: boolean;         // ordered: làm lần lượt
  reward: { exp: number; stones?: number; points?: number; unlock?: string[]; items?: Record<string, number> };
  talk: { offer: string; doing: string; done: string };
}
```

- Chỉ hiện nhiệm vụ của **đại lục đã chọn** và việc của Hệ Thống. Đi sang đại lục khác (chương sau) thì nhận thêm việc ở đó, việc cũ không mất.
- Tu vi thưởng cũng nhân tốc độ theo số linh căn như tu vi từ quái (T02).
- Việc chính tự nối tiếp: xong `bt1` thì `bt2` mở. Trên đầu người giao có dấu: có việc mới, đang làm, trả được.
- Đếm từ lúc nhận. Mục tiêu `kill` tính khi người chơi có đánh trúng con đó, không cần đòn cuối, để sau này chơi chung không giành nhau.
- Đồ nhiệm vụ (`collect`) chỉ hiện với người đang cần, nhặt bằng cách chạm vào, hồi sau 20 giây.
- Linh thạch: 5 mỗi quái thường ở Luyện Khí. Việc chính cho 60, 90, 120, 150, 180, 240. Chưa có chỗ tiêu, chỉ hiện số.
- Xong việc: chuông nhỏ, dòng "Hoàn thành: Sói xuống thôn", rồi thưởng. Không mở bảng che màn hình lúc đang đánh.
- Bảng Hệ Thống mở bằng phím `T` hoặc nút trên màn hình, **chỉ có từ sau `bt2`** (và việc số 2 của ba đại lục kia).
- Mũi tên chỉ hướng mục tiêu gần nhất. Mục tiêu ở khu khác thì chỉ tới cổng phải đi.

## Nghiệm thu

- [ ] Bot làm hết `bt1` tới `bt3` bằng luật, không cần màn hình.
- [ ] Đủ 7 kiểu mục tiêu, mỗi kiểu một bài kiểm, gồm cả đếm dư, làm sai thứ tự, thoát giữa chừng.
- [ ] Tải lại trang giữa việc: số đếm đúng, không nhận thưởng hai lần. Có bài kiểm đóng trang đúng lúc trả việc.
- [ ] Nhân vật ở Băng Thiên không thấy việc của ba đại lục kia.
- [ ] Người lần đầu chơi biết phải đi đâu mà không cần ai chỉ. Ghi lại thử với ai, vướng chỗ nào.
- [ ] Bản lưu cũ mở được, bắt đầu từ việc số 1.
- [ ] Dòng theo dõi đọc được trên điện thoại dọc, không đè thanh máu, nút chiêu.
- [ ] `npm run kiem-tra` và `npm run test:hinh` xanh.

## Lưu ý

- Ngoài phạm vi: cửa hàng điểm Hệ Thống, triệu hoán, việc hằng ngày.
- Chữ của Hệ Thống theo giọng ghi ở [09](09-noi-dung-truyen.md).

## Đã làm ngày 24/12/2026, khác gói việc ở đâu

- File: luật ở `src/core/nhiem-vu.ts`, chỉ đường ở `src/core/chi-duong.ts`, trang sách ở `src/ui/trang-nhiem-vu.ts`, dòng theo dõi ở `src/ui/viec-hud.ts`, kiểu dữ liệu ở `src/types-nv.ts`, lưu ở `src/save/nhiem-vu.ts` (bản lưu version 10).
- Có 8 kiểu mục tiêu: thêm `drop` (quái để lại món nhiệm vụ, tỉ lệ 60%, trượt hai con liền thì con sau chắc chắn có).
- **Cổng không khóa bằng nhiệm vụ.** Thế giới mở sẵn, ai muốn đi trước thì đi, yếu thì tự biết quay về. Gói T14 từng ghi cổng cần xong `bt4`, `bt5`; bỏ vì thầy muốn thế giới chứ không phải vượt ải.
- Trang Nhiệm vụ là một thẻ trong cuốn sách, mở được từ đầu (phím `T`). Điểm Hệ Thống chỉ hiện từ sau việc số 2.
- Việc đếm theo con chết ở gần người chơi như T02, chưa tách "có đánh trúng" vì chưa chơi chung. Làm ở O05.
- Xong cả chương của đại lục mình thì chương của ba đại lục kia mở ra.
- Mũi tên chỉ hướng nằm trong dòng theo dõi dưới thanh máu, không đặt quanh nhân vật (thầy từng bảo quanh nhân vật rối mắt).
- Cảnh kể sau trận và lời Hệ Thống xếp hàng chờ hết giao chiến và chờ đóng sách mới hiện.
