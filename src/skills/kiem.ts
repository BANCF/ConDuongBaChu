// Chiêu của Kiếm. Khí ấn: phi kiếm.
import type { Foe, SkillCast } from '../types';
import { elementVerb } from '../combat/element-verbs';
import { boomFx, burstFx, ringFx, spinFX } from '../combat/fx';
import { hitArc } from '../combat/hits';
import { addSeal, sealCount, spendSeals, swordAt } from '../combat/seals';
import { playSound } from '../core/audio';
import { BODY_Y } from '../core/constants';
import { addShield, hitArea, hitFoe } from '../core/damage';
import { addFx, addShot, later, shakeScreen } from '../core/effects';
import { TAU, angleTo, clamp, dist, rand } from '../core/math';
import { game } from '../core/state';
import { DEPTH_TOP, HU_ANH_CUA_HE, OAnh, UNIT, drawSprite, gfx, net, toPxY } from '../render/view';
import { AS_SKILL, fallFx, foesIn, purePathBonus, rootsBurst } from './shared';

/** Kiếm Liên nở thêm bấy nhiêu quanh người; T32 hạ từ 78 vì kiếm cày quái nhanh hơn hẳn vũ khí khác (docs/38) */
const LOTUS_R = 62;
/** Tầm nổ của cự kiếm trong Cửu Tiêu Kiếm Lạc */
const ULT_R = 64;

export const KIEM_SKILLS: Record<string, SkillCast> = {
  // ===== KIẾM =====
  kiem_k(el, c, a) {
    const p = game.p;
    p.swing = {
      t: 0,
      d: 0.34,
      a,
      spin: 1,
      fr: [7],
    };
    const h = hitArc(a, 46, 9, 1.1, el, {
      sk: 1,
      knockback: 90,
      stop: 0.06,
      quake: 4,
    });
    spinFX(48, el, 0.4, 1.2);
    playSound('slash', 0.8, 0.5);
    for (let i = 0; i < 3; i++) {
      later(0.08 + i * 0.09, () => {
        addSeal('kiem', p.x, p.y);
        const o = game.seals[game.seals.length - 1];
        const q = swordAt(o);
        burstFx(q.x, q.y, 10, el);
        playSound('unlock', 1.5 + i * 0.2, 0.3);
      });
    }
  },
  kiem_linh(el, c, a) {
    const p = game.p;
    const n = Math.max(3, sealCount('kiem') + 2);
    const x = p.x;
    const y = p.y;
    const L = 1.15;
    playSound('magic_cast', 0.8, 0.5);
    playSound('slash', 0.7, 0.4);
    let m = 0;
    addFx({
      l: L,
      up() {
        const q = Math.sin(Math.min(1, this.t / L) * Math.PI);
        const R = 18 + LOTUS_R * q;
        if (this.t > 0.12 + m * 0.17) {
          m++;
          for (const e of foesIn(p.x, p.y, R + 8)) {
            hitFoe(e, 0.29 + 0.045 * n, el, {
              sk: 1,
              a: angleTo(p, e),
              knockback: m < 3 ? 40 : -60,
            });
          }
          if (m % 2) {
            playSound('slash', 1.4, 0.25);
          }
        }
      },
      draw() {
        const u = this.t / L;
        const q = Math.sin(u * Math.PI);
        const R = 18 + LOTUS_R * q;
        if (net.bat()) {
          net.tran(p.x, p.y, R, u, { el, alpha: 0.8 * q });
          net.chem(p.x, p.y - 8, R * 0.96, u * 9, (u * 3) % 1, { el, cung: 4.8, day: 0.9, alpha: 0.88 * q });
          net.chem(p.x, p.y - 8, R * 0.72, -u * 6, (u * 3 + 0.5) % 1, { el, cung: 4.2, lat: -1, day: 0.75, alpha: 0.72 * q });
          for (let i = 0; i < n; i++) {
            const z = u * 9 + (i * TAU) / n;
            const fx = p.x + Math.cos(z) * R;
            const fy = p.y - 10 + Math.sin(z) * R * 0.7;
            drawSprite('fly', fx, fy, { r: z + 0.55, s: 1.35, d: DEPTH_TOP + 7 });
            net.tia(fx - Math.cos(z + 0.55) * 18, fy - Math.sin(z + 0.55) * 18, 24, 8, z + 0.55, 0.25, { el, alpha: 0.85 * q });
          }
          gfx.light(p.x, p.y, R * 1.8, c, 1.2 * q);
          return;
        }
        for (let i = 0; i < n; i++) {
          const z = u * 9 + (i * TAU) / n;
          for (let j = 2; j >= 0; j--) {
            const w = z - j * 0.13;
            drawSprite('fly', p.x + Math.cos(w) * R, p.y - 10 + Math.sin(w) * R * 0.7, {
              r: w + 0.55,
              s: 1.35,
              a: j ? 0.32 / j : 1,
              fill: j ? c : undefined,
              add: j > 0,
              d: DEPTH_TOP + 7 - j,
            });
          }
          gfx.glow(p.x + Math.cos(z) * R, p.y - 10 + Math.sin(z) * R * 0.7, 14, c, 0.5);
        }
        for (let i = 0; i < 8; i++) {
          const z = -u * 5 + (i * TAU) / 8;
          drawSprite('sl/' + el + '/' + (i % 2 ? 2 : 3), p.x + Math.cos(z) * R * 0.52, p.y - 6 + Math.sin(z) * R * 0.37, {
            r: z + 0.7,
            s: 0.45 + R / 130,
            a: 0.6 * q,
            d: DEPTH_TOP + 4,
            fy: i % 2,
          });
        }
        gfx.ring(0, c, p.x, p.y, R, R * 0.7, 2, 0.7 * q);
        gfx.light(p.x, p.y, R * 1.8, c, 1.2 * q);
      },
    });
    later(0.5, () =>
      elementVerb(
        el,
        {
          t: 'arc',
          x: p.x,
          y: p.y,
          a,
          r: 64,
          arc: 6.2,
          w: 'kiem',
          sm: 1,
        },
        foesIn(p.x, p.y, LOTUS_R + 16),
      ),
    );
  },
  kiem_the(el, c, a) {
    const p = game.p;
    const n = sealCount('kiem');
    const x0 = p.x;
    const y0 = p.y;
    const seen = new Set<Foe>();
    addShield(p.max * (0.1 + 0.03 * n), 5);
    p.dash = {
      t: 0.3,
      a,
      v: 560,
    };
    p.invulnT = 0.45;
    p.swing = {
      t: 0,
      d: 0.4,
      a,
      fr: [7],
    };
    playSound('swing', 0.7, 0.6);
    playSound('slash', 0.9, 0.5);
    addFx({
      l: 0.55,
      up() {
        if (this.t < 0.34) {
          this.x = p.x;
          this.y = p.y;
          for (const e of game.foes) {
            if (!e.dead && !seen.has(e) && dist(p, e) < 26 + e.r) {
              seen.add(e);
              hitFoe(e, 2.1, el, {
                sk: 1,
                a,
                knockback: 60,
                stun: 0.3,
              });
              game.stop = 0.05;
            }
          }
        }
      },
      draw() {
        const k = clamp(1 - this.t / 0.55, 0, 1);
        const X = this.x ?? x0;
        const Y = this.y ?? y0;
        const L = Math.hypot(X - x0, Y - y0);
        if (net.bat()) {
          net.tia(x0, y0 - BODY_Y, L + 54, 28 * k + 8, a, 1 - k, { el, day: 1.35 });
          net.chem(X, Y - BODY_Y, 44, a, clamp(this.t / 0.38, 0, 1), { el, cung: 2.2, alpha: k });
          if (this.t < 0.34) {
            drawSprite('flyB', X + Math.cos(a) * 16, Y - BODY_Y + Math.sin(a) * 16, { r: a, s: 0.8, a: 0.95, d: DEPTH_TOP + 8 });
            net.anh(OAnh.CHEM_VANG, X, Y - BODY_Y, 42, this.t / 0.34, { el, rot: a, alpha: 0.72, nhuom: 0.4 });
          }
          gfx.light(X, Y, 100, c, 1.5 * k);
          return;
        }
        drawSprite('th/' + el, x0, y0 - BODY_Y, {
          r: a,
          sx: ((L + 44) * UNIT) / 96,
          sy: 2.1 * k,
          a: k,
          d: DEPTH_TOP + 5,
        });
        if (this.t < 0.34) {
          drawSprite('flyB', X + Math.cos(a) * 16, Y - BODY_Y + Math.sin(a) * 16, {
            r: a,
            s: 0.8,
            a: 0.9,
            d: DEPTH_TOP + 8,
          });
          drawSprite('flyB', X + Math.cos(a) * 16, Y - BODY_Y + Math.sin(a) * 16, {
            r: a,
            s: 0.87,
            a: 0.45,
            fill: c,
            add: 1,
            d: DEPTH_TOP + 7,
          });
          gfx.glow(X, Y - BODY_Y, 44, c, 0.6);
        }
        gfx.light(X, Y, 100, c, 1.5 * k);
      },
    });
    for (let i = 0; i < Math.max(2, n); i++) {
      later(0.06 + i * 0.05, () => {
        const s = (i - (n - 1) / 2) * 11;
        addShot({
          x: x0 - Math.sin(a) * s,
          y: y0 - BODY_Y + Math.cos(a) * s,
          a,
          v: 520,
          l: 0.45,
          co: 0.34,
          el,
          sk: 1,
          k: 'blade',
          pierce: 9,
          c,
          r: 9,
        });
      });
    }
    later(0.34, () =>
      elementVerb(
        el,
        {
          t: 'line',
          x: x0,
          y: y0,
          a,
          r: Math.max(
            50,
            dist(p, {
              x: x0,
              y: y0,
            }),
          ),
          w: 'kiem',
          sm: 1,
        },
        [...seen],
      ),
    );
  },
  kiem_hon(el, c, a, T) {
    const n = Math.max(1, sealCount('kiem'));
    const es = game.foes.filter((e) => !e.dead && dist(e, T) < 130).sort((p, q) => dist(p, T) - dist(q, T));
    if (!es.length) {
      es.push(T as Foe);
    }
    playSound('portal', 1.3, 0.4);
    for (let i = 0; i < n; i++) {
      later(i * 0.07, () => {
        const e = es[i % es.length];
        const s = ((i / es.length) | 0) * 7 * (i % 2 ? 1 : -1);
        const X = e.x + s;
        const Y = e.y;
        fallFx(
          'fly',
          X,
          Y + 2,
          0.24,
          1.7,
          c,
          () => {
            const x = e.x + s;
            const y = e.y;
            if (e.hp) {
              hitFoe(e, i < es.length ? 1.25 : 0.5, el, {
                sk: 1,
                stun: 1.4,
                lifesteal: 0.1,
              });
            }
            ringFx(x, y, 18, c, 0.3, 0);
            burstFx(x, y - 6, 12, el);
            playSound('arrow_hit', 0.8, 0.35);
            addFx({
              l: 1.3,
              draw() {
                const k = clamp((1.3 - this.t) * 4, 0, 1);
                drawSprite('fly', e.x + s, e.y + 2, {
                  r: Math.PI / 2,
                  s: 1.7,
                  z: 20,
                  a: k,
                  d: 101 + toPxY(e.y),
                });
                gfx.glow(e.x + s, e.y - 14, 14, c, 0.45 * k);
                if (i < es.length) {
                  gfx.ring(1, c, e.x, e.y - 6, (e.r || 9) + 6, 6, 2, k);
                  gfx.ring(1, '#ffffff', e.x, e.y - 14, (e.r || 9) + 4, 5, 1, k * 0.8);
                }
              },
            });
          },
          {
            h: 120,
            el,
          },
        );
      });
    }
    later(0.45, () =>
      elementVerb(
        el,
        {
          t: 'pt',
          x: es[0].x,
          y: es[0].y,
          a,
          w: 'kiem',
          sm: 1,
        },
        es.filter((e) => e.hp && !e.dead).slice(0, 3),
      ),
    );
  },
  kiem_h(el, c, a, T) {
    const p = game.p;
    const l = spendSeals('kiem');
    const n = l.length;
    const x = T.x;
    const y = T.y;
    const P = purePathBonus();
    playSound('portal', 0.6, 0.5);
    for (let i = 0; i < n; i++) {
      addFx({
        l: 0.5,
        draw() {
          const k = this.t / 0.5;
          const z = (i * TAU) / n + k * 5;
          const R = 26 * (1 - k);
          drawSprite('fly', p.x + Math.cos(z) * R + (x - p.x) * k, p.y - 20 - k * 110 + Math.sin(z) * R * 0.5 + (y - p.y) * k, {
            r: -Math.PI / 2,
            s: 1 + k,
            d: DEPTH_TOP + 8,
          });
          gfx.glow(p.x + (x - p.x) * k, p.y - 20 - k * 110 + (y - p.y) * k, 18, c, 0.4);
        },
      });
    }
    addFx({
      lay: 0,
      l: 1.05,
      draw() {
        const k = Math.min(1, this.t / 0.9);
        if (net.bat()) {
          // Lớp 1 tụ lực: trận pháp bát quái SDF mở dần + tối nhẹ nền quanh điểm rơi cự kiếm
          net.toiNen(x, y, 92, this.t / 1.05, 0.32 * k);
          net.tran(x, y, 78 * (0.45 + 0.55 * k), this.t / 1.05, { el, alpha: 0.95 });
          net.anh(OAnh.BAT_QUAI, x, y, 82 * k, this.t / 1.05, { el, det: 0.7, alpha: 0.68, nhuom: 0.45 });
          if (this.t < 0.55) {
            net.song(x, y, 82 * (1 - this.t / 0.55), this.t / 0.55, { el, alpha: 0.7 });
          }
          return;
        }
        gfx.ell(0, '#140f1e', x, y, 64 * k, 44 * k, 0.35 * k);
        drawSprite('ciB', x, y, {
          s: 1.05 * k,
          a: 0.75 * k,
          d: 13,
        });
        gfx.ring(0, c, x, y, 74 * k, 52 * k, 2.5, 0.9);
      },
    });
    for (let i = 0; i < n + 2; i++) {
      later(0.35 + i * 0.06, () => {
        const q = rand(TAU);
        const r = rand(20, 58);
        const X = x + Math.cos(q) * r;
        const Y = y + Math.sin(q) * r * 0.7;
        fallFx(
          'fly',
          X,
          Y,
          0.18,
          1.4,
          c,
          () => {
            hitArea(X, Y, 16, 0.32, el, AS_SKILL);
            burstFx(X, Y - 4, 9, el);
          },
          {
            h: 130,
            el,
          },
        );
      });
    }
    later(0.55, () =>
      fallFx(
        'flyB',
        x,
        y,
        0.38,
        1.3,
        c,
        () => {
          const h = foesIn(x, y, ULT_R);
          hitArea(x, y, ULT_R, (2.5 + 0.42 * n) * P, el, {
            sk: 1,
            stun: 1.2,
            knockback: 200,
          });
          boomFx(x, y, 76, el);
          ringFx(x, y, 112, c, 0.6, 0);
          shakeScreen(14);
          game.stop = 0.1;
          playSound('explosion', 0.6, 0.8);
          playSound('slash', 0.5, 0.6);
          if (net.bat()) {
            net.hat({ x, y: y - 16, el, soLuong: 32, tocDo: 210, co: 5.2, doi: 0.68, bayLen: 120 });
          }
          addFx({
            l: 0.95,
            draw() {
              const u = this.t / 0.95;
              const k = clamp((0.95 - this.t) * 3, 0, 1);
              drawSprite('flyB', x, y, {
                r: Math.PI / 2,
                s: 1.3,
                z: 78,
                a: k,
                d: 102 + toPxY(y),
              });
              if (net.bat()) {
                // Lớp 2 bùng nổ + Lớp 3 dư âm 0,5+ giây: nền tối tôn hư ảnh, cột kiếm quang gọn, hư ảnh lớn bay trên tâm nổ
                net.toiNen(x, y - 24, 108, u, 0.42);
                net.cot(x, y + 4, 42, 165, u, { el, alpha: 0.72, manh: 0.95 });
                net.anh(HU_ANH_CUA_HE[el], x, y - 54, 96, u, { el, alpha: 0.98, nhuom: 0.14, sang: 0.65 });
                if (u < 0.65) {
                  net.song(x, y, 118, u / 0.65, { el, alpha: 0.78, manh: 1.0 });
                }
                net.tran(x, y, 82, u, { el, alpha: 0.48 * k });
                return;
              }
              gfx.glow(x, y - 30, 70, c, 0.6 * k);
            },
          });
          rootsBurst(x, y, 54, 'kiem', h);
        },
        {
          h: 330,
          z: 78,
          R: 70,
          el,
          ts: 5,
        },
      ),
    );
  },
};
