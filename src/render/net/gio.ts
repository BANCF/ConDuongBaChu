// Mô hình cơn gió dùng chung giữa hạt trời WebGL2 và độ rung cây cỏ ở CPU.

/** Cơn gió tức thời theo thời gian: có lúc dịu, lúc giật mạnh (nhiễu mượt đa tần) */
export function conGio(t: number, sucNen = 0.45): number {
  const wave1 = Math.sin(t * 0.41) * 0.34;
  const wave2 = Math.sin(t * 1.13 + 1.4) * 0.18;
  const gust = Math.max(0, Math.sin(t * 0.27 - 0.8)) ** 2 * 0.42;
  return Math.max(0.12, sucNen * (0.72 + wave1 + wave2 + gust));
}

/** Góc nghiêng cây có q.sway: giữ cách xoay quanh gốc nhưng lệch pha tự nhiên theo cơn gió */
export function gocLacCay(t: number, x: number, y: number, sucGio: number, bienDo = 0.048): number {
  const pha = x * 0.053 + y * 0.031;
  const songChinh = Math.sin(t * (1.8 + sucGio * 0.9) + pha);
  const songPhu = Math.sin(t * 3.7 + pha * 1.9) * 0.28;
  const nghieng = sucGio * 0.32;
  return (songChinh + songPhu + nghieng) * bienDo * (0.55 + sucGio * 0.85);
}

/** Góc rung bụi cỏ và hoa: rung nhẹ theo gió, rung mạnh rõ rệt khi người chơi chạy qua gần */
export function gocRungCo(t: number, x: number, y: number, px: number, py: number, tocDoNguoi: number, sucGio: number): number {
  const pha = x * 0.087 + y * 0.061;
  let goc = Math.sin(t * (2.4 + sucGio) + pha) * 0.032 * (0.45 + sucGio * 0.9);
  const dx = x - px;
  const dy = y - py;
  const d2 = dx * dx + dy * dy;
  if (d2 < 1225) {
    // Trong bán kính 35 đơn vị: gạt mạnh sang phía ngược người chơi + rung dư âm
    const d = Math.sqrt(d2);
    const gan = 1 - d / 35;
    const chieu = dx >= 0 ? 1 : -1;
    const dong = Math.min(1, 0.35 + tocDoNguoi / 120);
    const rung = Math.sin(t * 16 + pha) * 0.45 + 0.55;
    goc += chieu * gan * gan * 0.24 * dong * rung;
  }
  return goc;
}
