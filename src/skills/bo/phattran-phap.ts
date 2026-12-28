// Hai thần thông của bộ Phất trần (T111, docs/117): Ngân Ti Phản Phược (g 10) và Ngân Ti Phược Lôi (g 17).
import type { PowerRun } from './index';
import { cuonDanThanhTo } from '../../combat/an-bo-phattran';
import { burstFx, ringFx } from '../../combat/fx';
import { sealsOf } from '../../combat/seals';
import { haSangCanh } from '../../combat/vfx';
import { playSound } from '../../core/audio';
import { BODY_Y } from '../../core/constants';
import { addFx, later, shakeScreen } from '../../core/effects';
import { clamp } from '../../core/math';
import { game } from '../../core/state';
import { OAnh, gfx } from '../../render/view';
import { dauDat, hien, quaDa, veAnhDac, vongTron } from '../dai-chieu';
import { foesIn } from '../shared';
import { color, hurt, near } from '../than-thong-chung';
import { chumToMem, khienBo, noLonBo } from './chung';

export const PHATTRAN_POWER: Record<string, PowerRun> = {
  // 1. Bạch Ti Tịnh Tâm Quyết (Địa g=10, biDanh): dựng khiên tơ 12% và bung mạng tơ cứa chậm quanh thân; từ 2 Nút Vân Ti +44%
  bach_ti_quyet(v) {
    const p = game.p;
    const mul = sealsOf('phat_tran').length >= 2 ? 1.44 : 1;
    const { x, y } = p;
    const c = color('thuy');
    const L = 0.72;
    khienBo(0.12, 4.5);
    cuonDanThanhTo(x, y, 108, 'thuy');
    playSound('parry', 1.08, 0.56);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = hien(this.t, L, 0.08, 0.26);
        const r = 46 + 52 * u;
        for (let i = 0; i < 6; i++) {
          const [ox, oy] = vongTron(x, y, r, i, 6, this.t * 1.6);
          chumToMem(x, y - BODY_Y, ox, oy - 10, 3, this.t * 1.5 + i, 'thuy', k, 6);
        }
        gfx.light(x, y - 10, 155, c, 0.8 * k);
      },
    });
    later(0.16, () => {
      for (const e of foesIn(x, y, 104)) {
        hurt(e, v * mul, 'thuy', { stun: e.k === 'boss' ? 0 : 0.3 });
        e.slow = Math.max(e.slow, 2.8);
        burstFx(e.x, e.y - 10, 18, 'thuy', 0.9);
      }
      ringFx(x, y, 98, c, 0.34, 0);
      shakeScreen(6);
    });
  },

  // 2. Thiên Ti Tịnh Trần Điển (Linh g=17, ket): đòn kết giăng tơ nối các nút và quái gần cứa nhiều nhịp làm chậm; quái chậm hay từ 3 nút +45%
  thien_ti_phat_dien(v) {
    const p = game.p;
    const list = near(p, 165, 4);
    if (!list.length) {
      return false;
    }
    const coCham = list.some((e) => e.slow > 0);
    const mul = coCham || sealsOf('phat_tran').length >= 3 ? 1.45 : 1;
    const { x, y } = list[0];
    const c = color('bang');
    const L = 0.88;
    playSound('magic_cast', 0.84, 0.6);
    haSangCanh(1.1);
    dauDat(x, y, 92, 'bang', 'bang', 1.5);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = hien(this.t, L, 0.1, 0.26);
        for (let i = 0; i < list.length; i++) {
          const f = list[i];
          chumToMem(p.x, p.y - BODY_Y, f.x, f.y - BODY_Y, 3, this.t * 1.6 + i, 'bang', k, 6);
        }
        veAnhDac(OAnh.SEN, 'bang', x, y, 62 * quaDa(clamp(u * 3.2, 0, 1)), 0.8 * k, {
          det: 0.66,
          rot: this.t * 1.2,
          nhuom: 0.18,
          sang: 1.22,
          nen: 0.44,
        });
        gfx.light(x, y - 10, 185, c, 0.85 * k);
      },
    });
    for (let i = 0; i < 3; i++) {
      later(0.14 + i * 0.2, () => {
        for (const e of foesIn(x, y, 96)) {
          hurt(e, v * (i === 2 ? 0.44 : 0.28) * mul, 'bang', { stun: i === 2 && e.k !== 'boss' ? 0.35 : 0 });
          e.slow = Math.max(e.slow, 2.8);
        }
        if (i === 2) {
          noLonBo(x, y, 92, 'bang', 0.25, { noReact: true, cot: 170, rung: 10, khung: 0.05, anh: OAnh.SEN, dat: 'bang' });
        }
      });
    }
  },
};
