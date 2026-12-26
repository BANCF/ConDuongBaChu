// Hình trúng đòn và cảm giác đánh (khựng, rung, bước tới).
import type { ElementId, Foe, HitOptions } from '../types';
import { BODY_Y } from '../core/constants';
import { hitFoe } from '../core/damage';
import { shakeScreen, skillCtx } from '../core/effects';
import { reducedMotion } from '../core/env';
import { napKhi } from '../core/linh-luc';
import { TAU, angleDiff, angleTo, dist } from '../core/math';
import { heldWeapon } from '../core/rules';
import { game } from '../core/state';

export function foxStrike(dir: number, rg: number, arc: number, co: number, el: ElementId, o: HitOptions = {}) {
  const p = game.p;
  let n = 0;
  for (const e of game.foes) {
    if (e.dead) {
      continue;
    }
    const d = dist(p, e) - e.r;
    if (d > rg) {
      continue;
    }
    let q = Math.abs(((angleTo(p, e) - dir + Math.PI * 3) % TAU) - Math.PI);
    if (q < arc / 2 + Math.atan2(e.r, Math.max(8, dist(p, e)))) {
      hitFoe(e, co, el, {
        a: angleTo(p, e),
        ...o,
      });
      n++;
    }
  }
  return n;
}

export const heroBodyY = () => game.p.y - BODY_Y;

/** Trúng theo cung: góc a, tầm rg, độ rộng arc (lớn hơn 6 là cả vòng). Trả về quái trúng */
export function hitArc(a: number, rg: number, arc: number, co: number, el: ElementId, o: HitOptions = {}) {
  const p = game.p;
  const h = [];
  for (const e of game.foes) {
    if (e.dead || e.born > 0) {
      continue;
    }
    const d = dist(p, e) - e.r;
    if (d > rg) {
      continue;
    }
    if (arc > 6 || angleDiff(angleTo(p, e), a) < arc / 2 + Math.atan2(e.r, Math.max(8, dist(p, e)))) {
      h.push(e);
      hitFoe(e, co, el, {
        a: angleTo(p, e),
        st: 1,
        ...o,
      });
    }
  }
  onHitFeel(h, o);
  return h;
}

/** Trúng theo đường thẳng dài rg, nửa rộng w. Xiên từ 2 con trở lên mạnh thêm 15% */
export function hitLine(a: number, rg: number, w: number, co: number, el: ElementId, o: HitOptions = {}) {
  const p = o.from || game.p;
  const h = [];
  for (const e of game.foes) {
    if (e.dead || e.born > 0) {
      continue;
    }
    const dx = e.x - p.x;
    const dy = e.y - p.y;
    const u = dx * Math.cos(a) + dy * Math.sin(a);
    const v = Math.abs(-dx * Math.sin(a) + dy * Math.cos(a));
    if (u > -4 && u < rg + e.r && v < w + e.r) {
      h.push([e, u]);
    }
  }
  const many = h.length > 1 ? 1.15 : 1;
  for (const [e, u] of h) {
    hitFoe(e, co * many * (o.tip && u > rg * 0.68 ? 1.25 : 1), el, {
      a,
      st: 1,
      ...o,
    });
  }
  const r = h.map((q) => q[0]);
  onHitFeel(r, o);
  return r;
}

/** Cảm giác khi trúng: khựng, rung, nạp linh lực */
export function onHitFeel(h: Foe[], o: HitOptions) {
  const p = game.p;
  if (!h.length) {
    return;
  }
  // chỉ đòn thường, trọng kích mới tụ lại khí; chiêu trúng thì không tự trả linh lực cho mình (T85)
  if (!skillCtx || game.mode != 'world') {
    napKhi('trung');
  }
  if (o.stop) {
    game.stop = Math.max(game.stop, reducedMotion ? 0 : o.stop + (o.loi ? 0.03 : 0));
  }
  if (o.quake) {
    shakeScreen(o.quake);
  }
  if (heldWeapon() == 'quyen') {
    p.streak = Math.min(10, p.streak + 1);
    p.streakT = 1.4;
  }
}

// bước tới nhưng dừng trước mặt quái, không lao xuyên qua
export const roomAhead = (a: number, m: number) => {
  const p = game.p;
  let r = m;
  for (const e of game.foes) {
    if (!e.dead && angleDiff(angleTo(p, e), a) < 1.1) {
      r = Math.min(r, Math.max(0, dist(p, e) - e.r - 13));
    }
  }
  return r;
};

/** Bước tới theo góc a, tự dừng trước mặt quái */
export const lunge = (a: number, v: number) => {
  const k = Math.min(1, roomAhead(a, v * 0.12) / (v * 0.12));
  game.p.vx += Math.cos(a) * v * k;
  game.p.vy += Math.sin(a) * v * k;
};
