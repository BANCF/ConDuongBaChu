// Hai thần thông của bộ Côn (T111, docs/117): Côn Hoa Phản Chấn (g 10) và Tam Điệp Điểm Côn (g 17).
import type { PowerRun } from './index';
import { conDangNhipBa, conDuAn, gatDanCon } from '../../combat/an-bo-con';
import { noTrung, ringFx } from '../../combat/fx';
import { haSangCanh } from '../../combat/vfx';
import { playSound } from '../../core/audio';
import { BODY_Y } from '../../core/constants';
import { addFx, later, shakeScreen } from '../../core/effects';
import { angleTo, clamp } from '../../core/math';
import { game } from '../../core/state';
import { gfx } from '../../render/view';
import { dauDat, hien, vongTron } from '../dai-chieu';
import { foesIn } from '../shared';
import { color, hurt, near } from '../than-thong-chung';
import { khienBo } from './chung';
import { chamSongCon, conDaiQuet, diaConHoa, noKet4 } from './chung-4';

export const CON_POWER: Record<string, PowerRun> = {
  // 1. Viên Hoa Mật Côn Quyết (Địa g=10, biDanh): khoác khiên 10%, xoay đĩa côn hoa gạt đạn đẩy chấn v công quanh thân; đang ở nhịp ba +44%
  vien_hoa_con_quyet(v, q) {
    const p = game.p;
    const gan = near(p, 165, 1)[0];
    if (!gan) {
      return false;
    }
    const mul = conDangNhipBa() ? 1.44 : 1;
    const a = q.a;
    const c = color('moc');
    const L = 0.56;
    khienBo(0.1, 4.5);
    gatDanCon(p.x, p.y, 95, 'moc');
    playSound('parry', 1.15, 0.54);
    addFx({
      l: L,
      draw() {
        const k = hien(this.t, L, 0.06, 0.24);
        diaConHoa(p.x, p.y - BODY_Y * 0.75, 82, a + this.t * 15, 'moc', { alpha: k, soCay: 3, coCon: 98 });
        gfx.light(p.x, p.y - 8, 145, c, 0.78 * k);
      },
    });
    later(0.14, () => {
      for (const e of foesIn(p.x, p.y, 88)) {
        hurt(e, v * mul, 'moc', { a: angleTo(p, e), knockback: 90, stun: e.k === 'boss' ? 0 : 0.24 });
        noTrung(e, 16, 'moc', 0.88);
      }
      ringFx(p.x, p.y, 84, c, 0.3, 0);
      shakeScreen(6);
    });
  },

  // 2. Phong Tủy Lưu Côn Điển (Linh g=17, danh every=6): phóng dài đầu côn điểm ba chấm tròn sóng khí gây v công; ở nhịp ba hay từ 3 ấn +45%
  phong_tuy_con_dien(v, q) {
    const p = game.p;
    const gan = near(p, 165, 1)[0];
    if (!gan) {
      return false;
    }
    const mul = conDangNhipBa() || conDuAn(3) ? 1.45 : 1;
    const { x, y } = gan;
    const a = q.a;
    const c = color('phong');
    const L = 0.82;
    playSound('swing', 1.05, 0.6);
    haSangCanh(1.0);
    dauDat(x, y, 88, 'phong', 'dat', 1.45);
    const diem = Array.from({ length: 3 }, (_, i) => vongTron(x, y, 42, i, 3, a));
    addFx({
      l: L,
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.08, 0.26);
        const idx = Math.min(2, Math.floor(t / 0.22));
        const [tx, ty] = diem[idx];
        conDaiQuet(p.x, p.y - BODY_Y, tx, ty - BODY_Y * 0.7, 'phong', 0.94 * k, 4.6);
        for (let i = 0; i <= idx; i++) {
          const [dx, dy] = diem[i];
          chamSongCon(dx, dy - 8, 30, clamp((t - i * 0.18) / 0.42, 0, 1), 'phong', k);
        }
        gfx.light(x, y - 8, 175, c, 0.84 * k);
      },
    });
    later(0.18, () => {
      for (const e of foesIn(x, y, 90)) {
        hurt(e, v * 0.45 * mul, 'phong', { a, stun: e.k === 'boss' ? 0 : 0.28 });
        e.slow = Math.max(e.slow, 2.4);
        noTrung(e, 18, 'phong', 0.9);
      }
      shakeScreen(7);
    });
    later(0.48, () => {
      noKet4('con', x, y, 92, 'phong', v * 0.55 * mul, { noReact: true, stun: 0.38, rung: 10, khung: 0.05, dat: 'dat' });
    });
  },
};
