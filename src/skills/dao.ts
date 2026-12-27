// Chiêu của Đao. Khí ấn: vết nứt.
import type { SkillCast } from '../types';
import { elementVerb, pullTo } from '../combat/element-verbs';
import { boomFx, burstFx, dustFx, pillarFx, ringFx, slashFx, spikeFx, thrustFX } from '../combat/fx';
import { hitArc, hitLine } from '../combat/hits';
import { addSeal, ensureSeals, sealsOf, spendSeals } from '../combat/seals';
import { playSound } from '../core/audio';
import { BODY_Y } from '../core/constants';
import { addShield, hitArea, hitFoe } from '../core/damage';
import { addFx, addSparks, later, shakeScreen } from '../core/effects';
import { TAU, clamp, dist, rand } from '../core/math';
import { game } from '../core/state';
import { DEPTH_TOP, HU_ANH_CUA_HE, OAnh, drawSprite, gfx, net } from '../render/view';
import { bindFoe, foesIn, purePathBonus, rootsBurst } from './shared';

export const DAO_SKILLS: Record<string, SkillCast> = {
  // ===== ĐAO =====
  dao_k(el, c, a) {
    const p = game.p;
    const x0 = p.x;
    const y0 = p.y;
    const seen = new Set<any>();
    p.swing = {
      t: 0,
      d: 0.5,
      a,
      fr: [5, 6, 8, 8],
      jump: 0.6,
    };
    playSound('chop', 0.7, 0.5);
    later(0.18, () => {
      slashFx(a, 46, 1, el, 1.9);
      shakeScreen(8);
      playSound('explosion', 0.75, 0.5);
      let n = 0;
      addFx({
        l: 0.7,
        lay: 0,
        up() {
          const u = Math.min(1, this.t * 3) * 150;
          while (n * 15 + 16 < u) {
            n++;
            const q = n * 15 + 8;
            const w = (n % 2 ? 1 : -1) * 3;
            spikeFx(x0 + Math.cos(a) * q - Math.sin(a) * w, y0 + Math.sin(a) * q + Math.cos(a) * w + 4, el, 0.6 + n * 0.045, 0.2);
            dustFx(x0 + Math.cos(a) * q, y0 + Math.sin(a) * q, 3);
            shakeScreen(3);
            if (n % 3 == 0) {
              addSeal('dao', x0 + Math.cos(a) * q, y0 + Math.sin(a) * q, {
                a: a + rand(-0.35, 0.35),
              });
            }
          }
          for (const e of game.foes) {
            if (!e.dead && !seen.has(e)) {
              const X = e.x - x0;
              const Y = e.y - y0;
              const k = X * Math.cos(a) + Y * Math.sin(a);
              const v = Math.abs(-X * Math.sin(a) + Y * Math.cos(a));
              if (k > -6 && k < u + 10 && v < 16 + e.r) {
                seen.add(e);
                hitFoe(e, 2, el, {
                  sk: 1,
                  stun: 0.6,
                  a,
                  knockback: 50,
                });
              }
            }
          }
        },
      });
    });
  },
  dao_linh(el, c, a, T) {
    ensureSeals('dao', 2, T);
    const l = sealsOf('dao');
    playSound('portal', 0.8, 0.4);
    l.forEach((o, i) =>
      later(0.1 + i * 0.11, () => {
        const A = o.a || 0;
        for (const s of [-13, 0, 13]) {
          spikeFx(o.x + Math.cos(A) * s, o.y + Math.sin(A) * s * 0.8 + 3, el, s ? 0.85 : 1.35, 0.35);
        }
        pillarFx(o.x, o.y, el, 0.95);
        burstFx(o.x, o.y - 12, 26, el);
        hitArea(o.x, o.y, 32, 1.15, el, {
          sk: 1,
          stun: 0.35,
          knockback: 40,
        });
        ringFx(o.x, o.y, 38, c, 0.35, 0);
        addSparks(o.x, o.y, c, 8, 150, {
          up: 110,
          g: 280,
        });
        shakeScreen(6);
        playSound('explosion', rand(0.85, 1.1), 0.45);
        if (i == 0) {
          elementVerb(
            el,
            {
              t: 'pt',
              x: o.x,
              y: o.y,
              a: A,
              w: 'dao',
              sm: 1,
            },
            foesIn(o.x, o.y, 32),
          );
        }
      }),
    );
  },
  dao_the(el, c, a) {
    const p = game.p;
    const l = 1.9;
    addShield(p.max * 0.2, 4);
    game.whirl = game.t + l;
    p.attackT = l;
    p.swing = {
      t: 0,
      d: l,
      a,
      spin: 1,
      fr: [7],
    };
    let n = 0;
    const hitO = new Map<any, number>();
    addFx({
      l,
      up() {
        if (this.t > n * 0.17) {
          n++;
          hitArc(a, 48, 9, 0.4, el, {
            sk: 1,
            knockback: -55,
            stop: 0.012,
          });
          pullTo(p.x, p.y, 95, 28);
          shakeScreen(2);
          if (n % 2) {
            playSound('chop', 1.1, 0.3);
          }
        }
        for (const o of sealsOf('dao')) {
          if (dist(o, p) < 52 && (hitO.get(o) || 0) < this.t) {
            hitO.set(o, this.t + 0.7);
            spikeFx(o.x, o.y + 3, el, 1.1, 0.2);
            boomFx(o.x, o.y, 28, el);
            hitArea(o.x, o.y, 30, 0.7, el, {
              sk: 1,
              stun: 0.2,
            });
            playSound('explosion', 1.2, 0.35);
          }
        }
      },
      draw() {
        const q = this.t * 18;
        if (net.bat()) {
          net.chem(p.x, p.y - BODY_Y, 54, q, (this.t * 2.5) % 1, { el, cung: 4.9, day: 1.15 });
          net.song(p.x, p.y, 52, (this.t * 2.2) % 1, { el, alpha: 0.72 });
          drawSprite('daoh', p.x + Math.cos(q) * 27, p.y - BODY_Y + Math.sin(q) * 19, { r: q, s: 1.25, d: DEPTH_TOP + 7 });
          gfx.light(p.x, p.y, 110, c, 1);
          return;
        }
        for (let i = 0; i < 4; i++) {
          const z = q - i * 0.5;
          drawSprite('sl/' + el + '/2', p.x + Math.cos(z) * 25, p.y - BODY_Y + Math.sin(z) * 18, {
            r: z + 0.9,
            s: 1.45 - i * 0.12,
            a: 0.95 - i * 0.24,
            d: DEPTH_TOP + 6 - i,
          });
        }
        drawSprite('daoh', p.x + Math.cos(q) * 27, p.y - BODY_Y + Math.sin(q) * 19, {
          r: q,
          s: 1.25,
          d: DEPTH_TOP + 7,
        });
        gfx.ring(0, c, p.x, p.y, 48, 34, 2, 0.6);
        for (let i = 0; i < 6; i++) {
          const z = q * 0.4 + (i * TAU) / 6;
          gfx.line(
            0,
            '#ffffff',
            p.x + Math.cos(z) * 70,
            p.y + Math.sin(z) * 48,
            p.x + Math.cos(z + 0.35) * 50,
            p.y + Math.sin(z + 0.35) * 34,
            1.5,
            0.45,
          );
        }
        gfx.light(p.x, p.y, 110, c, 1);
      },
    });
    later(l, () =>
      elementVerb(
        el,
        {
          t: 'arc',
          x: p.x,
          y: p.y,
          a,
          r: 46,
          arc: 6.2,
          w: 'dao',
          sm: 1,
        },
        foesIn(p.x, p.y, 54),
      ),
    );
  },
  dao_hon(el, c, a, T) {
    ensureSeals('dao', 1, T);
    const l = sealsOf('dao');
    const used = new Set<any>();
    playSound('portal', 0.7, 0.5);
    playSound('boss_roar', 1.7, 0.2);
    for (const e of game.foes) {
      if (e.dead || e.born > 0) {
        continue;
      }
      let o = null;
      let d = 125;
      for (const q of l) {
        const k = dist(q, e);
        if (k < d) {
          d = k;
          o = q;
        }
      }
      if (!o) {
        continue;
      }
      used.add(o);
      bindFoe(o.x, o.y, e, c, 1.35 + 0.08 * l.length, el, {
        z: 2,
      });
    }
    for (const o of l) {
      addFx({
        l: 1.5,
        lay: 0,
        draw() {
          const k = Math.min(1, this.t * 7) * clamp((1.5 - this.t) * 3, 0, 1);
          if (net.bat()) {
            // miệng hồn: khí tối cuộn trên trận, hồn đao vọt lên theo màu linh căn
            const u = this.t / 1.5;
            net.toiNen(o.x, o.y, 34, u, 0.42 * k);
            net.tran(o.x, o.y, 27 * k, u, { el, alpha: 0.85 * k });
            net.chung('toi', o.x, o.y - 8, 26, (this.t * 1.4) % 1, { el, alpha: 0.75 * k });
            net.chung('hao', o.x, o.y - 14, 30, (this.t * 1.1 + 0.3) % 1, { el, alpha: 0.9 * k });
            gfx.light(o.x, o.y, 60, c, k);
            return;
          }
          gfx.ell(0, c, o.x, o.y, 24 * k, 14 * k, 0.22);
          gfx.ring(0, c, o.x, o.y, 24 * k, 14 * k, 2, 0.9);
          gfx.glow(o.x, o.y - 6, 26 * k, c, 0.35);
          for (let i = 0; i < 5; i++) {
            const z = (i * TAU) / 5 + this.t * 0.7;
            const X = o.x + Math.cos(z) * 13;
            const Y = o.y + Math.sin(z) * 7;
            const h = (13 + 4 * Math.sin(this.t * 7 + i)) * k;
            const b = Math.sin(this.t * 5 + i) * 4;
            gfx.line(1, c, X, Y, X + b, Y - h, 2.4, 0.9);
            for (const f of [-3, 0, 3]) {
              gfx.line(1, c, X + b, Y - h, X + b + f, Y - h - 5, 1.6, 0.9);
            }
          }
          gfx.light(o.x, o.y, 60, c, k);
        },
      });
    }
    later(0.4, () => {
      const o = [...used][0] || l[0];
      if (o) {
        elementVerb(
          el,
          {
            t: 'pt',
            x: o.x,
            y: o.y,
            a,
            w: 'dao',
            sm: 1,
          },
          foesIn(o.x, o.y, 40),
        );
      }
    });
  },
  dao_h(el, c, a) {
    const p = game.p;
    const l = spendSeals('dao');
    const n = l.length;
    const x0 = p.x;
    const y0 = p.y;
    const P = purePathBonus();
    const L = 200;
    p.swing = {
      t: 0,
      d: 1,
      a,
      fr: [6, 6, 6, 6, 8, 8],
    };
    p.invulnT = Math.max(p.invulnT, 0.9);
    playSound('portal', 0.6, 0.5);
    const s = Math.cos(a) < 0 ? -1 : 1;
    addFx({
      l: 1.15,
      draw() {
        const t = this.t;
        const k = t < 0.55 ? 0 : Math.min(1, (t - 0.55) / 0.13);
        const z0 = a - s * 2.1;
        const z = z0 + (a - z0) * k * k;
        const f = Math.min(1, t * 4) * clamp((1.15 - t) * 4, 0, 1);
        const X = x0 + Math.cos(z) * 70;
        const Y = y0 - BODY_Y + Math.sin(z) * 70;
        if (net.bat()) {
          // Tụ lực (0..0.55s): vòng khí co gom lực quanh cự đao + tia sét/khí cuộn dọc thân đao
          if (t < 0.55) {
            const u = t / 0.55;
            net.toiNen(x0, y0, 88, u, 0.28 * u);
            net.song(x0, y0, 68 * (1 - u * 0.65), u, { el, alpha: 0.65 });
            net.set(x0, y0 - BODY_Y, X, Y, u, { el, alpha: 0.85, day: 0.85 });
          } else {
            // Bổ chém cự đao trăng khuyết sắc nét
            const ku = clamp((t - 0.55) / 0.48, 0, 1);
            net.chem(x0, y0 - BODY_Y, 124, a, ku, { el, cung: 2.8, lat: s, day: 1.2 });
            net.anh(OAnh.CHEM_VANG, x0 + Math.cos(a) * 44, y0 - BODY_Y + Math.sin(a) * 44, 92, ku, {
              el,
              rot: a,
              alpha: 0.85,
              nhuom: 0.32,
              sang: 0.5,
            });
          }
          drawSprite('daohB', X, Y, { r: z, s: 1.12, fy: s < 0, a: 0.95 * f, d: DEPTH_TOP + 8 });
          gfx.light(X, Y, 160, c, 1.3 * f);
          return;
        }
        for (let j = k > 0 && k < 1 ? 4 : 0; j >= 0; j--) {
          const w = z - s * j * 0.22;
          drawSprite('daohB', x0 + Math.cos(w) * 70, y0 - BODY_Y + Math.sin(w) * 70, {
            r: w,
            s: 1.1,
            fy: s < 0,
            a: f * (j ? 0.28 : 0.95),
            fill: j ? c : undefined,
            add: j > 0,
            d: DEPTH_TOP + 8 - j,
          });
        }
        drawSprite('daohB', X, Y, {
          r: z,
          s: 1.17,
          fy: s < 0,
          a: 0.4 * f,
          fill: c,
          add: 1,
          d: DEPTH_TOP + 7,
        });
        gfx.glow(X, Y, 80, c, 0.4 * f);
        gfx.light(X, Y, 160, c, 1.3 * f);
      },
    });
    later(0.68, () => {
      const h = hitLine(a, L, 30, (3 + 0.2 * n) * P, el, {
        sk: 1,
        knockback: 140,
        stun: 0.9,
        from: {
          x: x0,
          y: y0,
        },
      });
      shakeScreen(14);
      game.stop = 0.11;
      playSound('explosion', 0.55, 0.85);
      playSound('chop', 0.5, 0.6);
      thrustFX(a, L, el, {
        w: 2.6,
        l: 0.4,
      });
      if (net.bat()) {
        const mx = x0 + Math.cos(a) * L * 0.5;
        const my = y0 + Math.sin(a) * L * 0.5;
        net.hat({ x: mx, y: my, el, soLuong: 28, tocDo: 200, co: 5, doi: 0.65, bayLen: 100 });
        addFx({
          l: 0.75,
          draw() {
            const u = this.t / 0.75;
            net.toiNen(mx, my - 18, 108, u, 0.42);
            net.tia(x0, y0 - BODY_Y, L + 24, 34 * (1 - u * 0.45), a, u, { el, alpha: 0.8, day: 1.1 });
            net.anh(HU_ANH_CUA_HE[el], mx, my - 44, 94, u, { el, alpha: 0.96, nhuom: 0.16, sang: 0.65 });
          },
        });
      }
      for (let i = 1; i <= 9; i++) {
        later(i * 0.02, () => {
          const q = (i * L) / 9;
          for (const w of [-9, 9]) {
            spikeFx(x0 + Math.cos(a) * q - Math.sin(a) * w, y0 + Math.sin(a) * q + Math.cos(a) * w + 3, el, 0.9, 0.4);
          }
        });
      }
      l.forEach((o, i) =>
        later(0.12 + i * 0.07, () => {
          hitArea(o.x, o.y, 36, 0.95 * P, el, {
            sk: 1,
            stun: 0.3,
          });
          boomFx(o.x, o.y, 38, el);
          pillarFx(o.x, o.y, el, 1);
          addSparks(o.x, o.y, c, 10, 180, {
            up: 90,
            g: 300,
          });
          shakeScreen(7);
          playSound('explosion', rand(0.8, 1.1), 0.45);
        }),
      );
      rootsBurst(x0 + Math.cos(a) * L * 0.55, y0 + Math.sin(a) * L * 0.55, 50, 'dao', h);
    });
  },
};
