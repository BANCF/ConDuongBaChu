// Mẻ 1: Tám ý cảnh bậc Hoàng cấp (một nét dễ hiểu, gọn sắc, khớp dáng chiêu).
import { playSound } from '../core/audio';
import { BODY_Y } from '../core/constants';
import { addFx, later } from '../core/effects';
import { TAU, angleTo, clamp } from '../core/math';
import { game } from '../core/state';
import { gfx, net } from '../render/view';
import { veBinh } from './dai-chieu';
import { luoiTrangKhuyet, netThuyMac, tanTro } from './sach-tan-chung';
import { foesIn } from './shared';
import {
  chamYc,
  choangYc,
  coYc,
  daiYc,
  giamHoiYc,
  hoiKhiYc,
  hoiMauYc,
  khienFx,
  khienYc,
  quatYc,
  tanAnhFx,
  tocYc,
  tranhNoYc,
  truotYc,
  vongTranYc,
  vungYc,
  type YcRun,
} from './y-canh-chung';

export const YC_HOANG: Record<string, YcRun> = {
  // 1. Hồi Nhận (đánh, quạt/vòng): chém ngược lại một vệt trăng khuyết hai màu; Viên mãn rộng hơn và thêm nét thủy mặc
  h_phan({ k, el, c, a, muc, w }) {
    later(0.24, () => {
      const p = game.p;
      const x0 = p.x;
      const y0 = p.y;
      const R = muc == 2 ? 96 : 82;
      const co = coYc(k, muc == 2 ? 0.94 : 0.62);
      const L = 0.36;
      playSound('slash', 1.35, 0.38);
      addFx({
        l: L,
        draw() {
          const u = this.t / L;
          const fade = clamp((L - this.t) / 0.18, 0, 1);
          const ox = x0 + Math.cos(a) * 14;
          const oy = y0 - BODY_Y + Math.sin(a) * 14;
          luoiTrangKhuyet(ox, oy, R * (0.72 + 0.3 * Math.min(1, u * 3)), a, u, el, {
            lat: -1,
            cung: muc == 2 ? 2.8 : 2.35,
            day: muc == 2 ? 1.75 : 1.45,
            alpha: fade,
          });
          if (muc == 2) {
            netThuyMac(ox, oy, R * 0.88, a - 0.12, u, el, { lat: -1, cung: 2.2, day: 1.35, alpha: 0.85 * fade });
          }
          veBinh(w, el, ox + Math.cos(a - 0.5) * (R * 0.52), oy + Math.sin(a - 0.5) * (R * 0.52), a - 0.6, 44, 0.78 * fade, 1.2);
          gfx.light(ox + Math.cos(a) * 28, oy + Math.sin(a) * 28, 95, c, 0.55 * fade);
        },
      });
      quatYc(x0, y0, a, R, muc == 2 ? 1.35 : 1.15, co, el, { knockback: 36 });
      tanTro(x0 + Math.cos(a) * 44, y0 - 8 + Math.sin(a) * 44, el, muc == 2 ? 12 : 8, 80);
    });
  },

  // 2. Phân Mang (đánh, đạn): tách 3 tia khí rẽ quạt xuyên hàng; Viên mãn tia giữa bay xa và nổ đốm sáng
  h_tach({ k, el, c, a, muc, x0, y0 }) {
    later(0.2, () => {
      const len = muc == 2 ? 158 : 132;
      const co = coYc(k, muc == 2 ? 0.52 : 0.47);
      const angles = [a - 0.28, a, a + 0.28];
      const L = 0.34;
      playSound('arrow_shoot', 1.25, 0.36);
      addFx({
        l: L,
        draw() {
          const u = this.t / L;
          const fade = clamp((L - this.t) / 0.16, 0, 1);
          const d = len * Math.min(1, u * 2.8);
          for (let i = 0; i < 3; i++) {
            const z = angles[i];
            const distI = i == 1 ? d * (muc == 2 ? 1.12 : 1) : d * 0.9;
            const hx = x0 + Math.cos(z) * distI;
            const hy = y0 - BODY_Y + Math.sin(z) * distI;
            if (net.bat()) {
              net.tia(x0, y0 - BODY_Y, distI, i == 1 ? 14 : 10, z, u, { el, el2: 'trang', alpha: 0.9 * fade });
              net.cau(hx, hy, i == 1 ? 9 : 7, z, { el, duoi: 2.3, alpha: fade });
            } else {
              gfx.line(1, c, x0, y0 - BODY_Y, hx, hy, i == 1 ? 4.5 : 3, 0.85 * fade);
              gfx.line(1, '#ffffff', x0, y0 - BODY_Y, hx, hy, 1.5, 0.92 * fade);
            }
          }
          gfx.light(x0 + Math.cos(a) * 60, y0 + Math.sin(a) * 60, 95, c, 0.5 * fade);
        },
      });
      const hitSet = new Set<(typeof game.foes)[number]>();
      for (let i = 0; i < 3; i++) {
        const ds = daiYc(x0, y0, angles[i], i == 1 && muc == 2 ? len * 1.12 : len, 16, co * (i == 1 ? 0.65 : 0.48), el);
        for (const e of ds) {
          hitSet.add(e);
        }
      }
      if (muc == 2) {
        const first = [...hitSet][0];
        const bx = first ? first.x : x0 + Math.cos(a) * 90;
        const by = first ? first.y : y0 + Math.sin(a) * 90;
        vungYc(bx, by, 34, co * 0.42, el);
        tranhNoYc(bx, by, 26, el, 0.34);
      }
    });
  },

  // 3. Lưu Ảnh Thức (đánh, lao/đường thẳng): lưu tàn ảnh sau bước xuất chiêu, 0,24s sau đâm/chém lặp lại một đường thẳng
  h_du({ k, el, c, a, muc, x0, y0, w }) {
    tanAnhFx(x0, y0, a, el, w, 0.5);
    later(0.24, () => {
      const len = muc == 2 ? 148 : 122;
      const co = coYc(k, muc == 2 ? 0.88 : 0.58);
      const L = 0.34;
      playSound('swing', 1.3, 0.38);
      addFx({
        l: L,
        draw() {
          const u = this.t / L;
          const fade = clamp((L - this.t) / 0.16, 0, 1);
          const d = len * Math.min(1, u * 3);
          const hx = x0 + Math.cos(a) * d;
          const hy = y0 - BODY_Y + Math.sin(a) * d;
          if (net.bat()) {
            net.tia(x0, y0 - BODY_Y, d, muc == 2 ? 18 : 14, a, u, { el, el2: 'trang', alpha: 0.92 * fade });
          } else {
            gfx.line(1, c, x0, y0 - BODY_Y, hx, hy, 5, 0.85 * fade);
            gfx.line(1, '#ffffff', x0, y0 - BODY_Y, hx, hy, 1.8, 0.95 * fade);
          }
          veBinh(w, el, hx - Math.cos(a) * 14, hy - Math.sin(a) * 14, a, 46, 0.86 * fade, 1.3);
        },
      });
      daiYc(x0, y0, a, len, 22, co, el, { knockback: 30 });
      if (muc == 2) {
        const ex = x0 + Math.cos(a) * Math.min(len * 0.72, 92);
        const ey = y0 + Math.sin(a) * Math.min(len * 0.72, 92);
        vungYc(ex, ey, 34, co * 0.36, el);
        tranhNoYc(ex, ey, 28, el, 0.34);
      } else {
        tanTro(x0 + Math.cos(a) * 60, y0 - 8 + Math.sin(a) * 60, el, 8, 75);
      }
    });
  },

  // 4. Liễm Tâm Phá (đánh, vùng): gom tia khí từ mép vùng co về giữa rồi nổ gọn
  h_tu({ k, el, c, muc, tx, ty }) {
    const R = muc == 2 ? 64 : 54;
    const L0 = 0.24;
    addFx({
      lay: 0,
      l: L0,
      draw() {
        const u = this.t / L0;
        const rr = R * (1.05 - u * 0.78);
        if (net.bat()) {
          net.chung('tu', tx, ty - 6, R * 0.56, u, { el, alpha: 0.82 });
          net.song(tx, ty, rr, u, { el, alpha: 0.62 });
        } else {
          gfx.ring(0, c, tx, ty, rr, rr * 0.68, 2, 0.75);
        }
        for (let i = 0; i < 6; i++) {
          const z = (i * TAU) / 6 + u * 1.4;
          const x1 = tx + Math.cos(z) * (rr + 16);
          const y1 = ty + Math.sin(z) * (rr + 16) * 0.68;
          const x2 = tx + Math.cos(z) * Math.max(4, rr - 4);
          const y2 = ty + Math.sin(z) * Math.max(4, rr - 4) * 0.68;
          gfx.line(1, i % 2 ? '#ffffff' : c, x1, y1 - 6, x2, y2 - 6, 1.8, 0.8);
        }
      },
    });
    later(L0, () => {
      const co = coYc(k, muc == 2 ? 0.64 : 0.62);
      playSound('explosion', 1.25, 0.36);
      vungYc(tx, ty, R, co, el, { knockback: 30 });
      tranhNoYc(tx, ty, muc == 2 ? 42 : 34, el, 0.42);
      if (muc == 2) {
        later(0.14, () => {
          vungYc(tx, ty, R + 12, co * 0.34, el);
          addFx({
            lay: 0,
            l: 0.28,
            draw() {
              const u = this.t / 0.28;
              if (net.bat()) {
                net.song(tx, ty, R + 12, u, { el: 'trang', el2: el, alpha: 0.8 * (1 - u) });
              } else {
                gfx.ring(0, c, tx, ty, (R + 12) * u, (R + 12) * u * 0.68, 2, 0.8 * (1 - u));
              }
            },
          });
        });
      }
    });
  },

  // 5. Triệt Bộ (giữ mình, quạt/đường thẳng/đạn): trượt lùi nhẹ, để vòng khí làm chậm; Viên mãn thêm khiên 5% và tốc chạy
  h_lui({ k, el, c, a, muc, x0, y0 }) {
    later(0.18, () => {
      truotYc(a + Math.PI, 140);
      playSound('swing', 1.45, 0.3);
      vongTranYc(x0, y0, 48, el, 0.8, 1);
      for (const e of foesIn(x0, y0, 56)) {
        chamYc(e, 1.6);
      }
      vungYc(x0, y0, 52, coYc(k, 0.14), el, { knockback: 40 });
      tanTro(x0, y0 - 6, el, 8, 70);
      if (muc == 2) {
        khienYc(0.05, 2.5);
        tocYc(1.5);
        khienFx(el, 0.55);
      }
      void c;
    });
  },

  // 6. Bình Khí Thuẫn (giữ mình, vòng/vùng/quạt): thuẫn 6% (Viên mãn 8% + hồi 2% máu) và đẩy nhẹ quái sát
  h_ho({ k, el, muc }) {
    later(0.16, () => {
      const p = game.p;
      khienYc(muc == 2 ? 0.08 : 0.06, 3);
      if (muc == 2) {
        hoiMauYc(0.02);
      }
      khienFx(el, 0.7);
      playSound('parry', 1.15, 0.32);
      for (const e of foesIn(p.x, p.y, 52)) {
        const ang = angleTo(p, e);
        if (e.k != 'boss' && e.k != 'coc') {
          e.vx += Math.cos(ang) * 75;
          e.vy += Math.sin(ang) * 75;
        }
      }
      vungYc(p.x, p.y, 48, coYc(k, 0.12), el);
    });
  },

  // 7. Trệ Bộ Trận (giữ mình, vùng/đạn): vòng trận mỏng làm chậm 2,2s; Viên mãn choáng ngắn 0,35s tâm vòng (không choáng trùm)
  h_giu({ k, el, muc, tx, ty }) {
    later(0.22, () => {
      const R = muc == 2 ? 62 : 54;
      vongTranYc(tx, ty, R, el, 1.1, 2);
      playSound('magic_cast', 1.1, 0.3);
      for (const e of foesIn(tx, ty, R)) {
        chamYc(e, 2.2);
        if (muc == 2) {
          choangYc(e, 0.35);
        }
      }
      vungYc(tx, ty, R, coYc(k, 0.15), el);
      tanTro(tx, ty - 6, el, 7, 55);
    });
  },

  // 8. Phiêu Bộ (giữ mình, lao/đường thẳng): tăng tốc chạy 2s + rút 6% hồi chiêu; Viên mãn rút 9% hồi chiêu + hoàn 12% linh lực
  h_luot({ k, el, c, a, muc }) {
    later(0.16, () => {
      const p = game.p;
      tocYc(2);
      giamHoiYc(k, muc == 2 ? 0.09 : 0.06);
      if (muc == 2) {
        hoiKhiYc(k, 0.12);
      }
      playSound('swing', 1.6, 0.28);
      const L = 0.45;
      addFx({
        lay: 0,
        l: L,
        draw() {
          const u = this.t / L;
          const fade = clamp((L - this.t) / 0.2, 0, 1);
          if (net.bat()) {
            net.chung('hao', p.x, p.y + 4, 20, u, { el, alpha: 0.72 * fade });
            net.song(p.x, p.y + 2, 18 + 22 * u, u, { el, alpha: 0.52 * fade });
          } else {
            gfx.ring(0, c, p.x, p.y, 18 + 18 * u, (18 + 18 * u) * 0.68, 2, 0.65 * fade);
          }
        },
      });
      daiYc(p.x, p.y, a, 70, 20, coYc(k, 0.12), el);
      tanTro(p.x, p.y - 4, el, 7, 65);
    });
  },
};
