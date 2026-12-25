// Vũ kỹ trấn phái cho trượng (T47, docs/52): Phàm Ẩn, Quy tộc, Hỏa Minh, Đan Cốc, Bách Linh.
import type { Foe, SkillCast } from '../types';
import { elementVerb } from '../combat/element-verbs';
import { boomFx, burstFx, dustFx, pillarFx, ringFx } from '../combat/fx';
import { addSeal, ensureSeals, sealCount } from '../combat/seals';
import { GROUND_D, playVfx } from '../combat/vfx';
import { playSound } from '../core/audio';
import { addShield, healHero, hitArea, hitFoe } from '../core/damage';
import { addFx, addSparks, later, shakeScreen } from '../core/effects';
import { nearestFoe } from '../core/foes';
import { TAU, angleTo, clamp, rand } from '../core/math';
import { game } from '../core/state';
import { DEPTH_TOP, OAnh, drawSprite, gfx, net as hdNet } from '../render/view';
import { AS_SKILL, fallFx, foesIn } from './shared';
import { bongBinh, danhMoi, env, net, type XY } from './tran-phai-chung';

export const TRAN_PHAI_TRUONG: Record<string, SkillCast> = {
  // Phàm Ẩn Tự: chuông vàng úp xuống bầy quái, ngân ba tiếng, người niệm được khiên
  truong_pa(el, c, a, T) {
    ensureSeals('truong', 1, T);
    const p = game.p;
    const n = sealCount('truong');
    const { x, y } = T;
    const ROI = 0.36;
    const L = 1.95;
    const NGAN = [0.62, 0.98, 1.36];
    playSound('portal', 1.2, 0.45);
    addShield(p.max * 0.05, 4);
    addFx({
      l: L,
      draw() {
        const u = clamp(this.t / ROI, 0, 1);
        const k = clamp((L - this.t) * 4, 0, 1) * Math.min(1, this.t * 6);
        const h = 190 * (1 - u * u);
        let lac = 0;
        for (const t of NGAN) {
          const d = this.t - t;
          lac += d > 0 ? Math.sin(d * 34) * Math.exp(-d * 7) * 0.13 : 0;
        }
        gfx.ell(0, '#000000', x, y, 44 * u, 27 * u, 0.4 * u * k);
        gfx.ring(0, c, x, y, 56 * u, 38 * u, 2.4, 0.8 * k);
        if (hdNet.bat()) {
          hdNet.tran(x, y, 60 * u, this.t / L, { el: 'kim', el2: el, alpha: 0.9 * k });
          hdNet.anh(OAnh.BAT_QUAI, x, y, 64 * u, this.t / L, { el: 'kim', det: 0.7, alpha: 0.62 * k, nhuom: 0.2 });
        }
        // vạt sáng kinh văn chảy quanh thân chuông
        drawSprite('i/bell', x, y - 26, { s: 5.2, r: lac, z: h, a: 0.96 * k, d: DEPTH_TOP + 5 });
        drawSprite('i/bell', x, y - 26, {
          s: 5.2,
          r: lac,
          z: h,
          a: (0.16 + Math.abs(lac) * 2.4) * k,
          fill: c,
          add: 1,
          d: DEPTH_TOP + 6,
        });
        for (let i = 0; i < 8 && u >= 1; i++) {
          const z = this.t * 2 + (i * TAU) / 8;
          const sau = Math.sin(z) < 0;
          drawSprite('px', x + Math.cos(z) * 44, y - 24 + Math.sin(z) * 13, {
            sx: 2.2,
            sy: 3.6,
            t: i % 2 ? '#ffffff' : '#ffe08a',
            a: 0.9 * k,
            d: DEPTH_TOP + (sau ? 4 : 8),
          });
        }
        gfx.light(x, y - 24, 140, '#ffe08a', 0.9 * k);
      },
    });
    later(ROI, () => {
      hitArea(x, y, 48, 2.4 + 0.12 * n, el, { sk: 1, stun: 0.8, knockback: 0 });
      boomFx(x, y, 40, el);
      dustFx(x, y, 12);
      shakeScreen(9);
      game.stop = 0.05;
      playSound('hit_heavy', 0.5, 0.7);
    });
    NGAN.forEach((t, i) =>
      later(t, () => {
        const R = 58 + i * 20;
        for (let j = 0; j < 3; j++) {
          later(j * 0.06, () => ringFx(x, y, R - j * 13, j % 2 ? '#ffffff' : '#ffe08a', 0.42, j % 2));
        }
        ringFx(x, y - 24, R * 0.8, c, 0.36);
        hitArea(x, y, R + 4, 0.98 + 0.16 * i + 0.05 * n, el, { sk: 1, stun: 0.25, knockback: 20 });
        playSound('parry', 0.42 - i * 0.04, 0.7);
        shakeScreen(5 + i);
        if (i == 2) {
          elementVerb(el, { t: 'ring', x, y, a, r: 44, w: 'truong' }, foesIn(x, y, 66));
          addSeal('truong', x, y);
        }
      }),
    );
  },

  // Quy tộc: mai rùa lớn dựng quanh người đỡ đòn, rồi lật biển đẩy hết ra ngoài
  truong_qt(el, c, a, T) {
    ensureSeals('truong', 1, T);
    const p = game.p;
    const n = sealCount('truong');
    const DO = 0.95;
    playSound('magic_cast', 0.55, 0.55);
    addShield(p.max * 0.07, 5);
    addFx({
      l: DO,
      draw() {
        const u = clamp(this.t / 0.2, 0, 1);
        const k = env(this.t, DO, 8, 7);
        const R = 42 * u;
        const { x, y } = p;
        gfx.ell(0, c, x, y + 2, R * 1.12, R * 0.74, 0.3 * k);
        // vòm mai: ba tầng vân lục giác, tầng trên nhỏ dần
        gfx.ell(1, c, x, y - 18, R, R * 0.86, 0.2 * k);
        gfx.ring(1, '#ffffff', x, y - 18, R, R * 0.86, 2.4, 0.85 * k);
        gfx.ring(1, c, x, y - 18, R * 0.95, R * 0.8, 3.4, 0.7 * k);
        const LG = (X: number, Y: number, r: number, o: number) => {
          for (let i = 0; i < 6; i++) {
            const z = (i * TAU) / 6 + 0.52;
            const w = z + TAU / 6;
            gfx.line(
              1,
              i % 2 ? '#ffffff' : c,
              X + Math.cos(z) * r,
              Y + Math.sin(z) * r * 0.86,
              X + Math.cos(w) * r,
              Y + Math.sin(w) * r * 0.86,
              2,
              o * k,
            );
          }
        };
        LG(x, y - 20, R * 0.36, 0.95);
        for (let i = 0; i < 6; i++) {
          const z = (i * TAU) / 6;
          LG(x + Math.cos(z) * R * 0.63, y - 20 + Math.sin(z) * R * 0.54, R * 0.33, 0.55 + 0.4 * Math.sin(this.t * 12 + i));
        }
        gfx.light(x, y - 16, 120, c, 0.9 * k);
      },
    });
    for (let i = 0; i < 2; i++) {
      later(0.3 + i * 0.3, () => {
        for (const e of foesIn(p.x, p.y, 58)) {
          hitFoe(e, 0.9 + 0.04 * n, el, { sk: 1, a: angleTo(p, e), knockback: 90, stun: 0.2 });
        }
        ringFx(p.x, p.y, 58, i ? '#ffffff' : c, 0.35);
        playSound('parry', 0.8, 0.4);
      });
    }
    later(DO, () => {
      const { x, y } = p;
      const trai = Math.cos(a) < 0;
      playSound('explosion', 0.6, 0.6);
      shakeScreen(9);
      addFx({
        l: 0.7,
        draw() {
          const k = env(this.t, 0.7, 9, 4);
          drawSprite('b/quy/2', x, y + 10, { s: 1.5, fx: trai, t: c, a: 0.8 * k, d: DEPTH_TOP + 3 });
          drawSprite('b/quy/2', x, y + 10, { s: 1.5, fx: trai, fill: '#ffffff', add: 1, a: 0.14 * k, d: DEPTH_TOP + 4 });
        },
      });
      for (let w = 0; w < 3; w++) {
        later(w * 0.17, () => {
          const da = new Set<Foe>();
          const D = 0.5;
          const XA = 96 + w * 18;
          addFx({
            l: D,
            up() {
              const r = 18 + (this.t / D) * XA;
              for (const e of foesIn(x, y, r)) {
                danhMoi([e], da, 1.15 + w * 0.37 + 0.05 * n, el, {
                  a: angleTo({ x, y }, e),
                  knockback: 80 + w * 40,
                  stun: w == 2 ? 0.5 : 0.1,
                });
              }
            },
            draw() {
              const u = this.t / D;
              const k = clamp((1 - u) * 4, 0, 1);
              const r = 18 + u * XA;
              const h = (15 + w * 5) * Math.sin(Math.min(1, u * 1.2) * Math.PI);
              for (let i = 0; i < 26; i++) {
                const z = (i * TAU) / 26;
                const X = x + Math.cos(z) * r;
                const Y = y + Math.sin(z) * r * 0.68;
                const q = h * (0.75 + 0.25 * Math.sin(i * 2.6 + this.t * 20));
                gfx.line(1, c, X - Math.cos(z) * 7, Y, X, Y - q, 9, 0.5 * k);
                gfx.line(1, '#ffffff', X, Y - q * 0.7, X + Math.cos(z) * 4, Y - q - 2, 3, 0.8 * k);
              }
              gfx.ring(0, c, x, y, r * 0.86, r * 0.58, 4, 0.5 * k);
              gfx.light(x, y, r + 60, c, 0.7 * k);
            },
          });
          playSound('magic_hit', 0.7 + w * 0.1, 0.35);
          shakeScreen(5 + w * 2);
          if (w == 2) {
            elementVerb(el, { t: 'ring', x, y, a, r: 74, w: 'truong' }, foesIn(x, y, 100));
            addSeal('truong', T.x, T.y);
          }
        });
      }
    });
  },

  // Hỏa Minh Giáo: bảy ngọn đèn thắp lần lượt theo hình sao Bắc Đẩu, đủ bảy đèn thì lửa đổ về giữa
  truong_dt(el, c, a, T) {
    ensureSeals('truong', 1, T);
    const n = sealCount('truong');
    const { x, y } = T;
    const L = 2;
    const R = 62;
    const NO = 1.5;
    const den = (i: number): XY => [
      x + Math.cos(-Math.PI / 2 + (i * TAU) / 7) * R,
      y + Math.sin(-Math.PI / 2 + (i * TAU) / 7) * R * 0.68,
    ];
    playSound('portal', 1.3, 0.4);
    addFx({
      l: L,
      draw() {
        const k = env(this.t, L, 6, 5);
        const chum = clamp((this.t - NO + 0.18) / 0.18, 0, 1);
        gfx.ell(0, c, x, y, R * 1.14, R * 0.78, 0.13 * k);
        gfx.ring(0, c, x, y, R * 1.14, R * 0.78, 2.2, 0.75 * k);
        for (let i = 0; i < 7; i++) {
          const [X0, Y0] = den(i);
          const X = X0 + (x - X0) * chum;
          const Y = Y0 + (y - Y0) * chum;
          const sang = this.t > 0.2 + i * 0.15;
          const h = 24 + Math.sin(this.t * 3 + i) * 3;
          // dây lửa nối đèn đã thắp với đèn kế tiếp, dệt thành sao bảy cánh dưới đất
          if (sang) {
            const [X1, Y1] = den((i + 3) % 7);
            gfx.line(0, c, X0, Y0, X1, Y1, 2.4, 0.7 * k);
            gfx.line(0, '#fff0c0', X0, Y0, X1, Y1, 1, 0.7 * k);
            gfx.ell(0, c, X, Y, 15, 9, 0.4 * k);
          }
          gfx.line(1, '#3a2418', X, Y, X, Y - h + 6, 1.6, 0.7 * k);
          drawSprite('p/den_troi', X, Y - h, { s: 1.25, t: sang ? '#ffffff' : '#6a5a5a', a: k, d: DEPTH_TOP + 6 });
          if (sang) {
            drawSprite('nt/lua/' + (Math.floor(this.t * 10 + i) % 3), X, Y - h - 13, {
              s: 1.35,
              t: '#ffffff',
              a: k,
              d: DEPTH_TOP + 7,
            });
            gfx.glow(X, Y - h, 24, c, 0.65 * k);
          }
        }
        gfx.light(x, y - 10, 130, c, 0.8 * k);
      },
    });
    for (let i = 0; i < 7; i++) {
      later(0.2 + i * 0.15, () => {
        const [X, Y] = den(i);
        const e = nearestFoe({ x: X + (x - X) * 0.5, y: Y + (y - Y) * 0.5 }, 74);
        const q = e ?? { x, y };
        playSound('fireball', 1.2 + i * 0.05, 0.25);
        addFx({
          l: 0.3,
          draw() {
            const u = clamp(this.t / 0.12, 0, 1);
            const k = clamp((0.3 - this.t) * 7, 0, 1);
            const P: XY[] = [0, 0.25, 0.5, 0.75, 1].map((w) => {
              const s = w * u;
              return [X + (q.x - X) * s, Y - 26 + (q.y - 8 - Y + 26) * s + Math.sin(w * 9 + this.t * 30) * 3] as const;
            });
            net(1, c, P, 12 * k, 0.7 * k);
            net(1, '#fff0c0', P, 4.5 * k, 0.95 * k);
          },
        });
        hitArea(q.x, q.y, 34, 0.57 + 0.027 * n, el, { sk: 1, stun: 0.08 });
        burstFx(q.x, q.y - 8, 17, el, 0.9);
      });
    }
    later(NO, () => {
      boomFx(x, y, 58, el);
      pillarFx(x, y, el, 1.6);
      if (hdNet.bat()) {
        addFx({
          l: 0.82,
          draw() {
            const u = this.t / 0.82;
            hdNet.anh(OAnh.PHUONG, x, y - 36, 92, u, { el: 'hoa', alpha: 0.94, nhuom: 0.14 });
            hdNet.tran(x, y, 82, u, { el: 'hoa', alpha: 0.7 });
          },
        });
      }
      ringFx(x, y, 88, '#fff0c0', 0.45, 0);
      playVfx('song_chan', x, y, { el, rad: 76, v: 1.2, d: GROUND_D + 2 });
      hitArea(x, y, R + 6, 2 + 0.14 * n, el, { sk: 1, stun: 0.5 });
      elementVerb(el, { t: 'ring', x, y, a, r: 44, w: 'truong' }, foesIn(x, y, 64));
      addSeal('truong', x, y);
      shakeScreen(10);
      game.stop = 0.05;
      playSound('explosion', 0.85, 0.6);
    });
  },

  // Đan Cốc: đỉnh lớn chụp xuống nung cả bầy, nắp bật thì đan bay ra, một viên về tay người
  truong_dc(el, c, a, T) {
    ensureSeals('truong', 1, T);
    const p = game.p;
    const n = sealCount('truong');
    const { x, y } = T;
    const ROI = 0.34;
    const BAT = 1.45;
    const L = 2;
    let m = 0;
    playSound('portal', 0.9, 0.45);
    addFx({
      l: L,
      up() {
        if (this.t > ROI + 0.12 + m * 0.18 && m < 5) {
          m++;
          hitArea(x, y, 56, 0.45 + 0.019 * n, el, { sk: 1, knockback: 0 });
          for (const e of foesIn(x, y, 56)) {
            e.burn = Math.max(e.burn, 1);
          }
          playSound('fireball', 0.7 + m * 0.08, 0.25);
        }
      },
      draw() {
        const u = clamp(this.t / ROI, 0, 1);
        const k = clamp((L - this.t) * 4, 0, 1) * Math.min(1, this.t * 7);
        const rung = this.t > ROI && this.t < BAT ? Math.sin(this.t * 60) * 1.4 * ((this.t - ROI) / (BAT - ROI)) : 0;
        gfx.ell(0, '#000000', x, y, 52 * u, 30 * u, 0.4 * u * k);
        gfx.ring(0, c, x, y, 62 * u, 42 * u, 2.4, 0.8 * k);
        // lửa liếm quanh chân đỉnh
        for (let i = 0; i < 11 && u >= 1; i++) {
          const z = (i * TAU) / 11;
          const X = x + Math.cos(z) * 46;
          const Y = y + Math.sin(z) * 25;
          const h = 1.5 + 0.7 * Math.sin(this.t * 12 + i * 2);
          drawSprite('nt/lua/' + (Math.floor(this.t * 11 + i) % 3), X, Y - 8, {
            s: h,
            t: '#ffffff',
            a: 0.95 * k,
            d: DEPTH_TOP + (Math.sin(z) > 0 ? 8 : 3),
          });
          gfx.glow(X, Y - 8, 18, c, 0.5 * k);
        }
        drawSprite('p/tripod', x + rung, y + 14, { s: 1.9, z: 190 * (1 - u * u), a: 0.97 * k, d: DEPTH_TOP + 5 });
        if (u >= 1) {
          const nong = clamp((this.t - ROI) / (BAT - ROI), 0, 1);
          drawSprite('p/tripod', x + rung, y + 14, { s: 1.9, fill: c, add: 1, a: 0.42 * nong * k, d: DEPTH_TOP + 6 });
          gfx.ell(1, '#fff0c0', x + rung, y - 44, 24, 7, nong * k);
          gfx.glow(x, y - 50, 40, c, nong * 0.8 * k);
        }
        gfx.light(x, y - 20, 150, c, k);
      },
    });
    later(ROI, () => {
      hitArea(x, y, 52, 1.15 + 0.06 * n, el, { sk: 1, stun: 0.6, knockback: 0 });
      dustFx(x, y, 12);
      shakeScreen(9);
      playSound('hit_heavy', 0.6, 0.65);
    });
    later(BAT, () => {
      boomFx(x, y, 56, el);
      pillarFx(x, y - 20, el, 1.6);
      if (hdNet.bat()) {
        addFx({
          l: 0.75,
          draw() {
            const u = this.t / 0.75;
            hdNet.anh(OAnh.PHUONG, x, y - 42, 82, u, { el, alpha: 0.85, nhuom: 0.22 });
          },
        });
      }
      ringFx(x, y, 84, '#fff0c0', 0.42, 0);
      hitArea(x, y, 62, 1.65 + 0.11 * n, el, { sk: 1, stun: 0.4 });
      elementVerb(el, { t: 'ring', x, y, a, r: 42, w: 'truong', sm: 1 }, foesIn(x, y, 60));
      addSeal('truong', x, y);
      shakeScreen(10);
      game.stop = 0.05;
      playSound('explosion', 0.9, 0.6);
      // sáu viên nổ vào quái, viên thứ bảy bay về hồi sinh lực
      for (let i = 0; i < 7; i++) {
        const ve = i == 6;
        const z = (i * TAU) / 6 + 0.4;
        const e = ve ? null : nearestFoe({ x: x + Math.cos(z) * 50, y: y + Math.sin(z) * 34 }, 60);
        const D = 0.42 + (i % 3) * 0.05;
        const X = e ? e.x : x + Math.cos(z) * 62;
        const Y = e ? e.y : y + Math.sin(z) * 42;
        addFx({
          l: D,
          draw() {
            const u = this.t / D;
            const tx = ve ? p.x : X;
            const ty = ve ? p.y - 12 : Y;
            const bx = x + (tx - x) * u;
            const by = y - 48 + (ty - y + 48) * u - Math.sin(u * Math.PI) * 46;
            gfx.glow(bx, by, 15, ve ? '#a8f0c0' : c, 0.8);
            gfx.ell(1, ve ? '#5fd49a' : '#d8502a', bx, by, 4.6, 4.4, 1);
            gfx.ell(1, '#ffffff', bx - 1.4, by - 1.6, 1.5, 1.3, 0.9);
          },
          end() {
            if (ve) {
              healHero(p.max * 0.05);
              ringFx(p.x, p.y, 24, '#a8f0c0', 0.35);
            } else {
              hitArea(X, Y, 28, 0.32 + 0.015 * n, el, AS_SKILL);
              burstFx(X, Y - 6, 18, el, 0.9);
            }
          },
        });
      }
    });
  },

  // Bách Linh Học Phủ: bút lớn viết một nét thảo lên mặt đất, mực khô thì cả nét bừng sáng
  truong_bl(el, c, a, T) {
    ensureSeals('truong', 1, T);
    const n = sealCount('truong');
    const { x, y } = T;
    const VIET = 1.05;
    const L = 1.95;
    /** Nét chữ: vòng lên, lượn sang, hất về; u từ 0 tới 1 */
    const chu = (u: number): XY => {
      const z = u * TAU * 1.35 + 2.2;
      const r = 1 - 0.3 * Math.cos(u * 5);
      return [x + Math.cos(z) * 62 * r + (u - 0.5) * 34, y + Math.sin(z * 1.55) * 40 * r];
    };
    const N = 34;
    const P = Array.from({ length: N + 1 }, (_, i) => chu(i / N));
    /** Nét đậm nhạt theo nhịp ấn bút */
    const dam = (i: number) => 6 + 7.5 * Math.abs(Math.sin(i * 0.33 + 0.5));
    let m = 0;
    playSound('magic_cast', 0.9, 0.45);
    addFx({
      lay: 0,
      l: L,
      up() {
        while (m <= N && this.t > (m / N) * VIET) {
          const [X, Y] = P[m];
          if (m % 4 == 0) {
            hitArea(X, Y, 32, 0.6 + 0.026 * n, el, { sk: 1, knockback: 0 });
            for (const e of foesIn(X, Y, 30)) {
              e.slow = Math.max(e.slow, 1.2);
            }
            if (m % 8 == 0) {
              playSound('swing', 0.9 + (m / N) * 0.5, 0.25);
            }
          }
          m++;
        }
      },
      draw() {
        const k = clamp((L - this.t) * 4, 0, 1);
        const kho = clamp((this.t - VIET - 0.2) / 0.3, 0, 1);
        const co = Math.min(N, (this.t / VIET) * N);
        for (let i = 1; i <= co; i++) {
          gfx.line(0, c, ...P[i - 1], ...P[i], dam(i) + 6, (0.3 + 0.5 * kho) * k);
        }
        for (let i = 1; i <= co; i++) {
          gfx.line(0, '#0c0a14', ...P[i - 1], ...P[i], dam(i), 0.92 * k * (1 - kho * 0.7));
          if (kho > 0) {
            gfx.line(1, '#ffffff', ...P[i - 1], ...P[i], dam(i) * 0.4, kho * k);
          }
        }
        // vài giọt mực văng
        for (let i = 3; i < co; i += 6) {
          const [X, Y] = P[i];
          gfx.ell(0, '#0c0a14', X + ((i * 7) % 19) - 9, Y + ((i * 5) % 15) - 7, 2.8, 2, 0.8 * k * (1 - kho));
        }
        if (this.t < VIET + 0.16) {
          const u = Math.min(1, this.t / VIET);
          const [X, Y] = chu(u);
          const ra = clamp((VIET + 0.16 - this.t) * 7, 0, 1);
          // bút dựng chéo, ngòi chạm đất đúng đầu nét
          bongBinh('staff_but', X + 17, Y - 48, 1.95 + Math.sin(this.t * 13) * 0.09, 3.2, ra);
          gfx.glow(X, Y, 18, c, 0.5);
        }
        gfx.light(x, y, 130, c, (0.5 + kho * 0.6) * k);
      },
    });
    later(1.5, () => {
      for (let i = 2; i <= N; i += 4) {
        const [X, Y] = P[i];
        later(i * 0.007, () => burstFx(X, Y - 6, 20, el));
      }
      fallFx(
        'i/seal',
        x,
        y,
        0.16,
        3,
        c,
        () => {
          boomFx(x, y, 54, el);
          ringFx(x, y, 82, '#ffffff', 0.42, 0);
          hitArea(x, y, 74, 3.1 + 0.2 * n, el, { sk: 1, stun: 0.55 });
          elementVerb(el, { t: 'ring', x, y, a, r: 44, w: 'truong' }, foesIn(x, y, 66));
          addSeal('truong', x, y);
          shakeScreen(10);
          game.stop = 0.05;
          playSound('explosion', 0.95, 0.6);
        },
        { el, r: 0, R: 34, h: 150, trail: 0 },
      );
      addSparks(x + rand(-10, 10), y, '#ffffff', 10, 140, { up: 90, g: 260 });
    });
  },
};
