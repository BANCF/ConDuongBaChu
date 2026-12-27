// Mẻ 4b: Bảy vũ kỹ Thiên cấp (g 12..15, T91) cho quyền, cung, trượng và chung_quy: pháp tướng hay thú khí lớn, vùng rộng biến đổi 2,4-2,7s, nhịp cuối bùng nổ.
import type { SkillCast } from '../types';
import { addSeal, ensureSeals, sealCount } from '../combat/seals';
import { haSangCanh, screenFlash } from '../combat/vfx';
import { playSound } from '../core/audio';
import { addShield, healHero } from '../core/damage';
import { addFx, later, shakeScreen } from '../core/effects';
import { TAU, clamp, dist } from '../core/math';
import { game } from '../core/state';
import { OAnh, gfx, net } from '../render/view';
import {
  bay,
  dauDat,
  giang,
  hien,
  ketHe,
  muaRoi,
  noLon,
  phapTuong,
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
import { foesIn } from './shared';
import { luoiTrangKhuyet, sauLuot, tanTro, tayChung } from './sach-tan-chung';
import { trongDai } from './tran-phai-chung';

export const SACH_TAN_THIEN_2: Record<string, SkillCast> = {
  // 40. Cự Linh Khai Sơn (quyen g=12): Kim Thân mở vùng đá nứt 2.4s, 6 quyền nặng rồi dậm chốt; áp sát <=60 tăng 40%
  quyen_thach(el, c, a, T) {
    ensureSeals('quyen', 2, T);
    const p = game.p;
    const n = sealCount('quyen');
    const mul = dist(p, T) <= 62 ? 1.4 : 1;
    const { x, y } = T;
    const R = 92;
    const L = 2.4;
    phapTuong(OAnh.KIM_THAN, el, 2.0, 72, 60, 0.1, 0.5);
    dauDat(x, y, R, el, 'dat', L + 0.4);
    vung(
      x,
      y,
      R,
      L - 0.35,
      6,
      (0.68 + 0.03 * n) * mul,
      el,
      { lay: 0 },
      (X, Y, k, t) => {
        veTran(X, Y, R, el, k, t, 1, 0.34);
        const i = Math.floor(t * 3) % 6;
        const [qx, qy] = vongTron(X, Y, 44, i, 6, a);
        veAnhDac(OAnh.CHUONG_VANG, el, qx, qy - 16, 46, 0.85 * k, { nhuom: 0.14, sang: 1.28, nen: 0.4 });
      },
      () =>
        giang(
          x,
          y,
          R,
          el,
          { t: 0.36, h: 112, tran: false },
          (X, Y, k, u) => {
            veAnhDac(OAnh.NUI, el, X, Y - 24, 78 + 18 * u, k, { nhuom: 0.08, sang: 1.3, nen: 0.58 });
          },
          () => {
            screenFlash(c, net.bat() ? 0.24 : 0.12);
            noLon(x, y, R + 8, el, (4.3 + 0.16 * n) * mul, { stun: 0.75, cot: 195, dat: 'dat', anh: OAnh.NUI });
            ketHe(el, 'quyen', x, y, a, 58);
            addSeal('quyen', x, y);
          },
        ),
    );
  },

  // 41. Bão Phong Long Quyền (quyen g=13): giao long gió cuốn bão vực 2.5s hút bầy -> đấm lốc nổ; sau lướt né +45%
  quyen_bao(el, c, a, T) {
    ensureSeals('quyen', 2, T);
    const n = sealCount('quyen');
    const mul = sauLuot() ? 1.45 : 1;
    const { x, y } = T;
    const R = 94;
    const L = 2.5;
    playSound('swing', 0.48, 0.65);
    haSangCanh(L);
    dauDat(x, y, R, el, 'nut', L + 0.4);
    vung(
      x,
      y,
      R,
      L,
      6,
      (0.68 + 0.03 * n) * mul,
      el,
      { keo: true },
      (X, Y, k, t) => {
        veTran(X, Y, R, el, k, t, 3, 0.34);
        const z = a + t * 3.6;
        veThu(
          OAnh.RONG_NUOC,
          'phong',
          X + Math.cos(z) * 56,
          Y - 22 + Math.sin(z) * 34,
          72,
          z + Math.PI / 2,
          0.92 * k,
          0.28,
          0.48,
        );
        luoiTrangKhuyet(X, Y - 14, R * 0.92, z, (t * 2.2) % 1, el, { cung: 3.4, day: 1.65, alpha: 0.76 * k });
      },
      () => {
        screenFlash('#d8fff0', net.bat() ? 0.24 : 0.12);
        noLon(x, y, R + 8, el, (4.5 + 0.18 * n) * mul, { stun: 0.7, knock: 120, cot: 205, anh: OAnh.CHUONG_VANG });
        tanTro(x, y - 10, el, 20, 135);
        ketHe(el, 'quyen', x, y, a, 60);
        addSeal('quyen', x, y);
      },
    );
  },

  // 42. Bắc Đẩu Lạc Tinh (cung g=12): 7 sao Bắc Đẩu trải lưới 2.4s + mưa tên sao + cột quang hội tụ; đứng yên bắn xa >=75 +45%
  cung_dau(el, c, a, T) {
    ensureSeals('cung', 2, T);
    const p = game.p;
    const n = sealCount('cung');
    const mul = !p.moving && dist(p, T) >= 75 ? 1.45 : 1;
    const { x, y } = T;
    const R = 92;
    const L = 2.4;
    const dau: [number, number][] = [
      [-64, -22],
      [-40, -14],
      [-18, -8],
      [6, -4],
      [26, 16],
      [54, 14],
      [58, -14],
    ];
    playSound('portal', 1.15, 0.58);
    haSangCanh(L);
    dauDat(x, y, R, el, 'bang', L + 0.4);
    addFx({
      l: L,
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.2, 0.26);
        veTran(x, y, R, el, k, t, 3, 0.32);
        veAnhDac(OAnh.TINH_VAN, el, x, y - 54, 72 * quaDa(clamp(t / 0.3, 0, 1)), 0.84 * k, {
          det: 0.52,
          rot: t * 0.9,
          nhuom: 0.14,
          sang: 1.28,
          nen: 0.52,
        });
        for (let i = 0; i < dau.length; i++) {
          const [dx, dy] = dau[i];
          const [ex, ey] = dau[(i + 1) % dau.length];
          if (i < dau.length - 1) {
            if (net.bat()) {
              net.doanTia(x + dx, y + dy - 8, x + ex, y + ey - 8, 2.6, { el: 'trang', el2: el, alpha: 0.85 * k });
            } else {
              gfx.line(1, '#ffffff', x + dx, y + dy - 8, x + ex, y + ey - 8, 2, 0.85 * k);
            }
          }
          gfx.glow(x + dx, y + dy - 8, 12, c, 0.7 * k);
        }
        gfx.light(x, y - 16, 195, c, 0.85 * k);
      },
    });
    muaRoi(
      20,
      1.75,
      (i) => raiDeu(x, y, R * 0.88, (i * 5) % 20, 20, a),
      28,
      (0.45 + 0.02 * n) * mul,
      el,
      { t: 0.2, h: 118, no: 18 },
      (X, Y, k) => {
        if (net.bat()) {
          net.tia(X, Y - 42, 46, 11, Math.PI / 2, 0.25, { el: 'trang', el2: el, alpha: k });
        } else {
          gfx.line(1, '#ffffff', X, Y - 24, X, Y - 4, 2.2, 0.9 * k);
        }
      },
    );
    later(L - 0.18, () => {
      screenFlash('#e8f4ff', net.bat() ? 0.26 : 0.12);
      noLon(x, y, R + 6, el, (4.2 + 0.16 * n) * mul, { stun: 0.65, cot: 225, anh: OAnh.TINH_VAN, nhuomAnh: 0.1 });
      ketHe(el, 'cung', x, y, a, 58);
      const e0 = foesIn(x, y, R)[0];
      if (e0) {
        addSeal('cung', e0.x, e0.y, { e: e0 });
      }
    });
  },

  // 43. Thanh Loan Mạn Vũ (cung g=14): Thanh Loan vẽ vòng lửa 2.6s bắn quạt lông -> bổ chốt; >=2 quái thẳng hàng +40%
  cung_loan(el, c, a, T) {
    ensureSeals('cung', 2, T);
    const p = game.p;
    const n = sealCount('cung');
    const mul = trongDai(p.x, p.y, a, 210, 46, 0).length >= 2 ? 1.4 : 1;
    const { x, y } = T;
    const R = 94;
    const L = 2.6;
    playSound('boss_roar', 1.6, 0.45);
    haSangCanh(L);
    dauDat(x, y, R, el, 'chay', L + 0.4);
    bay(
      2.0,
      (u) => {
        const z = a + u * TAU * 1.5;
        return [x + Math.cos(z) * 76, y + Math.sin(z) * 50, Math.atan2(Math.cos(z) * 0.66, -Math.sin(z))];
      },
      40,
      (1.15 + 0.04 * n) * mul,
      el,
      { toiDa: 3, nhip: 0.4 },
      (X, Y, r, k) => {
        veThu(OAnh.PHUONG, el, X, Y - 20, 72, r, k, 0.14, 0.48);
        if (net.bat()) {
          net.tia(X - Math.cos(r) * 58, Y - 18 - Math.sin(r) * 58, 66, 26, r, 0.3, { el, alpha: 0.78 * k });
        }
      },
    );
    vung(
      x,
      y,
      R,
      L - 0.35,
      5,
      (0.55 + 0.025 * n) * mul,
      el,
      { lay: 0 },
      (X, Y, k, t) => {
        veTran(X, Y, R, el, k, t, 2, 0.34);
      },
      () =>
        giang(
          x,
          y,
          R,
          el,
          { t: 0.34, h: 118, tran: false },
          (X, Y, k, u) => {
            veAnhDac(OAnh.PHUONG, el, X, Y - 20, 74 + 18 * u, k, { rot: 0.42, nhuom: 0.1, sang: 1.32, nen: 0.52 });
          },
          () => {
            screenFlash(c, net.bat() ? 0.24 : 0.12);
            noLon(x, y, R + 8, el, (4.4 + 0.18 * n) * mul, { stun: 0.65, cot: 215, dat: 'chay', anh: OAnh.PHUONG });
            ketHe(el, 'cung', x, y, a, 60);
            const e0 = foesIn(x, y, R)[0];
            if (e0) {
              addSeal('cung', e0.x, e0.y, { e: e0 });
            }
          },
        ),
    );
  },

  // 44. Âm Dương Nghịch Trận (truong g=13): bát quái đen trắng khổng lồ 2.5s xoay hút đẩy -> bùng sáng; nối chiêu +40%
  truong_am(el, c, a, T) {
    ensureSeals('truong', 2, T);
    const p = game.p;
    const n = sealCount('truong');
    const mul = p.link >= 1 ? 1.4 : 1;
    const { x, y } = T;
    const R = 94;
    const L = 2.5;
    playSound('portal', 0.65, 0.62);
    haSangCanh(L);
    dauDat(x, y, R, el, 'nut', L + 0.4);
    vung(
      x,
      y,
      R,
      L,
      6,
      (0.68 + 0.03 * n) * mul,
      el,
      { keo: true },
      (X, Y, k, t) => {
        veAnhDac(OAnh.BAT_QUAI, el, X, Y, R * quaDa(clamp(t / 0.34, 0, 1)), 0.88 * k, {
          det: 0.66,
          rot: t * 1.6,
          tuoi: tuoi(t, L, 0.34),
          nhuom: 0.14,
          sang: 1.24,
          nen: 0.54,
        });
        for (const s of [0, Math.PI]) {
          const z = -t * 3.4 + s;
          const ox = X + Math.cos(z) * 44;
          const oy = Y - 10 + Math.sin(z) * 28;
          veAnh(s ? OAnh.TRANG : OAnh.NHAT, s ? 'trang' : el, ox, oy, 26, 0.9 * k, { nhuom: 0.08, sang: 1.3 });
        }
        gfx.light(X, Y - 12, 200, c, 0.85 * k);
      },
      () => {
        screenFlash('#ffffff', net.bat() ? 0.26 : 0.14);
        noLon(x, y, R + 8, el, (4.5 + 0.18 * n) * mul, { stun: 0.72, cot: 220, anh: OAnh.BAT_QUAI, nhuomAnh: 0.1 });
        ketHe(el, 'truong', x, y, a, 60);
        addSeal('truong', x, y);
      },
    );
  },

  // 45. Vạn Đằng Trấn Uyên (truong g=15): pháp tướng Mộc Thần dựng rừng dây leo rộng 2.7s hút máu -> siết nổ; dồn >=3 quái +45%
  truong_moc(el, c, a, T) {
    ensureSeals('truong', 2, T);
    const n = sealCount('truong');
    const { x, y } = T;
    const R = 98;
    const L = 2.65;
    const dong = foesIn(x, y, R + 8).length >= 3;
    const mul = dong ? 1.45 : 1;
    phapTuong(OAnh.KIM_THAN, 'moc', 2.2, 72, 62, 0.38, 0.48);
    if (dong) {
      healHero(game.p.max * 0.08);
    }
    const day = Array.from({ length: 8 }, (_, i) => vongTron(x, y, R * 0.92, i, 8, a));
    dauDat(x, y, R, el, 'nut', L + 0.4);
    vung(
      x,
      y,
      R,
      L,
      6,
      (0.72 + 0.03 * n) * mul,
      el,
      { hut: 0.05, keo: true },
      (X, Y, k, t) => {
        veTran(X, Y, R, el, k, t, 2, 0.32);
        veAnhDac(OAnh.LOC_LA, el, X, Y - 12, 74 * quaDa(clamp(t / 0.34, 0, 1)), 0.86 * k, {
          det: 0.74,
          rot: t * 1.1,
          nhuom: 0.2,
          sang: 1.24,
          nen: 0.46,
        });
        for (let i = 0; i < 8; i++) {
          const [dx, dy] = day[i];
          if (net.bat()) {
            net.doanTia(X, Y - 10, dx, dy - 10, 3.2, { el: 'moc', el2: el, alpha: 0.82 * k });
            net.cot(dx, dy + 3, 14, 48 * k, 0.3, { el: 'moc', alpha: 0.82 * k });
          } else {
            gfx.line(1, c, X, Y - 10, dx, dy - 10, 2.8, 0.8 * k);
          }
        }
      },
      () => {
        screenFlash('#d8ff9c', net.bat() ? 0.24 : 0.12);
        noLon(x, y, R + 8, el, (4.8 + 0.18 * n) * mul, { stun: 0.78, hut: 0.06, cot: 220, anh: OAnh.LOC_LA });
        tanTro(x, y - 10, el, 22, 135);
        ketHe(el, 'truong', x, y, a, 62);
        addSeal('truong', x, y);
      },
    );
  },

  // 47. Huyền Quy Đạp Lãng (chung g=14): Huyền Quy khổng lồ mở thủy vực 2.6s tạo khiên, 3 triều rồi dậm nổ; còn khiên/dưới 70% máu +45%
  chung_quy(el, c, a, T) {
    const p = game.p;
    const mul = p.shieldHp > 0 || p.hp < p.max * 0.7 ? 1.45 : 1;
    addShield(p.max * 0.18, 6);
    const { x, y } = T;
    const R = 96;
    const L = 2.6;
    playSound('portal', 0.55, 0.62);
    haSangCanh(L);
    dauDat(x, y, R, el, 'nuoc', L + 0.4);
    vung(
      x,
      y,
      R,
      L - 0.35,
      6,
      0.72 * mul,
      el,
      { lay: 0 },
      (X, Y, k, t) => {
        veTran(X, Y, R, el, k, t, 2, 0.34);
        veAnhDac(OAnh.HUYEN_QUY, el, X, Y - 46, 76 * quaDa(clamp(t / 0.3, 0, 1)), 0.9 * k, {
          nhuom: 0.14,
          sang: 1.24,
          nen: 0.52,
        });
        const rr = 22 + R * ((t * 1.2) % 1);
        if (net.bat()) {
          net.song(X, Y, rr, (t * 1.2) % 1, { el: 'thuy', el2: el, alpha: 0.74 * k });
        } else {
          gfx.ring(1, c, X, Y, rr, rr * 0.66, 3.2, 0.75 * k);
        }
      },
      () =>
        giang(
          x,
          y,
          R,
          el,
          { t: 0.35, h: 110, tran: false },
          (X, Y, k, u) => {
            veAnhDac(OAnh.HUYEN_QUY, el, X, Y - 24, 82 + 16 * u, k, { nhuom: 0.1, sang: 1.3, nen: 0.56 });
          },
          () => {
            screenFlash('#bfe8ff', net.bat() ? 0.24 : 0.12);
            const trung = noLon(x, y, R + 8, el, 4.6 * mul, {
              stun: 0.78,
              cot: 215,
              dat: 'nuoc',
              anh: OAnh.SONG_THAN,
              nhuomAnh: 0.1,
            });
            for (const e of trung) {
              e.slow = Math.max(e.slow, 3.5);
            }
            ketHe(el, tayChung(), x, y, a, 60);
            shakeScreen(14);
          },
        ),
    );
  },
};
