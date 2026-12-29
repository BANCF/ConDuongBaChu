// Trọng kích: giữ để tụ, thả để đánh, mang linh căn thứ hai.
import { anKieu, boCam } from '../core/bo-binh';
import type { Foe, Target } from '../types';
import { DANG_CAN_HEAVY } from './dang-can';
import { DANG_CAN_B_HEAVY } from './dang-can-b';
import { DANG_XA_HEAVY } from './dang-xa';
import { DANG_XA_B_HEAVY } from './dang-xa-b';
import { elementVerb } from './element-verbs';
import { boomFx, burstFx, ringFx, slashFx, thrustFX } from './fx';
import { heroBodyY, hitArc, lunge, onHitFeel } from './hits';
import { addSeal } from './seals';
import { playSound } from '../core/audio';
import { dangCam } from '../core/dang-binh';
import { DONG, ghiDong } from '../core/ghi-dong';
import { isHoiSinhChan } from '../core/hoi-sinh';
import { hitArea, hitFoe } from '../core/damage';
import { addFx, addShot, later, shakeScreen } from '../core/effects';
import { nearestFoe, pickTarget } from '../core/foes';
import { TAU, angleDiff, angleTo, dist, rand } from '../core/math';
import { heldWeapon, rootAt } from '../core/rules';
import { autoAim, game } from '../core/state';
import { ELEMENTS } from '../data/elements';
import { DEPTH_TOP, drawSprite, gfx } from '../render/view';

export function stepCharge(dt: number) {
  const p = game.p;
  const w = heldWeapon();
  // tay không chưa có trọng kích
  if (game.over || game.guc || isHoiSinhChan() || p.form > 0 || w == 'tay') {
    p.charging = null;
    return;
  }
  if (!p.charging) {
    if (p.heavy && p.heavyT <= 0 && p.attackT <= 0.05 && !p.dash && !(p.castT > 0)) {
      p.charging = {
        t: 0,
      };
      playSound('magic_cast', 0.6, 0.25);
    }
    return;
  }
  const q = p.charging;
  const el = rootAt(1);
  const c = ELEMENTS[el].c;
  const T = pickTarget();
  if (autoAim && !T.none) {
    p.aim = angleTo(p, T);
  }
  const t0 = q.t;
  q.t += dt;
  p.swing = null;
  for (const [m, s] of [
    [0.3, 1.2],
    [0.8, 1.7],
  ]) {
    if (t0 < m && q.t >= m) {
      ringFx(p.x, heroBodyY(), m > 0.5 ? 30 : 20, c, 0.3);
      if (m > 0.5) {
        burstFx(p.x, heroBodyY(), 18, el);
      }
      playSound('unlock', s, 0.35);
    }
  }
  if (rand() < 0.6) {
    const a = rand(TAU);
    const r = rand(16, 30);
    game.particles.push({
      x: p.x + Math.cos(a) * r,
      y: heroBodyY() + Math.sin(a) * r,
      vx: -Math.cos(a) * r * 4,
      vy: -Math.sin(a) * r * 4,
      c,
      t: 0,
      l: 0.22,
      s: 2,
      g: 0,
    });
  }
  if ((!p.heavy && q.t >= 0.3) || q.t > 1.6) {
    releaseHeavy(q.t >= 0.8 ? 2 : 1, p.aim, T);
  }
}

/** Thả trọng kích đã tụ tới bậc lv */
export function releaseHeavy(lv: 1 | 2, a: number, T: Target) {
  const p = game.p;
  const w = heldWeapon();
  if (w == 'tay' || isHoiSinhChan()) {
    return;
  }
  const el = rootAt(1);
  ghiDong(DONG.trong, lv, a, T);
  p.charging = null;
  p.heavyT = 1.4;
  p.attackT = 0.5;
  p.step = 0;
  p.swing = {
    t: 0,
    d: 0.4,
    a,
    fr: [7],
  };
  const dang = dangCam();
  if (dang) {
    DANG_HEAVY[dang](a, el, ELEMENTS[el].c, lv, T);
  } else {
    HEAVY_ATTACK[w](a, el, ELEMENTS[el].c, lv, T);
  }
  game.heavies = (game.heavies || 0) + 1;
  const bo = boCam();
  if (lv > 1 && bo != 'tay') {
    later(0.4, () => {
      const e = nearestFoe(T, 60);
      const than = anKieu(bo) == 'than';
      if (anKieu(bo) != 'quai') {
        addSeal(bo, than ? p.x : T.x, than ? p.y : T.y, {
          a,
        });
      } else if (e) {
        addSeal(bo, e.x, e.y, {
          e,
        });
      }
    });
  }
}

const DANG_HEAVY = { ...DANG_CAN_HEAVY, ...DANG_XA_HEAVY, ...DANG_CAN_B_HEAVY, ...DANG_XA_B_HEAVY };

export const HEAVY_ATTACK = {
  kiem(a, el, c, lv) {
    const p = game.p;
    p.swing.fr = [5, 6, 7, 7];
    lunge(a + Math.PI, 60);
    const n = lv > 1 ? 1.9 : 1.35;
    later(0.08, () => {
      addShot({
        x: p.x + Math.cos(a) * 22,
        y: heroBodyY() + Math.sin(a) * 22,
        a,
        v: 300,
        l: 0.8,
        co: lv > 1 ? 2.3 : 1.35,
        el,
        k: 'wave',
        big: n,
        pierce: 99,
        r: 16 * n,
        c,
        knockback: 120,
        st: 1,
      });
      slashFx(a, 40, 1, el, 1.6);
      shakeScreen(lv * 3);
      const x = p.x;
      const y = p.y;
      const m = [];
      addFx({
        l: 0.5,
        up() {
          const u = 20 + 300 * this.t;
          for (const e of game.foes) {
            if (
              !e.dead &&
              !m.includes(e) &&
              angleDiff(
                angleTo(
                  {
                    x,
                    y,
                  },
                  e,
                ),
                a,
              ) < 0.5 &&
              Math.hypot(e.x - x, e.y - y) < u
            ) {
              m.push(e);
            }
          }
        },
        end() {
          if (m.length) {
            elementVerb(
              el,
              {
                t: 'line',
                x: x + Math.cos(a) * 24,
                y: y + Math.sin(a) * 24,
                a,
                r: lv > 1 ? 150 : 90,
                w: 'kiem',
              },
              m,
            );
          }
        },
      });
    });
    playSound('slash', 0.65, 0.6);
  },
  dao(a, el, c, lv) {
    const p = game.p;
    const l = lv > 1 ? 1.5 : 0.8;
    p.attackT = l + 0.15;
    game.whirl = game.t + l;
    p.swing = {
      t: 0,
      d: l,
      a,
      spin: 1,
      fr: [7],
    };
    let n = 0;
    addFx({
      l,
      up() {
        if (this.t > n * 0.16) {
          n++;
          const h = hitArc(a, 42, 9, 0.42, el, {
            knockback: -30,
            stop: 0.015,
          });
          shakeScreen(2);
          if (n % 2) {
            playSound('chop', 1.1, 0.3);
          }
          if (n % 4 == 0 && h.length) {
            elementVerb(
              el,
              {
                t: 'arc',
                x: p.x,
                y: p.y,
                a: rand(TAU),
                r: 36,
                arc: 5,
                w: 'dao',
                sm: 1,
              },
              h,
            );
          }
        }
      },
      draw() {
        const q = this.t * 17;
        for (let i = 0; i < 3; i++) {
          const z = q - i * 0.55;
          drawSprite('sl/' + el + '/2', p.x + Math.cos(z) * 22, heroBodyY() + Math.sin(z) * 16, {
            r: z + 0.9,
            s: 1.25 - i * 0.12,
            a: 0.95 - i * 0.28,
            d: DEPTH_TOP + 6 - i,
          });
        }
        drawSprite('daoh', p.x + Math.cos(q) * 24, heroBodyY() + Math.sin(q) * 17, {
          r: q,
          d: DEPTH_TOP + 7,
        });
        gfx.ring(0, c, p.x, p.y, 42, 30, 1.5, 0.5);
        gfx.light(p.x, p.y, 90, c, 1);
      },
    });
  },
  thuong(a, el, c, lv) {
    const p = game.p;
    if (lv < 2) {
      game.whirl = game.t + 0.42;
      p.swing = {
        t: 0,
        d: 0.45,
        a,
        spin: 1,
        fr: [7],
      };
      let n = 0;
      addFx({
        l: 0.42,
        up() {
          if (this.t > n * 0.2) {
            n++;
            const h = hitArc(a, 52, 9, 0.75, el, {
              knockback: 110,
              stop: 0.05,
              quake: 4,
            });
            if (n == 2) {
              elementVerb(
                el,
                {
                  t: 'arc',
                  x: p.x,
                  y: p.y,
                  a,
                  r: 44,
                  arc: 6.2,
                  w: 'thuong',
                },
                h,
              );
            }
          }
        },
        draw() {
          const q = this.t * 20;
          for (let i = 0; i < 4; i++) {
            const z = q - i * 0.4;
            drawSprite(i ? 'th/' + el : 'spr', p.x + Math.cos(z) * (i ? 8 : 26), heroBodyY() + Math.sin(z) * (i ? 6 : 19), {
              r: z,
              sx: i ? 0.8 : 1,
              sy: i ? 0.7 : 1,
              a: i ? 0.7 - i * 0.15 : 1,
              d: DEPTH_TOP + 7 - i,
            });
          }
          gfx.light(p.x, p.y, 100, c, 1);
        },
      });
      playSound('slash', 0.7, 0.55);
      return;
    }
    p.swing.fr = [5, 7, 7, 7];
    shakeScreen(5);
    playSound('swing', 0.6, 0.7);
    later(0.06, () => {
      const x = p.x;
      const y = p.y;
      addShot({
        x: p.x + Math.cos(a) * 20,
        y: heroBodyY() + Math.sin(a) * 20,
        a,
        v: 430,
        l: 2.6,
        back: 0.48,
        co: 1.9,
        el,
        k: 'spr',
        pierce: 99,
        r: 11,
        c,
        knockback: 60,
        st: 1,
      });
      const m = [];
      later(0.4, () => {
        for (const e of game.foes) {
          if (
            !e.dead &&
            angleDiff(
              angleTo(
                {
                  x,
                  y,
                },
                e,
              ),
              a,
            ) < 0.35 &&
            Math.hypot(e.x - x, e.y - y) < 170
          ) {
            m.push(e);
          }
        }
        elementVerb(
          el,
          {
            t: 'line',
            x: x + Math.cos(a) * 30,
            y: y + Math.sin(a) * 30,
            a,
            r: 140,
            w: 'thuong',
          },
          m,
        );
      });
    });
  },
  quyen(a, el, c, lv) {
    const p = game.p;
    const seen = new Set<Foe>();
    p.swing = {
      t: 0,
      d: 0.4,
      a,
      fr: [7],
    };
    p.dash = {
      t: lv > 1 ? 0.22 : 0.15,
      a,
      v: 470,
    };
    p.invulnT = Math.max(p.invulnT, 0.3);
    playSound('swing', 0.6, 0.6);
    addFx({
      l: 0.26,
      up() {
        for (const e of game.foes) {
          if (!e.dead && !seen.has(e) && dist(p, e) < 24 + e.r) {
            seen.add(e);
            hitFoe(e, lv > 1 ? 2.1 : 1.35, el, {
              a,
              knockback: 220,
              stun: 0.4,
              st: 1,
            });
            game.stop = 0.08;
            shakeScreen(7);
          }
        }
      },
      draw() {
        const x = p.x + Math.cos(a) * 18;
        const y = heroBodyY() + Math.sin(a) * 18;
        drawSprite('bu/' + el + '/1', x, y, {
          r: a,
          s: lv > 1 ? 1.4 : 1.05,
          d: DEPTH_TOP + 7,
        });
        gfx.glow(x, y, 30, c, 0.6);
        gfx.light(x, y, 80, c, 1.4);
      },
      end() {
        const x = p.x + Math.cos(a) * 22;
        const y = p.y + Math.sin(a) * 22;
        const h = [...seen].filter((e) => !e.dead);
        onHitFeel(h, {});
        boomFx(x, y, lv > 1 ? 40 : 26, el);
        elementVerb(
          el,
          {
            t: 'pt',
            x,
            y,
            a,
            w: 'quyen',
          },
          h,
        );
      },
    });
  },
  cung(a, el, c, lv) {
    const p = game.p;
    lunge(a + Math.PI, 150);
    shakeScreen(lv * 2);
    playSound('arrow_shoot', 0.7, 0.6);
    playSound('swing', 0.8, 0.4);
    const x = p.x;
    const y = p.y;
    const L = lv > 1 ? 260 : 180;
    addShot({
      x: p.x + Math.cos(a) * 20,
      y: heroBodyY() + Math.sin(a) * 18,
      a,
      v: 620,
      l: 0.5,
      co: lv > 1 ? 3.1 : 1.7,
      el,
      k: 'arrow',
      big: 1.8,
      pierce: 99,
      r: 9,
      c,
      knockback: 120,
      st: 1,
    });
    thrustFX(a, L * 0.7, el, {
      w: 0.8,
      l: 0.35,
    });
    later(0.16, () => {
      const h = game.foes.filter((e) => {
        const dx = e.x - x;
        const dy = e.y - y;
        const u = dx * Math.cos(a) + dy * Math.sin(a);
        return !e.dead && u > 0 && u < L && Math.abs(-dx * Math.sin(a) + dy * Math.cos(a)) < 16 + e.r;
      });
      elementVerb(
        el,
        {
          t: 'line',
          x: x + Math.cos(a) * 40,
          y: y + Math.sin(a) * 40,
          a,
          r: lv > 1 ? 160 : 100,
          w: 'cung',
        },
        h,
      );
    });
  },
  truong(a, el, c, lv, T) {
    const x = T.x;
    const y = T.y;
    const r = lv > 1 ? 50 : 34;
    game.p.swing.fr = [5, 6, 8, 8];
    playSound('portal', 1, 0.45);
    addFx({
      lay: 0,
      l: 0.42,
      draw() {
        const k = this.t / 0.42;
        drawSprite('ci/' + (k < 0.25 ? 0 : k < 0.5 ? 1 : 2), x, y, {
          s: r / 26,
          a: 0.95,
          d: 14,
        });
        gfx.light(x, y, r * 2.4, c, 1.4 * k);
      },
      end() {
        const h = game.foes.filter((e) => !e.dead && Math.hypot(e.x - x, e.y - y) < r + e.r);
        hitArea(x, y, r, lv > 1 ? 2.7 : 1.5, el, {
          st: 1,
          knockback: 90,
          stun: 0.3,
        });
        boomFx(x, y, r + 6, el);
        shakeScreen(7);
        game.stop = h.length ? 0.07 : 0;
        playSound('explosion', 0.8, 0.6);
        elementVerb(
          el,
          {
            t: 'ring',
            x,
            y,
            a,
            r: r * 0.9,
            w: 'truong',
          },
          h,
        );
      },
    });
  },
};
