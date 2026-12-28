// Vẽ khí ấn Ảnh Nhận của bộ Phi đao (T111, docs/117): phi đao cắm đất kèm bóng người tối viền sáng đứng bên cạnh.
import { ELEMENTS } from '../data/elements';
import { game } from '../core/state';
import { bongToiVienSang, veBinhBo } from '../skills/bo/chung';
import type { VeAn } from './an-bo';
import { gfx, net } from './view';

export const veAnPhiDao: VeAn = (o, k, el) => {
  const c = ELEMENTS[el].c;
  const pha = game.t * 3.4 + o.id;
  // Vòng bóng tối viền sáng trên mặt đất chỗ cắm dao
  gfx.ring(0, '#0e1019', o.x, o.y, 13, 8.2, 2.4, 0.52 * k);
  gfx.ring(0, c, o.x, o.y, 12, 7.6, 1.3, 0.85 * k);
  // Bóng người mờ viền sáng đứng ngay cạnh lưỡi dao cắm đất
  bongToiVienSang(o.x + 9, o.y - 1, 30, el, 0.85 * k, pha);
  // Thanh phi đao cắm nghiêng xuống đất
  if (net.bat()) {
    veBinhBo('phidao1', el, o.x - 3, o.y - 8, Math.PI * 0.42, 24, 0.94 * k);
  } else {
    gfx.line(1, c, o.x - 7, o.y - 17, o.x, o.y, 2.4, 0.9 * k);
    gfx.line(1, '#ffffff', o.x - 6, o.y - 16, o.x, o.y, 1.1, 0.95 * k);
  }
};
