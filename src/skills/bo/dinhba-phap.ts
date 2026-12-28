// Hai thần thông của bộ Đinh ba (T111, docs/117): Tam Lãng Bồi Triều (g 10) và Băng Tuyền Tam Cột (g 17).
import type { PowerRun } from './index';
import { chupBaLop, dinhBaDuAn, ghiLopSong } from '../../combat/an-bo-dinhba';
import { noTrung, ringFx } from '../../combat/fx';
import { addSeal } from '../../combat/seals';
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
import { baVetDinhBa, cotNuocXoan, noKet4, songCuonBot } from './chung-4';

export const DINHBA_POWER: Record<string, PowerRun> = {
  // 1. Tam Triều Ngự Xoa Quyết (Địa g=10, chieu): đẩy ba lớp sóng cuộn có ngọn bọt gây v công và đặt 1 Xoáy Triều; địch đủ 3 lớp triều +44%
  tam_trieu_dinhba_quyet(v, q) {
    const p = game.p;
    const gan = near(p, 165, 1)[0];
    if (!gan) {
      return false;
    }
    const { x, y } = gan;
    const a = q.a;
    const c = color('thuy');
    const san = chupBaLop(foesIn(x, y, 90));
    const L = 0.62;
    playSound('swing', 1.0, 0.52);
    addFx({
      l: L,
      draw() {
        const t = this.t;
        const k = hien(t, L, 0.05, 0.22);
        baVetDinhBa(p.x, p.y - BODY_Y, a, 118, 'thuy', 0.88 * k, 13);
        for (let i = 0; i < 3; i++) {
          const su = clamp((t - i * 0.14) / 0.34, 0, 1);
          if (su > 0 && su < 1) {
            songCuonBot(x, y - 8, 44 + i * 16, a, su, 'thuy', { cung: 2.3, alpha: k, lop: 2 });
          }
        }
        gfx.light(x, y - 8, 145, c, 0.78 * k);
      },
    });
    for (let lop = 0; lop < 3; lop++) {
      later(0.08 + lop * 0.14, () => {
        for (const e of foesIn(x, y, 86)) {
          const m = san.has(e) ? 1.44 : 1;
          hurt(e, (v / 3) * m, 'thuy', { a: angleTo(p, e), stun: lop === 2 && e.k !== 'boss' ? 0.24 : 0 });
          ghiLopSong(e, 1);
          noTrung(e, 15, 'thuy', 0.86);
        }
        if (lop === 2) {
          addSeal('dinh_ba', x, y, { a });
          ringFx(x, y, 78, c, 0.3, 0);
          shakeScreen(6);
        }
      });
    }
  },

  // 2. Hàn Tủy Phá Triều Điển (Linh g=17, nhip 6,5s): khuấy xoáy nước dựng ba cột triều lạnh gây v công làm chậm; đủ 3 lớp triều hay từ 3 ấn +45%
  han_tuy_dinhba_dien(v, q) {
    const p = game.p;
    const gan = near(p, 165, 1)[0];
    if (!gan) {
      return false;
    }
    const { x, y } = gan;
    const a = q.a;
    const c = color('bang');
    const san = chupBaLop(foesIn(x, y, 96));
    const duAn = dinhBaDuAn(3);
    const L = 0.84;
    playSound('portal', 0.82, 0.6);
    haSangCanh(1.0);
    dauDat(x, y, 88, 'bang', 'bang', 1.45);
    const cot = Array.from({ length: 3 }, (_, i) => vongTron(x, y, 44, i, 3, a));
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = hien(this.t, L, 0.08, 0.26);
        for (let i = 0; i < 3; i++) {
          const [cx, cy] = cot[i];
          cotNuocXoan(cx, cy, 20, 82, clamp(u * 1.15 - i * 0.08, 0, 1), 'bang', 0.92 * k);
        }
        songCuonBot(x, y - 8, 76, a + this.t * 3, u, 'bang', { cung: 2.6, alpha: 0.85 * k, lop: 2 });
        gfx.light(x, y - 10, 175, c, 0.84 * k);
      },
    });
    later(0.2, () => {
      for (const e of foesIn(x, y, 90)) {
        const m = duAn || san.has(e) ? 1.45 : 1;
        hurt(e, v * 0.45 * m, 'bang', { a, stun: e.k === 'boss' ? 0 : 0.28 });
        e.slow = Math.max(e.slow, 2.8);
        ghiLopSong(e, 1);
        noTrung(e, 17, 'bang', 0.9);
      }
      shakeScreen(7);
    });
    later(0.5, () => {
      for (const e of foesIn(x, y, 92)) {
        const m = duAn || san.has(e) ? 1.45 : 1;
        hurt(e, v * 0.55 * m, 'bang', { a, stun: e.k === 'boss' ? 0 : 0.36 });
        ghiLopSong(e, 1);
      }
      noKet4('dinhba', x, y, 92, 'bang', 0.01, { noReact: true, rung: 10, khung: 0.05, dat: 'bang' });
    });
  },
};
