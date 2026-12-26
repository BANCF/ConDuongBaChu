// Mở tấm hình tọa kỵ, linh thú (T59, docs/87): ba hàng đầu là cả con, dưới là mặt nạ nửa cỡ của phần thân nằm trước người cưỡi.
// Ghép thành sáu hàng: ba hàng cả con rồi ba hàng phần trước. Linh thú không có mặt nạ nên giữ nguyên.
// Con mới có tranh nhìn nghiêng (THU_MOT) thì một hàng cả con, một hàng phần trước.
import { BAY_NHIP } from '../data/thu-bay';
import { THU_MOT, THU_TAM } from '../data/thu-tam';
import type { ThuId } from '../data/thu-cuoi';

/** Tấm hình của con này có mấy hướng */
export const thuHuong = (id: ThuId): number => (THU_MOT.includes(id) ? 1 : 3);
/** Cột trong tấm: 0 đứng, 1 tới 4 là bốn nhịp chạy */
const THU_COT = 5;
/** Tọa kỵ bay có nhiều cột hơn, nối vòng (T88) */
export const thuCot = (id: ThuId): number => BAY_NHIP[id] ?? THU_COT;

/** Nhịp hình đang tới và độ phập phồng theo hơi thở (cao lên bấy nhiêu lần) */
export function nhipThu(id: ThuId, chay: boolean, t: number): [number, number] {
  const bay = BAY_NHIP[id];
  if (bay) {
    return [Math.floor(t * (chay ? 13 : 8.5)) % bay, 1];
  }
  if (chay) {
    return [1 + (Math.floor(t * 9) % 4), 1];
  }
  return [0, 1 + 0.014 * Math.sin(t * 2.4)];
}

export function moTam(id: ThuId, img: HTMLImageElement): HTMLImageElement | HTMLCanvasElement {
  const h = THU_TAM[id][1] * thuHuong(id);
  if (img.height <= h) {
    return img;
  }
  const w = img.width;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h * 2;
  const g = c.getContext('2d')!;
  g.drawImage(img, 0, h, w, h / 2, 0, h, w * 2, h);
  g.globalCompositeOperation = 'source-in';
  g.drawImage(img, 0, 0, w, h, 0, h, w, h);
  g.globalCompositeOperation = 'source-over';
  g.drawImage(img, 0, 0, w, h, 0, 0, w, h);
  return c;
}
