// Hai thần thông của bộ Kích (T111, docs/117): Xung Phong Phất Kỳ (g 10) và Lôi Kỳ Câu Xuyên (g 17).
import type { PowerRun } from './index';
import { coChienKy, heSoXungTran, khacChienKy, mocKeoChienKy } from '../../combat/an-bo-kich';
import { noTrung, ringFx } from '../../combat/fx';
import { haSangCanh } from '../../combat/vfx';
import { playSound } from '../../core/audio';
import { BODY_Y } from '../../core/constants';
import { addFx, later, shakeScreen } from '../../core/effects';
import { angleTo } from '../../core/math';
import { game } from '../../core/state';
import { gfx } from '../../render/view';
import { dauDat, hien } from '../dai-chieu';
import { foesIn } from '../shared';
import { color, hurt, near } from '../than-thong-chung';
import { damNganhKich, noKet4, veChienKy, vetLuaBuiKich } from './chung-4';

export const KICH_POWER: Record<string, PowerRun> = {
  // 1. Chiến Kỳ Phá Trận Quyết (Địa g=10, luot): mở đường lửa bụi kèm lưỡi ngạnh móc đâm gây v công và cắm Chiến Kỳ Ấn; con mang cờ +44%
  chien_ky_kich_quyet(v, q) {
    const p = game.p;
    const gan = near(p, 165, 1)[0];
    if (!gan) {
      return false;
    }
    const { x, y } = gan;
    const a = angleTo(p, gan);
    const c = color('kim');
    const L = 0.54;
    playSound('swing', 1.05, 0.54);
    vetLuaBuiKich(p.x, p.y, x, y, 'kim', 0.72);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = hien(this.t, L, 0.06, 0.22);
        veChienKy(p.x - Math.cos(a) * 14, p.y, 44, 'kim', this.t * 11, 0.9 * k, Math.cos(a) >= 0 ? -1 : 1);
        damNganhKich(p.x, p.y - BODY_Y, a, 125, u, 'kim', { alpha: k, day: 3.6, mocNguoc: true });
        gfx.light(x, y - 8, 140, c, 0.76 * k);
      },
    });
    later(0.14, () => {
      for (const e of foesIn(x, y, 86)) {
        const m = coChienKy(e) ? 1.44 : 1;
        hurt(e, v * m, 'kim', { a, stun: e.k === 'boss' ? 0 : 0.24 });
        noTrung(e, 16, 'kim', 0.88);
      }
      khacChienKy(gan);
      ringFx(x, y, 78, c, 0.3, 0);
      shakeScreen(6);
    });
    void q;
  },

  // 2. Lôi Tướng Hoành Kích Điển (Linh g=17, bao): bạo kích phất bóng chiến kỳ sấm sét móc kéo rồi đâm xuyên gây v công; cách >=90 hay vừa lao tới +45%
  loi_tuong_kich_dien(v, q) {
    const p = game.p;
    const e0 = q.e ?? near(p, 165, 1)[0];
    if (!e0) {
      return false;
    }
    const { x, y } = e0;
    const a = angleTo(p, e0);
    const c = color('loi');
    const L = 0.8;
    playSound('swing', 0.84, 0.62);
    haSangCanh(1.0);
    dauDat(x, y, 88, 'loi', 'nut', 1.45);
    mocKeoChienKy(x, y, v * 0.22, 'loi', { bonus: 1.45, noReact: true });
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = hien(this.t, L, 0.08, 0.26);
        veChienKy(x - Math.cos(a) * 24, y, 64, 'loi', this.t * 12, 0.94 * k, 1);
        damNganhKich(x - Math.cos(a) * 68, y - BODY_Y - Math.sin(a) * 68, a, 148, u, 'loi', {
          alpha: k,
          day: 4.4,
          mocNguoc: false,
        });
        gfx.light(x, y - 10, 175, c, 0.84 * k);
      },
    });
    later(0.22, () => {
      for (const e of foesIn(x, y, 90)) {
        const m = heSoXungTran(e, 1.45, p);
        hurt(e, v * 0.78 * m, 'loi', { a, stun: e.k === 'boss' ? 0 : 0.34 });
        e.sunder = Math.max(e.sunder, 3);
        noTrung(e, 18, 'loi', 0.92);
      }
      noKet4('kich', x, y, 88, 'loi', 0.01, { noReact: true, rung: 10, khung: 0.05, dat: 'nut' });
    });
  },
};
