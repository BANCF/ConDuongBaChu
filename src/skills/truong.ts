// Chiêu của Trượng. Khí ấn: trận nhãn.
import type { SkillCast } from '../types';
import { elementVerb, pullTo } from '../combat/element-verbs';
import { burstFx, ringFx } from '../combat/fx';
import { SEAL_LIFE, addSeal, ensureSeals, sealsOf, spendSeals } from '../combat/seals';
import { playSound } from '../core/audio';
import { addShield, healHero, hitArea, hitFoe } from '../core/damage';
import { addFx, addShot, later, shakeScreen } from '../core/effects';
import { nearestFoe } from '../core/foes';
import { TAU, angleTo, clamp, rand } from '../core/math';
import { game } from '../core/state';
import { DEPTH_TOP, HU_ANH_CUA_HE, OAnh, drawSprite, gfx, net } from '../render/view';
import { bindFoe, foesIn, meteorFx, purePathBonus, rootsBurst } from './shared';

export const TRUONG_SKILLS: Record<string, SkillCast> = {
  // ===== TRƯỢNG =====
  truong_k(el, c, a, T) {
    const x = T.x;
    const y = T.y;
    game.p.swing = {
      t: 0,
      d: 0.5,
      a,
      fr: [6, 6, 8, 8],
    };
    playSound('portal', 1.2, 0.45);
    for (let i = 0; i < 3; i++) {
      later(0.08 + i * 0.1, () => {
        const z = a + (i * TAU) / 3 + 0.5;
        const X = x + Math.cos(z) * 42;
        const Y = y + Math.sin(z) * 29;
        addSeal('truong', X, Y);
        hitArea(X, Y, 30, 0.8, el, {
          sk: 1,
          stun: 0.2,
        });
        ringFx(X, Y, 26, c, 0.35, 0);
        burstFx(X, Y - 6, 18, el);
        playSound('magic_hit', 1 + i * 0.15, 0.35);
      });
    }
  },
  truong_linh(el, c, a, T) {
    ensureSeals('truong', 2, T);
    const l = sealsOf('truong');
    playSound('magic_cast', 0.7, 0.5);
    l.forEach((o, i) =>
      later(0.08 + i * 0.07, () => {
        ringFx(o.x, o.y, 34, c, 0.4, 0);
        burstFx(o.x, o.y - 8, 24, el);
        hitArea(o.x, o.y, 34, 0.62, el, {
          sk: 1,
          knockback: 50,
        });
        for (const s of [0, 1]) {
          addShot({
            x: o.x,
            y: o.y - 14,
            a: (i * TAU) / l.length + s * Math.PI,
            v: 185,
            l: 1.5,
            co: 0.5,
            el,
            sk: 1,
            k: 'orb',
            home: 6,
            hd: 0.12,
            boom: 18,
            c,
            r: 8,
          });
        }
        shakeScreen(3);
        playSound('fireball', 1.2, 0.3);
      }),
    );
    later(0.4, () => {
      const o = l[0];
      elementVerb(
        el,
        {
          t: 'ring',
          x: o.x,
          y: o.y,
          a,
          r: 30,
          w: 'truong',
          sm: 1,
        },
        foesIn(o.x, o.y, 34),
      );
    });
  },
  truong_the(el, c, a) {
    const p = game.p;
    ensureSeals('truong', 3, p);
    const l = sealsOf('truong');
    const n = l.length;
    addShield(p.max * (0.12 + 0.035 * n), 5);
    const x = p.x;
    const y = p.y;
    const fr = l.map((o) => [o.x, o.y]);
    l.forEach((o) => (o.t = SEAL_LIFE));
    playSound('parry', 0.8, 0.5);
    playSound('portal', 1.1, 0.4);
    let m = 0;
    addFx({
      l: 4,
      lay: 0,
      up() {
        const k = Math.min(1, this.t * 5);
        l.forEach((o, i) => {
          const z = this.t * 1.1 + (i * TAU) / n;
          o.x = fr[i][0] + (p.x + Math.cos(z) * 42 - fr[i][0]) * k;
          o.y = fr[i][1] + (p.y + Math.sin(z) * 29 - fr[i][1]) * k;
        });
        if (this.t > 0.25 + m * 0.45) {
          m++;
          for (const e of foesIn(p.x, p.y, 46)) {
            hitFoe(e, 0.32 + 0.03 * n, el, {
              sk: 1,
              a: angleTo(p, e),
              knockback: 130,
            });
          }
          healHero(p.max * 0.008);
          if (m % 2) {
            ringFx(p.x, p.y, 48, c, 0.35, 0);
          }
        }
      },
      draw() {
        const k = Math.min(1, this.t * 4) * clamp((4 - this.t) * 3, 0, 1);
        if (net.bat()) {
          net.tran(p.x, p.y, 50, (this.t * 0.4) % 1, { el, alpha: 0.88 * k });
          net.anh(OAnh.BAT_QUAI, p.x, p.y, 52, 0.35, { el, det: 0.7, alpha: 0.42 * k, nhuom: 0.45 });
          gfx.light(p.x, p.y, 100, c, 0.8 * k);
          return;
        }
        drawSprite('ci/2', p.x, p.y, {
          s: 1.55,
          a: 0.55 * k,
          d: 13,
        });
        gfx.ring(0, c, p.x, p.y, 46, 32, 2, 0.8 * k);
        gfx.light(p.x, p.y, 100, c, 0.8 * k);
      },
    });
    later(0.3, () =>
      elementVerb(
        el,
        {
          t: 'ring',
          x: p.x,
          y: p.y,
          a,
          r: 40,
          w: 'truong',
          sm: 1,
        },
        foesIn(p.x, p.y, 46),
      ),
    );
  },
  truong_hon(el, c, a, T) {
    ensureSeals('truong', 2, T);
    const l = sealsOf('truong');
    const n = l.length;
    const p = game.p;
    let x = 0;
    let y = 0;
    for (const o of l) {
      x += o.x / n;
      y += o.y / n;
    }
    if (Math.hypot(x - T.x, y - T.y) > 90) {
      x = T.x;
      y = T.y;
    }
    playSound('portal', 0.6, 0.55);
    for (const e of foesIn(x, y, 112)) {
      bindFoe(x, y, e, c, 1.1 + 0.08 * n, el, {
        stun: 1.3,
        z: 20,
      });
    }
    addFx({
      l: 1.7,
      lay: 0,
      up() {
        pullTo(x, y, 120, 14);
      },
      draw() {
        const t = this.t;
        const k = Math.min(1, t * 5) * clamp((1.7 - t) * 3, 0, 1);
        if (net.bat()) {
          net.toiNen(x, y, 74 * k, 0.3, 0.42 * k);
          net.tran(x, y, 64 * k, t / 1.7, { el, alpha: 0.95 * k });
          for (let i = 0; i < 3; i++) {
            const u = 1 - ((t * 1.1 + i / 3) % 1);
            net.song(x, y, 92 * u, 1 - u, { el, alpha: 0.65 * k });
          }
          for (const o of l) {
            net.doanTia(o.x, o.y - 12, x, y - 12, 4, { el, alpha: 0.72 * k });
          }
          gfx.light(x, y, 130, c, 1.1 * k);
          return;
        }
        gfx.ell(0, '#140f1e', x, y, 52 * k, 36 * k, 0.65);
        drawSprite('ci/1', x, y, {
          s: 1.8 * k,
          a: 0.9 * k,
          t: c,
          d: 14,
        });
        for (let i = 0; i < 4; i++) {
          const u = 1 - ((t * 1.2 + i / 4) % 1);
          gfx.ring(0, i % 2 ? '#ffffff' : c, x, y, 96 * u, 67 * u, 1.5, 0.6 * k * (1 - u));
        }
        for (const o of l) {
          for (let j = 0; j < 5; j++) {
            const u = (t * 1.6 + j / 5) % 1;
            drawSprite('px', o.x + (x - o.x) * u, o.y - 12 + (y - o.y) * u - Math.sin(u * Math.PI) * 14, {
              s: 1.2 * (1 - u * 0.5),
              t: c,
              a: k,
              add: 1,
              d: DEPTH_TOP + 9,
            });
          }
        }
        gfx.light(x, y, 130, c, 1.1 * k);
      },
    });
    for (let i = 0; i < n + 3; i++) {
      later(0.3 + i * 0.1, () => {
        const q = rand(TAU);
        addShot({
          x: x + Math.cos(q) * 16,
          y: y - 14 + Math.sin(q) * 12,
          a: q,
          v: 140,
          l: 2.6,
          co: 0.36,
          el,
          sk: 1,
          lifesteal: 0.12,
          k: 'soul',
          home: 6,
          c,
          r: 8,
        });
        if (i % 2 == 0) {
          playSound('magic_cast', 1.5, 0.2);
        }
      });
    }
    later(0.5, () =>
      elementVerb(
        el,
        {
          t: 'ring',
          x,
          y,
          a,
          r: 30,
          w: 'truong',
          sm: 1,
        },
        foesIn(x, y, 40),
      ),
    );
  },
  truong_h(el, c, a, T) {
    const l = spendSeals('truong');
    const n = l.length;
    const P = purePathBonus();
    const x = T.x;
    const y = T.y;
    game.p.swing = {
      t: 0,
      d: 0.7,
      a,
      fr: [6],
    };
    playSound('portal', 0.5, 0.6);
    addFx({
      lay: 0,
      l: 1.4 + n * 0.2,
      draw() {
        const L = 1.4 + n * 0.2;
        const t = this.t;
        const k = Math.min(1, t * 3) * clamp((L - t) * 3, 0, 1);
        if (net.bat()) {
          net.toiNen(x, y, 112, t / L, 0.36 * k);
          net.tran(x, y, 92 * (0.7 + 0.3 * k), t / L, { el, alpha: 0.95 * k });
          net.anh(OAnh.BAT_QUAI, x, y, 96 * k, t / L, { el, det: 0.7, alpha: 0.78 * k, nhuom: 0.42 });
          l.forEach((o) => {
            net.doanTia(o.x, o.y, x, y, 5, { el, alpha: 0.65 * k });
            net.cot(o.x, o.y, 18, 150, (t * 0.9) % 1, { el, alpha: 0.68 * k });
          });
          gfx.light(x, y, 170, c, 1.2 * k);
          return;
        }
        drawSprite('ciB', x, y, {
          s: 1.5 * (0.8 + 0.2 * k),
          a: 0.7 * k,
          d: 12,
        });
        gfx.ring(0, c, x, y, 88 * k, 62 * k, 2.5, 0.9 * k);
        l.forEach((o, i) => {
          gfx.line(0, c, o.x, o.y, x, y, 3, 0.5 * k);
          drawSprite('ci/1', o.x, o.y, {
            s: 0.7,
            a: k,
            d: 13,
          });
          gfx.line(1, c, o.x, o.y, o.x, o.y - 150, 5, 0.25 * k);
          gfx.line(1, '#ffffff', o.x, o.y, o.x, o.y - 150, 1.4, 0.5 * k);
        });
        gfx.light(x, y, 170, c, 1.2 * k);
      },
    });
    let i = 0;
    for (const o of l) {
      for (const s of [0, 1]) {
        const j = i++;
        later(0.25 + j * 0.11, () => {
          const e = s ? nearestFoe(o, 150) || o : o;
          meteorFx(e.x + rand(-10, 10), e.y + rand(-8, 8), el, 0.85 * P);
        });
      }
    }
    later(0.35 + i * 0.11, () => {
      for (const q of [
        [0, 0],
        [22, -12],
        [-22, -10],
        [0, 18],
      ]) {
        meteorFx(x + q[0], y + q[1], el, 0.85 * P);
      }
      later(0.45, () => {
        game.stop = 0.09;
        shakeScreen(13);
        ringFx(x, y, 108, c, 0.6, 0);
        if (net.bat()) {
          net.hat({ x, y: y - 16, el, soLuong: 32, tocDo: 220, co: 5.2, doi: 0.7, bayLen: 120 });
          addFx({
            l: 0.85,
            draw() {
              const u = this.t / 0.85;
              net.toiNen(x, y - 24, 112, u, 0.42);
              net.cot(x, y + 4, 44, 165, u, { el, alpha: 0.7, manh: 0.95 });
              net.anh(HU_ANH_CUA_HE[el], x, y - 52, 98, u, { el, alpha: 0.98, nhuom: 0.14, sang: 0.65 });
              net.song(x, y, 118, u, { el, alpha: 0.78, manh: 1.0 });
            },
          });
        }
        rootsBurst(x, y, 54, 'truong', foesIn(x, y, 60));
      });
    });
  },
};
