// Đọc bậc g của thang phẩm cấp: tên, màu, cấp, tiểu phẩm, phần tác dụng khi đồ thấp cấp hơn cảnh giới (T31).
import { CAP, CAP_BEHIND, CAP_OVER, PHAM } from '../data/pham-cap';

export const MAX_GRADE = CAP.length * PHAM.length - 1;

export const capOf = (g: number) => Math.min(CAP.length - 1, Math.max(0, Math.floor(g / 4)));
export const phamOf = (g: number) => Math.min(3, Math.max(0, g % 4));

/** "Hoàng cấp Thượng phẩm" */
export const gradeName = (g: number) => `${CAP[capOf(g)].n} ${PHAM[phamOf(g)].n}`;
export const gradeColor = (g: number) => PHAM[phamOf(g)].c;

/** Cấp hợp với bậc cảnh giới (1 tới 8) */
export function capForRealm(realm: number): number {
  const i = CAP.findIndex((c) => realm >= c.realm[0] && realm <= c.realm[1]);
  return i < 0 ? CAP.length - 1 : i;
}

/** Phần tác dụng khi cầm đồ lệch cấp: thấp cấp giảm một nửa mỗi cấp; vượt cấp phát huy theo sức cấp mình + 8% mỗi cấp vượt (docs/63) */
export function capFit(g: number, realm: number): number {
  const c = capOf(g);
  const me = capForRealm(realm);
  if (c <= me) {
    return CAP_BEHIND ** (me - c);
  }
  return Math.min(1, (CAP[me].suc / CAP[c].suc) * (1 + CAP_OVER * (c - me)));
}
