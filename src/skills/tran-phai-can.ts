// Vũ kỹ trấn phái cho thương và quyền (T47, docs/52): Diễm gia, Băng Huyền, Hải Cung, Huyết Linh, Hồ tộc, Giao tộc, Đại Địa.
import type { Foe, SkillCast } from '../types';
import { elementVerb, pullTo } from '../combat/element-verbs';
import { boomFx, burstFx, clawFx, dustFx, fistFX, ringFx, spikeFx, thrustFX } from '../combat/fx';
import { huAnh } from '../combat/hu-anh';
import { addSeal, ensureSeals, sealCount } from '../combat/seals';
import { GROUND_D, playVfx } from '../combat/vfx';
import { playSound } from '../core/audio';
import { BODY_Y } from '../core/constants';
import { hitArea, hitFoe } from '../core/damage';
import { addFx, addSparks, later, shakeScreen } from '../core/effects';
import { nearestFoe } from '../core/foes';
import { TAU, angleTo, clamp, dist } from '../core/math';
import { game } from '../core/state';
import { DEPTH_TOP, HU_ANH_CUA_HE, OAnh, drawSprite, gfx, net as hdNet } from '../render/view';
import { AS_SKILL, foesIn } from './shared';
import { bongBinh, cung, danhMoi, env, net, trongDai, type XY } from './tran-phai-chung';

export const TRAN_PHAI_CAN: Record<string, SkillCast> = {
  // ===== THƯƠNG =====
  // Diễm gia: chín ngọn thương lửa xòe sau lưng như đuôi công, rồi lần lượt bay đi tìm quái
  thuong_dg(el, c, a, T) {
    ensureSeals('thuong', 1, T);
    const p = game.p;
    const n = sealCount('thuong');
    const XOE = 0.46;
    const di = Array.from({ length: 9 }, (_, i) => XOE + i * 0.085);
    playSound('fireball', 0.8, 0.45);
    p.swing = { t: 0, d: 0.5, a, fr: [5, 5, 7] };
    /** Chỗ đứng của ngọn thứ i sau lưng nhân vật */
    const cho = (i: number, u: number) => {
      const z = -Math.PI / 2 + (i - 4) * 0.33 * u;
      return { x: p.x + Math.cos(z) * 46 * u, y: p.y - 16 + Math.sin(z) * 46 * u, z };
    };
    addFx({
      l: di[8],
      draw() {
        const u = clamp(this.t / 0.28, 0, 1);
        for (let i = 0; i < 9; i++) {
          if (this.t > di[i]) {
            continue;
          }
          const q = cho(i, u);
          bongBinh('spear_viem', q.x, q.y, q.z, 1.15 * u, u);
          gfx.glow(q.x + Math.cos(q.z) * 16, q.y + Math.sin(q.z) * 16, 15, c, 0.6 * u);
        }
        gfx.light(p.x, p.y - 24, 110, c, 0.8 * u);
      },
    });
    di.forEach((t, i) =>
      later(t, () => {
        const q = cho(i, 1);
        const list = foesIn(p.x + Math.cos(a) * 90, p.y + Math.sin(a) * 90, 130).sort((m, k) => dist(m, T) - dist(k, T));
        const e = list.length ? list[i % list.length] : null;
        const X = e ? e.x : p.x + Math.cos(a + (i - 4) * 0.08) * 150;
        const Y = e ? e.y : p.y + Math.sin(a + (i - 4) * 0.08) * 150;
        const D = 0.2;
        const cong = (i - 4) * 9;
        playSound('swing', 1.1 + i * 0.05, 0.3);
        addFx({
          l: D,
          draw() {
            const at = (w: number): XY => {
              const mx = (q.x + X) / 2 + cong;
              const my = (q.y + Y) / 2 - 34;
              return [
                (1 - w) ** 2 * q.x + 2 * w * (1 - w) * mx + w * w * X,
                (1 - w) ** 2 * q.y + 2 * w * (1 - w) * my + w * w * (Y - 8),
              ];
            };
            const u = this.t / D;
            const h = at(u);
            const s = at(Math.max(0, u - 0.35));
            net(1, c, [s, at(Math.max(0, u - 0.2)), at(Math.max(0, u - 0.08)), h], 11, 0.7);
            net(1, '#fff0c0', [s, at(Math.max(0, u - 0.15)), h], 4, 0.9);
            bongBinh('spear_viem', h[0], h[1], Math.atan2(h[1] - s[1], h[0] - s[0]), 1.3);
            gfx.light(h[0], h[1], 70, c, 0.8);
          },
          end() {
            if (e && !e.dead) {
              hitFoe(e, 0.8 + 0.04 * n, el, { sk: 1, a: angleTo(p, e), stun: 0.08 });
            }
            hitArea(X, Y, 28, 0.36, el, AS_SKILL);
            burstFx(X, Y - 8, 20, el);
            addFx({
              lay: 0,
              l: 0.9,
              draw() {
                const k = env(this.t, 0.9, 10, 2.4);
                gfx.ell(0, c, X, Y, 19 * k, 12 * k, 0.4 * k);
                drawSprite('nt/lua/' + (Math.floor(this.t * 9 + i) % 3), X, Y - 6, { s: 1.5 * k, t: '#ffffff', a: k });
              },
            });
            if (i == 8) {
              boomFx(X, Y, 42, el);
              if (hdNet.bat()) {
                addFx({
                  l: 0.72,
                  draw() {
                    const u = this.t / 0.72;
                    hdNet.anh(OAnh.PHUONG, X, Y - 32, 78, u, { el, alpha: 0.9, nhuom: 0.2 });
                    hdNet.cot(X, Y + 4, 48, 155, u, { el, manh: 1.35, toiNen: 0.32 });
                  },
                });
              }
              hitArea(X, Y, 48, 1.3 + 0.1 * n, el, { sk: 1, stun: 0.3 });
              elementVerb(el, { t: 'pt', x: X, y: Y, a, w: 'thuong', sm: 1 }, foesIn(X, Y, 46));
              addSeal('thuong', X, Y, { a });
              shakeScreen(8);
              playSound('explosion', 0.95, 0.5);
            }
          },
        });
        shakeScreen(2);
      }),
    );
  },

  // Băng Huyền Đế Quốc: ba hàng thiết kỵ xông qua trận địa
  thuong_bh(el, c, a, T) {
    ensureSeals('thuong', 1, T);
    const p = game.p;
    const n = sealCount('thuong');
    const x0 = p.x - Math.cos(a) * 40;
    const y0 = p.y - Math.sin(a) * 40;
    const LEN = 300;
    const D = 0.86;
    const trai = Math.cos(a) < 0;
    playSound('boss_roar', 0.8, 0.35);
    p.swing = { t: 0, d: 0.5, a, fr: [5, 7, 7, 7] };
    for (let w = 0; w < 3; w++) {
      const cuoi = w == 2;
      // hàng giữa ba kỵ, hai hàng đầu hai kỵ đứng so le
      const HANG = cuoi ? [-30, 0, 30] : w ? [-18, 18] : [-32, 32];
      const da = new Set<Foe>();
      later(0.1 + w * 0.3, () => {
        playSound('step_grass', 0.5, 0.6);
        addFx({
          l: D,
          up() {
            const d = (this.t / D) * LEN;
            danhMoi(trongDai(x0, y0, a, d, 50, Math.max(-20, d - 60)), da, 1.35 + w * 0.4 + 0.05 * n, el, {
              a,
              knockback: 40 + w * 45,
              stun: cuoi ? 0.6 : 0.2,
            });
          },
          draw() {
            const u = this.t / D;
            const k = env(this.t, D, 8, 6);
            for (const s of HANG) {
              const d = u * LEN + (s == 0 ? 18 : 0);
              const x = x0 + Math.cos(a) * d - Math.sin(a) * s;
              const y = y0 + Math.sin(a) * d + Math.cos(a) * s;
              const kh = Math.floor(this.t * 14 + s) % 3;
              drawSprite(`nt/ky_binh/${(kh + 3) % 3}`, x, y + 4, { s: 1.25, fx: trai, t: c, a: 0.92 * k });
              // bóng sáng trùm lên cho ra dáng hồn quân
              drawSprite(`nt/ky_binh/${(kh + 3) % 3}`, x, y + 4, { s: 1.25, fx: trai, fill: '#ffffff', a: 0.16 * k, add: 1 });
              gfx.ell(0, '#0c1020', x, y + 3, 26, 9, 0.32 * k);
              for (let i = 1; i < 4; i++) {
                gfx.line(
                  1,
                  i % 2 ? c : '#ffffff',
                  x - Math.cos(a) * (24 + i * 17),
                  y - 12 - i * 5,
                  x - Math.cos(a) * (8 + i * 12),
                  y - 12 - i * 5,
                  2.2,
                  0.4 * k,
                );
              }
              gfx.light(x, y - 12, 80, c, 0.6 * k);
            }
          },
        });
        for (let i = 0; i < 6; i++) {
          later(i * 0.12, () => {
            const d = 30 + i * 46;
            for (const s of HANG) {
              dustFx(x0 + Math.cos(a) * d - Math.sin(a) * s, y0 + Math.sin(a) * d + Math.cos(a) * s, 4);
            }
            shakeScreen(2 + w);
          });
        }
      });
    }
    later(1.32, () => {
      const x = p.x + Math.cos(a) * 120;
      const y = p.y + Math.sin(a) * 120;
      boomFx(x, y, 48, el);
      hitArea(x, y, 66, 1.15 + 0.08 * n, el, { sk: 1, stun: 0.3 });
      elementVerb(el, { t: 'line', x: p.x, y: p.y, a, r: 190, w: 'thuong', sm: 1 }, trongDai(p.x, p.y, a, 230, 46));
      addSeal('thuong', x, y, { a });
      shakeScreen(9);
      playSound('explosion', 0.85, 0.5);
    });
  },

  // Hải Cung: ba vòi rồng nước quay quanh bầy quái rồi nhập làm một
  thuong_hc(el, c, a, T) {
    ensureSeals('thuong', 1, T);
    const n = sealCount('thuong');
    const { x, y } = T;
    const NHAP = 1.35;
    const L = 1.75;
    let m = 0;
    playSound('portal', 0.75, 0.5);
    /** Một vòi rồng: các vòng nước chồng lên nhau, trên to dưới nhỏ, thân lắc */
    const voi = (X: number, Y: number, H: number, R: number, t: number, k: number) => {
      if (hdNet.bat()) {
        const g = R / 21;
        hdNet.anh(OAnh.LOC_LA, X + Math.sin(t * 5) * 4, Y - H * 0.42, 46 * g, 0.34, {
          el,
          alpha: k,
          nhuom: 0.62,
          sang: 0.8,
          det: 1.25 * (H / (78 * g)),
          seed: g / 9,
        });
        hdNet.song(X, Y, 24 * g, (t * 1.6) % 1, { el, alpha: 0.7 * k });
        gfx.light(X, Y - H / 2, 80, c, 0.6 * k);
        return;
      }
      const N = 11;
      let px = X;
      let py = Y;
      for (let i = 0; i <= N; i++) {
        const u = i / N;
        const bx = X + Math.sin(t * 7 + u * 5) * 7 * u;
        const by = Y - H * u;
        const r = R * (0.28 + 0.85 * u ** 1.3);
        gfx.ell(1, c, bx, by, r, r * 0.36, 0.26 * k);
        const z = t * 11 + i * 0.9;
        net(1, i % 2 ? '#ffffff' : c, cung(bx, by, r, z, z + 2.6, 6, 0.36), 3.4, 0.85 * k);
        if (i) {
          gfx.line(1, '#ffffff', px, py, bx, by, 2, 0.3 * k);
        }
        px = bx;
        py = by;
      }
      gfx.ring(0, '#ffffff', X, Y, R * 0.75, R * 0.45, 2, 0.6 * k);
      gfx.light(X, Y - H / 2, 80, c, 0.6 * k);
    };
    addFx({
      l: L,
      up(dt: number) {
        pullTo(x, y, 120, 620 * dt);
        if (this.t > 0.2 + m * 0.16 && m < 7) {
          m++;
          for (const e of foesIn(x, y, 70)) {
            hitFoe(e, 0.42 + 0.017 * n, el, { sk: 1, a: angleTo({ x, y }, e) + 1.6, knockback: 14 });
            e.slow = Math.max(e.slow, 0.8);
          }
          playSound('magic_hit', 0.8 + m * 0.05, 0.25);
        }
      },
      draw() {
        const k = env(this.t, L, 4, 5);
        gfx.ring(0, c, x, y, 72 * k, 49 * k, 2, 0.6 * k);
        gfx.ell(0, c, x, y, 72 * k, 49 * k, 0.14 * k);
        if (this.t < NHAP) {
          const r = 54 * (1 - clamp((this.t - 0.75) / 0.6, 0, 1) ** 2);
          for (let i = 0; i < 3; i++) {
            const z = this.t * 3.6 + (i * TAU) / 3;
            voi(x + Math.cos(z) * r, y + Math.sin(z) * r * 0.68, 78 * Math.min(1, this.t * 4), 21, this.t + i, k);
          }
        } else {
          const u = clamp((this.t - NHAP) / 0.18, 0, 1);
          if (hdNet.bat()) {
            hdNet.cot(x, y + 4, 46 + 24 * u, 165, clamp((this.t - NHAP) / (L - NHAP), 0, 1), {
              el: 'thuy',
              manh: 1.4,
              toiNen: 0.32,
            });
            hdNet.anh(OAnh.RONG_SET, x, y - 54, 82, clamp((this.t - NHAP) / (L - NHAP), 0, 1), {
              el: 'thuy',
              alpha: 0.82,
              nhuom: 0.4,
            });
          }
          voi(x, y, 100 + 50 * u, 24 + 26 * u, this.t, k);
          bongBinh('spear_trieu', x, y - 60 - 60 * u, -Math.PI / 2, 2.6, k * u);
        }
      },
    });
    later(NHAP + 0.14, () => {
      playVfx('xoay_nuoc', x, y, { el, rad: 70, l: 0.7, d: GROUND_D + 2 });
      boomFx(x, y, 58, el);
      ringFx(x, y, 86, '#ffffff', 0.42, 0);
      hitArea(x, y, 66, 2.3 + 0.15 * n, el, { sk: 1, stun: 0.6 });
      elementVerb(el, { t: 'ring', x, y, a, r: 44, w: 'thuong' }, foesIn(x, y, 64));
      for (let i = 0; i < 6; i++) {
        const z = (i * TAU) / 6;
        addSparks(x + Math.cos(z) * 40, y + Math.sin(z) * 27, '#ffffff', 5, 130, { up: 130, g: 320 });
      }
      addSeal('thuong', x, y, { a });
      shakeScreen(10);
      game.stop = 0.05;
      playSound('explosion', 0.8, 0.6);
    });
  },

  // Huyết Linh Tông: sông máu chảy ngược về phía người cầm thương, cuốn quái theo, rồi một thương xuyên hết
  thuong_hl(el, c, a, T) {
    ensureSeals('thuong', 1, T);
    const p = game.p;
    const n = sealCount('thuong');
    const x0 = p.x;
    const y0 = p.y;
    const LEN = 190;
    const HALF = 44;
    const L = 1.05;
    let m = 0;
    playSound('portal', 0.65, 0.5);
    const q = (d: number, s: number, h = 0): XY => [
      x0 + Math.cos(a) * d - Math.sin(a) * s,
      y0 + Math.sin(a) * d + Math.cos(a) * s - h,
    ];
    addFx({
      lay: 0,
      l: L,
      up(dt: number) {
        const list = trongDai(x0, y0, a, LEN, HALF);
        for (const e of list) {
          if (e.k != 'coc' && e.k != 'boss' && dist(e, p) > 40) {
            e.vx -= Math.cos(a) * 900 * dt;
            e.vy -= Math.sin(a) * 900 * dt;
          }
        }
        if (this.t > 0.16 + m * 0.2 && m < 4) {
          m++;
          for (const e of list) {
            hitFoe(e, 0.6 + 0.03 * n, el, { sk: 1, lifesteal: 0.05, stun: 0.12 });
          }
          if (list.length) {
            playSound('magic_hit', 0.75 + m * 0.08, 0.3);
          }
        }
      },
      draw() {
        const k = env(this.t, L, 6, 5);
        const dai = LEN * Math.min(1, this.t * 4.5);
        // lòng sông sẫm, bảy dải sóng cuộn ngược về phía người
        for (let i = 0; i < 10; i++) {
          const d = (i + 0.5) * (dai / 10);
          gfx.ell(0, '#2a0410', ...q(d, 0), 17 + Math.abs(Math.cos(a)) * 6, HALF * 0.75, 0.3 * k);
        }
        for (let i = 0; i < 9; i++) {
          const u = (i / 9 + this.t * 1.1) % 1;
          const d = dai * (1 - u);
          const P: XY[] = Array.from({ length: 9 }, (_, j) => {
            const s = (j / 8) * 2 - 1;
            return q(d + s * s * 22 + Math.sin(this.t * 9 + j + i) * 3, s * HALF * (0.75 + 0.25 * (d / LEN)), 3);
          });
          net(1, c, P, 9, 0.65 * k * Math.min(1, u * 6));
          net(1, i % 3 ? '#ffd0d0' : '#ffffff', P, 2.8, 0.8 * k * Math.min(1, u * 6));
        }
        for (const s of [-1, 1]) {
          net(0, c, [q(4, s * 20), q(dai * 0.4, s * HALF), q(dai * 0.8, s * HALF), q(dai, s * HALF * 0.9)], 5, 0.8 * k);
        }
        gfx.light(...q(dai / 2, 0), 150, c, 0.7 * k);
      },
    });
    later(L - 0.06, () => {
      const da = new Set<Foe>();
      p.swing = { t: 0, d: 0.34, a, fr: [7, 7, 8] };
      thrustFX(a, 170, el, { w: 2.2, l: 0.3 });
      danhMoi(trongDai(x0, y0, a, LEN, 30), da, 2.5 + 0.16 * n, el, { a, knockback: 130, stun: 0.4, lifesteal: 0.05 });
      addFx({
        l: 0.42,
        draw() {
          const u = 1 - (1 - clamp(this.t / 0.16, 0, 1)) ** 2;
          const k = clamp((0.42 - this.t) * 4, 0, 1);
          gfx.line(1, c, ...q(10, 0, 12), ...q(20 + u * LEN, 0, 12), 20 * k, 0.5 * k);
          gfx.line(1, '#ffffff', ...q(10, 0, 12), ...q(20 + u * LEN, 0, 12), 5 * k, 0.9 * k);
          bongBinh('spear_huyet', ...q(u * LEN - 10, 0, 12), a, 3.1, k);
          gfx.light(...q(u * LEN, 0), 120, c, k);
        },
      });
      for (const e of da) {
        burstFx(e.x, e.y - BODY_Y, 24, el);
      }
      elementVerb(
        el,
        { t: 'line', x: x0, y: y0, a, r: 150, w: 'thuong', sm: 1 },
        [...da].filter((e) => !e.dead),
      );
      addSeal('thuong', ...q(100, 0), { a });
      shakeScreen(9);
      playSound('hit_heavy', 0.75, 0.6);
    });
  },

  // ===== QUYỀN =====
  // Hồ tộc: năm bóng hồ ly thay nhau lao qua, để lại vết vuốt hình sao năm cánh
  quyen_ht(el, c, a, T) {
    ensureSeals('quyen', 1, T);
    const n = sealCount('quyen');
    const p = game.p;
    const { x, y } = T;
    const R = 66;
    const dinh = (i: number): XY => {
      const z = -Math.PI / 2 + (i * TAU * 2) / 5;
      return [x + Math.cos(z) * R, y + Math.sin(z) * R * 0.7];
    };
    playSound('magic_cast', 1.4, 0.45);
    addFx({
      lay: 0,
      l: 1.55,
      draw() {
        const k = env(this.t, 1.55, 6, 4);
        gfx.ell(0, c, x, y, R * k, R * 0.7 * k, 0.15 * k);
        gfx.ring(0, '#ffd6ec', x, y, R * k, R * 0.7 * k, 1.8, 0.7 * k);
        // hoa rơi trong vòng mị hoặc
        for (let i = 0; i < 12; i++) {
          const z = i * 2.4 + this.t * 1.2;
          const r = ((i * 17) % 50) + 12;
          drawSprite(
            'nt/canh_dao_to/' + (i % 2),
            x + Math.cos(z) * r,
            y - 26 + ((this.t * 40 + i * 13) % 44) + Math.sin(z) * r * 0.5,
            {
              r: this.t * 3 + i,
              s: 0.9,
              a: 0.85 * k,
              d: DEPTH_TOP + 4,
            },
          );
        }
        gfx.light(x, y, 110, c, 0.6 * k);
      },
    });
    for (let i = 0; i < 5; i++) {
      later(0.1 + i * 0.17, () => {
        const [ax, ay] = dinh(i);
        const [bx, by] = dinh(i + 1);
        const z = Math.atan2(by - ay, bx - ax);
        const da = new Set<Foe>();
        p.swing = { t: 0.02, d: 0.14, a, fr: [7, 8] };
        p.attackT = 0.12;
        playSound('swing', 1.4 + i * 0.06, 0.35);
        addFx({
          l: 0.6,
          up() {
            const u = clamp(this.t / 0.17, 0, 1);
            danhMoi(trongDai(ax, ay, z, u * dist({ x: ax, y: ay }, { x: bx, y: by }), 26), da, 0.84 + 0.04 * n, el, {
              a: z,
              stun: 0.12,
            });
          },
          draw() {
            const u = clamp(this.t / 0.17, 0, 1);
            const k = clamp((0.6 - this.t) * 4, 0, 1);
            const X = ax + (bx - ax) * u;
            const Y = ay + (by - ay) * u;
            for (const s of [-5, 0, 5]) {
              const o: XY = [-Math.sin(z) * s, Math.cos(z) * s];
              gfx.line(1, c, ax + o[0], ay - 9 + o[1], X + o[0], Y - 9 + o[1], (s ? 3 : 6) * k, 0.7 * k);
              gfx.line(1, '#ffffff', ax + o[0], ay - 9 + o[1], X + o[0], Y - 9 + o[1], 1.8 * k, 0.9 * k);
            }
            if (u < 1) {
              huAnh(`y/anh_ho/${Math.floor(this.t * 18 + i) % 6}`, X, Y + 8, el, 0.95, { fx: Math.cos(z) < 0, d: DEPTH_TOP + 8 });
              gfx.glow(X, Y - 8, 26, '#ffd6ec', 0.6);
            }
          },
        });
        later(0.17, () => {
          clawFx(z, i % 2 ? -1 : 1, '#ffd6ec', { x: bx, y: by }, 4);
          burstFx(bx, by - 8, 14, el, 0.8);
        });
        shakeScreen(2);
      });
    }
    later(1.12, () => {
      // hồ hỏa nở ở năm đỉnh rồi chụm vào giữa
      addFx({
        l: 0.5,
        draw() {
          const u = clamp(this.t / 0.2, 0, 1);
          const k = clamp((0.5 - this.t) * 5, 0, 1);
          for (let i = 0; i < 5; i++) {
            const [ax, ay] = dinh(i);
            const X = ax + (x - ax) * u;
            const Y = ay + (y - ay) * u;
            gfx.glow(X, Y - 10, 24, c, 0.8 * k);
            drawSprite('nt/lua/' + (Math.floor(this.t * 12 + i) % 3), X, Y - 12, { s: 2, t: '#ffffff', a: k, d: DEPTH_TOP + 9 });
          }
        },
      });
    });
    later(1.32, () => {
      boomFx(x, y, 52, el);
      ringFx(x, y, 80, '#ffd6ec', 0.42, 0);
      hitArea(x, y, 60, 2.2 + 0.15 * n, el, { sk: 1, stun: 0.6 });
      elementVerb(el, { t: 'ring', x, y, a, r: 40, w: 'quyen', sm: 1 }, foesIn(x, y, 58));
      addSeal('quyen', p.x, p.y);
      shakeScreen(9);
      playSound('explosion', 1.2, 0.5);
    });
  },

  // Giao tộc: giao long phá đất vọt lên giữa bầy quái, lượn một vòng rồi bổ xuống
  quyen_gt(el, c, a, T) {
    ensureSeals('quyen', 1, T);
    const p = game.p;
    const n = sealCount('quyen');
    const { x, y } = T;
    const LEN_T = 1.12;
    const DOT = 13;
    /** Lượn ở độ cao này: cao hơn nữa thì màn điện thoại không thấy rồng */
    const CAO = 84;
    const huong = Math.cos(a) < 0 ? -1 : 1;
    p.swing = { t: 0, d: 0.4, a, fr: [5, 7, 8], jump: 0.35 };
    fistFX(a, el, 26, 0.9);
    playSound('boss_roar', 1.2, 0.5);
    /** Đường đi của đầu rồng theo thời gian: vọt lên, lượn vòng, bổ xuống */
    const di = (t: number): XY => {
      const u = clamp(t / LEN_T, 0, 1);
      if (t <= 0) {
        return [x - huong * 6, y + 26 + t * -60];
      }
      if (u < 0.34) {
        const w = u / 0.34;
        return [x + Math.sin(w * 6) * 13 - huong * 6 * (1 - w), y - CAO * (1 - (1 - w) ** 2)];
      }
      if (u < 0.76) {
        const w = (u - 0.34) / 0.42;
        const z = -Math.PI / 2 + huong * w * TAU;
        return [x + Math.cos(z) * 74 * Math.sin(w * Math.PI), y - CAO - 24 * Math.sin(w * Math.PI) * -Math.sin(z)];
      }
      const w = (u - 0.76) / 0.24;
      return [x + huong * 5 * (1 - w), y - CAO * (1 - w * w)];
    };
    addFx({
      l: LEN_T + 0.3,
      draw() {
        const k = clamp((LEN_T + 0.3 - this.t) * 5, 0, 1);
        const xuong = this.t / LEN_T > 0.76;
        for (let j = DOT; j >= 0; j--) {
          const t = this.t - 0.03 - j * 0.03;
          const h = di(t);
          const g = di(t + 0.02);
          // phần thân còn dưới đất, hay đã đâm xuống đất, thì không vẽ
          if (t <= 0 || t >= LEN_T) {
            continue;
          }
          const r = Math.atan2(g[1] - h[1], g[0] - h[0]);
          const tr = Math.cos(r) < 0;
          const f = j == DOT ? 'duoi' : 'than' + (j > 9 ? 3 : j > 6 ? 2 : j > 3 ? 1 : 0);
          drawSprite(j ? `ro/${el}/${f}` : `ro/${el}/dau${Math.floor(this.t * 9) % 2}`, h[0], h[1] - 8, {
            r: tr ? r + Math.PI : r,
            fx: tr,
            s: j ? 1.75 : 1.65,
            a: k,
            d: DEPTH_TOP + (j ? 8 : 9),
          });
          if (j % 4 == 0) {
            gfx.glow(h[0], h[1] - 8, 24, c, 0.4 * k);
          }
        }
        // cột nước đất bắn lên chỗ rồng chui ra
        const u = clamp(1 - this.t * 2.2, 0, 1);
        for (let i = 0; i < 7; i++) {
          const w = (i - 3) * 7;
          gfx.line(
            1,
            i % 2 ? '#ffffff' : c,
            x + w * 0.5,
            y,
            x + w * 1.6,
            y - (74 - Math.abs(w) * 2) * (1 - (1 - u) ** 2) * (u > 0 ? 1 : 0),
            6 * u,
            0.7 * u,
          );
        }
        gfx.ring(0, c, x, y, 50, 34, 2.2, xuong ? 0.9 : 0.4);
        gfx.light(x, y - 40, 150, c, 0.8 * k);
      },
    });
    later(0.05, () => {
      hitArea(x, y, 46, 1.9 + 0.1 * n, el, { sk: 1, stun: 0.9, knockback: 0 });
      burstFx(x, y - 8, 32, el);
      ringFx(x, y, 56, '#ffffff', 0.35, 0);
      dustFx(x, y, 10);
      shakeScreen(6);
      playSound('explosion', 1.2, 0.4);
    });
    later(LEN_T, () => {
      boomFx(x, y, 60, el);
      if (hdNet.bat()) {
        addFx({
          l: 0.8,
          draw() {
            const u = this.t / 0.8;
            hdNet.anh(HU_ANH_CUA_HE[el], x, y - 34, 88, u, { el, alpha: 0.92, nhuom: 0.25 });
            hdNet.cot(x, y + 4, 58, 175, u, { el, manh: 1.4, toiNen: 0.36 });
          },
        });
      }
      playVfx('song_chan', x, y, { el, rad: 84, v: 1.2, d: GROUND_D + 2 });
      ringFx(x, y, 92, '#ffffff', 0.45, 0);
      for (let i = 0; i < 8; i++) {
        const z = (i * TAU) / 8;
        spikeFx(x + Math.cos(z) * 44, y + Math.sin(z) * 30, el, 0.75, 0.25);
      }
      hitArea(x, y, 68, 3.9 + 0.24 * n, el, { sk: 1, stun: 0.6, knockback: 90 });
      elementVerb(el, { t: 'ring', x, y, a, r: 46, w: 'quyen' }, foesIn(x, y, 66));
      addSeal('quyen', p.x, p.y);
      shakeScreen(12);
      game.stop = 0.06;
      playSound('explosion', 0.7, 0.65);
    });
  },

  // Đại Địa Bộ Lạc: địa long trở mình dưới đất, sống đất nhô lên cuộn ba vòng rộng dần
  quyen_dd(el, c, a, T) {
    ensureSeals('quyen', 1, T);
    const p = game.p;
    const n = sealCount('quyen');
    const { x, y } = p;
    const L = 1.5;
    const VONG = [38, 68, 98];
    p.swing = { t: 0, d: 0.42, a, fr: [5, 5, 8, 8], jump: 0.5 };
    playSound('hit_heavy', 0.55, 0.6);
    /** Điểm trên sống lưng rồng đất: xoắn ốc từ trong ra ngoài */
    const song = (u: number) => {
      const z = a + u * TAU * 2.6;
      const r = 24 + u * 82;
      return { x: x + Math.cos(z) * r, y: y + Math.sin(z) * r * 0.7, z, r };
    };
    later(0.2, () => {
      shakeScreen(7);
      dustFx(x, y, 12);
      addFx({
        l: L,
        draw() {
          const k = env(this.t, L, 8, 4);
          const dau = Math.min(1, this.t / 1.05);
          for (let i = 0; i < 46; i++) {
            const u = i / 45;
            if (u > dau) {
              break;
            }
            const s = song(u);
            const gan = clamp(1 - (dau - u) * 3, 0.12, 1);
            const h = 15 * gan * k + 3;
            // mỗi đốt là một ụ đất: bóng, sườn sẫm, đỉnh sáng, khe ánh linh căn
            gfx.ell(0, '#1c1410', s.x, s.y + 2, 15, 9, 0.5 * k);
            gfx.ell(1, '#5e4630', s.x, s.y - h * 0.35, 12.5, 7 + h * 0.3, 0.95 * k);
            gfx.ell(1, '#8e6e48', s.x - 2, s.y - h * 0.7, 9, 4.4 + h * 0.14, 0.95 * k);
            gfx.ell(1, c, s.x, s.y - h, 4.4, 2.2, (0.35 + 0.6 * gan) * k);
          }
          const h = song(dau);
          if (dau < 1) {
            const g = song(Math.min(1, dau + 0.02));
            const r = Math.atan2(g.y - h.y, g.x - h.x);
            const tr = Math.cos(r) < 0;
            drawSprite(`ro/tho/dau${Math.floor(this.t * 9) % 2}`, h.x, h.y - 15, {
              r: tr ? r + Math.PI : r,
              fx: tr,
              s: 1.35,
              t: c,
              a: k,
              d: DEPTH_TOP + 8,
            });
          }
          gfx.light(h.x, h.y, 110, c, 0.8 * k);
        },
      });
    });
    VONG.forEach((R, i) =>
      later(0.36 + i * 0.35, () => {
        ringFx(x, y, R, i % 2 ? '#ffffff' : c, 0.4, 0);
        for (const e of foesIn(x, y, R + 12)) {
          hitFoe(e, 1.05 + i * 0.25 + 0.04 * n, el, { sk: 1, a: angleTo({ x, y }, e), knockback: 26, stun: 0.3 });
          dustFx(e.x, e.y, 4);
        }
        for (let j = 0; j < 7; j++) {
          const z = (j * TAU) / 7 + i;
          later(j * 0.02, () => dustFx(x + Math.cos(z) * R, y + Math.sin(z) * R * 0.7, 3));
        }
        shakeScreen(5 + i * 2);
        playSound('explosion', 1.1 - i * 0.12, 0.42);
      }),
    );
    later(1.42, () => {
      const e = nearestFoe(p, 110) ?? { x: x + Math.cos(a) * 40, y: y + Math.sin(a) * 40 };
      for (let i = 0; i < 7; i++) {
        const z = (i * TAU) / 7;
        spikeFx(e.x + Math.cos(z) * (i ? 26 : 0), e.y + Math.sin(z) * (i ? 18 : 0), el, i ? 0.8 : 1.4, 0.3);
      }
      boomFx(e.x, e.y, 50, el);
      hitArea(e.x, e.y, 54, 1.65 + 0.11 * n, el, { sk: 1, stun: 0.5 });
      elementVerb(el, { t: 'ring', x: e.x, y: e.y, a, r: 40, w: 'quyen', sm: 1 }, foesIn(e.x, e.y, 54));
      addSeal('quyen', p.x, p.y);
      shakeScreen(10);
      playSound('explosion', 0.7, 0.55);
    });
  },
};
