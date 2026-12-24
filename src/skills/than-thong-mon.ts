// Thần thông của công pháp trấn phái (T39, docs/46): Băng Thiên và U Nguyên. Phần còn lại ở than-thong-mon-xa.ts.
import type { Foe } from '../types';
import { boltFx, boomFx, burstFx, dustFx, ringFx } from '../combat/fx';
import { GROUND_D, playVfx } from '../combat/vfx';
import { playSound } from '../core/audio';
import { BODY_Y } from '../core/constants';
import { addShield, healHero } from '../core/damage';
import { addFx, addSparks, later, shakeScreen } from '../core/effects';
import { TAU, angleTo, clamp, rand } from '../core/math';
import { game } from '../core/state';
import { DEPTH_TOP, drawSprite, gfx } from '../render/view';
import { fallFx, foesIn } from './shared';
import { aim, area, color, crescent, env, hurt, near, shot, type PowerCtx } from './than-thong-chung';
import { MON_POWER_XA } from './than-thong-mon-xa';

const PETAL = ['#ff9cc0', '#ffd9e6', '#ff6f9f', '#fff3f7'];

export const MON_POWER: Record<string, (v: number, q: PowerCtx) => boolean | void> = {
  ...MON_POWER_XA,

  // ===== Băng Thiên =====
  hoa_vu(v, q) {
    const { x, y } = q;
    const L = 1.7;
    let m = 0;
    addFx({
      l: L,
      up() {
        if (this.t > 0.22 + m * 0.34 && m < 4) {
          m++;
          area(x, y, 50, v / 4, 'moc', { knockback: 10 });
          playSound('swing', 1.5 + m * 0.1, 0.14);
        }
      },
      draw() {
        const t = this.t;
        const k = env(t, L, 6, 3);
        gfx.ell(0, '#ff9cc0', x, y, 54 * k, 36 * k, 0.13);
        gfx.ring(0, '#ffd9e6', x, y, 54 * k, 36 * k, 1.6, 0.5 * k);
        // ba tầng cánh hoa xoáy ngược nhau, tầng ngoài thấp, tầng trong bốc cao
        for (let i = 0; i < 42; i++) {
          const lop = i % 3;
          const u = (i * 0.137 + t * 0.35) % 1;
          const r = (18 + lop * 15 + Math.sin(t * 3 + i) * 3) * (0.45 + 0.55 * k);
          const z = i * 2.4 + t * (lop % 2 ? -4.6 : 6.4 - lop);
          const h = 6 + u * (52 - lop * 14);
          const X = x + Math.cos(z) * r;
          const Y = y + Math.sin(z) * r * 0.62;
          drawSprite('px', X, Y - h / 2, {
            sx: 4.4,
            sy: 2.1,
            r: z + t * 7 + i,
            t: PETAL[i % 4],
            a: k * (0.55 + 0.45 * Math.sin(u * Math.PI)),
            z: h / 2,
            d: Math.sin(z) > 0 ? DEPTH_TOP + 7 : 100 + Y,
          });
        }
        gfx.light(x, y - 14, 90, '#ff9cc0', 0.55 * k);
      },
    });
    playSound('magic_cast', 1.5, 0.3);
  },

  thanh_van_kinh(v, q) {
    const { x: x0, y: y0 } = game.p;
    const ca = Math.cos(q.a);
    const sa = Math.sin(q.a);
    const c = '#bfe9ff';
    // dải mây trôi trên đầu, kiếm rơi dần theo hướng đánh rồi cắm lại một lúc
    addFx({
      l: 1.15,
      draw() {
        const k = env(this.t, 1.15, 7, 4);
        for (let i = 0; i < 11; i++) {
          const d = 14 + i * 13;
          const X = x0 + ca * d + Math.sin(i * 2.1) * 6 + this.t * 8;
          const Y = y0 + sa * d - 74 + Math.cos(i * 1.7) * 4;
          gfx.ell(1, i % 2 ? '#eaf8ff' : c, X, Y, (15 + (i % 3) * 4) * k, (6.5 + (i % 2) * 2) * k, 0.34 * k);
        }
        gfx.light(x0 + ca * 70, y0 + sa * 70, 110, c, 0.45 * k);
      },
    });
    const count = new Map<Foe, number>();
    for (let i = 0; i < 6; i++) {
      later(0.1 + i * 0.075, () => {
        const d = 24 + i * 20;
        const s = i % 2 ? 7 : -7;
        const X = x0 + ca * d - sa * s;
        const Y = y0 + sa * d + ca * s;
        fallFx(
          'fly',
          X,
          Y,
          0.22,
          1.7,
          c,
          () => {
            for (const e of foesIn(X, Y, 27)) {
              const n = count.get(e) ?? 0;
              if (n < 2) {
                count.set(e, n + 1);
                hurt(e, v / 2, 'kim', { stop: 0.02 });
              }
            }
            ringFx(X, Y, 22, c, 0.3, 0);
            addSparks(X, Y, '#eaf8ff', 7, 110, { up: 50 });
            addFx({
              l: 0.55,
              draw() {
                const a = 1 - this.t / 0.55;
                drawSprite('fly', X, Y, { r: Math.PI / 2, s: 1.7, z: 28, a, t: c, d: DEPTH_TOP + 6 });
                gfx.light(X, Y, 40, c, a * 0.7);
              },
            });
            playSound('swing', 1.3 + i * 0.06, 0.22);
          },
          { el: 'bang', h: 210 },
        );
      });
    }
  },

  han_nguyet(v, q) {
    const g = q.e && !q.e.dead ? q.e : aim(q.a);
    const { x, y } = g;
    const c = color('bang');
    const T = 0.36;
    addFx({
      l: T,
      draw() {
        const u = this.t / T;
        const h = 96 * (1 - u * u);
        crescent(x, y - h - 12, 17, -0.6 + u * 0.8, '#eafcff', c, Math.min(1, this.t * 9));
        gfx.glow(x, y - h - 12, 36, c, 0.55);
        gfx.ring(0, c, x, y, 34 * (1 - u) + 6, 23 * (1 - u) + 4, 2, 0.7);
        gfx.light(x, y - h, 90, '#dffaff', 1);
      },
      end() {
        boomFx(x, y, 32, 'bang');
        shakeScreen(3);
        const hit = new Set<Foe>();
        for (const e of foesIn(x, y, 32)) {
          hit.add(e);
          hurt(e, v * 0.8, 'bang', { stun: 0.2 });
          e.slow = Math.max(e.slow, 2.5);
        }
        // sét giật sang hai con chưa trúng gần nhất; quanh đó không còn ai thì giật lại con vừa trúng
        const all = near({ x, y }, 130, 8);
        const next = [...all.filter((e) => !hit.has(e)), ...all.filter((e) => hit.has(e))].slice(0, 2);
        for (const e of next) {
          boltFx({ x, y: y - 8 }, e, '#c9b4ff');
          hurt(e, v * 0.2, 'loi');
        }
        playSound('freeze', 1.2, 0.4);
      },
    });
  },

  diem_tam(v, q) {
    const g = q.e && !q.e.dead ? q.e : aim(q.a, 50, 90);
    const { x, y } = g;
    const L = 0.95;
    addFx({
      l: L,
      draw() {
        const t = this.t;
        const k = Math.min(1, t * 6) * clamp((L - t) * 4, 0, 1);
        const open = Math.min(1, t * 3.6);
        gfx.ell(0, '#ff6a2a', x, y, 40 * k, 26 * k, 0.24);
        gfx.ring(0, '#ffd27a', x, y, 42 * open, 28 * open, 2, 0.6 * k);
        // hai lớp cánh sen, lớp ngoài xòe rộng, lớp trong còn khép
        for (let lop = 0; lop < 2; lop++) {
          const n = lop ? 6 : 9;
          for (let i = 0; i < n; i++) {
            const z = (i * TAU) / n + (lop ? 0.4 : 0) + t * 0.5;
            const R = (lop ? 18 : 33) * open;
            const H = (lop ? 30 : 15) * open;
            let px = x;
            let py = y;
            for (let j = 1; j <= 5; j++) {
              const u = j / 5;
              const X = x + Math.cos(z) * R * u;
              const Y = y + Math.sin(z) * R * 0.62 * u - H * Math.sin(u * 1.9);
              gfx.line(1, lop ? '#ffd98a' : '#ff7a3a', px, py, X, Y, (7 - Math.abs(j - 2.6) * 1.7) * k, 0.85 * k);
              gfx.line(1, '#fff2c8', px, py, X, Y, 1.2 * k, 0.6 * k);
              px = X;
              py = Y;
            }
          }
        }
        gfx.glow(x, y - 12, 34, '#ffb050', 0.75 * k);
        gfx.light(x, y - 8, 120, '#ff8a3a', 1.1 * k);
      },
    });
    later(0.14, () => {
      area(x, y, 40, v, 'hoa', { knockback: 30 });
      burstFx(x, y - 10, 24, 'hoa', 0.8);
      addSparks(x, y - 8, '#ffb050', 16, 130, { up: 80 });
    });
    playSound('fireball', 1.2, 0.3);
  },

  huyen_giap(v) {
    const p = game.p;
    const c = color('bang');
    const L = 0.95;
    addShield(p.max * 0.08, 5);
    let out = false;
    addFx({
      l: L,
      up() {
        if (!out && this.t > 0.4) {
          out = true;
          area(p.x, p.y, 62, v, 'bang', { knockback: 150, stun: 0.25 });
          ringFx(p.x, p.y, 70, '#eafcff', 0.4, 0);
          playVfx('song_chan', p.x, p.y, { el: 'bang', rad: 70, v: 1.5, d: GROUND_D });
          shakeScreen(4);
          playSound('parry', 0.6, 0.5);
        }
      },
      draw() {
        const t = this.t;
        const k = Math.min(1, t * 8) * clamp((L - t) * 5, 0, 1);
        const R = t < 0.4 ? 25 : 25 + (t - 0.4) * 100;
        for (let i = 0; i < 4; i++) {
          const z = Math.PI / 4 + (i * TAU) / 4;
          const X = p.x + Math.cos(z) * R;
          const Y = p.y - 16 + Math.sin(z) * R * 0.62;
          const front = Math.sin(z) > 0;
          // tấm khiên hình lục giác dẹt, viền sáng, gân chữ thập
          const w = 12 * k;
          const h = 19 * k;
          const pts: [number, number][] = [
            [0, -h],
            [w, -h * 0.55],
            [w, h * 0.45],
            [0, h],
            [-w, h * 0.45],
            [-w, -h * 0.55],
          ];
          gfx.ell(1, front ? '#8fdcf4' : '#4f9fc4', X, Y, w * 0.95, h * 0.88, 0.42 * k);
          pts.forEach(([a, b], j) => {
            const [a2, b2] = pts[(j + 1) % 6];
            gfx.line(1, '#eafcff', X + a, Y + b, X + a2, Y + b2, 2.6, 0.95 * k);
          });
          gfx.line(1, c, X, Y - h * 0.8, X, Y + h * 0.8, 1.6, 0.8 * k);
          gfx.line(1, c, X - w * 0.8, Y - 2, X + w * 0.8, Y - 2, 1.6, 0.8 * k);
          gfx.glow(X, Y, 16, c, 0.4 * k);
        }
        gfx.light(p.x, p.y - 8, 90, c, 0.7 * k);
      },
    });
    playSound('freeze', 0.9, 0.3);
  },

  la_han(v) {
    const p = game.p;
    const L = 2;
    addShield(p.max * 0.06, L);
    let m = 0;
    addFx({
      l: L,
      up() {
        if (this.t > 0.18 + m * 0.6 && m < 3) {
          m++;
          area(p.x, p.y, 58, v / 3, 'kim', { knockback: 50 });
          addFx({
            lay: 0,
            l: 0.6,
            draw() {
              const u = this.t / 0.6;
              for (let i = 0; i < 3; i++) {
                const r = 20 + u * 52 - i * 7;
                if (r > 8) {
                  gfx.ring(0, i ? '#e8b830' : '#fff0b8', p.x, p.y, r, r * 0.66, 3 - i, (1 - u) * (0.9 - i * 0.2));
                }
              }
            },
          });
          shakeScreen(2);
          playSound('parry', 0.42 + m * 0.03, 0.5);
        }
      },
      draw() {
        const t = this.t;
        const k = Math.min(1, t * 9) * clamp((L - t) * 4, 0, 1);
        const lac = Math.sin(t * 26) * 1.5 * Math.max(0, 1 - ((t - 0.18 + 6) % 0.6) * 4);
        const x = p.x + lac;
        const y = p.y + 5 - (1 - Math.min(1, t * 9)) * 60;
        // chuông úp: thân loe dần xuống miệng, hai đai, núm ở đỉnh
        const rong = (u: number) => 9 + 15 * Math.sin(Math.min(1, u * 1.15) * 1.35) + (u > 0.85 ? (u - 0.85) * 26 : 0);
        for (let i = 0; i <= 14; i++) {
          const u = i / 14;
          const w = rong(u);
          const Y = y - 52 + u * 52;
          gfx.ring(
            1,
            i == 4 || i == 10 || i == 14 ? '#fff0b8' : '#e8b830',
            x,
            Y,
            w,
            w * 0.3,
            i == 14 ? 3 : 1.6,
            (0.28 + (i % 5 == 4 ? 0.5 : 0)) * k,
          );
        }
        for (const s of [-1, 1]) {
          for (let i = 0; i < 14; i++) {
            const a = i / 14;
            const b = (i + 1) / 14;
            gfx.line(1, '#ffe08a', x + s * rong(a), y - 52 + a * 52, x + s * rong(b), y - 52 + b * 52, 2.4, 0.9 * k);
          }
        }
        gfx.ring(1, '#fff0b8', x, y - 58, 4, 5, 2.4, 0.9 * k);
        gfx.glow(x, y - 26, 34, '#e8b830', 0.35 * k);
        gfx.light(x, y - 20, 100, '#ffd86a', 0.8 * k);
      },
    });
  },

  // ===== U Nguyên =====
  mi_anh(v, q) {
    const p = game.p;
    const L = 0.75;
    const c = '#ff8a5a';
    const back = q.a + Math.PI;
    // chín đuôi lửa xòe sau lưng
    addFx({
      l: L,
      draw() {
        const t = this.t;
        const k = env(t, L, 8, 4);
        for (let i = 0; i < 9; i++) {
          const z = back + (i - 4) * 0.27 * k;
          let px = p.x;
          let py = p.y - 10;
          for (let j = 1; j <= 7; j++) {
            const u = j / 7;
            const w = z + Math.sin(t * 9 + i + u * 3) * 0.16 * u;
            const X = p.x + Math.cos(w) * 44 * u * k;
            const Y = p.y - 10 + Math.sin(w) * 34 * u * k - 12 * u * u;
            gfx.line(1, j > 5 ? '#fff0d8' : i % 2 ? '#ff6f9f' : c, px, py, X, Y, (1.6 + 5.4 * Math.sin(u * 2.5)) * k, 0.72 * k);
            px = X;
            py = Y;
          }
        }
        gfx.light(p.x, p.y - 10, 90, c, 0.9 * k);
      },
    });
    const list = near(p, 190, 5);
    for (let i = 0; i < 5; i++) {
      later(0.12 + i * 0.05, () => {
        const f = list[i % Math.max(1, list.length)];
        const z = f ? angleTo(p, f) : back + (i - 2) * 0.5;
        shot({
          x: p.x + Math.cos(back + (i - 2) * 0.5) * 30,
          y: p.y - 14 + Math.sin(back + (i - 2) * 0.5) * 22,
          a: z + rand(-0.4, 0.4),
          v: 230,
          l: 1.2,
          co: v,
          el: 'hoa',
          k: 'orb',
          home: 10,
          hd: 0.06,
          r: 8,
          c: i % 2 ? '#ff6f9f' : c,
        });
      });
    }
    playSound('fireball', 1.5, 0.3);
  },

  giao_long(v, q) {
    const { x: x0, y: y0 } = game.p;
    const ca = Math.cos(q.a);
    const sa = Math.sin(q.a);
    const c = color('thuy');
    const L = 0.95;
    const far = 190;
    const seen = new Set<Foe>();
    const at = (d: number, t: number): [number, number, number] => {
      const w = Math.sin(d * 0.045 - t * 3) * 15;
      return [x0 + ca * d - sa * w, y0 + sa * d + ca * w, 8 + Math.abs(Math.sin(d * 0.03 - t * 2)) * 16];
    };
    addFx({
      l: L,
      up() {
        const d = (this.t / 0.72) * far;
        const [x, y] = at(Math.min(far, d), this.t);
        for (const e of foesIn(x, y, 27)) {
          if (!seen.has(e)) {
            seen.add(e);
            hurt(e, v, 'thuy', { a: q.a, knockback: 110, stun: 0.2 });
            burstFx(e.x, e.y - BODY_Y, 16, 'thuy', 0.7);
          }
        }
        if (rand() < 0.5) {
          addSparks(x, y, '#dff3ff', 2, 60, { up: 60, g: 240 });
        }
      },
      draw() {
        const t = this.t;
        const k = clamp((L - t) * 5, 0, 1);
        const dau = (t / 0.72) * far;
        // thân rồng: đốt nhỏ dần về đuôi, bụng sáng, vây lưng
        for (let i = 17; i >= 0; i--) {
          const d = Math.min(far, dau) - i * 7;
          if (d < 0) {
            continue;
          }
          const [x, y, h] = at(d, t);
          const r = i ? 11 - i * 0.5 : 12;
          gfx.ell(0, '#0c2c50', x, y, r, r * 0.5, 0.28 * k);
          gfx.ell(1, i % 2 ? c : '#2f6fc8', x, y - h, r, r * 0.86, 0.85 * k);
          gfx.ell(1, '#d6f0ff', x, y - h + r * 0.35, r * 0.55, r * 0.3, 0.7 * k);
          if (i && i % 2 == 0) {
            gfx.line(1, '#d6f0ff', x, y - h - r * 0.7, x - ca * 6, y - h - r * 0.7 - 7, 2, 0.8 * k);
          }
        }
        const [x, y, h] = at(Math.min(far, dau), t);
        const Y = y - h;
        gfx.ell(1, '#eaf8ff', x + ca * 11, Y + sa * 8, 8, 6, 0.95 * k);
        for (const s of [-1, 1]) {
          // sừng, râu, mắt
          gfx.line(1, '#fff0c0', x - sa * 6 * s, Y - 7, x - ca * 15 - sa * 10 * s, Y - 20, 3, 0.95 * k);
          gfx.line(
            1,
            '#a9e0ff',
            x + ca * 14 - sa * 5 * s,
            Y + sa * 10 + 2,
            x - ca * 4 - sa * 20 * s,
            Y + 8 + Math.sin(t * 14) * 3,
            1.8,
            0.85 * k,
          );
          gfx.glow(x + ca * 5 - sa * 5 * s, Y - 3, 5, '#fff6a0', 0.95 * k);
        }
        gfx.glow(x, Y, 26, c, 0.55 * k);
        gfx.light(x, Y, 120, '#6fc4ff', 1 * k);
      },
      end() {
        const [x, y] = at(far, this.t);
        burstFx(x, y - 6, 28, 'thuy');
        ringFx(x, y, 34, '#dff3ff', 0.4, 0);
      },
    });
    playSound('magic_hit', 0.8, 0.5);
  },

  van_yeu(v, q) {
    const { x: x0, y: y0 } = game.p;
    const ca = Math.cos(q.a);
    const sa = Math.sin(q.a);
    const L = 0.95;
    const left = ca < 0;
    const seen = new Set<Foe>();
    const herd: [string, number, number, number][] = [
      ['m/soi_dau_dan', 0, 0, 0.9],
      ['m/wolf', -20, -20, 1],
      ['m/fox', -18, 21, 1.05],
      ['m/boar', -44, -9, 1],
      ['m/wolf', -50, 14, 0.95],
      ['m/fox', -72, -24, 1],
      ['m/boar', -76, 6, 0.95],
    ];
    // cuộn tranh mở ra sau lưng, bầy thú mực chạy băng qua
    addFx({
      l: L,
      up() {
        const d = this.t * 270 - 20;
        if (d > 200) {
          return;
        }
        for (const e of foesIn(x0 + ca * d, y0 + sa * d, 34)) {
          if (!seen.has(e)) {
            seen.add(e);
            hurt(e, v, null, { a: q.a, knockback: 70, stun: 0.2 });
            dustFx(e.x, e.y, 6);
          }
        }
      },
      draw() {
        const t = this.t;
        const k = env(t, L, 8, 5);
        const bx = x0 - ca * 26;
        const by = y0 - sa * 20 - 22;
        const w = 25 * Math.min(1, t * 5);
        gfx.line(1, '#c9a86a', bx - w, by, bx + w, by, 36, 0.75 * k);
        gfx.line(1, '#f3e7c8', bx - w, by, bx + w, by, 30, 0.8 * k);
        gfx.line(1, '#8a5a2c', bx - w, by - 20, bx - w, by + 20, 4, 0.95 * k);
        gfx.line(1, '#8a5a2c', bx + w, by - 20, bx + w, by + 20, 4, 0.95 * k);
        for (const [f, back, side, s] of herd) {
          const d = t * 270 - 20 + back;
          if (d < -14 || d > 215) {
            continue;
          }
          const X = x0 + ca * d - sa * side;
          const Y = y0 + sa * d + ca * side * 0.8;
          const a = k * clamp((215 - d) / 50, 0, 1) * Math.min(1, (d + 14) / 20);
          const fr = `${f}/${Math.floor(t * 12 + side) & 3}`;
          const hop = Math.abs(Math.sin(t * 13 + side)) * 7;
          drawSprite(fr, X - ca * 5, Y - sa * 5, {
            fx: left,
            s: s * 1.06,
            a: a * 0.5,
            fill: '#e8c060',
            z: hop,
            d: DEPTH_TOP + 4,
          });
          drawSprite(fr, X, Y, { fx: left, s, a: a * 0.94, fill: '#1c2436', z: hop, d: DEPTH_TOP + 5 });
          gfx.glow(X + ca * 10, Y - 17 - hop / 2, 5, '#ffd86a', 0.9 * a);
          gfx.line(0, '#1c2436', X - ca * 34, Y - sa * 34, X, Y, 5, 0.35 * a);
        }
        gfx.light(x0 + ca * t * 200, y0 + sa * t * 200, 100, '#e8c060', 0.6 * k);
      },
    });
    playSound('boss_roar', 0.8, 0.5);
    later(0.15, () => shakeScreen(3));
  },

  quy_tuc(v) {
    const p = game.p;
    if (!foesIn(p.x, p.y, 100).length) {
      return false;
    }
    const { x, y } = p;
    const c = color('thuy');
    const L = 1.1;
    const six = (cx: number, cy: number, r: number, w: number, a: number, col: string) => {
      for (let i = 0; i < 6; i++) {
        const z = (i * TAU) / 6;
        const z2 = ((i + 1) * TAU) / 6;
        gfx.line(
          0,
          col,
          cx + Math.cos(z) * r,
          cy + Math.sin(z) * r * 0.66,
          cx + Math.cos(z2) * r,
          cy + Math.sin(z2) * r * 0.66,
          w,
          a,
        );
      }
    };
    addFx({
      lay: 0,
      l: L,
      draw() {
        const t = this.t;
        const k = env(t, L, 7, 3);
        const s = Math.min(1, t * 4.5);
        gfx.ell(0, '#1f5f9f', x, y, 64 * s, 43 * s, 0.3 * k);
        gfx.ring(0, '#d6f0ff', x, y, 66 * s, 44 * s, 3, 0.75 * k);
        // vân mai rùa: ô giữa và sáu ô quanh
        six(x, y, 21 * s, 2.6, 0.95 * k, '#eaf8ff');
        for (let i = 0; i < 6; i++) {
          const z = (i * TAU) / 6 + TAU / 12;
          six(x + Math.cos(z) * 36.5 * s, y + Math.sin(z) * 36.5 * 0.66 * s, 21 * s, 2, 0.75 * k, c);
          gfx.glow(x + Math.cos(z) * 36.5 * s, y + Math.sin(z) * 24 * s, 12, c, 0.45 * k);
        }
        gfx.light(x, y - 6, 110, '#6fc4ff', 0.7 * k);
      },
    });
    later(0.16, () => {
      area(x, y, 60, v, 'thuy', { knockback: 60 });
      healHero(game.p.max * 0.02);
      playVfx('no_thuy', x, y, { el: 'thuy', rad: 44, a: 0.7 });
    });
    playSound('magic_hit', 0.6, 0.35);
  },
};
