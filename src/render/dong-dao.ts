// Vẽ người chơi khác trong khu (O07A, docs/55): mỗi người vẽ bằng đúng hàm vẽ của mình, trỏ sang ván dựng lại của họ.
import { dangThien, dongDao, type DongDao } from '../core/dong-dao';
import { heldWeapon } from '../core/rules';
import { game, trongVan } from '../core/state';
import { opts } from '../core/tuy-chon';
import type { Point } from '../types';
import { drawHero } from './hero';
import { weaponAway } from './hero-pose';
import { drawSeals } from './seals';
import { drawShot } from './shots';
import { syncHero } from './than-nhan-vat';
import { DEPTH_TOP, drawSprite, gfx, setMo } from './view';

/** Hiệu ứng của người khác mờ còn chừng này, để không che đòn báo trước của yêu thú */
const MO = 0.6;
/** Mỗi khung hình ghép hình cho nhiều nhất một ô cầm, để người lạ hiện ra không làm khựng máy */
let ghepLuot = 0;

function drawFxLay(lay: boolean) {
  for (const o of game.fx) {
    if (!!o.lay === lay && o.draw) {
      o.draw();
    }
  }
}

function veMot(o: DongDao, chieu: boolean) {
  const p = game.p;
  if (chieu) {
    setMo(MO * o.hien);
    drawFxLay(false);
    drawSeals();
  }
  setMo(o.hien);
  const thien = dangThien(o);
  if (thien) {
    const k = 0.6 + 0.4 * Math.sin(game.t * 2.4);
    gfx.ring(0, '#8fd0ff', p.x, p.y + 2, 26, 11, 2, 0.5 * k);
    gfx.glow(p.x, p.y - 14, 32, '#8fd0ff', 0.2 * k);
  }
  if (!game.hideP) {
    drawHero(p, thien);
  }
  if (chieu) {
    setMo(MO * o.hien);
    for (const q of game.shots) {
      drawShot(q);
    }
    drawFxLay(true);
    for (const q of game.particles) {
      drawSprite('cham', q.x, q.y, { s: q.s / 4, a: 1 - (q.t / q.l) ** 2, t: q.c, d: DEPTH_TOP + 90, add: q.b ? 0 : 1 });
    }
  }
  setMo(1);
}

export function drawDongDao(see: (o: Point, m?: number) => boolean): void {
  ghepLuot = 1;
  for (const o of dongDao()) {
    const g = o.van.game;
    if (!o.gan || !g.khung || o.hien <= 0) {
      continue;
    }
    // người ra khỏi màn hình thì thôi, nhưng chiêu của họ có thể còn trong màn
    const thay = see(g.p, 120);
    const chieu = opts.nguoi == 'du' && see(g.p, 420);
    if (!thay && !chieu) {
      continue;
    }
    trongVan(o.van, () => {
      if (thay && ghepLuot > 0) {
        const cam = weaponAway() || heldWeapon() == 'tay' ? 0 : g.p.weaponIdx + 1;
        if (canGhep(o, cam)) {
          ghepLuot--;
          syncHero(g.khung, cam);
        }
      }
      if (daGhep(o)) {
        veMot(o, chieu);
      }
    });
  }
}

/** Ô cầm đã ghép xong của từng tấm, theo ván: đổi đồ thì ván mới nên ghép lại */
const xong = new WeakMap<object, Set<number>>();
function canGhep(o: DongDao, cam: number): boolean {
  let s = xong.get(o.van);
  if (!s) {
    xong.set(o.van, (s = new Set()));
  }
  if (s.has(cam) && khungCu.get(o.van) === o.van.game.khung) {
    return false;
  }
  if (khungCu.get(o.van) !== o.van.game.khung) {
    s.clear();
    khungCu.set(o.van, o.van.game.khung!);
  }
  s.add(cam);
  return true;
}
const khungCu = new WeakMap<object, string>();
/** Ô cầm đang dùng đã có hình chưa: chưa thì khoan vẽ, kẻo hiện hình của người vừa rời đi */
function daGhep(o: DongDao): boolean {
  const cam = weaponAway() || heldWeapon() == 'tay' ? 0 : o.van.game.p.weaponIdx + 1;
  return khungCu.get(o.van) === o.van.game.khung && !!xong.get(o.van)?.has(cam);
}
