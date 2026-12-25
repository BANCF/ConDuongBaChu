// Bốn chiêu của ưng nhân (T48, docs/53): bổ nhào, lông vũ đi rồi về, hai lốc xoáy, đại bằng che trời. Nhanh, từ trên cao, hay bạo kích.
import type { ElementId, Foe, SkillCast } from '../types';
import { boomFx, burstFx, dustFx, ringFx } from '../combat/fx';
import { toneOf, vfxIndex, vfxTime } from '../combat/vfx';
import { clawSweep } from '../combat/yeu-hinh';
import { playSound } from '../core/audio';
import { BODY_Y } from '../core/constants';
import { hitArea, hitFoe } from '../core/damage';
import { addFx, addSparks, later, shakeScreen } from '../core/effects';
import { TAU, angleTo, clamp, dist, rand } from '../core/math';
import { game } from '../core/state';
import { DEPTH_TOP, UNIT, drawSprite, gfx, toPxY } from '../render/view';
import { foesIn } from './shared';
import { giveSeal } from './yeu-ho-ly';

/** Lông vũ rụng ra rồi chao xuống đất */
export function longRoi(x: number, y: number, n: number, el: ElementId, R = 30, cao = 26) {
  for (let i = 0; i < n; i++) {
    const q = (i * TAU) / n + rand(0.6);
    const v = rand(0.5, 1) * R;
    const l = rand(0.6, 1.05);
    addFx({
      l,
      draw() {
        const u = this.t / l;
        const ra = 1 - (1 - u) ** 2;
        drawSprite('y/long_vu', x + Math.cos(q) * v * ra, y + Math.sin(q) * v * 0.6 * ra, {
          r: q + Math.sin(u * 9 + i) * 0.9,
          s: 0.42,
          z: cao * (1 - u) + 4,
          t: toneOf(el),
          ov: 1,
          a: Math.min(1, (1 - u) * 3),
          d: DEPTH_TOP + 4,
        });
      },
    });
  }
}

export const YEU_UNG: Record<string, SkillCast> = {
  // bay vút lên rồi bổ nhào xuống mục tiêu, vuốt bắt chéo
  yt_bo(el, c, a, T) {
    const p = game.p;
    const L = 0.46;
    const D = clamp(dist(p, T) - T.r - 4, 0, 150);
    p.swing = { t: 0, d: L, a, jump: 3.4 };
    p.invulnT = Math.max(p.invulnT, L + 0.1);
    giveSeal(T);
    playSound('swing', 1.5, 0.5);
    dustFx(p.x, p.y, 6);
    longRoi(p.x, p.y, 5, el, 20);
    later(0.2, () => {
      p.dash = { t: 0.24, a, v: D / 0.24 };
      playSound('arrow', 0.6, 0.5);
    });
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        // đôi cánh linh khí mở ra khi lên, khép lại khi bổ xuống
        const mo = u < 0.5 ? 0.5 + u : 1.4 - u * 0.9;
        const z = Math.sin(Math.min(1, u * 1.15) * Math.PI) * 60;
        drawSprite('y/bang', p.x, p.y - 8, {
          sx: 0.42 * mo,
          sy: 0.42,
          z,
          t: toneOf(el),
          ov: 1,
          a: 0.62 * Math.min(1, u * 5) * clamp((1 - u) * 5, 0, 1),
          d: 100 + toPxY(p.y) - 1,
        });
        for (let i = -1; i < 2; i++) {
          const w = a + Math.PI;
          const n = i * 7;
          const X = p.x - Math.sin(a) * n;
          const Y = p.y - BODY_Y - z / UNIT + Math.cos(a) * n;
          gfx.line(1, i ? c : '#ffffff', X, Y, X + Math.cos(w) * 34 * u, Y + Math.sin(w) * 34 * u, 2, 0.55 * u);
        }
        gfx.light(p.x, p.y - 20, 90, c, 0.8);
      },
    });
    later(L, () => {
      const x = p.x + Math.cos(a) * 12;
      const y = p.y + Math.sin(a) * 12;
      hitArea(x, y, 36, 1.35, el, { sk: 1, stun: 0.35, knockback: 36 });
      const e = T.dead ? undefined : foesIn(x, y, 40).find((q) => q === T);
      if (e) {
        hitFoe(e, 0.8, el, { sk: 1, crit: 1, noReact: 1 });
      }
      clawSweep(a, 1, el, 0.8, 18, 0.3);
      clawSweep(a, -1, el, 0.8, 18, 0.3);
      ringFx(x, y, 42, c, 0.34, 0);
      dustFx(x, y, 9);
      longRoi(x, y, 8, el, 40);
      addSparks(x, y - BODY_Y, c, 10, 170);
      shakeScreen(6);
      game.stop = Math.max(game.stop, 0.04);
      playSound('slash', 1.3, 0.5);
      playSound('hit_heavy', 1.1, 0.4);
    });
  },

  // chín lông vũ bắn hình quạt, lơ lửng một nhịp rồi quay mũi bay về tay
  yt_vu(el, c, a) {
    const p = game.p;
    p.swing = { t: 0, d: 0.34, a };
    playSound('swing', 1.7, 0.5);
    playSound('arrow', 1.3, 0.35);
    const N = 9;
    const DI = 0.3;
    const TREO = 0.52;
    const L = 1.05;
    const XA = 116;
    const x0 = p.x;
    const y0 = p.y;
    /** mỗi quái trúng tối đa bốn lông mỗi chiều, để đứng sát không ăn cả chín */
    const di = new Map<Foe, number>();
    const ve = new Map<Foe, number>();
    const V = Array.from({ length: N }, (_, i) => ({
      w: a + (i - (N - 1) / 2) * 0.15,
      R: XA - Math.abs(i - (N - 1) / 2) * 5,
      x: x0,
      y: y0,
      da: new Set<Foe>(),
      nguoc: false,
      nghi: false,
    }));
    addFx({
      l: L,
      up() {
        const t = this.t;
        for (const v of V) {
          if (t < TREO) {
            const u = 1 - (1 - Math.min(1, t / DI)) ** 2;
            v.x = x0 + Math.cos(v.w) * (10 + v.R * u);
            v.y = y0 + Math.sin(v.w) * (10 + v.R * u);
          } else {
            if (!v.nguoc) {
              v.nguoc = true;
              v.da.clear();
            }
            const u = clamp((t - TREO) / (L - TREO - 0.04), 0, 1) ** 1.6;
            v.x = x0 + Math.cos(v.w) * (10 + v.R) * (1 - u) + (p.x - x0) * u;
            v.y = y0 + Math.sin(v.w) * (10 + v.R) * (1 - u) + (p.y - y0) * u;
          }
          const dem = v.nguoc ? ve : di;
          for (const e of foesIn(v.x, v.y, 9)) {
            const n = dem.get(e) ?? 0;
            if (v.da.has(e) || n >= 4) {
              continue;
            }
            v.da.add(e);
            dem.set(e, n + 1);
            hitFoe(e, v.nguoc ? 0.46 : 0.36, el, { sk: 1, noReact: n ? 1 : 0, a: angleTo(v, e), knockback: v.nguoc ? 0 : 14 });
          }
        }
        if (!this.keu && t > TREO) {
          this.keu = 1;
          playSound('swing', 2, 0.4);
        }
      },
      draw() {
        const t = this.t;
        const ve2 = t > TREO;
        const quay = clamp((t - DI) / (TREO - DI), 0, 1);
        for (const v of V) {
          const r = ve2 ? Math.atan2(p.y - v.y, p.x - v.x) : v.w + quay * Math.PI;
          const k = Math.min(1, t * 12) * clamp((L - t) * 14, 0, 1);
          const O = { r, s: 0.78, z: 14, d: DEPTH_TOP + 7 };
          drawSprite('y/long_vu', v.x, v.y, { ...O, t: toneOf(el), ov: 1, a: k });
          drawSprite('y/long_vu', v.x, v.y, { ...O, fill: c, add: 1, a: 0.3 * k, d: DEPTH_TOP + 8 });
          if (t < DI || ve2) {
            const Y = v.y - 14 / UNIT;
            gfx.line(
              1,
              c,
              v.x - Math.cos(r) * 14,
              Y - Math.sin(r) * 14,
              v.x - Math.cos(r) * 34,
              Y - Math.sin(r) * 34,
              2,
              0.5 * k,
            );
          }
        }
        gfx.light(V[4].x, V[4].y - 8, 110, c, 0.7);
      },
      end() {
        addSparks(p.x, p.y - BODY_Y, c, 6, 70);
      },
    });
  },

  // vỗ hai cánh, hai cột lốc cuốn từ hai bên rồi nhập làm một ở chỗ mục tiêu
  yt_loc(el, c, a, T) {
    const p = game.p;
    p.swing = { t: 0, d: 0.5, a, jump: 0.8 };
    playSound('magic_cast', 1.2, 0.5);
    const L = 2.7;
    const HOP = 1.05;
    const x0 = p.x;
    const y0 = p.y;
    const D = clamp(dist(p, T), 40, 130);
    const X = x0 + Math.cos(a) * D;
    const Y = y0 + Math.sin(a) * D;
    // cánh vỗ một nhịp
    addFx({
      l: 0.42,
      draw() {
        const u = this.t / 0.42;
        drawSprite('y/bang', p.x, p.y - 10, {
          sx: 0.62 * (1 - 0.55 * Math.sin(u * Math.PI)),
          sy: 0.62,
          z: 10,
          t: toneOf(el),
          ov: 1,
          a: 0.7 * (1 - u) * Math.min(1, u * 8),
          d: 100 + toPxY(p.y) - 1,
        });
      },
    });
    const cot = [-1, 1].map((f) => ({ f, x: x0, y: y0 }));
    /** thân lốc: hình xoáy của tấm hiệu ứng, thêm vòng gió chân và lông vũ cuốn theo */
    const loc = (x: number, y: number, s: number, t: number, k: number) => {
      gfx.ell(0, '#000000', x, y, 17 * s, 10 * s, 0.3 * k);
      for (let j = 0; j < 3; j++) {
        const u = (t * 1.6 + j / 3) % 1;
        gfx.ring(0, j % 2 ? '#ffffff' : c, x, y, 30 * s * (1 - u), 18 * s * (1 - u), 2, 0.7 * k * u);
      }
      const f = 'v/loc/' + (vfxIndex('loc', t % vfxTime('loc')) ?? 0);
      const O = { s: 1.05 * s, fx: Math.sin(t * 11) > 0, d: 100 + toPxY(y) + 4 };
      drawSprite(f, x, y + 22 * s, { ...O, t: toneOf(el), ov: 1, a: 0.95 * k });
      drawSprite(f, x, y + 22 * s, { ...O, fill: c, add: 1, a: 0.16 * k, d: O.d + 1 });
      for (let i = 0; i < 5; i++) {
        const g = -t * 8 + (i * TAU) / 5;
        const h = (i * 0.23 + t * 0.6) % 1;
        const r = (9 + 16 * h) * s;
        drawSprite('y/long_vu', x + Math.cos(g) * r, y - 4 - h * 44 * s + Math.sin(g) * r * 0.36, {
          r: g + 1.7,
          s: 0.42 * s,
          t: toneOf(el),
          ov: 1,
          a: 0.95 * k,
          d: O.d + (Math.sin(g) > 0 ? 3 : -3),
        });
      }
      gfx.light(x, y - 16, 80 * s, c, 0.8 * k);
    };
    addFx({
      l: L,
      up() {
        const u = clamp(this.t / HOP, 0, 1);
        for (const q of cot) {
          const v = Math.sin(u * Math.PI) * 34 * q.f;
          q.x = x0 + Math.cos(a) * D * u - Math.sin(a) * v;
          q.y = y0 + Math.sin(a) * D * u + Math.cos(a) * v * 0.8;
        }
      },
      draw() {
        const t = this.t;
        if (t < HOP) {
          for (const q of cot) {
            loc(q.x, q.y, 0.72 + 0.2 * (t / HOP), t + q.f, Math.min(1, t * 5));
          }
        } else {
          loc(X, Y, 1.35 + 0.15 * Math.sin(t * 6), t, clamp((L - t) * 3, 0, 1));
        }
      },
    });
    for (let i = 0; i < 5; i++) {
      later(0.2 + i * 0.18, () => {
        const da = new Set<Foe>();
        for (const q of cot) {
          for (const e of foesIn(q.x, q.y, 20)) {
            if (!da.has(e)) {
              da.add(e);
              hitFoe(e, 0.4, el, { sk: 1, a, knockback: 26 });
            }
          }
        }
      });
    }
    later(HOP, () => {
      hitArea(X, Y, 46, 0.85, el, { sk: 1, stun: 0.6, knockback: 0 });
      burstFx(X, Y - BODY_Y, 34, el);
      dustFx(X, Y, 12);
      shakeScreen(6);
      playSound('explosion', 1.4, 0.45);
    });
    for (let i = 0; i < 6; i++) {
      later(HOP + 0.2 + i * 0.22, () => {
        for (const e of foesIn(X, Y, 62)) {
          hitFoe(e, 0.26, el, { sk: 1, noReact: 1 });
          if (!e.dead && e.k != 'coc' && e.k != 'boss') {
            e.pull = { x: X + rand(-8, 8), y: Y + rand(-6, 6), t: 0.2 };
          }
        }
        playSound('swing', 0.8 + i * 0.08, 0.25);
      });
    }
  },

  // cự bằng dang cánh che kín trời, mưa lông vũ rồi bổ thẳng xuống
  yt_thien(el, c, a, T) {
    const p = game.p;
    p.swing = { t: 0, d: 0.7, a, jump: 1.2 };
    p.invulnT = Math.max(p.invulnT, 0.5);
    const at = { x: T.x, y: T.y };
    const L = 2.3;
    const BO = 1.72;
    const R = 92;
    playSound('boss_roar', 2.1, 0.55);
    playSound('magic_cast', 0.6, 0.5);
    addFx({
      lay: 0,
      l: BO,
      up() {
        if (!T.dead && this.t < 1.2) {
          at.x += (T.x - at.x) * 0.12;
          at.y += (T.y - at.y) * 0.12;
        }
      },
      draw() {
        const t = this.t;
        const k = Math.min(1, t * 2.4);
        // bóng chim khổng lồ trùm mặt đất
        const v = 0.86 + 0.14 * Math.sin(t * 7);
        gfx.ell(0, '#000000', at.x, at.y, R * 1.15 * k * v, 26 * k, 0.34 * k);
        gfx.ell(0, '#000000', at.x, at.y + 4, 24 * k, 44 * k, 0.3 * k);
        gfx.ring(0, c, at.x, at.y, R * k, R * 0.68 * k, 2, 0.65 * k);
      },
    });
    addFx({
      l: L,
      draw() {
        const t = this.t;
        const vao = Math.min(1, t * 2.2);
        const bo = clamp((t - BO + 0.24) / 0.24, 0, 1);
        const k = vao * clamp((L - t) * 2.4, 0, 1);
        const vo = Math.sin(t * 7);
        const s = 1.2 - 0.16 * bo;
        const z = (1 - bo * bo) * 150 + 22 + (1 - vao) * 120;
        // bổ xuống rồi thì nhạt dần cho thấy lại quái
        const mo = t > BO ? 0.72 : 0.92;
        const sx = s * (bo > 0 ? 0.92 - 0.3 * bo * (t < BO ? 1 : 0) : 0.9 + 0.12 * vo);
        const O = { sx, sy: s * (1 + (bo > 0 ? 0 : 0.05 * vo)), z, d: DEPTH_TOP + 12 };
        drawSprite('y/bang', at.x, at.y, { ...O, t: toneOf(el), ov: 1, a: mo * k });
        drawSprite('y/bang', at.x, at.y, { ...O, fill: c, add: 1, a: (t < BO ? 0.1 + 0.14 * bo : 0.04) * k, d: O.d + 1 });
        if (bo > 0 && t < BO) {
          for (let i = -3; i < 4; i++) {
            const Y = at.y - z / UNIT;
            gfx.line(1, i % 2 ? c : '#ffffff', at.x + i * 15, Y - 40, at.x + i * 17, Y - 150, 3, 0.55);
          }
        }
        gfx.light(at.x, at.y - 30, 200, c, (t < BO ? 0.9 : 0.4) * k);
      },
    });
    // mưa lông vũ: hai mươi chiếc, rải quanh, mỗi nhịp đánh cả vòng một lần
    for (let i = 0; i < 20; i++) {
      later(0.4 + i * 0.055, () => {
        const q = i * 2.4 + rand(0.5);
        const r = R * Math.sqrt((i + 0.6) / 20) * 0.92;
        const x = at.x + Math.cos(q) * r;
        const y = at.y + Math.sin(q) * r * 0.68;
        addFx({
          l: 0.55,
          draw() {
            const u = Math.min(1, this.t / 0.2);
            drawSprite('y/long_vu', x + (1 - u) * 26, y, {
              r: Math.PI / 2 + 0.16 * (u < 1 ? 1 : 0.4),
              s: 0.95,
              z: (1 - u) * 170 + 20,
              t: toneOf(el),
              ov: 1,
              a: clamp((0.55 - this.t) * 5, 0, 1),
              d: u < 1 ? DEPTH_TOP + 9 : 100 + toPxY(y),
            });
            if (u < 1) {
              gfx.line(
                1,
                c,
                x + (1 - u) * 26,
                y - ((1 - u) * 170) / UNIT - 20,
                x + (1 - u) * 34,
                y - ((1 - u) * 170) / UNIT - 54,
                2,
                0.6,
              );
            }
          },
        });
        later(0.2, () => {
          ringFx(x, y, 9, c, 0.2, 0);
          addSparks(x, y - 3, c, 2, 60);
        });
      });
    }
    for (let i = 0; i < 5; i++) {
      later(0.62 + i * 0.22, () => {
        for (const e of foesIn(at.x, at.y, R)) {
          hitFoe(e, 0.42, el, { sk: 1, noReact: i ? 1 : 0 });
          e.slow = Math.max(e.slow, 0.5);
        }
        playSound('arrow', 1.1 + i * 0.06, 0.3);
      });
    }
    later(BO, () => {
      hitArea(at.x, at.y, 82, 2.9, el, { sk: 1, stun: 0.9, knockback: 80, crit: 1 });
      boomFx(at.x, at.y, 60, el);
      for (const f of [-1, 1]) {
        addFx({
          l: 0.4,
          draw() {
            const u = this.t / 0.4;
            drawSprite('y/vuot', at.x, at.y - 14, {
              r: 0.5 * f,
              fx: f < 0,
              s: 1.5 + 0.4 * u,
              t: toneOf(el),
              ov: 1,
              a: 1 - u,
              d: DEPTH_TOP + 14,
            });
          },
        });
      }
      ringFx(at.x, at.y, 98, '#ffffff', 0.4, 0);
      ringFx(at.x, at.y, 86, c, 0.46, 0);
      longRoi(at.x, at.y, 16, el, 84, 50);
      dustFx(at.x, at.y, 18);
      addSparks(at.x, at.y - BODY_Y, c, 24, 240, { up: 80, g: 300 });
      shakeScreen(12);
      game.stop = 0.08;
      playSound('explosion', 0.7, 0.65);
      playSound('hit_heavy', 0.8, 0.6);
    });
  },
};
