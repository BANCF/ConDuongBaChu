// Phần vẽ cho 17 khuôn nội tại trang bị Địa, Thiên, Linh cấp (T56, docs/63): dùng lớp hiệu ứng nét cao T64 và giữ đường vẽ cũ khi tắt WebGL2.
import { ELEMENTS } from '../data/elements';
import { DEPTH_TOP, LoaiHat, OAnh, UNIT, drawSprite, gfx, net, toPxX, toPxY } from '../render/view';
import type { ElementId } from '../types';
import { TAU } from './math';

/** Các tên hình có sẵn trong binh-khi.webp để gọi net.hinh không trượt */
const KIEM_HE: Partial<Record<ElementId, string>> = {
  kim: 'kiem_kim',
  hoa: 'kiem_hoa',
  bang: 'kiem_bang',
  loi: 'kiem_loi',
  thuy: 'kiem_thuy',
  moc: 'kiem_moc',
};

/** Mã màu sáng và màu đậm theo hệ để vẽ fallback và hạt */
export const mauHe = (he: ElementId): string => ELEMENTS[he].c;

/** Chọn tiếng động hợp với hệ của khuôn */
export function tiengHe(he: ElementId): 'fireball' | 'magic_hit' | 'magic_cast' | 'explosion' | 'slash' | 'parry' {
  if (he === 'hoa') return 'fireball';
  if (he === 'loi') return 'magic_hit';
  if (he === 'tho') return 'explosion';
  if (he === 'kim' || he === 'phong') return 'slash';
  return 'magic_cast';
}

/** Chọn kiểu hạt nét cao hợp với hệ */
export function hatHe(he: ElementId): LoaiHat {
  if (he === 'bang') return LoaiHat.MANH_BANG;
  if (he === 'thuy') return LoaiHat.GIOT_NUOC;
  if (he === 'moc' || he === 'phong') return LoaiHat.LA;
  if (he === 'loi') return LoaiHat.SET_CON;
  if (he === 'tho') return LoaiHat.BUI_DA;
  return LoaiHat.DOM;
}

/** Vẽ một vật thể đại diện cho dáng `h` tại (x, y), xoay `rot`, độ mờ `a`, kích thước thế giới `co`, nửa sau `sau` */
export function veVat(
  h: string | undefined,
  he: ElementId,
  x: number,
  y: number,
  rot: number,
  co: number,
  a: number,
  t: number,
  sau = false,
): void {
  const col = mauHe(he);
  const al = sau ? a * 0.52 : a;
  const d = sau ? 92 : DEPTH_TOP + 8;
  const netOn = net.bat();
  const px = toPxX(x);
  const py = toPxY(y);
  const dai = co * UNIT;

  if (h === 'kiem') {
    if (netOn && net.hinh(KIEM_HE[he] ?? 'kiem_kim', px, py, dai * 1.4, rot, { el: he, alpha: al, quang: 1.25 })) {
      return;
    }
    gfx.line(1, col, x - Math.cos(rot) * co * 0.7, y - Math.sin(rot) * co * 0.7, x, y, 4.5, al * 0.6);
    drawSprite('fly', x, y, { r: rot, s: (co / 24) * 1.2, t: col, a: al, d });
    gfx.glow(x, y, co * 0.65, col, al * 0.45);
    return;
  }

  if (h === 'chuong' || h === 'dinh') {
    const ten = h === 'dinh' ? 'dinh' : 'chuong';
    if (netOn && net.hinh(ten, px, py, dai * 1.2, 0, { el: he, alpha: al, nhuom: 0.28, quang: 1.2 })) {
      return;
    }
    drawSprite('i/bell', x, y, { s: (co / 22) * 1.1, t: col, a: al, d });
    gfx.ring(0, col, x, y + co * 0.3, co * 0.6, co * 0.4, 1.8, al * 0.7);
    gfx.glow(x, y, co * 0.7, col, al * 0.4);
    return;
  }

  if (h === 'thap') {
    if (netOn && net.hinh('thap', px, py, dai * 1.3, 0, { el: he, alpha: al, nhuom: 0.22, quang: 1.2 })) {
      return;
    }
    drawSprite('i/thap_ngoc', x, y, { s: (co / 22) * 1.2, t: col, a: al, d });
    gfx.glow(x, y, co * 0.75, col, al * 0.42);
    return;
  }

  if (h === 'an') {
    if (netOn && net.hinh('an', px, py, dai * 1.15, 0, { el: he, alpha: al, nhuom: 0.25, quang: 1.2 })) {
      return;
    }
    drawSprite('i/seal', x, y, { s: (co / 20) * 1.1, t: col, a: al, d });
    gfx.ring(0, col, x, y + co * 0.25, co * 0.7, co * 0.48, 2, al * 0.75);
    return;
  }

  if (h === 'rong') {
    if (netOn) {
      net.anh(OAnh.RONG_SET, x, y, co * 1.15, 0.35, { el: he, rot, alpha: al, nhuom: 0.45 });
      net.cau(x, y, co * 0.42, rot, { el: he, alpha: al * 0.85, duoi: 2.6 });
      return;
    }
    const trai = Math.cos(rot) < 0;
    drawSprite(`ro/kim/dau${Math.floor(t * 9) % 2}`, x, y, {
      r: trai ? rot + Math.PI : rot,
      fx: trai,
      s: co / 24,
      t: col,
      a: al,
      d,
    });
    gfx.glow(x, y, co * 0.9, col, al * 0.55);
    return;
  }

  if (h === 'chim') {
    if (netOn) {
      net.anh(OAnh.PHUONG, x, y, co * 1.1, 0.35, { el: he, rot, alpha: al, nhuom: 0.35 });
      net.tia(x, y, co * 1.8, co * 0.45, rot, 0.32, { el: he, alpha: al * 0.75 });
      return;
    }
    const wing = Math.sin(t * 18) * 0.4;
    const c1 = rot + 2.3 + wing;
    const c2 = rot - 2.3 - wing;
    gfx.line(1, col, x, y, x + Math.cos(c1) * co * 0.85, y + Math.sin(c1) * co * 0.85, 4, al * 0.85);
    gfx.line(1, col, x, y, x + Math.cos(c2) * co * 0.85, y + Math.sin(c2) * co * 0.85, 4, al * 0.85);
    gfx.glow(x, y, co * 0.65, '#fff4cc', al * 0.7);
    return;
  }

  if (h === 'da') {
    if (netOn) {
      net.anh(OAnh.THIEN_THACH, x, y, co * 0.95, 0.36, { el: he, rot: rot * 0.5, alpha: al, nhuom: 0.35 });
      return;
    }
    gfx.ell(1, '#5a3a1e', x, y, co * 0.48, co * 0.42, al * 0.95);
    gfx.ring(1, col, x, y, co * 0.5, co * 0.44, 2, al * 0.85);
    drawSprite('px', x - co * 0.12, y - co * 0.1, { s: co * 0.08, r: 0.6, t: col, a: al, d });
    return;
  }

  if (h === 'la') {
    if (netOn) {
      net.anh(OAnh.LOC_LA, x, y, co * 0.85, 0.35, { el: he, rot: t * 4, alpha: al, nhuom: 0.35 });
      return;
    }
    drawSprite('px', x, y, { sx: co * 0.16, sy: co * 0.07, r: rot + Math.sin(t * 9) * 0.4, t: col, a: al, d });
    gfx.glow(x, y, co * 0.45, col, al * 0.45);
    return;
  }

  if (h === 'trang') {
    if (netOn) {
      net.chem(x, y, co * 0.95, rot, 0.35, { el: he, el2: 'trang', alpha: al, cung: 2.1, day: 1.15 });
      return;
    }
    for (let i = -3; i < 3; i++) {
      const a1 = rot + (i / 3) * 1.1;
      const a2 = rot + ((i + 1) / 3) * 1.1;
      const r = co * 0.65;
      gfx.line(1, col, x + Math.cos(a1) * r, y + Math.sin(a1) * r, x + Math.cos(a2) * r, y + Math.sin(a2) * r, 4, al * 0.85);
      gfx.line(1, '#ffffff', x + Math.cos(a1) * r, y + Math.sin(a1) * r, x + Math.cos(a2) * r, y + Math.sin(a2) * r, 1.5, al);
    }
    return;
  }

  if (h === 'sao') {
    if (netOn) {
      net.no(x, y, co * 0.55, 0.35, { el: he, el2: 'trang', alpha: al });
      net.tia(x, y, co * 1.5, co * 0.28, rot, 0.35, { el: he, alpha: al * 0.9 });
      return;
    }
    drawSprite('nt/sao', x, y, { s: (co / 18) * 1.2, r: t * 5, t: col, a: al, d });
    gfx.glow(x, y, co * 0.65, col, al * 0.6);
    return;
  }

  if (h === 'sen') {
    if (netOn) {
      net.tran(x, y, co * 0.85, 0.42, { el: he, el2: 'hong', alpha: al * 0.85, det: 0.72 });
      net.no(x, y - 4, co * 0.48, 0.4, { el: he, alpha: al * 0.75 });
      return;
    }
    for (let i = 0; i < 6; i++) {
      const q = (i * TAU) / 6 + t * 0.8;
      gfx.ell(1, col, x + Math.cos(q) * co * 0.36, y + Math.sin(q) * co * 0.24, co * 0.26, co * 0.16, al * 0.7);
    }
    gfx.ell(1, '#fff6d8', x, y, co * 0.22, co * 0.16, al * 0.9);
    return;
  }

  if (h === 'hon') {
    if (netOn) {
      net.cau(x, y, co * 0.42, rot, { el: he, el2: 'tim', alpha: al, duoi: 2.4 });
      net.khoi(x - Math.cos(rot) * co * 0.3, y - Math.sin(rot) * co * 0.3, co * 0.45, 0.4, { el: he, alpha: al * 0.45 });
      return;
    }
    gfx.glow(x, y, co * 0.65, col, al * 0.75);
    gfx.ell(1, '#f4e6ff', x, y, co * 0.24, co * 0.28, al * 0.9);
    drawSprite('px', x - Math.cos(rot) * co * 0.4, y - Math.sin(rot) * co * 0.4, { s: 1.4, r: t * 6, t: col, a: al * 0.65, d });
    return;
  }

  if (h === 'mat') {
    if (netOn) {
      net.tran(x, y, co * 0.75, 0.42, { el: he, alpha: al * 0.85, det: 0.68 });
      net.no(x, y, co * 0.34, 0.3, { el: 'kim', alpha: al * 0.9 });
      return;
    }
    gfx.ell(1, col, x, y, co * 0.52, co * 0.28, al * 0.75);
    gfx.ell(1, '#fff8c8', x, y, co * 0.16, co * 0.24, al * 0.95);
    gfx.ring(1, col, x, y, co * 0.56, co * 0.32, 1.6, al * 0.9);
    return;
  }

  if (h === 'bang') {
    if (netOn) {
      net.anh(OAnh.BANG_NO, x, y, co * 0.85, 0.36, { el: he, rot, alpha: al, nhuom: 0.25 });
      return;
    }
    drawSprite('px', x, y, { sx: co * 0.16, sy: co * 0.08, r: rot + Math.PI / 4, t: '#e8fbff', a: al, d });
    gfx.ring(1, col, x, y, co * 0.42, co * 0.42, 1.6, al * 0.8);
    return;
  }

  if (h === 'set') {
    if (netOn) {
      net.set(
        x - Math.cos(rot) * co * 0.8,
        y - Math.sin(rot) * co * 0.8,
        x + Math.cos(rot) * co * 0.4,
        y + Math.sin(rot) * co * 0.4,
        0.35,
        { el: he, alpha: al, day: 0.9 },
      );
      return;
    }
    gfx.line(1, col, x - Math.cos(rot) * co * 0.7, y - Math.sin(rot) * co * 0.7, x, y, 4, al * 0.8);
    gfx.line(1, '#ffffff', x - Math.cos(rot) * co * 0.5, y - Math.sin(rot) * co * 0.5, x, y, 1.5, al);
    gfx.glow(x, y, co * 0.5, col, al * 0.55);
    return;
  }

  if (h === 'nuoc') {
    if (netOn) {
      net.cau(x, y, co * 0.44, rot, { el: he, alpha: al, duoi: 2.2 });
      return;
    }
    gfx.ell(1, col, x, y, co * 0.42, co * 0.34, al * 0.75);
    gfx.ring(1, '#e6fbff', x, y, co * 0.46, co * 0.38, 1.5, al * 0.85);
    return;
  }

  // Mặc định / 'lua': quả cầu năng lượng rực sáng theo hệ
  if (netOn) {
    net.cau(x, y, co * 0.44, rot, { el: he, alpha: al, duoi: 2.2 });
    return;
  }
  gfx.glow(x, y, co * 0.65, col, al * 0.75);
  gfx.ell(1, col, x, y, co * 0.36, co * 0.36, al * 0.85);
  gfx.ell(1, '#ffffff', x, y, co * 0.16, co * 0.16, al * 0.95);
}

/** Vòng báo vị trí vật rơi/nổ chờ: trận pháp mảnh khi có WebGL2, vòng gfx khi fallback */
export function veVongBaoCap(he: ElementId, x: number, y: number, r: number, u: number): void {
  if (net.bat()) {
    net.tran(x, y, r * (0.45 + 0.55 * u), u * 0.45, { el: he, alpha: 0.72 * Math.max(0.35, u), det: 0.68 });
    return;
  }
  gfx.ring(0, mauHe(he), x, y, r * (0.4 + 0.6 * u), r * 0.68 * (0.4 + 0.6 * u), 1.6, 0.65 * Math.max(0.35, u));
}

/** Nổ tại điểm theo hệ và dáng `h` (dùng cho roi, no, hut, bay, xich) */
export function veNoCap(h: string | undefined, he: ElementId, x: number, y: number, r: number, u: number, alpha = 0.9): void {
  const col = mauHe(he);
  const k = 1 - u;
  if (net.bat()) {
    if (h === 'bang') {
      net.anh(OAnh.BANG_NO, x, y, r * 1.15, u, { el: he, alpha: alpha * 0.9 });
    } else if (h === 'set') {
      net.anh(OAnh.SET_TIM, x, y, r * 1.1, u, { el: he, alpha: alpha * 0.88, nhuom: 0.4 });
    } else if (h === 'da') {
      net.anh(OAnh.THIEN_THACH, x, y, r * 1.05, u, { el: he, alpha: alpha * 0.85, nhuom: 0.3 });
    } else if (h === 'la') {
      net.anh(OAnh.LOC_LA, x, y, r * 1.1, u, { el: he, alpha: alpha * 0.85, nhuom: 0.35 });
    }
    net.no(x, y - 6, r * 0.95, u, { el: he, alpha });
    net.song(x, y, r * 1.15, u, { el: he, alpha: alpha * 0.82 });
    return;
  }
  gfx.ell(0, col, x, y, r * (0.35 + 0.65 * u), r * 0.68 * (0.35 + 0.65 * u), 0.35 * k * alpha);
  gfx.ring(0, col, x, y, r * (0.3 + 0.85 * u), r * 0.68 * (0.3 + 0.85 * u), 2.5 * k + 0.6, 0.88 * k * alpha);
  gfx.glow(x, y - 6, r * 0.85, col, 0.55 * k * alpha);
}

/** Vẽ tia chuyền cho khuôn `xich` giữa hai điểm (x0, y0) -> (x1, y1) */
export function veTiaXich(h: string | undefined, he: ElementId, x0: number, y0: number, x1: number, y1: number, u: number): void {
  const col = mauHe(he);
  const k = 1 - u;
  if (net.bat()) {
    if (h === 'set' || he === 'loi') {
      net.set(x0, y0, x1, y1, u, { el: he, alpha: k, day: 1.05 });
    } else {
      net.doanTia(x0, y0, x1, y1, 12, { el: he, alpha: k, age: u });
    }
    return;
  }
  const mx = (x0 + x1) * 0.5 + (y1 - y0) * 0.08 * (u < 0.5 ? 1 : -1);
  const my = (y0 + y1) * 0.5 - (x1 - x0) * 0.08 * (u < 0.5 ? 1 : -1);
  gfx.line(1, col, x0, y0, mx, my, 5 * k + 1, 0.75 * k);
  gfx.line(1, col, mx, my, x1, y1, 5 * k + 1, 0.75 * k);
  gfx.line(1, '#ffffff', x0, y0, mx, my, 1.8 * k + 0.5, k);
  gfx.line(1, '#ffffff', mx, my, x1, y1, 1.8 * k + 0.5, k);
}

/** Vẽ vòng sóng lan cho khuôn `song` */
export function veSongCap(h: string | undefined, he: ElementId, x: number, y: number, r: number, u: number, k: number): void {
  const col = mauHe(he);
  if (net.bat()) {
    net.song(x, y, r, u, { el: he, alpha: 0.92 * k });
    if (h === 'trang' || h === 'kiem') {
      net.chem(x, y, r * 0.88, u * TAU, u, { el: he, alpha: 0.7 * k, cung: 3.6 });
    } else if (h === 'chuong' || h === 'thap' || h === 'sen') {
      net.tran(x, y, r * 0.82, u, { el: he, alpha: 0.65 * k, det: 0.68 });
    }
    return;
  }
  const cur = r * Math.max(0.15, u);
  gfx.ring(0, col, x, y, cur, cur * 0.68, 4 * k + 1, 0.8 * k);
  gfx.ring(0, '#ffffff', x, y, cur * 0.92, cur * 0.63, 1.4, 0.7 * k);
  gfx.glow(x, y, cur * 0.5, col, 0.25 * k);
}

/** Vẽ vùng tồn tại trên đất cho khuôn `vung` */
export function veVungCap(
  h: string | undefined,
  he: ElementId,
  x: number,
  y: number,
  r: number,
  t: number,
  l: number,
  k: number,
): void {
  const col = mauHe(he);
  if (net.bat()) {
    net.tran(x, y, r, 0.42, { el: he, alpha: 0.78 * k, det: 0.68 });
    if (h === 'lua' || h === 'set' || h === 'nuoc' || h === 'bang') {
      net.cot(x, y, r * 0.62, r * 1.45, (t * 0.9) % 1, { el: he, alpha: 0.48 * k });
    } else if (h === 'sen' || h === 'la') {
      net.anh(OAnh.BAT_QUAI, x, y, r * 0.95, 0.42, { el: he, alpha: 0.42 * k, det: 0.68, nhuom: 0.45 });
    }
    return;
  }
  gfx.ell(0, col, x, y, r * 0.92 * k, r * 0.62 * k, 0.24 * k);
  gfx.ring(0, col, x, y, r, r * 0.68, 2.2, 0.82 * k);
  gfx.ring(0, '#ffffff', x, y, r * 0.64, r * 0.44, 1.2, 0.5 * k);
  for (let i = 0; i < 4; i++) {
    const a = t * 1.8 + (i * TAU) / 4;
    gfx.glow(x + Math.cos(a) * r * 0.65, y - 4 + Math.sin(a) * r * 0.44, 10, col, 0.55 * k);
  }
  if (l > 0) {
    gfx.light(x, y, r * 2.2, col, 0.55 * k);
  }
}

/** Vẽ hào quang buff trên người (khien, giam, hoi, linh, tang, nhanh) */
export function veBuffCap(
  loai: 'khien' | 'giam' | 'hoi' | 'linh' | 'tang' | 'nhanh',
  he: ElementId,
  x: number,
  y: number,
  t: number,
  k: number,
): void {
  const col = mauHe(he);
  const cy = y - 12;
  if (net.bat()) {
    if (loai === 'khien' || loai === 'giam') {
      net.tran(x, y, 28, 0.45, { el: he, alpha: 0.72 * k, det: 0.68 });
      net.chung('khien', x, cy, 24, t * 0.8, { el: he, alpha: 0.75 * k });
      net.song(x, y, 30, (t * 1.4) % 1, { el: he, alpha: 0.55 * k });
    } else if (loai === 'hoi' || loai === 'linh') {
      net.chung('hao', x, y + 3, 26, t * 0.9, { el: he, alpha: 0.85 * k });
      net.tran(x, y, 24, 0.45, { el: he, alpha: 0.65 * k, det: 0.68 });
    } else if (loai === 'tang') {
      net.chung('hao', x, y + 3, 30, t * 1.2, { el: he, alpha: 0.9 * k });
    } else {
      net.song(x, y, 28, (t * 2.4) % 1, { el: he, alpha: 0.65 * k });
    }
    return;
  }
  gfx.ring(0, col, x, y, 24, 16, 2, 0.7 * k);
  if (loai === 'khien' || loai === 'giam') {
    gfx.ring(1, col, x, cy, 18, 22, 2, 0.62 * k);
  } else if (loai === 'hoi' || loai === 'linh') {
    for (let i = 0; i < 4; i++) {
      const u = (t * 1.6 + i * 0.25) % 1;
      const a = i * 1.6 + t * 3;
      drawSprite('px', x + Math.cos(a) * 14, y - u * 34, { s: 1.1, t: col, a: (1 - u) * k, d: DEPTH_TOP + 6 });
    }
  } else {
    gfx.glow(x, cy, 22, col, 0.42 * k);
  }
}

/** Bắn hạt nhỏ an toàn khi kích khuôn (có xét net.bat() để không dư rác) */
export function banHatCap(he: ElementId, x: number, y: number, soLuong = 8): void {
  if (!net.bat()) {
    return;
  }
  net.hat({
    x,
    y,
    el: he,
    loai: hatHe(he),
    soLuong: Math.min(12, soLuong),
    tocDo: 76,
    co: 3.4,
    doi: 0.48,
    bayLen: 36,
    trongLuc: 60,
    alpha: 0.85,
  });
}
