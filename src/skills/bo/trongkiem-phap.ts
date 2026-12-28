// Hai thần thông của bộ Trọng kiếm (T111, docs/117): Thạch Bích Phản Trảm (g 10) và Cự Kiếm Toái Nhai (g 17).
import type { PowerRun } from './index';
import { voThachTru, vuaBiDanhTrongKiem } from '../../combat/an-bo-trongkiem';
import { dustFx, noTrung, ringFx } from '../../combat/fx';
import { addSeal, sealCount } from '../../combat/seals';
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
import { khienBo, noLonBo, veBinhBo } from './chung';
import { boNuiTrongKiem, buiDaBay, ranhNutTrongKiem } from './chung-2';

export const TRONGKIEM_POWER: Record<string, PowerRun> = {
  // 1. Bàn Thạch Trọng Kiếm Quyết (Địa g=10, biDanh): dựng khiên 10%, bổ sóng đá đáp trả và lập 1 Thạch Trụ; có sẵn Thạch Trụ +44%
  ban_thach_trong_quyet(v, q) {
    const p = game.p;
    const gan = near(p, 155, 1)[0];
    if (!gan) {
      return false;
    }
    const mul = sealCount('trong_kiem') >= 1 ? 1.44 : 1;
    khienBo(0.1, 4.5);
    const { x, y } = p;
    const a = angleTo(p, gan);
    const c = color('tho');
    const L = 0.56;
    playSound('hit_heavy', 0.78, 0.54);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = hien(this.t, L, 0.06, 0.24);
        boNuiTrongKiem(x, y - BODY_Y, 82, a, u, 'tho', { cung: 2.5, alpha: k });
        veBinhBo('trongkiem', 'tho', x + Math.cos(a) * 20, y - BODY_Y + Math.sin(a) * 14, a, 74, 0.92 * k);
        gfx.light(x, y - 10, 145, c, 0.78 * k);
      },
    });
    later(0.14, () => {
      for (const e of foesIn(x, y, 92)) {
        hurt(e, v * mul, 'tho', { a: angleTo(p, e), stun: e.k === 'boss' ? 0 : 0.28, knockback: 90 });
        noTrung(e, 16, 'tho', 0.88);
      }
      addSeal('trong_kiem', gan.x, gan.y, { a });
      ranhNutTrongKiem(x, y, a, 100, 'tho', 1.2);
      ringFx(x, y, 86, c, 0.34, 0);
      dustFx(x, y, 10);
      shakeScreen(7);
    });
    void q;
  },

  // 2. Xích Nham Khai Sơn Điển (Linh g=17, ket): giáng trọng kiếm vỡ Thạch Trụ bắn mảnh đá phá giáp; vừa bị đánh trong 2s +45%
  xich_nham_trong_dien(v, q) {
    const p = game.p;
    const gan = near(p, 165, 1)[0];
    if (!gan) {
      return false;
    }
    const mul = vuaBiDanhTrongKiem() ? 1.45 : 1;
    const { x, y } = gan;
    const a = angleTo(p, gan);
    const c = color('hoa');
    const L = 0.8;
    playSound('chop', 0.6, 0.62);
    haSangCanh(1.05);
    dauDat(x, y, 86, 'hoa', 'chay', 1.45);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = hien(this.t, L, 0.08, 0.26);
        const pop = quaDa(clamp(u * 3.4, 0, 1));
        boNuiTrongKiem(x, y - BODY_Y, 92 * pop, a, u, 'hoa', { cung: 2.4, alpha: k });
        veBinhBo('trongkiem', 'hoa', x, y - 24, Math.PI * 0.5, 92 * pop, 0.94 * k);
        gfx.light(x, y - 12, 180, c, 0.85 * k);
      },
    });
    later(0.2, () => {
      voThachTru(x, y, a, 95, v * 0.16 * mul, 'hoa', { noReact: true, sunder: 3.5 });
      for (const e of foesIn(x, y, 88)) {
        hurt(e, v * mul, 'hoa', { a, stun: e.k === 'boss' ? 0 : 0.34 });
        e.sunder = Math.max(e.sunder, 3.5);
        noTrung(e, 18, 'hoa', 0.92);
      }
      ranhNutTrongKiem(p.x, p.y, a, 125, 'hoa', 1.4);
      noLonBo(x, y, 84, 'hoa', 0.18, { noReact: true, cot: 170, rung: 11, khung: 0.06, anh: OAnh.NUI, dat: 'chay' });
      buiDaBay(x, y - 8, 'hoa', 14, 150, 62);
    });
    void q;
  },
};
