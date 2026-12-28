// Hai thần thông của bộ Liêm (T111, docs/117): Nguyệt Duyên Đoạt Hồn (g 10) và Tàn Phách Quy Liêm (g 17).
import type { PowerRun } from './index';
import { coHonNgan, duoiNguongGat, khacHonRia } from '../../combat/an-bo-liem';
import { burstFx, ringFx } from '../../combat/fx';
import { haSangCanh } from '../../combat/vfx';
import { playSound } from '../../core/audio';
import { BODY_Y } from '../../core/constants';
import { addFx, later, shakeScreen } from '../../core/effects';
import { angleTo, clamp } from '../../core/math';
import { game } from '../../core/state';
import { OAnh, gfx } from '../../render/view';
import { dauDat, hien, quaDa, veAnhDac } from '../dai-chieu';
import { tanTro } from '../sach-tan-chung';
import { foesIn } from '../shared';
import { color, hurt, near } from '../than-thong-chung';
import { hoiMauBo, noLonBo, vetGat, mucGat } from './chung';

export const LIEM_POWER: Record<string, PowerRun> = {
  // 1. Hàn Nguyệt Liêm Quyết (Địa g=10, ket): đòn kết chém thêm vành trăng ở rìa tầm và khắc Hồn Ngân; địch mang ấn hay dưới 30% máu +42%
  huyet_liem_quyet(v, q) {
    const p = game.p;
    const gan = near(p, 140, 1)[0];
    if (!gan) {
      return false;
    }
    const { x, y } = p;
    const a = q.a;
    const c = color('kim');
    const L = 0.62;
    playSound('slash', 0.78, 0.56);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = hien(this.t, L, 0.08, 0.24);
        vetGat(x, y - BODY_Y, 108, a, u, 'kim', { cung: 3.0, day: 1.65, alpha: k });
        vetGat(x, y - BODY_Y, 84, a + 0.2, u, 'bang', { lat: -1, cung: 2.5, day: 1.1, alpha: 0.8 * k });
        gfx.light(x + Math.cos(a) * 56, y - 10 + Math.sin(a) * 56, 145, c, 0.8 * k);
      },
    });
    later(0.16, () => {
      for (const e of foesIn(x, y, 114)) {
        const bonus = coHonNgan(e) || duoiNguongGat(e);
        hurt(e, v * (bonus ? 1.42 : 1), 'kim', { a: angleTo(p, e), stun: e.k === 'boss' ? 0 : 0.25 });
        khacHonRia(e);
        burstFx(e.x, e.y - 10, 18, 'kim', 0.9);
      }
      ringFx(x, y, 108, c, 0.34, 0);
      tanTro(x + Math.cos(a) * 60, y - 10 + Math.sin(a) * 60, 'kim', 12, 105);
      shakeScreen(6);
    });
  },

  // 2. U Nguyệt Thu Phách Điển (Linh g=17, bao): bạo kích gọi bóng liềm thủy mặc cắt ngang và hồi 3% máu; mục tiêu mang Hồn Ngân +45%
  u_nguyet_liem_dien(v, q) {
    const e = q.e;
    if (!e) {
      return false;
    }
    const coAn = coHonNgan(e);
    const { x, y } = e;
    const a = q.a;
    const c = color('bang');
    const L = 0.82;
    playSound('slash', 0.56, 0.64);
    haSangCanh(1.1);
    dauDat(x, y, 82, 'bang', 'bang', 1.45);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = hien(this.t, L, 0.08, 0.26);
        mucGat(x, y - BODY_Y, 94 * quaDa(clamp(u * 3.4, 0, 1)), a - 0.3, u, 'bang', { cung: 2.8, day: 1.9, alpha: k });
        if (u > 0.28) {
          vetGat(x, y - BODY_Y, 98, a + 0.3, (u - 0.28) / 0.72, 'bang', { lat: -1, cung: 2.7, day: 1.7, alpha: k });
        }
        veAnhDac(OAnh.TRANG, 'bang', x, y - 38, 44 * quaDa(clamp(u * 3, 0, 1)), 0.85 * k, {
          nhuom: 0.14,
          sang: 1.25,
          nen: 0.44,
        });
        gfx.light(x, y - 12, 180, c, 0.85 * k);
      },
    });
    later(0.24, () => {
      hoiMauBo(0.03);
      for (const f of foesIn(x, y, 86)) {
        const bonus = coAn || coHonNgan(f);
        hurt(f, v * (bonus ? 1.45 : 1), 'bang', { a, stun: f.k === 'boss' ? 0 : 0.35 });
        f.slow = Math.max(f.slow, 2.5);
        burstFx(f.x, f.y - 10, 22, 'bang', 0.95);
      }
      noLonBo(x, y, 82, 'bang', 0.25, { noReact: true, cot: 165, rung: 10, khung: 0.05, anh: OAnh.TRANG, dat: 'bang' });
      tanTro(x, y - 12, 'bang', 16, 125);
    });
  },
};
