// Chọn khung hình nhân vật theo hướng và động tác.
import type { Hero } from '../types';
import { heldWeapon } from '../core/rules';
import { heroBeast } from '../core/ngoai-hinh';
import { prog } from '../core/progress';
import { game } from '../core/state';
import { BEASTS } from '../data/ngoai-hinh';

export const weaponAway = () => game.shots.some((o) => o.k == 'spr') || game.whirl > game.t;

/** Khung của nhân vật: h/<ô cầm>/<hướng>/<khung>, ô cầm 0 là tay không (render/than-nhan-vat.ts). Trong ván của người khác thì là hA/... */
export const heroFrame = (p, r, i) =>
  `${game.khung ?? 'h'}/${weaponAway() || heldWeapon() == 'tay' ? 0 : game.p.weaponIdx + 1}/${i == 12 || i == 13 ? 0 : r}/${i}`;

/** Khung yêu hình theo bản thể (T13, T19): ba hướng; linh hồ từ Trúc Cơ có sáu đuôi và đuôi đung đưa lúc đứng */
export function beastFrame(p: Hero): { f: string; fx: boolean } {
  const b = BEASTS[heroBeast()];
  const T = game.t;
  const hit = p.flash > 0;
  const act = p.swing || p.attackT > 0.12;
  const h = heroPose(p);
  const late = p.swing ? p.swing.t > p.swing.d * 0.4 : true;
  const art = b.art2 && prog.realm > 1 ? b.art2 : b.art;
  const idle = b.dung ? [0, 6, 0, 7][Math.floor(T * 3.2) % 4] : 0;
  return {
    f: `${art}/${h.r}/${hit ? 5 : act ? (late ? 4 : 3) : p.dash ? (b.dung ? 4 : 2) : p.moving ? [1, 0, 2, 0][Math.floor(T * 9) % 4] : idle}`,
    fx: h.fx,
  };
}

const SHOW_T = 1.2;
let showAt = 0;

/** Bấm vào sân khấu ở màn tạo: quay sang hướng kế tiếp ngay */
export function turnShow() {
  showAt = (Math.floor(game.t / SHOW_T + showAt) + 1.01 - game.t / SHOW_T) % 4;
}

export function heroPose(p: Hero) {
  const T = game.t;
  const act = p.swing || p.castT > 0 || p.charging;
  // màn tạo nhân vật: đứng xoay cho xem đủ mặt trước, bên phải, sau lưng, bên trái
  if (game.mode == 'menu' && !act) {
    const q = Math.floor(T / SHOW_T + showAt + 4) % 4;
    return { r: [0, 1, 2, 1][q], fx: q == 3, i: 0 };
  }
  const a = !game.gio && (act || !p.moving) ? p.aim : p.ma;
  const c = Math.cos(a);
  const sp = p.swing && p.swing.spin && !(p.flash > 0);
  let r = Math.abs(c) > 0.4 ? 1 : Math.sin(a) > 0 ? 0 : 2;
  let fx = r == 1 && c < 0;
  if (sp) {
    const q = Math.floor(T * 19 + (c < 0 ? 2 : 0)) % 4;
    r = [1, 0, 1, 2][q];
    fx = q == 2;
  }
  let i = 0;
  if (p.dead) {
    i = game.over.t < 0.25 ? 12 : 13;
  } else if (p.flash > 0) {
    i = 9;
  } else if (p.castT > 0) {
    i = p.castT > 0.2 ? 10 : 11;
  } else if (p.swing) {
    const f = p.swing.fr || [5, 6, 7, 8];
    i = f[Math.min(f.length - 1, Math.floor((p.swing.t / p.swing.d) * f.length))];
  } else if (p.charging) {
    i = heldWeapon() == 'kiem' || heldWeapon() == 'dao' ? 6 : 5;
  } else if (p.dash || game.gio) {
    i = 2;
  } else if (p.moving) {
    i = 1 + (Math.floor(T * 11) % 4);
  }
  return {
    r,
    fx,
    i,
  };
}
