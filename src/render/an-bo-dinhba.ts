// Hình khí ấn Xoáy Triều của bộ Đinh ba (T111, docs/117): xoáy nước nhỏ cuộn có ngọn bọt, màu theo linh căn, không bầu dục phẳng, rõ trên nền tuyết sáng.
import { TAU } from '../core/math';
import { game } from '../core/state';
import { veXoayNuoc } from '../skills/bo/chung-4';
import type { VeAn } from './an-bo';
import { gfx } from './view';

export const veAnDinhBa: VeAn = (o, k, el) => {
  const T = game.t;
  const rot = o.a || T * 4.2;
  const r = 20;
  veXoayNuoc(o.x, o.y, r, rot, el, k);
  // Ba đốm bọt trắng nhỏ quay đều theo mép ngoài xoáy nước để thấy chuyển động nước cuộn
  for (let i = 0; i < 3; i++) {
    const z = rot + (i * TAU) / 3;
    const bx = o.x + Math.cos(z) * (r * 0.85);
    const by = o.y + Math.sin(z) * (r * 0.56);
    gfx.ring(0, '#f4fbff', bx, by, 2.5, 1.8, 1.4, 0.86 * k);
  }
};
