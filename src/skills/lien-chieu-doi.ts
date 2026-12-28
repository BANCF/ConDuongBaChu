// Mẻ 6: Mười hai cú chốt Đổi binh cho 12 cặp vũ khí khác nhau; mỗi cú chốt đều hiện rõ hình của cả hai binh khí.
import { playSound } from '../core/audio';
import { BODY_Y } from '../core/constants';
import { addFx, later, shakeScreen } from '../core/effects';
import { TAU, clamp } from '../core/math';
import { ELEMENTS } from '../data/elements';
import { LoaiHat, OAnh, gfx, net } from '../render/view';
import { dauDat, hien, veAnh, veAnhDac } from './dai-chieu';
import { luoiTrangKhuyet, setCoNhanh, tanTro } from './sach-tan-chung';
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
  songBinhLc,
  songKhienLc,
  tranhNoLc,
  veBinhLc,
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
  const cung = o.cung ?? 2.2;
  const day = o.day ?? 0.96;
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
    [r * 0.78, '#0b0a12', 7.6, 0.82],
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
function noThoang(x: number, y: number, r: number, el: ElementId, l = 0.44, soTia = 10, kemSet = false) {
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
        net.song(x, y, r * (0.48 + 0.76 * u), u, { el, alpha: 0.5 * k, manh: 0.7 });
        if (u > 0.14) {
          const u2 = (u - 0.14) / 0.86;
          net.song(x, y, r * (0.34 + 0.58 * u2), u2, { el, alpha: 0.3 * k, manh: 0.56 });
        }
      } else {
        gfx.ring(1, c, x, y, r * (0.4 + 0.75 * u), r * (0.28 + 0.5 * u), 2, 0.65 * k);
      }
      const r1 = r * (0.46 + 0.34 * u);
      const r2 = r * (0.74 + 0.66 * u);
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
      if (kemSet && net.bat()) {
        for (let i = 0; i < 3; i++) {
          const z = (i * TAU) / 3 + 0.5;
          net.set(
            x + Math.cos(z) * (r * 0.44),
            y - 8 + Math.sin(z) * (r * 0.32),
            x + Math.cos(z) * (r * 1.02),
            y - 8 + Math.sin(z) * (r * 0.72),
            u,
            { el, day: 0.82, seed: 0.27 + i * 0.29, alpha: 0.58 * k },
          );
        }
      }
      gfx.light(x, y - 6, r * 0.92, c, 0.14 * k);
    },
  });
}

export const LC_DOI_BINH: Record<string, LcRun> = {
  // 37. Kiếm Dẫn Đao Phân (kiem -> dao): bóng kiếm chém xuôi + bóng đao bổ ngược cắt chữ thập trăng khuyết hai màu
  lc_doi_kd({ ma, k, el, a, tx, ty }) {
    playSound('slash', 0.9, 0.54);
    shakeScreen(5);
    songBinhLc('kiem', 'dao', tx, ty, a, el, 68, 0.58);
    chuThapLc(tx, ty, 64, a, el, false, 0.44);
    const co = coLc(ma, k, 1.35);
    vungLc(tx, ty, 70, co, el, { knockback: 40 });
    tanTro(tx, ty - 8, el, 12, 95);
  },

  // 38. Đao Khai Thương Phá (dao -> thuong): bóng đao bổ rạch rãnh sáng rồi bóng trường thương đâm xuyên suốt rãnh, phá giáp 2,5s
  lc_doi_dt({ ma, k, el, c, a, x0, y0, tx, ty }) {
    playSound('chop', 0.84, 0.52);
    dauDat(tx, ty, 54, el, 'nut', 1.4);
    const L = 0.52;
    const len = 152;
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const fade = clamp((L - this.t) / 0.22, 0, 1);
        const d = len * Math.min(1, u * 2.6);
        veBinhLc('dao', el, x0 + Math.cos(a) * 34, y0 - BODY_Y + Math.sin(a) * 34, a + 0.5 - u * 0.7, 62, 0.94 * fade, 1.3);
        veBinhLc('thuong', el, x0 + Math.cos(a) * d, y0 - BODY_Y + Math.sin(a) * d, a, 68, 0.96 * fade, 1.35);
        if (net.bat()) {
          net.tia(x0, y0 - BODY_Y, d, 18, a, u, { el, el2: 'trang', alpha: 0.9 * fade });
        } else {
          gfx.line(1, c, x0, y0 - BODY_Y, x0 + Math.cos(a) * d, y0 - BODY_Y + Math.sin(a) * d, 5, 0.88 * fade);
        }
      },
    });
    const co = coLc(ma, k, 1.45);
    for (const e of daiLc(x0, y0, a, len, 28, co, el, { knockback: 42 })) {
      phaGiapLc(e, 2.5);
    }
    tanTro(tx, ty - 8, el, 11, 95);
  },

  // 39. Kinh Lôi Phá Quyền (thuong -> quyen): bóng thương cắm giật sét nhánh + chưởng ấn quyền đập vỡ vòng sét, choáng 0,45s
  lc_doi_tq({ ma, k, el, c, tx, ty }) {
    const L = 0.86;
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const fade = clamp((L - this.t) / 0.26, 0, 1);
        veBinhLc('thuong', el, tx - 14, ty - 28, Math.PI / 2 - 0.2, 74, 0.96 * fade, 1.38);
        setCoNhanh(tx - 14, ty - 68, tx + 24, ty - 8, u, el, { day: 1.15, seed: 0.41, alpha: 0.7 * fade });
        const drop = (1 - Math.min(1, u * 3.2) ** 2) * 52;
        veBinhLc('quyen', el, tx + 34, ty - 14 - drop, Math.PI / 2 + 0.16, 62, 0.96 * fade, 1.35);
        gfx.light(tx, ty - 10, 64, c, 0.12 * fade);
      },
    });
    later(0.2, () => {
      playSound('hit_heavy', 0.84, 0.54);
      shakeScreen(6);
      const co = coLc(ma, k, 1.75);
      for (const e of vungLc(tx, ty, 70, co, el)) {
        choangLc(e, 0.45);
      }
    });
    later(0.32, () => {
      noThoang(tx + 8, ty, 62, el, 0.52, 10, true);
    });
  },

  // 40. Băng Quyền Nhật Tiễn (quyen -> cung): 3 dấu quyền sáng thành hàng + bóng cung phóng mũi tên dài xuyên nổ liên hoàn
  lc_doi_qc({ ma, k, el, c, a, x0, y0 }) {
    playSound('arrow_shoot', 0.82, 0.56);
    shakeScreen(5);
    const len = 185;
    const L = 0.54;
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const fade = clamp((L - this.t) / 0.22, 0, 1);
        const d = len * Math.min(1, u * 2.8);
        veBinhLc('cung', el, x0 + Math.cos(a) * 16, y0 - BODY_Y + Math.sin(a) * 16, a, 52, 0.94 * fade, 1.3);
        for (let i = 0; i < 3; i++) {
          const px = x0 + Math.cos(a) * (46 + i * 44);
          const py = y0 + Math.sin(a) * (46 + i * 44);
          veBinhLc('quyen', el, px, py - 8, a, 38, 0.88 * fade, 1.25);
        }
        if (net.bat()) {
          net.doanTia(x0, y0 - BODY_Y, x0 + Math.cos(a) * d, y0 - BODY_Y + Math.sin(a) * d, 4.4, {
            el: 'trang',
            el2: el,
            alpha: 0.92 * fade,
          });
        } else {
          gfx.line(1, c, x0, y0 - BODY_Y, x0 + Math.cos(a) * d, y0 - BODY_Y + Math.sin(a) * d, 4.5, 0.9 * fade);
        }
      },
    });
    const co = coLc(ma, k, 1.05);
    daiLc(x0, y0, a, len, 26, co, el, { knockback: 35 });
    for (let i = 0; i < 3; i++) {
      later(0.1 + i * 0.1, () => {
        const px = x0 + Math.cos(a) * (46 + i * 44);
        const py = y0 + Math.sin(a) * (46 + i * 44);
        tranhNoLc(px, py, 30, el, 0.34);
        vungLc(px, py, 44, co * 0.48, el);
      });
    }
  },

  // 41. Tinh Vũ Hải Trận (cung -> truong): bóng cung rải 5 mũi sao + bóng trượng nâng vòng sóng quét nổ tâm, chậm 2s
  lc_doi_ctr({ ma, k, el, c, a, tx, ty }) {
    vongTranLc(tx, ty, 68, el, 0.78, 2);
    const L = 0.56;
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const fade = clamp((L - this.t) / 0.22, 0, 1);
        veBinhLc('cung', el, tx - 42, ty - 28, a + 0.3, 52, 0.94 * fade, 1.3);
        veBinhLc('truong', el, tx + 40, ty - 24, -Math.PI / 2 + 0.18, 66, 0.95 * fade, 1.3);
        const frac = Math.min(1, u * 2.4);
        for (let i = 0; i < 5; i++) {
          const z = (i * TAU) / 5;
          const sx = tx + Math.cos(z) * 66;
          const sy = ty - 62 + Math.sin(z) * 24;
          const ex = sx + (tx - sx) * frac;
          const ey = sy + (ty - 8 - sy) * frac;
          if (net.bat()) {
            net.doanTia(sx, sy, ex, ey, 2.6, { el: 'trang', el2: el, alpha: 0.88 * fade });
          } else {
            gfx.line(1, c, sx, sy, ex, ey, 2.4, 0.88 * fade);
          }
        }
        gfx.light(tx, ty - 10, 104, c, 0.46 * fade);
      },
    });
    later(0.22, () => {
      playSound('explosion', 1.0, 0.52);
      shakeScreen(5);
      tranhNoLc(tx, ty, 48, el, 0.44);
      const co = coLc(ma, k, 1.9);
      for (const e of vungLc(tx, ty, 74, co, el)) {
        chamLc(e, 2);
      }
    });
  },

  // 42. Cửu Cung Kiếm Trận (truong -> kiem): trận trượng 4 góc + bóng trượng và 4 bóng kiếm giật chéo tâm, choáng 0,45s
  lc_doi_trk({ ma, k, el, c, tx, ty }) {
    vongTranLc(tx, ty, 66, el, 0.78, 1);
    const pts = [0, 1, 2, 3].map((i) => {
      const z = 0.78 + (i * TAU) / 4;
      return [tx + Math.cos(z) * 56, ty - 10 + Math.sin(z) * 38] as const;
    });
    const L = 0.56;
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const fade = hien(this.t, L, 0.1, 0.24);
        veBinhLc('truong', el, tx, ty - 30, -Math.PI / 2, 64, 0.96 * fade, 1.3);
        for (let i = 0; i < 4; i++) {
          const [bx, by] = pts[i];
          veBinhLc('kiem', el, bx, by, Math.atan2(ty - 10 - by, tx - bx), 48, 0.94 * fade, 1.3);
          setCoNhanh(bx, by, tx, ty - 10, u, el, { day: 1.7, seed: 0.21 + i * 0.21, alpha: fade });
        }
        gfx.light(tx, ty - 10, 92, c, 0.32 * fade);
      },
    });
    later(0.22, () => {
      playSound('slash', 0.95, 0.52);
      shakeScreen(5);
      tranhNoLc(tx, ty, 46, el, 0.4);
      const co = coLc(ma, k, 1.7);
      for (const e of vungLc(tx, ty, 70, co, el)) {
        choangLc(e, 0.45);
      }
    });
  },

  // 43. Kiếm Hải Thương Lâm (kiem -> thuong): bóng kiếm và bóng thương xoay đôi phóng 6 tia cắm vòng nổ
  lc_doi_kt({ ma, k, el, c, a, tx, ty }) {
    playSound('slash', 0.78, 0.56);
    shakeScreen(6);
    songBinhLc('kiem', 'thuong', tx, ty, a, el, 64, 0.58);
    const L = 0.54;
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const fade = clamp((L - this.t) / 0.22, 0, 1);
        for (let i = 0; i < 6; i++) {
          const z = (i * TAU) / 6 + u * 2.2;
          const rad = 26 + 44 * Math.min(1, u * 2.4);
          const bx = tx + Math.cos(z) * rad;
          const by = ty - 10 + Math.sin(z) * rad * 0.66;
          veBinhLc(i % 2 ? 'kiem' : 'thuong', el, bx, by, z, 46, 0.9 * fade, 1.25);
        }
        gfx.light(tx, ty - 10, 98, c, 0.34 * fade);
      },
    });
    later(0.22, () => {
      tranhNoLc(tx, ty, 52, el, 0.46);
      const co = coLc(ma, k, 2.45);
      vungLc(tx, ty, 78, co, el, { knockback: 42 });
    });
  },

  // 44. Long Thủ Phụng Tiễn (thuong -> cung): mũi tên ghim kéo dây khí nối bóng cung và bóng thương giật nổ hai đầu
  lc_doi_tc({ ma, k, el, c, a, x0, y0, tx, ty }) {
    playSound('arrow_shoot', 0.8, 0.56);
    shakeScreen(6);
    const L = 0.56;
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const fade = clamp((L - this.t) / 0.22, 0, 1);
        const sx = x0 + Math.cos(a) * 18;
        const sy = y0 - BODY_Y + Math.sin(a) * 18;
        veBinhLc('cung', el, sx, sy, a, 54, 0.94 * fade, 1.3);
        veBinhLc('thuong', el, tx + 10, ty - 18, a, 68, 0.95 * fade, 1.35);
        if (net.bat()) {
          net.doanTia(sx, sy, tx, ty - 12, 3.8, { el: 'trang', el2: el, alpha: 0.92 * fade });
          net.set(sx, sy, tx, ty - 12, u, { el, day: 1.8, alpha: 0.78 * fade });
        } else {
          gfx.line(1, c, sx, sy, tx, ty - 12, 3.8, 0.9 * fade);
        }
        gfx.light(tx, ty - 10, 112, c, 0.48 * fade);
      },
    });
    later(0.2, () => {
      tranhNoLc(tx, ty, 50, el, 0.44);
      const co = coLc(ma, k, 2.55);
      vungLc(tx, ty, 76, co, el, { knockback: 40 });
      daiLc(x0, y0, a, 145, 22, co * 0.35, el);
    });
  },

  // 45. Lôi Võng Liên Kiếm (cung -> kiem): bóng cung giăng lưới sét lục giác + bóng kiếm xoay cắt dọc dây, choáng 0,45s
  lc_doi_ck({ ma, k, el, c, a, tx, ty }) {
    const pts = [0, 1, 2, 3, 4, 5].map((i) => {
      const z = a + (i * TAU) / 6;
      return [tx + Math.cos(z) * 58, ty - 8 + Math.sin(z) * 40] as const;
    });
    const L = 0.56;
    playSound('slash', 0.88, 0.54);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const fade = clamp((L - this.t) / 0.22, 0, 1);
        for (let i = 0; i < 6; i++) {
          const [x1, y1] = pts[i];
          const [x2, y2] = pts[(i + 1) % 6];
          setCoNhanh(x1, y1, x2, y2, u, el, { day: 1.6, seed: 0.17 + i * 0.14, alpha: 0.86 * fade });
        }
        veBinhLc('cung', el, tx - 38, ty - 24, a, 54, 0.94 * fade, 1.3);
        const zK = u * TAU * 1.4;
        veBinhLc('kiem', el, tx + Math.cos(zK) * 44, ty - 10 + Math.sin(zK) * 30, zK + 1.5, 58, 0.95 * fade, 1.35);
        luoiTrangKhuyet(tx, ty - 10, 62, zK, u, el, { lat: 1, cung: 2.3, day: 1.45, alpha: 0.72 * fade });
        gfx.light(tx, ty - 8, 96, c, 0.32 * fade);
      },
    });
    later(0.22, () => {
      tranhNoLc(tx, ty, 48, el, 0.42);
      const co = coLc(ma, k, 2.35);
      for (const e of vungLc(tx, ty, 74, co, el)) {
        choangLc(e, 0.45);
      }
    });
  },

  // 46. Lôi Đao Cách Quyền (dao -> quyen): bóng đao dựng rãnh sét + nắm đấm quyền thúc sóng đẩy lưỡi đao nổ tung, khiên 7%
  lc_doi_dq({ ma, k, el, c, a, x0, y0, tx, ty }) {
    khienLc(0.07, 3.2);
    songKhienLc(el, 0.65);
    const L = 0.56;
    playSound('hit_heavy', 0.72, 0.58);
    shakeScreen(7);
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const fade = clamp((L - this.t) / 0.22, 0, 1);
        const d = 110 * Math.min(1, u * 2.5);
        veBinhLc(
          'quyen',
          el,
          x0 + Math.cos(a) * (24 + d * 0.4),
          y0 - BODY_Y + Math.sin(a) * (24 + d * 0.4),
          a,
          58,
          0.94 * fade,
          1.3,
        );
        veBinhLc(
          'dao',
          el,
          x0 + Math.cos(a) * (42 + d * 0.7),
          y0 - BODY_Y + Math.sin(a) * (42 + d * 0.7),
          a + 0.2,
          70,
          0.96 * fade,
          1.4,
        );
        setCoNhanh(x0, y0 - BODY_Y, tx, ty - 8, u, el, { day: 2.3, seed: 0.51, alpha: fade });
        luoiTrangKhuyet(tx, ty - 8, 70, a, u, el, { lat: 1, cung: 2.3, day: 1.65, alpha: fade });
        gfx.light(tx, ty - 8, 118, c, 0.5 * fade);
      },
    });
    later(0.2, () => {
      tranhNoLc(tx, ty, 52, el, 0.46);
      const co = coLc(ma, k, 2.75);
      daiLc(x0, y0, a, 152, 34, co, el, { knockback: 50 });
    });
  },

  // 47. Bất Hủ Tứ Tượng (quyen -> truong): vòng bát quái + bóng trượng và 4 chưởng ấn ép từ 4 phương về giữa, khiên 7%
  lc_doi_qtr({ ma, k, el, c, tx, ty }) {
    khienLc(0.07, 3.4);
    songKhienLc(el, 0.68);
    const L = 0.6;
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const fade = hien(this.t, L, 0.1, 0.24);
        veAnh(OAnh.BAT_QUAI, el, tx, ty, 68, 0.58 * fade, { det: 0.66, rot: this.t * 2.2, nhuom: 0.14, sang: 1.08 });
        veBinhLc('truong', el, tx, ty - 30, -Math.PI / 2, 70, 0.96 * fade, 1.4);
        const rad = 76 * (1 - Math.min(1, u * 2.2) * 0.62);
        for (let i = 0; i < 4; i++) {
          const z = (i * TAU) / 4;
          const px = tx + Math.cos(z) * rad;
          const py = ty - 10 + Math.sin(z) * rad * 0.66;
          veBinhLc('quyen', el, px, py, Math.atan2(ty - 10 - py, tx - px), 46, 0.94 * fade, 1.3);
        }
        gfx.light(tx, ty - 10, 102, c, 0.34 * fade);
      },
    });
    later(0.24, () => {
      playSound('explosion', 0.78, 0.6);
      shakeScreen(8);
      tranhNoLc(tx, ty, 56, el, 0.48);
      dauDat(tx, ty, 66, el, 'an', 1.55);
      const co = coLc(ma, k, 3.8);
      vungLc(tx, ty, 84, co, el, { knockback: 45 });
    });
  },

  // 48. Quy Khư Huyết Đao (truong -> dao): hố xoáy trượng hút nhẹ quái thường + bóng trượng và đại đao thủy mặc chém ngang
  lc_doi_trd({ ma, k, el, c, a, tx, ty }) {
    for (const e of foesIn(tx, ty, 92)) {
      keoLc(e, tx, ty, 0.28);
    }
    const L = 0.6;
    addFx({
      l: L,
      draw() {
        const u = this.t / L;
        const fade = hien(this.t, L, 0.1, 0.24);
        veAnhDac(OAnh.HO_DEN, el, tx, ty, 46 * (1 - u * 0.2), 0.72 * fade, {
          det: 0.68,
          rot: -this.t * 3,
          nhuom: 0.18,
          nen: 0.44,
        });
        veBinhLc('truong', el, tx - 38, ty - 24, -Math.PI / 2 - 0.16, 68, 0.96 * fade, 1.35);
        if (u > 0.14) {
          const u2 = (u - 0.14) / 0.86;
          chemSacNet(tx, ty - 10, 58, a, u2, el, { lat: 1, cung: 2.2, day: 0.96, alpha: fade });
          veBinhLc('dao', el, tx + 26, ty - 16, a - 0.4 + u2 * 0.85, 72, 0.96 * fade, 1.4);
        }
        gfx.light(tx, ty - 10, 82, c, 0.22 * fade);
      },
    });
    later(0.24, () => {
      playSound('chop', 0.64, 0.64);
      shakeScreen(8);
      const co = coLc(ma, k, 3.9);
      vungLc(tx, ty, 84, co, el, { knockback: 48 });
    });
    later(0.32, () => {
      noThoang(tx, ty, 52, el, 0.42, 8);
    });
  },
};
