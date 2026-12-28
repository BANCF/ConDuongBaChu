// Phần vẽ dùng chung mới cho Đợt 3 T111 (docs/117): Song kiếm âm dương, Trọng kiếm núi đá, Nhuyễn kiếm chữ S, Loan đao bão cát.
import type { ElementId } from '../../types';
import { addFx } from '../../core/effects';
import { TAU, clamp } from '../../core/math';
import { ELEMENTS } from '../../data/elements';
import { LoaiHat, OAnh, gfx, net } from '../../render/view';
import { bongMem, hien, quaDa, veAnhDac } from '../dai-chieu';
import { veBinhBo } from './chung';

/**
 * Song kiếm Âm Dương đối xứng: luôn vẽ HAI đường kiếm một sáng màu linh căn, một mực tối viền sáng,
 * đan chéo hoặc xoay ngược chiều nhau như thái cực. Bán kính lớn dùng tranh <= 0.2 để không cháy trắng.
 */
export function songKiemAmDuong(
  x: number,
  y: number,
  r: number,
  rot: number,
  age: number,
  el: ElementId,
  o: { cung?: number; day?: number; alpha?: number; lech?: number; doiXung?: boolean } = {},
): void {
  const c = ELEMENTS[el].c;
  const cung = o.cung ?? 2.35;
  const day = Math.min(o.day ?? 0.65, 0.85);
  const a = o.alpha ?? 1;
  const lech = o.lech ?? 0;
  const rot2 = o.doiXung ? rot + Math.PI : rot + lech;
  const tranh = r >= 34 ? 0.18 : 0.2;
  if (a <= 0.02) {
    return;
  }
  if (net.bat()) {
    // Nửa Dương: vệt sáng màu linh căn
    net.chem(x, y, r, rot, clamp(age, 0, 1), {
      el,
      el2: 'trang',
      lat: 1,
      cung,
      day,
      alpha: 0.84 * a,
      tranh,
    });
    // Nửa Âm: vệt mực tối dày kèm viền sáng mảnh ở mép
    net.chem(x, y, r * 0.96, rot2, clamp(age, 0, 1), {
      el: 'am',
      el2: 'am',
      lat: -1,
      cung,
      day: Math.min(1.15, day * 1.4),
      alpha: 0.86 * a,
      tranh: 0,
    });
    net.chem(x, y, r * 1.01, rot2, clamp(age, 0, 1), {
      el,
      el2: 'trang',
      lat: -1,
      cung: cung * 0.92,
      day: 0.22,
      alpha: 0.78 * a,
      tranh: 0,
    });
    return;
  }
  // Mức Gọn: hai cung đối xứng một sáng một mực tối viền sáng
  const segs = 10;
  for (let side = 0; side < 2; side++) {
    const base = side === 0 ? rot : rot2;
    const lat = side === 0 ? 1 : -1;
    let px = 0;
    let py = 0;
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const z = base + lat * (-cung * 0.45 + u * cung * 0.9);
      const bx = x + Math.cos(z) * r;
      const by = y + Math.sin(z) * r * 0.76;
      if (i > 0) {
        const w = Math.sin(u * Math.PI);
        if (side === 0) {
          gfx.line(1, c, px, py, bx, by, Math.max(1.4, 4.4 * w), 0.88 * a);
          gfx.line(1, '#ffffff', px, py, bx, by, Math.max(0.9, 1.8 * w), 0.92 * a);
        } else {
          gfx.line(1, '#12131f', px, py, bx, by, Math.max(2, 5.5 * w), 0.9 * a);
          gfx.line(1, c, px, py, bx, by, Math.max(0.9, 1.6 * w), 0.82 * a);
        }
      }
      px = bx;
      py = by;
    }
  }
}

/** Hai thanh song kiếm vẽ tay vung ngược chiều nhau: một sáng màu linh căn, một mực tối viền sáng */
export function vungSongKiem(x: number, y: number, dai: number, a: number, el: ElementId, l = 0.44, quet = 1.15): void {
  addFx({
    l,
    draw() {
      const u = clamp(this.t / l, 0, 1);
      const k = hien(this.t, l, 0.05, l * 0.45);
      const to = dai * (0.55 + 0.45 * quaDa(clamp(u * 3.2, 0, 1)));
      const ease = 1 - (1 - u) ** 2;
      const g1 = a - quet * 0.55 + quet * ease;
      const g2 = a + quet * 0.55 - quet * ease;
      // Thanh Dương sáng
      veBinhBo('songkiem', el, x + Math.cos(g1) * to * 0.4, y + Math.sin(g1) * to * 0.36, g1, to, 0.94 * k, 1.05, false);
      // Thanh Âm tối viền sáng
      if (net.bat()) {
        net.toiNen(x + Math.cos(g2) * to * 0.4, y + Math.sin(g2) * to * 0.36, to * 0.34, 0.3, 0.38 * k);
      }
      veBinhBo('songkiem', el, x + Math.cos(g2) * to * 0.4, y + Math.sin(g2) * to * 0.36, g2, to * 0.95, 0.82 * k, 0.35, true);
    },
  });
}

/**
 * Trọng kiếm bổ một nhát nặng: ít nét, nặng, không tua rua; đất nứt thành rãnh, bụi đá bật lên.
 * Bán kính lớn luôn dùng tranh <= 0.2 để tránh cháy trắng.
 */
export function boNuiTrongKiem(
  x: number,
  y: number,
  r: number,
  rot: number,
  age: number,
  el: ElementId,
  o: { cung?: number; lat?: number; alpha?: number } = {},
): void {
  const c = ELEMENTS[el].c;
  const cung = o.cung ?? 2.15;
  const lat = o.lat ?? 1;
  const a = o.alpha ?? 1;
  if (a <= 0.02) {
    return;
  }
  if (net.bat()) {
    net.toiNen(x + Math.cos(rot) * r * 0.25, y + Math.sin(rot) * r * 0.25, r * 0.56, age, 0.32 * a);
    net.chem(x, y, r, rot, clamp(age, 0, 1), {
      el: 'am',
      el2: 'bui',
      lat,
      cung,
      day: 1.25,
      alpha: 0.78 * a,
      tranh: 0,
    });
    net.chem(x, y, r * 0.95, rot, clamp(age, 0, 1), {
      el,
      el2: 'tho',
      lat,
      cung: cung * 0.92,
      day: 0.62,
      alpha: 0.82 * a,
      tranh: r >= 34 ? 0.18 : 0.2,
    });
    return;
  }
  const segs = 9;
  let px = 0;
  let py = 0;
  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    const z = rot + lat * (-cung * 0.46 + u * cung * 0.92);
    const bx = x + Math.cos(z) * r;
    const by = y + Math.sin(z) * r * 0.76;
    if (i > 0) {
      const w = Math.sin(u * Math.PI);
      gfx.line(1, '#261e1a', px, py, bx, by, Math.max(3, 8.5 * w), 0.85 * a);
      gfx.line(1, c, px, py, bx, by, Math.max(1.4, 3.2 * w), 0.88 * a);
    }
    px = bx;
    py = by;
  }
}

/** Rãnh đất nứt nặng tay của Trọng kiếm theo một đường thẳng từ (x0, y0) theo góc a dài len */
export function ranhNutTrongKiem(x0: number, y0: number, a: number, len: number, el: ElementId, l = 1.25): void {
  const c = ELEMENTS[el].c;
  const x1 = x0 + Math.cos(a) * len;
  const y1 = y0 + Math.sin(a) * len;
  const nx = -Math.sin(a);
  const ny = Math.cos(a);
  addFx({
    lay: 0,
    l,
    draw() {
      const k = clamp((l - this.t) / (l * 0.5), 0, 1);
      // Một đường nứt sâu tối + khe sáng màu linh căn liền nét, không tua rua
      gfx.line(0, '#16110e', x0, y0, x1, y1, 6.2, 0.78 * k);
      gfx.line(0, c, x0, y0, x1, y1, 2.2, 0.86 * k);
      gfx.line(0, '#fff7e8', x0, y0, x1, y1, 0.9, 0.65 * k);
      // Hai nhánh nứt ngắn bên hông tạo cảm giác đất tách khối
      for (const s of [-1, 1]) {
        const mx = x0 + Math.cos(a) * len * (s > 0 ? 0.42 : 0.7);
        const my = y0 + Math.sin(a) * len * (s > 0 ? 0.42 : 0.7);
        gfx.line(0, '#16110e', mx, my, mx + nx * s * 14, my + ny * s * 11, 2.8, 0.68 * k);
        gfx.line(0, c, mx, my, mx + nx * s * 12, my + ny * s * 9, 1.1, 0.74 * k);
      }
    },
  });
}

/** Vẽ Thạch Trụ mọc từ đất có khe sáng màu linh căn: rõ trên nền tuyết sáng, không hộp xám */
export function veTruDa(x: number, y: number, r: number, el: ElementId, k = 1, pha = 0): void {
  if (k <= 0.02) {
    return;
  }
  const c = ELEMENTS[el].c;
  const nhip = 0.82 + 0.18 * Math.sin(pha);
  bongMem(x, y + 3, r * 1.12, 0.46 * k, 0.56);
  if (net.bat()) {
    net.toiNen(x, y - r * 0.42, r * 1.1, 0.34, 0.42 * k);
    veAnhDac(OAnh.NUI, 'tho', x, y - r * 0.52, r * 1.18, 0.94 * k, { nhuom: 0.08, sang: 1.05, nen: 0 });
  } else {
    gfx.ell(0, '#2a2320', x, y - r * 0.45, r * 0.62, r * 0.78, 0.88 * k);
    gfx.ring(0, '#4f433c', x, y - r * 0.45, r * 0.64, r * 0.8, 2, 0.85 * k);
  }
  // Khe nứt phát sáng màu linh căn chạy dọc thân trụ đá
  const h = r * 1.15;
  gfx.line(1, c, x - r * 0.14, y - h, x + r * 0.1, y - h * 0.45, 2.4, 0.9 * k * nhip);
  gfx.line(1, c, x + r * 0.1, y - h * 0.45, x - r * 0.06, y - 2, 2.4, 0.9 * k * nhip);
  gfx.line(1, '#ffffff', x - r * 0.12, y - h * 0.94, x + r * 0.08, y - h * 0.45, 1.0, 0.92 * k * nhip);
  gfx.line(1, '#ffffff', x + r * 0.08, y - h * 0.45, x - r * 0.05, y - 4, 1.0, 0.92 * k * nhip);
}

/** Hạt bụi đá và mảnh vỡ bay lên của Trọng kiếm và Loan đao */
export function buiDaBay(x: number, y: number, el: ElementId, so = 10, toc = 110, cao = 42): void {
  if (!net.bat()) {
    return;
  }
  net.hat({
    x,
    y,
    el: 'bui',
    loai: LoaiHat.BUI_DA,
    soLuong: so,
    tocDo: toc,
    co: 3.6,
    doi: 0.55,
    bayLen: cao,
    trongLuc: 180,
  });
  net.hat({
    x,
    y,
    el,
    loai: LoaiHat.DOM,
    soLuong: Math.max(2, Math.floor(so * 0.4)),
    tocDo: toc * 0.85,
    co: 2.6,
    doi: 0.42,
    bayLen: cao * 0.8,
  });
}

/**
 * Dải lụa kim loại sáng uốn liền mạch hình chữ S của Nhuyễn kiếm:
 * Ghép từ hai hoặc ba cung net.chem mảnh ngược chiều nhau (day 0.14..0.28, tranh: 0) để tuyệt đối không thành chuỗi hạt
 * và không có vết chém thẳng nào.
 */
export function daiUonChuS(
  x0: number,
  y0: number,
  len: number,
  a: number,
  age: number,
  el: ElementId,
  o: { soCung?: number; bien?: number; day?: number; alpha?: number; lat?: number } = {},
): void {
  const alpha = o.alpha ?? 1;
  if (alpha <= 0.02 || len < 14) {
    return;
  }
  const c = ELEMENTS[el].c;
  const soCung = Math.max(2, Math.min(3, o.soCung ?? 2));
  const lat0 = o.lat ?? 1;
  const dx = Math.cos(a);
  const dy = Math.sin(a);
  const nx = -dy;
  const ny = dx;
  const buoc = len / soCung;
  const r = Math.max(16, o.bien ?? buoc * 0.56);
  const day = clamp(o.day ?? 0.2, 0.12, 0.3);

  if (net.bat()) {
    for (let i = 0; i < soCung; i++) {
      const s = i % 2 === 0 ? lat0 : -lat0;
      const mx = x0 + dx * buoc * (i + 0.5);
      const my = y0 + dy * buoc * (i + 0.5);
      // Tâm cung lệch sang sườn để các cung nối đầu vào đuôi thành hình chữ S liền mạch
      const cx = mx + nx * s * r * 0.46;
      const cy = my + ny * s * r * 0.46;
      const goc = Math.atan2(-ny * s, -nx * s);
      const uCung = clamp(age + i * 0.06, 0, 1);
      net.chem(cx, cy, r * 0.86, goc, uCung, {
        el,
        el2: 'trang',
        lat: s,
        cung: 2.35,
        day,
        alpha: 0.9 * alpha,
        tranh: 0,
      });
      net.chem(cx, cy, r * 0.83, goc, uCung, {
        el: 'trang',
        el2: el,
        lat: s,
        cung: 2.15,
        day: day * 0.45,
        alpha: 0.86 * alpha,
        tranh: 0,
      });
    }
    return;
  }
  // Mức Gọn: dải cong sin mảnh sắc nét màu kim loại sáng
  const segs = soCung * 6;
  const amp = r * 0.42;
  let px = x0;
  let py = y0;
  for (let i = 1; i <= segs; i++) {
    const u = i / segs;
    const w = Math.sin(u * Math.PI * soCung) * amp * lat0;
    const bx = x0 + dx * len * u + nx * w;
    const by = y0 + dy * len * u + ny * w;
    gfx.line(1, c, px, py, bx, by, 2.8, 0.86 * alpha);
    gfx.line(1, '#f4fbff', px, py, bx, by, 1.2, 0.95 * alpha);
    px = bx;
    py = by;
  }
}

/** Đầu rắn bạc mờ ở các chiêu bậc cao của Nhuyễn kiếm */
export function dauRanMo(x: number, y: number, r: number, a: number, el: ElementId, alpha = 1): void {
  if (alpha <= 0.02) {
    return;
  }
  if (net.bat()) {
    net.toiNen(x, y, r * 0.8, 0.34, 0.32 * alpha);
    net.anh(OAnh.RONG_NUOC, x, y, r, 0.34, {
      el,
      el2: 'trang',
      rot: clamp(Math.atan2(Math.sin(a), Math.cos(a)), -0.7, 0.7),
      lat: Math.cos(a) >= 0,
      alpha: 0.72 * alpha,
      nhuom: 0.24,
      sang: 1.2,
    });
  }
  veBinhBo('nhuyenkiem', el, x, y, a, r * 1.4, 0.92 * alpha, 0.95);
}

/**
 * Vòng đao xoáy cuốn bụi cát thấp sát đất theo chân người của Loan đao:
 * KHÔNG dùng trăng khuyết (của Liêm), KHÔNG dùng vòng kim loại (của Hoàn).
 */
export function locCatLoanDao(
  x: number,
  y: number,
  r: number,
  rot: number,
  el: ElementId,
  o: { soDao?: number; alpha?: number; coDao?: number; bui?: number } = {},
): void {
  const a = o.alpha ?? 1;
  if (a <= 0.02) {
    return;
  }
  const c = ELEMENTS[el].c;
  const soDao = Math.max(2, Math.min(6, o.soDao ?? 3));
  const coDao = o.coDao ?? Math.max(30, r * 0.76);
  const bui = o.bui ?? 0.45;
  // Lốc bụi cát thấp sát đất dưới chân
  bongMem(x, y + 3, r * 1.04, 0.24 * a, 0.56);
  if (net.bat()) {
    net.khoi(x, y + 2, r * 0.95, (rot * 0.14) % 1, { el: 'bui', alpha: bui * a });
    // Hai dải cát mảnh xoáy thấp sát đất (day mảnh 0.26, tranh: 0, KHÔNG tạo vầng trăng hay vòng kim loại)
    net.chem(x, y + 1, r * 0.92, rot, 0.32, {
      el: 'bui',
      el2: el,
      cung: 3.1,
      day: 0.28,
      alpha: 0.68 * a,
      tranh: 0,
    });
    net.chem(x, y - 4, r * 0.74, rot + Math.PI, 0.32, {
      el,
      el2: 'bui',
      cung: 2.7,
      day: 0.24,
      alpha: 0.74 * a,
      tranh: 0,
    });
  } else {
    // Mức Gọn: 3 vệt bụi cát xoắn thấp lệch góc
    for (let i = 0; i < 3; i++) {
      const z0 = rot + (i * TAU) / 3;
      const z1 = z0 + 1.1;
      gfx.line(
        0,
        i === 0 ? '#d8bc92' : c,
        x + Math.cos(z0) * r * 0.9,
        y + Math.sin(z0) * r * 0.54,
        x + Math.cos(z1) * r * 0.78,
        y + Math.sin(z1) * r * 0.46,
        2.6,
        0.74 * a,
      );
    }
  }
  // Các lưỡi Loan đao vẽ tay xoay quanh rìa lốc cát
  for (let i = 0; i < soDao; i++) {
    const z = rot + (i * TAU) / soDao;
    const dx = x + Math.cos(z) * r * 0.78;
    const dy = y - 6 + Math.sin(z) * r * 0.48;
    veBinhBo('loandao', el, dx, dy, z + Math.PI * 0.5, coDao, 0.92 * a, 0.9, i % 2 > 0);
  }
}
