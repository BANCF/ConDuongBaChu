// Vũ kỹ Huyền cấp cho cung và trượng (T36, docs/39 mục 8). Đặt vào ô nối, dùng được khí ấn của vũ khí.
import type { Foe, SkillCast } from '../types';
import { elementVerb } from '../combat/element-verbs';
import { boomFx, burstFx, pillarFx, ringFx, spikeFx } from '../combat/fx';
import { addSeal, ensureSeals, sealCount } from '../combat/seals';
import { GROUND_D, playVfx } from '../combat/vfx';
import { playSound } from '../core/audio';
import { BODY_Y } from '../core/constants';
import { hitArea, hitFoe } from '../core/damage';
import { addFx, addSparks, later, shakeScreen } from '../core/effects';
import { nearestFoe } from '../core/foes';
import { TAU, clamp, dist, rand } from '../core/math';
import { game } from '../core/state';
import { DEPTH_TOP, drawSprite, gfx, net } from '../render/view';
import { AS_SKILL, fallFx, foesIn } from './shared';

const env = (t: number, l: number, up = 6, down = 4) => Math.min(1, t * up) * clamp((l - t) * down, 0, 1);

export const SACH_HUYEN_XA: Record<string, SkillCast> = {
  // ===== CUNG =====
  // mũi tên mang vầng dương, cày một đường rồi nổ ở cuối
  cung_nhat(el, c, a, T) {
    ensureSeals('cung', 1, T);
    const p = game.p;
    const n = sealCount('cung');
    p.swing = { t: 0, d: 0.55, a, fr: [5, 5, 6, 7] };
    playSound('magic_cast', 0.7, 0.5);
    const HOLD = 0.32;
    const FLY = 0.42;
    const LEN = clamp(dist(p, T) + 14, 60, 230);
    const x0 = p.x + Math.cos(a) * 18;
    const y0 = p.y + Math.sin(a) * 18;
    const seen = new Set<Foe>();
    const sun = (x: number, y: number, r: number, t: number, k: number) => {
      gfx.glow(x, y, r * 2.4, c, 0.4 * k);
      gfx.ell(1, c, x, y, r, r, 0.6 * k);
      gfx.ell(1, '#ffffff', x, y, r * 0.62, r * 0.62, 0.8 * k);
      for (let i = 0; i < 10; i++) {
        const z = (i * TAU) / 10 + t * 5;
        const q = r * (1.25 + 0.15 * Math.sin(t * 20 + i));
        gfx.line(
          1,
          i % 2 ? '#ffffff' : c,
          x + Math.cos(z) * r,
          y + Math.sin(z) * r,
          x + Math.cos(z) * q * 1.35,
          y + Math.sin(z) * q * 1.35,
          2.2,
          0.8 * k,
        );
      }
      gfx.light(x, y, 60 + r * 4, c, 0.9 * k);
    };
    addFx({
      l: HOLD + FLY,
      up() {
        const t = this.t - HOLD;
        if (t < 0) {
          return;
        }
        const u = Math.min(1, t / FLY) * LEN;
        for (const e of foesIn(x0 + Math.cos(a) * u, y0 + Math.sin(a) * u, 26)) {
          if (!seen.has(e)) {
            seen.add(e);
            hitFoe(e, 2.3 + 0.12 * n, el, { sk: 1, a, knockback: 70 });
            burstFx(e.x, e.y - BODY_Y, 20, el);
          }
        }
      },
      draw() {
        const t = this.t - HOLD;
        if (t < 0) {
          sun(x0, y0 - BODY_Y, 13 * (this.t / HOLD), this.t, 0.9);
          return;
        }
        const u = Math.min(1, t / FLY) * LEN;
        const x = x0 + Math.cos(a) * u;
        const y = y0 - BODY_Y + Math.sin(a) * u;
        gfx.line(1, c, x0, y0 - BODY_Y, x, y, 13, 0.35);
        gfx.line(1, '#ffffff', x0 + Math.cos(a) * u * 0.4, y0 - BODY_Y + Math.sin(a) * u * 0.4, x, y, 4, 0.6);
        drawSprite('ar/' + el, x + Math.cos(a) * 14, y + Math.sin(a) * 14, { r: a, s: 2, d: DEPTH_TOP + 9 });
        sun(x, y, 14, this.t, 1);
      },
      end() {
        const x = x0 + Math.cos(a) * LEN;
        const y = y0 + Math.sin(a) * LEN;
        boomFx(x, y, 60, el);
        ringFx(x, y, 88, '#ffffff', 0.45, 0);
        hitArea(x, y, 58, 2.7 + 0.17 * n, el, { sk: 1, stun: 0.4, knockback: 100 });
        elementVerb(el, { t: 'ring', x, y, a, r: 42, w: 'cung' }, foesIn(x, y, 58));
        const e = nearestFoe({ x, y }, 90);
        if (e) {
          addSeal('cung', e.x, e.y, { e });
        }
        // vầng dương chìm dần xuống đất
        addFx({
          l: 0.8,
          draw() {
            const k = 1 - this.t / 0.8;
            gfx.ell(0, c, x, y, 58 * (1.1 - k * 0.3), 39 * (1.1 - k * 0.3), 0.3 * k);
            gfx.ell(1, '#ffffff', x, y - 4, 26 * k, 26 * k * k, 0.6 * k);
            gfx.light(x, y, 150, c, k);
          },
        });
        shakeScreen(10);
        game.stop = 0.05;
        playSound('explosion', 0.8, 0.65);
      },
    });
    later(HOLD, () => {
      playSound('arrow_shoot', 0.6, 0.6);
      shakeScreen(5);
    });
  },

  // chòm sao hiện trên trời, tên sao rơi kín một vùng rộng
  cung_tinh(el, c, a, T) {
    ensureSeals('cung', 1, T);
    const p = game.p;
    const n = sealCount('cung');
    const { x, y } = T;
    p.swing = { t: 0, d: 0.45, a: -Math.PI / 2, fr: [5, 6, 7, 7] };
    playSound('arrow_shoot', 0.8, 0.5);
    const L = 1.75;
    const stars = Array.from({ length: 7 }, (_, i) => ({ x: x - 66 + i * 22, y: y - 132 + [0, -14, 6, -8, 12, -4, 10][i] }));
    addFx({
      l: L,
      draw() {
        const k = env(this.t, L, 5, 4);
        stars.forEach((s, i) => {
          const q = stars[i + 1];
          if (q) {
            gfx.line(1, c, s.x, s.y, q.x, q.y, 1.4, 0.5 * k);
          }
          const w = 1 + 0.4 * Math.sin(this.t * 9 + i * 2);
          gfx.glow(s.x, s.y, 13 * w, c, 0.6 * k);
          gfx.line(1, '#ffffff', s.x - 6 * w, s.y, s.x + 6 * w, s.y, 1.4, k);
          gfx.line(1, '#ffffff', s.x, s.y - 6 * w, s.x, s.y + 6 * w, 1.4, k);
        });
        gfx.ring(0, c, x, y, 74 * k, 50 * k, 2, 0.6 * k);
        gfx.ell(0, c, x, y, 74 * k, 50 * k, 0.1 * k);
        gfx.light(x, y, 130, c, 0.45 * k);
      },
    });
    for (let i = 0; i < 26; i++) {
      later(0.28 + i * 0.045, () => {
        // cứ ba mũi thì một mũi tìm quái, còn lại rải đều
        const e = i % 3 == 0 ? nearestFoe({ x: x + rand(-50, 50), y: y + rand(-34, 34) }, 70) : null;
        const z = i * 2.4;
        const r = Math.sqrt((i % 13) / 13) * 66;
        const X = e ? e.x : x + Math.cos(z) * r;
        const Y = e ? e.y : y + Math.sin(z) * r * 0.68;
        fallFx(
          'ar/' + el,
          X,
          Y,
          0.17,
          1.25,
          c,
          () => {
            hitArea(X, Y, 24, 0.38 + 0.014 * n, el, AS_SKILL);
            burstFx(X, Y - 3, 13, el, 0.8);
            if (i % 5 == 0) {
              shakeScreen(2);
              playSound('arrow_hit', rand(0.9, 1.3), 0.35);
            }
          },
          { el, R: 12, h: 230 },
        );
      });
    }
    later(1.56, () => {
      const e = nearestFoe({ x, y }, 80);
      const q = e ?? { x, y };
      pillarFx(q.x, q.y, el, 1.5);
      boomFx(q.x, q.y, 44, el);
      hitArea(q.x, q.y, 48, 2.1 + 0.14 * n, el, { sk: 1, stun: 0.4 });
      elementVerb(el, { t: 'pt', x: q.x, y: q.y, a, w: 'cung' }, foesIn(q.x, q.y, 46));
      if (e) {
        addSeal('cung', e.x, e.y, { e });
      }
      shakeScreen(8);
      playSound('explosion', 1.1, 0.5);
    });
  },

  // ===== TRƯỢNG =====
  // ba lớp sóng lớn dâng lên rồi đổ xuống, lớp sau cao hơn lớp trước
  truong_hai(el, c, a, T) {
    ensureSeals('truong', 1, T);
    const p = game.p;
    const n = sealCount('truong');
    const x0 = p.x;
    const y0 = p.y;
    const nx = -Math.sin(a);
    const ny = Math.cos(a);
    playSound('portal', 0.6, 0.5);
    for (let w = 0; w < 3; w++) {
      const seen = new Set<Foe>();
      const HALF = 38 + w * 10;
      const LEN = 128 + w * 22;
      const H = 26 + w * 11;
      const D = 0.62;
      later(0.08 + w * 0.34, () => {
        playSound('magic_cast', 0.9 - w * 0.13, 0.45);
        addFx({
          l: D,
          up() {
            const u = 12 + (this.t / D) * LEN;
            for (const e of game.foes) {
              if (e.dead || e.born > 0 || seen.has(e)) {
                continue;
              }
              const k = (e.x - x0) * Math.cos(a) + (e.y - y0) * Math.sin(a);
              const v = Math.abs((e.x - x0) * nx + (e.y - y0) * ny);
              if (k > -10 && k < u + 10 && v < HALF + e.r) {
                seen.add(e);
                hitFoe(e, 1.05 + w * 0.42 + 0.06 * n, el, { sk: 1, a, knockback: 50 + w * 45, stun: w == 2 ? 0.4 : 0.1 });
                e.slow = Math.max(e.slow, 1.5);
              }
            }
          },
          draw() {
            const u = this.t / D;
            const d = 12 + u * LEN;
            const h = H * Math.sin(Math.min(1, u * 1.15) * Math.PI);
            const k = clamp((1 - u) * 4, 0, 1);
            if (net.bat()) {
              // tường sóng: ba lớp vòng cung chồng cao dần, bọt nước bắn dọc mép
              for (let i = 0; i < 3; i++) {
                const g = d - HALF * 0.75 - i * 7;
                net.chem(x0 + Math.cos(a) * g, y0 + Math.sin(a) * g, HALF * (1.28 - i * 0.08), a, 0.3 + i * 0.06, {
                  el,
                  cung: 2.1,
                  day: 1.5 - i * 0.25,
                  alpha: k * (1 - i * 0.24),
                  z: h * (0.25 + i * 0.35),
                });
              }
              const s = (((this.t * 37 + w * 0.3) % 1) - 0.5) * 2 * HALF;
              net.hat({
                x: x0 + Math.cos(a) * d + nx * s,
                y: y0 + Math.sin(a) * d + ny * s,
                el,
                soLuong: 2,
                tocDo: 60,
                co: 3.4,
                doi: 0.4,
                bayLen: 60,
              });
              gfx.light(x0 + Math.cos(a) * d, y0 + Math.sin(a) * d, 110, c, 0.6 * k);
              return;
            }
            for (let i = -8; i <= 8; i++) {
              const s = (i / 8) * HALF;
              const bend = (i * i) / 5;
              const x = x0 + Math.cos(a) * (d - bend) + nx * s;
              const y = y0 + Math.sin(a) * (d - bend) + ny * s;
              const q = h * (1 - (i * i) / 110) * (0.9 + 0.1 * Math.sin(this.t * 18 + i));
              gfx.line(1, c, x - Math.cos(a) * 9, y, x, y - q, 9, 0.42 * k);
              gfx.line(1, '#ffffff', x, y - q * 0.75, x + Math.cos(a) * 5, y - q - 3, 3.4, 0.75 * k);
              gfx.ell(0, c, x - Math.cos(a) * 12, y - Math.sin(a) * 12, 12, 7, 0.22 * k);
            }
            gfx.light(x0 + Math.cos(a) * d, y0 + Math.sin(a) * d, 110, c, 0.6 * k);
          },
          end() {
            const x = x0 + Math.cos(a) * (12 + LEN);
            const y = y0 + Math.sin(a) * (12 + LEN);
            for (const s of [-0.7, 0, 0.7]) {
              addSparks(x + nx * s * HALF, y + ny * s * HALF, '#ffffff', 7, 120, { up: 90, g: 280 });
              burstFx(x + nx * s * HALF, y + ny * s * HALF - 6, 15 + w * 3, el, 0.8);
            }
            shakeScreen(4 + w * 2);
            if (w == 2) {
              elementVerb(
                el,
                { t: 'fan', x: x0, y: y0, a, r: 110, w: 'truong' },
                foesIn(x0 + Math.cos(a) * 80, y0 + Math.sin(a) * 80, 70),
              );
              addSeal('truong', x0 + Math.cos(a) * 90, y0 + Math.sin(a) * 90);
              playSound('explosion', 0.8, 0.5);
            }
          },
        });
      });
    }
  },

  // bàn cờ hiện dưới đất, quân đen quân trắng rơi thành thế rồi cả bàn cùng nổ
  truong_ky(el, c, a, T) {
    ensureSeals('truong', 2, T);
    const n = sealCount('truong');
    const { x, y } = T;
    const S = 19;
    const W = S * 3;
    const L = 2.1;
    const put: { x: number; y: number; w: number; t: number }[] = [];
    const seq = [
      [1, 0],
      [-1, 1],
      [0, -1],
      [2, 1],
      [-2, 0],
      [1, 2],
      [-1, -2],
      [0, 1],
      [2, -1],
      [-2, 2],
      [1, -2],
      [0, 0],
    ];
    playSound('portal', 0.9, 0.5);
    for (const e of foesIn(x, y, W)) {
      e.slow = Math.max(e.slow, 2.5);
    }
    addFx({
      lay: 0,
      l: L,
      draw() {
        const k = env(this.t, L, 6, 5);
        const w = W * k;
        gfx.ell(0, '#0f1420', x, y, W * 1.25 * k, W * 0.86 * k, 0.3);
        for (let i = -3; i <= 3; i++) {
          const q = i * S * k;
          gfx.line(
            0,
            Math.abs(i) == 3 ? '#ffffff' : c,
            x - w,
            y + q * 0.68,
            x + w,
            y + q * 0.68,
            Math.abs(i) == 3 ? 2.4 : 1.4,
            0.75 * k,
          );
          gfx.line(
            0,
            Math.abs(i) == 3 ? '#ffffff' : c,
            x + q,
            y - w * 0.68,
            x + q,
            y + w * 0.68,
            Math.abs(i) == 3 ? 2.4 : 1.4,
            0.75 * k,
          );
        }
        for (const o of put) {
          const hot = clamp(1 - (game.t - o.t) * 4, 0, 1);
          gfx.ell(0, c, o.x, o.y, 12 + hot * 10, 8 + hot * 7, 0.35 + 0.4 * hot);
          gfx.ell(0, o.w ? '#ffffff' : '#15121c', o.x, o.y - 2, 8.5, 6, 0.95 * k);
          gfx.ell(0, o.w ? '#cfd8e8' : '#5a5270', o.x - 2, o.y - 3.5, 3, 1.6, 0.8 * k);
        }
        gfx.light(x, y, 140, c, 0.7 * k);
      },
    });
    seq.forEach(([i, j], q) =>
      later(0.26 + q * 0.095, () => {
        const X = x + i * S;
        const Y = y + j * S * 0.68;
        put.push({ x: X, y: Y, w: q % 2, t: game.t });
        hitArea(X, Y, 25, 0.6 + 0.02 * n, el, { sk: 1, knockback: 0 });
        ringFx(X, Y, 22, q % 2 ? '#ffffff' : c, 0.28, 0);
        burstFx(X, Y - 4, 12, el, 0.7);
        playSound('magic_hit', 0.9 + (q % 4) * 0.13, 0.32);
      }),
    );
    later(1.55, () => {
      for (const o of put) {
        spikeFx(o.x, o.y + 2, el, 0.6, 0.25);
      }
      boomFx(x, y, 60, el);
      playVfx('song_chan', x, y, { el, rad: 78, v: 1.2, d: GROUND_D + 2 });
      hitArea(x, y, W + 6, 2.2 + 0.15 * n, el, { sk: 1, stun: 0.6 });
      elementVerb(el, { t: 'ring', x, y, a, r: 46, w: 'truong' }, foesIn(x, y, W));
      addSeal('truong', x, y);
      shakeScreen(9);
      game.stop = 0.05;
      playSound('explosion', 0.85, 0.6);
    });
  },
};
