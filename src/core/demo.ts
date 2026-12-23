// Nhân vật tự múa ở màn tạo nhân vật.
import { heroAttack } from '../combat/attack';
import { STAGE_X, STAGE_Y } from './constants';
import { game } from './state';

/** Đánh 3,6 giây, nghỉ 0,6 giây rồi lặp lại */
export function stepDemo(dt: number) {
  const p = game.p;
  game.dt = (game.dt || 0) + dt;
  if (!p.dash) {
    p.x += (STAGE_X - p.x) * 0.12;
    p.y += (STAGE_Y - p.y) * 0.12;
  }
  p.heavy = false;
  if (game.t >= 0.8 && game.dt % 4.2 < 3.6) {
    heroAttack();
  }
}
