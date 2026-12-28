// Hình khí ấn Huyền Âm của bộ Cầm (T111, docs/117): 5 dây đàn Cung Thương Giốc Chủy Vũ căng ngang sáng dần quanh người cùng nốt rung.
import { game } from '../core/state';
import { ELEMENTS } from '../data/elements';
import type { VeAn } from './an-bo';
import { gfx, net } from './view';

const MAU_DAY = ['#fff6cc', '#c8f4ff', '#d4ffbe', '#ffd0c4', '#decbff'] as const;

export const veAnCam: VeAn = (o, k, el, i, n) => {
  const p = game.p;
  const T = game.t;
  const c = ELEMENTS[el].c;
  // Chỉ vẽ gọn một lần đủ bộ 5 dây (từ ấn đầu tiên) để 5 dây Cung Thương Giốc Chủy Vũ xếp tầng đẹp không chồng chéo
  if (i > 0) {
    return;
  }
  const soSang = Math.min(5, Math.max(1, n));
  // năm dây căng trên mặt đất dưới chân, không gạch ngang mặt nhân vật
  const rong = 34;
  const yGoc = p.y + 2;
  for (let d = 0; d < 5; d++) {
    const sang = d < soSang;
    const y = yGoc + (d - 2) * 5;
    const rung = sang ? Math.sin(T * (8 + d * 1.4) + d + o.id * 0.2) * 2.1 : 0;
    const x0 = p.x - rong;
    const x1 = p.x + rong;
    const xm = p.x;
    const ym = y + rung;
    const al = (sang ? 0.92 : 0.22) * k;
    const mau = sang ? MAU_DAY[d] : c;
    const col = sang ? mau : '#8894a8';
    gfx.line(0, col, x0, y, xm, ym, sang ? 2.4 : 1, al);
    gfx.line(0, col, xm, ym, x1, y, sang ? 2.4 : 1, al);
    if (sang) {
      gfx.line(0, '#ffffff', x0 + 4, y, xm, ym, 0.9, 0.85 * k);
      gfx.line(0, '#ffffff', xm, ym, x1 - 4, y, 0.9, 0.85 * k);
      if (net.bat()) {
        const nx = x0 + ((T * 24 + d * 11) % (rong * 2));
        net.cau(nx, y + rung * 0.6, 2.8, 0, { el: mau, el2: el, duoi: 1.4, alpha: 0.9 * k });
      }
    }
  }
};
