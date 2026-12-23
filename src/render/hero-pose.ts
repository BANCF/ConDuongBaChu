// Chọn khung hình nhân vật theo hướng và động tác.
import type { Hero } from '../types';
import { heldWeapon } from '../core/rules';
import { build, game } from '../core/state';

export const weaponAway = () => game.shots.some((o) => o.k == 'spr') || game.whirl > game.t;

export const heroFrame = (p, r, i) =>
  `h/${weaponAway() || heldWeapon() == 'tay' ? 'quyen' : heldWeapon()}/${build.org}/${i == 12 || i == 13 ? 0 : r}/${i}`;

export function heroPose(p: Hero) {
  const T = game.t;
  const act = p.swing || p.castT > 0 || p.charging;
  const a = act || !p.moving ? p.aim : p.ma;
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
  } else if (p.dash) {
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
