# O04: nhiều nhân vật trong một trận

> **Đổi ngày 22/12/2026, game thành thế giới chung ([23](23-the-gioi.md)).** Gói này viết cho phòng 4 người đánh theo đợt, chưa giao được. Còn cách làm vẫn đúng (`withMatch`, `actAs`, số đo gốc). Sửa trước khi giao: số nhân vật không giới hạn ở 4, "trận" là một khu, đo với 1, 4, 10, 20 người.

Cần O03 xong trước. Đọc [13](13-kien-truc-online.md). Đây là việc sửa bên trong: người chơi **không thấy gì khác**.

## Việc cần làm

Lõi chạy được một trận có 1 tới 4 nhân vật, và nhiều trận trong cùng một tiến trình. Trận một người cho kết quả y hệt trước khi sửa.

| Kết quả nộp | Đặt ở | Quy cách |
| --- | --- | --- |
| Số đo gốc | `cong-cu/test/luat/vang.test.ts`, `vang.json` | Làm **trước tiên**, commit riêng, từ code chưa sửa |
| Trận | `src/core/match.ts` | `createMatch`, `withMatch`, `actAs` |
| Đầu vào của nhân vật | `src/core/input.ts`, `src/core/step.ts` | `HeroInput` thay cho đọc phím trực tiếp |
| Khí ấn, hiệu ứng, đạn có chủ | `src/combat/`, `src/core/effects.ts`, `src/core/damage.ts` | |
| Bài kiểm | `cong-cu/test/luat/nhieu-tran.test.ts` | |

## Bối cảnh

Có khoảng 100 chỗ dùng `game.p` và hơn 30 chỗ dùng `build.` trong lõi. **Không** đi thêm tham số vào từng hàm. Giữ `game.p` và `build` với nghĩa mới: "nhân vật đang hành động", và đổi chúng ở đúng vài chỗ gọi.

## Dữ liệu và số liệu

```ts
interface HeroInput {
  mx: number; my: number;        // hướng đi, dài tối đa 1
  aim: number | null;            // null = tự ngắm
  attack: boolean; heavy: boolean;
  skills: number;                // bit i = đang giữ ô chiêu i
  dodge: boolean; swap: boolean; potion: boolean;   // bấm một lần
}
interface MatchOptions { mode: GameMode; reg: RegionId; seed?: number; heroes: { id: string; build: Build }[] }

createMatch(o: MatchOptions): Match
withMatch(m: Match, f: () => T): T    // trỏ game, build, world, rand sang trận m, xong trả lại
actAs(hero: Hero, f: () => T): T      // trỏ game.p, build sang nhân vật, xong trả lại
```

1. `GameState.heroes: Hero[]`. `Hero` thêm `id`, `build`, `seals`, `input`. `game.p` luôn là một phần tử của `heroes`.
2. `withMatch` và `actAs` trả lại trạng thái cũ trong `finally`, lồng nhau được. Không có `await` bên trong.
3. `addFx`, `addShot`, `later` ghi `owner = game.p`. `stepGame` chạy `up`, `end` và xét trúng của từng cái trong `actAs(owner)`. Đây là chỗ dễ sai nhất: đòn hẹn giờ của người này mà tính công của người kia.
4. Khí ấn chuyển từ `game.seals` sang từng nhân vật. Mỗi người tối đa 6 ấn mỗi vũ khí.
5. Vết đốt trên quái nhớ người đốt để tính công.
6. `hurtHero(d, target = game.p)`. Quái đang chọn ai thì giữ người đó tới hết đòn, kể cả đòn hẹn giờ của boss.
7. `rand()` lấy từ trận đang trỏ. Không đặt `seed` thì dùng `Math.random` như cũ, vì bài kiểm đang thay hàm đó.
8. Phần của từng nhân vật trong `stepGame` tách thành `stepHero(hero, dt)`. Thứ tự gọi `rand()` ở trận một người không được đổi.
9. `core/input.ts` giữ `keys`, `mouse`, `joystick`, thêm `readLocalInput()`. Bot và bài kiểm cũ vẫn ghi vào `keys`.
10. Đọc góc chuột cần `toWorld` của phần vẽ: đưa ra ngoài lõi, `main.ts` tính rồi truyền góc vào.

**Số đo gốc:** 36 trận bot của `can-bang` cộng 6 trận luyện công, cứ 1 giây ghi một mã băm của vị trí, sinh lực, linh lực nhân vật và loại, vị trí, sinh lực từng quái. Lưu mã băm, không lưu cả trạng thái.

## Nghiệm thu

- [ ] `vang.test.ts` khớp 100% trước và sau khi sửa. `git log` cho thấy `vang.json` có từ commit đầu và không đổi nữa.
- [ ] `npm run can-bang` ra đúng bảng số trong [05](05-can-bang.md), không lệch một đơn vị.
- [ ] 12 trận chạy xen kẽ bằng `withMatch` giống hệt chạy riêng từng trận.
- [ ] Trận 2 nhân vật, mỗi người một linh căn: đòn hẹn giờ, đạn, khí ấn, vết đốt tính đúng công và linh căn của chủ. Có bài kiểm cho từng loại.
- [ ] Hàm bên trong ném lỗi thì `withMatch`, `actAs` vẫn trả lại đúng trạng thái.
- [ ] Đóng gói lõi bằng `vite build --ssr` chạy được bằng Node, không cần `window`, `document`.
- [ ] Một bước của trận 4 nhân vật dưới 0,3 mili giây trung bình. Ghi số đo.
- [ ] `npm run kiem-tra`, `can-bang`, `test:hinh` xanh, không sửa bài kiểm cũ.

## Lưu ý

- Ngoài phạm vi: luật chơi chung (O05), mạng, giao diện. Phần vẽ chỉ sửa cho khớp tên mới.
- Lệch số đo gốc thì tìm nguyên nhân. Không được tạo lại `vang.json`.
- Làm xong thì đề xuất bản sửa cho [01](01-kien-truc.md).
