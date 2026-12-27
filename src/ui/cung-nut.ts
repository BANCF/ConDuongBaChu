// Chỗ đặt nút chiêu trên màn chạm (T98): nút đánh to ở góc, hai vòng cung nút tròn quanh nó, trong tầm một ngón cái. Chỉ tính số.

/** Đường kính nút đánh, nút vòng trong, nút vòng ngoài */
export const CO_NUT = { atk: 78, trong: 52, ngoai: 48 } as const;
/** Bán kính hai vòng tính từ tâm nút đánh, và góc của từng chỗ (180 là bên trái, 90 là thẳng lên) */
const VONG = {
  trong: { r: 88, goc: [183, 147, 111, 75] },
  ngoai: { r: 142, goc: [183, 162.5, 142, 121.5, 101, 80.5] },
} as const;
/** Cụm nút cao, rộng bấy nhiêu ở cỡ 1 */
export const CAO_CUM = 203;
export const RONG_CUM = 206;
/** Mép dưới của bản đồ nhỏ ở điện thoại ngang, cộng lề dưới của cụm nút */
const CHUA = 134 + 12;

/** Nút nào ở chỗ nào: vòng trong là thứ bấm nhiều nhất */
const CHO: Record<string, readonly ['trong' | 'ngoai', number]> = {
  dash: ['trong', 0],
  hv: ['trong', 1],
  s0: ['trong', 2],
  s1: ['trong', 3],
  pot: ['ngoai', 0],
  s2: ['ngoai', 1],
  s3: ['ngoai', 2],
  s4: ['ngoai', 3],
  s5: ['ngoai', 4],
  swap: ['ngoai', 5],
};

export interface ChoNut {
  right: number;
  bottom: number;
  d: number;
}

/** Khoảng cách từ mép phải và mép dưới của cụm tới nút, và đường kính nút */
export function choNut(id: string): ChoNut {
  const tam = CO_NUT.atk / 2;
  const o = CHO[id];
  if (!o) {
    return { right: 0, bottom: 0, d: CO_NUT.atk };
  }
  const { r, goc } = VONG[o[0]];
  const a = (goc[o[1]] * Math.PI) / 180;
  const d = CO_NUT[o[0]];
  return { right: tam - Math.cos(a) * r - d / 2, bottom: tam + Math.sin(a) * r - d / 2, d };
}

/** Cỡ nút thật: người chơi chọn trong Cài đặt, cầm ngang mà màn thấp thì co lại để không chạm bản đồ nhỏ */
export const coCum = (chon: number, rong: number, cao: number): number =>
  rong > cao ? Math.min(chon, (cao - CHUA) / CAO_CUM) : chon;
