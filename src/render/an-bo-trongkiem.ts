// Hình khí ấn Thạch Trụ của bộ Trọng kiếm (T111, docs/117): trụ đá nứt mọc trên sân có khe sáng màu linh căn, rõ trên nền tuyết sáng.
import { vuaBiDanhTrongKiem } from '../combat/an-bo-trongkiem';
import { game } from '../core/state';
import { veTruDa } from '../skills/bo/chung-2';
import type { VeAn } from './an-bo';
import { net } from './view';

export const veAnTrongKiem: VeAn = (o, k, el) => {
  const T = game.t;
  const phan = vuaBiDanhTrongKiem();
  const r = phan ? 16 : 14;
  veTruDa(o.x, o.y, r, el, k, T * (phan ? 6 : 2.6) + o.id);
  if (phan && net.bat()) {
    net.song(o.x, o.y, r + 8, (T * 1.4 + o.id * 0.2) % 1, { el, el2: 'tho', alpha: 0.52 * k });
  }
};
