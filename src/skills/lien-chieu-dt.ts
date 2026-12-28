// Mẻ 2 và Mẻ 3: Sáu cú chốt Địa cấp và sáu cú chốt Thiên cấp (1 liên chiêu cho mỗi vũ khí ở từng bậc).
import { playSound } from '../core/audio';
import { BODY_Y } from '../core/constants';
import { addFx, later, shakeScreen } from '../core/effects';
import { TAU, clamp } from '../core/math';
import { ELEMENTS } from '../data/elements';
import { LoaiHat, OAnh, gfx, net } from '../render/view';
import { dauDat, hien, veAnh, veBinh, veThu } from './dai-chieu';
import { luoiTrangKhuyet, netThuyMac, setCoNhanh, tanTro } from './sach-tan-chung';
import { foesIn } from './shared';
import {
  chamLc,
  choangLc,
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
import type { ElementId } from '../types';

/** Đường chém sắc gọn không cháy trắng: nền mực sợi cọ + đúng một lớp net.chem màu hệ */
function chemSacNet(
  x: number,
  y: number,
  r: number,
  rot: number,
  age: number,
  el: ElementId,
  o: { lat?: number; cung?: number; day?: number; alpha?: number } = {},
) {
  const lat = o.lat ?? 1;
  const cung = o.cung ?? 2.1;
  const day = o.day ?? 0.92;
  const a = o.alpha ?? 1;
  const u = clamp(age, 0, 1);
  const arcHalf = clamp(cung * 0.5, 0.55, 2.8);
  const head = -arcHalf * 0.7 + arcHalf * 1.7 * Math.min(1, u / 0.34);
  const tail = -arcHalf + arcHalf * 1.92 * Math.max(0, (u - 0.18) / 0.82);
  const fade = Math.min(1, u / 0.08) * clamp((1 - u) / 0.45, 0, 1);
  const k = fade * a;
  if (k <= 0.01) {
    return;
  }
  const buoc = 14;
  for (const [rm, col, wMul, aMul] of [
    [r * 0.78, '#0b0a12', 7.5, 0.82],
    [r * 0.67, '#161322', 2.6, 0.58],
    [r * 0.88, '#161322', 2.2, 0.52],
  ] as const) {
    let px = 0;
    let py = 0;
    for (let i = 0; i <= buoc; i++) {
      const f = i / buoc;
      const z = rot + lat * (tail + (head - tail) * f);
      const bx = x + Math.cos(z) * rm;
      const by = y + Math.sin(z) * rm * 0.82;
      if (i > 0) {
        const w = Math.sin(f * Math.PI);
        gfx.line(1, col, px, py, bx, by, Math.max(1.2, wMul * w * day), aMul * k);
      }
      px = bx;
      py = by;
    }
  }
  if (net.bat()) {
    net.toiNen(x + Math.cos(rot) * r * 0.24, y + Math.sin(rot) * r * 0.24, r * 0.56, u, 0.24 * k);
    net.chem(x, y, r, rot, u, { el, lat, cung, day: day * 0.92, alpha: 0.76 * a });
  } else {
    const c = ELEMENTS[el].c;
    let px = 0;
    let py = 0;
    for (let i = 0; i <= buoc; i++) {
      const f = i / buoc;
      const z = rot + lat * (tail + (head - tail) * f);
      const bx = x + Math.cos(z) * r;
      const by = y + Math.sin(z) * r * 0.82;
      if (i > 0) {
        const w = Math.sin(f * Math.PI);
        gfx.line(1, c, px, py, bx, by, Math.max(2, 6 * w * day), 0.75 * k);
      }
      px = bx;
      py = by;
    }
  }
}

/** Vụ nổ thoáng nhìn rõ quái và nền: vòng sóng đôi + tia mảnh tỏa từ viền trong + mảnh vỡ */
function noThoang(x: number, y: number, r: number, el: ElementId, l = 0.4, soTia = 8) {
  const c = ELEMENTS[el].c;
  if (net.bat()) {
    net.hat({
      x,
      y: y - 8,
      el,
      loai: LoaiHat.DOM,
      soLuong: 14,
      tocDo: 128,
      co: 3.4,
      doi: 0.5,
      bayLen: 36,
      trongLuc: 40,
      alpha: 0.85,
    });
  }
  tanTro(x, y - 8, el, 10, 105);
  addFx({
    l,
    draw() {
      const u = this.t / l;
      const k = clamp((l - this.t) / (l * 0.45), 0, 1);
      if (net.bat()) {
        net.song(x, y, r * (0.42 + 0.78 * u), u, { el, alpha: 0.64 * k, manh: 0.75 });
        if (u > 0.14) {
          const u2 = (u - 0.14) / 0.86;
          net.song(x, y, r * (0.28 + 0.62 * u2), u2, { el: 'trang', el2: el, alpha: 0.42 * k, manh: 0.6 });
        }
      } else {
        gfx.ring(1, c, x, y, r * (0.4 + 0.75 * u), r * (0.28 + 0.5 * u), 2, 0.68 * k);
      }
      const r1 = r * (0.28 + 0.42 * u);
      const r2 = r * (0.58 + 0.72 * u);
      for (let i = 0; i < soTia; i++) {
        const z = (i * TAU) / soTia + 0.25;
        const x1 = x + Math.cos(z) * r1;
        const y1 = y - 6 + Math.sin(z) * r1 * 0.7;
        const x2 = x + Math.cos(z) * r2;
        const y2 = y - 6 + Math.sin(z) * r2 * 0.7;
        if (net.bat()) {
          net.doanTia(x1, y1, x2, y2, i % 2 ? 1.3 : 1.9, { el: i % 3 === 0 ? 'trang' : el, el2: el, alpha: 0.68 * k });
        } else {
          gfx.line(1, i % 3 === 0 ? '#ffffff' : c, x1, y1, x2, y2, 1.8, 0.7 * k);
        }
      }
      gfx.light(x, y - 6, r * 1.15, c, 0.2 * k);
    },
  });
}

export const LC_DIA: Record<string, LcRun> = {
  // 13. Mặc Giang Sương Trủng (kiem_mac -> kiem_tuyet): nét thủy mặc ngang + 4 kiếm băng mọc dọc chém khép, chậm 2,2s
  lc_kiem_d1({ ma, k, el, c, a, tx, ty }) {
    dauDat(tx, ty, 58, el, 'bang', 1.5);
    const L = 0.56;
    playSound('slash', 0.85, 0.54);
    shakeScreen(5);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const fade = hien(this.t, L, 0.1, 0.25);
        netThuyMac(tx, ty - 8, 70, a, u, el, { lat: 1, cung: 2.35, day: 1.6, alpha: fade });
        for (let i = 0; i < 4; i++) {
          const side = i < 2 ? -1 : 1;
          const step = i % 2 === 0 ? 22 : 46;
          const bx = tx + Math.cos(a) * (step - 24) - Math.sin(a) * (side * 28 * (1 - u * 0.5));
          const by = ty - 10 + Math.sin(a) * (step - 24) + Math.cos(a) * (side * 20 * (1 - u * 0.5));
          veBinh('kiem', el, bx, by, Math.atan2(ty - 10 - by, tx - bx), 46, 0.9 * fade, 1.3);
        }
        gfx.light(tx, ty - 8, 94, c, 0.32 * fade);
      },
    });
    later(0.22, () => {
      const co = coLc(ma, k, 2.05);
      for (const e of vungLc(tx, ty, 74, co, el, { knockback: 38 })) {
        chamLc(e, 2.2);
      }
      tanTro(tx, ty - 8, el, 12, 95);
    });
  },

  // 14. Bạch Hổ Phần Ngục (dao_ho -> dao_nghiep): rãnh nứt lửa dài + 3 cột nổ nối tiếp + vệt vuốt phá giáp
  lc_dao_d1({ ma, k, el, a, x0, y0 }) {
    playSound('chop', 0.72, 0.56);
    shakeScreen(6);
    const L = 0.54;
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const fade = clamp((L - this.t) / 0.22, 0, 1);
        const cx = x0 + Math.cos(a) * 60;
        const cy = y0 - BODY_Y + Math.sin(a) * 60;
        luoiTrangKhuyet(cx, cy, 66, a, u, el, { lat: 1, cung: 2.2, day: 1.7, alpha: fade });
        veBinhLc('dao', el, cx + Math.cos(a) * 14, cy + Math.sin(a) * 14, a + 0.35, 64, 0.94 * fade, 1.35);
      },
    });
    const co = coLc(ma, k, 0.78);
    for (let i = 0; i < 3; i++) {
      later(0.08 + i * 0.14, () => {
        const px = x0 + Math.cos(a) * (36 + i * 44);
        const py = y0 + Math.sin(a) * (36 + i * 44);
        dauDat(px, py, 36, el, 'chay', 1.4);
        tranhNoLc(px, py, 34, el, 0.38);
        for (const e of vungLc(px, py, 48, co, el)) {
          phaGiapLc(e, 2.5);
        }
      });
    }
  },

  // 15. Phượng Vũ Lôi Hải (thuong_phuong -> thuong_set): đôi cánh lửa hai bên + cột sét nhánh bổ xuống mũi thương, choáng 0,45s
  lc_thuong_d1({ ma, k, el, c, a, tx, ty }) {
    playSound('explosion', 1.15, 0.5);
    shakeScreen(6);
    const L = 0.56;
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const fade = clamp((L - this.t) / 0.24, 0, 1);
        luoiTrangKhuyet(tx, ty - 14, 62, a + 1.15, u, el, { lat: 1, cung: 1.85, day: 1.5, alpha: 0.85 * fade });
        luoiTrangKhuyet(tx, ty - 14, 62, a - 1.15, u, el, { lat: -1, cung: 1.85, day: 1.5, alpha: 0.85 * fade });
        setCoNhanh(tx - 14, ty - 190, tx, ty - 6, u, el, { day: 2.8, seed: 0.41, alpha: fade });
        veBinh('thuong', el, tx, ty - 26, Math.PI / 2, 62, 0.92 * fade, 1.35);
        if (net.bat() && u > 0.2) {
          net.cot(tx, ty + 4, 34, 175, (u - 0.2) / 0.8, { el, el2: 'trang', alpha: 0.78 * fade });
        }
        gfx.light(tx, ty - 12, 115, c, 0.5 * fade);
      },
    });
    later(0.18, () => {
      const co = coLc(ma, k, 1.95);
      for (const e of vungLc(tx, ty, 74, co, el, { knockback: 35 })) {
        choangLc(e, 0.45);
      }
      tanTro(tx, ty - 8, el, 12, 95);
    });
  },

  // 16. Huyền Quy Nộ Đỉnh (quyen_quy -> quyen_long): giáp lục giác vỡ mảnh chấn + quyền rồng xuyên tâm, khiên 7%
  lc_quyen_d1({ ma, k, el, c, a, x0, y0, tx, ty }) {
    khienLc(0.07, 3.2);
    songKhienLc(el, 0.65);
    vongTranLc(tx, ty, 58, el, 0.65, 3);
    later(0.16, () => {
      playSound('hit_heavy', 0.8, 0.55);
      shakeScreen(6);
      const L = 0.48;
      addFx({
        l: L,
        draw() {
          const u = this.t / L;
          const fade = clamp((L - this.t) / 0.22, 0, 1);
          const d = 115 * Math.min(1, u * 2.8);
          const hx = x0 + Math.cos(a) * d;
          const hy = y0 - BODY_Y + Math.sin(a) * d;
          veAnh(OAnh.CHUONG_AP, el, hx, hy, 30, 0.88 * fade, { rot: a, nhuom: 0.16, sang: 1.2 });
          for (let i = 0; i < 6; i++) {
            const z = (i * TAU) / 6 + u * 0.5;
            const r1 = 18 + u * 44;
            const r2 = 34 + u * 52;
            gfx.line(
              1,
              i % 2 ? '#ffffff' : c,
              tx + Math.cos(z) * r1,
              ty - 8 + Math.sin(z) * r1 * 0.68,
              tx + Math.cos(z) * r2,
              ty - 8 + Math.sin(z) * r2 * 0.68,
              2.8,
              0.86 * fade,
            );
          }
          gfx.light(tx, ty - 8, 100, c, 0.48 * fade);
        },
      });
      const co = coLc(ma, k, 1.85);
      daiLc(x0, y0, a, 126, 32, co, el, { knockback: 50 });
      tanTro(tx, ty - 8, el, 12, 95);
    });
  },

  // 17. Trúc Lâm Hàn Nguyệt (cung_truc -> cung_nguyet): trăng khuyết cắt ngang + 6 mũi trúc sáng từ 6 góc bắn tụ tâm
  lc_cung_d1({ ma, k, el, c, a, tx, ty }) {
    const L = 0.52;
    playSound('arrow_shoot', 0.9, 0.54);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const fade = clamp((L - this.t) / 0.22, 0, 1);
        luoiTrangKhuyet(tx, ty - 8, 66, a, u, el, { lat: 1, cung: 2.5, day: 1.5, alpha: fade });
        const frac = Math.min(1, u * 2.5);
        for (let i = 0; i < 6; i++) {
          const z = a + (i * TAU) / 6;
          const sx = tx + Math.cos(z) * 74;
          const sy = ty - 8 + Math.sin(z) * 52;
          const ex = sx + (tx - sx) * frac;
          const ey = sy + (ty - 8 - sy) * frac;
          if (net.bat()) {
            net.doanTia(sx, sy, ex, ey, 2.6, { el: i % 2 ? 'trang' : el, el2: el, alpha: 0.9 * fade });
          } else {
            gfx.line(1, i % 2 ? '#ffffff' : c, sx, sy, ex, ey, 2.4, 0.88 * fade);
          }
        }
        gfx.light(tx, ty - 8, 98, c, 0.45 * fade);
      },
    });
    later(0.2, () => {
      tranhNoLc(tx, ty, 44, el, 0.4);
      const co = coLc(ma, k, 2.05);
      for (const e of vungLc(tx, ty, 74, co, el)) {
        chamLc(e, 2);
      }
    });
  },

  // 18. Thanh Liên Trấn Đỉnh (truong_lien -> truong_dinh): đài sen 5 cánh khép tâm + đỉnh đá nện sập, choáng 0,5s
  lc_truong_d1({ ma, k, el, c, tx, ty }) {
    vongTranLc(tx, ty, 64, el, 0.78, 2);
    const L = 0.54;
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const fade = clamp((L - this.t) / 0.22, 0, 1);
        const drop = (1 - Math.min(1, u * 2.4) ** 2) * 64;
        veAnh(OAnh.SEN, el, tx, ty + 2, 48 * (1 - u * 0.22), 0.72 * fade, { det: 0.66, nhuom: 0.16, sang: 1.15 });
        vePhapKhiLc('dinh', el, tx, ty - 16 - drop, 68, 0.94 * fade);
        gfx.light(tx, ty - 8, 92, c, 0.34 * fade);
      },
    });
    later(0.22, () => {
      playSound('hit_heavy', 0.76, 0.56);
      shakeScreen(6);
      dauDat(tx, ty, 58, el, 'dat', 1.45);
      const co = coLc(ma, k, 1.9);
      for (const e of vungLc(tx, ty, 74, co, el)) {
        choangLc(e, 0.5);
      }
      tanTro(tx, ty - 8, el, 12, 95);
    });
  },
};

export const LC_THIEN: Record<string, LcRun> = {
  // 19. Trúc Lâm Mặc Kiếm (kiem_truc -> kiem_thuy): cự kiếm thủy mặc chẻ đôi sân kèm sóng mực dạt hai bên
  lc_kiem_t1({ ma, k, el, c, a, x0, y0, tx, ty }) {
    playSound('slash', 0.68, 0.6);
    shakeScreen(7);
    const len = 168;
    const L = 0.58;
    dauDat(tx, ty, 64, el, 'nut', 1.55);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const fade = clamp((L - this.t) / 0.25, 0, 1);
        const cx = tx + Math.cos(a) * 20;
        const cy = ty - BODY_Y + Math.sin(a) * 20;
        netThuyMac(cx, cy, 80, a, u, el, { lat: 1, cung: 2.55, day: 1.85, alpha: fade });
        veBinhLc('kiem', el, cx + Math.cos(a) * 12, cy + Math.sin(a) * 12, a, 76, 0.95 * fade, 1.4);
        if (net.bat()) {
          net.tia(x0, y0 - BODY_Y, len * Math.min(1, u * 2.6), 20, a, u, { el: 'trang', el2: el, alpha: 0.65 * fade });
        }
        gfx.light(cx, cy, 105, c, 0.34 * fade);
      },
    });
    const co = coLc(ma, k, 2.75);
    daiLc(x0, y0, a, len, 34, co, el, { knockback: 45 });
    tanTro(tx, ty - 8, el, 14, 105);
  },

  // 20. Tử Lôi Tu La (dao_loi -> dao_tu): 4 tia sét nhánh kéo về lưỡi đao rồi đôi nhát thủy mặc chữ X phá giáp 3s
  lc_dao_t1({ ma, k, el, c, a, tx, ty }) {
    const L0 = 0.22;
    addFx({
      l: L0,
      draw() {
        const u = this.t / L0;
        for (let i = 0; i < 4; i++) {
          const z = a + 0.78 + (i * TAU) / 4;
          const sx = tx + Math.cos(z) * 68;
          const sy = ty - 8 + Math.sin(z) * 48;
          setCoNhanh(sx, sy, tx, ty - 8, u, el, { day: 1.5, seed: 0.19 + i * 0.23, alpha: 0.82 });
        }
      },
    });
    later(L0, () => {
      playSound('chop', 0.7, 0.6);
      shakeScreen(7);
      const L1 = 0.42;
      addFx({
        l: L1,
        draw() {
          const u = this.t / L1;
          const fade = clamp((L1 - this.t) / 0.2, 0, 1);
          chemSacNet(tx - 6, ty - 10, 56, a + 0.68, u, el, { lat: 1, cung: 2.05, day: 0.92, alpha: fade });
        },
      });
      later(0.07, () => {
        addFx({
          l: L1,
          draw() {
            const u = this.t / L1;
            const fade = clamp((L1 - this.t) / 0.2, 0, 1);
            chemSacNet(tx + 6, ty - 6, 54, a - 0.68, u, el, { lat: -1, cung: 2.05, day: 0.9, alpha: fade });
          },
        });
      });
      later(0.14, () => {
        noThoang(tx, ty, 44, el, 0.36, 8);
      });
      const L = 0.48;
      addFx({
        l: L,
        draw() {
          const fade = clamp((L - this.t) / 0.22, 0, 1);
          veBinhLc('dao', el, tx - 22, ty - 16, a + 0.68, 66, 0.95 * fade, 1.32);
          veBinhLc('dao', el, tx + 22, ty - 12, a - 0.68, 66, 0.95 * fade, 1.32);
          gfx.light(tx, ty - 8, 80, c, 0.22 * fade);
        },
      });
      const co = coLc(ma, k, 2.8);
      for (const e of vungLc(tx, ty, 78, co, el, { knockback: 40 })) {
        phaGiapLc(e, 3);
      }
    });
  },

  // 21. Băng Hỏa Phá Vân (thuong_bang -> thuong_hoa): vòng băng nứt vỡ + cự thương lửa giáng chéo nổ hai sắc băng-lửa
  lc_thuong_t1({ ma, k, el, c, a, tx, ty }) {
    dauDat(tx, ty, 66, 'bang', 'bang', 1.6);
    vongTranLc(tx, ty, 68, 'bang', 0.68, 3);
    const L = 0.54;
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const fade = clamp((L - this.t) / 0.22, 0, 1);
        const drop = (1 - Math.min(1, u * 2.7) ** 2) * 86;
        veBinh('thuong', 'hoa', tx - drop * 0.35, ty - 18 - drop, Math.PI / 2 - 0.34, 72, 0.94 * fade, 1.45);
        if (u > 0.32 && net.bat()) {
          net.cot(tx, ty + 4, 42, 168, (u - 0.32) / 0.68, { el: 'hoa', el2: 'bang', alpha: 0.8 * fade });
        }
        gfx.light(tx, ty - 10, 118, c, 0.5 * fade);
      },
    });
    later(0.2, () => {
      playSound('explosion', 0.85, 0.58);
      shakeScreen(7);
      tranhNoLc(tx, ty, 52, el, 0.46);
      const co = coLc(ma, k, 2.8);
      for (const e of vungLc(tx, ty, 78, co, el, { knockback: 42 })) {
        chamLc(e, 2.5);
      }
    });
    void a;
  },

  // 22. Khai Sơn Bão Long (quyen_thach -> quyen_bao): vòng xoáy hút nhẹ + 6 mảnh đá xoay gom rồi đấm nổ tâm, khiên 7%
  lc_quyen_t1({ ma, k, el, c, tx, ty }) {
    khienLc(0.07, 3.2);
    songKhienLc(el, 0.68);
    for (const e of foesIn(tx, ty, 88)) {
      keoLc(e, tx, ty, 0.28);
    }
    const L0 = 0.28;
    addFx({
      l: L0,
      draw() {
        const u = this.t / L0;
        const rad = 64 * (1 - u * 0.7);
        for (let i = 0; i < 6; i++) {
          const z = (i * TAU) / 6 + u * 3.8;
          const rx = tx + Math.cos(z) * rad;
          const ry = ty - 8 + Math.sin(z) * rad * 0.68;
          if (net.bat()) {
            net.cau(rx, ry, 8, z + 1.5, { el, duoi: 1.8, alpha: 0.88 });
          } else {
            gfx.ring(1, c, rx, ry, 7, 5, 2, 0.85);
          }
        }
      },
    });
    later(L0, () => {
      playSound('hit_heavy', 0.74, 0.58);
      shakeScreen(7);
      tranhNoLc(tx, ty, 52, el, 0.46);
      dauDat(tx, ty, 62, el, 'dat', 1.45);
      const co = coLc(ma, k, 2.45);
      vungLc(tx, ty, 78, co, el, { knockback: 50 });
    });
  },

  // 23. Bắc Đẩu Thanh Loan (cung_dau -> cung_loan): 5 sao nối dây sáng hội tâm rồi bóng phượng loan lao chéo bung tro
  lc_cung_t1({ ma, k, el, c, a, tx, ty }) {
    const pts = [0, 1, 2, 3, 4].map((i) => {
      const z = a + (i * TAU) / 5;
      return [tx + Math.cos(z) * 62, ty - 10 + Math.sin(z) * 42] as const;
    });
    const L = 0.56;
    playSound('arrow_shoot', 0.82, 0.56);
    shakeScreen(6);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const fade = hien(this.t, L, 0.1, 0.24);
        for (let i = 0; i < 5; i++) {
          const [x1, y1] = pts[i];
          const [x2, y2] = pts[(i + 2) % 5];
          if (net.bat()) {
            net.doanTia(x1, y1, x2, y2, 2.1, { el: 'trang', el2: el, alpha: 0.78 * fade });
          } else {
            gfx.line(1, '#ffffff', x1, y1, x2, y2, 1.8, 0.78 * fade);
          }
        }
        const fly = clamp(u * 2.1, 0, 1);
        const px = tx - Math.cos(a) * 58 + Math.cos(a) * 116 * fly;
        const py = ty - 28 - Math.sin(a) * 40 + Math.sin(a) * 80 * fly;
        veThu(OAnh.PHUONG, el, px, py, 42, a, 0.92 * fade, 0.14, 0.35);
        gfx.light(tx, ty - 10, 112, c, 0.48 * fade);
      },
    });
    later(0.22, () => {
      const co = coLc(ma, k, 2.8);
      vungLc(tx, ty, 78, co, el, { knockback: 38 });
      tanTro(tx, ty - 10, el, 14, 105);
    });
  },

  // 24. Âm Dương Vạn Đằng (truong_am -> truong_moc): vòng bát quái xoay ngược thu hẹp kéo nhẹ + 6 tia gai phóng tâm, choáng 0,55s
  lc_truong_t1({ ma, k, el, c, tx, ty }) {
    for (const e of foesIn(tx, ty, 88)) {
      keoLc(e, tx, ty, 0.28);
    }
    const L = 0.58;
    addFx({
      lay: 0,
      l: L,
      draw() {
        const u = this.t / L;
        const fade = hien(this.t, L, 0.12, 0.26);
        const rad = 68 * (1 - u * 0.35);
        veAnh(OAnh.BAT_QUAI, el, tx, ty, rad, 0.72 * fade, { det: 0.66, rot: -this.t * 2.8, nhuom: 0.16, sang: 1.15 });
        for (let i = 0; i < 6; i++) {
          const z = (i * TAU) / 6 - u * 1.4;
          const sx = tx + Math.cos(z) * (rad + 14);
          const sy = ty + Math.sin(z) * (rad + 14) * 0.66;
          if (net.bat()) {
            net.doanTia(sx, sy - 6, tx, ty - 6, 2.4, { el, el2: 'trang', alpha: 0.85 * fade });
          } else {
            gfx.line(1, c, sx, sy - 6, tx, ty - 6, 2.2, 0.82 * fade);
          }
        }
      },
    });
    later(0.24, () => {
      playSound('explosion', 0.9, 0.54);
      shakeScreen(6);
      tranhNoLc(tx, ty, 48, el, 0.44);
      const co = coLc(ma, k, 2.45);
      for (const e of vungLc(tx, ty, 76, co, el)) {
        choangLc(e, 0.55);
      }
    });
  },
};
