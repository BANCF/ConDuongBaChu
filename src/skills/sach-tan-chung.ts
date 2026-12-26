// Khuôn vẽ và điều kiện chơi khéo dùng chung cho 60 vũ kỹ mới (T91): lưỡi trăng khuyết hai màu, nét thủy mặc, sét có nhánh, tàn tro và viền lĩnh vực.
import type { ElementId, Foe, WeaponId } from '../types';
import { addFx } from '../core/effects';
import { TAU, angleTo, clamp, dist } from '../core/math';
import { heldWeapon } from '../core/rules';
import { game } from '../core/state';
import { ELEMENTS } from '../data/elements';
import { LoaiHat, OAnh, gfx, net } from '../render/view';
import { bongMem, hien, quaDa, veAnh, veAnhDac, veBinh, vongTron } from './dai-chieu';

/** Quái đang mang ấn hệ hoặc trạng thái bất lợi */
export const coTrangThai = (e: Foe) => !!e.mark || e.burn > 0 || e.slow > 0 || e.stun > 0 || e.frozen > 0 || e.sunder > 0;

/** Người chơi đang đứng sau lưng quái */
export const tuSauLung = (e: Foe) => e.a !== undefined && Math.cos(angleTo(e, game.p) - e.a) < -0.15;

/** Người chơi vừa lướt né xong */
export const sauLuot = () => game.p.after > 0 || game.t - (game.neLan ?? -9) <= 1.8;

/** Vũ khí mượn cho vũ kỹ dùng chung khi kích hiệu ứng linh căn */
export const tayChung = (): WeaponId => {
  const w = heldWeapon();
  return w == 'tay' ? 'kiem' : w;
};

/** Lưỡi khí trăng khuyết hai màu: thân đậm ngoài, lõi trắng sắc bên trong, mép tơi hạt sáng */
export function luoiTrangKhuyet(
  x: number,
  y: number,
  r: number,
  rot: number,
  age: number,
  el: ElementId,
  o: { lat?: number; cung?: number; day?: number; alpha?: number; el2?: string } = {},
) {
  const c = ELEMENTS[el].c;
  const lat = o.lat ?? 1;
  const cung = o.cung ?? 2.35;
  const day = o.day ?? 1.5;
  const a = o.alpha ?? 1;
  if (net.bat()) {
    net.chem(x, y, r, rot, age, { el, el2: o.el2, lat, cung, day: day * 1.15, alpha: 0.94 * a });
    net.chem(x, y, r * 0.84, rot, clamp(age * 1.08, 0, 1), {
      el: 'trang',
      lat,
      cung: cung * 0.92,
      day: day * 0.56,
      alpha: 0.88 * a,
    });
  } else {
    const buoc = 8;
    const nua = cung * 0.45;
    let px = 0;
    let py = 0;
    for (let i = 0; i <= buoc; i++) {
      const u = i / buoc;
      const z = rot + lat * (-nua + u * cung * 0.9);
      const bx = x + Math.cos(z) * r;
      const by = y + Math.sin(z) * r * 0.78;
      if (i > 0) {
        const w = Math.sin(u * Math.PI);
        gfx.line(1, c, px, py, bx, by, Math.max(2, 8 * w * day), 0.78 * a);
        gfx.line(1, '#ffffff', px, py, bx, by, Math.max(1, 2.8 * w * day), 0.92 * a);
      }
      px = bx;
      py = by;
    }
  }
}

/** Nét thủy mặc tương phản cao: cung trăng khuyết mực đen sâu mượt đi kèm viền trắng sáng sắc lẹm */
export function netThuyMac(
  x: number,
  y: number,
  r: number,
  rot: number,
  age: number,
  el: ElementId,
  o: { lat?: number; cung?: number; day?: number; alpha?: number } = {},
) {
  const lat = o.lat ?? 1;
  const cung = o.cung ?? 2.25;
  const day = o.day ?? 1.75;
  const a = o.alpha ?? 1;
  if (net.bat()) {
    net.toiNen(x + Math.cos(rot) * r * 0.3, y + Math.sin(rot) * r * 0.3, r * 0.62, age, 0.34 * a);
    net.chem(x, y, r, rot, age, { el: 'am', el2: 'am', lat, cung, day: day * 1.45, alpha: 0.95 * a });
    net.chem(x, y, r * 1.03, rot, clamp(age * 1.04, 0, 1), {
      el: 'trang',
      el2: el,
      lat,
      cung: cung * 0.96,
      day: day * 0.46,
      alpha: 0.96 * a,
    });
    net.chem(x, y, r * 0.86, rot, clamp(age * 1.08, 0, 1), {
      el,
      el2: 'am',
      lat,
      cung: cung * 0.88,
      day: day * 0.52,
      alpha: 0.72 * a,
    });
  } else {
    const buoc = 20;
    const nua = cung * 0.44;
    let px = 0;
    let py = 0;
    for (let i = 0; i <= buoc; i++) {
      const u = i / buoc;
      const z = rot + lat * (-nua + u * cung * 0.88);
      const bx = x + Math.cos(z) * r;
      const by = y + Math.sin(z) * r * 0.76;
      if (i > 0) {
        const w = Math.sin(u * Math.PI);
        gfx.line(1, '#0b0a12', px, py, bx, by, Math.max(3, 11 * w * day), 0.88 * a);
        gfx.line(1, '#f4f8ff', px, py, bx, by, Math.max(1.2, 2.5 * w * day), 0.95 * a);
      }
      px = bx;
      py = by;
    }
  }
}

/** Tia sét có nhánh rẽ từ (x0, y0) tới (x1, y1) */
export function setCoNhanh(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  age: number,
  el: ElementId,
  o: { day?: number; seed?: number; alpha?: number } = {},
) {
  const c = ELEMENTS[el].c;
  const day = o.day ?? 1.8;
  const seed = o.seed ?? 0.21;
  const a = o.alpha ?? 1;
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy);
  if (len < 4) {
    return;
  }
  const ang = Math.atan2(dy, dx);
  const nx = -Math.sin(ang);
  const ny = Math.cos(ang);
  const mx1 = x0 + dx * 0.38 + nx * (seed > 0.5 ? 10 : -10);
  const my1 = y0 + dy * 0.38 + ny * (seed > 0.5 ? 8 : -8);
  const mx2 = x0 + dx * 0.68 - nx * (seed > 0.5 ? 9 : -9);
  const my2 = y0 + dy * 0.68 - ny * (seed > 0.5 ? 7 : -7);
  const b1x = mx1 + Math.cos(ang + 0.62) * Math.min(44, len * 0.36);
  const b1y = my1 + Math.sin(ang + 0.62) * Math.min(34, len * 0.3);
  const b2x = mx2 + Math.cos(ang - 0.58) * Math.min(40, len * 0.32);
  const b2y = my2 + Math.sin(ang - 0.58) * Math.min(30, len * 0.28);
  if (net.bat()) {
    net.set(x0, y0, x1, y1, age, { el, day, seed, alpha: a });
    net.set(x0, y0, x1, y1, age, { el: 'trang', day: day * 0.55, seed: seed + 0.31, alpha: 0.82 * a });
    net.set(mx1, my1, b1x, b1y, age, { el, day: day * 0.62, seed: seed + 0.17, alpha: 0.8 * a });
    net.set(mx2, my2, b2x, b2y, age, { el, day: day * 0.54, seed: seed + 0.43, alpha: 0.74 * a });
  } else {
    gfx.line(1, c, x0, y0, mx1, my1, day * 2.4, 0.85 * a);
    gfx.line(1, c, mx1, my1, mx2, my2, day * 2.4, 0.85 * a);
    gfx.line(1, c, mx2, my2, x1, y1, day * 2.2, 0.85 * a);
    gfx.line(1, '#ffffff', x0, y0, mx1, my1, day * 0.9, 0.92 * a);
    gfx.line(1, '#ffffff', mx1, my1, mx2, my2, day * 0.9, 0.92 * a);
    gfx.line(1, '#ffffff', mx2, my2, x1, y1, day * 0.8, 0.92 * a);
    gfx.line(1, c, mx1, my1, b1x, b1y, day * 1.3, 0.75 * a);
    gfx.line(1, c, mx2, my2, b2x, b2y, day * 1.2, 0.7 * a);
  }
}

/** Tàn tro, cánh hoa hay đốm sáng tan chậm bay lên sau nhát chém */
export function tanTro(x: number, y: number, el: ElementId, so = 10, toc = 70) {
  if (!net.bat()) {
    return;
  }
  const loai =
    el == 'bang'
      ? LoaiHat.MANH_BANG
      : el == 'thuy'
        ? LoaiHat.GIOT_NUOC
        : el == 'loi'
          ? LoaiHat.SET_CON
          : el == 'moc' || el == 'phong'
            ? LoaiHat.LA
            : el == 'tho'
              ? LoaiHat.BUI_DA
              : LoaiHat.TIA_LUA;
  net.hat({ x, y, el, loai, soLuong: so, tocDo: toc, co: 3.4, doi: 0.72, bayLen: 48, trongLuc: -22 });
}

export type VatVien = 'kiem' | 'dao' | 'thuong' | 'nui' | 'bang' | 'moc' | 'den' | 'sao' | 'chuong';

/**
 * Viền lĩnh vực Linh cấp (3 tới 4 giây): vẽ vòng đất biến đổi mỏng và các vật mọc dọc viền ngoài,
 * giữ lòng giữa trong thoáng để người chơi và vùng báo đòn trùm luôn đọc rõ.
 */
export function vienLinhVuc(x: number, y: number, R: number, L: number, el: ElementId, vat: VatVien, so = 8, tLang = 0.34) {
  const c = ELEMENTS[el].c;
  const diem = Array.from({ length: so }, (_, i) => vongTron(x, y, R, i, so, 0.2));
  addFx({
    lay: 0,
    l: L,
    draw() {
      const t = this.t;
      const k = hien(t, L, 0.28, 0.42);
      const moc = quaDa(clamp(t / 0.42, 0, 1));
      const lang = t > L - tLang ? clamp((t - (L - tLang)) / tLang, 0, 1) : 0;
      const rV = R * (1 - lang * 0.14);
      // viền tối mảnh ôm sát chu vi, giữ lòng giữa trong thoáng để người chơi luôn nổi rõ
      bongMem(x, y, rV * 1.04, 0.14 * k, 0.66);
      if (net.bat()) {
        net.tran(x, y, rV, 0.16 + 0.24 * (0.5 + 0.5 * Math.sin(t * 1.8)), {
          el,
          alpha: (0.36 + lang * 0.22) * k,
          kieu: 3,
          rot: t * 0.28,
        });
      } else {
        gfx.ring(0, c, x, y, rV, rV * 0.66, 2.2, 0.65 * k);
        gfx.ring(0, '#ffffff', x, y, rV * 0.92, rV * 0.6, 1, 0.42 * k);
      }
      for (let i = 0; i < so; i++) {
        const [ox, oy] = diem[i];
        const vx = x + (ox - x) * (1 - lang * 0.14);
        const vy = y + (oy - y) * (1 - lang * 0.14);
        const u = quaDa(clamp((t - i * 0.03) / 0.24, 0, 1));
        if (u <= 0.02) {
          continue;
        }
        const nhip = 1 + lang * 0.16 + 0.04 * Math.sin(t * 4 + i);
        if (vat == 'kiem' || vat == 'dao' || vat == 'thuong') {
          veBinh(vat, el, vx, vy - 18 * u, Math.PI / 2, 46 * u * nhip, 0.92 * k, 1.35);
        } else if (vat == 'nui') {
          veAnhDac(OAnh.NUI, el, vx, vy - 14 * u, 28 * u * nhip, 0.92 * k, { nhuom: 0.08, sang: 1.24, nen: 0.45 });
        } else if (vat == 'bang') {
          veAnhDac(OAnh.BANG_NO, el, vx, vy - 14 * u, 26 * u * nhip, 0.92 * k, { nhuom: 0.1, sang: 1.28, nen: 0.4 });
        } else if (vat == 'moc') {
          veAnhDac(OAnh.LOC_LA, el, vx, vy - 16 * u, 28 * u * nhip, 0.92 * k, { nhuom: 0.2, sang: 1.22, nen: 0.42 });
        } else if (vat == 'den' || vat == 'sao') {
          veAnh(vat == 'sao' ? OAnh.TINH_VAN : OAnh.NHAT, el, vx, vy - 22 * u, 20 * u * nhip, 0.9 * k, {
            rot: t * 1.4 + i,
            nhuom: 0.12,
            sang: 1.3,
          });
        } else {
          veAnhDac(OAnh.CHUONG_VANG, el, vx, vy - 16 * u, 26 * u * nhip, 0.9 * k, { nhuom: 0.14, sang: 1.26, nen: 0.42 });
        }
        if (net.bat() && i % 2 == 0) {
          net.cot(vx, vy + 2, 12, 34 * moc * nhip, 0.3, { el, alpha: 0.45 * k });
        }
      }
      // nhịp lặng trước cú chốt: tia mảnh hội về tâm báo hiệu giây bùng nổ
      if (lang > 0.05) {
        for (let i = 0; i < so; i += 2) {
          const [ox, oy] = diem[i];
          const gx = ox + (x - ox) * lang;
          const gy = oy + (y - oy) * lang;
          if (net.bat()) {
            net.doanTia(ox, oy - 12, gx, gy - 12, 2.2, { el: 'trang', el2: el, alpha: 0.85 * lang });
          } else {
            gfx.line(1, '#ffffff', ox, oy - 12, gx, gy - 12, 1.8, 0.8 * lang);
          }
        }
      }
      gfx.light(x, y, rV * 2, c, (0.45 + lang * 0.45) * k);
    },
  });
}

/** Cột sáng hoặc cột sét đổ thẳng từ đỉnh màn hình xuống (x, y) */
export function cotTuDinh(x: number, y: number, el: ElementId, set = false, l = 0.65, rong = 52) {
  const c = ELEMENTS[el].c;
  addFx({
    l,
    draw() {
      const u = this.t / l;
      const k = clamp((l - this.t) / (l * 0.45), 0, 1);
      if (set) {
        setCoNhanh(x - 10, y - 245, x, y, u, el, { day: 3.1, seed: 0.37, alpha: k });
        setCoNhanh(x + 12, y - 245, x, y, u, el, { day: 2.2, seed: 0.71, alpha: 0.82 * k });
      }
      if (net.bat()) {
        net.cot(x, y + 6, rong, 275, u, { el, el2: 'trang', manh: 1.45, alpha: 0.94 * k });
        net.cot(x, y + 6, rong * 0.42, 275, u, { el: 'trang', manh: 1.35, alpha: 0.88 * k });
      } else {
        gfx.line(1, c, x, y - 245, x, y, rong * 0.42 * k, 0.72 * k);
        gfx.line(1, '#ffffff', x, y - 245, x, y, rong * 0.16 * k, 0.92 * k);
      }
      gfx.light(x, y - 30, 175, c, 0.68 * k);
    },
  });
}

/** Kiểm tra khoảng cách chuẩn [minD, maxD] tới mục tiêu */
export const dungTam = (x: number, y: number, minD: number, maxD: number) => {
  const d = dist(game.p, { x, y });
  return d >= minD && d <= maxD;
};

/** Vẽ vòng tụ khí nhỏ cho nhịp mở đầu Địa và Thiên cấp */
export function vongTuKhi(x: number, y: number, r: number, el: ElementId, l = 0.3) {
  const c = ELEMENTS[el].c;
  addFx({
    lay: 0,
    l,
    draw() {
      const u = this.t / l;
      const rr = r * (1.15 - u * 0.55);
      const k = Math.min(1, u * 4);
      if (net.bat()) {
        net.song(x, y, rr, u, { el, alpha: 0.72 * k });
      } else {
        gfx.ring(0, c, x, y, rr, rr * 0.66, 2, 0.7 * k);
      }
      for (let i = 0; i < 6; i++) {
        const z = (i * TAU) / 6 + u * 2.2;
        const x1 = x + Math.cos(z) * (rr + 14);
        const y1 = y + Math.sin(z) * (rr + 14) * 0.66;
        const x2 = x + Math.cos(z) * rr;
        const y2 = y + Math.sin(z) * rr * 0.66;
        gfx.line(1, i % 2 ? '#ffffff' : c, x1, y1 - 6, x2, y2 - 6, 1.8, 0.75 * k);
      }
    },
  });
}
