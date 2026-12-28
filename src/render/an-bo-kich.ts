// Hình khí ấn Chiến Kỳ Ấn của bộ Kích (T111, docs/117): cờ chiến dấu móc cắm trên thân con mồi, phất mạnh khi người chơi cách >= 90 đơn vị hoặc vừa lao tới, rõ trên nền tuyết sáng.
import { vuaLaoToiKich } from '../combat/an-bo-kich';
import { BODY_Y } from '../core/constants';
import { dist } from '../core/math';
import { game } from '../core/state';
import { ELEMENTS } from '../data/elements';
import { veChienKy } from '../skills/bo/chung-4';
import type { VeAn } from './an-bo';
import { gfx, net } from './view';

export const veAnKich: VeAn = (o, k, el) => {
  const e = o.e;
  const x = e ? e.x : o.x;
  const y = (e ? e.y : o.y) - BODY_Y * 0.5;
  const c = ELEMENTS[el].c;
  const T = game.t;
  const sanSang = vuaLaoToiKich() || (!!e && dist(game.p, e) >= 90);
  const pha = T * (sanSang ? 11 : 6.5) + o.id;
  veChienKy(x + 4, y + 2, sanSang ? 32 : 26, el, pha, k, 1);
  // Vòng dấu móc nhỏ dưới chân cờ để nhận rõ trên mọi nền
  gfx.ring(0, c, x, e ? e.y : o.y, sanSang ? 15 : 12, sanSang ? 9 : 7, sanSang ? 2.0 : 1.3, 0.78 * k);
  if (sanSang && net.bat()) {
    net.song(x, e ? e.y : o.y, 19, (T * 1.6 + o.id * 0.2) % 1, { el: 'trang', el2: el, alpha: 0.56 * k });
  }
};
