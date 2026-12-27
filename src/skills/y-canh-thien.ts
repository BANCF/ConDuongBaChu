// Mẻ 4: Tám ý cảnh bậc Thiên cấp (cấu trúc hai nhịp rõ ràng: nhịp 1 mở/gom/đóng neo, nhịp 2 bùng chốt sắc nét).
import { playSound } from '../core/audio';
import { BODY_Y } from '../core/constants';
import { addFx, later } from '../core/effects';
import { TAU, angleTo, clamp } from '../core/math';
import { game } from '../core/state';
import { gfx, net } from '../render/view';
import { veBinh } from './dai-chieu';
import { luoiTrangKhuyet, netThuyMac, setCoNhanh, tanTro } from './sach-tan-chung';
import { foesIn } from './shared';
import {
  chamYc,
  choangYc,
  coYc,
  daiYc,
  giamHoiYc,
  hoiKhiYc,
  hoiMauYc,
  keoYc,
  khienFx,
  khienYc,
  phaGiapYc,
  quatYc,
  tanAnhFx,
  tocYc,
  tranhNoYc,
  truotYc,
  vongTranYc,
  vungYc,
  type YcRun,
} from './y-canh-chung';

export const YC_THIEN: Record<string, YcRun> = {
  // 1. Song Nguyệt Trảm (đánh, quạt/đường thẳng): nhịp 1 quét trăng khuyết xuôi, nhịp 2 chém thủy mặc ngược khép gọng kìm
  t_hoanh({ k, el, c, a, muc, x0, y0, w }) {
    const co = coYc(k, muc == 2 ? 3.2 : 2.6);
    const R = muc == 2 ? 104 : 92;
    later(0.28, () => {
      playSound('slash', 1.15, 0.4);
      addFx({
        l: 0.36,
        draw() {
          const u = this.t / 0.36;
          const fade = clamp((0.36 - this.t) / 0.16, 0, 1);
          luoiTrangKhuyet(x0 + Math.cos(a) * 18, y0 - BODY_Y + Math.sin(a) * 18, R * (0.7 + 0.32 * u), a, u, el, {
            lat: 1,
            cung: 2.55,
            day: 1.7,
            alpha: fade,
          });
          gfx.light(x0 + Math.cos(a) * 44, y0 + Math.sin(a) * 44, 105, c, 0.55 * fade);
        },
      });
      quatYc(x0, y0, a, R, 1.25, co * 0.44, el);
    });
    later(0.7, () => {
      playSound('chop', 0.9, 0.44);
      addFx({
        l: 0.4,
        draw() {
          const u = this.t / 0.4;
          const fade = clamp((0.4 - this.t) / 0.18, 0, 1);
          const ox = x0 + Math.cos(a) * 22;
          const oy = y0 - BODY_Y + Math.sin(a) * 22;
          netThuyMac(ox, oy, R * (0.75 + 0.28 * u), a, u, el, { lat: -1, cung: 2.55, day: 1.85, alpha: fade });
          veBinh(w, el, ox + Math.cos(a) * 32, oy + Math.sin(a) * 32, a, 52, 0.85 * fade, 1.35);
        },
      });
      quatYc(x0, y0, a, R + 8, 1.3, co * 0.56, el, { knockback: 45 });
      tanTro(x0 + Math.cos(a) * 56, y0 - 8 + Math.sin(a) * 56, el, 12, 90);
      if (muc == 2) {
        daiYc(x0, y0, a, 165, 24, co * 0.28, el);
        addFx({
          l: 0.3,
          draw() {
            const u = this.t / 0.3;
            const fd = 1 - u;
            if (net.bat()) {
              net.tia(x0, y0 - BODY_Y, 162 * Math.min(1, u * 3), 16 * fd, a, u, { el: 'trang', el2: el, alpha: 0.9 * fd });
            } else {
              gfx.line(1, '#ffffff', x0, y0 - BODY_Y, x0 + Math.cos(a) * 160, y0 - BODY_Y + Math.sin(a) * 160, 3 * fd, fd);
            }
          },
        });
      }
    });
  },

  // 2. Lôi Tiêu Nhị Kích (đánh, đạn/đường thẳng): nhịp 1 đóng 2 mũi dẫn khí hai bên; nhịp 2 sét nhánh giáng nối 2 điểm nổ
  t_loi({ k, el, c, a, muc, x0, y0, tx, ty }) {
    const co = coYc(k, muc == 2 ? 1.78 : 1.82);
    const nx = -Math.sin(a);
    const ny = Math.cos(a);
    const p1x = tx + nx * 36;
    const p1y = ty + ny * 36 * 0.72;
    const p2x = tx - nx * 36;
    const p2y = ty - ny * 36 * 0.72;
    later(0.26, () => {
      playSound('arrow_shoot', 1.25, 0.36);
      addFx({
        l: 0.5,
        draw() {
          const u = this.t / 0.5;
          const fd = clamp((0.5 - this.t) / 0.16, 0, 1);
          for (const [qx, qy] of [
            [p1x, p1y],
            [p2x, p2y],
          ]) {
            if (net.bat()) {
              net.doanTia(x0, y0 - BODY_Y, qx, qy - 10, 2.4, { el, alpha: 0.72 * (1 - Math.min(1, u * 2.5)) });
              net.tran(qx, qy, 16, u, { el, alpha: 0.7 * fd, kieu: 1 });
            } else {
              gfx.ring(0, c, qx, qy, 14, 10, 1.6, 0.7 * fd);
            }
          }
        },
      });
      vungYc(p1x, p1y, 34, co * 0.24, el);
      vungYc(p2x, p2y, 34, co * 0.24, el);
    });
    later(0.72, () => {
      playSound('explosion', 1.2, 0.4);
      addFx({
        l: 0.42,
        draw() {
          const u = this.t / 0.42;
          const fd = clamp((0.42 - this.t) / 0.18, 0, 1);
          setCoNhanh(p1x, p1y - 110, p1x, p1y - 6, u, el, { day: 1.9, seed: 0.19, alpha: fd });
          setCoNhanh(p2x, p2y - 110, p2x, p2y - 6, u, el, { day: 1.9, seed: 0.67, alpha: fd });
          setCoNhanh(p1x, p1y - 8, p2x, p2y - 8, u, el, { day: 2.2, seed: 0.43, alpha: fd });
          if (muc == 2 && net.bat()) {
            net.cot(tx, ty, 24, 118, u, { el, el2: 'trang', alpha: 0.88 * fd });
          }
          gfx.light(tx, ty - 12, 115, c, 0.65 * fd);
        },
      });
      vungYc(tx, ty, 64, co * 0.56, el, { knockback: 35 });
      if (muc == 2) {
        vungYc(tx, ty, 44, co * 0.34, el);
        tranhNoYc(tx, ty, 34, el, 0.38);
      } else {
        tanTro(tx, ty - 8, el, 10, 88);
      }
    });
  },

  // 3. Liễm Hư Bạo (đánh, vùng/vòng): nhịp 1 co vòng khí kéo nhẹ địch vào tâm; nhịp 2 bùng nổ sóng kép
  t_co({ k, el, c, muc, tx, ty }) {
    const co = coYc(k, muc == 2 ? 1.52 : 1.14);
    const R = muc == 2 ? 78 : 68;
    later(0.28, () => {
      playSound('portal', 1.15, 0.34);
      for (const e of foesIn(tx, ty, R + 16)) {
        keoYc(e, tx, ty, 0.34);
      }
      vungYc(tx, ty, R, co * 0.34, el);
      addFx({
        lay: 0,
        l: 0.48,
        draw() {
          const u = this.t / 0.48;
          const rr = R * (1.12 - u * 0.85);
          if (net.bat()) {
            net.chung('tu', tx, ty - 8, R * 0.52, u, { el, alpha: 0.82 });
            net.song(tx, ty, rr, u, { el, alpha: 0.66 });
          } else {
            gfx.ring(0, c, tx, ty, rr, rr * 0.68, 2, 0.72);
          }
        },
      });
    });
    later(0.78, () => {
      playSound('explosion', 1.05, 0.42);
      vungYc(tx, ty, R, co * 0.66, el, { knockback: 45 });
      tranhNoYc(tx, ty, 44, el, 0.44);
      if (muc == 2) {
        later(0.16, () => {
          vungYc(tx, ty, R + 14, co * 0.3, el);
          addFx({
            lay: 0,
            l: 0.32,
            draw() {
              const u = this.t / 0.32;
              if (net.bat()) {
                net.song(tx, ty, R + 14, u, { el: 'trang', el2: el, alpha: 0.82 * (1 - u) });
              } else {
                gfx.ring(0, c, tx, ty, (R + 14) * u, (R + 14) * u * 0.68, 2.2, 0.8 * (1 - u));
              }
            },
          });
        });
      }
    });
  },

  // 4. Liên Ảnh Kích (đánh, lao/vòng): nhịp 1 hai tàn ảnh kẹp hai sườn chém ép; nhịp 2 hợp nhất đâm xuyên tâm
  t_anh({ k, el, c, a, muc, x0, y0, tx, ty, w }) {
    const co = coYc(k, muc == 2 ? 1.88 : 1.22);
    const nx = -Math.sin(a);
    const ny = Math.cos(a);
    later(0.26, () => {
      playSound('slash', 1.3, 0.38);
      tanAnhFx(tx + nx * 34, ty + ny * 34 * 0.72, a - 1.4, el, w, 0.44);
      tanAnhFx(tx - nx * 34, ty - ny * 34 * 0.72, a + 1.4, el, w, 0.44);
      vungYc(tx, ty, 60, co * 0.42, el);
    });
    later(0.68, () => {
      playSound('swing', 1.15, 0.42);
      const len = muc == 2 ? 168 : 146;
      addFx({
        l: 0.38,
        draw() {
          const u = this.t / 0.38;
          const fd = clamp((0.38 - this.t) / 0.16, 0, 1);
          const d = len * Math.min(1, u * 3);
          if (net.bat()) {
            net.tia(x0, y0 - BODY_Y, d, 20 * fd, a, u, { el, el2: 'trang', alpha: 0.94 * fd });
          } else {
            gfx.line(1, c, x0, y0 - BODY_Y, x0 + Math.cos(a) * d, y0 - BODY_Y + Math.sin(a) * d, 6 * fd, 0.88 * fd);
          }
          veBinh(w, el, x0 + Math.cos(a) * (d * 0.84), y0 - BODY_Y + Math.sin(a) * (d * 0.84), a, 52, 0.88 * fd, 1.35);
        },
      });
      daiYc(x0, y0, a, len, 28, co * 0.58, el, { knockback: 45 });
      if (muc == 2) {
        vungYc(tx, ty, 52, co * 0.28, el);
        tranhNoYc(tx, ty, 32, el, 0.36);
      } else {
        tanTro(tx, ty - 8, el, 10, 85);
      }
    });
  },

  // 5. Nghịch Lưu Thuẫn (giữ mình, vòng/quạt): nhịp 1 dựng thuẫn 6% (Viên mãn 8%); nhịp 2 bung sóng đẩy chậm (Viên mãn choáng 0,4s)
  t_don({ k, el, c, muc }) {
    later(0.2, () => {
      khienYc(muc == 2 ? 0.08 : 0.06, 3.5);
      khienFx(el, 0.65);
      playSound('parry', 1.05, 0.34);
    });
    later(0.75, () => {
      const p = game.p;
      const R = 68;
      playSound('explosion', 1.25, 0.32);
      for (const e of foesIn(p.x, p.y, R)) {
        chamYc(e, 2);
        if (muc == 2) {
          choangYc(e, 0.4);
        }
        const ang = angleTo(p, e);
        if (e.k != 'boss' && e.k != 'coc') {
          e.vx += Math.cos(ang) * 95;
          e.vy += Math.sin(ang) * 95;
        }
      }
      vungYc(p.x, p.y, R, coYc(k, 0.58), el);
      addFx({
        lay: 0,
        l: 0.36,
        draw() {
          const u = this.t / 0.36;
          if (net.bat()) {
            net.song(p.x, p.y, R, u, { el, el2: 'trang', alpha: 0.85 * (1 - u) });
          } else {
            gfx.ring(0, c, p.x, p.y, R * u, R * u * 0.68, 2.4, 0.8 * (1 - u));
          }
        },
      });
    });
  },

  // 6. Hồi Phong Bộ (giữ mình, lao/đạn): nhịp 1 lướt lệch góc + tốc chạy 2s; nhịp 2 thả gió cản chậm + rút 7% CD (Viên mãn 10% CD + 14% MP + 5% khiên)
  t_phong({ k, el, c, a, muc, x0, y0 }) {
    later(0.2, () => {
      truotYc(a - Math.PI / 2, 155);
      tocYc(2);
      if (muc == 2) {
        khienYc(0.05, 3);
      }
      playSound('swing', 1.5, 0.3);
      addFx({
        lay: 0,
        l: 0.38,
        draw() {
          const u = this.t / 0.38;
          if (net.bat()) {
            net.chung('hao', x0, y0 + 2, 22, u, { el, alpha: 0.72 * (1 - u) });
          } else {
            gfx.ring(0, c, x0, y0, 22 * (1 + u), 15 * (1 + u), 1.6, 0.65 * (1 - u));
          }
        },
      });
    });
    later(0.6, () => {
      giamHoiYc(k, muc == 2 ? 0.1 : 0.07);
      if (muc == 2) {
        hoiKhiYc(k, 0.14);
      }
      vongTranYc(x0, y0, 58, el, 0.75, 1);
      for (const e of foesIn(x0, y0, 62)) {
        chamYc(e, 2);
      }
      vungYc(x0, y0, 58, coYc(k, 0.24), el);
      tanTro(x0, y0 - 8, el, 8, 75);
    });
  },

  // 7. Trừng Tâm Liên (giữ mình, vùng): nhịp 1 vòng phù chậm 2s; nhịp 2 thu khí hồi 4% máu + 14% MP (Viên mãn 6% máu + 20% MP + tốc chạy)
  t_tinh({ k, el, c, muc, tx, ty }) {
    later(0.24, () => {
      vongTranYc(tx, ty, 64, el, 0.9, 2);
      for (const e of foesIn(tx, ty, 64)) {
        chamYc(e, 2);
      }
      vungYc(tx, ty, 60, coYc(k, 0.24), el);
      playSound('magic_cast', 1.05, 0.3);
    });
    later(0.78, () => {
      hoiMauYc(muc == 2 ? 0.06 : 0.04);
      hoiKhiYc(k, muc == 2 ? 0.2 : 0.14);
      if (muc == 2) {
        tocYc(1.8);
      }
      playSound('magic_cast', 1.35, 0.32);
      addFx({
        l: 0.44,
        draw() {
          const p = game.p;
          const u = this.t / 0.44;
          const fd = clamp((0.44 - this.t) / 0.2, 0, 1);
          if (net.bat()) {
            net.chung('tu', p.x, p.y + 2, 18, u, { el, alpha: 0.46 * fd });
            net.doanTia(tx, ty - 8, p.x, p.y - BODY_Y, 2.2, { el, el2: 'trang', alpha: 0.68 * fd });
          } else {
            gfx.line(1, c, tx, ty - 8, p.x, p.y - BODY_Y, 2.4, 0.75 * fd);
          }
        },
      });
    });
  },

  // 8. Trọng Áp Nhị Điệp (giữ mình, vùng/đường thẳng): nhịp 1 sóng chậm 2s; nhịp 2 giáng ấn choáng ngắn 0,4s (Viên mãn 0,5s + phá giáp + khiên 5%)
  t_ap({ k, el, c, muc, tx, ty }) {
    const R = 64;
    later(0.24, () => {
      vongTranYc(tx, ty, R, el, 0.75, 3);
      for (const e of foesIn(tx, ty, R)) {
        chamYc(e, 2);
      }
      playSound('magic_cast', 0.9, 0.3);
    });
    later(0.72, () => {
      playSound('hit_heavy', 0.95, 0.38);
      for (const e of foesIn(tx, ty, R)) {
        choangYc(e, muc == 2 ? 0.5 : 0.4);
        if (muc == 2) {
          phaGiapYc(e, 2.5);
        }
      }
      if (muc == 2) {
        khienYc(0.05, 3);
        khienFx(el, 0.55);
      }
      vungYc(tx, ty, R, coYc(k, 0.28), el);
      addFx({
        lay: 0,
        l: 0.38,
        draw() {
          const u = this.t / 0.38;
          const fd = 1 - u;
          if (net.bat()) {
            net.song(tx, ty, R, u, { el, alpha: 0.82 * fd });
            net.cot(tx, ty, 30, 84, u, { el, alpha: 0.7 * fd });
          } else {
            gfx.ring(0, c, tx, ty, R * u, R * u * 0.68, 2.4, 0.8 * fd);
          }
        },
      });
      tanTro(tx, ty - 8, el, 10, 80);
    });
  },
};
