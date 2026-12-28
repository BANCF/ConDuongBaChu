// Hai thần thông của bộ Song kiếm (T111, docs/117): Nhật Nguyệt Tương Sinh (g 10) và Âm Dương Liên Trảm (g 17).
import type { PowerRun } from './index';
import { songKiemSanSang, songKiemThongKe } from '../../combat/an-bo-songkiem';
import { noTrung, ringFx } from '../../combat/fx';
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
import { noLonBo, veBinhBo } from './chung';
import { songKiemAmDuong } from './chung-2';

export const SONGKIEM_POWER: Record<string, PowerRun> = {
  // 1. Lưỡng Nghi Song Kiếm Quyết (Địa g=10, chieu): gọi cặp kiếm sáng tối cắt chéo; đang luân chuyển Âm Dương +44%
  luong_nghi_song_quyet(v, q) {
    const p = game.p;
    const gan = near(p, 160, 1)[0];
    if (!gan) {
      return false;
    }
    const mul = songKiemThongKe().dangLuanPhien ? 1.44 : 1;
    const { x, y } = gan;
    const a = q.a;
    const c = color('kim');
    const L = 0.54;
    playSound('slash', 1.2, 0.54);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = hien(this.t, L, 0.06, 0.22);
        songKiemAmDuong(x, y - BODY_Y, 76, a + u * 1.4, u, 'kim', { cung: 2.8, day: 0.7, alpha: k, doiXung: true });
        veBinhBo('songkiem', 'kim', x + Math.cos(a) * 18, y - BODY_Y + Math.sin(a) * 14, a + 0.5, 58, 0.92 * k, 1.05, false);
        veBinhBo('songkiem', 'kim', x - Math.cos(a) * 18, y - BODY_Y - Math.sin(a) * 14, a - 0.5, 56, 0.82 * k, 0.3, true);
        gfx.light(x, y - 10, 140, c, 0.78 * k);
      },
    });
    later(0.14, () => {
      for (const e of foesIn(x, y, 82)) {
        hurt(e, v * mul, 'kim', { a: angleTo(p, e), stun: e.k === 'boss' ? 0 : 0.24 });
        noTrung(e, 16, 'kim', 0.88);
      }
      ringFx(x, y, 78, c, 0.32, 0);
      shakeScreen(6);
    });
  },

  // 2. Thái Cực Giao Phong Điển (Linh g=17, danh every=6): xoay đôi kiếm ảnh sáng tối cắt hai nhịp; từ 3 ấn hay luân chuyển +45%
  thai_cuc_song_dien(v, q) {
    const p = game.p;
    const gan = near(p, 165, 1)[0];
    if (!gan) {
      return false;
    }
    const mul = songKiemSanSang() ? 1.45 : 1;
    const { x, y } = gan;
    const a = q.a;
    const c = color('thuy');
    const L = 0.82;
    playSound('slash', 0.88, 0.6);
    haSangCanh(1.05);
    dauDat(x, y, 86, 'thuy', 'nuoc', 1.45);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = hien(this.t, L, 0.08, 0.26);
        const pop = quaDa(clamp(u * 3.4, 0, 1));
        songKiemAmDuong(x, y - BODY_Y, 86 * pop, a + this.t * 5.2, u, 'thuy', {
          cung: 3.0,
          day: 0.74,
          alpha: k,
          doiXung: true,
        });
        veBinhBo('songkiem', 'thuy', x + Math.cos(this.t * 6) * 28, y - BODY_Y, this.t * 6, 68 * pop, 0.94 * k, 1.1, false);
        veBinhBo('songkiem', 'thuy', x - Math.cos(this.t * 6) * 28, y - BODY_Y, -this.t * 6, 66 * pop, 0.84 * k, 0.3, true);
        gfx.light(x, y - 12, 180, c, 0.84 * k);
      },
    });
    later(0.18, () => {
      for (const e of foesIn(x, y, 88)) {
        hurt(e, v * 0.45 * mul, 'thuy', { a, stun: e.k === 'boss' ? 0 : 0.28 });
        noTrung(e, 18, 'thuy', 0.9);
      }
      shakeScreen(7);
    });
    later(0.48, () => {
      noLonBo(x, y, 90, 'thuy', v * 0.55 * mul, {
        noReact: true,
        stun: 0.38,
        cot: 175,
        rung: 10,
        khung: 0.05,
        anh: OAnh.BAT_QUAI,
        dat: 'nuoc',
      });
    });
  },
};
