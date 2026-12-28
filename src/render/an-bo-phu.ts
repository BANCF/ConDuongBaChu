// Hình khí ấn Lưỡi Phủ Cắm của bộ Phủ (T111, docs/117): lưỡi phủ vẽ tay cắm nghiêng chỗ vừa bổ, còn rung nhẹ trên khe chẻ đất, rõ trên nền tuyết sáng.
import { game } from '../core/state';
import { ELEMENTS } from '../data/elements';
import { veBinhBo } from '../skills/bo/chung';
import type { VeAn } from './an-bo';
import { gfx, net } from './view';

export const veAnPhu: VeAn = (o, k, el) => {
  const c = ELEMENTS[el].c;
  const T = game.t;
  // Rung nhẹ tại mũi cắm như rìu vừa bổ lút xuống thớ gỗ
  const rung = Math.sin(T * 18 + o.id * 2.1) * 0.09;
  const rot = Math.PI * 0.36 + rung;
  // Khe chẻ tối thẳng dưới mũi cắm để luôn rõ trên nền tuyết sáng
  if (net.bat()) {
    net.toiNen(o.x, o.y - 4, 17, 0.32, 0.44 * k);
  }
  gfx.line(0, '#140e0a', o.x - 12, o.y + 1, o.x + 12, o.y + 1, 4.2, 0.78 * k);
  gfx.line(0, c, o.x - 10, o.y + 1, o.x + 10, o.y + 1, 1.6, 0.86 * k);
  if (net.bat()) {
    veBinhBo('phu', el, o.x + 2, o.y - 11, rot, 30, 0.96 * k, 0.9);
  } else {
    // Mức Gọn: cán nghiêng và lưỡi rìu gọn
    gfx.line(1, '#8c623d', o.x - 9, o.y - 18, o.x + 3, o.y, 2.6, 0.92 * k);
    gfx.line(1, c, o.x + 1, o.y - 10, o.x + 8, o.y - 2, 3.8, 0.92 * k);
    gfx.line(1, '#fff6e4', o.x + 2, o.y - 9, o.x + 7, o.y - 3, 1.3, 0.94 * k);
  }
};
