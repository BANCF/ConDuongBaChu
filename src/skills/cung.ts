// Chiêu của Cung. Khí ấn: tinh ấn trên người quái.
import type { Foe, SkillCast } from '../types';
import { looseArrow } from '../combat/combos';
import { elementVerb } from '../combat/element-verbs';
import { boomFx, burstFx, dustFx, ringFx } from '../combat/fx';
import { lunge } from '../combat/hits';
import { ensureSeals, sealCount, sealsOf, spendSeals } from '../combat/seals';
import { playSound } from '../core/audio';
import { BODY_Y } from '../core/constants';
import { addShield, hitArea, hitFoe } from '../core/damage';
import { addFx, later, shakeScreen } from '../core/effects';
import { headHeight, nearestFoe } from '../core/foes';
import { TAU, angleTo, clamp, dist, rand } from '../core/math';
import { game } from '../core/state';
import { DEPTH_TOP, HU_ANH_CUA_HE, UNIT, drawSprite, gfx, net, veBinh } from '../render/view';
import { AS_SKILL, foesIn, purePathBonus, rootsBurst } from './shared';

export const CUNG_SKILLS: Record<string, SkillCast> = {
  // ===== CUNG =====
  cung_k(el, c, a) {
    for (let i = 0; i < 5; i++) {
      later(i * 0.05, () =>
        looseArrow(a + (i - 2) * 0.36, el, 0.5, {
          home: 9,
          hd: 0.12,
          l: 1.2,
          v: 300,
          mark: 1,
          sk: 1,
          sweet: 0,
        }),
      );
    }
    lunge(a + Math.PI, 60);
    game.p.swing = {
      t: 0,
      d: 0.4,
      a,
      fr: [7],
    };
  },
  cung_linh(el, c, a, T) {
    const x = T.x;
    const y = T.y;
    const mk = sealsOf('cung').map((o) => o.e);
    const drop = (X, Y, co) => {
      const e0 = X;
      addFx({
        l: 0.15,
        draw() {
          const k = 1 - this.t / 0.15;
          if (net.bat()) {
            net.tia(X + k * 30 + 18, Y - k * 130 - 72, 62, 10, 1.8, 0.25, { el, alpha: 0.92 });
            return;
          }
          drawSprite('ar/' + el, X + k * 30, Y - k * 130, {
            r: 1.8,
            d: DEPTH_TOP + 7,
          });
          drawSprite('th/' + el, X + k * 30 + 14, Y - k * 130 - 56, {
            r: 1.8,
            sx: 0.6,
            sy: 0.35,
            a: 0.6,
            d: DEPTH_TOP + 6,
          });
        },
        end() {
          hitArea(X, Y, 17, co, el, AS_SKILL);
          burstFx(X, Y, 9, el, 0.8);
          ringFx(X, Y, 13, c, 0.22, 0);
          if (rand() < 0.5) {
            playSound('arrow_hit', 1.1, 0.25);
          }
          addFx({
            lay: 0,
            l: 0.7,
            draw() {
              drawSprite('ar/' + el, X, Y, {
                r: 1.75,
                a: clamp((0.7 - this.t) * 4, 0, 1),
              });
            },
          });
        },
      });
    };
    addFx({
      lay: 0,
      l: 1.4,
      draw() {
        const k = Math.min(1, this.t * 4) * clamp((1.4 - this.t) * 4, 0, 1);
        if (net.bat()) {
          net.tran(x, y, 52 * (0.65 + 0.35 * k), this.t / 1.4, { el, alpha: 0.85 * k });
          gfx.light(x, y, 80, c, 0.7 * k);
          return;
        }
        gfx.ell(0, c, x, y, 48 * k, 35 * k, 0.14);
        gfx.ring(0, c, x, y, 48 * k, 35 * k, 2, 0.8 * k);
        drawSprite('ci/1', x, y, {
          s: 1.4 * k,
          a: 0.5 * k,
          t: c,
          d: 13,
        });
        gfx.light(x, y, 80, c, 0.7 * k);
      },
    });
    for (let i = 0; i < 18; i++) {
      later(0.12 + i * 0.055, () => {
        const q = rand(TAU);
        const r = Math.sqrt(rand()) * 42;
        drop(x + Math.cos(q) * r, y + Math.sin(q) * r * 0.75, 0.33);
      });
    }
    mk.forEach((e, i) => {
      for (let j = 0; j < 3; j++) {
        later(0.2 + i * 0.09 + j * 0.22, () => {
          if (!e.dead) {
            drop(e.x + rand(-4, 4), e.y + rand(-3, 3), 0.24);
          }
        });
      }
    });
    later(0.7, () =>
      elementVerb(
        el,
        {
          t: 'ring',
          x,
          y,
          a,
          r: 32,
          w: 'cung',
          sm: 1,
        },
        foesIn(x, y, 42),
      ),
    );
  },
  cung_the(el, c, a) {
    const p = game.p;
    addShield(p.max * 0.17, 5);
    p.invulnT = 0.45;
    const go = (z, n) => {
      p.dash = {
        t: 0.17,
        a: z,
        v: 330,
      };
      dustFx(p.x, p.y, 6);
      p.swing = {
        t: 0,
        d: 0.3,
        a: p.aim,
        fr: [7],
      };
      const l = sealsOf('cung')
        .map((o) => o.e)
        .filter((e) => !e.dead);
      const A = p.aim;
      for (let i = 0; i < 4; i++) {
        later(0.05 + i * 0.03, () => {
          const e = l.length ? l[(i + n) % l.length] : null;
          const b = e ? angleTo(p, e) : A + (i - 1.5) * 0.16;
          looseArrow(b, el, 0.46, {
            home: e ? 8 : 3,
            l: 1,
            sk: 1,
            mark: i == 0,
          });
        });
      }
      ringFx(p.x, p.y, 24, c, 0.3, 0);
      playSound('swing', 1.2, 0.4);
    };
    const b = a + Math.PI;
    go(b - 0.6, 0);
    later(0.3, () => go(b + 0.7, 2));
    later(0.55, () => {
      const e = nearestFoe(p, 220);
      if (e) {
        elementVerb(
          el,
          {
            t: 'pt',
            x: e.x,
            y: e.y,
            a,
            w: 'cung',
            sm: 1,
          },
          [e],
        );
      }
    });
  },
  cung_hon(el, c, a, T) {
    ensureSeals('cung', Math.min(3, Math.max(1, game.foes.length)), T);
    const es = [...new Set(sealsOf('cung').map((o) => o.e))];
    const n = sealCount('cung');
    playSound('portal', 1.3, 0.45);
    playSound('magic_hit', 0.7, 0.4);
    for (const e of es) {
      hitFoe(e, 1.15 + 0.1 * n, el, {
        sk: 1,
        stun: 1.5,
        lifesteal: 0.08,
      });
    }
    const mx = es.reduce((s, e) => s + e.x, 0) / es.length;
    const my = es.reduce((s, e) => s + e.y, 0) / es.length;
    if (es.length > 1) {
      for (const e of es) {
        if (e.k != 'boss' && e.k != 'coc') {
          e.pull = {
            x: e.x + (mx - e.x) * 0.5,
            y: e.y + (my - e.y) * 0.5,
            t: 0.35,
          };
        }
      }
    }
    let m = 0;
    addFx({
      l: 2.6,
      up() {
        if (this.t > 0.4 + m * 0.45) {
          m++;
          for (const e of es) {
            if (!e.dead) {
              hitFoe(e, 0.2 + 0.05 * es.length, el, {
                sk: 1,
                lifesteal: 0.05,
              });
            }
          }
        }
      },
      draw() {
        const k = Math.min(1, this.t * 6) * clamp((2.6 - this.t) * 3, 0, 1);
        const A = es.filter((e) => !e.dead);
        A.forEach((e, i) => {
          const Y = e.y - headHeight(e) - 6 + Math.sin(this.t * 3 + i) * 2;
          for (let j = i + 1; j < A.length; j++) {
            const q = A[j];
            gfx.line(1, c, e.x, Y, q.x, q.y - headHeight(q) - 6, 2.6, 0.5 * k);
            gfx.line(1, '#ffffff', e.x, Y, q.x, q.y - headHeight(q) - 6, 1, 0.8 * k);
          }
          gfx.line(1, c, e.x, Y, e.x, e.y - 8, 1.4, 0.6 * k);
          gfx.glow(e.x, Y, 18, c, 0.7 * k);
          const s = 1.3 + 0.3 * Math.sin(this.t * 9 + i);
          drawSprite('px', e.x, Y, {
            sx: 5 * s,
            sy: 0.8,
            t: '#ffffff',
            a: k,
            d: DEPTH_TOP + 31,
          });
          drawSprite('px', e.x, Y, {
            sx: 0.8,
            sy: 5 * s,
            t: '#ffffff',
            a: k,
            d: DEPTH_TOP + 31,
          });
          drawSprite('px', e.x, Y, {
            s: 2.2,
            r: 0.785,
            t: c,
            a: k,
            d: DEPTH_TOP + 32,
          });
          gfx.ring(1, c, e.x, e.y - 7, e.r + 5, 5, 2, k);
          gfx.light(e.x, e.y, 50, c, 0.9 * k);
        });
      },
    });
    later(0.5, () => {
      const e = es.find((e) => !e.dead);
      if (e) {
        elementVerb(
          el,
          {
            t: 'pt',
            x: e.x,
            y: e.y,
            a,
            w: 'cung',
            sm: 1,
          },
          es.filter((e) => !e.dead).slice(0, 3),
        );
      }
    });
  },
  cung_h(el, c, a, T) {
    const p = game.p;
    const l = spendSeals('cung');
    const n = l.length;
    const P = purePathBonus();
    let pts = l.map((o) => o.e).filter((e) => !e.dead);
    if (!pts.length && T.hp) {
      pts = [T as Foe];
    }
    p.swing = {
      t: 0,
      d: 0.6,
      a,
      fr: [5, 5, 7, 7],
    };
    playSound('magic_cast', 0.5, 0.6);
    const giu = 0.75 + pts.length * 0.1;
    addFx({
      l: giu,
      draw() {
        const hien = clamp(this.t * 5, 0, 1) * clamp((giu - this.t) * 4, 0, 1);
        const no = 1 + 0.12 * Math.max(0, 1 - Math.abs(this.t - 0.54) * 9);
        veBinh('cung', p.x + Math.cos(a) * 14, p.y - BODY_Y + Math.sin(a) * 14, 118 * no, a, el, hien);
      },
    });
    addFx({
      l: 0.5,
      draw() {
        const k = this.t / 0.5;
        const X = p.x + Math.cos(a) * 18;
        const Y = p.y - BODY_Y + Math.sin(a) * 16;
        if (net.bat()) {
          // Lớp 1 tụ lực: thần cung hiện sau tay + trận pháp + mũi tên quang tụ sáng + vòng co vào tâm
          net.tran(p.x, p.y, 52 * (1.2 - 0.35 * k), k, { el, alpha: 0.88 });
          net.song(X, Y, 54 * (1 - k * 0.78), k, { el, det: 1, alpha: 0.85 });
          net.tia(X - Math.cos(a) * 18, Y - Math.sin(a) * 18, 42 + 28 * k, 14 + 10 * k, a, 0.25, { el, alpha: 0.95 });
          gfx.light(X, Y, 90, c, 1.4 * k);
          return;
        }
        gfx.glow(X, Y, 20 + 50 * k, c, 0.7 * k);
        drawSprite('ar/' + el, X, Y, {
          r: a,
          s: 1 + 1.8 * k,
          d: DEPTH_TOP + 8,
        });
        for (let i = 0; i < 6; i++) {
          const z = (i * TAU) / 6 + k * 5;
          const R = 60 * (1 - k);
          drawSprite('px', X + Math.cos(z) * R, Y + Math.sin(z) * R, {
            s: 1,
            t: c,
            a: k,
            add: 1,
            d: DEPTH_TOP + 9,
          });
        }
        gfx.light(X, Y, 90, c, 1.4 * k);
      },
    });
    later(0.5, () => {
      let cur = {
        x: p.x,
        y: p.y,
      };
      playSound('arrow_shoot', 0.6, 0.7);
      shakeScreen(6);
      lunge(a + Math.PI, 160);
      pts.forEach((e, i) =>
        later(i * 0.1, () => {
          const A = {
            ...cur,
          };
          const C = {
            x: e.x,
            y: e.y,
          };
          const z = angleTo(A, C);
          const d = Math.max(20, dist(A, C));
          cur = C;
          addFx({
            l: 0.4,
            draw() {
              const k = 1 - this.t / 0.4;
              const u = Math.min(1, this.t / 0.09);
              if (net.bat()) {
                net.tia(A.x, A.y - BODY_Y, d * u + 24, 24 * k + 6, z, 1 - k, { el, day: 1.25 });
                gfx.light(A.x + (C.x - A.x) * u, A.y + (C.y - A.y) * u, 90, c, 1.4 * k);
                return;
              }
              drawSprite('th/' + el, A.x, A.y - BODY_Y, {
                r: z,
                sx: ((d * u + 20) * UNIT) / 96,
                sy: 1.8 * k,
                a: k,
                d: DEPTH_TOP + 6,
              });
              if (this.t < 0.12) {
                drawSprite('ar/' + el, A.x + (C.x - A.x) * u, A.y - BODY_Y + (C.y - A.y) * u, {
                  r: z,
                  s: 2.8,
                  d: DEPTH_TOP + 8,
                });
              }
              gfx.light(A.x + (C.x - A.x) * u, A.y + (C.y - A.y) * u, 90, c, 1.4 * k);
            },
          });
          later(0.08, () => {
            if (!e.dead) {
              hitFoe(e, 1.35 * P, el, {
                sk: 1,
                stun: 0.3,
                a: z,
                knockback: 40,
              });
            }
            hitArea(C.x, C.y, 22, 0.3, el, AS_SKILL);
            burstFx(C.x, C.y - BODY_Y, 24, el);
            shakeScreen(4);
            playSound('arrow_hit', 0.8 + i * 0.08, 0.45);
          });
        }),
      );
      later(0.1 * pts.length + 0.12, () => {
        const q = cur.x == p.x && cur.y == p.y ? T : cur;
        const x = q.x;
        const y = q.y;
        const h = foesIn(x, y, 64);
        hitArea(x, y, 64, (2.6 + 0.2 * n) * P, el, {
          sk: 1,
          stun: 0.9,
          knockback: 190,
        });
        boomFx(x, y, 68, el);
        if (net.bat()) {
          net.hat({ x, y: y - 12, el, soLuong: 30, tocDo: 220, co: 5, doi: 0.65, bayLen: 100 });
          addFx({
            l: 0.85,
            draw() {
              const u = this.t / 0.85;
              net.toiNen(x, y - 22, 108, u, 0.42);
              net.anh(HU_ANH_CUA_HE[el], x, y - 48, 96, u, { el, alpha: 0.96, nhuom: 0.16, sang: 0.65 });
              net.song(x, y, 114, u, { el, alpha: 0.78, manh: 1.0 });
              for (let i = 0; i < 8; i++) {
                const z = (i * TAU) / 8;
                net.tia(x + Math.cos(z) * u * 36, y - 10 + Math.sin(z) * u * 26, 62, 13 * (1 - u * 0.5), z, u, {
                  el,
                  alpha: 0.78,
                });
              }
            },
          });
        } else {
          for (let i = 0; i < 8; i++) {
            const z = (i * TAU) / 8;
            addFx({
              l: 0.4,
              draw() {
                const k = this.t / 0.4;
                drawSprite('th/' + el, x + Math.cos(z) * k * 40, y - 10 + Math.sin(z) * k * 30, {
                  r: z,
                  sx: 0.7,
                  sy: 0.9 * (1 - k),
                  a: 1 - k,
                  d: DEPTH_TOP + 6,
                });
              },
            });
          }
        }
        shakeScreen(13);
        game.stop = 0.1;
        playSound('explosion', 0.6, 0.8);
        rootsBurst(x, y, 50, 'cung', h);
      });
    });
  },
};
