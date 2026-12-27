// Chiêu của Quyền. Khí ấn: quyền cương.
import type { SkillCast } from '../types';
import { elementVerb } from '../combat/element-verbs';
import { boomFx, dustFx, fistFX, ringFx } from '../combat/fx';
import { hitArc, lunge, onHitFeel } from '../combat/hits';
import { addSeal, sealCount, spendSeals } from '../combat/seals';
import { playSound } from '../core/audio';
import { BODY_Y } from '../core/constants';
import { addShield, hitArea, hitFoe } from '../core/damage';
import { addFx, addShot, later, shakeScreen } from '../core/effects';
import { nearestFoe } from '../core/foes';
import { angleDiff, angleTo, clamp, dist, rand } from '../core/math';
import { build, game } from '../core/state';
import { currentRegion } from '../core/world';
import { REGIONS } from '../data/regions';
import { DEPTH_TOP, HU_ANH_CUA_HE, OAnh, drawSprite, gfx, net, stripAt, toPxY } from '../render/view';
import { foesIn, purePathBonus, rootsBurst } from './shared';

export const QUYEN_SKILLS: Record<string, SkillCast> = {
  // ===== QUYỀN =====
  quyen_k(el, c) {
    for (let i = 0; i < 10; i++) {
      later(i * 0.055, () => {
        const p = game.p;
        const a = p.aim;
        const q = rand(-10, 10);
        const x = p.x + Math.cos(a) * 26 - Math.sin(a) * q;
        const y = p.y - BODY_Y + Math.sin(a) * 24 + Math.cos(a) * q;
        p.swing = {
          t: 0.01,
          d: 0.1,
          a,
          fr: [i % 2 ? 7 : 8],
        };
        const h = foesIn(p.x + Math.cos(a) * 24, p.y + Math.sin(a) * 24, 24);
        for (const e of h) {
          hitFoe(e, 0.24, el, {
            sk: 1,
            stun: 0.12,
            a,
          });
        }
        onHitFeel(h, {});
        addFx({
          l: 0.16,
          draw() {
            const k = this.t / 0.16;
            if (net.bat()) {
              net.no(x, y, 18, k, { el, manh: 1.1 });
              net.song(x, y, 22, k, { el, rot: a, det: 0.55, alpha: 0.8 });
              gfx.light(x, y, 46, c, 1 - k);
              return;
            }
            stripAt('bu', el, x, y, this.t + 0.07, 16, {
              r: a,
              s: 0.6,
              d: DEPTH_TOP + 6,
            });
            gfx.light(x, y, 46, c, 1 - k);
          },
        });
        playSound('punch', 1.2, 0.35);
        if (i % 3 == 2) {
          addSeal('quyen', p.x, p.y);
        }
      });
    }
    later(0.6, () => {
      const p = game.p;
      const a = p.aim;
      const x = p.x + Math.cos(a) * 30;
      const y = p.y + Math.sin(a) * 30;
      p.swing = {
        t: 0.08,
        d: 0.34,
        a,
        fr: [7],
      };
      hitArea(x, y, 38, 1.1, el, {
        sk: 1,
        stun: 0.5,
        knockback: 200,
      });
      boomFx(x, y, 42, el);
      shakeScreen(8);
      game.stop = 0.05;
      playSound('explosion', 0.9, 0.6);
    });
  },
  quyen_linh(el, c, a) {
    const p = game.p;
    const n = sealCount('quyen');
    const b = 1 + 0.16 * n;
    p.swing = {
      t: 0,
      d: 0.4,
      a,
      fr: [5, 7, 7, 7],
    };
    playSound('magic_cast', 0.7, 0.5);
    later(0.1, () => {
      playSound('explosion', 1.1, 0.45);
      shakeScreen(5);
      const x = p.x;
      const y = p.y;
      addShot({
        x: x + Math.cos(a) * 24,
        y: y - BODY_Y + Math.sin(a) * 24,
        a,
        v: 330,
        l: 0.65,
        co: 1.7 + 0.24 * n,
        el,
        sk: 1,
        k: 'fist',
        big: b,
        pierce: 99,
        r: 13 * b,
        c,
        knockback: 190,
        stun: 0.3,
      });
      ringFx(x + Math.cos(a) * 20, y + Math.sin(a) * 20, 30, c, 0.3);
      later(0.3, () =>
        elementVerb(
          el,
          {
            t: 'line',
            x: x + Math.cos(a) * 30,
            y: y + Math.sin(a) * 30,
            a,
            r: 130,
            w: 'quyen',
            sm: 1,
          },
          game.foes.filter(
            (e) =>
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
              ) < 0.4 &&
              dist(
                {
                  x,
                  y,
                },
                e,
              ) < 170,
          ),
        ),
      );
    });
  },
  quyen_the(el, c, a) {
    const p = game.p;
    const n = sealCount('quyen');
    addShield(p.max * (0.15 + 0.025 * n), 6);
    p.steel = 5 + 0.4 * n;
    hitArea(p.x, p.y, 56, 1.4 + 0.1 * n, el, {
      sk: 1,
      stun: 0.8,
      knockback: 170,
    });
    boomFx(p.x, p.y, 50, 'kim');
    ringFx(p.x, p.y, 70, c, 0.5);
    shakeScreen(8);
    playSound('parry', 0.7, 0.6);
    playSound('hit_heavy', 0.7, 0.4);
    addFx({
      l: 0.9,
      draw() {
        const k = this.t / 0.9;
        if (net.bat()) {
          net.tran(p.x, p.y, 64, k, { el: 'kim', el2: el, alpha: 0.92 });
          net.anh(OAnh.BAT_QUAI, p.x, p.y, 68, k, { el: 'kim', det: 0.7, alpha: 0.68, nhuom: 0.2 });
          net.cot(p.x, p.y + 2, 42, 94, k, { el: 'kim', el2: el, alpha: 0.8 });
        }
        drawSprite('i/bell', p.x, p.y - 20 - (1 - k) * 4, {
          s: 2.4 + k * 0.4,
          a: 0.75 * (1 - k),
          t: '#ffe6a0',
          add: 1,
          d: DEPTH_TOP + 12,
        });
        gfx.light(p.x, p.y, 120, '#ffd98a', 1.6 * (1 - k));
      },
    });
    later(0.1, () =>
      elementVerb(
        el,
        {
          t: 'ring',
          x: p.x,
          y: p.y,
          a,
          r: 40,
          w: 'quyen',
          sm: 1,
        },
        foesIn(p.x, p.y, 56),
      ),
    );
  },
  quyen_hon(el, c, a, T) {
    const p = game.p;
    const n = sealCount('quyen');
    p.swing = {
      t: 0,
      d: 0.4,
      a,
      fr: [5, 7, 7, 7],
    };
    lunge(a, 220);
    later(0.1, () => {
      const h = hitArc(a, 40, 1.8, 1.7 + 0.1 * n, el, {
        sk: 1,
        stun: 1.6,
        stop: 0.09,
        quake: 6,
      });
      fistFX(a, el, 26, 1.1);
      playSound('hit_heavy', 0.9, 0.5);
      playSound('portal', 1.6, 0.35);
      const src = h.length
        ? h
        : [
            {
              x: p.x + Math.cos(a) * 30,
              y: p.y + Math.sin(a) * 30,
              k: 'coc',
            },
          ];
      src.slice(0, 3).forEach((e, i) => {
        const x0 = e.x;
        const y0 = e.y;
        const reg = REGIONS[currentRegion()];
        const f = e.k == 'coc' ? 'p/vdummy' : e.k == 'boss' ? 'b/' + reg.boss[0] + '/3' : 'm/' + reg.foe[e.k][0] + '/4';
        const seen = new Set([e]);
        const L = 120 + n * 8;
        addFx({
          l: 0.6,
          up() {
            const u = Math.min(1, this.t / 0.45) * L;
            this.x = x0 + Math.cos(a) * u;
            this.y = y0 + Math.sin(a) * u;
            for (const q of game.foes) {
              if (!q.dead && !seen.has(q) && Math.hypot(q.x - this.x, q.y - this.y) < 18 + q.r) {
                seen.add(q);
                hitFoe(q, 1.05 + 0.08 * n, el, {
                  sk: 1,
                  a,
                  stun: 0.5,
                  knockback: 80,
                  lifesteal: 0.12,
                });
              }
            }
          },
          draw() {
            const k = clamp((0.6 - this.t) * 4, 0, 1);
            const X = this.x ?? x0;
            const Y = this.y ?? y0;
            for (let j = 3; j >= 0; j--) {
              drawSprite(f, X - Math.cos(a) * j * 9, Y - Math.sin(a) * j * 9, {
                fill: j ? c : '#ffffff',
                a: (j ? 0.3 : 0.75) * k,
                add: 1,
                z: 4 + j,
                fx: a > 1.57 || a < -1.57,
                d: DEPTH_TOP + 6 - j,
              });
            }
            gfx.glow(X, Y - BODY_Y, 26, c, 0.6 * k);
            gfx.light(X, Y, 60, c, k);
          },
        });
      });
      elementVerb(
        el,
        {
          t: 'pt',
          x: src[0].x,
          y: src[0].y,
          a,
          w: 'quyen',
          sm: 1,
        },
        h,
      );
    });
  },
  quyen_h(el, c, a, T) {
    const p = game.p;
    const n = spendSeals('quyen').length;
    const m = n + 1;
    const P = purePathBonus();
    const x = T.x;
    const y = T.y;
    const L = 0.55 + m * 0.15 + 0.6;
    playSound('portal', 0.6, 0.6);
    p.invulnT = Math.max(p.invulnT, 0.7);
    const L0 = Math.cos(a) < 0;
    addFx({
      l: L,
      draw() {
        const t = this.t;
        const k = Math.min(1, t * 3) * clamp((L - t) * 3, 0, 1);
        const i = t < 0.4 ? 0 : t > L - 0.6 ? 2 : Math.floor(t * 9) % 2 ? 2 : 1;
        const X = p.x - Math.cos(a) * 10;
        const Y = p.y + 4;
        drawSprite('atuB/' + i, X, Y, {
          fx: L0,
          a: 0.85 * k,
          t: '#ffdf80',
          d: 99 + toPxY(p.y),
        });
        drawSprite('atuB/' + i, X, Y, {
          s: 1.03,
          fx: L0,
          a: 0.45 * k,
          t: c,
          add: 1,
          d: 99.5 + toPxY(p.y),
        });
        gfx.glow(X, Y - 60, 96, '#ffcf5a', 0.35 * k);
        gfx.light(X, Y - 40, 200, '#ffd060', 1.5 * k);
      },
    });
    const palm = (X: number, Y: number, r: number, co: number, s: number, end?: number) => {
      addFx({
        l: 0.2,
        draw() {
          const k = 1 - (this.t / 0.2) ** 2;
          if (net.bat()) {
            net.tran(X, Y, r * (1.1 - k * 0.4), this.t / 0.2, { el, alpha: 0.8 });
            net.anh(OAnh.CHUONG_VANG, X, Y - k * 130 - 12, Math.max(24, r * 0.9), 0.3, {
              el,
              alpha: 0.95,
              nhuom: end ? 0.25 : 0.42,
            });
            net.tia(X, Y - k * 130 - 60, 74, r * 0.6, Math.PI / 2, 0.25, { el, alpha: 0.85 });
            return;
          }
          gfx.ell(0, '#140f1e', X, Y, r * (1 - k * 0.5), r * 0.7 * (1 - k * 0.5), 0.35);
          drawSprite('bu/' + el + '/1', X, Y - k * 130 - 10, {
            r: Math.PI / 2,
            s,
            d: DEPTH_TOP + 8,
          });
          gfx.glow(X, Y - k * 130 - 10, 26 * s, c, 0.6);
        },
        end() {
          const h = foesIn(X, Y, r);
          hitArea(X, Y, r, co * P, el, {
            sk: 1,
            stun: 0.35,
            knockback: end ? 200 : 30,
          });
          boomFx(X, Y, r, el);
          dustFx(X, Y, 8);
          shakeScreen(end ? 14 : 6);
          playSound('explosion', end ? 0.6 : rand(0.9, 1.1), end ? 0.8 : 0.4);
          if (end) {
            game.stop = 0.1;
            ringFx(X, Y, 100, c, 0.6, 0);
            if (net.bat()) {
              net.hat({ x: X, y: Y - 12, el, soLuong: 32, tocDo: 220, co: 5.2, doi: 0.68, bayLen: 110 });
              addFx({
                l: 0.85,
                draw() {
                  const u = this.t / 0.85;
                  net.toiNen(X, Y - 24, 112, u, 0.44);
                  net.anh(OAnh.CHUONG_VANG, X, Y - 44, 102, u, { el, alpha: 0.98, nhuom: 0.14, sang: 0.65 });
                  net.cot(X, Y + 4, 44, 145, u, { el, alpha: 0.62, manh: 0.9 });
                  net.song(X, Y, 112, u, { el, alpha: 0.78, manh: 1.0 });
                },
              });
            }
            rootsBurst(X, Y, 50, 'quyen', h);
          }
        },
      });
    };
    for (let i = 0; i < m; i++) {
      later(0.45 + i * 0.15, () => {
        const e = nearestFoe(
          {
            x: x + rand(-20, 20),
            y: y + rand(-14, 14),
          },
          120,
        ) || {
          x: x + rand(-24, 24),
          y: y + rand(-16, 16),
        };
        p.swing = {
          t: 0,
          d: 0.14,
          a: angleTo(p, e),
          fr: [i % 2 ? 7 : 8],
        };
        palm(e.x, e.y, 32, 0.82, 1.5);
      });
    }
    later(0.5 + m * 0.15, () => palm(x, y, 68, 3, 3.2, 1));
  },
};
