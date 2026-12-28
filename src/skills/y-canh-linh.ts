// Mẻ 5: Tám ý cảnh bậc Linh cấp (đổi một luật nhỏ của chiêu: kết liễu, lan mạch sét, tụ một mũi bạo kích, chém ngược sau lưng, hoàn khí theo số địch, hoán vị tàn ảnh, hóa kình hộ thân, định giới giữ địch).
import { playSound } from '../core/audio';
import { BODY_Y } from '../core/constants';
import { addFx, later } from '../core/effects';
import { angleTo, clamp, dist } from '../core/math';
import { game } from '../core/state';
import { gfx, net } from '../render/view';
import { dauDat, veBinh } from './dai-chieu';
import { netThuyMac, setCoNhanh, tanTro } from './sach-tan-chung';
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
  phaGiapYc,
  tanAnhFx,
  tocYc,
  tranhNoYc,
  truotYc,
  vongTranYc,
  vungYc,
  type YcRun,
} from './y-canh-chung';

export const YC_LINH: Record<string, YcRun> = {
  // 1. Trảm Tàn Ấn (đánh, quạt/vùng): đổi luật kết chiêu, khóa địch yếu máu nhất; <50% máu chém thủy mặc nặng, đầy máu phá giáp 3s
  l_doat({ k, el, c, a, muc, tx, ty, w }) {
    later(0.36, () => {
      const ds = foesIn(tx, ty, 92).sort((u, v) => u.hp / Math.max(1, u.max) - v.hp / Math.max(1, v.max));
      const mucTieu = ds[0];
      const bx = mucTieu ? mucTieu.x : tx;
      const by = mucTieu ? mucTieu.y : ty;
      const yeuMau = !!mucTieu && mucTieu.hp <= mucTieu.max * 0.5;
      const co = coYc(k, muc == 2 ? 3.1 : 2.75);
      playSound('chop', 0.85, 0.45);
      addFx({
        l: 0.44,
        draw() {
          const u = this.t / 0.44;
          const fd = clamp((0.44 - this.t) / 0.2, 0, 1);
          netThuyMac(bx, by - BODY_Y, muc == 2 ? 72 : 58, a + 0.4, u, el, { cung: 2.5, day: 1.9, alpha: fd });
          veBinh(w, el, bx, by - BODY_Y - 12 * (1 - u), a - 0.5, 56, 0.9 * fd, 1.4);
          gfx.light(bx, by - 10, 110, c, 0.6 * fd);
        },
      });
      if (mucTieu) {
        if (!yeuMau) {
          phaGiapYc(mucTieu, 3);
        }
        danhYc(mucTieu, co * (yeuMau ? 1.35 : 1), el, { a, crit: yeuMau ? 1 : undefined });
        vungYc(bx, by, 54, co * 0.34, el);
      } else {
        vungYc(bx, by, 62, co * 0.65, el);
      }
      if (muc == 2) {
        later(0.14, () => {
          vungYc(bx, by, 64, co * 0.42, el);
          tranhNoYc(bx, by, 40, el, 0.42);
        });
      } else {
        tanTro(bx, by - 8, el, 12, 92);
      }
    });
  },

  // 2. Liên Mạch Dẫn (đánh, vùng/đường thẳng): đổi luật lan truyền, nối tối đa 4 địch bằng sét nhánh; Viên mãn 2 đầu nổ cộng hưởng
  l_truyen({ k, el, c, muc, tx, ty }) {
    later(0.36, () => {
      const ds = foesIn(tx, ty, 115)
        .sort((u, v) => dist(u, { x: tx, y: ty }) - dist(v, { x: tx, y: ty }))
        .slice(0, 4);
      const co = coYc(k, muc == 2 ? 2.65 : 2.85);
      playSound('magic_hit', 1.25, 0.42);
      if (ds.length >= 2) {
        const pts = ds.map((e) => ({ x: e.x, y: e.y - BODY_Y }));
        addFx({
          l: 0.44,
          draw() {
            const u = this.t / 0.44;
            const fd = clamp((0.44 - this.t) / 0.2, 0, 1);
            for (let i = 0; i < pts.length - 1; i++) {
              setCoNhanh(pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y, u, el, { day: 2.1, seed: 0.17 + i * 0.29, alpha: fd });
            }
            if (pts.length >= 3) {
              setCoNhanh(pts[pts.length - 1].x, pts[pts.length - 1].y, pts[0].x, pts[0].y, u, el, {
                day: 1.7,
                seed: 0.81,
                alpha: 0.85 * fd,
              });
            }
            gfx.light(tx, ty - 10, 115, c, 0.58 * fd);
          },
        });
        for (const e of ds) {
          danhYc(e, co * 0.82, el);
        }
        if (muc == 2) {
          const dau = ds[0];
          const cuoi = ds[ds.length - 1];
          vungYc(dau.x, dau.y, 44, co * 0.3, el);
          vungYc(cuoi.x, cuoi.y, 44, co * 0.3, el);
          tranhNoYc(cuoi.x, cuoi.y, 34, el, 0.38);
        }
      } else {
        vungYc(tx, ty, 64, co, el);
        tranhNoYc(tx, ty, 36, el, 0.38);
      }
    });
  },

  // 3. Tụ Nhất Mang (đánh, đạn/đường thẳng): đổi luật gom điểm, dồn toàn bộ dư khí thành 1 mũi sáng chắc chắn bạo kích
  l_quy({ k, el, c, a, muc, x0, y0, tx, ty }) {
    later(0.36, () => {
      const ds = foesIn(tx, ty, 96).sort((u, v) => dist(u, { x: tx, y: ty }) - dist(v, { x: tx, y: ty }));
      const e = ds[0];
      const bx = e ? e.x : tx;
      const by = e ? e.y : ty;
      const co = coYc(k, muc == 2 ? 3.9 : 3.8);
      playSound('explosion', 1.35, 0.42);
      addFx({
        l: 0.44,
        draw() {
          const u = this.t / 0.44;
          const fd = clamp((0.44 - this.t) / 0.2, 0, 1);
          if (net.bat()) {
            net.doanTia(x0, y0 - BODY_Y, bx, by - BODY_Y, 4.4 * fd, { el: 'trang', el2: el, alpha: 0.86 * fd });
            net.cot(bx, by, 22, 112, u, { el, el2: 'trang', alpha: 0.68 * fd });
          } else {
            gfx.line(1, c, x0, y0 - BODY_Y, bx, by - BODY_Y, 7 * fd, 0.88 * fd);
            gfx.line(1, '#ffffff', x0, y0 - BODY_Y, bx, by - BODY_Y, 2.4 * fd, 0.96 * fd);
          }
          gfx.light(bx, by - 12, 115, c, 0.65 * fd);
        },
      });
      if (e) {
        danhYc(e, co, el, { a, crit: 1 });
        vungYc(bx, by, 44, co * 0.24, el);
      } else {
        vungYc(bx, by, 54, co * 0.75, el, { crit: 1 });
      }
      if (muc == 2) {
        dauDat(bx, by, 38, el, 'nut', 1.1);
        later(0.18, () => {
          if (e && !e.dead) {
            phaGiapYc(e, 2.5);
          }
          vungYc(bx, by, 56, co * 0.26, el);
          tranhNoYc(bx, by, 34, el, 0.36);
        });
      }
    });
  },

  // 4. Đảo Ảnh Phản (đánh, lao/quạt/đường thẳng): đổi luật hướng đánh, mở vết rách sau lưng mục tiêu chém ngược về phía người chơi
  l_dao({ k, el, c, a, muc, x0, y0, tx, ty, w }) {
    later(0.34, () => {
      const len = muc == 2 ? 156 : 134;
      const sx = tx + Math.cos(a) * 44;
      const sy = ty + Math.sin(a) * 44;
      const rev = angleTo({ x: sx, y: sy }, { x: x0, y: y0 });
      const co = coYc(k, muc == 2 ? 2.75 : 2.45);
      playSound('slash', 1.05, 0.44);
      addFx({
        l: 0.44,
        draw() {
          const u = this.t / 0.44;
          const fd = clamp((0.44 - this.t) / 0.2, 0, 1);
          const d = len * Math.min(1, u * 3);
          netThuyMac(sx, sy - BODY_Y, 58, rev, u, el, { cung: 2.35, day: 1.85, alpha: 0.9 * fd });
          if (net.bat()) {
            net.tia(sx, sy - BODY_Y, d, 16 * fd, rev, u, { el, el2: 'trang', alpha: 0.72 * fd });
          } else {
            gfx.line(1, c, sx, sy - BODY_Y, sx + Math.cos(rev) * d, sy - BODY_Y + Math.sin(rev) * d, 6 * fd, 0.85 * fd);
          }
          veBinh(w, el, sx + Math.cos(rev) * (d * 0.72), sy - BODY_Y + Math.sin(rev) * (d * 0.72), rev, 50, 0.86 * fd, 1.35);
          gfx.light(tx, ty - 8, 105, c, 0.58 * fd);
        },
      });
      const hit = daiYc(sx, sy, rev, len, 30, co, el);
      if (muc == 2) {
        const mx = (sx + x0) * 0.5;
        const my = (sy + y0) * 0.5;
        for (const e of hit) {
          keoYc(e, mx, my, 0.25);
        }
        vungYc(mx, my, 52, co * 0.34, el);
        tranhNoYc(mx, my, 34, el, 0.38);
      } else {
        tanTro(tx, ty - 8, el, 12, 88);
      }
    });
  },

  // 5. Hoàn Nguyên Phù (giữ mình, vùng/vòng): đổi luật tiêu hao, mỗi địch trong vùng hoàn 4% MP (trần 16%/20%) và rút 2% CD (trần 8%/10%)
  l_hoan({ k, el, c, muc, tx, ty }) {
    later(0.28, () => {
      const R = 78;
      const ds = foesIn(tx, ty, R);
      const so = Math.max(1, ds.length);
      const mpCap = muc == 2 ? 0.2 : 0.16;
      const cdCap = muc == 2 ? 0.1 : 0.08;
      hoiKhiYc(k, Math.min(mpCap, so * 0.04));
      giamHoiYc(k, Math.min(cdCap, so * 0.02));
      if (muc == 2) {
        khienYc(0.05, 3.2);
        khienFx(el, 0.6);
      }
      vungYc(tx, ty, R, coYc(k, 1.05), el);
      playSound('magic_cast', 1.3, 0.34);
      addFx({
        l: 0.48,
        draw() {
          const p = game.p;
          const u = this.t / 0.48;
          const fd = clamp((0.48 - this.t) / 0.2, 0, 1);
          if (net.bat()) {
            net.chung('tu', p.x, p.y + 2, 18, u, { el, alpha: 0.45 * fd });
            net.doanTia(tx, ty - 8, p.x, p.y - BODY_Y, 2.3, { el, el2: 'trang', alpha: 0.68 * fd });
          } else {
            gfx.line(1, c, tx, ty - 8, p.x, p.y - BODY_Y, 2.4, 0.75 * fd);
          }
        },
      });
    });
  },

  // 6. Hoán Vị Súc Ảnh (giữ mình, lao/đạn): đổi luật đứng chỗ, dịch lệch trục bỏ lại bóng tàn ảnh đẩy chậm 2,2s; Viên mãn choáng 0,45s + thuẫn 6%
  l_dich({ k, el, a, muc, x0, y0, w }) {
    later(0.2, () => {
      truotYc(a + Math.PI / 2, 175);
      tocYc(2);
      tanAnhFx(x0, y0, a, el, w, 0.56);
      if (muc == 2) {
        khienYc(0.06, 3.2);
        khienFx(el, 0.6);
      }
      playSound('swing', 1.5, 0.34);
      later(0.26, () => {
        const R = 64;
        for (const e of foesIn(x0, y0, R)) {
          chamYc(e, 2.2);
          if (muc == 2) {
            choangYc(e, 0.45);
          }
          const ang = angleTo({ x: x0, y: y0 }, e);
          if (e.k != 'boss' && e.k != 'coc') {
            e.vx += Math.cos(ang) * 80;
            e.vy += Math.sin(ang) * 80;
          }
        }
        vungYc(x0, y0, R, coYc(k, 0.34), el);
        tranhNoYc(x0, y0, 32, el, 0.36);
      });
    });
  },

  // 7. Hóa Kình Ngự Thân (giữ mình, vòng/quạt): đổi luật hộ thân, chuyển dư khí thành thuẫn 6,5% (8%) + hồi 3,5% (5,5%) máu + tốc chạy Viên mãn
  l_hoa({ k, el, muc }) {
    later(0.22, () => {
      const p = game.p;
      khienYc(muc == 2 ? 0.08 : 0.065, 4);
      hoiMauYc(muc == 2 ? 0.055 : 0.035);
      if (muc == 2) {
        tocYc(2.2);
      }
      khienFx(el, 0.78);
      vongTranYc(p.x, p.y, 44, el, 0.85, 2);
      vungYc(p.x, p.y, 56, coYc(k, 0.32), el);
      playSound('parry', 1.0, 0.36);
    });
  },

  // 8. Định Giới Trấn (giữ mình, vùng/vòng): đổi luật khống chế, rìa sáng co giữ địch thường trong vùng, chậm 2,5s + choáng 0,4s (Viên mãn 0,5s + phá giáp + 12% MP)
  l_dinh({ k, el, c, muc, tx, ty }) {
    later(0.28, () => {
      const R = 74;
      vongTranYc(tx, ty, R, el, 1.15, 3);
      playSound('portal', 0.9, 0.34);
      for (const e of foesIn(tx, ty, R + 16)) {
        keoYc(e, tx, ty, 0.35);
        chamYc(e, 2.5);
        choangYc(e, muc == 2 ? 0.5 : 0.4);
        if (muc == 2) {
          phaGiapYc(e, 3);
        }
      }
      if (muc == 2) {
        hoiKhiYc(k, 0.12);
      }
      vungYc(tx, ty, R, coYc(k, 1.05), el);
      addFx({
        lay: 0,
        l: 0.42,
        draw() {
          const u = this.t / 0.42;
          const rr = R * (1.15 - u * 0.45);
          if (net.bat()) {
            net.song(tx, ty, rr, u, { el, el2: 'trang', alpha: 0.82 * (1 - u) });
          } else {
            gfx.ring(0, c, tx, ty, rr, rr * 0.68, 2.4, 0.78 * (1 - u));
          }
        },
      });
    });
  },
};
