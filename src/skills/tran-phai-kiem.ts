// Vũ kỹ trấn phái cho kiếm và đao (T47, docs/52): Thanh Vân, Lạc gia, Huyền Hoàng, Bóng Đêm, Thiên Yêu, Hải Hồng, Hắc Ma.
import type { Foe, SkillCast } from '../types';
import { elementVerb, pullTo } from '../combat/element-verbs';
import { boltFx, boomFx, burstFx, dustFx, ringFx, slashFx } from '../combat/fx';
import { addSeal, ensureSeals, sealCount } from '../combat/seals';
import { GROUND_D, playVfx } from '../combat/vfx';
import { playSound } from '../core/audio';
import { BODY_Y } from '../core/constants';
import { hitArea, hitFoe } from '../core/damage';
import { addFx, addSparks, later, shakeScreen } from '../core/effects';
import { nearestFoe } from '../core/foes';
import { TAU, clamp, dist, rand } from '../core/math';
import { game } from '../core/state';
import { DEPTH_TOP, HU_ANH_CUA_HE, OAnh, drawSprite, gfx, net as hdNet } from '../render/view';
import { AS_SKILL, foesIn } from './shared';
import { bongBinh, cung, danhMoi, env, may, net, trongDai, type XY } from './tran-phai-chung';

export const TRAN_PHAI_KIEM: Record<string, SkillCast> = {
  // ===== KIẾM =====
  // Thanh Vân Tông: biển mây tràn ra dưới chân bầy quái, kiếm từ trong mây đâm ngược lên
  kiem_tv(el, c, a, T) {
    ensureSeals('kiem', 1, T);
    const n = sealCount('kiem');
    const { x, y } = T;
    const L = 2.1;
    const R = 68;
    playSound('portal', 1.1, 0.45);
    addFx({
      lay: 0,
      l: L,
      draw() {
        const k = env(this.t, L, 4, 3);
        const no = Math.min(1, this.t * 3);
        gfx.ell(0, c, x, y, R * no, R * 0.68 * no, 0.16 * k);
        for (let i = 0; i < 11; i++) {
          const z = i * 2.4 + this.t * 0.35;
          const r = Math.sqrt((i + 0.5) / 11) * R * no;
          may(0, c, x + Math.cos(z) * r, y + Math.sin(z) * r * 0.66, 25, this.t + i, 0.72 * k);
        }
        gfx.light(x, y, 130, c, 0.6 * k);
      },
    });
    const cnt = 12 + n;
    for (let i = 0; i < cnt; i++) {
      later(0.24 + i * (1.02 / cnt), () => {
        // cứ hai lưỡi thì một lưỡi tìm đúng chân quái
        const e = i % 2 ? nearestFoe({ x: x + rand(-46, 46), y: y + rand(-30, 30) }, 70) : null;
        const z = i * 2.4;
        const r = Math.sqrt((i % 9) / 9) * 58;
        const X = e ? e.x : x + Math.cos(z) * r;
        const Y = e ? e.y : y + Math.sin(z) * r * 0.66;
        addFx({
          l: 0.44,
          draw() {
            const u = clamp(this.t / 0.13, 0, 1);
            const k = clamp((0.44 - this.t) * 6, 0, 1);
            const h = u * 34;
            gfx.line(1, c, X, Y, X, Y - h - 12, 7 * k, 0.5 * k);
            drawSprite('fly', X, Y - h / 2 - 2, { r: -Math.PI / 2, s: 0.7 + 0.75 * u, a: k, d: DEPTH_TOP + 8 });
            gfx.ell(0, '#ffffff', X, Y, 15 * u, 8 * u, 0.6 * k);
          },
        });
        hitArea(X, Y, 25, 0.5, el, AS_SKILL);
        burstFx(X, Y - 10, 13, el, 0.8);
        if (i % 3 == 0) {
          playSound('slash', rand(1.2, 1.6), 0.28);
          shakeScreen(2);
        }
      });
    }
    later(1.46, () => {
      // thanh kiếm lớn rẽ mây vọt lên giữa trận
      addFx({
        l: 0.7,
        draw() {
          const u = 1 - (1 - clamp(this.t / 0.2, 0, 1)) ** 2;
          const k = clamp((0.7 - this.t) * 4, 0, 1);
          gfx.line(1, c, x, y, x, y - 130 * u, 20 * k, 0.4 * k);
          gfx.line(1, '#ffffff', x, y, x, y - 130 * u, 6 * k, 0.7 * k);
          if (hdNet.bat()) {
            hdNet.cot(x, y + 4, 54, 175 * u, this.t / 0.7, { el, manh: 1.4, toiNen: 0.34 });
            hdNet.anh(OAnh.CHEM_VANG, x, y - 55, 76, this.t / 0.7, { el, rot: -Math.PI / 2, alpha: 0.85, nhuom: 0.38 });
          }
          bongBinh('sword_van', x, y - 20 - 46 * u, -Math.PI / 2, 3.3, k);
          gfx.light(x, y - 30, 150, c, k);
        },
      });
      boomFx(x, y, 54, el);
      ringFx(x, y, 80, '#ffffff', 0.42, 0);
      playVfx('song_chan', x, y, { el, rad: 74, v: 1.3, d: GROUND_D + 2 });
      hitArea(x, y, 62, 2.4 + 0.14 * n, el, { sk: 1, stun: 0.5 });
      elementVerb(el, { t: 'ring', x, y, a, r: 42, w: 'kiem' }, foesIn(x, y, 60));
      addSeal('kiem', x, y);
      shakeScreen(9);
      game.stop = 0.05;
      playSound('explosion', 1, 0.55);
    });
  },

  // Lạc gia: một kiếm băng một kiếm lôi xoắn lấy nhau bay đi, tới cuối đường thì chém chéo
  kiem_lg(el, c, a, T) {
    ensureSeals('kiem', 1, T);
    const p = game.p;
    const n = sealCount('kiem');
    p.swing = { t: 0, d: 0.45, a, fr: [5, 6, 7, 8] };
    playSound('slash', 0.8, 0.5);
    const x0 = p.x;
    const y0 = p.y - 4;
    // hai lưỡi gặp nhau rồi chém chéo ngay trên con quái đang nhắm, không bay quá đầu nó
    const LEN = clamp(dist(p, T) + 14, 64, 220);
    const FLY = 0.72;
    const da = [new Set<Foe>(), new Set<Foe>()];
    /** Chỗ của lưỡi thứ s khi đã bay được d */
    const cho = (d: number, s: number): XY => {
      const w = Math.sin(d / 25) * 21 * s;
      return [x0 + Math.cos(a) * d - Math.sin(a) * w, y0 + Math.sin(a) * d + Math.cos(a) * w];
    };
    const MAU = [c, '#ffffff'];
    addFx({
      l: FLY,
      up() {
        const d = (this.t / FLY) * LEN;
        const list = trongDai(x0, y0, a, d, 26);
        danhMoi(list, da[0], 1.85 + 0.085 * n, el, { a, stun: 0.15 });
        // lưỡi thứ hai theo sau một nhịp
        if (d > 44) {
          danhMoi(trongDai(x0, y0, a, d - 44, 26), da[1], 1.85 + 0.085 * n, el, { a, knockback: 24 });
        }
      },
      draw() {
        const d = 14 + (this.t / FLY) * LEN;
        for (const s of [1, -1]) {
          const m = MAU[s > 0 ? 0 : 1];
          for (let j = 10; j > 0; j--) {
            const q = cho(Math.max(6, d - j * 7), s);
            const w = cho(Math.max(6, d - j * 7 + 7), s);
            gfx.line(1, c, ...q, ...w, 11 - j, 0.55 - j * 0.045);
            gfx.line(1, m, ...q, ...w, 3, 0.9 - j * 0.08);
          }
          const h = cho(d, s);
          const g = cho(d + 5, s);
          bongBinh(s > 0 ? 'sword_han' : 'sword_van', h[0], h[1] - 6, Math.atan2(g[1] - h[1], g[0] - h[0]), 1.9);
          gfx.glow(h[0], h[1] - 6, 24, c, 0.5);
          gfx.light(h[0], h[1], 90, c, 0.8);
        }
      },
      end() {
        const x = x0 + Math.cos(a) * LEN;
        const y = y0 + Math.sin(a) * LEN;
        addFx({
          l: 0.5,
          draw() {
            const u = clamp(this.t / 0.1, 0, 1);
            const k = clamp((0.5 - this.t) * 4, 0, 1);
            if (hdNet.bat()) {
              hdNet.anh(OAnh.RONG_SET, x, y - 28, 76, this.t / 0.5, { el, alpha: 0.88, nhuom: 0.25 });
              hdNet.chem(x, y - 10, 82, a + 0.75, this.t / 0.5, { el: 'bang', cung: 2.3, day: 1.3 });
              hdNet.chem(x, y - 10, 82, a - 0.75, this.t / 0.5, { el: 'loi', cung: 2.3, lat: -1, day: 1.3 });
              gfx.light(x, y, 150, c, 1.2 * k);
              return;
            }
            for (const s of [1, -1]) {
              const z = a + s * 0.75;
              const q = (d: number): XY => [x + Math.cos(z) * d, y - 10 + Math.sin(z) * d];
              const D = 78 * u;
              net(1, c, [q(-D), q(-D / 2), q(0), q(D / 2), q(D)], 17 * k, 0.6 * k);
              net(1, '#ffffff', [q(-D), q(-D / 2), q(0), q(D / 2), q(D)], 6 * k, k);
            }
            gfx.light(x, y, 150, c, 1.2 * k);
          },
        });
        for (let i = 0; i < 5; i++) {
          const z = (i * TAU) / 5 + a;
          boltFx({ x, y }, { x: x + Math.cos(z) * 58, y: y + Math.sin(z) * 40 }, i % 2 ? '#ffffff' : c);
        }
        boomFx(x, y, 50, el);
        hitArea(x, y, 58, 3 + 0.18 * n, el, { sk: 1, stun: 0.55 });
        elementVerb(el, { t: 'ring', x, y, a, r: 40, w: 'kiem', sm: 1 }, foesIn(x, y, 56));
        addSeal('kiem', x, y);
        shakeScreen(9);
        game.stop = 0.05;
        playSound('explosion', 1.15, 0.55);
      },
    });
  },

  // Huyền Hoàng Học Phủ: dồn chính khí vào một nhát, mũi kiếm lớn đẩy thẳng một đường
  kiem_hh(el, c, a, T) {
    ensureSeals('kiem', 1, T);
    const p = game.p;
    const n = sealCount('kiem');
    const DON = 0.42;
    const FLY = 0.34;
    const LEN = 215;
    const x0 = p.x;
    const y0 = p.y;
    p.swing = { t: 0, d: DON + 0.3, a, fr: [5, 5, 5, 7, 7, 8] };
    playSound('magic_cast', 0.6, 0.55);
    addFx({
      l: DON,
      draw() {
        const u = this.t / DON;
        // chữ và hạt sáng gom về mũi kiếm
        for (let i = 0; i < 14; i++) {
          const z = i * 2.4;
          const r = (1 - u) * (46 + (i % 4) * 12);
          const X = x0 + Math.cos(a) * 20 + Math.cos(z) * r;
          const Y = y0 - 14 + Math.sin(z) * r * 0.75;
          gfx.line(1, i % 3 ? c : '#ffffff', X, Y, X + Math.cos(z) * 9, Y + Math.sin(z) * 7, 2.4, u);
        }
        gfx.ring(0, c, x0, y0, 40 * (1.3 - u * 0.5), 27 * (1.3 - u * 0.5), 2.2, u);
        bongBinh('sword_chinh', x0 + Math.cos(a) * 14, y0 - 14 + Math.sin(a) * 14, a, 1.2 + u * 1.4, u);
        gfx.light(x0, y0, 110, c, u);
      },
      end() {
        const da = new Set<Foe>();
        playSound('slash', 0.5, 0.7);
        shakeScreen(8);
        addFx({
          l: FLY + 0.4,
          up() {
            const d = Math.min(1, this.t / FLY) * LEN;
            if (danhMoi(trongDai(x0, y0, a, d, 32), da, 3.7 + 0.2 * n, el, { a, knockback: 90, stun: 0.35 })) {
              game.stop = 0.04;
            }
          },
          draw() {
            const u = 1 - (1 - Math.min(1, this.t / FLY)) ** 2;
            const k = clamp((FLY + 0.4 - this.t) * 3.4, 0, 1);
            const d = 16 + u * LEN;
            const q = (e: number, s: number): XY => [
              x0 + Math.cos(a) * e - Math.sin(a) * s,
              y0 - 12 + Math.sin(a) * e + Math.cos(a) * s,
            ];
            gfx.line(1, c, ...q(8, 0), ...q(d, 0), 34 * k, 0.28 * k);
            gfx.line(1, c, ...q(8, 0), ...q(d, 0), 17 * k, 0.5 * k);
            gfx.line(1, '#ffffff', ...q(8, 0), ...q(d, 0), 5 * k, 0.9 * k);
            if (hdNet.bat()) {
              hdNet.tia(x0, y0 - 12, d, 42 * k + 10, a, 1 - k, { el, day: 1.45 });
              hdNet.anh(OAnh.CHEM_VANG, ...q(d * 0.6, 0), 74, 1 - k, { el, rot: a, alpha: 0.85, nhuom: 0.3 });
            }
            for (const s of [-1, 1]) {
              gfx.line(1, c, ...q(d - 80 * u, s * 30), ...q(d + 8, s * 7), 3, 0.7 * k);
              gfx.line(0, c, ...q(10, s * 25), ...q(d - 14, s * 25), 2, 0.55 * k);
            }
            bongBinh('sword_chinh', ...q(d - 26, 0), a, 4, k);
            gfx.light(...q(d - 20, 0), 140, c, 1.1 * k);
          },
        });
        // chính khí còn vang ba nhịp dọc đường kiếm
        for (let i = 0; i < 3; i++) {
          later(0.42 + i * 0.16, () => {
            for (const e of trongDai(x0, y0, a, LEN, 38)) {
              hitFoe(e, 0.42 + 0.02 * n, el, AS_SKILL);
              burstFx(e.x, e.y - BODY_Y, 14, el, 0.8);
            }
            ringFx(x0 + Math.cos(a) * (60 + i * 55), y0 + Math.sin(a) * (60 + i * 55), 40, i % 2 ? '#ffffff' : c, 0.35, 0);
          });
        }
        later(FLY, () => {
          const x = x0 + Math.cos(a) * LEN;
          const y = y0 + Math.sin(a) * LEN;
          burstFx(x, y - 8, 34, el);
          elementVerb(
            el,
            { t: 'line', x: x0, y: y0, a, r: LEN * 0.8, w: 'kiem', sm: 1 },
            [...da].filter((e) => !e.dead),
          );
          addSeal('kiem', x0 + Math.cos(a) * 110, y0 + Math.sin(a) * 110);
          playSound('explosion', 0.9, 0.5);
        });
      },
    });
  },

  // Đảo Bóng Đêm: trời quanh bầy quái tối lại, mười nhát chém tới từ mười phía
  kiem_bd(el, c, a, T) {
    ensureSeals('kiem', 1, T);
    const n = sealCount('kiem');
    const { x, y } = T;
    const L = 1.75;
    const vet: { x: number; y: number; z: number; t: number }[] = [];
    playSound('portal', 0.7, 0.5);
    addFx({
      l: L,
      draw() {
        const k = env(this.t, L, 5, 4);
        gfx.ell(0, '#07060f', x, y, 86 * k, 58 * k, 0.55 * k);
        gfx.ell(0, '#07060f', x, y, 66 * k, 44 * k, 0.4 * k);
        gfx.ring(0, c, x, y, 86 * k, 58 * k, 1.6, 0.6 * k);
        if (hdNet.bat()) {
          hdNet.toiNen(x, y, 96 * k, this.t / L, 0.42 * k);
          hdNet.tran(x, y, 86 * k, this.t / L, { el: 'tim', el2: el, alpha: 0.85 * k });
        }
        for (let i = 0; i < 9; i++) {
          const z = i * 0.7 + this.t * 1.4;
          gfx.ell(1, '#0d0a1c', x + Math.cos(z) * 80 * k, y - 6 + Math.sin(z) * 52 * k, 20, 9, 0.35 * k);
        }
        for (const v of vet) {
          const u = clamp((this.t - v.t) / 0.09, 0, 1);
          const q = clamp((v.t + 0.55 - this.t) * 3, 0, 1);
          const D = 46;
          const P: XY[] = [-1, -0.5, 0, 0.5, 1]
            .filter((w) => w <= u * 2 - 1)
            .map((w) => [v.x + Math.cos(v.z) * D * w, v.y + Math.sin(v.z) * D * w * 0.8] as const);
          net(1, c, P, 10 * q, 0.6 * q);
          net(1, '#ffffff', P, 3.4 * q, q);
        }
        gfx.light(x, y, 110, c, 0.35 * k);
      },
    });
    for (let i = 0; i < 10; i++) {
      later(0.24 + i * 0.105, () => {
        const list = foesIn(x, y, 84);
        const e = list.length ? list[i % list.length] : null;
        const X = e ? e.x : x + rand(-30, 30);
        const Y = e ? e.y : y + rand(-20, 20);
        const z = i * 2.4 + a;
        vet.push({ x: X, y: Y - BODY_Y, z, t: 0.24 + i * 0.105 });
        // bóng người cầm chủy thủ lướt qua đúng chiều nhát chém
        addFx({
          l: 0.2,
          draw() {
            const u = this.t / 0.2;
            const d = -54 + u * 108;
            const bx = X + Math.cos(z) * d;
            const by = Y - BODY_Y + Math.sin(z) * d * 0.8;
            gfx.ell(1, '#0a0816', bx, by, 9, 12, 0.7 * (1 - u));
            bongBinh('sword_da', bx + Math.cos(z) * 12, by + Math.sin(z) * 10, z, 1.4, 1 - u * 0.5);
          },
        });
        if (e) {
          hitFoe(e, 0.92 + 0.03 * n, el, { sk: 1, a: z, stun: 0.1 });
          for (const f of foesIn(X, Y, 26)) {
            if (f !== e) {
              hitFoe(f, 0.34, el, AS_SKILL);
            }
          }
        }
        playSound('slash', 1.3 + (i % 4) * 0.1, 0.32);
        shakeScreen(2);
      });
    }
    later(1.4, () => {
      // các vết chém cùng bung ra
      for (const v of vet) {
        burstFx(v.x, v.y, 13, el, 0.8);
      }
      boomFx(x, y, 46, el);
      ringFx(x, y, 84, c, 0.4, 0);
      hitArea(x, y, 66, 1.7 + 0.1 * n, el, { sk: 1, stun: 0.3 });
      elementVerb(el, { t: 'pt', x, y, a, w: 'kiem', sm: 1 }, foesIn(x, y, 50));
      addSeal('kiem', x, y);
      shakeScreen(8);
      playSound('hit_heavy', 0.8, 0.55);
    });
  },

  // ===== ĐAO =====
  // Thiên Yêu Học Phủ: ba cú vuốt của thú vương, cú sau rộng hơn cú trước
  dao_ty(el, c, a, T) {
    ensureSeals('dao', 1, T);
    const p = game.p;
    const n = sealCount('dao');
    const x0 = p.x;
    const y0 = p.y;
    playSound('boss_roar', 1.4, 0.45);
    for (let w = 0; w < 3; w++) {
      const f = w % 2 ? -1 : 1;
      const R = 74 + w * 24;
      const NUA = [0.8, 0.95, 1.15][w];
      later(0.06 + w * 0.34, () => {
        p.swing = { t: 0, d: 0.3, a, fr: [5, 6, 8] };
        playSound('swing', 0.75 - w * 0.08, 0.55);
        const da = new Set<Foe>();
        addFx({
          l: 0.52,
          up() {
            const u = clamp(this.t / 0.16, 0, 1);
            const goc = f * (-NUA + u * NUA * 2);
            for (const e of foesIn(x0, y0, R + 10)) {
              const lech = Math.atan2(Math.sin(Math.atan2(e.y - y0, e.x - x0) - a), Math.cos(Math.atan2(e.y - y0, e.x - x0) - a));
              if (!da.has(e) && Math.abs(lech) < NUA + 0.25 && (u >= 1 || f * lech < f * goc + 0.2)) {
                da.add(e);
                hitFoe(e, 1.02 + w * 0.34 + 0.05 * n, el, {
                  sk: 1,
                  a,
                  knockback: 34 + w * 40,
                  stun: w == 2 ? 0.45 : 0.08,
                  lifesteal: 0.02,
                });
                burstFx(e.x, e.y - BODY_Y, 18, el);
              }
            }
          },
          draw() {
            const u = clamp(this.t / 0.16, 0, 1);
            const k = clamp((0.52 - this.t) * 4, 0, 1);
            if (hdNet.bat()) {
              hdNet.chem(x0, y0 - 8, R * 1.05, a, this.t / 0.52, { el, cung: NUA * 2.2, lat: f, day: 1.2 + w * 0.15 });
              if (w == 2) {
                hdNet.anh(HU_ANH_CUA_HE[el], x0 + Math.cos(a) * R * 0.55, y0 - 20 + Math.sin(a) * R * 0.55, 78, this.t / 0.52, {
                  el,
                  alpha: 0.78,
                  nhuom: 0.35,
                });
              }
              const z = a - f * NUA + f * NUA * 2 * u;
              if (u < 1) {
                bongBinh('dao_thu', x0 + Math.cos(z) * (R - 26), y0 - 8 + Math.sin(z) * (R - 26) * 0.8, z, 2.3 + w * 0.35);
              }
              gfx.light(x0 + Math.cos(a) * R * 0.6, y0 + Math.sin(a) * R * 0.6, 120, c, 0.9 * k);
              return;
            }
            // bốn vệt vuốt song song, vệt ngoài dài nhất
            for (let j = 0; j < 4; j++) {
              const r = R - 6 - j * (13 + w * 2);
              const P = cung(x0, y0 - 8, r, a - f * NUA, a - f * NUA + f * NUA * 2 * u, 9, 0.8);
              net(1, c, P, 13 - j, 0.6 * k);
              net(1, '#ffffff', P, 4.5, 0.95 * k);
            }
            const z = a - f * NUA + f * NUA * 2 * u;
            if (u < 1) {
              bongBinh('dao_thu', x0 + Math.cos(z) * (R - 26), y0 - 8 + Math.sin(z) * (R - 26) * 0.8, z, 2.3 + w * 0.35);
            }
            gfx.light(x0 + Math.cos(a) * R * 0.6, y0 + Math.sin(a) * R * 0.6, 120, c, 0.9 * k);
          },
        });
        for (let i = -2; i <= 2; i++) {
          const z = a + i * NUA * 0.4;
          later(0.08, () => dustFx(x0 + Math.cos(z) * R * 0.8, y0 + Math.sin(z) * R * 0.64, 4));
        }
        shakeScreen(4 + w * 3);
      });
    }
    later(0.98, () => {
      // thú vương gầm một tiếng, đất trước mặt dội ngược
      const x = x0 + Math.cos(a) * 62;
      const y = y0 + Math.sin(a) * 62;
      const trai = Math.cos(a) < 0;
      addFx({
        l: 0.62,
        draw() {
          const k = env(this.t, 0.62, 9, 5);
          drawSprite('m/wolf/3', x - Math.cos(a) * 26, y + 8 + Math.sin(a) * -20, {
            s: 3.1,
            fx: trai,
            t: c,
            a: 0.85 * k,
            d: DEPTH_TOP + 7,
          });
          for (let i = 0; i < 3; i++) {
            const r = 26 + ((this.t * 2.4 + i / 3) % 1) * 62;
            net(1, i % 2 ? '#ffffff' : c, cung(x0, y0 - 8, r + 34, a - 0.7, a + 0.7, 8, 0.8), 6, 0.7 * k);
          }
        },
      });
      boomFx(x, y, 48, el);
      hitArea(x, y, 58, 1.9 + 0.12 * n, el, { sk: 1, stun: 0.4, knockback: 60 });
      elementVerb(el, { t: 'fan', x: x0, y: y0, a, r: 100, w: 'dao', sm: 1 }, foesIn(x, y, 60));
      addSeal('dao', x, y, { a });
      shakeScreen(9);
      playSound('explosion', 0.8, 0.5);
    });
  },

  // Hải Hồng Phái: năm nhát nối nhau, mỗi nhát thả một ngọn triều đỏ, ngọn cuối cao nhất
  dao_hh(el, c, a, T) {
    ensureSeals('dao', 1, T);
    const p = game.p;
    const n = sealCount('dao');
    for (let w = 0; w < 5; w++) {
      const cuoi = w == 4;
      later(0.04 + w * 0.19, () => {
        const f = w % 2 ? -1 : 1;
        const x0 = p.x;
        const y0 = p.y;
        const LEN = cuoi ? 200 : 140 + w * 10;
        const HALF = cuoi ? 46 : 27 + w * 2;
        const L = cuoi ? 0.55 : 0.42;
        const nghieng = f * 0.3 * (cuoi ? 0 : 1);
        const da = new Set<Foe>();
        p.swing = { t: 0, d: 0.17, a, fr: cuoi ? [6, 7, 8] : [w % 2 ? 7 : 6, 8] };
        slashFx(a, 40 + w * 5, f, el, 1.5 + w * 0.16);
        playSound('slash', cuoi ? 0.6 : 0.95 + w * 0.08, 0.42);
        addFx({
          l: L,
          up() {
            const d = (this.t / L) * LEN;
            danhMoi(trongDai(x0, y0, a, d, HALF), da, (cuoi ? 2.5 : 1.08) + 0.05 * n, el, {
              a,
              knockback: cuoi ? 120 : 18,
              stun: cuoi ? 0.35 : 0,
              lifesteal: 0.02,
            });
          },
          draw() {
            const u = this.t / L;
            const d = 16 + u * LEN;
            const k = clamp((1 - u) * 5, 0, 1);
            const x = x0 + Math.cos(a) * d;
            const y = y0 - 9 + Math.sin(a) * d;
            const day = cuoi ? 19 : 11 + w;
            // ngọn triều là vành trăng nằm ngang, bọt trắng ở mép trước, nước rút phía sau
            const vanh = (lui: number, r: number): XY[] =>
              Array.from({ length: 11 }, (_, i) => {
                const s = (i / 10) * 2 - 1;
                const b = -(s * s) * r * 0.62 - lui + s * nghieng * r;
                return [x + Math.cos(a) * b - Math.sin(a) * s * r, y + Math.sin(a) * b + Math.cos(a) * s * r] as const;
              });
            net(1, c, vanh(13, HALF * 0.86), day * 1.2, 0.3 * k);
            net(1, c, vanh(5, HALF), day, 0.75 * k);
            net(1, '#ffffff', vanh(0, HALF * 1.04), 4.6, 0.95 * k);
            for (let i = 0; i < 5; i++) {
              const [X, Y] = vanh(-2, HALF)[2 * i + 1];
              gfx.ell(1, '#ffffff', X, Y - 3 * Math.abs(Math.sin(this.t * 14 + i)), 3.2, 2.6, 0.8 * k);
            }
            if (cuoi) {
              bongBinh('dao_lang', x - Math.cos(a) * 14, y - 8 - Math.sin(a) * 14, a, 2.6, k);
            }
            gfx.light(x, y, 90, c, 0.8 * k);
          },
          end() {
            const x = x0 + Math.cos(a) * LEN;
            const y = y0 + Math.sin(a) * LEN;
            addSparks(x, y, '#ffffff', cuoi ? 12 : 5, 110, { up: 80, g: 280 });
            if (cuoi) {
              boomFx(x, y, 40, el);
              elementVerb(
                el,
                { t: 'line', x: x0, y: y0, a, r: LEN * 0.75, w: 'dao', sm: 1 },
                [...da].filter((e) => !e.dead),
              );
              addSeal('dao', x0 + Math.cos(a) * 90, y0 + Math.sin(a) * 90, { a });
              playSound('explosion', 1, 0.45);
            }
          },
        });
        shakeScreen(cuoi ? 8 : 3);
      });
    }
  },

  // Hắc Ma Sơn: miệng ma há dưới chân bầy quái, hút vào rồi ngậm lại ba lần
  dao_hm(el, c, a, T) {
    ensureSeals('dao', 1, T);
    const p = game.p;
    const n = sealCount('dao');
    const { x, y } = T;
    const HUT = 1.05;
    const L = 2;
    const R = 60;
    let m = 0;
    /** Các lúc hai hàm ngậm lại */
    const NGAM = [1.05, 1.32, 1.62];
    playSound('portal', 0.55, 0.6);
    p.swing = { t: 0, d: 0.5, a, fr: [5, 5, 7, 8] };
    addFx({
      lay: 0,
      l: L,
      up(dt: number) {
        if (this.t < HUT) {
          pullTo(x, y, 128, 900 * dt);
          if (this.t > 0.15 + m * 0.18) {
            m++;
            for (const e of foesIn(x, y, 76)) {
              hitFoe(e, 0.3 + 0.012 * n, el, { sk: 1, lifesteal: 0.05 });
            }
          }
        }
      },
      draw() {
        const k = env(this.t, L, 4, 5);
        const r = R * Math.min(1, this.t * 3.2);
        gfx.ell(0, c, x, y, r * 1.16, r * 0.8, 0.35 * k);
        gfx.ell(0, '#0a0510', x, y, r * 1.04, r * 0.71, 0.92 * k);
        gfx.ell(0, '#3a0b22', x, y + 3, r * 0.7, r * 0.45, 0.85 * k);
        gfx.ell(0, '#0a0510', x, y + 5, r * 0.42, r * 0.26, 0.9 * k);
        // khí bị hút xoáy vào giữa
        for (let i = 0; i < 12 && this.t < HUT; i++) {
          const u = (this.t * 1.5 + i / 12) % 1;
          const z = i * 2.1 + u * 2.6;
          const q = (w: number, o: number): XY => [x + Math.cos(z + o) * w, y - 5 + Math.sin(z + o) * w * 0.68];
          gfx.line(1, i % 3 ? c : '#ffffff', ...q(118 * (1 - u), 0), ...q(118 * (1 - u) + 15, -0.16), 2.6, u * 0.8 * k);
        }
        // vòng nanh quanh miệng: dựng thẳng lúc há, chụm vào giữa lúc ngậm
        let ngam = 0;
        for (const t of NGAM) {
          const d = this.t - t;
          ngam = Math.max(ngam, d > -0.1 && d < 0 ? 1 + d * 10 : d >= 0 && d < 0.16 ? 1 - d / 0.16 : 0);
        }
        for (let i = 0; i < 12; i++) {
          const z = (i * TAU) / 12 + 0.2;
          const b = r * (1 - ngam * 0.6);
          const X = x + Math.cos(z) * b;
          const Y = y + Math.sin(z) * b * 0.68;
          const truoc = Math.sin(z) > 0;
          drawSprite('nt/nanh', X, Y, {
            r: Math.cos(z) * (-0.35 - ngam * 0.7) + (truoc ? 0 : 0),
            s: (0.85 + ngam * 0.55) * Math.min(1, this.t * 4),
            fx: Math.cos(z) > 0,
            t: i % 2 ? '#ffffff' : '#e8d8ff',
            a: k,
            d: DEPTH_TOP + (truoc ? 9 : 5),
          });
        }
        gfx.light(x, y, 130, c, (0.5 + ngam) * k);
      },
    });
    NGAM.forEach((t, i) =>
      later(t, () => {
        const cuoi = i == 2;
        hitArea(x, y, 64, (cuoi ? 2.1 : 1.15) + 0.07 * n, el, { sk: 1, stun: cuoi ? 0.5 : 0.25, lifesteal: 0.04, knockback: 0 });
        burstFx(x, y - 14, cuoi ? 42 : 28, el);
        ringFx(x, y, cuoi ? 82 : 60, cuoi ? '#ffffff' : c, 0.35, 0);
        shakeScreen(cuoi ? 11 : 6);
        playSound('hit_heavy', 0.65 + i * 0.08, 0.6);
        if (cuoi) {
          game.stop = 0.06;
          boomFx(x, y, 48, el);
          elementVerb(el, { t: 'ring', x, y, a, r: 40, w: 'dao' }, foesIn(x, y, 60));
          addSeal('dao', x, y, { a });
        }
      }),
    );
  },
};
