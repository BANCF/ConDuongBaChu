// Bốn vũ kỹ Địa cấp cho cung và trượng (T56 đợt 2, T74): dựng lại phượng lửa, lôi võng, băng phong và sao băng rõ hình.
import type { SkillCast } from '../types';
import { burstFx } from '../combat/fx';
import { addSeal, ensureSeals, sealCount } from '../combat/seals';
import { haSangCanh } from '../combat/vfx';
import { playSound } from '../core/audio';
import { hitArea, hitFoe } from '../core/damage';
import { addFx, later, shakeScreen } from '../core/effects';
import { TAU, clamp } from '../core/math';
import { game } from '../core/state';
import { LoaiHat, OAnh, gfx, net } from '../render/view';
import {
  bay,
  dauDat,
  giang,
  hien,
  ketHe,
  muaRoi,
  noLon,
  quaDa,
  raiDeu,
  tuoi,
  veAnh,
  veAnhDac,
  veThu,
  veTran,
  vongTron,
  vung,
} from './dai-chieu';
import { SACH_TAN } from './sach-tan';

export const SACH_DIA_XA: Record<string, SkillCast> = {
  // ===== CUNG =====
  // mũi tên hóa phượng bay vòng quanh bầy quái, rải hố lửa rực dưới đất rồi bổ nhào xuống giữa
  cung_phung(el, c, a, T) {
    ensureSeals('cung', 1, T);
    const p = game.p;
    const n = sealCount('cung');
    playSound('slash', 0.8, 0.5);
    const { x, y } = T;
    const x0 = p.x;
    const y0 = p.y - 10;
    const L = 1.35;
    haSangCanh(L + 0.4);
    const vong = (u: number): [number, number] => {
      const v = clamp(u / 0.34, 0, 1);
      if (u < 0.34) {
        return [x0 + (x - x0) * v, y0 + (y - 18 - y0) * v - Math.sin(v * Math.PI) * 26];
      }
      const z = ((u - 0.34) / 0.66) * TAU + a;
      return [x + Math.cos(z) * 62 - Math.cos(a) * 62, y - 18 + Math.sin(z) * 44 - Math.sin(a) * 44];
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
        veThu(OAnh.PHUONG, el, X, Y, 54 * quaDa(clamp(t / 0.2, 0, 1)), r, k, 0.08, 0.42);
        if (net.bat()) {
          net.tia(X - Math.cos(r) * 62, Y - Math.sin(r) * 62, 78, 34, r, 0.35, { el, alpha: 0.72 * k });
          net.hat({ x: X, y: Y, el, loai: LoaiHat.TIA_LUA, soLuong: 2, tocDo: 55, co: 4.2, doi: 0.75, trongLuc: 60 });
        }
        if (t > rai) {
          rai = t + 0.16;
          const gx = X;
          const gy = Y + 18;
          addFx({
            lay: 0,
            l: 1.05,
            draw() {
              const u = this.t / 1.05;
              const fade = 1 - u;
              if (net.bat()) {
                net.toiNen(gx, gy, 24, u, 0.38 * fade);
                veAnh(OAnh.DUNG_NHAM, el, gx, gy - 4, 24 * (0.8 + 0.25 * u), 0.82 * fade, {
                  det: 0.74,
                  nhuom: 0.1,
                  sang: 1.18,
                });
              } else {
                gfx.glow(gx, gy - 4, 16, c, 0.32 * fade);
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
          { t: 0.32, h: 108, tran: false },
          (X, Y, k, u) =>
            veAnhDac(OAnh.PHUONG, el, X, Y - 16, (60 + 22 * u) * quaDa(clamp(u * 3, 0, 1)), k, {
              rot: 0.45,
              nhuom: 0.08,
              sang: 1.3,
              nen: 0.48,
            }),
          () => {
            noLon(x, y, 66, el, 3.5 + 0.16 * n, {
              stun: 0.4,
              cot: 170,
              anh: OAnh.PHUONG,
              nhuomAnh: 0.08,
              dat: 'chay',
            });
            ketHe(el, 'cung', x, y, a);
            addSeal('cung', x, y);
          },
        );
      },
    );
  },

  // chín cột sét dựng lồng sấm mây tối cuộn quanh bầy quái rồi thiên lôi giáng nát tâm lưới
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
          l: 0.36,
          draw() {
            const u = this.t / 0.36;
            if (net.bat()) {
              net.set(X + 14, Y - 140, X, Y, u, { el, day: 1.8, seed: i * 0.1 });
              net.cot(X, Y + 4, 22, 74, u, { el, bienThe: 6, manh: 1.25 });
            } else {
              const mx1 = X + 9 + (i % 2 ? -6 : 6);
              const my1 = Y - 92;
              const mx2 = X + 4 + (i % 2 ? 5 : -5);
              const my2 = Y - 44;
              gfx.line(1, c, X + 14, Y - 140, mx1, my1, 4.5, 0.8 * (1 - u));
              gfx.line(1, c, mx1, my1, mx2, my2, 4.5, 0.8 * (1 - u));
              gfx.line(1, c, mx2, my2, X, Y, 4, 0.85 * (1 - u));
              gfx.line(1, '#f0e6ff', X + 14, Y - 140, mx1, my1, 1.6, 0.75 * (1 - u));
              gfx.line(1, '#f0e6ff', mx1, my1, mx2, my2, 1.6, 0.75 * (1 - u));
              gfx.line(1, '#f0e6ff', mx2, my2, X, Y, 1.4, 0.8 * (1 - u));
            }
            gfx.light(X, Y, 80, c, 1 - u);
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
          if (net.bat()) {
            net.toiNen(X, Y, R * 1.4, 0.35, 0.44 * k);
            net.khoi(X, Y - 42, R * 1.15, 0.35, { el: 'khoi', el2: el, alpha: 0.52 * k });
          }
          veTran(X, Y, R + 6, el, k, t, 3, 0.34);
          // lôi long và tia sét chớp rực bên trong lồng sét, không còn là mảng dây mảnh trơ trọi
          veAnh(OAnh.SET_TIM, el, X, Y - 24, 62 * quaDa(clamp(t / 0.25, 0, 1)), 0.76 * k, {
            nhuom: 0.14,
            sang: 1.25,
            nen: 0.3,
          });
          for (let i = 0; i < 9; i++) {
            const [ax, ay] = COT[i];
            const [bx, by] = COT[(i + 4) % 9];
            const [cx, cy] = COT[(i + 1) % 9];
            const nhay = (Math.floor(t * 20) * 0.13 + i * 0.11) % 1;
            if (net.bat()) {
              if (i % 3 == 0) {
                net.cot(ax, ay + 4, 16, 48, 0.32, { el, bienThe: 6, alpha: 0.75 * k, seed: i * 0.17 });
              }
              net.set(ax, ay - 10, cx, cy - 10, 0.35, { el, alpha: 0.9 * k, day: 1.15, seed: nhay });
              if (i % 2 == Math.floor(t * 9) % 2) {
                net.set(ax, ay - 10, bx, by - 10, 0.4, { el, alpha: 0.68 * k, day: 0.9, seed: nhay });
              }
            } else {
              if (i % 3 == 0) {
                gfx.line(1, c, ax, ay + 2, ax + (nhay - 0.5) * 8, ay - 46, 3.6, 0.55 * k);
                gfx.line(1, '#efe4ff', ax, ay + 2, ax + (nhay - 0.5) * 8, ay - 46, 1.3, 0.55 * k);
              }
              const mx = (ax + cx) * 0.5 + (nhay - 0.5) * 10;
              const my = (ay + cy) * 0.5 - 8 + (nhay - 0.5) * 7;
              gfx.line(1, c, ax, ay - 8, mx, my, 2.4, 0.75 * k);
              gfx.line(1, c, mx, my, cx, cy - 8, 2.4, 0.75 * k);
              if (i % 2 == Math.floor(t * 9) % 2) {
                const jx = (ax + bx) * 0.5 + (nhay - 0.5) * 14;
                const jy = (ay + by) * 0.5 - 10 + (nhay - 0.5) * 10;
                gfx.line(1, c, ax, ay - 10, jx, jy, 2.2, 0.62 * k);
                gfx.line(1, c, jx, jy, bx, by - 10, 2.2, 0.62 * k);
                gfx.line(1, '#efe4ff', ax, ay - 10, jx, jy, 1, 0.58 * k);
                gfx.line(1, '#efe4ff', jx, jy, bx, by - 10, 1, 0.58 * k);
              }
            }
          }
        },
        () => {
          addFx({
            l: 0.62,
            draw() {
              const u = this.t / 0.62;
              if (net.bat()) {
                net.set(x - 24, y - 160, x, y, u, { el, day: 3.2, seed: 0.7 });
              }
              veAnhDac(OAnh.SET_TIM, el, x, y - 38, 90 * quaDa(clamp(u * 4, 0, 1)), 1 - u * 0.45, {
                tuoi: tuoi(this.t, 0.62, 0.32),
                nhuom: 0.1,
                sang: 1.32,
                nen: 0.52,
              });
            },
          });
          noLon(x, y, 66, el, 3.6 + 0.16 * n, {
            stun: 0.6,
            rung: 12,
            khung: 0.07,
            cot: 170,
            dat: 'nut',
          });
          ketHe(el, 'cung', x, y, a);
          addSeal('cung', x, y);
        },
      );
    });
  },

  // ===== TRƯỢNG =====
  // tinh thể băng lớn nở ở tâm cùng bốn vòng gai băng sắc cạnh đóng chặt bầy rồi nổ tan thành mảnh băng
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
        const k = hien(this.t, VO, 0.14, 0.18);
        const mo = quaDa(clamp(this.t / 0.35, 0, 1));
        if (net.bat()) {
          net.toiNen(x, y, 98 * Math.min(1, mo), 0.35, 0.42 * k);
        }
        // tinh thể băng vẽ tay nở sắc nét ở tâm vòng băng phong
        veAnhDac(OAnh.BANG_NO, el, x, y - 6, 74 * mo, 0.9 * k, {
          det: 0.72,
          rot: this.t * 0.4,
          nhuom: 0.08,
          sang: 1.25,
          nen: 0.4,
        });
        for (let idx = 0; idx < gai.length; idx++) {
          const [X, Y, luc, cao] = gai[idx];
          const t = this.t - luc;
          if (t < 0) {
            continue;
          }
          // bỏ bớt một số gai chen chúc ở vòng trong để nhìn rõ khối tinh thể
          if (idx > 6 && idx % 2 === 1) {
            continue;
          }
          const u = quaDa(clamp(t / 0.16, 0, 1));
          if (net.bat()) {
            net.cot(X, Y + 3, cao * 0.44, cao * Math.min(1.08, u), 0.32, {
              el,
              bienThe: 3,
              manh: 1.3,
              seed: (X * 0.017 + 9) % 1,
            });
          } else {
            const ch = cao * Math.min(1.06, u) * 0.62;
            const nghieng = ((idx % 3) - 1) * 3.5;
            gfx.line(1, c, X, Y, X + nghieng * 0.4, Y - ch * 0.55, 5.2, 0.58 * k);
            gfx.line(1, c, X + nghieng * 0.4, Y - ch * 0.55, X + nghieng, Y - ch, 2.4, 0.62 * k);
            gfx.line(1, '#d8f6ff', X, Y - ch * 0.1, X + nghieng, Y - ch, 1.3, 0.72 * k);
          }
        }
      },
      end() {
        noLon(x, y, 88, el, 3 + 0.15 * n, {
          stun: 0.3,
          anh: OAnh.BANG_NO,
          nhuomAnh: 0.06,
          rung: 12,
          dat: 'bang',
        });
        if (net.bat()) {
          for (let i = 0; i < gai.length; i += 3) {
            const [X, Y] = gai[i];
            net.hat({ x: X, y: Y, el: 'bang', loai: LoaiHat.MANH_BANG, soLuong: 5, tocDo: 185, co: 5.2, doi: 0.65, bayLen: 95 });
          }
        }
        ketHe(el, 'truong', x, y, a, 60);
        addSeal('truong', x, y);
      },
    });
  },

  // tinh vân mở khe trên trời trút mười hai thiên thạch xiên xuống, cuối cùng sao băng khổng lồ giáng nát mặt đất
  truong_sao(el, c, a, T) {
    ensureSeals('truong', 1, T);
    const n = sealCount('truong');
    const { x, y } = T;
    playSound('portal', 0.7, 0.5);
    haSangCanh(2.0);
    addFx({
      l: 1.9,
      draw() {
        const k = hien(this.t, 1.9, 0.22, 0.32);
        const pop = quaDa(clamp(this.t / 0.32, 0, 1));
        veAnhDac(OAnh.TINH_VAN, el, x + 32, y - 52, 68 * pop, 0.9 * k, {
          rot: this.t * 1.1,
          det: 0.5,
          nhuom: 0.1,
          sang: 1.25,
          nen: 0.72,
        });
        veTran(x, y, 78, el, k, this.t, 3, 0.3);
      },
    });
    const ve = (X: number, Y: number, k: number, r: number) => {
      veAnhDac(OAnh.THIEN_THACH, el, X + r * 0.22, Y - r * 0.3, r, k, {
        nhuom: el == 'hoa' ? 0.05 : 0.24,
        sang: 1.25,
        nen: 0.42,
      });
      if (net.bat()) {
        net.cau(X, Y, r * 0.42, Math.atan2(1, -0.55), { el, alpha: 0.85 * k, duoi: 3.0 });
      }
    };
    muaRoi(
      12,
      1.2,
      (i) => raiDeu(x, y, 74, (i * 5) % 12, 12, a),
      32,
      0.95 + 0.03 * n,
      el,
      { t: 0.32, h: 122, nghieng: -0.55, no: 32, tieng: 'explosion' },
      (X, Y, k) => ve(X, Y, k, 32),
    );
    later(1.42, () =>
      giang(
        x,
        y,
        78,
        el,
        { t: 0.45, h: 120, nghieng: -0.5, tran: false },
        (X, Y, k, u) => ve(X, Y, k, (58 + 20 * u) * quaDa(clamp(u * 3, 0, 1))),
        () => {
          noLon(x, y, 78, el, 4 + 0.17 * n, {
            stun: 0.5,
            rung: 14,
            khung: 0.08,
            cot: 165,
            anh: OAnh.DUNG_NHAM,
            nhuomAnh: el === 'hoa' ? 0.08 : 0.3,
            dat: 'chay',
          });
          ketHe(el, 'truong', x, y, a, 56);
          addSeal('truong', x, y);
        },
      ),
    );
  },
  ...SACH_TAN,
};
