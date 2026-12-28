// Sắc của cảnh (T65, docs/71): chỉnh màu cả khung hình cho tươi và trong, bóng dưới chân mềm mép thay hình bầu dục đặc.
// Bộ lọc chạy ở độ phân giải thấp của game nên gần như không tốn gì.

/** Sáng thêm, đậm màu thêm, tách sáng tối thêm; 0 là giữ nguyên */
export const SAC = { sang: 1.17, dam: 0.2, tach: 0.07 };

export function chinhSac(cam: any): void {
  const m = cam.filters.external.addColorMatrix().colorMatrix;
  m.brightness(SAC.sang).saturate(SAC.dam, true).contrast(SAC.tach, true);
}

/** Bóng mềm: giữa đậm, ra mép tan dần, cỡ và tâm trùng khung 'sh' trong atlas */
export function dungBong(textures: any): void {
  const [W, H] = [60, 26];
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;
  const a = g.createImageData(W, H);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const d = Math.hypot((x + 0.5 - W / 2) / (W / 2), (y + 0.5 - H / 2) / (H / 2));
      const k = Math.max(0, 1 - d);
      a.data.set([10, 12, 30, Math.round(255 * Math.min(1, k * 1.9) * (0.55 + 0.45 * k))], (y * W + x) * 4);
    }
  }
  g.putImageData(a, 0, 0);
  const f = textures.addCanvas('bong', c).get();
  f.customPivot = true;
  f.pivotX = f.pivotY = 0.5;
}

/** Điểm ảnh của tấm chấm ứng với một điểm nền: vẽ 'cham' cỡ s thì phần sáng rộng bằng ô 'px' cỡ s */
export const CHAM_NET = 5;

/** Chấm tròn mềm cho hạt sáng, tuyết, khói, đốm lửa (T112): lõi đặc, mép tan dần, thay ô vuông 'px' */
export function dungCham(textures: any): void {
  const W = 32;
  const c = document.createElement('canvas');
  c.width = c.height = W;
  const g = c.getContext('2d')!;
  const a = g.createImageData(W, W);
  for (let y = 0; y < W; y++) {
    for (let x = 0; x < W; x++) {
      const d = Math.hypot(x + 0.5 - W / 2, y + 0.5 - W / 2) / (W / 2);
      const k = Math.min(1, Math.max(0, (1 - d) / 0.62));
      a.data.set([255, 255, 255, Math.round(255 * k * k * (3 - 2 * k))], (y * W + x) * 4);
    }
  }
  g.putImageData(a, 0, 0);
  const t = textures.addCanvas('cham', c);
  t.setFilter(0);
  const f = t.get();
  f.customPivot = true;
  f.pivotX = f.pivotY = 0.5;
}
