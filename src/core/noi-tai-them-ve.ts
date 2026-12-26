// Phần vẽ hiệu ứng đẹp cho nội tại T92: trăng khuyết hai màu, nét thủy mặc đen viền trắng, sét nhánh, tàn tro, vật trên đất, tàn ảnh.
import type { NetVeMoi, VatDatLoai } from '../data/khuon-moi';
import { DEPTH_TOP, LoaiHat, OAnh, UNIT, drawSprite, gfx, net, toPxX, toPxY } from '../render/view';
import type { ElementId } from '../types';
import { TAU, clamp } from './math';
import { mauHe } from './noi-tai-cap-ve';

/** Trăng khuyết hai màu sắc nét: hai vệt lưỡi đối sắc chồng lệch pha, lõi sáng mảnh, không bầu dục phẳng */
export function veTrangKhuyet(
  he: ElementId,
  he2: ElementId | undefined,
  x: number,
  y: number,
  r: number,
  rot: number,
  u: number,
  alpha = 0.96,
): void {
  const k = clamp((1 - u) * 1.45, 0, 1) * alpha;
  const c1 = mauHe(he);
  const c2 = he2 ? mauHe(he2) : '#f4fbff';
  const curR = r * (0.76 + 0.36 * u);
  if (net.bat()) {
    net.chem(x, y - 8, curR * 1.08, rot, u, { el: he, el2: he2 ?? 'trang', alpha: k, cung: 2.65, day: 1.55 });
    net.chem(x, y - 8, curR * 0.86, rot + 0.18, clamp(u * 0.9, 0, 1), {
      el: he2 ?? 'trang',
      el2: he,
      alpha: k * 0.92,
      cung: 2.15,
      day: 1.05,
      lat: -1,
    });
    net.chem(x, y - 8, curR * 0.98, rot - 0.04, clamp(u * 1.05, 0, 1), {
      el: 'trang',
      alpha: k * 0.78,
      cung: 2.2,
      day: 0.45,
    });
    if (u < 0.55) {
      net.anh(OAnh.TRANG, x + Math.cos(rot) * curR * 0.36, y - 10 + Math.sin(rot) * curR * 0.24, curR * 0.68, u, {
        el: he,
        el2: he2,
        rot,
        alpha: k * 0.72,
        nhuom: 0.45,
      });
    }
    return;
  }
  for (let i = -12; i < 12; i++) {
    const a1 = rot + (i / 12) * 1.3;
    const a2 = rot + ((i + 1) / 12) * 1.3;
    const w = 6.2 * Math.cos((i / 12) * 1.48);
    const p1x = x + Math.cos(a1) * curR;
    const p1y = y - 8 + Math.sin(a1) * curR * 0.78;
    const p2x = x + Math.cos(a2) * curR;
    const p2y = y - 8 + Math.sin(a2) * curR * 0.78;
    gfx.line(1, c1, p1x, p1y, p2x, p2y, w + 2.8, 0.78 * k);
    gfx.line(1, c2, p1x, p1y, p2x, p2y, Math.max(1.2, w * 0.48), 0.95 * k);
  }
}

/** Nét thủy mặc đen viền trắng mượt thuôn hai đầu cọ, không gấp khúc đa giác, không che đòn báo trùm */
export function veThuyMac(he: ElementId, x: number, y: number, r: number, rot: number, u: number, alpha = 0.94): void {
  const k = clamp((1 - u) * 1.45, 0, 1) * alpha;
  const curR = r * (0.68 + 0.42 * u);
  const col = mauHe(he);
  const segs = 26;
  // Chia mịn 26 đoạn với độ dày vuốt nhọn hai đầu như nét bút lông thủy mặc
  for (let i = 0; i < segs; i++) {
    const f0 = i / segs;
    const f1 = (i + 1) / segs;
    const fm = (f0 + f1) * 0.5;
    const taper = Math.sin(fm * Math.PI);
    const w = 1.1 + 7.4 * taper * taper;
    const a1 = rot + (f0 - 0.5) * 2.9;
    const a2 = rot + (f1 - 0.5) * 2.9;
    const r0 = curR * (0.94 + 0.08 * taper);
    const x1 = x + Math.cos(a1) * r0;
    const y1 = y - 6 + Math.sin(a1) * r0 * 0.72;
    const x2 = x + Math.cos(a2) * r0;
    const y2 = y - 6 + Math.sin(a2) * r0 * 0.72;
    gfx.line(1, '#10131a', x1, y1, x2, y2, w + 2.6, 0.9 * k);
    gfx.line(1, '#f8fbff', x1, y1, x2, y2, Math.max(1.0, w * 0.28), 0.94 * k);
  }
  if (net.bat()) {
    net.chem(x, y - 6, curR * 1.04, rot, u, { el: 'trang', el2: he, alpha: k * 0.85, cung: 2.75, day: 0.82 });
    net.khoi(x + Math.cos(rot) * curR * 0.25, y - 6, curR * 0.45, u, { el: 'khoi', alpha: k * 0.28 });
    return;
  }
  gfx.ring(0, col, x, y, curR * 0.95, curR * 0.65, 1.4, 0.55 * k);
}

/** Tia sét có nhánh rẽ rõ ràng giữa hai điểm, rẽ hai nhánh phụ ở giữa thân */
export function veSetNhanh(he: ElementId, x0: number, y0: number, x1: number, y1: number, u: number, alpha = 0.95): void {
  const k = clamp((1 - u) * 1.5, 0, 1) * alpha;
  const col = mauHe(he);
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.max(8, Math.hypot(dx, dy));
  const nx = -dy / len;
  const ny = dx / len;
  const mx = (x0 + x1) * 0.5 + nx * len * 0.12;
  const my = (y0 + y1) * 0.5 + ny * len * 0.12;
  const b1x = mx + (dx * 0.24 + nx * len * 0.22);
  const b1y = my + (dy * 0.24 + ny * len * 0.22);
  const b2x = mx + (dx * 0.18 - nx * len * 0.2);
  const b2y = my + (dy * 0.18 - ny * len * 0.2);

  if (net.bat()) {
    net.set(x0, y0, x1, y1, u, { el: he, alpha: k, day: 1.05 });
    net.set(mx, my, b1x, b1y, u, { el: he, el2: 'trang', alpha: k * 0.72, day: 0.55 });
    net.set(mx, my, b2x, b2y, u, { el: he, alpha: k * 0.64, day: 0.5 });
    return;
  }
  gfx.line(1, col, x0, y0, mx, my, 4.2 * k + 1, 0.8 * k);
  gfx.line(1, col, mx, my, x1, y1, 4.2 * k + 1, 0.8 * k);
  gfx.line(1, col, mx, my, b1x, b1y, 2.2 * k + 0.6, 0.7 * k);
  gfx.line(1, col, mx, my, b2x, b2y, 2.0 * k + 0.6, 0.65 * k);
  gfx.line(1, '#ffffff', x0, y0, mx, my, 1.4, k);
  gfx.line(1, '#ffffff', mx, my, x1, y1, 1.4, k);
}

/** Tàn tro tan dần: vành lửa mỏng kèm tro xám đỏ bay lên tan chậm */
export function veTanTro(he: ElementId, x: number, y: number, r: number, t: number, l: number, alpha = 0.92): void {
  const u = clamp(t / Math.max(0.1, l), 0, 1);
  const k = Math.min(1, t * 5) * clamp((1 - u) * 1.8, 0, 1) * alpha;
  const col = mauHe(he);
  if (net.bat()) {
    net.song(x, y, r * (0.58 + 0.44 * u), u, { el: he, el2: 'khoi', alpha: k * 0.84 });
    net.khoi(x, y - 8 - u * 22, r * 0.68, u, { el: 'khoi', el2: he, alpha: k * 0.48 });
    if (u < 0.55) {
      net.no(x, y - 5, r * 0.72, u / 0.55, { el: he, alpha: k * 0.78 });
    }
  } else {
    gfx.ring(0, col, x, y, r * (0.5 + 0.5 * u), r * 0.68 * (0.5 + 0.5 * u), 2.2 * k + 0.5, 0.78 * k);
  }
  // Vẽ thêm các mảnh tàn tro than xám và đốm lửa hồng bay lên tan dần (dùng lại spritePool, không tạo rác)
  for (let i = 0; i < 8; i++) {
    const a = (i * TAU) / 8 + t * 1.45;
    const prog = (u * 1.4 + i * 0.14) % 1;
    const rad = r * (0.24 + 0.66 * prog);
    const lift = 6 + prog * 36;
    drawSprite('px', x + Math.cos(a) * rad, y - lift + Math.sin(a) * rad * 0.58, {
      sx: 1.5 - prog * 0.8,
      sy: 0.9 - prog * 0.4,
      r: t * 5 + i,
      t: i % 3 === 0 ? '#2b2524' : i % 2 ? col : '#ffd280',
      a: k * (1 - prog * 0.75),
      d: DEPTH_TOP + 6,
    });
  }
}

/** Rắc hạt tàn tro / lấp lánh nhẹ bằng hệ hạt nét cao */
export function racHatMoi(he: ElementId, x: number, y: number, loai: LoaiHat = LoaiHat.TIA_LUA, n = 6): void {
  if (!net.bat()) {
    return;
  }
  net.hat({
    x,
    y,
    el: he,
    loai,
    soLuong: Math.min(10, n),
    tocDo: 64,
    co: 3.1,
    doi: 0.58,
    bayLen: 44,
    trongLuc: -12,
    alpha: 0.82,
  });
}

/** Vẽ vật để lại trên đất (Địa cấp): 18 dáng khác biệt rõ, viền gọn không che đòn báo của trùm */
export function veVatDat(vat: VatDatLoai, he: ElementId, x: number, y: number, r: number, t: number, l: number): void {
  const k = Math.min(1, t * 6) * clamp((l - t) * 3, 0, 1);
  const col = mauHe(he);
  const netOn = net.bat();
  const px = toPxX(x);
  const py = toPxY(y - 12);
  const dai = Math.min(34, Math.max(20, r * 0.62)) * UNIT;
  const bob = Math.sin(t * 3.6) * 2.5;

  // Vòng ranh giới mảnh trên mặt đất (độ mờ thấp để không che cảnh báo đỏ của trùm)
  if (netOn) {
    net.tran(x, y, r * 0.92, 0.38, { el: he, alpha: 0.42 * k, det: 0.68 });
  } else {
    gfx.ring(0, col, x, y, r * 0.92, r * 0.62, 1.5, 0.52 * k);
  }

  // Vẽ tâm vật theo đúng dáng
  if (vat === 'biaKiem') {
    if (netOn && net.hinh('kiem_kim', px, py + bob, dai * 1.45, Math.PI * 0.5, { el: he, alpha: 0.92 * k, quang: 1.1 })) {
      return;
    }
    gfx.line(1, '#202632', x, y - 24, x, y, 4.5, 0.9 * k);
    gfx.line(1, col, x, y - 24, x, y - 3, 2, 0.95 * k);
    gfx.line(1, col, x - 7, y - 17, x + 7, y - 17, 2.4, 0.9 * k);
    return;
  }

  if (vat === 'loLua' || vat === 'vacDong' || vat === 'luHuong') {
    if (netOn && net.hinh('dinh', px, py, dai * 1.15, 0, { el: he, alpha: 0.9 * k, nhuom: 0.35, quang: 1.15 })) {
      net.khoi(x, y - 18, 16, (t * 0.7) % 1, { el: 'khoi', el2: he, alpha: 0.36 * k });
      return;
    }
    drawSprite('i/bell', x, y - 8, { s: 0.95, t: col, a: 0.9 * k, d: DEPTH_TOP + 5 });
    gfx.glow(x, y - 16, 16, col, 0.5 * k);
    return;
  }

  if (vat === 'cocSet' || vat === 'truTinh') {
    if (netOn) {
      net.cot(x, y, 12, 38, (t * 1.1) % 1, { el: he, alpha: 0.72 * k });
      net.set(x, y - 30, x + Math.cos(t * 5) * 14, y - 8, (t * 2) % 1, { el: he, alpha: 0.75 * k, day: 0.65 });
      return;
    }
    gfx.line(1, col, x, y - 26, x, y, 4, 0.85 * k);
    gfx.line(1, '#ffffff', x, y - 24, x, y - 2, 1.5, 0.95 * k);
    return;
  }

  if (vat === 'daiSen') {
    // Đài sen nằm gọn dưới chân, không phủ kín nhân vật
    if (netOn) {
      net.anh(OAnh.SEN, x, y + 3, Math.min(20, r * 0.42), 0.36, { el: he, alpha: 0.62 * k, nhuom: 0.55, det: 0.65 });
      return;
    }
    drawSprite('nt/sen', x, y + 2, { s: 0.62, t: col, a: 0.72 * k, d: 90 });
    return;
  }

  if (vat === 'tranMuc' || vat === 'banCo') {
    if (netOn) {
      net.anh(OAnh.BAT_QUAI, x, y, r * 0.82, 0.38, { el: he, rot: t * 0.6, alpha: 0.55 * k, det: 0.68, nhuom: 0.45 });
    }
    gfx.ring(0, '#141720', x, y, r * 0.62, r * 0.42, 2.2, 0.75 * k);
    gfx.ring(0, '#f4f8ff', x, y, r * 0.58, r * 0.39, 1.1, 0.72 * k);
    return;
  }

  if (vat === 'guongBang') {
    if (netOn) {
      net.anh(OAnh.BANG_NO, x, y - 10 + bob, 22, 0.36, { el: he, rot: t * 0.8, alpha: 0.85 * k, nhuom: 0.2 });
      return;
    }
    gfx.ring(1, '#e8fbff', x, y - 12 + bob, 11, 14, 2, 0.9 * k);
    gfx.ring(1, col, x, y - 12 + bob, 14, 17, 1.6, 0.7 * k);
    return;
  }

  if (vat === 'chuongDat' || vat === 'trongDa') {
    if (netOn && net.hinh('chuong', px, py, dai * 1.1, 0, { el: he, alpha: 0.9 * k, nhuom: 0.28, quang: 1.1 })) {
      net.song(x, y, r * 0.85, (t * 1.2) % 1, { el: he, alpha: 0.5 * k });
      return;
    }
    drawSprite('i/bell', x, y - 9, { s: 1.0, t: col, a: 0.9 * k, d: DEPTH_TOP + 5 });
    return;
  }

  if (vat === 'denHon') {
    if (netOn) {
      net.cau(x, y - 16 + bob, 11, -Math.PI * 0.5, { el: he, el2: 'tim', alpha: 0.9 * k, duoi: 1.8 });
      return;
    }
    gfx.glow(x, y - 16 + bob, 16, col, 0.75 * k);
    drawSprite('nt/sao', x, y - 16 + bob, { s: 0.9, t: '#fff4d4', a: 0.9 * k, d: DEPTH_TOP + 6 });
    return;
  }

  if (vat === 'hoCat' || vat === 'cotDa') {
    if (netOn) {
      net.anh(OAnh.NUI, x, y - 6, Math.min(30, r * 0.65), 0.38, { el: he, alpha: 0.82 * k, nhuom: 0.35 });
      return;
    }
    gfx.line(1, '#4b3620', x - 10, y, x, y - 20, 4, 0.88 * k);
    gfx.line(1, col, x, y - 20, x + 10, y, 3.2, 0.85 * k);
    return;
  }

  if (vat === 'hoNuoc') {
    if (netOn) {
      net.anh(OAnh.SONG_THAN, x, y, r * 0.76, 0.38, { el: he, alpha: 0.65 * k, det: 0.68, nhuom: 0.25 });
      return;
    }
    gfx.ring(0, col, x, y, r * 0.65, r * 0.44, 2, 0.72 * k);
    gfx.ring(0, '#e8fbff', x, y, r * 0.38, r * 0.26, 1.2, 0.8 * k);
    return;
  }

  if (vat === 'bayGai' || vat === 'coGio') {
    if (netOn) {
      net.anh(OAnh.LOC_LA, x, y - 6, r * 0.62, 0.36, { el: he, rot: t * 2.2, alpha: 0.78 * k, nhuom: 0.3 });
      return;
    }
    for (let i = 0; i < 4; i++) {
      const a = t * 2 + (i * TAU) / 4;
      gfx.line(1, col, x, y - 4, x + Math.cos(a) * 16, y - 4 + Math.sin(a) * 10, 2.2, 0.8 * k);
    }
    return;
  }

  // Mặc định dự phòng
  gfx.ring(0, col, x, y, r * 0.55, r * 0.38, 1.8, 0.75 * k);
}

/** Vẽ dấu kích hoạt điều kiện chiến thuật gọn, rõ theo phong cách NetVeMoi */
export function veKichHoat(
  netVe: NetVeMoi,
  he: ElementId,
  he2: ElementId | undefined,
  x: number,
  y: number,
  rot: number,
  u: number,
): void {
  if (netVe === 'trangKhuyet') {
    veTrangKhuyet(he, he2, x, y, 28, rot, u, 0.88);
  } else if (netVe === 'thuyMac') {
    veThuyMac(he, x, y, 26, rot, u, 0.88);
  } else if (netVe === 'setNhanh') {
    veSetNhanh(
      he,
      x - Math.cos(rot) * 26,
      y - 16 - Math.sin(rot) * 14,
      x + Math.cos(rot) * 16,
      y - 6 + Math.sin(rot) * 10,
      u,
      0.9,
    );
  } else if (netVe === 'tanTro') {
    veTanTro(he, x, y, 28, u * 0.5, 0.5, 0.85);
  } else if (netVe === 'amDuong') {
    if (net.bat()) {
      net.anh(OAnh.BAT_QUAI, x, y, 30, u, { el: he, rot: u * 2.5, alpha: 0.78 * (1 - u), det: 0.7 });
      return;
    }
    gfx.ring(0, '#141720', x, y, 24, 16, 2.4, 0.85 * (1 - u));
    gfx.ring(0, '#ffffff', x, y, 20, 13, 1.4, 0.9 * (1 - u));
  } else if (netVe === 'kiemLuan') {
    if (net.bat()) {
      net.anh(OAnh.KIEM_LUAN, x, y - 8, 30, u, { el: he, rot: u * 4, alpha: 0.82 * (1 - u) });
      return;
    }
    veTrangKhuyet(he, he2, x, y, 26, rot + u * 3, u, 0.82);
  } else if (netVe === 'songThan') {
    if (net.bat()) {
      net.anh(OAnh.SONG_THAN, x, y, 32, u, { el: he, alpha: 0.8 * (1 - u), det: 0.72 });
      return;
    }
    gfx.ring(0, mauHe(he), x, y, 16 + 22 * u, (16 + 22 * u) * 0.68, 2.4 * (1 - u) + 0.6, 0.85 * (1 - u));
  } else {
    if (net.bat()) {
      net.anh(OAnh.TINH_VAN, x, y - 8, 28, u, { el: he, rot: u * 2, alpha: 0.82 * (1 - u) });
      return;
    }
    drawSprite('nt/sao', x, y - 10, { s: 1.2, r: u * 5, t: mauHe(he), a: 1 - u, d: DEPTH_TOP + 7 });
  }
}

/** Vẽ hào quang tụ khí nhẹ dưới chân khi đứng yên đủ ngưỡng (không phủ kín người chơi) */
export function veTuKhi(he: ElementId, x: number, y: number, t: number): void {
  const pulse = 0.7 + 0.3 * Math.sin(t * 7);
  if (net.bat()) {
    net.tran(x, y, 22, 0.42, { el: he, rot: t * 1.4, alpha: 0.48 * pulse, det: 0.68 });
    return;
  }
  gfx.ring(0, mauHe(he), x, y, 20, 13.5, 1.5, 0.55 * pulse);
}
