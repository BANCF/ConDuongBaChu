// Hai thần thông của bộ Phiến (T111, docs/117): Lạc Diệp Thôi Phong (g 10) và Vô Biên Phong Trận (g 17).
import type { PowerRun } from './index';
import { coLocNhap, dayMatGio, thoiBatDan } from '../../combat/an-bo-phien';
import { burstFx, ringFx } from '../../combat/fx';
import { sealsOf } from '../../combat/seals';
import { haSangCanh } from '../../combat/vfx';
import { playSound } from '../../core/audio';
import { BODY_Y } from '../../core/constants';
import { addFx, later, shakeScreen } from '../../core/effects';
import { angleTo, clamp, dist } from '../../core/math';
import { game } from '../../core/state';
import { BienTheHe, OAnh, gfx, net } from '../../render/view';
import { bay, dauDat, hien, quaDa, veAnhDac } from '../dai-chieu';
import { foesIn } from '../shared';
import { aim, color, hurt, near } from '../than-thong-chung';
import { daiGioCong, hatGio, noLonBo } from './chung';

export const PHIEN_POWER: Record<string, PowerRun> = {
  // 1. Thanh Lam Phiến Quyết (Địa g=10, chieu): quạt cánh gió đẩy Mắt Gió gần nhất lao cắt; trúng quái đang chậm +42%
  thanh_phien_quyet(v, q) {
    const p = game.p;
    const T = aim(q.a, 86);
    if (!foesIn(p.x, p.y, 185).length) {
      return false;
    }
    const chamLucRa = new Set(game.foes.filter((e) => !e.dead && e.slow > 0));
    const a = angleTo(p, T);
    const { x: x0, y: y0 } = p;
    const len = clamp(dist(p, T) + 28, 72, 168);
    dayMatGio(x0, y0, a, 145, 2.4, 240, 0.42, 'phong');
    thoiBatDan(x0, y0, 110, a, 2.2, 'phong');
    playSound('swing', 1.12, 0.5);
    // Dải quạt gió khởi phát và 3 luồng lá xoay quanh điểm tung chiêu
    for (let i = 0; i < 3; i++) {
      later(i * 0.06, () => {
        addFx({
          l: 0.42,
          draw() {
            const u = this.t / 0.42;
            daiGioCong(x0 + Math.cos(a) * (18 + i * 16), y0 - BODY_Y + Math.sin(a) * (18 + i * 16), 36 + i * 10, a, u, 'phong', {
              lat: i % 2 ? -1 : 1,
              cung: 2.2,
              lop: 2,
              alpha: 1 - u * 0.65,
            });
          },
        });
      });
    }
    const L = 0.56;
    bay(
      L,
      (u) => [x0 + Math.cos(a) * len * u, y0 + Math.sin(a) * len * u, a],
      40,
      v * 0.42,
      'phong',
      { noReact: true, toiDa: 1, knock: 45 },
      (X, Y, rot, k, t) => {
        daiGioCong(X, Y - BODY_Y, 44, rot, (t * 2) % 1, 'phong', { cung: 2.4, lop: 3, alpha: k });
        if (net.bat()) {
          net.cau(X, Y - BODY_Y, 13, rot, { el: 'phong', el2: 'trang', duoi: 2.6, alpha: 0.82 * k });
        }
      },
      (X, Y) => {
        for (const e of foesIn(X, Y, 68)) {
          hurt(e, v * 0.58 * (chamLucRa.has(e) ? 1.42 : 1), 'phong', { stun: e.k === 'boss' ? 0 : 0.25 });
          e.slow = Math.max(e.slow, 2.2);
          burstFx(e.x, e.y - 10, 18, 'phong', 0.9);
        }
        noLonBo(X, Y, 66, 'phong', 0.2, { noReact: true, cot: 120, rung: 6, anh: OAnh.LOC_LA, nhuomAnh: 0.22, dat: 'nut' });
        hatGio(X, Y - 10, 'phong', 12, 115);
        ringFx(X, Y, 64, color('phong'), 0.34, 0);
        shakeScreen(6);
      },
    );
  },

  // 2. Thiên La Ngự Phiến Điển (Linh g=17, danh every=6): dựng đôi cột gió bạt đạn cuốn cắt quanh Mắt Gió; có lốc nhập +45%
  thien_la_phien_dien(v, q) {
    const p = game.p;
    const gan = near(p, 175, 1)[0];
    if (!gan) {
      return false;
    }
    const l = sealsOf('phien');
    const mul = coLocNhap(l) ? 1.45 : 1;
    const tam = l[0] && dist(p, l[0]) < 175 ? { x: l[0].x, y: l[0].y } : { x: gan.x, y: gan.y };
    const a = q.a;
    const nx = -Math.sin(a);
    const ny = Math.cos(a);
    const c = color('phong');
    const L = 0.88;
    thoiBatDan(tam.x, tam.y, 125, a, 9, 'phong');
    playSound('portal', 0.72, 0.62);
    haSangCanh(1.15);
    dauDat(tam.x, tam.y, 88, 'phong', 'nut', 1.5);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const k = hien(this.t, L, 0.12, 0.26);
        const ep = 1 - clamp(u / 0.55, 0, 1) * 0.58;
        const pop = quaDa(clamp(u * 3.4, 0, 1));
        for (const s of [-1, 1]) {
          const cx = tam.x + nx * s * 56 * ep;
          const cy = tam.y + ny * s * 38 * ep;
          if (net.bat()) {
            net.cot(cx, cy + 4, 32 * pop, 138 * pop, (this.t * 1.1) % 1, {
              el: 'phong',
              el2: 'trang',
              bienThe: BienTheHe.GIO,
              alpha: 0.9 * k,
              manh: 1.3,
            });
          } else {
            gfx.ring(1, c, cx, cy - 12, 26 * pop, 18 * pop, 3, 0.85 * k);
          }
          daiGioCong(cx, cy - 18, 48 * pop, a + s * 0.5 + this.t * 5 * s, u, 'phong', {
            lat: s,
            cung: 2.6,
            lop: 3,
            alpha: k,
          });
        }
        veAnhDac(OAnh.LOC_LA, 'phong', tam.x, tam.y - 16, 56 * pop, 0.86 * k, {
          rot: this.t * 3,
          nhuom: 0.18,
          sang: 1.24,
          nen: 0.44,
        });
        gfx.light(tam.x, tam.y - 14, 185, c, 0.86 * k);
      },
    });
    later(0.24, () => {
      for (const e of foesIn(tam.x, tam.y, 88)) {
        hurt(e, v * 0.45 * mul, 'phong', { a, stun: e.k === 'boss' ? 0 : 0.3 });
        e.slow = Math.max(e.slow, 2.5);
      }
      hatGio(tam.x, tam.y - 12, 'phong', 14, 140);
      shakeScreen(7);
    });
    later(0.56, () => {
      noLonBo(tam.x, tam.y, 92, 'phong', v * 0.55 * mul, {
        noReact: true,
        stun: 0.45,
        cot: 195,
        rung: 11,
        khung: 0.06,
        anh: OAnh.LOC_LA,
        nhuomAnh: 0.16,
        dat: 'nut',
      });
    });
  },
};
