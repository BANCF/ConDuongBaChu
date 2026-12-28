// Hai thần thông của bộ Nhuyễn kiếm (T111, docs/117): Nhu Ảnh Hoán Kiếm (g 10) và Ngân Ti Khiên Bầy (g 17).
import type { PowerRun } from './index';
import { giatKeoNganXa, quanNganXa, vuaLuotNhuyenKiem } from '../../combat/an-bo-nhuyenkiem';
import { noTrung, ringFx } from '../../combat/fx';
import { sealCount } from '../../combat/seals';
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
import { noLonBo } from './chung';
import { daiUonChuS, dauRanMo } from './chung-2';

export const NHUYENKIEM_POWER: Record<string, PowerRun> = {
  // 1. Lưu Ngân Nhuyễn Kiếm Quyết (Địa g=10, luot): để lại dải lụa bạc uốn chữ S luồn cắt và quấn Ngân Xà Ấn; có quái mang ấn +44%
  luu_ngan_nhuyen_quyet(v, q) {
    const p = game.p;
    const gan = near(p, 165, 1)[0];
    if (!gan) {
      return false;
    }
    const mul = sealCount('nhuyen_kiem') >= 1 ? 1.44 : 1;
    const ox = p.x;
    const oy = p.y;
    const { x, y } = gan;
    const a = angleTo(p, gan);
    const c = color('thuy');
    const L = 0.54;
    playSound('swing', 1.36, 0.5);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = hien(this.t, L, 0.06, 0.22);
        daiUonChuS(ox, oy - BODY_Y, 138, a, u, 'thuy', { soCung: 3, bien: 30, day: 0.24, alpha: k, lat: 1 });
        daiUonChuS(ox, oy - BODY_Y, 132, a, u, 'thuy', { soCung: 2, bien: 26, day: 0.18, alpha: 0.85 * k, lat: -1 });
        gfx.light(x, y - 10, 140, c, 0.78 * k);
      },
    });
    later(0.12, () => {
      for (const e of foesIn(x, y, 82)) {
        hurt(e, v * mul, 'thuy', { a, stun: e.k === 'boss' ? 0 : 0.24 });
        e.slow = Math.max(e.slow, 2.2);
        quanNganXa(e);
        noTrung(e, 15, 'thuy', 0.86);
      }
      ringFx(x, y, 76, c, 0.3, 0);
      shakeScreen(5);
    });
    void q;
  },

  // 2. Hàn Xà Nhiễu Cốt Điển (Linh g=17, chieu): gọi đầu rắn sương uốn chữ S kéo tụ bầy làm chậm; vừa lướt né 1,5s +45%
  han_xa_nhuyen_dien(v, q) {
    const p = game.p;
    const gan = near(p, 175, 1)[0];
    if (!gan) {
      return false;
    }
    const mul = vuaLuotNhuyenKiem() ? 1.45 : 1;
    const { x, y } = gan;
    const a = angleTo(p, gan);
    const c = color('bang');
    const L = 0.8;
    playSound('swing', 1.05, 0.58);
    haSangCanh(1.0);
    dauDat(x, y, 84, 'bang', 'bang', 1.45);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = hien(this.t, L, 0.08, 0.26);
        const pop = quaDa(clamp(u * 3.4, 0, 1));
        daiUonChuS(x - Math.cos(a) * 76, y - BODY_Y - Math.sin(a) * 76, 152, a, u, 'bang', {
          soCung: 3,
          bien: 36 * pop,
          day: 0.26,
          alpha: k,
          lat: 1,
        });
        dauRanMo(x, y - 24, 52 * pop, a, 'bang', 0.86 * k);
        gfx.light(x, y - 12, 180, c, 0.84 * k);
      },
    });
    later(0.18, () => {
      giatKeoNganXa(x, y, 0, 'bang', { slow: 2.6, noReact: true });
      for (const e of foesIn(x, y, 88)) {
        hurt(e, v * mul, 'bang', { a, stun: e.k === 'boss' ? 0 : 0.3 });
        e.slow = Math.max(e.slow, 2.8);
        noTrung(e, 18, 'bang', 0.9);
      }
      noLonBo(x, y, 84, 'bang', 0.16, { noReact: true, cot: 168, rung: 10, khung: 0.05, anh: OAnh.RONG_NUOC, dat: 'bang' });
    });
    void q;
  },
};
