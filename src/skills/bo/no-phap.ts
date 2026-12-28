// Hai thần thông của bộ Nỏ (T111, docs/117): Cơ Nỏ Đồng Phát (g 10) và Lôi Nỏ Tề Xạ (g 17).
import type { PowerRun } from './index';
import { banTiaNoThang, daLenDay, xuyenNapCoQuan } from '../../combat/an-bo-no';
import { burstFx, ringFx } from '../../combat/fx';
import { haSangCanh } from '../../combat/vfx';
import { playSound } from '../../core/audio';
import { BODY_Y } from '../../core/constants';
import { addFx, later, shakeScreen } from '../../core/effects';
import { angleTo, clamp } from '../../core/math';
import { game } from '../../core/state';
import { OAnh, gfx } from '../../render/view';
import { dauDat, hien, quaDa } from '../dai-chieu';
import { foesIn } from '../shared';
import { color, hurt, near } from '../than-thong-chung';
import { banhRangNo, muiTenThang, noLonBo, veBinhBo } from './chung';

export const NO_POWER: Record<string, PowerRun> = {
  // 1. Thiên Cơ Liên Nỏ Quyết (Địa g=10, chieu): nạp mọi Cơ Quan bắn loạt tên thẳng vào mục tiêu; đứng yên từ 0,6s +44%
  thien_co_no_quyet(v) {
    const p = game.p;
    const gan = near(p, 185, 1)[0];
    if (!gan) {
      return false;
    }
    const mul = daLenDay() ? 1.44 : 1;
    const a = angleTo(p, gan);
    const { x, y } = gan;
    const c = color('moc');
    playSound('arrow_shoot', 1.08, 0.52);
    xuyenNapCoQuan(p.x, p.y, a, 190, v * 0.16 * mul, 'moc', { moiCo: true, noReact: true });
    addFx({
      l: 0.52,
      draw() {
        const u = this.t / 0.52;
        const k = hien(this.t, 0.52, 0.06, 0.22);
        banhRangNo(p.x, p.y, 34 * quaDa(clamp(u * 3.4, 0, 1)), this.t * 6, 'moc', 0.8 * k, 8);
        veBinhBo('no', 'moc', p.x + Math.cos(a) * 18, p.y - BODY_Y + Math.sin(a) * 14, a, 62, 0.9 * k);
        muiTenThang(p.x, p.y - BODY_Y, x + Math.cos(a) * 40, y - BODY_Y + Math.sin(a) * 40, 3.6, 'moc', k);
        gfx.light(x, y - 10, 140, c, 0.78 * k);
      },
    });
    later(0.14, () => {
      for (const e of foesIn(x, y, 78)) {
        hurt(e, v * mul, 'moc', { a, stun: e.k === 'boss' ? 0 : 0.24 });
        burstFx(e.x, e.y - 10, 16, 'moc', 0.88);
      }
      ringFx(x, y, 76, c, 0.32, 0);
      shakeScreen(6);
    });
  },

  // 2. Cửu Lôi Cơ Quan Điển (Linh g=17, ket): dựng nỏ lôi bắn mũi cự tiễn xuyên thẳng và phá giáp; đứng yên từ 0,6s +45%
  loi_co_no_dien(v, q) {
    const p = game.p;
    const gan = near(p, 195, 1)[0];
    if (!gan) {
      return false;
    }
    const mul = daLenDay() ? 1.45 : 1;
    const a = angleTo(p, gan);
    const { x, y } = gan;
    const c = color('loi');
    const L = 0.78;
    playSound('arrow_shoot', 0.7, 0.62);
    haSangCanh(1.05);
    dauDat(x, y, 84, 'loi', 'nut', 1.45);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = hien(this.t, L, 0.08, 0.24);
        const pop = quaDa(clamp(u * 3.4, 0, 1));
        banhRangNo(p.x, p.y, 44 * pop, this.t * 7, 'loi', 0.85 * k, 10);
        veBinhBo('no', 'loi', p.x + Math.cos(a) * 20, p.y - BODY_Y + Math.sin(a) * 14, a, 86 * pop, 0.94 * k);
        const ex = p.x + Math.cos(a) * 210;
        const ey = p.y - BODY_Y + Math.sin(a) * 210;
        muiTenThang(p.x, p.y - BODY_Y, ex, ey, 4.8 * (1 - u * 0.35), 'loi', k);
        gfx.light(x, y - 12, 180, c, 0.85 * k);
      },
    });
    later(0.18, () => {
      banTiaNoThang(p.x, p.y, a, 210, 32, v * 0.45 * mul, 'loi', { day: 4.2, sunder: 3.5, noReact: true });
      for (const e of foesIn(x, y, 88)) {
        hurt(e, v * 0.55 * mul, 'loi', { a, stun: e.k === 'boss' ? 0 : 0.32 });
        e.sunder = Math.max(e.sunder, 3.5);
        burstFx(e.x, e.y - 10, 18, 'loi', 0.9);
      }
      noLonBo(x, y, 84, 'loi', 0.15, { noReact: true, cot: 170, rung: 10, khung: 0.05, anh: OAnh.SET_TIM, dat: 'nut' });
    });
    void q;
  },
};
