// Phần vẽ dùng chung mới và hình kết riêng cho Đợt 4 T111 (docs/117): Phủ chẻ đôi tóe dăm gỗ, Côn đĩa mờ điểm sóng tròn không lưỡi sắc, Kích đâm kèm ngạnh và bóng chiến kỳ lửa bụi, Đinh ba ba mũi sóng cuộn ngọn bọt và cột nước xoắn.
import type { ElementId, Foe } from '../../types';
import { addFx } from '../../core/effects';
import { TAU, clamp } from '../../core/math';
import { ELEMENTS } from '../../data/elements';
import { BienTheHe, LoaiHat, gfx, net } from '../../render/view';
import { hien, quaDa } from '../dai-chieu';
import { noLonBo, veBinhBo } from './chung';

type BoKet4 = 'phu' | 'con' | 'kich' | 'dinhba';
type VeKet4 = (x: number, y: number, r: number, el: ElementId, u: number, k: number) => void;

// ===== 1. PHỦ: vệt bổ đứng từ trên xuống tóe hai bên, đường chẻ đôi thẳng tắp và dăm gỗ văng =====

/** Vẽ vệt bổ đứng của Phủ: một nhát giáng dọc dứt khoát rồi tóe dăm sang hai bên, khác Trọng kiếm (núi đá trồi) */
export function vetBoPhu(
  x: number,
  y: number,
  dai: number,
  a: number,
  u: number,
  el: ElementId,
  o: { alpha?: number; toe?: boolean } = {},
): void {
  const al = o.alpha ?? 1;
  if (al <= 0.02) {
    return;
  }
  const c = ELEMENTS[el].c;
  const dx = Math.cos(a);
  const dy = Math.sin(a);
  const nx = -dy;
  const ny = dx;
  const giang = clamp(u * 2.4, 0, 1);
  const tan = clamp(1 - u * 0.55, 0, 1) * al;
  // Vệt bổ dọc từ trên cao bổ thẳng xuống mặt đất
  const topY = y - 62 * (1 - giang * 0.25);
  if (net.bat()) {
    net.doanTia(x, topY, x + dx * dai * 0.3, y + dy * dai * 0.3, 6.2 * tan, { el, el2: 'trang', alpha: 0.65 * tan });
  }
  gfx.line(1, '#2a1d14', x, topY, x + dx * dai * 0.3, y + dy * dai * 0.3, 6.5 * tan, 0.72 * tan);
  gfx.line(1, c, x, topY, x + dx * dai * 0.3, y + dy * dai * 0.3, 3.2 * tan, 0.9 * tan);
  gfx.line(1, '#fff8ec', x, topY + 6, x + dx * dai * 0.26, y + dy * dai * 0.26, 1.3 * tan, 0.92 * tan);
  // Hai vệt tóe sang hai sườn khi lưỡi phủ chạm đất
  if (o.toe !== false && giang > 0.35) {
    const tu = clamp((giang - 0.35) / 0.65, 0, 1);
    const rong = dai * 0.42 * tu;
    for (const s of [-1, 1]) {
      const sx = x + nx * s * rong + dx * dai * 0.16;
      const sy = y + ny * s * rong - 12 * Math.sin(tu * Math.PI);
      gfx.line(1, '#8c623d', x, y - 2, sx, sy, 3.2 * tan, 0.8 * tan);
      gfx.line(1, c, x, y - 4, sx, sy - 2, 1.8 * tan, 0.88 * tan);
    }
  }
}

/** Đường chẻ đôi đất gỗ thẳng tắp của Phủ: tách làm hai mép sáng gọn, không phân nhánh núi đá */
export function ranhCheDoiPhu(x0: number, y0: number, a: number, len: number, el: ElementId, l = 1.25): void {
  const c = ELEMENTS[el].c;
  const dx = Math.cos(a);
  const dy = Math.sin(a);
  const nx = -dy;
  const ny = dx;
  const x1 = x0 + dx * len;
  const y1 = y0 + dy * len;
  addFx({
    lay: 0,
    l,
    draw() {
      const k = hien(this.t, l, 0.06, l * 0.45);
      const tach = 3.2 * quaDa(clamp(this.t / 0.16, 0, 1));
      // Khe chẻ tối ở chính giữa thẳng tắp như thớ gỗ bị bổ đôi
      gfx.line(0, '#140e0a', x0, y0, x1, y1, 5.2, 0.82 * k);
      gfx.line(0, c, x0, y0, x1, y1, 1.8, 0.88 * k);
      // Hai mép gỗ/đất tách đôi song song hai bên khe
      for (const s of [-1, 1]) {
        gfx.line(0, '#9c734b', x0 + nx * s * tach, y0 + ny * s * tach, x1 + nx * s * tach, y1 + ny * s * tach, 2.2, 0.78 * k);
      }
      // Hai mảnh thớ gỗ tách ngang mép giữa đường chẻ
      const mx = x0 + dx * len * 0.45;
      const my = y0 + dy * len * 0.45;
      for (const s of [-1, 1]) {
        gfx.line(0, '#b88b5a', mx + nx * s * 4, my + ny * s * 4, mx + nx * s * 15, my + ny * s * 12, 2.0, 0.72 * k);
      }
    },
  });
}

/** Bắn dăm gỗ và mạt đất văng sang hai bên khi Phủ bổ xuống */
export function damGoVang(x: number, y: number, el: ElementId, so = 10, toc = 125): void {
  if (!net.bat()) {
    return;
  }
  net.hat({
    x,
    y,
    el: 'bui',
    loai: LoaiHat.LA,
    soLuong: so,
    tocDo: toc,
    co: 3.8,
    doi: 0.52,
    bayLen: 52,
    trongLuc: 210,
  });
  net.hat({
    x,
    y,
    el,
    loai: LoaiHat.TIA_LUA,
    soLuong: Math.max(3, Math.floor(so * 0.45)),
    tocDo: toc * 0.9,
    co: 2.8,
    doi: 0.42,
    bayLen: 40,
  });
}

// ===== 2. CÔN: đĩa mờ tròn đều xoay kín thân, chấm tròn sóng khí, thân côn dài quét ngang; KHÔNG CÓ LƯỠI SẮC NÀO =====

/** Đĩa côn hoa mờ quay tròn đều quanh tâm (x, y), tuyệt đối không dùng lưỡi sắc */
export function diaConHoa(
  x: number,
  y: number,
  r: number,
  rot: number,
  el: ElementId,
  o: { alpha?: number; det?: number; soCay?: number; coCon?: number } = {},
): void {
  const al = o.alpha ?? 1;
  if (al <= 0.02) {
    return;
  }
  const c = ELEMENTS[el].c;
  const det = o.det ?? 0.68;
  const soCay = Math.max(2, Math.min(4, o.soCay ?? 2));
  const coCon = o.coCon ?? Math.min(96, r * 1.45);
  // Lớp đĩa mờ quay đều trên nền tối nhẹ để rõ trên nền tuyết sáng
  if (net.bat()) {
    net.toiNen(x, y, r * 0.96, 0.32, 0.24 * al);
    net.song(x, y, r, (rot * 0.12) % 1, { el, el2: 'trang', det, alpha: 0.64 * al, manh: 0.9 });
  }
  gfx.ring(1, c, x, y, r, r * det, 2.8, 0.78 * al);
  gfx.ring(1, '#f7fbff', x, y, r * 0.84, r * 0.84 * det, 1.3, 0.84 * al);
  gfx.ring(1, c, x, y, r * 0.52, r * 0.52 * det, 1.6, 0.56 * al);
  // Các bóng cây côn quay đều qua tâm (đối xứng tròn)
  for (let i = 0; i < soCay; i++) {
    const z = rot + (i * Math.PI) / soCay;
    const bx = x + Math.cos(z) * r * 0.2;
    const by = y + Math.sin(z) * r * 0.2 * det;
    veBinhBo('con', el, bx, by, z, coCon, (i === 0 ? 0.92 : 0.45) * al, i === 0 ? 0.95 : 0.45);
  }
}

/** Một chấm tròn sóng khí do đầu côn điểm tới: gọn, tròn đều, nhiều vành đồng tâm mảnh */
export function chamSongCon(x: number, y: number, r: number, u: number, el: ElementId, alpha = 1): void {
  const al = alpha * clamp(1 - u * 0.65, 0, 1);
  if (al <= 0.02) {
    return;
  }
  const c = ELEMENTS[el].c;
  const rr = r * (0.45 + 0.65 * quaDa(clamp(u * 2.4, 0, 1)));
  if (net.bat()) {
    net.toiNen(x, y, rr * 0.85, 0.3, 0.26 * al);
    net.song(x, y, rr, clamp(u, 0, 1), { el, el2: 'trang', det: 0.74, alpha: 0.82 * al, manh: 0.95 });
  }
  gfx.ring(1, c, x, y, rr, rr * 0.74, 2.4, 0.86 * al);
  gfx.ring(1, '#ffffff', x, y, rr * 0.62, rr * 0.62 * 0.74, 1.2, 0.9 * al);
  // Chấm tròn tâm gọn sắc
  gfx.ring(1, '#ffffff', x, y, Math.max(3, rr * 0.2), Math.max(2, rr * 0.16), 2.2, 0.92 * al);
}

/** Côn dài ra quét ngang từ gốc (x0, y0) tới (x1, y1), thân gậy tròn liền nét không lưỡi sắc */
export function conDaiQuet(x0: number, y0: number, x1: number, y1: number, el: ElementId, alpha = 1, day = 4.2): void {
  if (alpha <= 0.02) {
    return;
  }
  const c = ELEMENTS[el].c;
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy);
  if (len < 6) {
    return;
  }
  const a = Math.atan2(dy, dx);
  const mx = (x0 + x1) * 0.5;
  const my = (y0 + y1) * 0.5;
  if (net.bat()) {
    net.doanTia(x0, y0, x1, y1, day * 1.9, { el, alpha: 0.45 * alpha });
  }
  gfx.line(1, '#3a2a1e', x0, y0, x1, y1, day * 1.45, 0.72 * alpha);
  gfx.line(1, c, x0, y0, x1, y1, day * 0.95, 0.88 * alpha);
  gfx.line(1, '#fff8ec', x0, y0, x1, y1, Math.max(1.1, day * 0.36), 0.92 * alpha);
  veBinhBo('con', el, mx, my, a, Math.min(130, len * 0.95), 0.92 * alpha, 0.85);
}

// ===== 3. KÍCH: đâm dài thẳng kèm lưỡi liềm ngạnh nhỏ ở đầu, bóng chiến kỳ phất sau lưng, vệt lửa bụi xung phong =====

/** Vệt đâm dài thẳng của Kích kèm lưỡi liềm ngạnh nhỏ móc ở gần đầu mũi */
export function damNganhKich(
  x0: number,
  y0: number,
  a: number,
  len: number,
  u: number,
  el: ElementId,
  o: { alpha?: number; day?: number; mocNguoc?: boolean } = {},
): void {
  const al = (o.alpha ?? 1) * clamp(1 - u * 0.55, 0, 1);
  if (al <= 0.02 || len < 10) {
    return;
  }
  const c = ELEMENTS[el].c;
  const dx = Math.cos(a);
  const dy = Math.sin(a);
  const nx = -dy;
  const ny = dx;
  const day = o.day ?? 3.4;
  const tien = quaDa(clamp(u * 2.8, 0, 1));
  const x1 = x0 + dx * len * tien;
  const y1 = y0 + dy * len * tien;
  // Thân đường đâm dài thẳng liền nét + nhiều nhất 1 net.doanTia làm quầng
  if (net.bat()) {
    net.doanTia(x0, y0, x1, y1, day * 2.1, { el, el2: 'trang', alpha: 0.52 * al });
  }
  gfx.line(1, c, x0, y0, x1, y1, day * 1.5, 0.88 * al);
  gfx.line(1, '#ffffff', x0, y0, x1, y1, Math.max(1.1, day * 0.65), 0.96 * al);
  // Lưỡi liềm ngạnh nhỏ nhô ra ở đầu mũi kích (nét phân biệt với Thương gốc!)
  const hx = x0 + dx * len * tien * 0.84;
  const hy = y0 + dy * len * tien * 0.84;
  const gocNganh = o.mocNguoc ? a + Math.PI * 0.58 : a + Math.PI * 0.42;
  if (net.bat()) {
    net.chem(hx + nx * 8, hy + ny * 8, 22, gocNganh, clamp(u, 0, 1), {
      el,
      el2: 'trang',
      lat: 1,
      cung: 1.9,
      day: 0.24,
      alpha: 0.92 * al,
      tranh: 0,
    });
  } else {
    const gx = hx + nx * 16 - dx * 10;
    const gy = hy + ny * 16 - dy * 10;
    gfx.line(1, c, hx, hy, gx, gy, 3.2, 0.9 * al);
    gfx.line(1, '#ffffff', hx, hy, gx, gy, 1.3, 0.95 * al);
  }
  // Món Kích vẽ tay chạy dọc đường đâm
  veBinhBo('kich', el, (x0 + x1) * 0.5, (y0 + y1) * 0.5, a, Math.min(110, len * 0.85), 0.94 * al, 1);
}

/** Bóng chiến kỳ phất sau lưng chiến tướng hoặc cắm trên chiến trường (liền nét, rõ trên nền tuyết sáng) */
export function veChienKy(x: number, y: number, cao: number, el: ElementId, pha: number, alpha = 1, huong = 1): void {
  if (alpha <= 0.02) {
    return;
  }
  const c = ELEMENTS[el].c;
  const topY = y - cao;
  const rong = cao * 0.78 * huong;
  // Cán cờ thẳng chắc, đầu cán có ngù sáng
  gfx.line(1, '#261c16', x, y, x, topY - 5, 3.4, 0.9 * alpha);
  gfx.line(1, '#f4e6c8', x, y - 2, x, topY - 4, 1.2, 0.85 * alpha);
  gfx.line(1, '#fff6e0', x, topY - 5, x, topY - 9, 2.2, 0.95 * alpha);
  // Lá cờ là vải đặc: lượt đầu trải nền tối liền mảnh, lượt sau phủ màu theo nếp gió, đuôi xẻ nheo
  const n = Math.round(clamp(cao * 0.3, 9, 18));
  const day = (Math.abs(rong) / n) * 2.3;
  for (const luot of [0, 1]) {
    let tx = x;
    let ty = topY + 1;
    let by = topY + cao * 0.5;
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      const g = pha - t * 5.2;
      const px = x + rong * t;
      const giua = topY + cao * (0.25 + 0.04 * t) + Math.sin(g) * cao * 0.085 * t;
      const nua = cao * (0.25 - 0.09 * t);
      const tren = giua - nua;
      const duoi = giua + nua;
      const xe = t > 0.62 ? nua * ((t - 0.62) / 0.38) * 0.92 : 0;
      const mau = luot ? c : '#4a1a1c';
      const a = (luot ? 0.5 + 0.2 * Math.cos(g) : 0.95) * alpha;
      if (xe > 0) {
        gfx.line(1, mau, px, tren, px, giua - xe, day, a);
        gfx.line(1, mau, px, giua + xe, px, duoi, day, a);
      } else {
        gfx.line(1, mau, px, tren, px, duoi, day, a);
      }
      if (luot) {
        gfx.line(1, '#fff0c8', tx, ty, px, tren, 1.4, 0.9 * alpha);
        gfx.line(1, '#2a1014', tx, by, px, duoi, 1.6, 0.85 * alpha);
      }
      tx = px;
      ty = tren;
      by = duoi;
    }
  }
}

/** Vệt lửa bụi trên đường xung phong của Kích */
export function vetLuaBuiKich(x0: number, y0: number, x1: number, y1: number, el: ElementId, l = 0.72): void {
  const c = ELEMENTS[el].c;
  if (net.bat()) {
    const mx = (x0 + x1) * 0.5;
    const my = (y0 + y1) * 0.5;
    net.hat({ x: mx, y: my, el: 'hoa', loai: LoaiHat.TIA_LUA, soLuong: 10, tocDo: 115, co: 3.4, doi: 0.46, bayLen: 36 });
    net.hat({ x: mx, y: my, el: 'bui', loai: LoaiHat.BUI_DA, soLuong: 8, tocDo: 90, co: 3.6, doi: 0.52, bayLen: 26 });
  }
  addFx({
    lay: 0,
    l,
    draw() {
      const k = clamp((l - this.t) / (l * 0.55), 0, 1);
      if (net.bat()) {
        net.doanTia(x0, y0, x1, y1, 8.5, { el: 'hoa', el2: el, alpha: 0.45 * k });
      }
      gfx.line(0, '#3a2418', x0, y0, x1, y1, 6.2, 0.56 * k);
      gfx.line(0, '#ff8642', x0, y0, x1, y1, 2.6, 0.74 * k);
      gfx.line(0, c, x0, y0, x1, y1, 1.3, 0.82 * k);
    },
  });
}

// ===== 4. ĐINH BA: ba vệt song song, sóng cuộn có ngọn bọt (không bầu dục phẳng!), xoáy tròn dưới đất, cột nước xoắn =====

/** Xoáy nước cuộn dưới đất (màu theo linh căn + ngọn bọt trắng, vẽ bằng đường xoắn cuộn, KHÔNG dùng bầu dục phẳng) */
export function veXoayNuoc(x: number, y: number, r: number, rot: number, el: ElementId, k = 1): void {
  if (k <= 0.02) {
    return;
  }
  const c = ELEMENTS[el].c;
  if (net.bat()) {
    net.toiNen(x, y, r * 1.08, 0.32, 0.36 * k);
    // Hai tay sóng cuộn mảnh ngược pha (tranh: 0 để không cháy trắng)
    net.chem(x, y, r * 0.94, rot, 0.3, { el, el2: 'trang', lat: 1, cung: 3.1, day: 0.24, alpha: 0.86 * k, tranh: 0 });
    net.chem(x, y, r * 0.62, rot + Math.PI, 0.3, {
      el: 'trang',
      el2: el,
      lat: 1,
      cung: 2.7,
      day: 0.16,
      alpha: 0.88 * k,
      tranh: 0,
    });
    return;
  }
  // Mức Gọn: 3 cánh xoắn ốc cuộn vào tâm + bọt trắng ở ngọn, không vẽ hình bầu dục phẳng
  for (let i = 0; i < 3; i++) {
    const z0 = rot + (i * TAU) / 3;
    let px = x + Math.cos(z0) * r * 0.25;
    let py = y + Math.sin(z0) * r * 0.16;
    for (let j = 1; j <= 5; j++) {
      const u = j / 5;
      const z = z0 + u * 1.75;
      const rr = r * (0.25 + u * 0.78);
      const bx = x + Math.cos(z) * rr;
      const by = y + Math.sin(z) * rr * 0.66;
      gfx.line(0, j >= 4 ? '#f2fbff' : c, px, py, bx, by, 2.6 - u * 1.1, 0.86 * k);
      px = bx;
      py = by;
    }
  }
}

/** Một lớp sóng nước cuộn có ngọn bọt trắng (dùng cung cuộn mảnh ngược chiều + bọt, không bầu dục phẳng) */
export function songCuonBot(
  x: number,
  y: number,
  r: number,
  a: number,
  u: number,
  el: ElementId,
  o: { cung?: number; alpha?: number; lop?: number } = {},
): void {
  const al = (o.alpha ?? 1) * clamp(1 - u * 0.45, 0, 1);
  if (al <= 0.02) {
    return;
  }
  const c = ELEMENTS[el].c;
  const cung = o.cung ?? 2.1;
  const lop = o.lop ?? 2;
  if (net.bat()) {
    // Thân sóng cuộn màu linh căn (day mảnh, tranh <= 0.18 tránh cháy trắng)
    net.chem(x, y, r, a, clamp(u, 0, 1), {
      el,
      el2: 'thuy',
      cung,
      day: 0.48,
      alpha: 0.82 * al,
      tranh: r >= 34 ? 0.16 : 0.18,
    });
    // Ngọn bọt trắng cuộn ở rìa trước thân sóng
    net.chem(x + Math.cos(a) * 5, y + Math.sin(a) * 5 - 3, r * 1.03, a, clamp(u * 1.05, 0, 1), {
      el: 'trang',
      el2: el,
      cung: cung * 0.88,
      day: 0.18,
      alpha: 0.92 * al,
      tranh: 0,
    });
    if (lop >= 2) {
      net.chem(x - Math.cos(a) * 6, y - Math.sin(a) * 6, r * 0.82, a, clamp(u, 0, 1), {
        el,
        el2: 'trang',
        lat: -1,
        cung: cung * 0.76,
        day: 0.24,
        alpha: 0.68 * al,
        tranh: 0,
      });
    }
    return;
  }
  // Mức Gọn: cung sóng gợn cuộn kèm ngọn bọt trắng
  const segs = 10;
  let px = 0;
  let py = 0;
  for (let i = 0; i <= segs; i++) {
    const f = i / segs;
    const z = a - cung * 0.5 + f * cung;
    const cuon = Math.sin(f * Math.PI * 3) * 4;
    const bx = x + Math.cos(z) * (r + cuon);
    const by = y + Math.sin(z) * (r + cuon) * 0.72;
    if (i > 0) {
      const w = Math.sin(f * Math.PI);
      gfx.line(1, c, px, py, bx, by, Math.max(1.8, 4.4 * w), 0.86 * al);
      gfx.line(1, '#f4fbff', px, py - 3, bx, by - 3, Math.max(1, 1.8 * w), 0.92 * al);
    }
    px = bx;
    py = by;
  }
}

/** Ba vệt đinh ba song song có mũi bọt nước trắng đặc trưng Đinh ba */
export function baVetDinhBa(x0: number, y0: number, a: number, len: number, el: ElementId, alpha = 1, cach = 13): void {
  if (alpha <= 0.02 || len < 8) {
    return;
  }
  const c = ELEMENTS[el].c;
  const dx = Math.cos(a);
  const dy = Math.sin(a);
  const nx = -dy;
  const ny = dx;
  if (net.bat()) {
    net.doanTia(x0, y0, x0 + dx * len, y0 + dy * len, 6.5, { el, el2: 'trang', alpha: 0.42 * alpha });
  }
  for (const s of [-1, 0, 1]) {
    const l = s === 0 ? len : len * 0.88;
    const sx = x0 + nx * s * cach;
    const sy = y0 + ny * s * cach;
    const ex = sx + dx * l;
    const ey = sy + dy * l;
    gfx.line(1, c, sx, sy, ex, ey, s === 0 ? 3.4 : 2.5, 0.88 * alpha);
    gfx.line(1, '#f2fbff', sx, sy, ex, ey, s === 0 ? 1.5 : 1.1, 0.95 * alpha);
  }
  veBinhBo('dinhba', el, x0 + dx * len * 0.45, y0 + dy * len * 0.45, a, Math.min(96, len * 0.78), 0.92 * alpha, 0.95);
}

/** Cột nước xoắn có ngọn bọt ở chiêu bậc cao của Đinh ba */
export function cotNuocXoan(x: number, y: number, r: number, cao: number, u: number, el: ElementId, alpha = 1): void {
  const al = alpha * clamp(1 - u * 0.4, 0, 1);
  if (al <= 0.02) {
    return;
  }
  const c = ELEMENTS[el].c;
  if (net.bat()) {
    net.cot(x, y + 2, r, cao, clamp(u, 0, 1), { el, bienThe: BienTheHe.NUOC, alpha: 0.78 * al, manh: 1.05 });
    veXoayNuoc(x, y, r * 1.1, u * 6, el, 0.88 * al);
    return;
  }
  gfx.line(1, c, x, y, x, y - cao, r * 0.65, 0.68 * al);
  gfx.line(1, '#f4fbff', x, y, x, y - cao, r * 0.25, 0.85 * al);
  veXoayNuoc(x, y, r, u * 6, el, 0.85 * al);
}

// ===== HÌNH KẾT RIÊNG CHO CHIÊU LỚN (g=14, g=18, _h) CỦA BỐN BỘ ĐỢT 4 =====
// Giống chung-3.ts: thu nhỏ quầng nổ chung (nho: 0.2, anh: undefined) để không phủ kín nửa màn hình, mỗi bộ một dáng phân biệt ngay trên ảnh đen trắng!

const KET4: Record<BoKet4, VeKet4> = {
  // Phủ: một đường chẻ đôi thẳng tắp tách sân, cự phủ giáng đứng giữa sân, 4 lưỡi phủ nhỏ tóe hai bên
  phu(x, y, r, el, u, k) {
    const cam = quaDa(clamp(u / 0.16, 0, 1));
    vetBoPhu(x, y - 6, r * 1.25, 0, u, el, { alpha: 0.95 * k, toe: true });
    // Đường chẻ đôi thẳng ngang qua tâm
    const c = ELEMENTS[el].c;
    gfx.line(0, '#140e0a', x - r * 1.05, y, x + r * 1.05, y, 6.2, 0.82 * k);
    gfx.line(0, c, x - r * 1.05, y, x + r * 1.05, y, 2.2, 0.9 * k);
    for (let i = 0; i < 4; i++) {
      const s = i < 2 ? -1 : 1;
      const d = r * (0.36 + (i % 2) * 0.38) * cam;
      const g = s > 0 ? -0.4 + (i % 2) * 0.5 : Math.PI + 0.4 - (i % 2) * 0.5;
      veBinhBo('phu', el, x + s * d, y - 14 - 16 * (1 - cam), g, 48, 0.9 * k, 0.9, s < 0);
    }
    veBinhBo('phu', el, x, y - 34 - 46 * (1 - cam), Math.PI * 0.5, 112, 0.98 * k, 1.05);
  },

  // Côn: đại đĩa côn hoa tròn đều quay mượt + 6 chấm tròn sóng khí đều quanh vành, không một lưỡi sắc nào
  con(x, y, r, el, u, k) {
    const no = quaDa(clamp(u * 1.85, 0, 1));
    diaConHoa(x, y - 8, r * (0.42 + 0.54 * no), u * 7.2, el, { alpha: 0.94 * k, soCay: 3, coCon: r * 1.35 });
    for (let i = 0; i < 6; i++) {
      const g = (i * TAU) / 6 + u * 0.9;
      const d = r * 0.84 * no;
      chamSongCon(x + Math.cos(g) * d, y - 6 + Math.sin(g) * d * 0.68, 22, clamp(u * 1.2, 0, 1), el, 0.88 * k);
    }
  },

  // Kích: 3 bóng chiến kỳ phất sau tâm + mũi đại kích kèm lưỡi ngạnh đâm xuyên thẳng kèm vệt lửa bụi
  kich(x, y, r, el, u, k) {
    const no = quaDa(clamp(u * 2.1, 0, 1));
    for (const s of [-1, 0, 1]) {
      veChienKy(x + s * r * 0.52, y + Math.abs(s) * 10, (s === 0 ? 74 : 56) * no, el, u * 11 + s, 0.92 * k, s < 0 ? -1 : 1);
    }
    damNganhKich(x - r * 0.85, y - 12, 0, r * 1.85, u, el, { alpha: 0.96 * k, day: 4.4, mocNguoc: true });
    gfx.line(0, '#ff8642', x - r * 0.9, y + 4, x + r * 0.9, y + 4, 3.2, 0.74 * k);
  },

  // Đinh ba: 3 cột nước xoắn tam giác + 3 tầng sóng cuộn có ngọn bọt bung ra đồng tâm
  dinhba(x, y, r, el, u, k) {
    const no = quaDa(clamp(u * 1.9, 0, 1));
    for (let i = 0; i < 3; i++) {
      const g = (i * TAU) / 3 - Math.PI * 0.5 + u * 0.8;
      const d = r * 0.56 * no;
      cotNuocXoan(x + Math.cos(g) * d, y + Math.sin(g) * d * 0.66, 22, 92 * no, clamp(u * 1.1, 0, 1), el, 0.9 * k);
      songCuonBot(x, y - 8, r * (0.42 + i * 0.28) * no, g, clamp(u * 1.05, 0, 1), el, {
        cung: 2.3,
        alpha: 0.9 * k,
        lop: 2,
      });
    }
    veBinhBo('dinhba', el, x, y - 34 - 38 * (1 - no), Math.PI * 0.5, 108, 0.96 * k, 1.05);
  },
};

/** Vụ nổ kết của chiêu lớn Đợt 4: sát thương như noLonBo, hình kết riêng từng món, không phủ kín màn hình */
export function noKet4(
  bo: BoKet4,
  x: number,
  y: number,
  r: number,
  el: ElementId,
  co: number,
  o: Parameters<typeof noLonBo>[5] = {},
): Foe[] {
  const trung = noLonBo(x, y, r, el, co, net.bat() ? { ...o, nho: 0.2, anh: undefined } : o);
  if (!net.bat()) {
    return trung;
  }
  const L = 1.15;
  addFx({
    l: L,
    draw() {
      KET4[bo](x, y, r, el, clamp(this.t / L, 0, 1), hien(this.t, L, 0.05, 0.4));
    },
  });
  return trung;
}
