// Hai thần thông của bộ Cầm (T111, docs/117): Hòa Âm Cộng Hưởng (g 10) và Ngũ Âm Chấn Phách (g 17).
import type { PowerRun } from './index';
import { camThongKe } from '../../combat/an-bo-cam';
import { burstFx, ringFx } from '../../combat/fx';
import { sealsOf } from '../../combat/seals';
import { haSangCanh } from '../../combat/vfx';
import { playSound } from '../../core/audio';
import { BODY_Y } from '../../core/constants';
import { addFx, later, shakeScreen } from '../../core/effects';
import { clamp } from '../../core/math';
import { game, napLinh } from '../../core/state';
import { OAnh, gfx } from '../../render/view';
import { dauDat, hien, quaDa, veAnhDac } from '../dai-chieu';
import { foesIn } from '../shared';
import { color, hurt, near } from '../than-thong-chung';
import { noLonBo, vanhSongAm, veDayDan } from './chung';

export const CAM_POWER: Record<string, PowerRun> = {
  // 1. Thanh Ngọc Cầm Tâm Quyết (Địa g=10, chieu): bật dây sáng nối qua bầy gây công và hồi 6% linh lực; đang hòa âm +44%
  ngoc_cam_quyet(v) {
    const p = game.p;
    const list = near(p, 170, 4);
    if (!list.length) {
      return false;
    }
    const mul = camThongKe().dangHoaAm ? 1.44 : 1;
    const c = color('moc');
    const pts = [{ x: p.x, y: p.y }, ...list.map((e) => ({ x: e.x, y: e.y }))];
    const L = 0.62;
    napLinh(p.mpMax * 0.06);
    playSound('magic_cast', 1.32, 0.5);
    for (let i = 0; i < pts.length - 1; i++) {
      const a0 = pts[i];
      const b0 = pts[i + 1];
      addFx({
        l: L,
        draw() {
          const u = this.t / L;
          const k = hien(this.t, L, 0.08, 0.24);
          veDayDan(a0.x, a0.y - BODY_Y, b0.x, b0.y - BODY_Y, Math.sin(u * 22 + i) * 6, 'moc', k, 2.2);
        },
      });
    }
    later(0.18, () => {
      for (const e of list) {
        if (e.dead) {
          continue;
        }
        hurt(e, v * mul, 'moc', { stun: e.k === 'boss' ? 0 : 0.24 });
        e.slow = Math.max(e.slow, 2);
        burstFx(e.x, e.y - 10, 18, 'moc', 0.9);
      }
      const cuoi = list[0];
      if (cuoi) {
        ringFx(cuoi.x, cuoi.y, 58, c, 0.34, 0);
      }
      shakeScreen(5);
    });
  },

  // 2. Thiên Nhạc Nhiếp Hồn Điển (Linh g=17, nhip): có quái gần tự rung ba lớp sóng âm quanh người; từ 3 Huyền Âm +45%
  thien_nhac_cam_dien(v) {
    const p = game.p;
    const list = foesIn(p.x, p.y, 138);
    if (!list.length) {
      return false;
    }
    const mul = sealsOf('cam').length >= 3 ? 1.45 : 1;
    const { x, y } = p;
    const c = color('loi');
    const L = 0.9;
    playSound('magic_cast', 0.78, 0.62);
    haSangCanh(1.1);
    dauDat(x, y, 94, 'loi', 'nut', 1.5);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = hien(this.t, L, 0.1, 0.26);
        for (let i = 0; i < 3; i++) {
          const w = clamp((u - i * 0.14) / 0.72, 0, 1);
          if (w > 0) {
            vanhSongAm(x, y - BODY_Y, 34 + 78 * w, this.t * 2 + i, w, 'loi', { lop: 2, cung: 5.4, alpha: (1 - w * 0.45) * k });
          }
        }
        veAnhDac(OAnh.BAT_QUAI, 'loi', x, y, 66 * quaDa(clamp(u * 3.2, 0, 1)), 0.82 * k, {
          det: 0.66,
          rot: this.t * 1.4,
          nhuom: 0.2,
          sang: 1.24,
          nen: 0.44,
        });
        gfx.light(x, y - 10, 185, c, 0.86 * k);
      },
    });
    for (let i = 0; i < 3; i++) {
      later(0.14 + i * 0.2, () => {
        for (const e of foesIn(x, y, 108)) {
          hurt(e, v * (i === 2 ? 0.44 : 0.28) * mul, 'loi', { stun: i === 2 && e.k !== 'boss' ? 0.35 : 0 });
          e.slow = Math.max(e.slow, 2.6);
        }
        if (i === 2) {
          noLonBo(x, y, 96, 'loi', 0.25, { noReact: true, cot: 175, rung: 10, khung: 0.05, anh: OAnh.SET_TIM, dat: 'nut' });
        }
      });
    }
  },
};
