// Chiêu của Thương. Khí ấn: thương cắm.
import type { SkillCast } from '../types';
import { elementVerb } from '../combat/element-verbs';
import { boomFx, burstFx, dustFx, ringFx, thrustFX } from '../combat/fx';
import { hitLine } from '../combat/hits';
import { addSeal, ensureSeals, sealsOf, spendSeals } from '../combat/seals';
import { playSound } from '../core/audio';
import { BODY_Y } from '../core/constants';
import { hitArea, hitFoe } from '../core/damage';
import { addFx, later, shakeScreen } from '../core/effects';
import { nearestFoe } from '../core/foes';
import { TAU, angleTo, clamp, dist, rand } from '../core/math';
import { game } from '../core/state';
import { heroFrame, heroPose } from '../render/hero-pose';
import { DEPTH_TOP, HU_ANH_CUA_HE, OAnh, UNIT, drawSprite, gLow, gfx, hexToInt, net, toPxX, toPxY } from '../render/view';
import { bindFoe, fallFx, foesIn, purePathBonus, rootsBurst } from './shared';

export const THUONG_SKILLS: Record<string, SkillCast> = {
  // ===== THƯƠNG =====
  thuong_k(el, c, a, T) {
    const x = T.x;
    const y = T.y;
    playSound('swing', 0.7, 0.5);
    for (let i = 0; i < 3; i++) {
      later(i * 0.1, () => {
        const z = a + (i * TAU) / 3 + 0.5;
        const X = x + Math.cos(z) * 38;
        const Y = y + Math.sin(z) * 26;
        fallFx(
          'spr',
          X,
          Y,
          0.26,
          1.25,
          c,
          () => {
            addSeal('thuong', X, Y);
            game.seals[game.seals.length - 1].b = 0.3;
            hitArea(X, Y, 30, 0.95, el, {
              sk: 1,
              stun: 0.25,
            });
            boomFx(X, Y, 24, el);
            dustFx(X, Y, 5);
            shakeScreen(4);
            playSound('arrow_hit', 0.7, 0.45);
          },
          {
            h: 170,
            el,
          },
        );
      });
    }
  },
  thuong_linh(el, c, a, T) {
    ensureSeals('thuong', 3, T);
    const l = sealsOf('thuong');
    const cx = l.reduce((s, o) => s + o.x, 0) / l.length;
    const cy = l.reduce((s, o) => s + o.y, 0) / l.length;
    const P = [...l].sort((p, q) => Math.atan2(p.y - cy, p.x - cx) - Math.atan2(q.y - cy, q.x - cx));
    for (const o of l) {
      o.t = Math.max(o.t, 6);
    }
    let n = 0;
    playSound('portal', 1.2, 0.45);
    const seg = (e, A, C) => {
      const dx = C.x - A.x;
      const dy = C.y - A.y;
      const k = clamp(((e.x - A.x) * dx + (e.y - A.y) * dy) / (dx * dx + dy * dy || 1), 0, 1);
      return Math.hypot(e.x - A.x - dx * k, e.y - A.y - dy * k);
    };
    const inside = (e) => {
      let r = false;
      for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
        if (P[i].y > e.y != P[j].y > e.y && e.x < ((P[j].x - P[i].x) * (e.y - P[i].y)) / (P[j].y - P[i].y) + P[i].x) {
          r = !r;
        }
      }
      return r;
    };
    addFx({
      l: 4,
      up() {
        if (this.t > 0.1 + n * 0.45) {
          n++;
          for (const e of game.foes) {
            if (e.dead || e.born > 0) {
              continue;
            }
            let k = 0;
            P.forEach((o, i) => {
              if (seg(e, o, P[(i + 1) % P.length]) < 9 + e.r) {
                k++;
              }
            });
            if (k) {
              hitFoe(e, 0.34 + 0.04 * l.length, el, {
                sk: 1,
                stun: 0.15,
              });
            } else if (inside(e)) {
              hitFoe(e, 0.24, el, {
                sk: 1,
              });
            }
            if (k || inside(e)) {
              e.slow = Math.max(e.slow, 0.6);
            }
          }
          if (n % 2) {
            playSound('magic_hit', 1.4, 0.2);
          }
        }
      },
      draw() {
        const k = Math.min(1, this.t * 5) * clamp((4 - this.t) * 3, 0, 1);
        gLow.fillStyle(hexToInt(c), 0.13 * k);
        gLow.fillPoints(
          P.map((o) => ({
            x: toPxX(o.x),
            y: toPxY(o.y),
          })),
          true,
        );
        P.forEach((o, i) => {
          const q = P[(i + 1) % P.length];
          if (net.bat()) {
            net.set(o.x, o.y - 12, q.x, q.y - 12, 0.2, { el, alpha: 0.9 * k, day: 0.95 });
            gfx.light((o.x + q.x) / 2, (o.y + q.y) / 2, 56, c, 0.8 * k);
            return;
          }
          for (let w = 0; w < 2; w++) {
            let X = o.x;
            let Y = o.y - 12;
            for (let j = 1; j <= 6; j++) {
              const u = j / 6;
              const m = j < 6 ? rand(-5, 5) : 0;
              const nx = o.x + (q.x - o.x) * u + m;
              const ny = o.y - 12 + (q.y - o.y) * u + m;
              gfx.line(1, w ? '#ffffff' : c, X, Y, nx, ny, w ? 1.2 : 3.4, (w ? 0.9 : 0.6) * k);
              X = nx;
              Y = ny;
            }
          }
          gfx.light((o.x + q.x) / 2, (o.y + q.y) / 2, 56, c, 0.8 * k);
        });
      },
    });
    later(0.4, () =>
      elementVerb(
        el,
        {
          t: 'ring',
          x: cx,
          y: cy,
          a,
          r: 28,
          w: 'thuong',
          sm: 1,
        },
        foesIn(cx, cy, 34),
      ),
    );
  },
  thuong_the(el, c, a, T) {
    const p = game.p;
    let l = sealsOf('thuong')
      .sort((q, r) => dist(p, q) - dist(p, r))
      .slice(0, 5);
    const pts = l.length
      ? l.map((o) => ({
          x: o.x,
          y: o.y,
        }))
      : [];
    const last = pts[pts.length - 1] || p;
    const t2 = nearestFoe(last, 200);
    if (!pts.length) {
      pts.push({
        x: p.x + Math.cos(a) * 120,
        y: p.y + Math.sin(a) * 120,
      });
    } else if (t2) {
      const z = angleTo(last, t2);
      pts.push({
        x: t2.x + Math.cos(z) * 34,
        y: t2.y + Math.sin(z) * 34,
      });
    }
    p.invulnT = 0.15 * pts.length + 0.35;
    p.attackT = 0.13 * pts.length;
    playSound('swing', 0.7, 0.6);
    pts.forEach((q, i) =>
      later(i * 0.13, () => {
        const x0 = p.x;
        const y0 = p.y;
        const z = angleTo(p, q);
        const d = dist(p, q);
        p.dash = {
          t: 0.11,
          a: z,
          v: Math.min(1500, d / 0.11),
        };
        p.swing = {
          t: 0,
          d: 0.16,
          a: z,
          fr: [7],
        };
        p.aim = z;
        const h = heroPose(p);
        const fr = heroFrame(p, h.r, 7);
        for (let j = 0; j < 4; j++) {
          const X = x0 + ((q.x - x0) * j) / 4;
          const Y = y0 + ((q.y - y0) * j) / 4;
          addFx({
            l: 0.35,
            lay: 0,
            draw() {
              drawSprite(fr, X, Y, {
                fx: h.fx,
                a: 0.5 * (1 - this.t / 0.35),
                fill: c,
                add: 1,
              });
            },
          });
        }
        thrustFX(z, d + 34, el, {
          w: 1.5,
          l: 0.32,
        });
        hitLine(z, d + 26, 17, 0.85, el, {
          sk: 1,
          knockback: 30,
          stun: 0.25,
          stop: 0.03,
          from: {
            x: x0,
            y: y0,
          },
        });
        playSound('slash', 1.1 + i * 0.08, 0.4);
        ringFx(q.x, q.y, 22, c, 0.3, 0);
        shakeScreen(3);
        if (i == pts.length - 1) {
          elementVerb(
            el,
            {
              t: 'line',
              x: x0,
              y: y0,
              a: z,
              r: Math.max(60, d),
              w: 'thuong',
              sm: 1,
            },
            foesIn(q.x, q.y, 40),
          );
        }
      }),
    );
  },
  thuong_hon(el, c, a, T) {
    ensureSeals('thuong', 1, T);
    const l = sealsOf('thuong');
    playSound('portal', 0.8, 0.5);
    playSound('parry', 0.7, 0.3);
    const cnt = new Map<any, number>();
    for (const e of game.foes) {
      if (e.dead || e.born > 0) {
        continue;
      }
      const q = [...l].sort((x, y) => dist(x, e) - dist(y, e))[0];
      if (dist(q, e) < 115) {
        bindFoe(q.x, q.y, e, c, 1.3 + 0.09 * l.length, el, {
          z: 18,
          stun: 1.5,
        });
        cnt.set(q, 1);
      }
    }
    for (const o of l) {
      ringFx(o.x, o.y, 30, c, 0.4, 0);
      addFx({
        l: 1.5,
        lay: 0,
        draw() {
          const k = clamp((1.5 - this.t) * 3, 0, 1);
          drawSprite('ci/1', o.x, o.y, {
            s: 0.8,
            a: 0.8 * k,
            t: c,
            d: 13,
          });
          gfx.light(o.x, o.y, 60, c, k);
        },
      });
    }
    later(0.45, () => {
      const o = [...cnt.keys()][0] || l[0];
      elementVerb(
        el,
        {
          t: 'pt',
          x: o.x,
          y: o.y,
          a,
          w: 'thuong',
          sm: 1,
        },
        foesIn(o.x, o.y, 40),
      );
    });
  },
  thuong_h(el, c, a, T) {
    const l = spendSeals('thuong');
    const n = l.length;
    const x = T.x;
    const y = T.y;
    const P = purePathBonus();
    playSound('portal', 0.7, 0.5);
    addFx({
      lay: 0,
      l: 1.15,
      draw() {
        const k = Math.min(1, this.t);
        if (net.bat()) {
          net.toiNen(x, y, 88, this.t / 1.15, 0.32 * k);
          net.tran(x, y, 76 * (0.45 + 0.55 * k), this.t / 1.15, { el, alpha: 0.92 });
          net.anh(OAnh.BAT_QUAI, x, y, 78 * k, this.t / 1.15, { el, det: 0.7, alpha: 0.65, nhuom: 0.45 });
          return;
        }
        drawSprite('ciB', x, y, {
          s: k,
          a: 0.7 * k,
          d: 13,
        });
        gfx.ring(0, c, x, y, 70 * k, 49 * k, 2.5, 0.9);
      },
    });
    l.forEach((o, i) => {
      const z = Math.atan2(y - o.y, x - o.x);
      addFx({
        l: 0.62 + i * 0.05,
        draw() {
          const t = this.t;
          const k = clamp((t - 0.32) / 0.3, 0, 1);
          if (t > 0.62) {
            return;
          }
          const X = o.x + (x - o.x) * k * k;
          const Y = o.y + (y - o.y) * k * k;
          const h = Math.min(1, t * 5) * 26 * (1 - k * k);
          drawSprite('spr', X, Y, {
            r: t < 0.32 ? Math.PI / 2 + (z - Math.PI / 2) * Math.min(1, t * 3.2) : z,
            z: 14 + h,
            s: 1.2,
            d: DEPTH_TOP + 8,
          });
          gfx.glow(X, Y - 14 - h / UNIT, 20, c, 0.5);
          if (k > 0) {
            if (net.bat()) {
              net.tia(X - Math.cos(z) * 58, Y - BODY_Y - Math.sin(z) * 58, 64, 15, z, 0.25, { el, alpha: 0.9 });
            } else {
              drawSprite('th/' + el, X - Math.cos(z) * 50, Y - BODY_Y - Math.sin(z) * 50, {
                r: z,
                sx: 0.8,
                sy: 1,
                a: 0.7,
                d: DEPTH_TOP + 7,
              });
            }
          }
        },
      });
      later(0.58 + i * 0.04, () => {
        hitArea(x, y, 34, 0.62 * P, el, {
          sk: 1,
          stun: 0.2,
        });
        burstFx(x, y - BODY_Y, 22, el);
        playSound('punch', 1, 0.35);
        shakeScreen(4);
      });
    });
    later(0.6, () =>
      fallFx(
        'sprB',
        x,
        y,
        0.4,
        0.9,
        c,
        () => {
          const h = foesIn(x, y, 68);
          hitArea(x, y, 68, (3 + 0.28 * n) * P, el, {
            sk: 1,
            stun: 1.1,
            knockback: 190,
          });
          boomFx(x, y, 72, el);
          ringFx(x, y, 108, c, 0.6, 0);
          shakeScreen(14);
          game.stop = 0.1;
          playSound('explosion', 0.6, 0.8);
          if (net.bat()) {
            net.hat({ x, y: y - 16, el, soLuong: 30, tocDo: 205, co: 5, doi: 0.65, bayLen: 110 });
          }
          addFx({
            l: 0.95,
            draw() {
              const u = this.t / 0.95;
              const k = clamp((0.95 - this.t) * 3, 0, 1);
              drawSprite('sprB', x, y, {
                r: Math.PI / 2,
                s: 0.9,
                z: 80,
                a: k,
                d: 102 + toPxY(y),
              });
              if (net.bat()) {
                net.toiNen(x, y - 22, 106, u, 0.42);
                net.cot(x, y + 4, 42, 160, u, { el, alpha: 0.72, manh: 0.95 });
                net.anh(HU_ANH_CUA_HE[el], x, y - 48, 96, u, { el, alpha: 0.98, nhuom: 0.15, sang: 0.6 });
                if (u < 0.65) {
                  net.song(x, y, 114, u / 0.65, { el, alpha: 0.78, manh: 1.0 });
                }
                net.tran(x, y, 78, u, { el, alpha: 0.45 * k });
                return;
              }
              gfx.glow(x, y - 30, 64, c, 0.6 * k);
            },
          });
          rootsBurst(x, y, 52, 'thuong', h);
        },
        {
          h: 320,
          z: 80,
          R: 66,
          el,
          ts: 4,
        },
      ),
    );
  },
};
