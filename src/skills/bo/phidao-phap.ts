// Hai thần thông của bộ Phi đao (T111, docs/117): Tàn Ảnh Loạn Nhận (g 10) và Thiên Ảnh Tề Phóng (g 17).
import type { PowerRun } from './index';
import { dangSauThuan, kichSauThuan, phongHangDao } from '../../combat/an-bo-phidao';
import { burstFx, ringFx } from '../../combat/fx';
import { sealCount } from '../../combat/seals';
import { haSangCanh } from '../../combat/vfx';
import { playSound } from '../../core/audio';
import { BODY_Y } from '../../core/constants';
import { addFx, later, shakeScreen } from '../../core/effects';
import { angleTo, clamp } from '../../core/math';
import { game } from '../../core/state';
import { OAnh, gfx } from '../../render/view';
import { dauDat, hien, quaDa, vongTron } from '../dai-chieu';
import { foesIn } from '../shared';
import { color, hurt, near } from '../than-thong-chung';
import { bongToiVienSang, hangDaoManh, noLonBo } from './chung';

export const PHIDAO_POWER: Record<string, PowerRun> = {
  // 1. U Ảnh Phi Nhận Quyết (Địa g=10, luot): để lại tàn ảnh phóng loạt dao mảnh và mở 1s cường hóa; có Ảnh Nhận tăng 44%
  u_anh_phidao_quyet(v) {
    const p = game.p;
    const gan = near(p, 185, 1)[0];
    if (!gan) {
      return false;
    }
    const mul = sealCount('phi_dao') >= 1 ? 1.44 : 1;
    kichSauThuan(1.0);
    const ox = p.x;
    const oy = p.y;
    const { x, y } = gan;
    const a = angleTo(p, gan);
    const c = color('thuy');
    playSound('sword_swing', 1.4, 0.5);
    addFx({
      l: 0.52,
      draw() {
        const k = hien(this.t, 0.52, 0.06, 0.22);
        bongToiVienSang(ox, oy, 32, 'thuy', 0.9 * k, this.t * 7);
        hangDaoManh(ox, oy - BODY_Y, x, y - BODY_Y, 5, 'thuy', k, 20);
        gfx.light(x, y - 10, 140, c, 0.78 * k);
      },
    });
    later(0.12, () => {
      for (const e of foesIn(x, y, 78)) {
        hurt(e, v * mul, 'thuy', { a, stun: e.k === 'boss' ? 0 : 0.24 });
        burstFx(e.x, e.y - 10, 15, 'thuy', 0.85);
      }
      ringFx(x, y, 74, c, 0.3, 0);
      shakeScreen(5);
    });
  },

  // 2. Ảnh Nhận Tật Phong Điển (Linh g=17, chieu): gọi ba bóng tàn ảnh phóng quạt dao xuyên tụ; vừa thuấn thân 1s tăng 45%
  anh_nhan_phong_dien(v, q) {
    const p = game.p;
    const gan = near(p, 195, 1)[0];
    if (!gan) {
      return false;
    }
    const mul = dangSauThuan() ? 1.45 : 1;
    const { x, y } = gan;
    const a = angleTo(p, gan);
    const c = color('phong');
    const L = 0.76;
    playSound('sword_swing', 1.12, 0.6);
    haSangCanh(1.0);
    dauDat(x, y, 82, 'phong', 'chay', 1.4);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = hien(this.t, L, 0.08, 0.24);
        const pop = quaDa(clamp(u * 3.4, 0, 1));
        for (let i = 0; i < 3; i++) {
          const [ox, oy] = vongTron(x, y, 74 * pop, i, 3, a + this.t * 1.4);
          bongToiVienSang(ox, oy, 36 * pop, 'phong', 0.92 * k, this.t * 6 + i);
          hangDaoManh(ox, oy - BODY_Y, x, y - BODY_Y, 4, 'phong', k, 20);
        }
        gfx.light(x, y - 12, 180, c, 0.84 * k);
      },
    });
    later(0.16, () => {
      for (let i = 0; i < 3; i++) {
        const [ox, oy] = vongTron(x, y, 74, i, 3, a);
        phongHangDao(ox, oy, x + (x - ox) * 0.4, y + (y - oy) * 0.4, 24, v * 0.22 * mul, 'phong', { noReact: true });
      }
      for (const e of foesIn(x, y, 88)) {
        hurt(e, v * 0.45 * mul, 'phong', { a, stun: e.k === 'boss' ? 0 : 0.3 });
        burstFx(e.x, e.y - 10, 17, 'phong', 0.9);
      }
      noLonBo(x, y, 82, 'phong', 0.15, { noReact: true, cot: 168, rung: 10, khung: 0.05, anh: OAnh.KIEM_KHI, dat: 'chay' });
    });
    void q;
  },
};
