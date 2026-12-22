# T01: lưu tiến trình

## Việc cần làm

Người chơi đóng trình duyệt rồi mở lại vẫn còn nhân vật. Có 3 ô lưu, game tự lưu, có thể xuất ra file để mang sang máy khác.

| Kết quả nộp | Đặt ở | Quy cách |
| --- | --- | --- |
| Khuôn dữ liệu bản lưu | `src/save/schema.ts` | Kiểu TypeScript và hàm kiểm từng trường, không dùng `any` |
| Đọc, ghi, xóa, xuất, nhập | `src/save/store.ts` | Nhận kho lưu qua tham số để bài kiểm chạy không cần trình duyệt |
| Nâng bản lưu cũ | `src/save/migrate.ts` | Mỗi lần đổi khuôn là một hàm nâng từ bản n lên n+1 |
| Màn chọn ô lưu | `src/ui/saves.ts`, `index.html`, `main.css` | Hiện trước màn tạo nhân vật |
| Bài kiểm | `cong-cu/test/luat/luu.test.ts`, `cong-cu/test/hinh/luu.spec.ts` | |

## Bối cảnh

- Hiện game chỉ lưu bộ chọn nhân vật ở `localStorage` khóa `lkk` (`loadBuild`, `saveBuild` trong `core/state.ts`).
- T02 sẽ dùng `progress` để cộng tu vi. Việc này chỉ cần lưu và đọc đúng, chưa làm gì với nó.
- `core`, `combat`, `skills` không import `save/`. `main.ts` nối: sự kiện `over` thì lưu, `saves.ts` chọn ô thì nạp vào `build`.

## Dữ liệu và số liệu

Khóa: `lkk.o1`, `lkk.o2`, `lkk.o3`. Khóa ô đang chơi: `lkk.dang`.

```ts
interface SaveFile {
  version: 1;
  createdAt: number;      // mili giây
  updatedAt: number;
  playSeconds: number;
  build: Build;
  progress: { realm: number; stage: number; exp: number; failStreak: number }; // 1, 1, 0, 0
  stats: { wins: number; losses: number; kills: number; bossKills: number };
}
```

- Tự lưu: khi hết trận, khi đổi bộ nhân vật (gộp trong 0,5 giây), khi trang bị ẩn (`visibilitychange`).
- `playSeconds` chỉ tăng khi đang trong trận hoặc sân luyện công, không tính lúc tạm dừng.
- Lần đầu chạy mà có khóa `lkk` cũ: đưa `build` cũ vào ô 1, rồi xóa khóa cũ.
- File xuất: `linh-khu-ky-o1-2026-12-22.json`. Nhập file quá 200 KB hoặc sai khuôn thì từ chối và nói lý do.
- Bản lưu hỏng: chép nguyên văn sang `lkk.o1.hong`, ô hiện "Bản lưu này bị hỏng" với hai nút "Tải bản hỏng về" và "Bỏ, chơi mới". Không tự xóa.
- Bản lưu có `version` lớn hơn game: không mở, nhắc tải lại trang.
- Không ghi được (đầy bộ nhớ, chế độ ẩn danh): game vẫn chơi, hiện một dòng "Máy không cho lưu. Xuất file để giữ nhân vật."

Mỗi ô lưu hiện: mặt nhân vật, xuất thân, đại đạo, tên hai vũ khí, thời gian chơi, lần chơi gần nhất. Ô trống hiện "Tạo nhân vật mới". Xóa ô phải hỏi lại một lần bằng bảng của game, không dùng `confirm()`.

## Nghiệm thu

- [ ] Tạo nhân vật ở ô 1, thắng một trận, tải lại trang: vẫn đúng nhân vật, số trận thắng tăng 1.
- [ ] Ba ô độc lập, đổi ô không lẫn dữ liệu.
- [ ] Người chơi cũ có khóa `lkk` không mất bộ nhân vật.
- [ ] Sửa tay `localStorage` thành chuỗi hỏng: game mở được, giữ lại bản hỏng, có nút tải về.
- [ ] Xuất rồi nhập sang ô khác: hai ô giống hệt nhau, trừ `updatedAt`.
- [ ] Nhập file linh tinh, file thiếu trường, file có mã vũ khí lạ: bị từ chối, ô cũ không đổi.
- [ ] Giả lập `setItem` ném lỗi: game vẫn chơi và có dòng báo.
- [ ] Màn chọn ô đẹp ở 3 cỡ màn hình, dùng được chỉ bằng bàn phím.
- [ ] `npm run kiem-tra` và `npm run test:hinh` xanh.

## Lưu ý

- Ngoài phạm vi: tài khoản, lưu lên mạng, mã hóa chống sửa.
- Bài kiểm hình hiện có mở thẳng màn tạo nhân vật. Được sửa hàm `openGame` để đi qua màn chọn ô, không được bỏ kiểm nào.
- Ghi `HANDOFF-LOG.md`, `AI-LOG.md`.
