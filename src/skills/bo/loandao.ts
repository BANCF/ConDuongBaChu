// Chín chiêu của bộ Loan đao (T111, docs/117): 5 chiêu lĩnh ngộ và 4 vũ kỹ sách, xoay quanh bão cát xoáy thấp sát đất, múa đao trên đường chạy và thưởng khi chạy liên tục từ 0,6 giây.
import type { SkillCast } from '../../types';
import { dangChayLoanDao } from '../../combat/an-bo-loandao';
import { elementVerb } from '../../combat/element-verbs';
import { dustFx, noTrung, ringFx } from '../../combat/fx';
import { addSeal, ensureSeals, spendSeals } from '../../combat/seals';
import { haSangCanh, screenFlash } from '../../combat/vfx';
import { playSound } from '../../core/audio';
import { BODY_Y } from '../../core/constants';
import { addFx, later, shakeScreen } from '../../core/effects';
import { angleTo, clamp } from '../../core/math';
import { game } from '../../core/state';
import { walkTo } from '../../core/world';
import { OAnh, gfx, net } from '../../render/view';
import { dauDat, hien, ketHe, quaDa } from '../dai-chieu';
import { tanTro } from '../sach-tan-chung';
import { foesIn, purePathBonus, rootsBurst } from '../shared';
import { danhBo, khienBo, linhVucBo, veBinhBo, vungBinh } from './chung';
import { buiDaBay, locCatLoanDao } from './chung-2';
import { noKet } from './chung-3';

export const LOANDAO_CAST: Record<string, SkillCast> = {
  // 1. Khởi: múa đao lướt thấp cuốn bụi cát sát đất theo chân, gọi 3 Phong Đao Ảnh. Chạy liên tục >=0,6s +42%
  loandao_k(el, c, a) {
    const p = game.p;
    const mul = dangChayLoanDao() ? 1.42 : 1;
    walkTo(p, p.x + Math.cos(a) * 16, p.y + Math.sin(a) * 16);
    p.swing = { t: 0, d: 0.42, a, spin: 1, fr: [7] };
    playSound('slash', 1.18, 0.46);
    vungBinh('loandao', p.x, p.y - BODY_Y, 64, a, el, 0.4, 1.5);
    addFx({
      l: 0.48,
      draw() {
        const k = hien(this.t, 0.48, 0.05, 0.22);
        locCatLoanDao(p.x, p.y, 56, a + this.t * 9.5, el, { soDao: 3, alpha: k, coDao: 40 });
        gfx.light(p.x, p.y - 6, 95, c, 0.65 * k);
      },
    });
    for (let i = 0; i < 2; i++) {
      later(0.06 + i * 0.14, () => {
        for (const e of foesIn(p.x, p.y, 60)) {
          danhBo(e, 0.6 * mul, el, { a: angleTo(p, e), knockback: 28 });
          noTrung(e, 14, el, 0.82);
        }
        buiDaBay(p.x, p.y, el, 6, 95, 22);
        playSound('slash', 1.26 + i * 0.12, 0.34);
      });
    }
    for (let i = 0; i < 3; i++) {
      later(0.06 + i * 0.08, () => addSeal('loan_dao', p.x, p.y, { a: i }));
    }
  },

  // 2. Nối Linh: vừa chạy vừa xoay đao cuốn lốc bụi thấp sát đất cắt liên tiếp mọi quái ven đường. Chạy liên tục >=0,6s +44%
  loandao_linh(el, c, a, T) {
    const p = game.p;
    ensureSeals('loan_dao', 2, T);
    const mul = dangChayLoanDao() ? 1.44 : 1;
    const L = 1.2;
    p.haste = Math.max(p.haste, 1.4);
    // Không khóa attackT dài để người chơi vừa chạy vừa xoay đao tự do
    p.swing = { t: 0, d: 0.45, a, spin: 1, fr: [7] };
    playSound('swing', 1.15, 0.5);
    let m = 0;
    addFx({
      l: L,
      up() {
        if (m < 4 && this.t >= 0.08 + m * 0.26) {
          m++;
          for (const e of foesIn(p.x, p.y, 66)) {
            danhBo(e, 0.36 * mul, el, { a: angleTo(p, e) + 1.1, knockback: 22 });
            noTrung(e, 13, el, 0.8);
          }
          buiDaBay(p.x, p.y, el, 6, 95, 20);
          playSound('slash', 1.22 + m * 0.08, 0.32);
        }
      },
      draw() {
        const k = hien(this.t, L, 0.08, 0.26);
        locCatLoanDao(p.x, p.y, 64, a + this.t * 11, el, { soDao: 4, alpha: k, coDao: 44, bui: 0.52 });
        gfx.light(p.x, p.y - 6, 115, c, 0.68 * k);
      },
    });
    later(0.56, () => elementVerb(el, { t: 'arc', x: p.x, y: p.y, a, r: 60, arc: 6.2, w: 'dao', sm: 1 }, foesIn(p.x, p.y, 70)));
  },

  // 3. Nối Thể: khoác khiên 13%, tăng tốc chạy 3,5s và vừa chạy vừa xoay bão cát đẩy cắt quanh thân. Chạy liên tục >=0,6s +42%
  loandao_the(el, c, a) {
    const p = game.p;
    const mul = dangChayLoanDao() ? 1.42 : 1;
    khienBo(0.13, 4.8);
    p.haste = Math.max(p.haste, 3.5);
    const L = 1.8;
    p.swing = { t: 0, d: 0.48, a, spin: 1, fr: [7] };
    playSound('parry', 1.08, 0.5);
    let m = 0;
    addFx({
      l: L,
      up() {
        if (m < 5 && this.t >= 0.1 + m * 0.32) {
          m++;
          for (const e of foesIn(p.x, p.y, 74)) {
            danhBo(e, 1.12 * mul, el, { a: angleTo(p, e), knockback: 70 });
            noTrung(e, 15, el, 0.84);
          }
          if (m % 2 === 1) {
            buiDaBay(p.x, p.y, el, 7, 105, 22);
            playSound('slash', 1.08 + m * 0.06, 0.34);
          }
        }
      },
      draw() {
        const k = hien(this.t, L, 0.1, 0.3);
        locCatLoanDao(p.x, p.y, 72, a + this.t * 10.5, el, { soDao: 4, alpha: k, coDao: 48, bui: 0.56 });
        gfx.light(p.x, p.y - 6, 125, c, 0.72 * k);
      },
    });
    later(0.55, () => elementVerb(el, { t: 'arc', x: p.x, y: p.y, a, r: 66, arc: 6.2, w: 'dao', sm: 1 }, foesIn(p.x, p.y, 76)));
  },

  // 4. Nối Hồn: cuốn bụi cát thành vòng xoáy thấp tại T trói chân bầy, chậm 3s và khựng 0,55s. Chạy liên tục >=0,6s +44%
  loandao_hon(el, c, a, T) {
    const p = game.p;
    ensureSeals('loan_dao', 2, T);
    const mul = dangChayLoanDao() ? 1.44 : 1;
    const { x, y } = T;
    p.swing = { t: 0, d: 0.46, a, fr: [5, 6, 8, 8] };
    playSound('swing', 0.94, 0.52);
    vungBinh('loandao', p.x, p.y - BODY_Y, 68, a, el, 0.44, -1.5);
    addFx({
      l: 0.64,
      draw() {
        const k = hien(this.t, 0.64, 0.06, 0.24);
        locCatLoanDao(x, y, 56, a - this.t * 10, el, { soDao: 3, alpha: k, coDao: 42, bui: 0.54 });
        gfx.light(x, y - 6, 120, c, 0.72 * k);
      },
    });
    later(0.14, () => {
      const h = foesIn(x, y, 56);
      for (const e of h) {
        danhBo(e, 1.52 * mul, el, { a: angleTo(p, e), stun: 0.55 });
        e.slow = Math.max(e.slow, 3);
        noTrung(e, 15, el, 0.86);
      }
      dustFx(x, y, 10);
      buiDaBay(x, y, el, 10, 120, 28);
      shakeScreen(5);
      playSound('hit_heavy', 1.05, 0.46);
      elementVerb(el, { t: 'pt', x, y, a, w: 'dao', sm: 1 }, h);
    });
  },

  // 5. Hợp: tiêu hết Phong Đao Ảnh (>=3 ấn), vừa chạy vừa xoay đại bão cát cắt dồn rồi bung nổ. Chạy >=0,6s hay >=4 ấn +45%
  loandao_h(el, c, a) {
    const p = game.p;
    const l = spendSeals('loan_dao');
    const n = Math.max(3, l.length);
    const mul = dangChayLoanDao() || n >= 4 ? 1.45 : 1;
    const P = purePathBonus();
    p.haste = Math.max(p.haste, 1.8);
    p.invulnT = Math.max(p.invulnT, 0.55);
    p.swing = { t: 0, d: 0.65, a, spin: 1, fr: [7] };
    playSound('portal', 0.6, 0.62);
    haSangCanh(1.55);
    const L = 1.12;
    let tick = 0;
    addFx({
      l: L,
      up() {
        if (tick < 3 && this.t >= 0.14 + tick * 0.28) {
          tick++;
          for (const e of foesIn(p.x, p.y, 82)) {
            danhBo(e, 0.78 * mul * P, el, { a: angleTo(p, e) + 1.2 });
            e.slow = Math.max(e.slow, 2);
            noTrung(e, 15, el, 0.86);
          }
          buiDaBay(p.x, p.y, el, 10, 130, 30);
          playSound('slash', 1.0 + tick * 0.1, 0.42);
          shakeScreen(5);
        }
      },
      draw() {
        const k = hien(this.t, L, 0.1, 0.24);
        locCatLoanDao(p.x, p.y, 84, a + this.t * 12, el, { soDao: Math.min(6, n + 2), alpha: k, coDao: 56, bui: 0.62 });
        gfx.light(p.x, p.y - 8, 165, c, 0.85 * k);
      },
      end() {
        const bx = p.x;
        const by = p.y;
        screenFlash(c, net.bat() ? 0.2 : 0.1);
        const h = noKet('loandao', bx, by, 88, el, (1.92 + 0.18 * n) * mul * P, {
          stun: 0.55,
          knock: 80,
          cot: 170,
          rung: 13,
          khung: 0.08,
          anh: OAnh.LOC_LA,
          nhuomAnh: 0.2,
          dat: 'dat',
        });
        dustFx(bx, by, 14);
        buiDaBay(bx, by, el, 18, 160, 42);
        later(0.36, () => rootsBurst(bx, by, 54, 'dao', h));
      },
    });
  },

  // 6. Vũ kỹ Huyền thượng (g=6): Lưu Sa Hoàn Đao: vừa chạy vừa xoay hai nhịp lốc đao thấp sát đất quanh chân. Chạy liên tục >=0,6s +42%
  loandao_xoay(el, c, a) {
    const p = game.p;
    const mul = dangChayLoanDao() ? 1.42 : 1;
    p.haste = Math.max(p.haste, 1.5);
    p.swing = { t: 0, d: 0.46, a, spin: 1, fr: [7] };
    playSound('slash', 1.1, 0.54);
    addFx({
      l: 0.66,
      draw() {
        const u = this.t / 0.66;
        const k = hien(this.t, 0.66, 0.06, 0.24);
        locCatLoanDao(p.x, p.y, 76 * (0.85 + 0.15 * u), a + this.t * 12, el, { soDao: 4, alpha: k, coDao: 52, bui: 0.56 });
        gfx.light(p.x, p.y - 6, 140, c, 0.76 * k);
      },
    });
    later(0.1, () => {
      for (const e of foesIn(p.x, p.y, 76)) {
        danhBo(e, 2.05 * mul, el, { a: angleTo(p, e) + 1 });
        noTrung(e, 16, el, 0.86);
      }
      buiDaBay(p.x, p.y, el, 10, 125, 26);
      shakeScreen(5);
    });
    later(0.34, () => {
      const h = foesIn(p.x, p.y, 78);
      for (const e of h) {
        danhBo(e, 2.4 * mul, el, { a: angleTo(p, e), stun: 0.35 });
        e.slow = Math.max(e.slow, 2);
        noTrung(e, 17, el, 0.9);
      }
      dustFx(p.x, p.y, 12);
      shakeScreen(7);
      playSound('slash', 1.3, 0.52);
      elementVerb(el, { t: 'arc', x: p.x, y: p.y, a, r: 66, arc: 6.2, w: 'dao', sm: 1 }, h);
    });
  },

  // 7. Vũ kỹ Địa thượng (g=10): Hoàng Sa Quyển Nhận: trận bão cát sát đất 1,7s cuộn lưỡi đao cong xoáy cắt nhiều hồi rồi bung nổ. Chạy >=0,6s +44%
  loandao_cat(el, c, a, T) {
    const mul = dangChayLoanDao() ? 1.44 : 1;
    const { x, y } = T;
    const L = 1.7;
    game.p.swing = { t: 0, d: 0.52, a, fr: [5, 6, 8, 8] };
    playSound('magic_cast', 0.96, 0.56);
    dauDat(x, y, 86, el, 'dat', 1.75);
    let tick = 0;
    addFx({
      l: L,
      lay: 0,
      up() {
        if (tick < 4 && this.t >= 0.18 + tick * 0.34) {
          tick++;
          for (const e of foesIn(x, y, 86)) {
            danhBo(e, 1.08 * mul, el, { a: angleTo({ x, y }, e) + 1.2 });
            e.slow = Math.max(e.slow, 2.2);
            noTrung(e, 15, el, 0.85);
          }
          buiDaBay(x, y, el, 10, 125, 28);
          playSound('slash', 1.08 + tick * 0.1, 0.38);
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.16, 0.3);
        const pop = quaDa(clamp(t / 0.28, 0, 1));
        locCatLoanDao(x, y, 84 * pop, a + t * 9.5, el, { soDao: 5, alpha: k, coDao: 50, bui: 0.58 });
        gfx.light(x, y - 8, 155, c, 0.78 * k);
      },
      end() {
        noKet('loandao', x, y, 86, el, 2.38 * mul, {
          stun: 0.42,
          cot: 135,
          rung: 9,
          khung: 0.05,
          anh: OAnh.LOC_LA,
          nhuomAnh: 0.2,
          dat: 'dat',
        });
        dustFx(x, y, 12);
        ketHe(el, 'dao', x, y, a, 54);
      },
    });
  },

  // 8. Vũ kỹ Thiên thượng (g=14): Cuồng Phong Sa Vực: lĩnh vực bão cát 2,5s với 6 xoáy đao cong viền, lốc thấp cuốn cắt nhiều hồi rồi nổ tâm. Chạy >=0,6s +44%
  loandao_bao(el, c, a, T) {
    const mul = dangChayLoanDao() ? 1.44 : 1;
    const { x, y } = T;
    const R = 98;
    const L = 2.55;
    game.p.swing = { t: 0, d: 0.6, a, fr: [5, 6, 8, 8] };
    playSound('portal', 0.56, 0.64);
    haSangCanh(2.15);
    dauDat(x, y, R, el, 'dat', 2.4);
    linhVucBo(
      x,
      y,
      R,
      L,
      el,
      6,
      (vx, vy, i, u, k, t) => {
        if (net.bat()) {
          net.khoi(vx, vy + 2, 24 * u, (t * 0.9 + i * 0.16) % 1, { el: 'bui', alpha: 0.44 * k });
        }
        veBinhBo('loandao', el, vx, vy - 18 * u, t * 5 + i, 54 * u, 0.92 * k, 0.95, i % 2 > 0);
      },
      0.34,
    );
    let tick = 0;
    addFx({
      l: L,
      up() {
        if (tick < 5 && this.t >= 0.28 + tick * 0.4) {
          tick++;
          for (const e of foesIn(x, y, R)) {
            danhBo(e, 1.2 * mul, el, { a: angleTo({ x, y }, e) + 1.2 });
            e.slow = Math.max(e.slow, 2.4);
          }
          buiDaBay(x, y, el, 10, 135, 32);
          playSound('slash', 1.0 + tick * 0.08, 0.4);
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.2, 0.3);
        locCatLoanDao(x, y, R * 0.82, t * 8.5, el, { soDao: 5, alpha: 0.88 * k, coDao: 54, bui: 0.56 });
      },
      end() {
        screenFlash(c, net.bat() ? 0.18 : 0.1);
        noKet('loandao', x, y, R + 6, el, 3.85 * mul, {
          stun: 0.55,
          cot: 185,
          rung: 13,
          khung: 0.08,
          anh: OAnh.LOC_LA,
          nhuomAnh: 0.16,
          dat: 'dat',
        });
        dustFx(x, y, 14);
        ketHe(el, 'dao', x, y, a, 62);
      },
    });
  },

  // 9. Vũ kỹ Linh thượng (g=18): Thái Hoang Bão Sa Giới: đại giới bão cát 3,4s với 8 cột bụi đao viền, nhịp lặng rồi đại lốc đao quét sạch sân. Chạy >=0,6s +45%
  loandao_mac(el, c, a, T) {
    const mul = dangChayLoanDao() ? 1.45 : 1;
    const { x, y } = T;
    const R = 114;
    const L = 3.4;
    game.p.swing = { t: 0, d: 0.66, a, fr: [5, 6, 8, 8] };
    playSound('portal', 0.46, 0.7);
    haSangCanh(2.8, 1.32);
    dauDat(x, y, R, el, 'dat', 3.4);
    linhVucBo(
      x,
      y,
      R,
      L,
      el,
      8,
      (vx, vy, i, u, k, t, lang) => {
        if (net.bat()) {
          net.khoi(vx, vy + 2, 28 * u * (1 + lang * 0.15), (t + i * 0.12) % 1, { el: 'bui', alpha: 0.48 * k });
        }
        veBinhBo('loandao', el, vx, vy - 22 * u, t * 5.5 + i, 60 * u * (1 + lang * 0.14), 0.94 * k, 1, i % 2 > 0);
      },
      0.42,
    );
    let tick = 0;
    addFx({
      l: L,
      up() {
        if (tick < 6 && this.t >= 0.34 + tick * 0.42) {
          tick++;
          for (const e of foesIn(x, y, R + 4)) {
            danhBo(e, 1.52 * mul, el, { a: angleTo({ x, y }, e) + 1.2 });
            e.slow = Math.max(e.slow, 2.5);
          }
          if (tick % 2 === 0) {
            buiDaBay(x, y, el, 12, 150, 36);
            playSound('slash', 0.9 + tick * 0.08, 0.42);
            shakeScreen(4);
          }
        }
      },
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.22, 0.3);
        const lang = t > L - 0.42 ? clamp((t - (L - 0.42)) / 0.42, 0, 1) : 0;
        if (lang < 0.05) {
          locCatLoanDao(x, y, R * 0.86, t * 9, el, { soDao: 6, alpha: 0.88 * k, coDao: 58, bui: 0.58 });
        } else {
          // Nhịp lặng: bão cát co xoáy sát đất vào tâm, sáu đại loan đao dựng nghiêng sát mặt đất
          locCatLoanDao(x, y, R * (0.86 - lang * 0.42), t * 14, el, { soDao: 6, alpha: 0.94, coDao: 72, bui: 0.65 });
        }
      },
      end() {
        screenFlash('#fff6e4', net.bat() ? 0.22 : 0.11);
        addFx({
          l: 0.52,
          draw() {
            const u = this.t / 0.52;
            locCatLoanDao(x, y, R * (0.45 + 0.68 * u), a + u * 10, el, {
              soDao: 6,
              alpha: 1 - u * 0.35,
              coDao: 68,
              bui: 0.6,
            });
          },
        });
        noKet('loandao', x, y, R + 10, el, 5.6 * mul, {
          stun: 0.6,
          cot: 225,
          rung: 16,
          khung: 0.1,
          anh: OAnh.LOC_LA,
          nhuomAnh: 0.14,
          dat: 'dat',
        });
        tanTro(x, y - 16, el, 22, 175);
        dustFx(x, y, 16);
        ketHe(el, 'dao', x, y, a, 70);
      },
    });
  },
};
