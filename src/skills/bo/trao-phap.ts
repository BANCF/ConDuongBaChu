// Hai thần thông của bộ Trảo (T111, docs/117): Tật Trảo Đột Bối (g 10) và Cuồng Thú Trục Ấn (g 17).
import type { PowerRun } from './index';
import { coDauVuot, khacDauVuot, sauLungQuai } from '../../combat/an-bo-trao';
import { clawBleedCount } from '../../combat/dang-can';
import { burstFx, ringFx } from '../../combat/fx';
import { haSangCanh } from '../../combat/vfx';
import { playSound } from '../../core/audio';
import { BODY_Y } from '../../core/constants';
import { addFx, later, shakeScreen } from '../../core/effects';
import { angleTo, clamp } from '../../core/math';
import { game } from '../../core/state';
import { OAnh, gfx } from '../../render/view';
import { dauDat, hien, quaDa, veThu } from '../dai-chieu';
import { foesIn } from '../shared';
import { color, hurt, near } from '../than-thong-chung';
import { hoiMauBo, noLonBo, tiaRachTrao, veBinhBo, vetCaoTrao } from './chung';

export const TRAO_POWER: Record<string, PowerRun> = {
  // 1. Liệp Ảnh Trảo Tâm Quyết (Địa g=10, ket): vồ nhanh cào bốn vệt rách và khắc Dấu Vuốt; sau lưng hay chảy máu +44%
  liet_anh_trao_quyet(v, q) {
    const p = game.p;
    const gan = near(p, 130, 1)[0];
    if (!gan) {
      return false;
    }
    const { x, y } = gan;
    const a = q.a;
    const c = color('hoa');
    const L = 0.54;
    playSound('slash', 1.18, 0.56);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = hien(this.t, L, 0.06, 0.22);
        vetCaoTrao(x, y - BODY_Y, 84, a + 0.42, u, 'hoa', { so: 4, cong: 1, alpha: k, day: 3 });
        vetCaoTrao(x, y - BODY_Y, 76, a - 0.42, u, 'hoa', { so: 4, cong: -1, alpha: 0.85 * k, day: 2.5 });
        veBinhBo('trao', 'hoa', x, y - BODY_Y, a, 62, 0.9 * k);
        gfx.light(x, y - 10, 140, c, 0.8 * k);
      },
    });
    later(0.14, () => {
      for (const e of foesIn(x, y, 82)) {
        const bonus = sauLungQuai(e, p) || clawBleedCount(e) > 0;
        hurt(e, v * (bonus ? 1.44 : 1), 'hoa', { a: angleTo(p, e), stun: e.k === 'boss' ? 0 : 0.24 });
        khacDauVuot(e);
        burstFx(e.x, e.y - 10, 16, 'hoa', 0.9);
      }
      tiaRachTrao(x, y - BODY_Y, 'hoa', 12, 130);
      ringFx(x, y, 78, c, 0.32, 0);
      shakeScreen(6);
    });
  },

  // 2. Xích Ảnh Liệp Trảo Điển (Linh g=17, bao): bạo kích gọi bóng mãnh thú cào xuyên qua quái mang Dấu Vuốt và hồi 3% máu; địch chảy máu +45%
  xich_anh_trao_dien(v, q) {
    const e = q.e;
    if (!e) {
      return false;
    }
    const { x, y } = e;
    const a = q.a;
    const c = color('bang');
    const L = 0.78;
    playSound('slash', 0.75, 0.62);
    haSangCanh(1.05);
    dauDat(x, y, 84, 'bang', 'bang', 1.45);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = hien(this.t, L, 0.08, 0.24);
        veThu(OAnh.BACH_HO, 'bang', x, y - 34, 68 * quaDa(clamp(u * 3.2, 0, 1)), a, 0.82 * k, 0.16, 0.38);
        vetCaoTrao(x, y - BODY_Y, 96, a + 0.36, u, 'bang', { so: 4, cong: 1.1, alpha: k, day: 3.3 });
        if (u > 0.24) {
          vetCaoTrao(x, y - BODY_Y, 96, a - 0.36, (u - 0.24) / 0.76, 'bang', { so: 4, cong: -1.1, alpha: k, day: 3.3 });
        }
        gfx.light(x, y - 12, 175, c, 0.85 * k);
      },
    });
    later(0.2, () => {
      hoiMauBo(0.03);
      for (const f of foesIn(x, y, 88)) {
        const bonus = clawBleedCount(f) > 0 || coDauVuot(f);
        hurt(f, v * (bonus ? 1.45 : 1), 'bang', { a, stun: f.k === 'boss' ? 0 : 0.32 });
        f.slow = Math.max(f.slow, 2.4);
        burstFx(f.x, f.y - 10, 20, 'bang', 0.92);
      }
      noLonBo(x, y, 84, 'bang', 0.25, { noReact: true, cot: 165, rung: 10, khung: 0.05, anh: OAnh.BACH_HO, dat: 'bang' });
      tiaRachTrao(x, y - BODY_Y, 'bang', 14, 150);
    });
  },
};
