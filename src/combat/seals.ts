// Khí ấn: tạo, tiêu, chuyển khi đổi vũ khí.
import { AN_BO } from './an-bo';
import { anKieu, boCam } from '../core/bo-binh';
import type { DangId, Point, Seal, BoId } from '../types';
import { boltFx, burstFx } from './fx';
import { BODY_Y } from '../core/constants';
import { hitFoe } from '../core/damage';
import { addShot, floatText, later } from '../core/effects';
import { nearestFoe, pickTarget } from '../core/foes';
import { TAU, clamp, dist, rand } from '../core/math';
import { heldWeapon, rootAt } from '../core/rules';
import { game } from '../core/state';
import { world } from '../core/world';
import { ELEMENTS } from '../data/elements';

export const sealsOf = (w: BoId) => game.seals.filter((o) => o.w == w);

export const sealCount = (w: BoId) => {
  let n = 0;
  for (const o of game.seals) {
    if (o.w == w) {
      n++;
    }
  }
  return n;
};

export const SEAL_MAX = 6;

export const SEAL_LIFE = 15;

/** Thêm khí ấn. Quá 6 thì cái cũ nhất mất; đang Huyết Ngục thì sinh gấp đôi */
export function addSeal(w: BoId, x: number, y: number, o: Partial<Seal> = {}) {
  const p = game.p;
  const put = () => {
    const l = sealsOf(w);
    if (l.length >= SEAL_MAX) {
      game.seals.splice(game.seals.indexOf(l[0]), 1);
    }
    game.seals.push({
      w,
      x: clamp(x, 44, world.w - 44),
      y: clamp(y, 74, world.h - 40),
      a: 0,
      b: 0,
      ...o,
      t: SEAL_LIFE,
      id: (game.obi = (game.obi || 0) + 1),
    });
    for (const q of sealsOf(w)) {
      q.t = SEAL_LIFE;
    }
  };
  put();
  if (p.rage > 0) {
    x += rand(-26, 26);
    y += rand(-18, 18);
    put();
  }
  game.gain = game.t;
  game.gains = (game.gains || 0) + 1;
}

/** Lấy hết khí ấn ra dùng, trả về danh sách */
export const spendSeals = (w: BoId) => {
  const l = sealsOf(w);
  game.seals = game.seals.filter((o) => o.w != w);
  return l;
};
/** Bảo đảm có ít nhất n khí ấn để chiêu nối luôn chạy được */
export const ensureSeals = (w: BoId, n: number, T: Point) => {
  while (sealCount(w) < n) {
    const i = sealCount(w);
    const z = (i * TAU) / 3 + 0.5;
    if (anKieu(w) == 'quai') {
      const e =
        game.foes.filter((e) => !e.dead && !game.seals.some((o) => o.e === e)).sort((a, b) => dist(a, T) - dist(b, T))[0] ||
        nearestFoe(T, 260);
      if (!e) {
        return;
      }
      addSeal(w, e.x, e.y, {
        e,
      });
    } else {
      addSeal(w, T.x + Math.cos(z) * 36, T.y + Math.sin(z) * 24, {
        a: z,
      });
    }
  }
};

export const seedSeals = (w: BoId, n: number) => {
  const T = game.foes[0];
  // sân hết quái thì không có chỗ cắm ấn
  for (let i = 0; T && i < n; i++) {
    const z = (i * TAU) / n + 0.6;
    if (anKieu(w) == 'quai') {
      addSeal(w, 0, 0, {
        e: game.foes[i % game.foes.length],
      });
    } else {
      addSeal(w, T.x + Math.cos(z) * 34, T.y + Math.sin(z) * 24, {
        a: z,
      });
    }
  }
};

export function stepSeals(dt: number) {
  const p = game.p;
  for (const o of game.seals) {
    o.t -= dt;
    o.b += dt;
    if (o.e && o.e.dead) {
      const e = nearestFoe(
        {
          x: o.e.x,
          y: o.e.y,
        },
        220,
      );
      if (e) {
        o.e = e;
      } else {
        o.t = 0;
      }
    }
    if (o.e) {
      o.x = o.e.x;
      o.y = o.e.y;
    }
    if (o.w == 'dao' || o.w == 'truong') {
      for (const e of game.foes) {
        if (!e.dead && Math.hypot(e.x - o.x, e.y - o.y) < 20 + e.r) {
          e.slow = Math.max(e.slow, 0.25);
        }
      }
    }
  }
  game.seals = game.seals.filter((o) => o.t > 0);
  const bo = boCam();
  const buoc = AN_BO[bo as DangId];
  if (buoc && game.mode != 'menu') {
    // chưa có ấn nào vẫn gọi: giờ chạy, giờ đứng yên, mốc lướt né phải đếm liên tục
    buoc(dt, sealsOf(bo as DangId));
  }
  const l = heldWeapon() == 'kiem' && game.mode != 'menu' ? sealsOf('kiem').filter((o) => !(o.off > game.t)) : [];
  if (l.length && game.t > (p.fly || 0)) {
    const e = nearestFoe(p, 95);
    if (e) {
      p.fly = game.t + 1.5 / l.length;
      const o = l[Math.floor(rand(l.length))];
      const q = swordAt(o);
      o.off = game.t + 0.55;
      addShot({
        x: q.x,
        y: q.y,
        a: Math.atan2(e.y - BODY_Y - q.y, e.x - q.x),
        v: 300,
        l: 0.5,
        co: 0.14,
        phu: 1,
        el: rootAt(0),
        k: 'blade',
        home: 9,
        c: ELEMENTS[rootAt(0)].c,
        r: 7,
      });
    }
  }
}
/** Đổi vũ khí: ấn cũ bắn ra, một nửa chuyển sang món mới */
export function swapBurst(w0: BoId, w1: BoId) {
  const p = game.p;
  const l = spendSeals(w0);
  if (!l.length) {
    return;
  }
  const el = rootAt(0);
  const c = ELEMENTS[el].c;
  l.forEach((o, i) =>
    later(i * 0.05, () => {
      const q =
        anKieu(o.w) == 'than'
          ? {
              x: p.x,
              y: p.y,
            }
          : o;
      const e = o.e || nearestFoe(q, 170);
      burstFx(q.x, q.y - BODY_Y, 14, el);
      if (e) {
        hitFoe(e, 0.35, el, {
          phu: 1,
          sk: 1,
        });
      }
      if (e && dist(q, e) > 10) {
        boltFx(q, e, c);
      }
    }),
  );
  const n = Math.floor(l.length / 2);
  const T = pickTarget(170);
  for (let i = 0; i < n; i++) {
    const z = (i * TAU) / n + 0.5;
    if (anKieu(w1) == 'quai') {
      const e = nearestFoe(T, 120);
      if (e) {
        addSeal(w1, 0, 0, {
          e,
        });
      }
    } else {
      addSeal(w1, T.x + Math.cos(z) * 34, T.y + Math.sin(z) * 24, {
        a: z,
      });
    }
  }
  if (game.mode != 'menu') {
    floatText(p.x, p.y - 40, 'hoán binh', '#ffe6a0', 1.1);
  }
  game.hoan = (game.hoan || 0) + 1;
}

export const swordAt = (o: Seal) => {
  const l = sealsOf('kiem');
  const i = l.indexOf(o);
  const z = game.t * 2.1 + (i * TAU) / Math.max(1, l.length);
  return {
    x: game.p.x + Math.cos(z) * 25,
    y: game.p.y - 15 + Math.sin(z) * 10,
    f: Math.sin(z) > 0,
    z,
  };
};
