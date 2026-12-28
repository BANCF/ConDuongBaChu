// Hai thần thông của bộ Phủ (T111, docs/117): Phủ Ảnh Đốn Hạ (g 10) và Liệt Hỏa Hồi Phủ (g 17).
import type { PowerRun } from './index';
import { batVeLuoiPhu, heSoDonHa } from '../../combat/an-bo-phu';
import { dustFx, noTrung, ringFx } from '../../combat/fx';
import { addSeal } from '../../combat/seals';
import { haSangCanh } from '../../combat/vfx';
import { playSound } from '../../core/audio';
import { addFx, later, shakeScreen } from '../../core/effects';
import { angleTo } from '../../core/math';
import { game } from '../../core/state';
import { gfx } from '../../render/view';
import { dauDat, hien } from '../dai-chieu';
import { foesIn } from '../shared';
import { color, hurt, near } from '../than-thong-chung';
import { veBinhBo } from './chung';
import { damGoVang, noKet4, ranhCheDoiPhu, vetBoPhu } from './chung-4';

export const PHU_POWER: Record<string, PowerRun> = {
  // 1. Khai Mộc Đoạn Sơn Quyết (Địa g=10, chieu): gọi bóng lưỡi phủ bổ chẻ thẳng gây v công và cắm 1 Lưỡi Phủ; địch <40% máu +44%
  khai_moc_phu_quyet(v, q) {
    const p = game.p;
    const gan = near(p, 165, 1)[0];
    if (!gan) {
      return false;
    }
    const { x, y } = gan;
    const a = q.a;
    const c = color('tho');
    const L = 0.54;
    playSound('chop', 0.78, 0.56);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = hien(this.t, L, 0.06, 0.22);
        vetBoPhu(x, y, 86, a, u, 'tho', { alpha: k, toe: true });
        veBinhBo('phu', 'tho', x, y - 22, Math.PI * 0.45, 70, 0.92 * k);
        gfx.light(x, y - 10, 140, c, 0.78 * k);
      },
    });
    later(0.14, () => {
      for (const e of foesIn(x, y, 84)) {
        const m = heSoDonHa(e, 1.44);
        hurt(e, v * m, 'tho', { a: angleTo(p, e), stun: e.k === 'boss' ? 0 : 0.24 });
        noTrung(e, 16, 'tho', 0.88);
      }
      ranhCheDoiPhu(x - Math.cos(a) * 48, y - Math.sin(a) * 48, a, 102, 'tho', 1.25);
      addSeal('phu', x, y, { a });
      damGoVang(x, y - 6, 'tho', 10, 130);
      ringFx(x, y, 78, c, 0.3, 0);
      shakeScreen(6);
    });
  },

  // 2. Xích Diễm Phách Địa Điển (Linh g=17, ket): gọi mọi Lưỡi Phủ xoay lửa về tay rồi bổ chẻ đôi gây v công; địch <40% máu +45%
  xich_phu_khai_dien(v, q) {
    const p = game.p;
    const gan = near(p, 165, 1)[0];
    if (!gan) {
      return false;
    }
    const { x, y } = gan;
    const a = q.a;
    const c = color('hoa');
    const L = 0.8;
    playSound('chop', 0.64, 0.62);
    haSangCanh(1.0);
    dauDat(x, y, 88, 'hoa', 'chay', 1.45);
    batVeLuoiPhu(v * 0.14, 'hoa', { bonus: 1.45, giuAn: true, noReact: true });
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = hien(this.t, L, 0.08, 0.26);
        vetBoPhu(x, y, 102, a, u, 'hoa', { alpha: k, toe: true });
        veBinhBo('phu', 'hoa', x, y - 28, Math.PI * 0.5, 92, 0.94 * k, 1.05);
        gfx.light(x, y - 10, 175, c, 0.85 * k);
      },
    });
    later(0.22, () => {
      for (const e of foesIn(x, y, 90)) {
        const m = heSoDonHa(e, 1.45);
        hurt(e, v * 0.86 * m, 'hoa', { a, stun: e.k === 'boss' ? 0 : 0.34 });
        e.sunder = Math.max(e.sunder, 3);
        noTrung(e, 18, 'hoa', 0.92);
      }
      ranhCheDoiPhu(x - Math.cos(a) * 62, y - Math.sin(a) * 62, a, 128, 'hoa', 1.5);
      noKet4('phu', x, y, 88, 'hoa', 0.01, { noReact: true, rung: 10, khung: 0.05, dat: 'chay' });
      damGoVang(x, y - 8, 'hoa', 14, 150);
      dustFx(x, y, 10);
    });
  },
};
