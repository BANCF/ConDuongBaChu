// Mảnh ghép dùng chung cho các chiêu.
import type { ElementId, Foe, Target, WeaponId } from '../types';
import { elementVerb } from '../combat/element-verbs';
import { boomFx } from '../combat/fx';
import { playSound } from '../core/audio';
import { BODY_Y } from '../core/constants';
import { hitArea, hitFoe } from '../core/damage';
import { addFx, addSparks, later, shakeScreen } from '../core/effects';
import { clamp, rand } from '../core/math';
import { rootAt } from '../core/rules';
import { build, game } from '../core/state';
import { ELEMENTS } from '../data/elements';
import { DEPTH_TOP, HU_ANH_CUA_HE, OAnh, UNIT, drawSprite, gfx, net } from '../render/view';

/** Quái còn sống trong vòng tròn */
export const foesIn = (x: number, y: number, r: number) =>
  game.foes.filter((e) => !e.dead && !(e.born > 0) && Math.hypot(e.x - x, e.y - y) < r + e.r);

export const AS_SKILL = {
  sk: 1,
};

/** Vật rơi từ trời: khung f, sau t giây chạm đất thì gọi end */
export const fallFx = (f: string, x: number, y: number, t: number, s: number, c: string, end?: () => void, o: any = {}) =>
  addFx({
    l: t,
    draw() {
      const k = 1 - (this.t / t) ** 2;
      const h = k * (o.h || 190);
      const S0 = s;
      s = o.ts || S0;
      const el = o.el || rootAt(0);
      if (net.bat()) {
        const yAir = y - h / UNIT;
        if (o.trail !== 0) {
          net.tia(
            x,
            yAir - 68 * Math.min(2, s * 0.45),
            76 * Math.min(2.2, s * 0.5),
            14 * Math.min(2.2, s * 0.45),
            Math.PI / 2,
            0.28,
            {
              el,
              alpha: 0.9 * (1 - k * 0.4),
            },
          );
        }
        drawSprite(f, x, y, {
          r: o.r ?? Math.PI / 2,
          s: S0,
          z: h + (o.z || 18 * S0),
          a: Math.min(1, this.t * 9),
          d: DEPTH_TOP + 8,
        });
        net.tran(x, y, Math.max(16, (o.R || 20) * (1.2 - k * 0.4)), this.t / t, { el, alpha: 0.72 });
        s = S0;
        return;
      }
      if (o.trail !== 0) {
        drawSprite('th/' + el, x, y - h / UNIT - 30, {
          r: Math.PI / 2,
          sx: 0.55 * s,
          sy: 0.5 * s,
          a: 0.6 * (1 - k),
          d: DEPTH_TOP + 7,
        });
      }
      drawSprite(f, x, y, {
        r: o.r ?? Math.PI / 2,
        s: S0,
        z: h + (o.z || 18 * S0),
        a: Math.min(1, this.t * 9),
        d: DEPTH_TOP + 8,
      });
      gfx.glow(x, y - h / UNIT - 10, 20 * s, c, 0.5);
      gfx.ring(0, c, x, y, (o.R || 16) * (1 - k), (o.R || 16) * (1 - k) * 0.7, 2, 0.7);
      s = S0;
    },
    end,
  });

/** Tơ hồn nối một điểm với quái */
export const threadFx = (sx: number, sy: number, e: Target, c: string, l: number, z = 0) =>
  addFx({
    l,
    draw() {
      if (e.dead) {
        return;
      }
      const k = clamp((l - this.t) * 2.5, 0, 1) * Math.min(1, this.t * 8);
      for (let i = 0; i < 3; i++) {
        let X = sx;
        let Y = sy;
        const w = Math.sin(this.t * 6 + i * 2.1) * 8;
        for (let j = 1; j <= 6; j++) {
          const u = j / 6;
          const nx = sx + (e.x - sx) * u + Math.sin(u * Math.PI) * w * (i % 2 ? 1 : -1);
          const ny = sy + (e.y - BODY_Y - sy) * u - Math.sin(u * Math.PI) * 7;
          gfx.line(1, i == 1 ? '#ffffff' : c, X, Y, nx, ny, i == 1 ? 1 : 2.2, 0.85 * k);
          X = nx;
          Y = ny;
        }
      }
      gfx.ring(1, c, e.x, e.y - 7, e.r + 5, 5, 2, k);
      gfx.ring(1, '#ffffff', e.x, e.y - 15, e.r + 3, 4, 1, 0.7 * k);
    },
  });

/** Trói quái, kéo về (x, y), hút 8% sát thương */
export const bindFoe = (x: number, y: number, e: Foe, c: string, co: number, el: ElementId, o: any = {}) => {
  hitFoe(e, co, el, {
    sk: 1,
    stun: o.stun || 1.4,
    lifesteal: 0.08,
  });
  if (!e.dead && e.k != 'coc' && e.k != 'boss') {
    e.pull = {
      x: x + rand(-8, 8),
      y: y + rand(-6, 6),
      t: 0.4,
    };
  }
  threadFx(x, y - (o.z || 8), e, c, o.l || 1.5);
};

/** Thiên thạch rơi sau 0,45 giây */
export const meteorFx = (X: number, Y: number, el: ElementId, co: number) => {
  const c = ELEMENTS[el].c;
  addFx({
    lay: 0,
    l: 0.45,
    draw() {
      const k = this.t / 0.45;
      if (net.bat()) {
        net.tran(X, Y, 34 * (0.65 + 0.35 * k), k, { el, alpha: 0.85 });
        net.song(X, Y, 36 * (1 - k * 0.4), k, { el, alpha: 0.75 });
        return;
      }
      gfx.ell(0, c, X, Y, 30 * k, 20 * k, 0.22);
      gfx.ring(0, c, X, Y, 30 * k, 20 * k, 2, 0.7);
    },
  });
  addFx({
    l: 0.45,
    draw() {
      const k = 1 - this.t / 0.45;
      const x = X + k * 90;
      const y = Y - k * 210;
      const r = Math.atan2(210, -90);
      if (net.bat()) {
        net.anh(OAnh.THIEN_THACH, x, y, 36, 0.32, { el, rot: r - 0.8, alpha: 0.95, nhuom: el === 'hoa' ? 0.1 : 0.48 });
        net.cau(x, y, 22, r, { el, duoi: 3.1, age: 0.25 });
        gfx.light(x, y + 20, 80, c, 1.2);
        return;
      }
      for (let j = 2; j > 0; j--) {
        drawSprite('bu/' + el + '/1', x + j * 8, y - j * 18, {
          r,
          s: 1.25 - j * 0.25,
          a: 0.6 - j * 0.2,
          d: DEPTH_TOP + 6,
        });
      }
      drawSprite('bu/' + el + '/1', x, y, {
        r,
        s: 1.35,
        d: DEPTH_TOP + 7,
      });
      gfx.glow(x, y, 34, c, 0.5);
      gfx.light(x, y + 20, 80, c, 1.2);
    },
    end() {
      hitArea(X, Y, 32, co, el, {
        sk: 1,
        stun: 0.25,
      });
      boomFx(X, Y, 36, el);
      if (net.bat()) {
        net.hat({ x: X, y: Y, el, soLuong: 14, tocDo: 170, co: 4, doi: 0.45, bayLen: 70 });
        net.anh(HU_ANH_CUA_HE[el], X, Y - 14, 42, 0.25, { el, alpha: 0.55, nhuom: 0.3 });
      }
      addSparks(X, Y, c, 9, 170, {
        up: 70,
        g: 280,
      });
      shakeScreen(5);
      playSound('explosion', rand(0.8, 1.1), 0.4);
    },
  });
};
/** Chiêu hợp: mọi linh căn cùng nổ, lần lượt cách 0,2 giây */
export const rootsBurst = (x: number, y: number, r: number, w: WeaponId, h: Foe[]) =>
  build.root.forEach((el, i) =>
    later(0.08 + i * 0.2, () =>
      elementVerb(
        el,
        {
          t: 'ring',
          x,
          y,
          a: game.p.aim,
          r: r * (1 - 0.18 * i),
          w,
        },
        i ? h.filter((e) => !e.dead) : h,
      ),
    ),
  );

export const purePathBonus = () => (build.path.length == 1 ? 1.3 : 1);
