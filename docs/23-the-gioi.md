# Thế giới

Đọc file này trước các việc T06, T07, T08, T14, T15, T16. Thầy Bằng quyết định ngày 22/12/2026: game là **một thế giới để sống trong đó**, không phải chuỗi ải đánh boss.

## Người chơi đi qua đâu

Đăng nhập hoặc chơi thử → chọn đại lục, xuất thân, đại đạo, linh căn, ngoại hình (Yêu tu chọn thêm bản thể) → tỉnh dậy ở khu 1 của đại lục đó, tay không → nói chuyện, làm nhiệm vụ, đi sang khu khác, mạnh dần → hạ trùm của đại lục → đột phá Trúc Cơ → sang đại lục khác.

- Vào lại game là đứng đúng khu, đúng chỗ lúc thoát.
- Gục thì tỉnh ở vùng an toàn gần nhất, đầy sinh lực, không mất gì.
- Chế độ 5 đợt cũ (`fight`) không còn trên màn hình. Giữ trong code vì `can-bang` và bài kiểm cần nó, sau này dùng cho Thí Luyện Tháp.
- Sân luyện công vẫn mở được từ bảng tạm dừng, sau khi đã có vũ khí.

## Bốn cấp

| Cấp | Là gì | Bản đầu |
| --- | --- | --- |
| Tinh cầu | Việt Long Tinh | 1 |
| Đại lục | Nơi xuất phát, có cốt truyện riêng | 4 |
| Khu | Một bản đồ liền, nạp riêng | 4 mỗi đại lục |
| Bãi | Chỗ một đàn quái ở | 4 tới 7 mỗi khu |

Chỉ nạp khu đang đứng. Khu kề bên nạp trước ngầm khi người chơi cách cổng dưới 300 đơn vị.

## Dữ liệu

Tất cả nằm ở `src/data/the-gioi/`, mỗi đại lục một thư mục. Chỉ dữ liệu, không có hàm.

```ts
type ZoneId = string;                       // 'bt_thon', 'bt_nguyen', 'bt_dong', 'bt_nhai'
interface Zone {
  id: ZoneId; name: string; region: RegionId;
  w: number; h: number;                     // đơn vị logic
  safe?: { x: number; y: number; r: number };   // quái không vào, không đánh nhau
  spawn: Point;                             // chỗ hiện ra lần đầu
  gates: { id: string; x: number; y: number; to: ZoneId; at: string; need?: Need }[];
  npcs: { id: string; x: number; y: number; need?: Need }[];
  packs: Pack[];
  pickups: { item: string; x: number; y: number; every: number }[];   // giây
  spots: { id: string; x: number; y: number; r: number }[];           // mục tiêu "đến nơi", đồ vật bấm được
  props: { f: string; x: number; y: number; r: number }[];            // nhà, giếng, hàng rào
}
interface Pack {
  id: string; k: FoeKind; n: number; x: number; y: number; r: number;
  realm: number; stage: number; scale?: number;   // scale nhân sinh lực và công, mặc định 1
  every: number;                                  // giây để hồi lại một con
}
type Need = { quest?: string; done?: string; realm?: [number, number] };
```

- Mã khu: `bt_`, `un_`, `hs_`, `hc_` rồi `thon` (khu 1), `nguyen` (khu 2), `dong` (khu 3), `nhai` (khu 4). Tên hiện trên màn hình lấy từ [09](09-noi-dung-truyen.md).
- Có bài kiểm dữ liệu: mọi cổng có cổng về, mọi khu tới được từ khu 1, không vật nào đặt trên nước hay ngoài biên, mã trong nhiệm vụ đều có thật.

## Luật của thế giới

| Thứ | Luật |
| --- | --- |
| Cảnh giới của quái | cố định theo bãi, **không** chạy theo người chơi. Quay lại bãi cũ thì thấy mình mạnh |
| Quái để ý | người chơi vào trong 130 đơn vị, hoặc bị đánh trúng |
| Quái bỏ cuộc | cách bãi quá 260 đơn vị, hoặc người chơi vào vùng an toàn: chạy về, hồi đầy |
| Quái hồi lại | sau `every` giây, hồi từng con, không hiện ra trong 160 đơn vị quanh người chơi, chi tiết ở [30](30-viec-T20-map-song-dong.md) |
| Trùm | ở khu 4, có vòng bắt đầu trận. Ra khỏi vòng 5 giây thì trận đặt lại. Hạ rồi thì 5 phút sau đánh lại được |
| Hồi sinh lực | ngoài trận 5 giây thì mỗi giây hồi 4%. Trong vùng an toàn mỗi giây 15% |
| Bình | đầy lại khi vào vùng an toàn |

**Các số trên là đề xuất, đo và chơi thử rồi báo thầy chốt.**

## Bản lưu

Khuôn bản lưu tăng `version` một bậc ở mỗi việc có đổi, kèm hàm nâng:

| Việc | Thêm vào `SaveFile` |
| --- | --- |
| T06 | `world: { zone, x, y }` |
| T13 | `build.look`, `build.beast`, xem [29](29-viec-T13-ngoai-hinh.md). `version` 5 |
| T08 | `quests: { active: Record<string, number[]>; done: string[] }`, `items: Record<string, number>`, `systemPoints`, `stones` |
| T15 | `unlocks: string[]`, `build.wp` dài 0 tới 2, `name`. Đã làm: `version` 3 |
| T02 | linh khí trong đan điền, Yêu đan, Tinh huyết, Yêu hồn, số tầng từng mạch, đếm đảm bảo rơi: `version` 4, xem [11](11-viec-T02-tu-vi-canh-gioi.md) |
| T24 | `gates`: các Truyền Tống Trận đã kích hoạt, xem [32](32-mo-rong-the-gioi.md) |

Nhân vật tạo từ trước thì giữ nguyên hai vũ khí, `unlocks` đủ hết, đặt ở khu 1 của vùng đã chọn, nhiệm vụ bắt đầu từ việc số 1.

## Nhiều người trong một thế giới

Làm sau, từ O04, nhưng dữ liệu phải sẵn sàng từ giờ:

- Mỗi khu là một phòng trên máy chủ. Người trong cùng khu thấy nhau. Khu đông thì mở thêm bản thứ hai.
- Riêng của từng người: nhiệm vụ, mở khóa, lời thoại, đồ nhặt nhiệm vụ. Chung: quái, trùm, vị trí mọi người.
- Khu 4 và đoạn cốt truyện: đi một mình hoặc theo tổ đội tối đa 4 người.
- Vì vậy luật nhiệm vụ nằm trong `src/core/`, không đọc màn hình, không đọc `localStorage`.

## Hình đã có sẵn

Trong `cong-cu/hinh/nguon/jade-pass/`, giấy phép MIT như phần đang dùng: `locals/` 16 dân làng (đứng yên, 48 × 48), `town/` 25 nhà và công trình, `village/` 25 đồ làng (biển chỉ đường, cầu, xe, bến, cối xay), `relic/` và `stock/` 50 vật phẩm. Không cần tải thêm.
