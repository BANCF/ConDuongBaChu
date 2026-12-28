// Hai thần thông của bộ Loan đao (T111, docs/117): Cát Cuốn Theo Chân (g 10) và Bão Loan Quét Trận (g 17).
import type { PowerRun } from './index';
import { dangChayLoanDao } from '../../combat/an-bo-loandao';
import { dustFx, noTrung, ringFx } from '../../combat/fx';
import { sealCount } from '../../combat/seals';
import { haSangCanh } from '../../combat/vfx';
import { playSound } from '../../core/audio';
import { addFx, later, shakeScreen } from '../../core/effects';
import { angleTo, clamp } from '../../core/math';
import { game } from '../../core/state';
import { OAnh, gfx } from '../../render/view';
import { dauDat, hien, quaDa } from '../dai-chieu';
import { foesIn } from '../shared';
import { color, hurt, near } from '../than-thong-chung';
import { noLonBo } from './chung';
import { buiDaBay, locCatLoanDao } from './chung-2';

export const LOANDAO_POWER: Record<string, PowerRun> = {
  // 1. Hoàng Sa Loan Đao Quyết (Địa g=10, chieu): cuốn lốc bụi cát thấp kèm lưỡi đao cong quét quanh thân; đang chạy >=0,6s +44%
  hoang_sa_loan_quyet(v, q) {
    const p = game.p;
    const gan = near(p, 160, 1)[0];
    if (!gan) {
      return false;
    }
    const mul = dangChayLoanDao() ? 1.44 : 1;
    const a = q.a;
    const c = color('phong');
    const L = 0.56;
    playSound('slash', 1.15, 0.54);
    addFx({
      l: L,
      draw() {
        const k = hien(this.t, L, 0.06, 0.24);
        locCatLoanDao(p.x, p.y, 82, a + this.t * 11, 'phong', { soDao: 4, alpha: k, coDao: 52, bui: 0.56 });
        gfx.light(p.x, p.y - 8, 145, c, 0.76 * k);
      },
    });
    later(0.14, () => {
      for (const e of foesIn(p.x, p.y, 88)) {
        hurt(e, v * mul, 'phong', { a: angleTo(p, e), stun: e.k === 'boss' ? 0 : 0.25 });
        noTrung(e, 16, 'phong', 0.88);
      }
      buiDaBay(p.x, p.y, 'phong', 10, 130, 30);
      ringFx(p.x, p.y, 82, c, 0.32, 0);
      shakeScreen(6);
    });
  },

  // 2. Kiếp Sa Lôi Loan Điển (Linh g=17, nhip 7,5s): xoáy bão cát lôi đao cắt quanh chân; từ 3 ấn hay chạy 0,6s +45%
  kiep_sa_loan_dien(v, q) {
    const p = game.p;
    const gan = near(p, 165, 1)[0];
    if (!gan) {
      return false;
    }
    const mul = dangChayLoanDao() || sealCount('loan_dao') >= 3 ? 1.45 : 1;
    const a = q.a;
    const c = color('loi');
    const L = 0.84;
    playSound('slash', 0.86, 0.6);
    haSangCanh(1.0);
    dauDat(p.x, p.y, 88, 'loi', 'dat', 1.45);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = hien(this.t, L, 0.08, 0.26);
        const pop = quaDa(clamp(u * 3.4, 0, 1));
        locCatLoanDao(p.x, p.y, 90 * pop, a + this.t * 12, 'loi', { soDao: 5, alpha: k, coDao: 58, bui: 0.6 });
        gfx.light(p.x, p.y - 8, 180, c, 0.84 * k);
      },
    });
    later(0.18, () => {
      for (const e of foesIn(p.x, p.y, 92)) {
        hurt(e, v * 0.45 * mul, 'loi', { a: angleTo(p, e), stun: e.k === 'boss' ? 0 : 0.28 });
        e.slow = Math.max(e.slow, 2.4);
        noTrung(e, 18, 'loi', 0.9);
      }
      buiDaBay(p.x, p.y, 'loi', 12, 145, 34);
      shakeScreen(7);
    });
    later(0.5, () => {
      noLonBo(p.x, p.y, 92, 'loi', v * 0.55 * mul, {
        noReact: true,
        stun: 0.38,
        cot: 175,
        rung: 10,
        khung: 0.05,
        anh: OAnh.SET_TIM,
        dat: 'dat',
      });
      dustFx(p.x, p.y, 12);
    });
  },
};
