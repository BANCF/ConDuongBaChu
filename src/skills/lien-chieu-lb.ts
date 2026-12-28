// Mẻ 4 và Mẻ 5: Sáu cú chốt Linh cấp 2 chiêu và sáu cú chốt Bộ ba 3 chiêu (1 liên chiêu cho mỗi vũ khí ở từng nhóm).
import { playSound } from '../core/audio';
import { BODY_Y } from '../core/constants';
import { addFx, later, shakeScreen } from '../core/effects';
import { TAU, clamp } from '../core/math';
import { ELEMENTS } from '../data/elements';
import { LoaiHat, OAnh, gfx, net } from '../render/view';
import { dauDat, hien, veAnh, veAnhDac, veBinh, veThu } from './dai-chieu';
import { cotTuDinh, setCoNhanh, tanTro } from './sach-tan-chung';
import {
  chamLc,
  choangLc,
  coLc,
  daiLc,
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
  o: { lat?: number; cung?: number; day?: number; alpha?: number; netAlpha?: number; el2?: string } = {},
) {
  const lat = o.lat ?? 1;
  const cung = o.cung ?? 2.2;
  const day = o.day ?? 0.96;
  const a = o.alpha ?? 1;
  const na = o.netAlpha ?? 0.76;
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
    [r * 0.78, '#0b0a12', 8.8, 0.86],
    [r * 0.67, '#161322', 2.8, 0.62],
    [r * 0.88, '#161322', 2.4, 0.56],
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
    net.toiNen(x + Math.cos(rot) * r * 0.24, y + Math.sin(rot) * r * 0.24, r * 0.56, u, 0.28 * k);
    net.chem(x, y, r, rot, u, { el, el2: o.el2, lat, cung, day: day * 0.9, alpha: na * a });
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
function noThoang(x: number, y: number, r: number, el: ElementId, l = 0.44, soTia = 10) {
  const c = ELEMENTS[el].c;
  if (net.bat()) {
    net.hat({
      x,
      y: y - 8,
      el,
      loai: LoaiHat.DOM,
      soLuong: 16,
      tocDo: 136,
      co: 3.4,
      doi: 0.54,
      bayLen: 38,
      trongLuc: 40,
      alpha: 0.86,
    });
  }
  tanTro(x, y - 8, el, 14, 120);
  addFx({
    l,
    draw() {
      const u = this.t / l;
      const k = clamp((l - this.t) / (l * 0.45), 0, 1);
      if (net.bat()) {
        net.song(x, y, r * (0.46 + 0.76 * u), u, { el, alpha: 0.52 * k, manh: 0.7 });
        if (u > 0.14) {
          const u2 = (u - 0.14) / 0.86;
          net.song(x, y, r * (0.34 + 0.58 * u2), u2, { el, alpha: 0.32 * k, manh: 0.56 });
        }
      } else {
        gfx.ring(1, c, x, y, r * (0.4 + 0.75 * u), r * (0.28 + 0.5 * u), 2, 0.65 * k);
      }
      const r1 = r * (0.44 + 0.34 * u);
      const r2 = r * (0.72 + 0.66 * u);
      for (let i = 0; i < soTia; i++) {
        const z = (i * TAU) / soTia + 0.2;
        const x1 = x + Math.cos(z) * r1;
        const y1 = y - 6 + Math.sin(z) * r1 * 0.7;
        const x2 = x + Math.cos(z) * r2;
        const y2 = y - 6 + Math.sin(z) * r2 * 0.7;
        if (net.bat()) {
          net.doanTia(x1, y1, x2, y2, i % 2 ? 1.2 : 1.7, { el, alpha: 0.56 * k });
        } else {
          gfx.line(1, c, x1, y1, x2, y2, 1.6, 0.65 * k);
        }
      }
      gfx.light(x, y - 6, r * 0.95, c, 0.14 * k);
    },
  });
}

export const LC_LINH: Record<string, LcRun> = {
  // 25. Vạn Kiếm Thái Hư (kiem_vuc -> kiem_khai): 6 bóng kiếm viền đổ tia về một đường rạch thủy mặc dài 185
  lc_kiem_l1({ ma, k, el, c, a, x0, y0, tx, ty }) {
    const L0 = 0.22;
    addFx({
      l: L0,
      draw() {
        const u = this.t / L0;
        for (let i = 0; i < 6; i++) {
          const z = (i * TAU) / 6;
          const bx = tx + Math.cos(z) * 72;
          const by = ty - 10 + Math.sin(z) * 48;
          veBinh('kiem', el, bx, by, Math.atan2(ty - 10 - by, tx - bx), 44, 0.88, 1.25);
          if (net.bat()) {
            net.doanTia(bx, by, bx + (tx - bx) * u, by + (ty - 10 - by) * u, 1.8, { el, el2: 'trang', alpha: 0.72 });
          } else {
            gfx.line(1, '#ffffff', bx, by, bx + (tx - bx) * u, by + (ty - 10 - by) * u, 1.8, 0.8);
          }
        }
      },
    });
    later(L0, () => {
      playSound('slash', 0.62, 0.62);
      shakeScreen(8);
      const len = 185;
      const L = 0.54;
      addFx({
        l: L,
        draw() {
          const u = this.t / L;
          const fade = clamp((L - this.t) / 0.24, 0, 1);
          const cx = tx + Math.cos(a) * 18;
          const cy = ty - BODY_Y + Math.sin(a) * 18;
          chemSacNet(cx, cy, 52, a, u, el, { lat: 1, cung: 2.05, day: 0.68, alpha: fade, netAlpha: 0.66, el2: 'khoi' });
          if (net.bat()) {
            net.tia(x0, y0 - BODY_Y, len * Math.min(1, u * 2.8), 8, a, u, { el, alpha: 0.44 * fade, day: 0.75 });
          } else {
            gfx.line(1, c, x0, y0 - BODY_Y, x0 + Math.cos(a) * len, y0 - BODY_Y + Math.sin(a) * len, 3.5, 0.75 * fade);
          }
          veBinhLc('kiem', el, cx + Math.cos(a) * 14, cy + Math.sin(a) * 14, a, 70, 0.94 * fade, 1.3);
          gfx.light(cx, cy, 72, c, 0.16 * fade);
        },
      });
      const co = coLc(ma, k, 3.6);
      daiLc(x0, y0, a, len, 36, co, el, { knockback: 45 });
      tanTro(tx, ty - 8, el, 14, 110);
    });
  },

  // 26. U Minh Hồng Nhật (dao_nguc -> dao_hoang): 4 cự đao dựng chéo khép khung rồi cột lửa đỉnh trời đánh sập, phá giáp 3s
  lc_dao_l1({ ma, k, el, tx, ty }) {
    const L = 0.62;
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const fade = hien(this.t, L, 0.1, 0.25);
        const rad = 58 * (1 - Math.min(1, u * 1.9) * 0.45);
        for (let i = 0; i < 4; i++) {
          const z = 0.78 + (i * TAU) / 4;
          const bx = tx + Math.cos(z) * rad;
          const by = ty - 14 + Math.sin(z) * rad * 0.68;
          veBinh('dao', el, bx, by, Math.atan2(ty - 14 - by, tx - bx), 56, 0.92 * fade, 1.35);
        }
      },
    });
    later(0.2, () => {
      playSound('explosion', 0.75, 0.62);
      shakeScreen(8);
      cotTuDinh(tx, ty, el, false, 0.56, 46);
      dauDat(tx, ty, 66, el, 'chay', 1.6);
      const co = coLc(ma, k, 3.65);
      for (const e of vungLc(tx, ty, 82, co, el, { knockback: 45 })) {
        phaGiapLc(e, 3);
      }
      tanTro(tx, ty - 8, el, 14, 105);
    });
  },

  // 27. Cửu Lôi Long Khung (thuong_trien -> thuong_khung): đôi tia sét nhánh quấn mũi trường thương xuyên 180 rồi nổ cột lôi
  lc_thuong_l1({ ma, k, el, c, a, x0, y0 }) {
    playSound('swing', 0.75, 0.6);
    shakeScreen(7);
    const len = 180;
    const L = 0.52;
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const fade = clamp((L - this.t) / 0.22, 0, 1);
        const d = len * Math.min(1, u * 2.6);
        const ex = x0 + Math.cos(a) * d;
        const ey = y0 - BODY_Y + Math.sin(a) * d;
        const nx = -Math.sin(a) * 14;
        const ny = Math.cos(a) * 14;
        setCoNhanh(x0 + nx, y0 - BODY_Y + ny, ex, ey, u, el, { day: 2.3, seed: 0.29, alpha: fade });
        setCoNhanh(x0 - nx, y0 - BODY_Y - ny, ex, ey, u, el, { day: 2.1, seed: 0.67, alpha: 0.85 * fade });
        veBinh('thuong', el, ex - Math.cos(a) * 20, ey - Math.sin(a) * 20, a, 68, 0.94 * fade, 1.4);
        gfx.light(ex, ey, 110, c, 0.48 * fade);
      },
    });
    const co = coLc(ma, k, 2.25);
    daiLc(x0, y0, a, len, 30, co, el, { knockback: 40 });
    later(0.24, () => {
      const fx = x0 + Math.cos(a) * 90;
      const fy = y0 + Math.sin(a) * 90;
      cotTuDinh(fx, fy, el, true, 0.48, 38);
      vungLc(fx, fy, 68, co * 0.72, el);
    });
  },

  // 28. Kim Đài Băng Sơn (quyen_de -> quyen_thien): chuông kim ngân sóng + đỉnh núi ép sập nứt đất + khiên 8%
  lc_quyen_l1({ ma, k, el, c, tx, ty }) {
    khienLc(0.08, 3.5);
    songKhienLc(el, 0.7);
    vongTranLc(tx, ty, 74, el, 0.76, 1);
    const L = 0.56;
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const fade = clamp((L - this.t) / 0.24, 0, 1);
        const drop = (1 - Math.min(1, u * 2.4) ** 2) * 76;
        vePhapKhiLc('chuong', el, tx - 32, ty - 24, 54, 0.86 * fade);
        veAnhDac(OAnh.NUI, el, tx + 8, ty - 14 - drop, 44, 0.92 * fade, { nhuom: 0.1, sang: 1.22, nen: 0.48 });
        if (u > 0.28 && net.bat()) {
          net.song(tx, ty, 32 + 56 * ((u - 0.28) / 0.72), (u - 0.28) / 0.72, { el: 'trang', el2: el, alpha: 0.72 * fade });
        }
        gfx.light(tx, ty - 10, 104, c, 0.34 * fade);
      },
    });
    later(0.22, () => {
      playSound('hit_heavy', 0.68, 0.62);
      shakeScreen(8);
      dauDat(tx, ty, 68, el, 'dat', 1.6);
      const co = coLc(ma, k, 3.3);
      vungLc(tx, ty, 82, co, el, { knockback: 50 });
      tanTro(tx, ty - 8, el, 14, 100);
    });
  },

  // 29. Sương Vực Ngân Hà (cung_suong -> cung_ngan): mũi thần tiễn bắn trụ băng tách 3 luồng sao quét quạt, chậm 2,5s
  lc_cung_l1({ ma, k, el, c, a, x0, y0, tx, ty }) {
    const L = 0.56;
    playSound('arrow_shoot', 0.75, 0.6);
    shakeScreen(6);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const fade = clamp((L - this.t) / 0.22, 0, 1);
        veAnhDac(OAnh.BANG_NO, 'bang', tx, ty - 10, 32 * (1 + u * 0.25), 0.86 * fade, { nhuom: 0.1, sang: 1.25, nen: 0.36 });
        if (net.bat()) {
          net.doanTia(x0, y0 - BODY_Y, tx, ty - 10, 4.4, { el: 'trang', el2: el, alpha: 0.9 * fade });
        } else {
          gfx.line(1, '#ffffff', x0, y0 - BODY_Y, tx, ty - 10, 4, 0.9 * fade);
        }
        if (u > 0.22) {
          const d = 135 * Math.min(1, (u - 0.22) * 2.5);
          for (const off of [-0.42, 0, 0.42]) {
            const z = a + off;
            const ex = tx + Math.cos(z) * d;
            const ey = ty - 10 + Math.sin(z) * d;
            if (net.bat()) {
              net.doanTia(tx, ty - 10, ex, ey, off === 0 ? 4.2 : 2.8, { el, el2: 'trang', alpha: 0.9 * fade });
            } else {
              gfx.line(1, c, tx, ty - 10, ex, ey, 3.2, 0.88 * fade);
            }
          }
        }
        gfx.light(tx, ty - 10, 115, c, 0.48 * fade);
      },
    });
    later(0.16, () => {
      const co = coLc(ma, k, 2.0);
      for (const off of [-0.42, 0, 0.42]) {
        for (const e of daiLc(tx - Math.cos(a + off) * 16, ty - Math.sin(a + off) * 16, a + off, 145, 24, co * 0.62, el)) {
          chamLc(e, 2.5);
        }
      }
      vungLc(tx, ty, 58, co * 0.72, el);
      tanTro(tx, ty - 10, el, 14, 105);
    });
  },

  // 30. Kiến Mộc Huyền Cơ (truong_lam -> truong_diep): vòng tinh vân xoay nhanh + 6 tia rễ thu tâm rồi nổ, choáng 0,55s
  lc_truong_l1({ ma, k, el, c, tx, ty }) {
    const L = 0.6;
    addFx({
      lay: 0,
      l: L,
      draw() {
        const u = this.t / L;
        const fade = hien(this.t, L, 0.1, 0.26);
        const rad = 72 * (1 - u * 0.42);
        veAnh(OAnh.TINH_VAN, el, tx, ty, rad, 0.76 * fade, { det: 0.66, rot: this.t * 3.2, nhuom: 0.14, sang: 1.2 });
        for (let i = 0; i < 6; i++) {
          const z = (i * TAU) / 6 + u * 1.8;
          const sx = tx + Math.cos(z) * (rad + 18);
          const sy = ty + Math.sin(z) * (rad + 18) * 0.66;
          if (net.bat()) {
            net.doanTia(sx, sy - 6, tx, ty - 6, 2.5, { el, el2: 'trang', alpha: 0.86 * fade });
          } else {
            gfx.line(1, c, sx, sy - 6, tx, ty - 6, 2.2, 0.85 * fade);
          }
        }
      },
    });
    later(0.24, () => {
      playSound('explosion', 0.8, 0.6);
      shakeScreen(7);
      tranhNoLc(tx, ty, 54, el, 0.48);
      const co = coLc(ma, k, 3.25);
      for (const e of vungLc(tx, ty, 82, co, el)) {
        choangLc(e, 0.55);
      }
    });
  },
};

export const LC_BO_BA: Record<string, LcRun> = {
  // 31. Tam Tầng Kiếm Hải (kiem_lac -> kiem_hai -> kiem_sen): đài sen + 8 phi kiếm xoay hội tụ thành vòng kiếm nổ thoáng
  lc_kiem_b3({ ma, k, el, c, tx, ty }) {
    const L = 0.76;
    playSound('slash', 0.65, 0.62);
    addFx({
      lay: 0,
      l: L,
      draw() {
        const u = this.t / L;
        const fade = hien(this.t, L, 0.1, 0.26);
        if (net.bat()) {
          net.tran(tx, ty, 70, 0.18 + u * 0.24, { el, alpha: 0.34 * fade, kieu: 2, rot: this.t * 1.1 });
        } else {
          gfx.ring(0, c, tx, ty, 68, 46, 1.8, 0.42 * fade);
        }
      },
    });
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const fade = hien(this.t, L, 0.1, 0.26);
        const bung = this.t >= 0.28 ? clamp((this.t - 0.28) / 0.34, 0, 1) : 0;
        const rad = bung > 0 ? 46 + 34 * bung : 74 - 28 * Math.min(1, this.t / 0.28);
        for (let i = 0; i < 8; i++) {
          const z = (i * TAU) / 8 + u * 2.6;
          const bx = tx + Math.cos(z) * rad;
          const by = ty - 12 + Math.sin(z) * rad * 0.68;
          const rot = bung > 0 ? Math.atan2(by - (ty - 12), bx - tx) : Math.atan2(ty - 12 - by, tx - bx);
          veBinhLc('kiem', el, bx, by, rot, 50, 0.96 * fade, 1.32);
        }
        gfx.light(tx, ty - 10, 68, c, 0.14 * fade);
      },
    });
    later(0.28, () => {
      shakeScreen(8);
      noThoang(tx, ty, 66, el, 0.48, 10);
      const co = coLc(ma, k, 4.1);
      vungLc(tx, ty, 84, co, el, { knockback: 45 });
    });
  },

  // 32. Cuồng Long Đoạn Thiên (dao_nolong -> dao_mathan -> dao_khai): bóng rồng lượn dẫn đường đao thủy mặc xẻ đất
  lc_dao_b3({ ma, k, el, c, a, x0, y0, tx, ty }) {
    playSound('chop', 0.6, 0.65);
    shakeScreen(9);
    const len = 188;
    const L = 0.56;
    dauDat(tx, ty, 70, el, 'nut', 1.7);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const fade = clamp((L - this.t) / 0.22, 0, 1);
        const rx = x0 + Math.cos(a) * (36 + 115 * Math.min(1, u * 2.2));
        const ry = y0 - 16 + Math.sin(a) * (36 + 115 * Math.min(1, u * 2.2));
        veThu(OAnh.RONG_SET, el, rx, ry, 44, a, 0.86 * fade, 0.16, 0.32);
        chemSacNet(tx, ty - 8, 66, a, Math.min(1, u * 1.24), el, { lat: 1, cung: 2.25, day: 1.0, alpha: fade });
        veBinhLc('dao', el, tx + Math.cos(a) * 16, ty - 14 + Math.sin(a) * 16, a, 72, 0.95 * fade, 1.35);
        gfx.light(tx, ty - 8, 84, c, 0.22 * fade);
      },
    });
    const co = coLc(ma, k, 4.2);
    for (const e of daiLc(x0, y0, a, len, 38, co, el, { knockback: 50 })) {
      phaGiapLc(e, 3);
    }
    later(0.24, () => {
      vungLc(tx, ty, 76, co * 0.45, el);
    });
    later(0.32, () => {
      noThoang(tx + Math.cos(a) * 18, ty, 52, el, 0.4, 8);
    });
  },

  // 33. Giao Long Quán Nhật (thuong_mua -> thuong_giao -> thuong_nhat): 3 vòng sáng xếp hàng + cự thương xuyên nổ dây chuyền, choáng 0,55s
  lc_thuong_b3({ ma, k, el, c, a, x0, y0 }) {
    playSound('swing', 0.68, 0.64);
    shakeScreen(8);
    const len = 185;
    const L = 0.6;
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const fade = clamp((L - this.t) / 0.22, 0, 1);
        const d = len * Math.min(1, u * 2.5);
        for (let i = 0; i < 3; i++) {
          const px = x0 + Math.cos(a) * (44 + i * 48);
          const py = y0 - 8 + Math.sin(a) * (44 + i * 48);
          if (net.bat()) {
            net.song(px, py + 6, 20 + i * 5, u, { el: i == 2 ? 'trang' : el, alpha: 0.78 * fade });
          } else {
            gfx.ring(1, c, px, py + 6, 20 + i * 5, 14 + i * 3, 2.2, 0.78 * fade);
          }
        }
        if (net.bat()) {
          net.tia(x0, y0 - BODY_Y, d, 22, a, u, { el, el2: 'trang', alpha: 0.92 * fade });
        } else {
          gfx.line(1, '#ffffff', x0, y0 - BODY_Y, x0 + Math.cos(a) * d, y0 - BODY_Y + Math.sin(a) * d, 5.5, 0.92 * fade);
        }
        veBinh('thuong', el, x0 + Math.cos(a) * d, y0 - BODY_Y + Math.sin(a) * d, a, 74, 0.94 * fade, 1.45);
      },
    });
    const co = coLc(ma, k, 2.35);
    for (const e of daiLc(x0, y0, a, len, 34, co, el, { knockback: 45 })) {
      choangLc(e, 0.55);
    }
    for (let i = 0; i < 3; i++) {
      later(0.12 + i * 0.12, () => {
        const px = x0 + Math.cos(a) * (44 + i * 48);
        const py = y0 + Math.sin(a) * (44 + i * 48);
        tranhNoLc(px, py, 36, el, 0.38);
        vungLc(px, py, 50, co * 0.5, el);
      });
    }
  },

  // 34. Kim Thân Cửu Sơn (quyen_thach -> quyen_kim -> quyen_son): 4 đỉnh núi khép từ 4 góc kèm chưởng ấn giáng xuống + khiên 8%
  lc_quyen_b3({ ma, k, el, c, tx, ty }) {
    khienLc(0.08, 3.6);
    songKhienLc(el, 0.72);
    const L = 0.64;
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const fade = hien(this.t, L, 0.1, 0.24);
        const rad = 76 * (1 - Math.min(1, u * 2.1) * 0.62);
        for (let i = 0; i < 4; i++) {
          const z = 0.78 + (i * TAU) / 4;
          const mx = tx + Math.cos(z) * rad;
          const my = ty - 10 + Math.sin(z) * rad * 0.66;
          veAnhDac(OAnh.NUI, el, mx, my, 30, 0.9 * fade, { nhuom: 0.1, sang: 1.2, nen: 0.42 });
        }
        const drop = (1 - Math.min(1, u * 2.4) ** 2) * 72;
        veAnhDac(OAnh.CHUONG_AP, el, tx, ty - 16 - drop, 44, 0.92 * fade, { nhuom: 0.12, sang: 1.24, nen: 0.45 });
        gfx.light(tx, ty - 10, 128, c, 0.5 * fade);
      },
    });
    later(0.26, () => {
      playSound('hit_heavy', 0.62, 0.65);
      shakeScreen(9);
      dauDat(tx, ty, 74, el, 'an', 1.7);
      const co = coLc(ma, k, 6.4);
      vungLc(tx, ty, 88, co, el, { knockback: 55 });
      tanTro(tx, ty - 8, el, 16, 110);
    });
  },

  // 35. Tinh Nguyệt Cửu Dương (cung_dau -> cung_trang -> cung_cuunhat): nhật nguyệt khép vòng phóng cột thần tiễn xuyên trời + sóng kép
  lc_cung_b3({ ma, k, el, c, tx, ty }) {
    const L = 0.64;
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const fade = hien(this.t, L, 0.1, 0.24);
        const sep = 22 + 44 * (1 - Math.min(1, u * 1.9));
        veAnh(OAnh.NHAT, 'hoa', tx - sep, ty - 68, 28, 0.92 * fade, { nhuom: 0.08, sang: 1.2, nen: 0.38 });
        veAnh(OAnh.TRANG, 'bang', tx + sep, ty - 68, 28, 0.92 * fade, { nhuom: 0.08, sang: 1.2, nen: 0.38 });
        gfx.light(tx, ty - 34, 106, c, 0.34 * fade);
      },
    });
    later(0.26, () => {
      playSound('explosion', 0.72, 0.64);
      shakeScreen(9);
      cotTuDinh(tx, ty, el, false, 0.54, 34);
      const co = coLc(ma, k, 4.4);
      vungLc(tx, ty, 84, co, el, { knockback: 45 });
      later(0.18, () => {
        vungLc(tx, ty, 92, co * 0.52, el);
        addFx({
          lay: 0,
          l: 0.34,
          draw() {
            const u = this.t / 0.34;
            if (net.bat()) {
              net.song(tx, ty, 92, u, { el: 'trang', el2: el, alpha: 0.82 * (1 - u) });
            } else {
              gfx.ring(0, c, tx, ty, 92 * u, 62 * u, 2.4, 0.82 * (1 - u));
            }
          },
        });
      });
    });
  },

  // 36. Băng Tinh Quy Trận (truong_ky -> truong_bang -> truong_sao): bàn cờ băng sáng + 5 tia sao băng lao hội tụ nổ vỡ, choáng 0,55s
  lc_truong_b3({ ma, k, el, c, tx, ty }) {
    vongTranLc(tx, ty, 76, 'bang', 0.85, 3);
    dauDat(tx, ty, 66, 'bang', 'bang', 1.65);
    const pts = [0, 1, 2, 3, 4].map((i) => {
      const z = (i * TAU) / 5 - 0.3;
      return [tx + Math.cos(z) * 78, ty - 84 + Math.sin(z) * 32] as const;
    });
    const L = 0.58;
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const fade = clamp((L - this.t) / 0.22, 0, 1);
        const frac = Math.min(1, u * 2.4);
        for (let i = 0; i < 5; i++) {
          const [sx, sy] = pts[i];
          const ex = sx + (tx - sx) * frac;
          const ey = sy + (ty - 8 - sy) * frac;
          if (net.bat()) {
            net.doanTia(sx, sy, ex, ey, 3.2, { el: i % 2 ? 'trang' : el, el2: 'bang', alpha: 0.9 * fade });
            net.cau(ex, ey, 8, Math.atan2(ty - 8 - sy, tx - sx), { el, duoi: 2, alpha: fade });
          } else {
            gfx.line(1, c, sx, sy, ex, ey, 2.8, 0.9 * fade);
          }
        }
        gfx.light(tx, ty - 10, 118, c, 0.48 * fade);
      },
    });
    later(0.24, () => {
      playSound('explosion', 0.86, 0.58);
      shakeScreen(8);
      tranhNoLc(tx, ty, 56, el, 0.48);
      const co = coLc(ma, k, 4.1);
      for (const e of vungLc(tx, ty, 84, co, el)) {
        choangLc(e, 0.55);
      }
    });
  },
};
