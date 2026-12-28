// Mẻ 3: Tám ý cảnh bậc Địa cấp (để lại vật trên đất từ 1,5 tới 2,2 giây, giữ lòng thoáng không che báo đòn trùm).
import { playSound } from '../core/audio';
import { BODY_Y } from '../core/constants';
import { addFx, later } from '../core/effects';
import { TAU, angleTo, clamp, dist } from '../core/math';
import { game } from '../core/state';
import { OAnh, gfx, net } from '../render/view';
import { dauDat, hien, veAnh, veBinh } from './dai-chieu';
import { luoiTrangKhuyet, setCoNhanh, tanTro } from './sach-tan-chung';
import { foesIn } from './shared';
import {
  chamYc,
  choangYc,
  coYc,
  daiYc,
  danhYc,
  giamHoiYc,
  hoiKhiYc,
  hoiMauYc,
  keoYc,
  khienFx,
  khienYc,
  tocYc,
  tranhNoYc,
  vungYc,
  type YcRun,
} from './y-canh-chung';

export const YC_DIA: Record<string, YcRun> = {
  // 1. Khí Bia Trấn (đánh, đường thẳng/vùng): cắm bia khí trên đất 1,8s phát 2 nhịp chém vòng rồi vỡ nổ; Viên mãn bắn 3 tia tam giác
  d_bia({ k, el, c, a, muc, tx, ty, w }) {
    later(0.32, () => {
      const L = 1.8;
      const R = 60;
      const co = coYc(k, muc == 2 ? 1.02 : 0.95);
      let nhip = 0;
      playSound('hit_heavy', 1.15, 0.34);
      addFx({
        l: L,
        up() {
          if (nhip < 2 && this.t >= 0.55 + nhip * 0.55) {
            nhip++;
            vungYc(tx, ty, R, co * 0.28, el);
            playSound('slash', 1.2 + nhip * 0.12, 0.25);
          }
        },
        draw() {
          const fade = hien(this.t, L, 0.14, 0.28);
          const u = this.t / L;
          if (net.bat()) {
            net.tran(tx, ty, 34, 0.2 + u * 0.3, { el, alpha: 0.55 * fade, kieu: 1, rot: this.t * 0.5 });
          } else {
            gfx.ring(0, c, tx, ty, 34, 23, 1.8, 0.6 * fade);
          }
          veBinh(w, el, tx, ty - 22, Math.PI / 2, 50, 0.92 * fade, 1.3);
          const beat = (this.t * 1.8) % 1;
          if (beat < 0.32) {
            luoiTrangKhuyet(tx, ty - 12, R * (0.65 + beat), a + this.t * 2, beat / 0.32, el, {
              cung: 2.8,
              day: 1.25,
              alpha: 0.72 * fade,
            });
          }
          gfx.light(tx, ty - 10, 90, c, 0.45 * fade);
        },
        end() {
          vungYc(tx, ty, R + 6, co * 0.44, el, { knockback: 45 });
          tranhNoYc(tx, ty, 38, el, 0.42);
          playSound('explosion', 1.15, 0.38);
          if (muc == 2) {
            for (let i = 0; i < 3; i++) {
              const z = a + (i * TAU) / 3;
              daiYc(tx, ty, z, 95, 18, co * 0.22, el);
            }
            addFx({
              l: 0.3,
              draw() {
                const u = this.t / 0.3;
                const fd = 1 - u;
                for (let i = 0; i < 3; i++) {
                  const z = a + (i * TAU) / 3;
                  if (net.bat()) {
                    net.tia(tx, ty - 10, 92 * Math.min(1, u * 3), 12 * fd, z, u, { el, el2: 'trang', alpha: 0.88 * fd });
                  } else {
                    gfx.line(1, c, tx, ty - 10, tx + Math.cos(z) * 90, ty - 10 + Math.sin(z) * 90, 3 * fd, 0.85 * fd);
                  }
                }
              },
            });
          }
        },
      });
    });
  },

  // 2. Liệt Ngân Phún (đánh, quạt/đường thẳng/lao): in rãnh nứt phát sáng 1,6s dọc đường chiêu rồi phun cột khí
  d_ranh({ k, el, c, a, muc, x0, y0 }) {
    later(0.32, () => {
      const L = 1.6;
      const len = muc == 2 ? 150 : 130;
      const co = coYc(k, muc == 2 ? 1.62 : 1.1);
      dauDat(x0 + Math.cos(a) * (len * 0.5), y0 + Math.sin(a) * (len * 0.5), 42, el, 'nut', L);
      let daPhun = false;
      addFx({
        lay: 0,
        l: L,
        up() {
          if (!daPhun && this.t >= 0.7) {
            daPhun = true;
            daiYc(x0, y0, a, len, 26, co * 0.38, el);
          }
        },
        draw() {
          const fade = hien(this.t, L, 0.12, 0.26);
          const hot = clamp(this.t / L, 0, 1);
          const x1 = x0 + Math.cos(a) * len;
          const y1 = y0 + Math.sin(a) * len;
          gfx.line(0, '#140e12', x0, y0, x1, y1, 9, 0.65 * fade);
          gfx.line(0, c, x0, y0, x1, y1, 4 + 2.5 * hot, (0.55 + 0.4 * hot) * fade);
          gfx.line(0, '#ffffff', x0, y0, x1, y1, 1.5, 0.85 * fade);
          gfx.light(x0 + Math.cos(a) * (len * 0.5), y0 + Math.sin(a) * (len * 0.5), 95, c, 0.45 * fade);
        },
        end() {
          daiYc(x0, y0, a, len, 30, co * 0.62, el, { knockback: 40 });
          for (const tyLe of [0.28, 0.58, 0.88]) {
            const px = x0 + Math.cos(a) * (len * tyLe);
            const py = y0 + Math.sin(a) * (len * tyLe);
            addFx({
              l: 0.36,
              draw() {
                const u = this.t / 0.36;
                const fd = 1 - u;
                if (net.bat()) {
                  net.cot(px, py, 24, 72, u, { el, alpha: 0.85 * fd });
                } else {
                  gfx.line(1, c, px, py, px, py - 56 * fd, 5 * fd, 0.8 * fd);
                }
              },
            });
            tanTro(px, py - 8, el, 6, 80);
          }
          if (muc == 2) {
            for (const tyLe of [0.22, 0.88]) {
              const px = x0 + Math.cos(a) * (len * tyLe);
              const py = y0 + Math.sin(a) * (len * tyLe);
              vungYc(px, py, 36, co * 0.2, el);
              tranhNoYc(px, py, 26, el, 0.36);
            }
          }
          playSound('explosion', 1.05, 0.38);
        },
      });
    });
  },

  // 3. Khai Đài Ấn (đánh, vùng/vòng): đài sen mỏng trên đất 1,8s xoay tích khí rồi bung 5 cánh sáng chém tỏa
  d_hoa({ k, el, c, a, muc, tx, ty }) {
    later(0.32, () => {
      const L = 1.8;
      const R = muc == 2 ? 70 : 60;
      const co = coYc(k, muc == 2 ? 1.14 : 0.96);
      let pulsed = false;
      addFx({
        lay: 0,
        l: L,
        up() {
          if (!pulsed && this.t >= 0.85) {
            pulsed = true;
            vungYc(tx, ty, R * 0.85, co * 0.36, el);
          }
        },
        draw() {
          const fade = hien(this.t, L, 0.16, 0.28);
          const u = this.t / L;
          veAnh(OAnh.SEN, el, tx, ty, 34 * (0.75 + 0.25 * Math.min(1, u * 3)), 0.48 * fade, {
            det: 0.68,
            rot: this.t * 0.55,
            nhuom: 0.24,
            sang: 0.95,
          });
          if (net.bat()) {
            net.tran(tx, ty, R * 0.86, 0.16 + u * 0.26, { el, alpha: 0.56 * fade, kieu: 2, rot: -this.t * 0.4 });
            for (let i = 0; i < 5; i++) {
              const z = this.t * 1.4 + (i * TAU) / 5;
              net.cau(tx + Math.cos(z) * (R * 0.72), ty - 6 + Math.sin(z) * (R * 0.48), 5.5, z + Math.PI / 2, {
                el,
                duoi: 1.8,
                alpha: 0.75 * fade,
              });
            }
          } else {
            gfx.ring(0, c, tx, ty, R * 0.85, R * 0.58, 1.8, 0.55 * fade);
          }
        },
        end() {
          vungYc(tx, ty, R + 8, co * 0.64, el, { knockback: 35 });
          addFx({
            l: 0.34,
            draw() {
              const u = this.t / 0.34;
              const fd = clamp((0.34 - this.t) / 0.16, 0, 1);
              for (let i = 0; i < 5; i++) {
                const z = a + (i * TAU) / 5;
                const bx = tx + Math.cos(z) * (R * (0.45 + 0.4 * u));
                const by = ty + Math.sin(z) * (R * (0.32 + 0.28 * u));
                luoiTrangKhuyet(bx, by - 8, 28, z, u, el, { cung: 1.9, day: 1.25, alpha: 0.85 * fd });
              }
            },
          });
          if (muc == 2) {
            vungYc(tx, ty, R * 0.75, co * 0.28, el);
            tranhNoYc(tx, ty, 36, el, 0.4);
          } else {
            tanTro(tx, ty - 8, el, 12, 90);
          }
          playSound('explosion', 1.18, 0.36);
        },
      });
    });
  },

  // 4. Linh Châu Phục (đánh, đạn/lao): viên linh châu sáng lơ lửng 1,5s kéo nhẹ quái thường rồi nổ; Viên mãn bắn 2 sét nhánh
  d_chau({ k, el, c, muc, tx, ty }) {
    later(0.3, () => {
      const L = 1.5;
      const R = 64;
      const co = coYc(k, muc == 2 ? 1.22 : 1.02);
      let didPull = false;
      addFx({
        l: L,
        up() {
          if (!didPull && this.t >= 0.45) {
            didPull = true;
            for (const e of foesIn(tx, ty, R + 18)) {
              keoYc(e, tx, ty, 0.28);
            }
            vungYc(tx, ty, R, co * 0.32, el);
          }
        },
        draw() {
          const fade = hien(this.t, L, 0.14, 0.22);
          const u = this.t / L;
          const bob = Math.sin(this.t * 6) * 3;
          if (net.bat()) {
            net.tran(tx, ty, 32, 0.18 + u * 0.25, { el, alpha: 0.62 * fade, kieu: 1, rot: this.t });
            net.no(tx, ty - 16 + bob, 16 * (0.8 + 0.3 * u), 0.32, { el, alpha: 0.82 * fade, mem: true });
            const z0 = this.t * 4.5;
            net.cau(tx + Math.cos(z0) * 22, ty - 14 + Math.sin(z0) * 14, 6.5, z0 + Math.PI / 2, {
              el: 'trang',
              el2: el,
              duoi: 2.2,
              alpha: 0.85 * fade,
            });
          } else {
            gfx.ring(0, c, tx, ty, 28, 19, 1.6, 0.55 * fade);
            gfx.ring(1, '#ffffff', tx, ty - 14 + bob, 10, 10, 2, 0.85 * fade);
          }
          gfx.light(tx, ty - 12, 85, c, 0.55 * fade);
        },
        end() {
          if (muc == 2) {
            const ds = foesIn(tx, ty, 115)
              .sort((u, v) => dist(u, { x: tx, y: ty }) - dist(v, { x: tx, y: ty }))
              .slice(0, 2);
            for (let i = 0; i < ds.length; i++) {
              const e = ds[i];
              danhYc(e, co * 0.28, el);
              const ex = e.x;
              const ey = e.y - BODY_Y;
              addFx({
                l: 0.28,
                draw() {
                  setCoNhanh(tx, ty - 14, ex, ey, this.t / 0.28, el, { day: 1.7, seed: 0.29 + i * 0.31 });
                },
              });
            }
          }
          vungYc(tx, ty, R, co * 0.68, el, { knockback: 45 });
          tranhNoYc(tx, ty, 38, el, 0.42);
          playSound('explosion', 1.1, 0.38);
        },
      });
    });
  },

  // 5. Ngự Bích Trận (giữ mình, quạt/đường thẳng): vách khí mảnh trên đất 2s đẩy chậm địch chạm tới + thuẫn 6% (Viên mãn 8% + choáng vỡ)
  d_tuong({ k, el, c, a, muc, x0, y0 }) {
    later(0.24, () => {
      const L = 2;
      const cx = x0 + Math.cos(a) * 34;
      const cy = y0 + Math.sin(a) * 34;
      const nx = -Math.sin(a);
      const ny = Math.cos(a);
      khienYc(muc == 2 ? 0.08 : 0.06, 3.5);
      khienFx(el, 0.65);
      playSound('parry', 1, 0.34);
      let tick = 0;
      addFx({
        l: L,
        up() {
          if (this.t >= tick * 0.5 && tick < 4) {
            tick++;
            for (const e of foesIn(cx, cy, 46)) {
              chamYc(e, 1.8);
              if (e.k != 'boss' && e.k != 'coc') {
                e.vx += Math.cos(a) * 65;
                e.vy += Math.sin(a) * 65;
              }
            }
            if (tick == 1) {
              vungYc(cx, cy, 46, coYc(k, 0.22), el);
            }
          }
        },
        draw() {
          const fade = hien(this.t, L, 0.14, 0.3);
          const x1 = cx - nx * 36;
          const y1 = cy - ny * 36;
          const x2 = cx + nx * 36;
          const y2 = cy + ny * 36;
          if (net.bat()) {
            net.doanTia(x1, y1 - 12, x2, y2 - 12, 4.5, { el, el2: 'trang', alpha: 0.85 * fade });
            net.doanTia(x1, y1 - 2, x2, y2 - 2, 2.5, { el, alpha: 0.55 * fade });
          } else {
            gfx.line(1, c, x1, y1 - 10, x2, y2 - 10, 6, 0.78 * fade);
            gfx.line(1, '#ffffff', x1, y1 - 10, x2, y2 - 10, 2, 0.9 * fade);
          }
          gfx.light(cx, cy - 8, 80, c, 0.42 * fade);
        },
        end() {
          if (muc == 2) {
            for (const e of foesIn(cx, cy, 50)) {
              choangYc(e, 0.35);
            }
            tanTro(cx, cy - 8, el, 10, 75);
          }
        },
      });
    });
  },

  // 6. Trầm Trì Trệ (giữ mình, vùng/đạn): vũng trận trệ khí 2,2s làm chậm liên tục; Viên mãn choáng ngắn 0,4s + hoàn 12% MP
  d_suong({ k, el, c, muc, tx, ty }) {
    later(0.28, () => {
      const L = 2.2;
      const R = 64;
      dauDat(tx, ty, R * 0.86, el, el == 'bang' ? 'bang' : 'nuoc', L);
      if (muc == 2) {
        hoiKhiYc(k, 0.12);
        for (const e of foesIn(tx, ty, R)) {
          choangYc(e, 0.4);
        }
      }
      playSound('magic_cast', 0.95, 0.3);
      let tick = 0;
      addFx({
        lay: 0,
        l: L,
        up() {
          if (this.t >= tick * 0.55 && tick < 4) {
            tick++;
            for (const e of foesIn(tx, ty, R)) {
              chamYc(e, 2);
            }
            if (tick == 1) {
              vungYc(tx, ty, R, coYc(k, 0.24), el);
            }
          }
        },
        draw() {
          const fade = hien(this.t, L, 0.16, 0.36);
          if (net.bat()) {
            net.tran(tx, ty, R, 0.2 + (this.t / L) * 0.25, { el, alpha: 0.52 * fade, kieu: 3, rot: this.t * 0.35 });
          } else {
            gfx.ring(0, c, tx, ty, R, R * 0.66, 2, 0.55 * fade);
          }
        },
      });
    });
  },

  // 7. Thanh Tuyền Trận (giữ mình, vòng/vùng): vòng suối khí dưới chân người 2,2s hồi 4% (Viên mãn 6%) máu + hoàn 12% (18%) MP
  d_duong({ k, el, c, muc, x0, y0 }) {
    later(0.22, () => {
      const L = 2.2;
      const R = 52;
      hoiKhiYc(k, muc == 2 ? 0.18 : 0.12);
      if (muc == 2) {
        khienYc(0.05, 3);
      }
      playSound('magic_cast', 1.25, 0.3);
      let tick = 0;
      addFx({
        lay: 0,
        l: L,
        up() {
          if (tick < 2 && this.t >= 0.4 + tick * 0.9) {
            tick++;
            hoiMauYc(muc == 2 ? 0.03 : 0.02);
            if (tick == 1) {
              vungYc(x0, y0, R + 8, coYc(k, 0.18), el);
            }
          }
        },
        draw() {
          const fade = hien(this.t, L, 0.18, 0.36);
          const u = this.t / L;
          if (net.bat()) {
            net.tran(x0, y0, R, 0.18 + u * 0.25, { el, alpha: 0.54 * fade, kieu: 2, rot: -this.t * 0.45 });
            net.chung('hao', x0, y0 + 2, 24, (this.t * 1.4) % 1, { el, alpha: 0.55 * fade });
          } else {
            gfx.ring(0, c, x0, y0, R, R * 0.68, 2, 0.58 * fade);
          }
          gfx.light(x0, y0, 82, c, 0.4 * fade);
        },
      });
    });
  },

  // 8. Lưu Phù Định (giữ mình, lao/đạn): đóng cọc phù chỗ cũ 2s đẩy chậm địch rượt theo + tăng tốc chạy 2s; Viên mãn kéo địch về cọc + rút 8% CD
  d_neo({ k, el, c, muc, x0, y0, w }) {
    later(0.2, () => {
      const L = 2;
      const R = 58;
      tocYc(2);
      if (muc == 2) {
        giamHoiYc(k, 0.08);
      }
      playSound('swing', 1.4, 0.3);
      let tick = 0;
      addFx({
        l: L,
        up() {
          if (tick < 3 && this.t >= 0.2 + tick * 0.65) {
            tick++;
            for (const e of foesIn(x0, y0, R)) {
              chamYc(e, 1.8);
              const ang = angleTo({ x: x0, y: y0 }, e);
              if (e.k != 'boss' && e.k != 'coc') {
                e.vx += Math.cos(ang) * 55;
                e.vy += Math.sin(ang) * 55;
              }
            }
            if (tick == 1) {
              vungYc(x0, y0, R, coYc(k, 0.22), el);
            }
          }
        },
        draw() {
          const fade = hien(this.t, L, 0.14, 0.3);
          veBinh(w, el, x0, y0 - 16, Math.PI / 2, 34, 0.85 * fade, 1.1);
          if (net.bat()) {
            net.tran(x0, y0, 26, 0.2 + (this.t / L) * 0.25, { el, alpha: 0.52 * fade, kieu: 1, rot: this.t * 0.8 });
          } else {
            gfx.ring(0, c, x0, y0, 26, 18, 1.6, 0.58 * fade);
          }
        },
        end() {
          if (muc == 2) {
            for (const e of foesIn(x0, y0, R + 18)) {
              keoYc(e, x0, y0, 0.3);
            }
            tanTro(x0, y0 - 8, el, 8, 70);
          }
        },
      });
    });
  },
};
