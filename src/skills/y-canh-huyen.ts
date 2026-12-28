// Mẻ 2: Tám ý cảnh bậc Huyền cấp (mỗi ý cảnh có điều kiện kích nâng cấp rõ ràng).
import { playSound } from '../core/audio';
import { BODY_Y } from '../core/constants';
import { addFx, later } from '../core/effects';
import { angleTo, clamp, dist } from '../core/math';
import { game } from '../core/state';
import { gfx, net } from '../render/view';
import { veBinh } from './dai-chieu';
import { coTrangThai, luoiTrangKhuyet, netThuyMac, sauLuot, setCoNhanh, tanTro } from './sach-tan-chung';
import { foesIn } from './shared';
import { trongDai } from './tran-phai-chung';
import {
  chamYc,
  choangYc,
  coYc,
  daiYc,
  danhYc,
  giamHoiYc,
  hoiKhiYc,
  hoiMauYc,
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

export const YC_HUYEN: Record<string, YcRun> = {
  // 1. Song Ảnh Điệp (đánh, lao/đường thẳng): đường khí chính; nếu >=2 địch trên đường hoặc vừa lướt né thì chém chéo thủy mặc
  x_song({ k, el, c, a, muc, x0, y0, w }) {
    const dkLuot = sauLuot();
    later(0.36, () => {
      const len = muc == 2 ? 156 : 134;
      const ds = trongDai(x0, y0, a, len, 26, -8);
      const dat = dkLuot || ds.length >= 2;
      const co = coYc(k, muc == 2 ? (dat ? 1.28 : 1.05) : dat ? 0.86 : 0.7);
      const L = 0.4;
      playSound('slash', 1.2, 0.38);
      addFx({
        l: L,
        draw() {
          const u = this.t / L;
          const fade = clamp((L - this.t) / 0.18, 0, 1);
          const d = len * Math.min(1, u * 3);
          const mx = x0 + Math.cos(a) * (d * 0.56);
          const my = y0 - BODY_Y + Math.sin(a) * (d * 0.56);
          if (net.bat()) {
            net.tia(x0, y0 - BODY_Y, d, muc == 2 ? 15 : 12, a, u, { el, el2: 'trang', alpha: 0.72 * fade });
          } else {
            gfx.line(1, c, x0, y0 - BODY_Y, x0 + Math.cos(a) * d, y0 - BODY_Y + Math.sin(a) * d, 5, 0.85 * fade);
          }
          if (dat) {
            netThuyMac(mx, my, muc == 2 ? 64 : 52, a + 0.35, u, el, { lat: -1, cung: 2.2, day: 1.75, alpha: 0.9 * fade });
          }
          veBinh(w, el, x0 + Math.cos(a) * (d * 0.82), y0 - BODY_Y + Math.sin(a) * (d * 0.82), a, 46, 0.82 * fade, 1.25);
        },
      });
      daiYc(x0, y0, a, len, 26, co * (dat ? 0.65 : 1), el, { knockback: 25 });
      if (dat) {
        later(0.12, () => {
          const hit2 = daiYc(x0, y0, a, len, 30, co * 0.38, el);
          if (muc == 2) {
            for (const e of hit2) {
              phaGiapYc(e, 2);
            }
          }
          tanTro(x0 + Math.cos(a) * 68, y0 - 8 + Math.sin(a) * 68, el, 10, 85);
        });
      }
    });
  },

  // 2. Truy Ấn Lôi (đánh, đạn/quạt): phóng sét nhánh; địch có trạng thái/ấn thì sét nhảy sang 1 (Viên mãn: 2) địch kế bên
  x_truy({ k, el, c, a, muc, x0, y0, tx, ty }) {
    later(0.42, () => {
      const ds = foesIn(tx, ty, 82).sort((u, v) => dist(u, { x: tx, y: ty }) - dist(v, { x: tx, y: ty }));
      const dau = ds[0];
      const dat = !!dau && coTrangThai(dau);
      const co = coYc(k, muc == 2 ? (dat ? 1.82 : 1.52) : dat ? 1.75 : 1.48);
      const px = dau ? dau.x : tx;
      const py = dau ? dau.y : ty;
      const L = 0.36;
      playSound('magic_hit', 1.35, 0.38);
      const nhay = dat ? ds.slice(1, muc == 2 ? 3 : 2) : [];
      addFx({
        l: L,
        draw() {
          const u = this.t / L;
          const fade = clamp((L - this.t) / 0.16, 0, 1);
          setCoNhanh(x0, y0 - BODY_Y, px, py - BODY_Y, u, el, { day: 1.9, seed: 0.27, alpha: fade });
          let fx = px;
          let fy = py - BODY_Y;
          for (let i = 0; i < nhay.length; i++) {
            const nx = nhay[i].x;
            const ny = nhay[i].y - BODY_Y;
            setCoNhanh(fx, fy, nx, ny, u, el, { day: 1.5, seed: 0.41 + i * 0.23, alpha: 0.92 * fade });
            fx = nx;
            fy = ny;
          }
          gfx.light(px, py - 8, 95, c, 0.55 * fade);
        },
      });
      if (dau) {
        danhYc(dau, co, el, { a });
      } else {
        vungYc(tx, ty, 38, co * 0.7, el);
      }
      for (const e of nhay) {
        danhYc(e, co * (muc == 2 ? 0.58 : 0.85), el, { a: angleTo({ x: px, y: py }, e) });
      }
      if (muc == 2) {
        const cuoi = nhay[nhay.length - 1] ?? dau;
        const bx = cuoi ? cuoi.x : tx;
        const by = cuoi ? cuoi.y : ty;
        vungYc(bx, by, 34, co * 0.22, el);
        tranhNoYc(bx, by, 28, el, 0.36);
      }
    });
  },

  // 3. Hội Phong Toàn (đánh, quạt/vòng): vòng gió trăng khuyết; >=2 địch thì bung đôi cánh quạt khép lại
  x_tap({ k, el, c, a, muc, tx, ty }) {
    later(0.38, () => {
      const R = muc == 2 ? 84 : 72;
      const ds = foesIn(tx, ty, R);
      const dat = ds.length >= 2;
      const co = coYc(k, muc == 2 ? (dat ? 0.95 : 0.8) : dat ? 0.92 : 0.76);
      const L = 0.42;
      playSound('slash', 1.1, 0.38);
      addFx({
        l: L,
        draw() {
          const u = this.t / L;
          const fade = clamp((L - this.t) / 0.18, 0, 1);
          luoiTrangKhuyet(tx, ty - BODY_Y, R * (0.68 + 0.34 * u), a + 0.35, u, el, {
            lat: 1,
            cung: 2.35,
            day: 1.65,
            alpha: fade,
          });
          if (dat) {
            luoiTrangKhuyet(tx, ty - BODY_Y, R * (0.72 + 0.3 * u), a - 0.35, u, el, {
              lat: -1,
              cung: 2.35,
              day: 1.55,
              alpha: 0.9 * fade,
            });
          }
          gfx.light(tx, ty - 8, 105, c, 0.55 * fade);
        },
      });
      quatYc(game.p.x, game.p.y, a, R + 18, 1.35, co * 0.65, el);
      vungYc(tx, ty, R * 0.86, co * 0.35, el);
      if (muc == 2 && dat) {
        later(0.14, () => {
          vungYc(tx, ty, R * 0.78, co * 0.32, el);
          tranhNoYc(tx, ty, 32, el, 0.38);
        });
      } else {
        tanTro(tx, ty - 8, el, 10, 82);
      }
    });
  },

  // 4. Khai Ấn Trảm (đánh, vùng): giáng lưỡi khí xuống tâm vùng; địch <70% máu hay có trạng thái chịu thêm vết thủy mặc
  x_tram({ k, el, c, a, muc, tx, ty, w }) {
    later(0.38, () => {
      const R = muc == 2 ? 68 : 58;
      const ds = foesIn(tx, ty, R);
      const co = coYc(k, muc == 2 ? 0.76 : 0.78);
      const coThem = ds.some((e) => e.hp < e.max * 0.7 || coTrangThai(e));
      const L = 0.42;
      playSound('chop', 0.95, 0.42);
      addFx({
        l: L,
        draw() {
          const u = this.t / L;
          const fade = clamp((L - this.t) / 0.18, 0, 1);
          const h = 42 * (1 - Math.min(1, u * 3.2));
          veBinh(w, el, tx, ty - BODY_Y - h, Math.PI / 2, 54, 0.9 * fade, 1.35);
          if (coThem) {
            netThuyMac(tx, ty - BODY_Y, R * 0.92, a, u, el, { cung: 2.5, day: 1.65, alpha: fade });
          } else {
            luoiTrangKhuyet(tx, ty - BODY_Y, R * 0.82, a, u, el, { cung: 2.3, day: 1.5, alpha: fade });
          }
          gfx.light(tx, ty - 8, 105, c, 0.55 * fade);
        },
      });
      for (const e of ds) {
        const dat = e.hp < e.max * 0.7 || coTrangThai(e);
        danhYc(e, co * (dat ? 1.24 : 0.95), el, { a });
      }
      tanTro(tx, ty - 8, el, 10, 85);
      if (muc == 2) {
        later(0.16, () => {
          vungYc(tx, ty, R + 10, co * 0.36, el);
          addFx({
            lay: 0,
            l: 0.3,
            draw() {
              const u = this.t / 0.3;
              if (net.bat()) {
                net.song(tx, ty, R + 10, u, { el, el2: 'trang', alpha: 0.8 * (1 - u) });
              } else {
                gfx.ring(0, c, tx, ty, (R + 10) * u, (R + 10) * u * 0.68, 2, 0.8 * (1 - u));
              }
            },
          });
        });
      }
    });
  },

  // 5. Hoán Ảnh Bộ (giữ mình, lao/đường thẳng): có địch sát <=55 thì lướt lệch né, không thì tăng tốc; để tàn ảnh làm chậm
  x_ne({ k, el, a, muc, x0, y0, w }) {
    later(0.18, () => {
      const p = game.p;
      const sat = foesIn(p.x, p.y, 55);
      if (sat.length > 0) {
        truotYc(a + Math.PI / 2, 165);
      } else {
        tocYc(2.2);
      }
      tanAnhFx(x0, y0, a, el, w, 0.52);
      playSound('swing', 1.45, 0.3);
      for (const e of foesIn(x0, y0, 62)) {
        chamYc(e, 1.8);
      }
      vungYc(x0, y0, 56, coYc(k, 0.18), el);
      if (muc == 2) {
        khienYc(0.05, 2.8);
        khienFx(el, 0.55);
        later(0.24, () => {
          for (const e of foesIn(x0, y0, 58)) {
            choangYc(e, 0.35);
          }
          tranhNoYc(x0, y0, 26, el, 0.32);
        });
      }
    });
  },

  // 6. Liễm Khí Hồi (giữ mình, vùng/vòng): chạm >=2 địch thì hoàn 14% MP (Viên mãn 18%) và hồi 3% (4,5%) máu
  x_hut({ k, el, c, muc, tx, ty }) {
    later(0.24, () => {
      const R = 68;
      const ds = foesIn(tx, ty, R);
      const dat = ds.length >= 2;
      hoiKhiYc(k, dat ? (muc == 2 ? 0.18 : 0.14) : muc == 2 ? 0.1 : 0.07);
      hoiMauYc(dat ? (muc == 2 ? 0.045 : 0.03) : muc == 2 ? 0.025 : 0.015);
      if (muc == 2) {
        for (const e of ds) {
          chamYc(e, 1.8);
        }
      }
      vungYc(tx, ty, R, coYc(k, 0.16), el);
      playSound('magic_cast', 1.3, 0.32);
      const L = 0.52;
      addFx({
        l: L,
        draw() {
          const p = game.p;
          const u = this.t / L;
          const fade = clamp((L - this.t) / 0.22, 0, 1);
          if (net.bat()) {
            net.chung('tu', p.x, p.y + 2, 18, u, { el, alpha: 0.46 * fade });
            net.doanTia(tx, ty - 8, p.x, p.y - BODY_Y, 2.2, { el, el2: 'trang', alpha: 0.65 * fade });
          } else {
            gfx.line(1, c, tx, ty - 8, p.x, p.y - BODY_Y, 2.5, 0.7 * fade);
          }
        },
      });
    });
  },

  // 7. Ngưng Tỏa Khí (giữ mình, đạn/vùng): vòng làm chậm 2s; địch có ấn/trạng thái thì choáng ngắn 0,35s (không choáng trùm)
  x_khoa({ k, el, muc, tx, ty }) {
    later(0.24, () => {
      const R = 60;
      const ds = foesIn(tx, ty, R);
      vongTranYc(tx, ty, R, el, 1.0, 2);
      playSound('magic_cast', 0.95, 0.32);
      for (const e of ds) {
        const dat = coTrangThai(e);
        chamYc(e, 2);
        if (dat) {
          choangYc(e, 0.35);
        }
      }
      vungYc(tx, ty, R, coYc(k, 0.34), el);
      if (muc == 2) {
        giamHoiYc(k, 0.05);
        const ngoai = foesIn(tx, ty, 110).find((e) => !ds.includes(e));
        if (ngoai) {
          chamYc(ngoai, 2);
          choangYc(ngoai, 0.3);
          vongTranYc(ngoai.x, ngoai.y, 26, el, 0.65, 1);
        }
      }
    });
  },

  // 8. Phản Kình Giáp (giữ mình, quạt/vòng): thuẫn 5%; dưới 70% máu hoặc >=2 địch sát thân thì nâng lên 7,5% và đẩy lùi
  x_giap({ k, el, muc }) {
    later(0.18, () => {
      const p = game.p;
      const gan = foesIn(p.x, p.y, 68);
      const dat = p.hp < p.max * 0.7 || gan.length >= 2;
      khienYc(dat ? 0.075 : 0.05, 3.5);
      if (muc == 2) {
        hoiMauYc(0.035);
        tocYc(2);
      }
      khienFx(el, 0.72);
      playSound('parry', 1.05, 0.34);
      if (dat) {
        for (const e of gan) {
          const ang = angleTo(p, e);
          if (e.k != 'boss' && e.k != 'coc') {
            e.vx += Math.cos(ang) * 95;
            e.vy += Math.sin(ang) * 95;
          }
        }
      }
      vungYc(p.x, p.y, 58, coYc(k, 0.16), el);
    });
  },
};
