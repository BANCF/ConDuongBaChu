// Bóng trong Vấn Tâm Tháp tan đi (T43): hình kéo dài lên thành khói tím, không để lại xác.
import { addFx, addSparks } from '../core/effects';
import { foeSpriteInfo } from '../core/foes';
import type { Foe } from '../types';
import { heroFrame } from '../render/hero-pose';
import { drawSprite, gfx } from '../render/view';
import { game } from '../core/state';

export const BONG_C = '#a99ad8';

export function shadowGone(e: Foe, fx: boolean): void {
  const info = foeSpriteInfo(e);
  const anh = e.loai == 'tam_anh';
  const f = anh
    ? heroFrame(game.p, 1, 9)
    : info.artN
      ? `${info.art}/0`
      : (info.art ?? `${info.prefix}${info.sprite}/${info.big ? 3 : 4}`);
  const { x, y } = e;
  const l = info.elite ? 0.9 : 0.5;
  addFx({
    l,
    draw() {
      const k = this.t / l;
      drawSprite(f, x, y + 2, {
        fx,
        sx: info.scale * (1 - k * 0.55),
        sy: info.scale * (1 + k * 0.9),
        a: 0.85 * (1 - k),
        fill: BONG_C,
      });
      gfx.glow(x, y - 12 - k * 16, 18 + 16 * k, BONG_C, 0.4 * (1 - k));
    },
  });
  addSparks(x, y - 10, '#cfc4ff', info.elite ? 26 : 9, info.elite ? 130 : 70, { up: 90, l: 1.4 });
}
