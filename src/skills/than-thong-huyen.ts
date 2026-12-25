// Thần thông của mười hai công pháp Huyền cấp (T36, docs/39 mục 8): hình to hơn, đổi cả một vùng đất.
import type { Foe, Point } from '../types';
import { boltFx, boomFx, burstFx, dustFx, pillarFx, ringFx, spikeFx } from '../combat/fx';
import { GROUND_D, playVfx } from '../combat/vfx';
import { playSound } from '../core/audio';
import { BODY_Y } from '../core/constants';
import { addShield, healHero } from '../core/damage';
import { addFx, addSparks, later, shakeScreen } from '../core/effects';
import { nearestFoe } from '../core/foes';
import { TAU, angleTo, clamp, dist, rand } from '../core/math';
import { game } from '../core/state';
import { DEPTH_TOP, OAnh, drawSprite, gfx, net } from '../render/view';
import { foesIn, threadFx } from './shared';
import { aim, area, color, env, hurt, near, shot, type PowerCtx } from './than-thong-chung';

/** Đôi cánh lớn bằng nét khí, k là độ xòe */
function wings(x: number, y: number, r: number, k: number, c: string, a: number) {
  for (const s of [-1, 1]) {
    for (let i = 0; i < 8; i++) {
      const z = -Math.PI / 2 + s * (0.35 + i * 0.2 * k);
      const l = r * (1.05 - i * 0.07) * (0.5 + 0.5 * k);
      const x1 = x + s * 5;
      const mx = x + Math.cos(z) * l * 0.62 + s * 9 * k;
      const my = y + Math.sin(z) * l * 0.5;
      const x2 = x + Math.cos(z + s * 0.22) * l + s * 8 * k;
      const y2 = y + Math.sin(z + s * 0.22) * l * 0.62 + 6;
      gfx.line(1, c, x1, y, mx, my, 5 - i * 0.35, a * 0.75);
      gfx.line(1, c, mx, my, x2, y2, 3.4 - i * 0.2, a * 0.6);
      gfx.line(1, '#ffffff', mx, my, x2, y2, 1.1, a * 0.7);
    }
  }
}

export const HUYEN_POWER: Record<string, (v: number, q: PowerCtx) => boolean | void> = {
  // ===== Băng Thiên =====
  cuu_han(v, q) {
    const { x: x0, y: y0 } = game.p;
    const seen = new Set<Foe>();
    // mặt đất đóng băng chạy dài, trụ băng trồi hai bên
    addFx({
      lay: 0,
      l: 2.2,
      draw() {
        const k = env(this.t, 2.2, 9, 2);
        const u = Math.min(1, this.t * 4);
        for (let i = 0; i < 9 * u; i++) {
          const d = 18 + i * 17;
          const X = x0 + Math.cos(q.a) * d;
          const Y = y0 + Math.sin(q.a) * d;
          gfx.ell(0, i % 2 ? '#e4fbff' : color('bang'), X, Y, 21 - i * 0.4, 13.5 - i * 0.3, 0.26 * k);
        }
      },
    });
    for (let i = 0; i < 9; i++) {
      later(0.04 + i * 0.045, () => {
        const d = 22 + i * 17;
        const s = i % 2 ? 1 : -1;
        const X = x0 + Math.cos(q.a) * d - Math.sin(q.a) * 9 * s;
        const Y = y0 + Math.sin(q.a) * d + Math.cos(q.a) * 9 * s;
        spikeFx(X, Y + 3, 'bang', 0.75 + i * 0.05, 0.9);
        gfx.light(X, Y, 40, color('bang'), 0.5);
        for (const e of foesIn(X, Y, 25)) {
          if (!seen.has(e)) {
            seen.add(e);
            hurt(e, v, 'bang', { a: q.a, stun: 0.5 });
            e.slow = Math.max(e.slow, 3);
          }
        }
        if (i % 3 == 0) {
          shakeScreen(2);
        }
      });
    }
    playSound('freeze', 0.8, 0.5);
  },

  thai_bach(v, q) {
    const to = aim(q.a, 60);
    const c = color('kim');
    const R = 62;
    // chín thanh kim nhận vây một vòng, chúi mũi rồi cùng đâm vào giữa
    addFx({
      l: 0.62,
      draw() {
        const t = this.t;
        const go = clamp((t - 0.34) / 0.16, 0, 1);
        const k = Math.min(1, t * 9) * clamp((0.62 - t) * 9, 0, 1);
        for (let i = 0; i < 9; i++) {
          const z = (i * TAU) / 9 + t * 1.3 * (1 - go);
          const r = R * (1 - go * go * 0.94);
          const x = to.x + Math.cos(z) * r;
          const y = to.y + Math.sin(z) * r * 0.66 - 16;
          const dir = Math.atan2(to.y - 14 - y, to.x - x);
          gfx.line(1, c, x - Math.cos(dir) * 22 * go, y - Math.sin(dir) * 22 * go, x, y, 4, 0.65 * k * go);
          drawSprite('fly', x, y, { r: dir, s: 1.25, a: k, t: '#ffe9a0', d: DEPTH_TOP + 8 });
          gfx.glow(x, y, 9, c, 0.45 * k);
        }
        gfx.ring(0, c, to.x, to.y, R * (1 - go * 0.6), R * 0.66 * (1 - go * 0.6), 2.2, 0.7 * k);
        gfx.light(to.x, to.y, 90, c, 0.6 * k);
      },
    });
    later(0.5, () => {
      boomFx(to.x, to.y, 40, 'kim');
      playVfx('chem_x', to.x, to.y - BODY_Y, { el: 'kim', s: 1.5, v: 1.4, add: 1, d: DEPTH_TOP + 9 });
      area(to.x, to.y, 52, v, 'kim', { stun: 0.2 });
      shakeScreen(6);
      playSound('hit_heavy', 1.3, 0.45);
    });
    playSound('slash', 0.8, 0.45);
  },

  thai_hu(v) {
    const p = game.p;
    if (!nearestFoe(p, 120)) {
      return false;
    }
    const L = 1.5;
    const seen: Record<number, Set<Foe>> = { 0: new Set(), 1: new Set() };
    // một vầng kiếm lớn quay hai vòng quanh thân
    addFx({
      l: L,
      up() {
        const turn = this.t > L / 2 ? 1 : 0;
        const z = (this.t / L) * TAU * 2;
        for (const e of foesIn(p.x, p.y, 82)) {
          for (const s of [0, Math.PI]) {
            const d = Math.abs(((angleTo(p, e) - z - s + Math.PI * 7) % TAU) - Math.PI);
            if (d < 0.6 && !seen[turn].has(e)) {
              seen[turn].add(e);
              hurt(e, v / 2, null, { a: angleTo(p, e), knockback: 30 });
              burstFx(e.x, e.y - BODY_Y, 13, 'kim', 0.7);
            }
          }
        }
      },
      draw() {
        const k = env(this.t, L, 7, 6);
        const z = (this.t / L) * TAU * 2;
        gfx.ring(0, '#d9e8ff', p.x, p.y, 74 * k, 50 * k, 2, 0.55 * k);
        gfx.ring(0, '#a9b8ff', p.x, p.y, 44 * k, 30 * k, 1.4, 0.4 * k);
        for (const s of [0, Math.PI]) {
          for (let j = 5; j >= 0; j--) {
            const w = z + s - j * 0.13;
            const x = p.x + Math.cos(w) * 50;
            const y = p.y - 12 + Math.sin(w) * 34;
            drawSprite('fly', x, y, {
              r: Math.atan2(Math.sin(w) * 0.68, Math.cos(w)),
              s: 2.5,
              a: k * (j ? 0.28 - j * 0.04 : 1),
              t: j ? '#a9b8ff' : '#ffffff',
              d: Math.sin(w) > 0 ? DEPTH_TOP + 8 : undefined,
            });
          }
        }
        gfx.light(p.x, p.y, 110, '#b8c8ff', 0.5 * k);
      },
    });
    playSound('swing', 0.6, 0.45);
  },

  // ===== U Nguyên =====
  thanh_de(v) {
    const p = game.p;
    const { x, y } = p;
    const c = color('moc');
    const L = 4;
    addShield(p.max * 0.1, L);
    let m = 0;
    // cây linh mọc lên chỗ đứng, tán xòe, lá rơi thành sinh lực
    addFx({
      l: L,
      up() {
        if (this.t > 0.5 + m * 0.85 && m < 4) {
          m++;
          if (dist(p, { x, y }) < 74) {
            healHero(p.max * 0.015);
          }
          ringFx(x, y, 66, c, 0.5, 0);
          for (const e of near({ x, y }, 74, 4)) {
            threadFx(x, y - 30, e, c, 0.45);
            hurt(e, v / 4, 'moc', { stun: 0.25 });
          }
        }
      },
      draw() {
        const t = this.t;
        const k = Math.min(1, t * 3) * clamp((L - t) * 3, 0, 1);
        const h = 58 * k;
        gfx.ell(0, c, x, y, 70 * k, 46 * k, 0.12);
        gfx.ring(0, c, x, y, 70 * k, 46 * k, 2, 0.5 * k);
        for (const s of [-3, 0, 3]) {
          gfx.line(1, s ? '#4c7a34' : '#a9d97a', x + s, y, x + s * 0.4, y - h, 4, 0.8 * k);
        }
        for (let i = 0; i < 7; i++) {
          const z = -Math.PI / 2 + (i - 3) * 0.42;
          const X = x + Math.cos(z) * 32 * k;
          const Y = y - h + Math.sin(z) * 17 * k + 4;
          gfx.line(1, '#6fae4a', x, y - h * 0.7, X, Y, 2.2, 0.8 * k);
          gfx.ell(1, i % 2 ? '#8fe06a' : '#5cb848', X, Y, 14 * k, 10 * k, 0.55 * k);
          gfx.glow(X, Y, 18, c, 0.3 * k);
        }
        for (let i = 0; i < 12; i++) {
          const u = (t * 0.55 + i * 0.083) % 1;
          drawSprite('px', x + Math.sin(i * 2.4 + t * 2) * (18 + (i % 5) * 8), y - h + u * (h + 4), {
            sx: 2,
            sy: 1,
            r: t * 4 + i,
            t: i % 3 ? '#a5ec78' : '#eaffc8',
            a: (1 - u) * k,
            d: DEPTH_TOP + 7,
          });
        }
        gfx.light(x, y - 20, 110, c, 0.5 * k);
      },
    });
    playSound('unlock', 0.7, 0.35);
  },

  cuong_phong(v, q) {
    const c = color('phong');
    const L = 1.9;
    let x = q.x;
    let y = q.y;
    let m = 0;
    // lốc xoáy ở lại chỗ vừa lướt rồi đuổi theo quái
    addFx({
      l: L,
      up(dt: number) {
        const e = nearestFoe({ x, y }, 170);
        if (e && dist(e, { x, y }) > 6) {
          const a = angleTo({ x, y }, e);
          x += Math.cos(a) * 90 * dt;
          y += Math.sin(a) * 90 * dt;
        }
        if (this.t > 0.2 + m * 0.27 && m < 6) {
          m++;
          for (const f of foesIn(x, y, 42)) {
            hurt(f, v / 6, 'phong', { knockback: 0 });
            if (!f.dead && f.k != 'boss' && f.k != 'coc') {
              f.pull = { x, y, t: 0.2 };
            }
          }
          playSound('swing', 0.7 + m * 0.05, 0.2);
        }
      },
      draw() {
        const t = this.t;
        const k = env(t, L, 5, 4);
        gfx.ell(0, c, x, y, 38 * k, 24 * k, 0.16);
        for (let i = 0; i < 11; i++) {
          const h = i * 7;
          const r = (8 + i * 3.1) * k;
          const w = Math.sin(t * 5 + i * 0.5) * (2 + i * 0.5);
          gfx.ring(1, i % 3 ? c : '#ffffff', x + w, y - h, r, r * 0.4, 2.4, (0.75 - i * 0.045) * k);
          const z = t * 11 + i * 0.9;
          drawSprite('px', x + w + Math.cos(z) * r * 1.1, y - h + Math.sin(z) * r * 0.45, {
            sx: 3,
            sy: 1,
            r: z,
            t: '#eafff4',
            a: 0.8 * k,
            d: Math.sin(z) > 0 ? DEPTH_TOP + 8 : undefined,
          });
        }
        gfx.light(x, y - 24, 90, c, 0.5 * k);
      },
    });
    playSound('magic_cast', 0.8, 0.4);
  },

  da_du(v, q) {
    const e0 = q.e;
    const x = e0?.x ?? q.x;
    const y = e0?.y ?? q.y;
    const c = '#a58cff';
    // cổng u hồn mở dưới xác, năm hồn hỏa tản ra tìm năm con khác nhau
    addFx({
      lay: 0,
      l: 0.9,
      draw() {
        const k = env(this.t, 0.9, 8, 4);
        gfx.ell(0, '#1c1430', x, y, 26 * k, 17 * k, 0.7 * k);
        gfx.ring(0, c, x, y, 28 * k, 18 * k, 2.4, 0.9 * k);
        gfx.ring(0, '#e6dcff', x, y, 20 * k, 13 * k, 1.2, 0.7 * k);
        gfx.light(x, y, 80, c, 0.6 * k);
      },
    });
    const list = near({ x, y }, 200, 5);
    for (let i = 0; i < 5; i++) {
      later(0.08 + i * 0.07, () => {
        const f = list[i % Math.max(1, list.length)];
        const a = f ? angleTo({ x, y }, f) : (i * TAU) / 5;
        shot({
          x,
          y: y - 14,
          a: a + rand(-0.5, 0.5),
          v: 210,
          l: 1.1,
          co: v / 2,
          el: 'loi',
          k: 'soul',
          home: 9,
          r: 9,
          c,
          hd: 0.1,
        });
      });
    }
    playSound('portal', 1.2, 0.35);
  },

  // ===== Hoàng Sa =====
  viem_long(v, q) {
    const to = aim(q.a, 66);
    const c = color('hoa');
    addFx({
      lay: 0,
      l: 0.4,
      draw() {
        const k = this.t / 0.4;
        gfx.ell(0, '#ffb060', to.x, to.y, 30 * k, 20 * k, 0.35);
        gfx.ring(0, c, to.x, to.y, 40 - 10 * k, 27 - 7 * k, 2.4, 0.9 * k);
      },
    });
    later(0.36, () => {
      // rồng lửa cuộn từ dưới đất lên trời
      const L = 0.85;
      addFx({
        l: L,
        draw() {
          const u = clamp(this.t / 0.5, 0, 1);
          const k = clamp((L - this.t) * 4, 0, 1);
          const H = 108 * u;
          let px = to.x;
          let py = to.y;
          for (let i = 1; i <= 16; i++) {
            const h = (H * i) / 16;
            const z = h / 15 - this.t * 7;
            const x = to.x + Math.cos(z) * 13;
            const y = to.y - h + Math.sin(z) * 4;
            gfx.line(1, c, px, py, x, y, 11 - i * 0.35, 0.65 * k);
            gfx.line(1, '#ffe9a8', px, py, x, y, 4.4 - i * 0.12, 0.85 * k);
            px = x;
            py = y;
          }
          drawSprite('b/long/2', px, py + 20, {
            s: 0.46,
            a: 0.95 * k,
            t: '#ffb070',
            fx: Math.sin(this.t * 7) < 0,
            d: DEPTH_TOP + 9,
          });
          gfx.glow(px, py, 30, c, 0.5 * k);
          if (net.bat()) {
            net.anh(OAnh.PHUONG, to.x, to.y - 46 * u, 74, this.t / L, { el: 'hoa', alpha: 0.9, nhuom: 0.15 });
            net.cot(to.x, to.y + 2, 42, 138 * u, this.t / L, { el: 'hoa', manh: 1.35, toiNen: 0.3 });
          }
          gfx.light(to.x, to.y - 30, 130, c, 0.8 * k);
        },
      });
      boomFx(to.x, to.y, 38, 'hoa');
      for (const e of foesIn(to.x, to.y, 44)) {
        hurt(e, v, 'hoa', { stun: 0.4 });
        e.burn = Math.max(e.burn, 3);
      }
      shakeScreen(6);
      playSound('explosion', 1.15, 0.45);
    });
    playSound('fireball', 0.8, 0.35);
  },

  van_nhac(v) {
    const p = game.p;
    const { x, y } = p;
    const c = color('tho');
    addShield(p.max * 0.14, 5);
    // năm ngọn núi nhô lên quanh người rồi sập ra ngoài
    addFx({
      l: 1.15,
      draw() {
        const t = this.t;
        const up = Math.min(1, t * 5);
        const out = clamp((t - 0.55) / 0.35, 0, 1);
        const k = clamp((1.15 - t) * 5, 0, 1);
        for (let i = 0; i < 5; i++) {
          const z = (i * TAU) / 5 - Math.PI / 2;
          const r = 34 + out * 30;
          const X = x + Math.cos(z) * r;
          const Y = y + Math.sin(z) * r * 0.68;
          drawSprite('sp/tho/3', X, Y + 6, {
            s: 1.15 * up,
            a: k,
            r: Math.cos(z) * out * 0.7,
            d: Math.sin(z) > 0 ? DEPTH_TOP + 5 : undefined,
          });
          gfx.ell(0, '#3c2a18', X, Y + 4, 19 * up, 9 * up, 0.35 * k);
        }
        gfx.ring(0, c, x, y, (30 + out * 44) * up, (20 + out * 30) * up, 3, 0.7 * k);
        gfx.light(x, y, 100, c, 0.45 * k);
      },
    });
    for (let i = 0; i < 5; i++) {
      const z = (i * TAU) / 5 - Math.PI / 2;
      later(0.05 * i, () => dustFx(x + Math.cos(z) * 34, y + Math.sin(z) * 23, 6));
    }
    later(0.62, () => {
      for (const e of foesIn(x, y, 80)) {
        hurt(e, v, 'tho', { a: angleTo({ x, y }, e), knockback: 170, stun: 0.6 });
      }
      ringFx(x, y, 84, c, 0.5, 0);
      shakeScreen(9);
      playSound('explosion', 0.7, 0.55);
    });
    playSound('hit_heavy', 0.6, 0.5);
  },

  kim_o(v) {
    const p = game.p;
    const list = near(p, 150, 3);
    if (!list.length) {
      return false;
    }
    const L = 1.5;
    const c = '#ffb23a';
    const at = (t: number): Point => ({ x: p.x + Math.cos(t * 3 - 1.2) * 20, y: p.y - 62 + Math.sin(t * 3 - 1.2) * 7 });
    // Kim Ô mang vầng mặt trời bay qua đầu, rọi lửa xuống từng con
    addFx({
      l: L,
      draw() {
        const k = env(this.t, L, 6, 5);
        const q = at(this.t);
        gfx.glow(q.x, q.y - 8, 44, c, 0.35 * k);
        gfx.ell(1, '#ffdf7a', q.x, q.y - 8, 17 * k, 17 * k, 0.55 * k);
        for (let i = 0; i < 12; i++) {
          const z = (i * TAU) / 12 + this.t * 1.2;
          gfx.line(
            1,
            c,
            q.x + Math.cos(z) * 20,
            q.y - 8 + Math.sin(z) * 20,
            q.x + Math.cos(z) * 28,
            q.y - 8 + Math.sin(z) * 28,
            2,
            0.8 * k,
          );
        }
        drawSprite(`b/chu_tuoc/${Math.floor(this.t * 8) % 2 ? 1 : 2}`, q.x, q.y + 12, {
          s: 0.42,
          a: k,
          t: '#ffd25a',
          d: DEPTH_TOP + 9,
        });
        gfx.light(p.x, p.y, 150, c, 0.6 * k);
      },
    });
    list.forEach((e, i) =>
      later(0.35 + i * 0.32, () => {
        const q = at(0.35 + i * 0.32);
        const X = e.x;
        const Y = e.y;
        addFx({
          l: 0.3,
          draw() {
            const k = clamp((0.3 - this.t) * 5, 0, 1);
            gfx.line(1, c, q.x, q.y, X, Y - 6, 9 * k, 0.6 * k);
            gfx.line(1, '#fff6d0', q.x, q.y, X, Y - 6, 3.4 * k, 0.95 * k);
          },
        });
        playVfx('lua_dat', X, Y, { el: 'hoa', s: 1, l: 0.7, v: 1.4, light: 40 });
        burstFx(X, Y - 6, 24, 'hoa');
        area(X, Y, 28, v, 'hoa');
        e.burn = Math.max(e.burn, 2);
        playSound('fireball', 1.2 + i * 0.1, 0.35);
      }),
    );
  },

  // ===== Hải Châu =====
  nguyet_trieu(v, q) {
    const p = game.p;
    const c = color('thuy');
    const L = 1.1;
    // trăng mọc sau lưng, ba lớp triều theo nhau tràn tới
    addFx({
      l: L + 0.3,
      draw() {
        const k = env(this.t, L + 0.3, 5, 4);
        const y = p.y - 52 - 10 * Math.min(1, this.t * 3);
        gfx.glow(p.x, y, 40, '#bfe0ff', 0.35 * k);
        gfx.ell(1, '#f2faff', p.x, y, 19 * k, 19 * k, 0.92 * k);
        gfx.ell(1, '#c6def2', p.x - 5, y - 4, 4, 3, 0.7 * k);
        gfx.ell(1, '#c6def2', p.x + 6, y + 5, 5, 3.4, 0.6 * k);
        for (let i = 0; i < 4; i++) {
          gfx.line(0, '#e6f6ff', p.x - 16 + i * 3, p.y + 2 + i * 4, p.x + 16 - i * 3, p.y + 2 + i * 4, 1.6, 0.55 * k);
        }
        gfx.light(p.x, p.y, 120, '#bfe0ff', 0.45 * k);
      },
    });
    for (let i = 0; i < 3; i++) {
      later(0.12 + i * 0.22, () => {
        for (const s of [-0.42, 0, 0.42]) {
          shot({
            x: p.x + Math.cos(q.a + s) * 12,
            y: p.y - BODY_Y + Math.sin(q.a + s) * 12,
            a: q.a + s,
            v: 220,
            l: 0.62,
            co: v / 3,
            el: 'thuy',
            k: 'tide',
            big: 1.3 + i * 0.2,
            pierce: 99,
            r: 20,
            c,
            knockback: 120,
          });
        }
        playSound('magic_cast', 1 - i * 0.12, 0.35);
      });
    }
  },

  tu_tieu(v, q) {
    const e = q.e ?? nearestFoe(game.p, 150);
    if (!e) {
      return false;
    }
    const c = color('loi');
    const list = near(e, 130, 5);
    // lưới sét giăng giữa các con, ba nhịp chớp
    for (let n = 0; n < 3; n++) {
      later(n * 0.24, () => {
        const live = list.filter((f) => !f.dead);
        live.forEach((f, i) => {
          const g = live[(i + 1 + (n % 2)) % live.length];
          if (g !== f) {
            boltFx(f, g, c);
          }
          burstFx(f.x, f.y - BODY_Y, 9, 'loi', 0.6);
          hurt(f, v / 3, 'loi', { stun: 0.12 });
        });
        if (n == 0) {
          pillarFx(e.x, e.y, 'loi', 0.9);
          shakeScreen(5);
        }
        playSound('magic_hit', 1.2 + n * 0.15, 0.35);
      });
    }
    addFx({
      lay: 0,
      l: 0.8,
      draw() {
        const k = env(this.t, 0.8, 9, 5);
        if (net.bat()) {
          net.tran(e.x, e.y, 62 * k, this.t / 0.8, { el: 'loi', alpha: 0.88 * k });
          net.anh(OAnh.RONG_SET, e.x, e.y - 36, 78, this.t / 0.8, { el: 'loi', alpha: 0.85 * k, nhuom: 0.25 });
        }
        gfx.ring(0, c, e.x, e.y, 56 * k, 38 * k, 2, 0.7 * k);
        gfx.ring(0, '#ffffff', e.x, e.y, 40 * k, 27 * k, 1, 0.5 * k);
        gfx.light(e.x, e.y, 80, c, 0.2 * k);
      },
    });
  },

  con_bang(v, q) {
    const p = game.p;
    const c = color('phong');
    const x0 = p.x;
    const y0 = p.y;
    const FLY = 0.75;
    const seen = new Set<Foe>();
    // bóng Côn Bằng sải cánh bay là là mặt đất, quét sạch một dải rộng
    addFx({
      l: FLY + 0.2,
      up() {
        const d = -20 + 210 * Math.min(1, this.t / FLY);
        const x = x0 + Math.cos(q.a) * d;
        const y = y0 + Math.sin(q.a) * d;
        for (const e of foesIn(x, y, 56)) {
          if (!seen.has(e)) {
            seen.add(e);
            hurt(e, v, 'phong', { a: q.a, knockback: 140 });
            burstFx(e.x, e.y - BODY_Y, 18, 'phong');
          }
        }
      },
      draw() {
        const u = Math.min(1, this.t / FLY);
        const d = -20 + 210 * u;
        const k = env(this.t, FLY + 0.2, 8, 5);
        const x = x0 + Math.cos(q.a) * d;
        const y = y0 + Math.sin(q.a) * d;
        gfx.ell(0, '#0c2a2c', x, y + 4, 60 * k, 22 * k, 0.3);
        wings(x, y - 26, 74, 0.65 + 0.35 * Math.sin(this.t * 9), c, k);
        gfx.ell(1, c, x, y - 24, 11, 20, 0.7 * k);
        gfx.ell(1, '#f0fffa', x, y - 30, 5, 9, 0.85 * k);
        for (let i = 0; i < 6; i++) {
          const s = (i - 2.5) * 20;
          const X = x - Math.sin(q.a) * s;
          const Y = y + Math.cos(q.a) * s * 0.7;
          gfx.line(0, '#eafff6', X - Math.cos(q.a) * 46, Y - Math.sin(q.a) * 46, X, Y, 1.8, 0.55 * k);
        }
        gfx.light(x, y - 20, 140, c, 0.6 * k);
      },
    });
    later(FLY, () => {
      const x = x0 + Math.cos(q.a) * 190;
      const y = y0 + Math.sin(q.a) * 190;
      playVfx('loc', x, y, { el: 'phong', s: 1.6, l: 0.7, v: 1.4, d: GROUND_D + 4 });
      if (net.bat()) {
        addFx({
          l: 0.75,
          draw() {
            net.anh(OAnh.LOC_LA, x, y - 28, 72, this.t / 0.75, { el: 'phong', alpha: 0.88, nhuom: 0.25 });
          },
        });
      }
      addSparks(x, y - 20, '#eafff6', 20, 150, { up: 60, l: 1.6 });
    });
    shakeScreen(5);
    playSound('boss_roar', 1.7, 0.3);
  },
};
