// Mẻ 1: Mười hai cú chốt liên chiêu Hoàng và Huyền cấp (2 liên chiêu cho mỗi vũ khí).
import { playSound } from '../core/audio';
import { BODY_Y } from '../core/constants';
import { addFx, later, shakeScreen } from '../core/effects';
import { TAU, clamp } from '../core/math';
import { game } from '../core/state';
import { gfx, net } from '../render/view';
import { dauDat, hien, veBinh } from './dai-chieu';
import { luoiTrangKhuyet, netThuyMac, setCoNhanh, tanTro } from './sach-tan-chung';
import { foesIn } from './shared';
import {
  chamLc,
  choangLc,
  chuThapLc,
  coLc,
  daiLc,
  keoLc,
  khienLc,
  phaGiapLc,
  songKhienLc,
  tranhNoLc,
  veBinhLc,
  vePhapKhiLc,
  vongTranLc,
  vungLc,
  type LcRun,
} from './lien-chieu-chung';

export const LC_HOANG_HUYEN: Record<string, LcRun> = {
  // 1. Khai Hạp Lưu Quang (kiem_k -> kiem_vu): 4 phi kiếm tụ vòng rồi chém chữ thập trăng khuyết + làm chậm
  lc_kiem_h1({ ma, k, el, c, a, tx, ty }) {
    const L = 0.5;
    playSound('slash', 1.2, 0.46);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const fade = hien(this.t, L, 0.1, 0.24);
        const rad = 52 * (1 - Math.min(1, u * 1.9) * 0.72);
        for (let i = 0; i < 4; i++) {
          const z = (i * TAU) / 4 + u * 2.6;
          const bx = tx + Math.cos(z) * rad;
          const by = ty - 8 + Math.sin(z) * rad * 0.68;
          veBinh('kiem', el, bx, by, Math.atan2(ty - 8 - by, tx - bx), 40, 0.9 * fade, 1.25);
        }
        gfx.light(tx, ty - 8, 86, c, 0.3 * fade);
      },
    });
    later(0.22, () => {
      chuThapLc(tx, ty, 58, a, el, false, 0.42);
      const co = coLc(ma, k, 1.05);
      for (const e of vungLc(tx, ty, 64, co, el, { knockback: 35 })) {
        chamLc(e, 1.8);
      }
      tanTro(tx, ty - 8, el, 10, 95);
    });
  },

  // 2. Chiết Ảnh Khai Giang (kiem_phan -> kiem_ha): đôi nhát thủy mặc chữ thập sắc lẹm + sóng ngang phá giáp
  lc_kiem_x1({ ma, k, el, c, a, tx, ty }) {
    playSound('slash', 0.92, 0.52);
    shakeScreen(4);
    chuThapLc(tx, ty, 68, a, el, true, 0.48);
    const L = 0.42;
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const fade = clamp((L - this.t) / 0.2, 0, 1);
        const d = 128 * Math.min(1, u * 2.6);
        if (net.bat()) {
          net.tia(tx - Math.cos(a) * 32, ty - BODY_Y - Math.sin(a) * 32, d, 16, a, u, {
            el: 'trang',
            el2: el,
            alpha: 0.86 * fade,
          });
          net.song(tx, ty, 32 + 46 * u, u, { el, alpha: 0.65 * fade });
        } else {
          gfx.line(1, c, tx - Math.cos(a) * 30, ty - BODY_Y, tx + Math.cos(a) * (d - 30), ty - BODY_Y, 5, 0.85 * fade);
        }
        veBinh('kiem', el, tx + Math.cos(a) * 18, ty - BODY_Y + Math.sin(a) * 18, a, 52, 0.88 * fade, 1.3);
      },
    });
    const co = coLc(ma, k, 1.55);
    for (const e of daiLc(tx - Math.cos(a) * 34, ty - Math.sin(a) * 34, a, 136, 30, co, el, { knockback: 45 })) {
      phaGiapLc(e, 2.5);
    }
    tanTro(tx, ty - 8, el, 12, 100);
  },

  // 3. Hấp Phong Đoạn Lãng (dao_the -> dao_ngang): kéo nhẹ quái tụ giữa rồi đại đao bổ chẻ rãnh đất + khiên 6%
  lc_dao_h1({ ma, k, el, c, a, tx, ty }) {
    khienLc(0.06, 3);
    songKhienLc(el, 0.6);
    for (const e of foesIn(tx, ty, 78)) {
      keoLc(e, tx, ty, 0.26);
    }
    later(0.18, () => {
      playSound('chop', 0.78, 0.52);
      shakeScreen(5);
      dauDat(tx, ty, 52, el, 'nut', 1.4);
      const L = 0.44;
      addFx({
        l: L,
        draw() {
          const u = this.t / L;
          const fade = clamp((L - this.t) / 0.22, 0, 1);
          const rot = a - 0.85 + Math.min(1, u * 3.2) * 1.6;
          veBinhLc('dao', el, tx + Math.cos(rot) * 14, ty - BODY_Y + Math.sin(rot) * 10, rot, 68, 0.95 * fade, 1.35);
          luoiTrangKhuyet(tx, ty - 8, 62, a, u, el, { lat: 1, cung: 2.35, day: 1.65, alpha: fade });
          gfx.light(tx, ty - 6, 86, c, 0.3 * fade);
        },
      });
      const co = coLc(ma, k, 0.98);
      daiLc(tx - Math.cos(a) * 28, ty - Math.sin(a) * 28, a, 118, 28, co, el, { knockback: 35 });
      tanTro(tx, ty - 6, el, 11, 90);
    });
  },

  // 4. Nguyệt Luân Liệt Cốt (dao_luan -> dao_sat): đôi lưỡi trăng khuyết kẹp vào tâm rồi nổ choáng 0,45s
  lc_dao_x1({ ma, k, el, c, a, tx, ty }) {
    const L = 0.46;
    playSound('chop', 0.95, 0.5);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const fade = clamp((L - this.t) / 0.2, 0, 1);
        const sep = 34 * (1 - Math.min(1, u * 2.4));
        const nx = -Math.sin(a) * sep;
        const ny = Math.cos(a) * sep;
        luoiTrangKhuyet(tx + nx, ty - 8 + ny, 50, a + 1.5, u, el, { lat: 1, cung: 2.1, day: 1.5, alpha: fade });
        luoiTrangKhuyet(tx - nx, ty - 8 - ny, 50, a - 1.5, u, el, { lat: -1, cung: 2.1, day: 1.5, alpha: fade });
        veBinh('dao', el, tx + nx, ty - 10 + ny, a + 0.6, 46, 0.85 * fade, 1.25);
        veBinh('dao', el, tx - nx, ty - 10 - ny, a - 0.6, 46, 0.85 * fade, 1.25);
        gfx.light(tx, ty - 8, 92, c, 0.44 * fade);
      },
    });
    later(0.18, () => {
      tranhNoLc(tx, ty, 44, el, 0.4);
      const co = coLc(ma, k, 1.45);
      for (const e of vungLc(tx, ty, 64, co, el)) {
        choangLc(e, 0.45);
      }
    });
  },

  // 5. Định Trận Phá Điểm (thuong_k -> thuong_diem): 3 dây khí tụ từ 3 góc về mũi thương phóng tia xuyên dài
  lc_thuong_h1({ ma, k, el, c, a, x0, y0, tx, ty }) {
    const pts = [0, 1, 2].map((i) => {
      const z = a + ((i - 1) * TAU) / 3;
      return [tx + Math.cos(z) * 56, ty + Math.sin(z) * 38] as const;
    });
    const L0 = 0.24;
    addFx({
      l: L0,
      draw() {
        const u = this.t / L0;
        for (const [px, py] of pts) {
          const mx = px + (tx - px) * u;
          const my = py + (ty - py) * u;
          if (net.bat()) {
            net.doanTia(px, py - 8, mx, my - 8, 2.4, { el, el2: 'trang', alpha: 0.9 });
          } else {
            gfx.line(1, c, px, py - 8, mx, my - 8, 2.4, 0.9);
          }
          veBinh('thuong', el, px, py - 10, Math.atan2(ty - py, tx - px), 36, 0.8, 1.15);
        }
      },
    });
    later(L0, () => {
      playSound('swing', 1.2, 0.5);
      shakeScreen(4);
      const L = 0.36;
      addFx({
        l: L,
        draw() {
          const u = this.t / L;
          const fade = clamp((L - this.t) / 0.16, 0, 1);
          const d = 148 * Math.min(1, u * 3);
          if (net.bat()) {
            net.tia(x0, y0 - BODY_Y, d, 16, a, u, { el, el2: 'trang', alpha: 0.92 * fade });
          } else {
            gfx.line(1, c, x0, y0 - BODY_Y, x0 + Math.cos(a) * d, y0 - BODY_Y + Math.sin(a) * d, 5, 0.9 * fade);
          }
          veBinh('thuong', el, x0 + Math.cos(a) * (d * 0.65), y0 - BODY_Y + Math.sin(a) * (d * 0.65), a, 58, 0.92 * fade, 1.35);
        },
      });
      const co = coLc(ma, k, 1.05);
      for (const e of daiLc(x0, y0, a, 152, 24, co, el, { knockback: 38 })) {
        phaGiapLc(e, 2.5);
      }
      tanTro(tx, ty - 8, el, 10, 90);
    });
  },

  // 6. Toàn Long Hồi Thứ (thuong_cuon -> thuong_hoi): lốc khí xoắn dọc mũi thương phóng tia sét nhánh xuyên hàng
  lc_thuong_x1({ ma, k, el, c, a, x0, y0 }) {
    playSound('swing', 0.95, 0.52);
    shakeScreen(5);
    const L = 0.44;
    const len = 165;
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const fade = clamp((L - this.t) / 0.2, 0, 1);
        const d = len * Math.min(1, u * 2.8);
        const ex = x0 + Math.cos(a) * d;
        const ey = y0 - BODY_Y + Math.sin(a) * d;
        setCoNhanh(x0, y0 - BODY_Y, ex, ey, u, el, { day: 2.2, seed: 0.31, alpha: fade });
        for (let i = 1; i <= 3; i++) {
          const sx = x0 + Math.cos(a) * (d * (i / 3.2));
          const sy = y0 - BODY_Y + Math.sin(a) * (d * (i / 3.2));
          if (net.bat()) {
            net.song(sx, sy + 6, 12 + i * 5, u, { el, alpha: 0.62 * fade });
          } else {
            gfx.ring(1, c, sx, sy + 6, 12 + i * 5, 8 + i * 3, 1.8, 0.62 * fade);
          }
        }
        veBinh('thuong', el, ex - Math.cos(a) * 18, ey - Math.sin(a) * 18, a, 58, 0.92 * fade, 1.35);
      },
    });
    const co = coLc(ma, k, 1.6);
    daiLc(x0, y0, a, len, 26, co, el, { knockback: 45 });
    tanTro(x0 + Math.cos(a) * 85, y0 - 8 + Math.sin(a) * 85, el, 10, 95);
  },

  // 7. Chưởng Ấn Toái Cốt (quyen_an -> quyen_thau): dấu chưởng rạn sáng rồi vỡ bung vòng chấn choáng 0,4s
  lc_quyen_h1({ ma, k, el, c, tx, ty }) {
    dauDat(tx, ty, 44, el, 'an', 1.3);
    vongTranLc(tx, ty, 52, el, 0.55, 1);
    later(0.16, () => {
      playSound('hit_heavy', 0.95, 0.52);
      shakeScreen(5);
      tranhNoLc(tx, ty, 46, el, 0.44);
      const L = 0.38;
      addFx({
        l: L,
        draw() {
          const u = this.t / L;
          const fade = clamp((L - this.t) / 0.18, 0, 1);
          vePhapKhiLc('an', el, tx, ty - 14, 48 * (1 + u * 0.25), 0.9 * fade);
          for (let i = 0; i < 6; i++) {
            const z = (i * TAU) / 6 + 0.3;
            const r1 = 16 + u * 44;
            const r2 = 30 + u * 50;
            gfx.line(
              1,
              i % 2 ? '#ffffff' : c,
              tx + Math.cos(z) * r1,
              ty - 6 + Math.sin(z) * r1 * 0.68,
              tx + Math.cos(z) * r2,
              ty - 6 + Math.sin(z) * r2 * 0.68,
              2.6,
              0.85 * fade,
            );
          }
        },
      });
      const co = coLc(ma, k, 1.0);
      for (const e of vungLc(tx, ty, 64, co, el, { knockback: 40 })) {
        choangLc(e, 0.4);
      }
    });
  },

  // 8. Hổ Khiếu Song Phách (quyen_ho -> quyen_phach): đôi chưởng thủy mặc kẹp ngang tâm + khiên 6%
  lc_quyen_x1({ ma, k, el, c, a, tx, ty }) {
    khienLc(0.06, 3);
    songKhienLc(el, 0.6);
    const L = 0.46;
    playSound('hit_heavy', 0.85, 0.5);
    shakeScreen(5);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const fade = clamp((L - this.t) / 0.2, 0, 1);
        const sep = 42 * (1 - Math.min(1, u * 2.5));
        const nx = -Math.sin(a) * sep;
        const ny = Math.cos(a) * sep;
        netThuyMac(tx + nx, ty - 8 + ny, 44, a + 1.57, u, el, { lat: 1, cung: 1.9, day: 1.45, alpha: fade });
        netThuyMac(tx - nx, ty - 8 - ny, 44, a - 1.57, u, el, { lat: -1, cung: 1.9, day: 1.45, alpha: fade });
        if (u > 0.32 && net.bat()) {
          net.song(tx, ty, 24 + 46 * (u - 0.32), (u - 0.32) / 0.68, { el, alpha: 0.72 * fade });
        }
        gfx.light(tx, ty - 8, 92, c, 0.46 * fade);
      },
    });
    later(0.16, () => {
      const co = coLc(ma, k, 1.4);
      vungLc(tx, ty, 64, co, el, { knockback: 45 });
      tanTro(tx, ty - 8, el, 10, 90);
    });
  },

  // 9. Xuyên Vân Phá Phong (cung_van -> cung_xuyen): 3 vệt gió chụm thành 1 mũi tên sáng xuyên dài
  lc_cung_h1({ ma, k, el, c, a, x0, y0 }) {
    playSound('arrow_shoot', 0.88, 0.52);
    shakeScreen(4);
    const len = 195;
    const L = 0.4;
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const fade = clamp((L - this.t) / 0.18, 0, 1);
        const d = len * Math.min(1, u * 3);
        const hx = x0 + Math.cos(a) * d;
        const hy = y0 - BODY_Y + Math.sin(a) * d;
        for (const off of [-0.14, 0, 0.14]) {
          const sx = x0 + Math.cos(a + off) * 18;
          const sy = y0 - BODY_Y + Math.sin(a + off) * 18;
          if (net.bat()) {
            net.doanTia(sx, sy, hx, hy, off === 0 ? 4.2 : 2.1, { el: off === 0 ? 'trang' : el, el2: el, alpha: 0.9 * fade });
          } else {
            gfx.line(1, off === 0 ? '#ffffff' : c, sx, sy, hx, hy, off === 0 ? 3.5 : 2, 0.88 * fade);
          }
        }
        if (net.bat()) {
          net.cau(hx, hy, 11, a, { el, duoi: 2.8, alpha: fade });
        }
        veBinh('cung', el, x0 + Math.cos(a) * 12, y0 - BODY_Y + Math.sin(a) * 12, a, 42, 0.82 * fade, 1.2);
      },
    });
    const co = coLc(ma, k, 1.05);
    daiLc(x0, y0, a, len, 24, co, el, { knockback: 35 });
    tanTro(x0 + Math.cos(a) * 90, y0 - 8 + Math.sin(a) * 90, el, 9, 85);
  },

  // 10. Hồi Cung Dẫn Lôi (cung_lui -> cung_giang): tam giác sét nhánh nối 3 mũi tên ghim quanh mục tiêu rồi giật nổ
  lc_cung_x1({ ma, k, el, c, a, tx, ty }) {
    const pts = [0, 1, 2].map((i) => {
      const z = a + (i * TAU) / 3;
      return [tx + Math.cos(z) * 48, ty + Math.sin(z) * 34] as const;
    });
    const L = 0.48;
    playSound('explosion', 1.35, 0.44);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const fade = clamp((L - this.t) / 0.2, 0, 1);
        for (let i = 0; i < 3; i++) {
          const [x1, y1] = pts[i];
          const [x2, y2] = pts[(i + 1) % 3];
          setCoNhanh(x1, y1 - 8, x2, y2 - 8, u, el, { day: 1.9, seed: 0.23 + i * 0.27, alpha: fade });
          gfx.line(1, '#ffffff', x1, y1 - 18, x1, y1, 2, 0.85 * fade);
        }
        gfx.light(tx, ty - 8, 95, c, 0.46 * fade);
      },
    });
    later(0.18, () => {
      tranhNoLc(tx, ty, 42, el, 0.38);
      const co = coLc(ma, k, 1.5);
      for (const e of vungLc(tx, ty, 66, co, el)) {
        chamLc(e, 2);
      }
    });
  },

  // 11. Linh Cầu Khai Ba (truong_cau -> truong_chan): linh cầu nứt vỡ tung thành hai lớp sóng sắc + làm chậm
  lc_truong_h1({ ma, k, el, c, tx, ty }) {
    const L0 = 0.2;
    addFx({
      l: L0,
      draw() {
        const u = this.t / L0;
        if (net.bat()) {
          net.cau(tx, ty - 12, 16 + 10 * u, 0, { el, duoi: 0.6, alpha: 0.92 });
        } else {
          gfx.ring(1, c, tx, ty - 12, 14 + 8 * u, 14 + 8 * u, 2.4, 0.9);
        }
      },
    });
    later(L0, () => {
      playSound('explosion', 1.1, 0.46);
      shakeScreen(4);
      tranhNoLc(tx, ty, 44, el, 0.42);
      const co = coLc(ma, k, 0.62);
      for (const e of vungLc(tx, ty, 66, co, el, { knockback: 35 })) {
        chamLc(e, 2);
      }
      later(0.16, () => {
        vungLc(tx, ty, 74, co * 0.62, el);
        addFx({
          lay: 0,
          l: 0.3,
          draw() {
            const u = this.t / 0.3;
            if (net.bat()) {
              net.song(tx, ty, 74, u, { el: 'trang', el2: el, alpha: 0.8 * (1 - u) });
            } else {
              gfx.ring(0, c, tx, ty, 74 * u, 50 * u, 2.2, 0.8 * (1 - u));
            }
          },
        });
      });
    });
  },

  // 12. Dẫn Triều Trấn Tháp (truong_goi -> truong_thap): kéo nhẹ quái tụ rồi bóng bảo tháp nện sập choáng 0,5s
  lc_truong_x1({ ma, k, el, c, tx, ty }) {
    vongTranLc(tx, ty, 60, el, 0.72, 2);
    for (const e of foesIn(tx, ty, 80)) {
      keoLc(e, tx, ty, 0.26);
    }
    const L = 0.48;
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const fade = clamp((L - this.t) / 0.2, 0, 1);
        const drop = (1 - Math.min(1, u * 2.5) ** 2) * 58;
        vePhapKhiLc('thap', el, tx, ty - 18 - drop, 66, 0.94 * fade);
        gfx.light(tx, ty - 8, 86, c, 0.32 * fade);
      },
    });
    later(0.2, () => {
      playSound('hit_heavy', 0.82, 0.52);
      shakeScreen(5);
      dauDat(tx, ty, 50, el, 'nut', 1.3);
      const co = coLc(ma, k, 1.45);
      for (const e of vungLc(tx, ty, 66, co, el)) {
        choangLc(e, 0.5);
      }
      tanTro(tx, ty - 8, el, 11, 90);
    });
  },
};
