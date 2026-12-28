// Hai thần thông của bộ Hoàn (T111, docs/117): Hoàn Ảnh Chặn Phong (g 10) và Trùng Luân Phá Giáp (g 17).
import type { PowerRun } from './index';
import { chanDanHoan, hoanThongKe, phongVongNay } from '../../combat/an-bo-hoan';
import { burstFx, ringFx } from '../../combat/fx';
import { sealsOf } from '../../combat/seals';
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
import { noLonBo, veBinhBo, vongHoaVan } from './chung';

export const HOAN_POWER: Record<string, PowerRun> = {
  // 1. Kim Luân Hồi Hoàn Quyết (Địa g=10, chieu): phóng vòng xoay chặn đạn nảy giữa quái rồi bay về để bắt; vừa bắt vòng +44%
  kim_luan_hoan_quyet(v, q) {
    const p = game.p;
    const gan = near(p, 165, 1)[0];
    if (!gan) {
      return false;
    }
    const mul = hoanThongKe().dangTiepHoan ? 1.44 : 1;
    const a = angleTo(p, gan);
    const c = color('tho');
    chanDanHoan(p.x, p.y, 110, 'tho');
    playSound('swing', 1.15, 0.5);
    phongVongNay(p.x + Math.cos(a) * 18, p.y + Math.sin(a) * 18, a, 'tho', v * 0.45 * mul, {
      soNay: 3,
      toc: 330,
      r: 26,
      tam: 175,
      chanDan: true,
      noReact: true,
    });
    const { x, y } = gan;
    addFx({
      l: 0.56,
      draw() {
        const u = this.t / 0.56;
        const k = hien(this.t, 0.56, 0.08, 0.22);
        vongHoaVan(x, y - BODY_Y, 54 * quaDa(clamp(u * 3.2, 0, 1)), this.t * 8, 'tho', { alpha: k, khia: 6, long: true });
        veBinhBo('hoan', 'tho', x, y - BODY_Y, this.t * 7, 56, 0.9 * k);
        gfx.light(x, y - 10, 140, c, 0.78 * k);
      },
    });
    later(0.18, () => {
      for (const e of foesIn(x, y, 78)) {
        hurt(e, v * 0.65 * mul, 'tho', { a: angleTo(p, e), stun: e.k === 'boss' ? 0 : 0.25 });
        burstFx(e.x, e.y - 10, 16, 'tho', 0.88);
      }
      ringFx(x, y, 76, c, 0.32, 0);
      shakeScreen(6);
    });
    void q;
  },

  // 2. Ngọc Luân Chuyển Hoàn Điển (Linh g=17, danh every=6): dựng đôi vòng ngọc lồng xoay cắt và chặn đạn; >=3 ấn hay bắt vòng +45%
  ngoc_hoan_tinh_dien(v) {
    const p = game.p;
    const gan = near(p, 165, 1)[0];
    if (!gan) {
      return false;
    }
    const mul = hoanThongKe().dangTiepHoan || sealsOf('hoan').length >= 3 ? 1.45 : 1;
    const { x, y } = gan;
    const c = color('kim');
    const L = 0.84;
    chanDanHoan(x, y, 118, 'kim');
    playSound('parry', 0.92, 0.6);
    haSangCanh(1.05);
    dauDat(x, y, 86, 'kim', 'nut', 1.45);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = hien(this.t, L, 0.08, 0.26);
        const pop = quaDa(clamp(u * 3.4, 0, 1));
        vongHoaVan(x, y - BODY_Y, 82 * pop, this.t * 7, 'kim', { alpha: k, khia: 8, long: true });
        vongHoaVan(x, y - BODY_Y, 54 * pop, -this.t * 9, 'kim', { alpha: 0.9 * k, khia: 6 });
        veBinhBo('hoan', 'kim', x, y - BODY_Y, this.t * 8, 72 * pop, 0.92 * k);
        gfx.light(x, y - 12, 180, c, 0.84 * k);
      },
    });
    later(0.2, () => {
      for (const e of foesIn(x, y, 88)) {
        hurt(e, v * 0.45 * mul, 'kim', { stun: e.k === 'boss' ? 0 : 0.3 });
        e.sunder = Math.max(e.sunder, 3);
      }
      shakeScreen(7);
    });
    later(0.52, () => {
      noLonBo(x, y, 90, 'kim', v * 0.55 * mul, {
        noReact: true,
        stun: 0.4,
        cot: 175,
        rung: 10,
        khung: 0.05,
        anh: OAnh.KIEM_LUAN,
        dat: 'nut',
      });
    });
  },
};
