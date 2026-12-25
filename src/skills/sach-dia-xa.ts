// Bốn vũ kỹ Địa cấp cho cung và trượng, mỗi vũ khí hai quyển (T56 đợt 2, docs/77). Dựng bằng các khuôn ở dai-chieu.ts.
import type { Foe, SkillCast } from '../types';
import { burstFx, slashFx } from '../combat/fx';
import { nutDat, ranhDat } from '../combat/hu-anh';
import { addSeal, ensureSeals, sealCount } from '../combat/seals';
import { haSangCanh } from '../combat/vfx';
import { playSound } from '../core/audio';
import { hitArea, hitFoe } from '../core/damage';
import { addFx, later, shakeScreen } from '../core/effects';
import { TAU, clamp, dist } from '../core/math';
import { game } from '../core/state';
import { ELEMENTS } from '../data/elements';
import { LoaiHat, OAnh, gfx, net } from '../render/view';
import {
  bay,
  giang,
  hien,
  ketHe,
  muaRoi,
  muot,
  noLon,
  phapTuong,
  raiDeu,
  tuoi,
  veAnh,
  veBinh,
  veThu,
  veTran,
  vongTron,
  vung,
} from './dai-chieu';
import { danhMoi, trongDai } from './tran-phai-chung';

export const SACH_DIA_XA: Record<string, SkillCast> = {
  // ===== CUNG =====
  // mũi tên hóa phượng bay vòng qua đầu bầy quái, rải lửa dọc đường rồi bổ nhào xuống
  cung_phung(el, c, a, T) {
    ensureSeals('cung', 1, T);
    const p = game.p;
    const n = sealCount('cung');
    playSound('slash', 0.8, 0.5);
    const { x, y } = T;
    const x0 = p.x;
    const y0 = p.y - 10;
    const L = 1.35;
    haSangCanh(L + 0.3);
    const vong = (u: number): [number, number] => {
      // bay tới đích, lượn một vòng rộng quanh đích
      const v = clamp(u / 0.34, 0, 1);
      if (u < 0.34) {
        return [x0 + (x - x0) * v, y0 + (y - 18 - y0) * v - Math.sin(v * Math.PI) * 26];
      }
      const z = ((u - 0.34) / 0.66) * TAU + a;
      return [x + Math.cos(z) * 62 - Math.cos(a) * 62 * (1 - 0), y - 18 + Math.sin(z) * 44 - Math.sin(a) * 44];
    };
    const cho = (u: number): [number, number, number] => {
      const [X, Y] = vong(u);
      const [X1, Y1] = vong(Math.min(1, u + 0.01));
      const [X2, Y2] = vong(Math.max(0, u - 0.01));
      return [X, Y, Math.atan2(Y1 - Y2, X1 - X2)];
    };
    let rai = 0;
    bay(
      L,
      cho,
      34,
      1.25 + 0.05 * n,
      el,
      { toiDa: 3, nhip: 0.3 },
      (X, Y, r, k, t) => {
        veThu(OAnh.PHUONG, el, X, Y, 48, r, k, 0.18);
        if (net.bat()) {
          net.tia(X - Math.cos(r) * 60, Y - Math.sin(r) * 60, 76, 34, r, 0.35, { el, alpha: 0.7 * k });
          net.hat({ x: X, y: Y, el, soLuong: 1, tocDo: 40, co: 4, doi: 0.8, trongLuc: 60 });
        }
        if (t > rai) {
          rai = t + 0.13;
          const gx = X;
          const gy = Y + 18;
          addFx({
            lay: 0,
            l: 0.9,
            draw() {
              if (net.bat()) {
                net.cot(gx, gy, 20, 38, 0.15 + (this.t / 0.9) * 0.85, { el });
              } else {
                gfx.glow(gx, gy - 6, 16, c, 0.6 * (1 - this.t / 0.9));
              }
            },
          });
        }
      },
      () => {
        giang(
          x,
          y,
          64,
          el,
          { t: 0.32, h: 200 },
          (X, Y, k, u) => veAnh(OAnh.PHUONG, el, X, Y - 16, 58 + 22 * u, k, { rot: 0.5, nhuom: 0.15, sang: 1.2 }),
          () => {
            noLon(x, y, 66, el, 3.5 + 0.16 * n, { stun: 0.4, cot: 170, anh: OAnh.PHUONG });
            ketHe(el, 'cung', x, y, a);
            addSeal('cung', x, y);
          },
        );
      },
    );
  },

  // tên bắn lên trời gọi chín cột sét đánh thành vòng, các cột nối nhau thành lưới rồi thiên lôi giáng giữa
  cung_vong(el, c, a, T) {
    ensureSeals('cung', 2, T);
    const n = sealCount('cung');
    const { x, y } = T;
    const R = 60;
    playSound('slash', 1.4, 0.5);
    haSangCanh(2.1);
    const COT = Array.from({ length: 9 }, (_, i) => vongTron(x, y, R, i, 9, a));
    COT.forEach(([X, Y], i) =>
      later(0.12 + i * 0.065, () => {
        addFx({
          l: 0.34,
          draw() {
            const u = this.t / 0.34;
            net.set(X + 18, Y - 220, X, Y, u, { el, day: 1.5, seed: i * 0.1 });
            gfx.light(X, Y, 70, c, 1 - u);
          },
        });
        hitArea(X, Y, 27, 0.75, el, { sk: 1, stun: 0.15 });
        burstFx(X, Y - 6, 17, el);
        playSound('magic_hit', 0.8 + i * 0.06, 0.32);
        shakeScreen(2.5);
      }),
    );
    later(0.72, () => {
      vung(
        x,
        y,
        R + 6,
        1.15,
        5,
        0.5 + 0.03 * n,
        el,
        { stun: 0.12 },
        (X, Y, k, t) => {
          veTran(X, Y, R + 8, el, k, t, 3);
          for (let i = 0; i < 9; i++) {
            const [ax, ay] = COT[i];
            const [bx, by] = COT[(i + 4) % 9];
            const [cx, cy] = COT[(i + 1) % 9];
            const nhay = (Math.floor(t * 20) * 0.13 + i * 0.11) % 1;
            net.set(ax, ay - 8, cx, cy - 8, 0.35, { el, alpha: 0.8 * k, day: 0.8, seed: nhay });
            if (i % 2 == Math.floor(t * 9) % 2) {
              net.set(ax, ay - 8, bx, by - 8, 0.4, { el, alpha: 0.55 * k, day: 0.6, seed: nhay });
            }
            gfx.glow(ax, ay - 8, 13, c, 0.6 * k);
          }
        },
        () => {
          addFx({
            l: 0.55,
            draw() {
              const u = this.t / 0.55;
              net.set(x - 30, y - 260, x, y, u, { el, day: 3, seed: 0.7 });
              veAnh(OAnh.SET_TIM, el, x, y - 52, 84, 1 - u * 0.5, { tuoi: tuoi(this.t, 0.55, 0.3), nhuom: 0.35, sang: 1.3 });
            },
          });
          noLon(x, y, 66, el, 3.6 + 0.16 * n, { stun: 0.6, rung: 12, khung: 0.07 });
          ketHe(el, 'cung', x, y, a);
          addSeal('cung', x, y);
        },
      );
    });
  },

  // ===== TRƯỢNG =====
  // bốn vòng băng gai lan ra từ tâm, đóng chặt cả bầy rồi cùng vỡ tan
  truong_bang(el, c, a, T) {
    ensureSeals('truong', 1, T);
    const n = sealCount('truong');
    const { x, y } = T;
    playSound('magic_cast', 0.9, 0.55);
    haSangCanh(1.6);
    const gai: [x: number, y: number, luc: number, cao: number][] = [[x, y, 0.1, 78]];
    for (let v = 1; v < 5; v++) {
      const m = 4 + v * 3;
      for (let i = 0; i < m; i++) {
        const [X, Y] = vongTron(x, y, v * 18, i, m, v * 0.7);
        gai.push([X, Y, 0.1 + v * 0.13, 58 - v * 7]);
      }
    }
    const VO = 1.25;
    for (let v = 1; v < 5; v++) {
      later(0.1 + v * 0.13, () => {
        const R = v * 18 + 12;
        for (const e of game.foes) {
          const d = Math.hypot(e.x - x, (e.y - y) / 0.75);
          if (d < R && d >= R - 32) {
            hitFoe(e, 1.05 + 0.04 * n, el, { sk: 1, stun: 0.95 });
          }
        }
        shakeScreen(3 + v);
        playSound('magic_hit', 1.2 - v * 0.1, 0.36);
      });
    }
    addFx({
      l: VO,
      draw() {
        for (const [X, Y, luc, cao] of gai) {
          const t = this.t - luc;
          if (t < 0) {
            continue;
          }
          const u = 1 - (1 - clamp(t / 0.14, 0, 1)) ** 3;
          if (net.bat()) {
            net.cot(X, Y + 3, cao * 0.42, cao * u, 0.32, { el, bienThe: 3, manh: 1.25, seed: (X * 0.017 + 9) % 1 });
          } else {
            gfx.line(1, '#ffffff', X, Y, X, Y - cao * u * 0.7, 3, 0.9);
            gfx.line(1, c, X, Y, X, Y - cao * u * 0.6, 7, 0.6);
          }
        }
        veTran(x, y, 92 * clamp(this.t * 2, 0, 1), el, hien(this.t, VO), this.t);
      },
      end() {
        noLon(x, y, 88, el, 3 + 0.15 * n, { stun: 0.3, anh: OAnh.BANG_NO, rung: 11 });
        for (const [X, Y] of gai.filter((_, i) => i % 3 == 0)) {
          net.hat({ x: X, y: Y, el: 'bang', loai: LoaiHat.MANH_BANG, soLuong: 4, tocDo: 170, co: 5, doi: 0.6, bayLen: 90 });
        }
        ketHe(el, 'truong', x, y, a, 60);
        addSeal('truong', x, y);
      },
    });
  },

  // mười hai vì sao băng rơi xiên phủ kín một vùng, rồi ngôi sao lớn nhất rơi sau cùng
  truong_sao(el, c, a, T) {
    ensureSeals('truong', 1, T);
    const n = sealCount('truong');
    const { x, y } = T;
    playSound('portal', 0.7, 0.5);
    haSangCanh(2);
    addFx({
      lay: 0,
      l: 1.9,
      draw() {
        veTran(x, y, 82, el, hien(this.t, 1.9), this.t, 3);
      },
    });
    const ve = (X: number, Y: number, k: number, r: number) => {
      veAnh(OAnh.THIEN_THACH, el, X + r * 0.3, Y - r * 0.4, r, k, { nhuom: el == 'hoa' ? 0.05 : 0.42, sang: 1.1 });
      if (net.bat()) {
        net.cau(X, Y, r * 0.45, Math.atan2(1, -0.55), { el, alpha: 0.8 * k, duoi: 3.2 });
      }
    };
    muaRoi(
      12,
      1.2,
      (i) => raiDeu(x, y, 74, (i * 5) % 12, 12, a),
      32,
      0.95 + 0.03 * n,
      el,
      { t: 0.32, h: 230, nghieng: -0.55, no: 28, tieng: 'explosion' },
      (X, Y, k) => ve(X, Y, k, 25),
    );
    later(1.42, () =>
      giang(
        x,
        y,
        78,
        el,
        { t: 0.45, h: 270, nghieng: -0.5 },
        (X, Y, k, u) => ve(X, Y, k, 52 + 22 * u),
        () => {
          noLon(x, y, 78, el, 4 + 0.17 * n, { stun: 0.5, rung: 14, khung: 0.08, cot: 150 });
          ketHe(el, 'truong', x, y, a, 56);
          addSeal('truong', x, y);
        },
      ),
    );
  },
};
