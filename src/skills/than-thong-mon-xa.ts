// Thần thông của công pháp trấn phái (T39, docs/46): Hoàng Sa, Hải Châu, Thiên Cơ Điện và bốn phe phản diện.
import type { ElementId, Foe, Point } from '../types';
import { boomFx, burstFx, clawFx, ringFx, spikeFx } from '../combat/fx';
import { playVfx } from '../combat/vfx';
import { playSound } from '../core/audio';
import { BODY_Y } from '../core/constants';
import { healHero } from '../core/damage';
import { addFx, addSparks, later, shakeScreen } from '../core/effects';
import { TAU, angleTo, clamp, dist, rand } from '../core/math';
import { game } from '../core/state';
import { ELEMENT_ORDER } from '../data/hanh-trang';
import { heroFrame, heroPose } from '../render/hero-pose';
import { DEPTH_TOP, drawSprite, gfx } from '../render/view';
import { foesIn, threadFx } from './shared';
import { aim, area, color, crescent, env, hurt, near, shot, type PowerCtx } from './than-thong-chung';

/** Bốn chữ 正 大 光 明, mỗi nét là [x0, y0, x1, y1] trong ô rộng 16 */
const CHU: number[][][] = [
  [
    [-7, -7, 7, -7],
    [0, -7, 0, 7],
    [0, 0, 6, 0],
    [-4, -1, -4, 7],
    [-8, 7, 8, 7],
  ],
  [
    [-8, -2, 8, -2],
    [0, -8, -1, 0],
    [-1, 0, -7, 8],
    [0, -1, 8, 8],
  ],
  [
    [0, -8, 0, -1],
    [-6, -6, -4, -3],
    [6, -6, 4, -3],
    [-8, 0, 8, 0],
    [-2, 0, -7, 8],
    [3, 0, 3, 7],
    [3, 7, 8, 6],
  ],
  [
    [-8, -6, -3, -6],
    [-8, 0, -3, 0],
    [-8, 6, -3, 6],
    [-8, -6, -8, 6],
    [-3, -6, -3, 6],
    [1, -8, 7, -8],
    [1, -3, 7, -3],
    [1, 2, 7, 2],
    [1, -8, 0, 8],
    [7, -8, 7, 8],
  ],
];

/** Các quái nhận đòn lần lượt: ít con thì quay vòng lại từ đầu */
const pick = (list: Foe[], i: number): Foe | undefined => {
  const live = list.filter((e) => !e.dead);
  return live[i % Math.max(1, live.length)];
};

/** Bóng người đứng lại, nhuộm một màu */
function shade(at: Point, a: number, c: string, l: number, rim?: string) {
  const p = game.p;
  const h = heroPose(p);
  const fr = heroFrame(p, h.r, 7);
  addFx({
    l,
    draw() {
      const k = env(this.t, l, 12, 5);
      if (rim) {
        drawSprite(fr, at.x - Math.cos(a) * 3, at.y - 1, { fx: h.fx, a: k * 0.55, s: 1.06, fill: rim, d: DEPTH_TOP + 3 });
      }
      drawSprite(fr, at.x, at.y, { fx: h.fx, a: k * 0.92, fill: c, d: DEPTH_TOP + 4 });
    },
  });
}

export const MON_POWER_XA: Record<string, (v: number, q: PowerCtx) => boolean | void> = {
  // ===== Hoàng Sa =====
  tam_dang(v) {
    const p = game.p;
    const list = near(p, 180, 3);
    if (!list.length) {
      return false;
    }
    const L = 1.25;
    const c = '#ffb050';
    const at = () => ({ x: p.x, y: p.y - 62 });
    addFx({
      l: L,
      draw() {
        const t = this.t;
        const k = env(t, L, 6, 4);
        const { x } = at();
        const y = at().y + Math.sin(t * 5) * 2;
        // đèn: nóc, thân tám cạnh, đế, ngọn lửa bên trong
        gfx.line(1, '#7a3a1c', x - 9, y - 9, x, y - 16, 3, k);
        gfx.line(1, '#7a3a1c', x + 9, y - 9, x, y - 16, 3, k);
        gfx.ell(1, '#ffdf9a', x, y, 8.5 * k, 9.5 * k, 0.75 * k);
        for (const s of [-1, 0, 1]) {
          gfx.line(1, '#a8522a', x + s * 8, y - 8, x + s * 7, y + 8, 1.6, 0.9 * k);
        }
        gfx.line(1, '#7a3a1c', x - 8, y + 9, x + 8, y + 9, 3, k);
        gfx.glow(x, y, 26 + Math.sin(t * 21) * 3, c, 0.95 * k);
        gfx.glow(x, y - 1, 9, '#ffffff', 0.9 * k);
        for (let i = 0; i < 12; i++) {
          const z = (i * TAU) / 12 + t * 0.7;
          const r = 17 + (i % 2) * 7 + Math.sin(t * 8 + i) * 2;
          gfx.line(
            1,
            '#ffe6a8',
            x + Math.cos(z) * 13,
            y + Math.sin(z) * 13,
            x + Math.cos(z) * r,
            y + Math.sin(z) * r,
            1.8,
            0.75 * k,
          );
        }
        gfx.light(x, y + 20, 150, c, 1 * k);
      },
    });
    for (let i = 0; i < 3; i++) {
      later(0.32 + i * 0.17, () => {
        const e = pick(list, i);
        if (!e) {
          return;
        }
        const a = at();
        const b = { x: e.x, y: e.y - 8 };
        addFx({
          l: 0.28,
          draw() {
            const k = 1 - this.t / 0.28;
            gfx.line(1, '#ff7a2a', a.x, a.y, b.x, b.y, 11 * k, 0.4 * k);
            gfx.line(1, c, a.x, a.y, b.x, b.y, 6 * k, 0.75 * k);
            gfx.line(1, '#fffbe6', a.x, a.y, b.x, b.y, 2.2 * k, k);
            gfx.light(b.x, b.y, 70, c, k);
          },
        });
        hurt(e, v, 'hoa');
        burstFx(b.x, b.y, 17, 'hoa', 0.7);
        playSound('magic_cast', 1.5 + i * 0.12, 0.25);
      });
    }
  },

  dia_mach(v) {
    const { x, y } = game.p;
    const seen = new Set<Foe>();
    [27, 48, 70].forEach((r, i) => {
      later(0.05 + i * 0.13, () => {
        const n = 6 + i * 3;
        for (let j = 0; j < n; j++) {
          const z = (j * TAU) / n + i * 0.35;
          spikeFx(x + Math.cos(z) * r, y + Math.sin(z) * r * 0.68, 'tho', 0.62 + i * 0.14, 0.3);
        }
        for (const e of foesIn(x, y, r + 8)) {
          if (!seen.has(e)) {
            seen.add(e);
            hurt(e, v, 'tho', { a: angleTo({ x, y }, e), knockback: 40, stun: 0.45 });
          }
        }
        ringFx(x, y, r + 12, '#e0b070', 0.4, 0);
        shakeScreen(3 + i);
        playSound('explosion', 0.6 + i * 0.1, 0.3);
      });
    });
    // mạch đất sáng lên thành vết nứt ngoằn ngoèo
    addFx({
      lay: 0,
      l: 1.3,
      draw() {
        const k = env(this.t, 1.3, 9, 2);
        for (let i = 0; i < 8; i++) {
          let z = (i * TAU) / 8;
          let px = x;
          let py = y;
          for (let j = 1; j <= 6; j++) {
            z += Math.sin(i * 7.3 + j * 4.1) * 0.42;
            const X = px + Math.cos(z) * 13 * Math.min(1, this.t * 6);
            const Y = py + Math.sin(z) * 9 * Math.min(1, this.t * 6);
            gfx.line(0, '#3a2412', px, py, X, Y, 5 - j * 0.5, 0.7 * k);
            gfx.line(0, '#ffc860', px, py, X, Y, 2 - j * 0.2, 0.9 * k);
            px = X;
            py = Y;
          }
        }
        gfx.light(x, y, 110, '#ffb050', 0.6 * k);
      },
    });
  },

  duoc_vuong(v) {
    const { x, y } = game.p;
    const L = 3.1;
    let m = 0;
    healHero(game.p.max * 0.04);
    playVfx('hoi_moc', x, y, { el: 'moc', rad: 34 });
    addFx({
      l: L,
      up() {
        if (this.t > 0.25 + m * 0.45 && m < 6) {
          m++;
          area(x, y, 54, v / 6, 'moc', { knockback: 0 });
        }
      },
      draw() {
        const t = this.t;
        const k = env(t, L, 5, 1.6);
        gfx.ell(0, '#4f8f3a', x, y, 58 * k, 39 * k, 0.26);
        gfx.ring(0, '#c6f59a', x, y, 58 * k, 39 * k, 1.6, 0.5 * k);
        // lò đan nhỏ ở giữa, khói thuốc cuộn quanh, vài viên đan trồi lên
        gfx.ell(1, '#6a4a2a', x, y - 5, 9 * k, 8 * k, 0.95 * k);
        gfx.ring(1, '#ffd98a', x, y - 11, 7 * k, 2.6 * k, 2, 0.95 * k);
        for (const s of [-1, 1]) {
          gfx.line(1, '#6a4a2a', x + s * 5, y, x + s * 8, y + 6, 3, 0.95 * k);
        }
        for (let i = 0; i < 20; i++) {
          const u = (t * 0.32 + i * 0.05) % 1;
          const z = i * 2.4 + t * 1.1;
          const r = 8 + u * 46;
          const X = x + Math.cos(z) * r;
          const Y = y - 12 + Math.sin(z) * r * 0.62 - u * 10;
          const a = Math.sin(u * Math.PI) * k;
          gfx.ell(1, i % 3 ? '#8fdc6a' : '#e2ffc0', X, Y, 9 + u * 9, 6 + u * 5, 0.2 * a);
          if (i % 4 == 0) {
            gfx.glow(X, Y - 6, 5, i % 8 ? '#ffd86a' : '#ff9a6a', 0.95 * a);
          }
        }
        gfx.light(x, y - 10, 100, '#a9f07a', 0.5 * k);
      },
    });
    playSound('unlock', 0.9, 0.35);
  },

  chinh_khi(v) {
    const p = game.p;
    const list = near(p, 210, 4);
    const c = '#ffd86a';
    for (let i = 0; i < 4; i++) {
      const z = -Math.PI * 0.85 + i * Math.PI * 0.235;
      const x0 = p.x + Math.cos(z) * 38;
      const y0 = p.y - 24 + Math.sin(z) * 32;
      const wait = 0.42 + i * 0.1;
      const go = 0.2;
      addFx({
        l: wait + go,
        draw() {
          const t = this.t;
          const e = pick(list, i);
          const to = e ? { x: e.x, y: e.y - 10 } : { x: x0 + Math.cos(z) * 50, y: y0 + Math.sin(z) * 40 };
          const u = clamp((t - wait) / go, 0, 1) ** 2;
          const x = x0 + (to.x - x0) * u;
          const y = y0 + (to.y - y0) * u;
          const s = 0.95 + 0.25 * Math.sin(Math.min(1, t * 5) * Math.PI) - u * 0.35;
          // chữ viết ra từng nét
          const net = CHU[i];
          net.forEach(([a, b, a2, b2], j) => {
            const w = clamp(t * 16 - i - j * 0.8, 0, 1);
            if (w > 0) {
              const X = x + (a + (a2 - a) * w) * s;
              const Y = y + (b + (b2 - b) * w) * s;
              gfx.line(1, '#8a5a10', x + a * s, y + b * s + 1.5, X, Y + 1.5, 4.4, 0.7);
              gfx.line(1, c, x + a * s, y + b * s, X, Y, 3.2, 1);
              gfx.line(1, '#fffbe0', x + a * s, y + b * s, X, Y, 1.2, 1);
            }
          });
          gfx.glow(x, y, 20, c, 0.5);
          gfx.light(x, y, 50, c, 0.8);
        },
        end() {
          const e = pick(list, i);
          if (e) {
            hurt(e, v, null, { stop: 0.02 });
            burstFx(e.x, e.y - 10, 18, 'kim', 0.8);
            ringFx(e.x, e.y, 24, c, 0.3, 0);
          }
          playSound('parry', 1.1 + i * 0.1, 0.25);
        },
      });
    }
    playSound('magic_cast', 1.1, 0.35);
  },

  // ===== Hải Châu =====
  trieu_am(v) {
    const p = game.p;
    const { x, y } = p;
    for (let i = 0; i < 3; i++) {
      later(i * 0.24, () => {
        const R = 86;
        const L = 0.5;
        const c = ['#8fe0ff', '#5ab4f0', '#dff6ff'][i];
        const seen = new Set<Foe>();
        addFx({
          lay: 0,
          l: L,
          up() {
            const r = 14 + (this.t / (L * 0.8)) * (R - 14);
            for (const e of foesIn(x, y, Math.min(R, r))) {
              if (!seen.has(e)) {
                seen.add(e);
                hurt(e, v / 3, 'thuy', { a: angleTo({ x, y }, e), knockback: i == 2 ? 110 : 12 });
              }
            }
          },
          draw() {
            const u = this.t / L;
            const r = 14 + u * (R - 6);
            const k = 1 - u;
            // vòng sóng gợn theo nhịp, kèm hai vòng dư âm
            for (let lop = 0; lop < 3; lop++) {
              const rr = r - lop * 9;
              if (rr < 6) {
                continue;
              }
              let px = 0;
              let py = 0;
              for (let j = 0; j <= 48; j++) {
                const z = (j * TAU) / 48;
                const w = rr + Math.sin(z * 12 + i * 2) * (3.4 - lop);
                const X = x + Math.cos(z) * w;
                const Y = y + Math.sin(z) * w * 0.67;
                if (j) {
                  gfx.line(0, lop ? c : '#ffffff', px, py, X, Y, (4 - lop) * (0.5 + k / 2), (0.9 - lop * 0.25) * k);
                }
                px = X;
                py = Y;
              }
            }
            gfx.light(x, y, r * 1.5, c, 0.6 * k);
          },
        });
        addSparks(x, y - 20, c, 6, 70, { up: 50 });
        playSound('magic_hit', 0.7 + i * 0.22, 0.4);
      });
    }
  },

  pha_lang(v, q) {
    const { x: x0, y: y0 } = game.p;
    const ca = Math.cos(q.a);
    const sa = Math.sin(q.a);
    const L = 0.55;
    const seen = new Set<Foe>();
    addFx({
      l: L,
      up() {
        const d = 16 + (this.t / L) * 210;
        for (const e of foesIn(x0 + ca * d, y0 + sa * d, 27)) {
          if (!seen.has(e)) {
            seen.add(e);
            hurt(e, v, 'phong', { a: q.a, knockback: 25 });
          }
        }
        if (rand() < 0.6) {
          addSparks(x0 + ca * d, y0 + sa * d, '#ffc2b8', 2, 60, { up: 30, g: 200 });
        }
      },
      draw() {
        const u = this.t / L;
        const k = Math.min(1, this.t * 14) * clamp((1 - u) * 4, 0, 1);
        const d = 16 + u * 210;
        const x = x0 + ca * d;
        const y = y0 + sa * d - 8;
        for (let i = 3; i >= 0; i--) {
          const b = i * 11;
          crescent(
            x - ca * (b + 14),
            y - sa * (b + 14),
            30 - i * 2,
            q.a,
            i ? '#ff6a5a' : '#fff0ea',
            '#c8283a',
            k * (1 - i * 0.24),
          );
        }
        gfx.glow(x, y, 26, '#ff6a5a', 0.6 * k);
        gfx.light(x, y, 100, '#ff7a6a', 0.9 * k);
      },
    });
    playSound('swing', 0.75, 0.4);
  },

  van_tuong(v) {
    const p = game.p;
    const list = near(p, 180, 8);
    if (!list.length) {
      return false;
    }
    (ELEMENT_ORDER as ElementId[]).forEach((el, i) => {
      const wait = 0.55 + i * 0.05;
      const go = 0.22;
      const c = color(el);
      let hx = p.x;
      let hy = p.y;
      addFx({
        l: wait + go,
        draw() {
          const t = this.t;
          const z = (i * TAU) / 8 + t * 3.4;
          const R = 36 * Math.min(1, t * 5);
          if (t < wait) {
            hx = p.x + Math.cos(z) * R;
            hy = p.y - 16 + Math.sin(z) * R * 0.6;
          }
          const e = pick(list, i);
          const u = clamp((t - wait) / go, 0, 1) ** 1.6;
          const x = hx + ((e ? e.x : hx) - hx) * u;
          const y = hy + ((e ? e.y - 10 : hy) - hy) * u;
          for (let j = 1; j < 5; j++) {
            const w = t < wait ? z - j * 0.17 : 0;
            const X = t < wait ? p.x + Math.cos(w) * R : x - (x - hx) * 0.1 * j;
            const Y = t < wait ? p.y - 16 + Math.sin(w) * R * 0.6 : y - (y - hy) * 0.1 * j;
            gfx.glow(X, Y, 7 - j, c, 0.34 - j * 0.06);
          }
          gfx.glow(x, y, 9, c, 0.5);
          gfx.ell(1, c, x, y, 5, 5, 0.95);
          gfx.ell(1, '#ffffff', x - 1, y - 1, 2.4, 2.4, 0.95);
          gfx.light(x, y, 40, c, t < wait ? 0.22 : 0.6);
        },
        end() {
          const e = pick(list, i);
          if (e) {
            hurt(e, v, el);
            burstFx(e.x, e.y - 10, 13, el, 0.6);
          }
        },
      });
    });
    playSound('magic_cast', 0.9, 0.35);
  },

  // ===== Khắp nơi =====
  tinh_ban(v, q) {
    const g = q.e && !q.e.dead ? q.e : aim(q.a);
    const { x, y } = g;
    const c = '#a9b8ff';
    // Bắc Đẩu: bốn sao gáo, ba sao cán
    const sao: [number, number][] = [
      [-30, 6],
      [-27, -11],
      [-9, -13],
      [-10, 5],
      [8, 1],
      [21, -7],
      [34, -4],
    ];
    const hits = new Map<Foe, number>();
    addFx({
      lay: 0,
      l: 1.45,
      draw() {
        const t = this.t;
        const k = env(t, 1.45, 7, 4);
        const s = Math.min(1, t * 5);
        gfx.ell(0, '#141a44', x, y, 48 * s, 32 * s, 0.5 * k);
        for (const [r, w] of [
          [48, 2.4],
          [43, 1.2],
          [19, 1.2],
        ]) {
          gfx.ring(0, c, x, y, r * s, r * 0.67 * s, w, 0.85 * k);
        }
        for (let i = 0; i < 24; i++) {
          const z = (i * TAU) / 24 + t * 0.6;
          const r = i % 2 ? 45.5 : 40;
          gfx.line(
            0,
            '#e2e8ff',
            x + Math.cos(z) * r,
            y + Math.sin(z) * r * 0.67,
            x + Math.cos(z) * 48,
            y + Math.sin(z) * 32,
            1.4,
            0.7 * k,
          );
        }
        sao.forEach(([a, b], i) => {
          const w = clamp(t * 14 - i, 0, 1);
          if (i && w > 0) {
            gfx.line(1, '#e2e8ff', x + sao[i - 1][0], y + sao[i - 1][1], x + a, y + b, 1.8, 0.8 * k * w);
          }
          gfx.glow(x + a, y + b, 10, '#ffffff', 0.95 * k * w);
        });
        gfx.light(x, y, 110, c, 0.7 * k);
      },
    });
    sao.forEach(([a, b], i) => {
      later(0.55 + i * 0.075, () => {
        const X = x + a;
        const Y = y + b;
        addFx({
          l: 0.3,
          draw() {
            const k = 1 - this.t / 0.3;
            gfx.line(1, c, X + 26, Y - 120, X, Y, 9 * k, 0.4 * k);
            gfx.line(1, '#ffffff', X + 26, Y - 120, X, Y, 3 * k, k);
            gfx.glow(X, Y, 24, '#dfe6ff', k);
          },
        });
        for (const e of foesIn(X, Y, 27)) {
          const n = hits.get(e) ?? 0;
          if (n < 3) {
            hits.set(e, n + 1);
            hurt(e, v / 3, null, { stun: 0.12 });
          }
        }
        addSparks(X, Y, '#dfe6ff', 6, 100, { up: 50 });
        playSound('magic_hit', 1.3 + i * 0.09, 0.22);
      });
    });
  },

  // ===== Phe phản diện =====
  da_hanh(v, q) {
    const at = { x: q.x, y: q.y };
    shade(at, q.a, '#120e26', 0.75, '#7a5cff');
    addFx({
      lay: 0,
      l: 0.75,
      draw() {
        const k = env(this.t, 0.75, 9, 5);
        gfx.ell(0, '#120e26', at.x, at.y, 26 * k, 15 * k, 0.75 * k);
        gfx.ring(0, '#7a5cff', at.x, at.y, 29 * k, 17 * k, 1.8, 0.7 * k);
        for (let i = 0; i < 8; i++) {
          const u = (this.t * 1.6 + i / 8) % 1;
          gfx.ell(
            1,
            '#1c1438',
            at.x + Math.sin(i * 2.7 + u * 3) * 15,
            at.y - u * 38,
            6 * (1 - u) + 2,
            5 * (1 - u) + 1.5,
            0.5 * k,
          );
        }
      },
    });
    later(0.22, () => {
      const e = near(at, 190, 1)[0];
      const a = e ? angleTo(at, e) : q.a;
      for (let i = 0; i < 7; i++) {
        shot({
          x: at.x,
          y: at.y - 12,
          a: a + (i - 3) * 0.15,
          v: 330,
          l: 0.65,
          co: v,
          el: 'phong',
          k: 'dao',
          home: 3.5,
          hd: 0.05,
          r: 8,
          c: '#9a7cff',
        });
      }
      playSound('swing', 1.7, 0.4);
    });
  },

  thon_linh(v, q) {
    const { x, y } = aim(q.a, 80, 170);
    const L = 1.25;
    let m = 0;
    let boom = false;
    addFx({
      lay: 0,
      l: L,
      up() {
        if (this.t < 0.95) {
          for (const e of foesIn(x, y, 82)) {
            if (e.k != 'boss' && e.k != 'coc') {
              e.pull = { x, y, t: 0.15 };
            }
          }
        }
        if (this.t > 0.15 + m * 0.2 && m < 4) {
          m++;
          area(x, y, 74, v * 0.1, null, { knockback: 0 });
        }
        if (!boom && this.t > 0.98) {
          boom = true;
          if (area(x, y, 60, v * 0.6, null, { knockback: 60, stun: 0.3 })) {
            healHero(game.p.max * 0.02);
          }
          playVfx('no_loi', x, y - 6, { tone: '#7a2cc0', rad: 62, v: 1.3, glow: 50 });
          ringFx(x, y, 74, '#c08aff', 0.45, 0);
          shakeScreen(5);
          playSound('explosion', 0.5, 0.5);
        }
      },
      draw() {
        const t = this.t;
        const k = Math.min(1, t * 5) * clamp((1.02 - t) * 8, 0, 1);
        const R = 46 * k;
        gfx.ell(0, '#2a0f44', x, y, R * 1.6, R * 1.07, 0.5 * k);
        gfx.ell(0, '#07040c', x, y, R, R * 0.67, 0.95 * k);
        gfx.ring(0, '#c08aff', x, y, R, R * 0.67, 3, 0.9 * k);
        // bốn dải xoáy cuốn vào tâm
        for (let i = 0; i < 4; i++) {
          let px = 0;
          let py = 0;
          for (let j = 0; j <= 12; j++) {
            const u = j / 12;
            const z = (i * TAU) / 4 + u * 3.2 - t * 7;
            const r = 80 * (1 - u) * k;
            const X = x + Math.cos(z) * r;
            const Y = y + Math.sin(z) * r * 0.67;
            if (j) {
              gfx.line(0, j < 6 ? '#7a2cc0' : '#e0c4ff', px, py, X, Y, 1 + u * 3.6, (0.25 + u * 0.6) * k);
            }
            px = X;
            py = Y;
          }
        }
        for (let i = 0; i < 16; i++) {
          const u = 1 - ((t * 1.7 + i / 16) % 1);
          const z = i * 2.4 - t * 5;
          drawSprite('px', x + Math.cos(z) * 78 * u, y + Math.sin(z) * 52 * u - u * 14, {
            sx: 3.4,
            sy: 1.4,
            r: z + 1.6,
            t: i % 3 ? '#c08aff' : '#ffffff',
            a: 0.9 * k,
            d: DEPTH_TOP + 6,
          });
        }
        gfx.light(x, y, 120, '#9a4cff', 0.9 * k);
      },
    });
    playSound('portal', 0.6, 0.5);
  },

  vo_anh(v, q) {
    const e0 = q.e && !q.e.dead ? q.e : near(game.p, 120, 1)[0];
    const g = e0 ?? aim(q.a);
    const goc = [0.3, 2.2, 1.25, -0.5, 2.8, 0.85, -1.2];
    goc.forEach((z, i) => {
      later(0.04 + i * 0.075, () => {
        const x = g.x;
        const y = g.y - 10;
        const w = 46;
        const s = i % 2 ? 1 : -1;
        const cx = Math.cos(z) * w * s;
        const cy = Math.sin(z) * w * 0.7 * s;
        shade({ x: x + cx, y: y + cy + 14 }, q.a, '#1a0c14', 0.24, '#ff3a5a');
        addFx({
          l: 0.3,
          draw() {
            const u = Math.min(1, this.t / 0.07);
            const k = 1 - this.t / 0.3;
            const X = x - cx + 2 * cx * u;
            const Y = y - cy + 2 * cy * u;
            gfx.line(1, '#8a0f2a', x - cx, y - cy, X, Y, 9 * k, 0.55 * k);
            gfx.line(1, '#ff5a78', x - cx * 0.95, y - cy * 0.95, X, Y, 4.5 * k, 0.9 * k);
            gfx.line(1, '#ffffff', x - cx * 0.85, y - cy * 0.85, X, Y, 1.8 * k, k);
            gfx.light(x, y, 70, '#ff5a78', 0.8 * k);
          },
        });
        area(x, y + 8, 24, v / 7, 'kim', { knockback: 0, stop: i == 6 ? 0.05 : 0.01 });
        playSound('swing', 1.3 + i * 0.09, 0.26);
        if (i == 6) {
          playVfx('chem_x', x, y, { tone: '#ff3a5a', rad: 40, v: 1.4, add: 1, d: DEPTH_TOP + 9 });
          shakeScreen(4);
        }
      });
    });
  },

  huyet_anh(v) {
    const p = game.p;
    const list = near(p, 180, 4);
    if (!list.length) {
      return false;
    }
    const c = '#ff2a44';
    const { x: x0, y: y0 } = p;
    const h = heroPose(p);
    const fr = heroFrame(p, h.r, 7);
    boomBlood(x0, y0);
    for (let i = 0; i < 4; i++) {
      const wait = i * 0.07;
      const go = 0.26;
      const z = (i * TAU) / 4 + 0.5;
      const e = pick(list, i)!;
      addFx({
        l: wait + go,
        draw() {
          const u = clamp((this.t - wait) / go, 0, 1);
          const w = u * u * (3 - 2 * u);
          const bend = Math.sin(w * Math.PI) * 30;
          for (let j = 0; j < 4; j++) {
            const b = clamp(w - j * 0.09, 0, 1);
            const X = x0 + (e.x - x0) * b + Math.cos(z) * bend;
            const Y = y0 + (e.y - y0) * b + Math.sin(z) * bend * 0.6;
            drawSprite(fr, X, Y, {
              fx: e.x < x0,
              a: (0.85 - j * 0.2) * Math.min(1, this.t * 9),
              fill: j ? '#7a0c1e' : c,
              d: DEPTH_TOP + 6 - j,
            });
            if (!j) {
              gfx.glow(X, Y - 14, 18, c, 0.55);
              gfx.light(X, Y, 60, c, 0.8);
            }
          }
        },
        end() {
          if (!e.dead) {
            hurt(e, v, null, { stop: 0.02 });
          }
          clawFx(z, i % 2 ? 1 : -1, c, e);
          addSparks(e.x, e.y - 10, c, 10, 120, { up: 50, g: 220 });
          threadFx(p.x, p.y - BODY_Y, e, c, 0.3);
          healHero(p.max * 0.0075);
          playSound('hit_heavy', 0.8 + i * 0.07, 0.3);
        },
      });
    }
    playSound('boss_roar', 0.6, 0.35);
  },
};

/** Vòng máu nở ra lúc bốn bóng thoát khỏi người */
function boomBlood(x: number, y: number) {
  addFx({
    lay: 0,
    l: 0.6,
    draw() {
      const u = this.t / 0.6;
      const k = 1 - u;
      gfx.ell(0, '#5a0a18', x, y, 40 * Math.min(1, u * 3), 26 * Math.min(1, u * 3), 0.55 * k);
      for (let i = 0; i < 10; i++) {
        const z = i * 0.63 + u;
        const r = 10 + u * 46;
        gfx.ell(0, '#ff2a44', x + Math.cos(z) * r, y + Math.sin(z) * r * 0.67, 4 * k + 1, 3 * k + 0.6, 0.8 * k);
      }
      gfx.ring(0, '#ff6a7a', x, y, 12 + u * 50, 8 + u * 34, 3 * k, 0.9 * k);
    },
  });
}
