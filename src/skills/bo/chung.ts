// Mảnh ghép vẽ và bảo vệ trần chỉ số dùng chung cho các bộ binh khí riêng (T111, docs/117).
import type { ElementId, Foe, HitOptions } from '../../types';
import { addShield, healHero, hitFoe } from '../../core/damage';
import { addFx } from '../../core/effects';
import { TAU, clamp } from '../../core/math';
import { game } from '../../core/state';
import { ELEMENTS } from '../../data/elements';
import { heroFrame } from '../../render/hero-pose';
import { nguoiNet } from '../../render/nguoi-net';
import { LoaiHat, UNIT, drawSprite, gfx, net, toPxX, toPxY } from '../../render/view';
import { luoiTrangKhuyet, netThuyMac } from '../sach-tan-chung';
import { bongMem, hien, noLon, quaDa, vongTron } from '../dai-chieu';

/** Choáng an toàn cho bộ riêng: tối đa 0,6 giây và không choáng trùm */
export const choangBo = (e: Foe, giay: number): number => (e.k === 'boss' ? 0 : Math.min(0.6, Math.max(0, giay)));

/** Vụ nổ lớn dùng cho bộ riêng: bảo đảm không bao giờ choáng trùm và choáng thường <= 0,6 giây */
export function noLonBo(x: number, y: number, r: number, el: ElementId, co: number, o: Parameters<typeof noLon>[5] = {}): Foe[] {
  const { stun, ...rest } = o ?? {};
  const trung = noLon(x, y, r, el, co, rest);
  if (stun && stun > 0) {
    for (const e of trung) {
      if (!e.dead && e.k !== 'boss') {
        e.stun = Math.max(e.stun, Math.min(0.6, stun));
      }
    }
  }
  return trung;
}

/** Gây sát thương chiêu bộ riêng kèm trần choáng an toàn */
export function danhBo(e: Foe, co: number, el: ElementId, o: HitOptions = {}): void {
  if (e.dead || e.born > 0) {
    return;
  }
  const stun = o.stun ? choangBo(e, o.stun) : undefined;
  hitFoe(e, co, el, { sk: 1, ...o, stun });
}

/** Khiên bộ riêng: tối đa 15% sinh lực */
export function khienBo(phan: number, giay = 4.5): void {
  addShield(game.p.max * Math.min(0.15, Math.max(0, phan)), giay);
}

/** Hồi máu một lần của bộ riêng: tối đa 6% sinh lực */
export function hoiMauBo(phan: number): void {
  healHero(game.p.max * Math.min(0.06, Math.max(0, phan)));
}

/** Tranh vẽ tay của món binh khí (binh-khi.webp, tên là tiền tố mã chiêu), mũi chỉ theo rot; dai tính bằng đơn vị của cảnh */
export function veBinhBo(
  pre: string,
  el: ElementId,
  x: number,
  y: number,
  rot: number,
  dai: number,
  alpha = 1,
  quang = 1,
  lat = false,
): void {
  if (alpha <= 0.02 || net.hinh(pre, toPxX(x), toPxY(y), dai * UNIT, rot, { el, alpha, quang, lat })) {
    return;
  }
  // mức Gọn không có lớp net: chỉ để một quầng sáng đúng chỗ món binh khí
  gfx.glow(x, y, dai * 0.3, ELEMENTS[el].c, 0.3 * alpha);
}

/** Món binh khí vẽ tay vung một nhát: gốc ở (x, y), đi từ a - quet/2 tới a + quet/2, có bóng mờ phía sau rồi tan */
export function vungBinh(pre: string, x: number, y: number, dai: number, a: number, el: ElementId, l = 0.5, quet = 0.9): void {
  const lat = quet < 0;
  addFx({
    l,
    draw() {
      const u = clamp(this.t / l, 0, 1);
      const k = hien(this.t, l, 0.05, l * 0.45);
      const to = dai * (0.5 + 0.5 * quaDa(clamp(u * 3, 0, 1)));
      const goc = (z: number) => a - quet / 2 + quet * (1 - (1 - z) ** 2);
      const g0 = goc(Math.max(0, u - 0.12));
      veBinhBo(pre, el, x + Math.cos(g0) * to * 0.4, y + Math.sin(g0) * to * 0.4, g0, to, 0.26 * k, 0.6, lat);
      const g = goc(u);
      veBinhBo(pre, el, x + Math.cos(g) * to * 0.4, y + Math.sin(g) * to * 0.4, g, to, 0.95 * k, 1, lat);
    },
  });
}

/** Dải gió cong nhiều lớp đặc trưng Phiến: nhiều cung mảnh lệch pha, nét trắng sáng giữa, có lá và bụi cuốn theo */
export function daiGioCong(
  x: number,
  y: number,
  r: number,
  rot: number,
  age: number,
  el: ElementId,
  o: { lat?: number; cung?: number; lop?: number; alpha?: number; el2?: string } = {},
): void {
  const c = ELEMENTS[el].c;
  const lat = o.lat ?? 1;
  const cung = o.cung ?? 2.3;
  const lop = o.lop ?? 3;
  const a = o.alpha ?? 1;
  if (net.bat()) {
    // dải lớn thì lõi trắng nhạt bớt, nếu không sẽ cháy thành một mảng che người
    const loi = r > 50 ? 0.5 : 0.88;
    for (let i = 0; i < lop; i++) {
      const k = 1 - i * 0.16;
      net.chem(x, y, r * k, rot + lat * i * 0.14, clamp(age + i * 0.06, 0, 1), {
        el: i === lop - 1 ? 'trang' : el,
        el2: i === 0 ? (o.el2 ?? 'phong') : el,
        lat,
        cung: cung * (1 - i * 0.08),
        day: i === lop - 1 ? 0.42 : 0.9 - i * 0.18,
        alpha: (i === lop - 1 ? loi : 0.78 - i * 0.12) * a,
      });
    }
    return;
  }
  const segs = 10;
  for (let l = 0; l < lop; l++) {
    const rr = r * (1 - l * 0.16);
    const nua = cung * 0.46;
    let px = 0;
    let py = 0;
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const z = rot + lat * (-nua + u * cung * 0.92 + l * 0.1);
      const bx = x + Math.cos(z) * rr;
      const by = y + Math.sin(z) * rr * 0.74;
      if (i > 0) {
        const w = Math.sin(u * Math.PI);
        const col = l === lop - 1 ? '#f4fbff' : c;
        gfx.line(1, col, px, py, bx, by, Math.max(1, (4.2 - l * 1.1) * w), (0.85 - l * 0.14) * a);
      }
      px = bx;
      py = by;
    }
  }
}

/** Bắn hạt lá và bụi cuốn theo luồng gió của Phiến */
export function hatGio(x: number, y: number, el: ElementId, so = 8, toc = 95): void {
  if (!net.bat()) {
    return;
  }
  net.hat({ x, y, el, loai: LoaiHat.LA, soLuong: so, tocDo: toc, co: 3.4, doi: 0.58, bayLen: 42, trongLuc: -18 });
  net.hat({
    x,
    y,
    el: 'bui',
    loai: LoaiHat.BUI_DA,
    soLuong: Math.max(2, Math.floor(so * 0.45)),
    tocDo: toc * 0.7,
    co: 2.6,
    doi: 0.46,
    bayLen: 26,
  });
}

/** Dây đàn căng sáng rung theo phương vuông góc (đặc trưng Cầm) */
export function veDayDan(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  rung: number,
  el: ElementId,
  alpha = 1,
  day = 2.2,
): void {
  const c = ELEMENTS[el].c;
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy);
  if (len < 3) {
    return;
  }
  const nx = -dy / len;
  const ny = dx / len;
  if (net.bat()) {
    net.doanTia(x0, y0, x1, y1, day * 2.4, { el, alpha: 0.6 * alpha });
  }
  const segs = 8;
  let px = x0;
  let py = y0;
  for (let i = 1; i <= segs; i++) {
    const u = i / segs;
    const off = Math.sin(u * Math.PI) * rung;
    const bx = x0 + dx * u + nx * off;
    const by = y0 + dy * u + ny * off;
    gfx.line(1, c, px, py, bx, by, day * 1.7, 0.7 * alpha);
    gfx.line(1, '#ffffff', px, py, bx, by, Math.max(1, day * 0.7), alpha);
    px = bx;
    py = by;
  }
}

/** Sóng âm cong nhiều vành mảnh có nốt rung đặc trưng Cầm */
export function vanhSongAm(
  x: number,
  y: number,
  r: number,
  rot: number,
  age: number,
  el: ElementId,
  o: { lop?: number; cung?: number; alpha?: number; dot?: number } = {},
): void {
  const c = ELEMENTS[el].c;
  const lop = o.lop ?? 3;
  const cung = o.cung ?? 2.2;
  const a = o.alpha ?? 1;
  const segs = 10;
  for (let l = 0; l < lop; l++) {
    const rr = r * (0.64 + l * 0.22);
    const al = (0.9 - l * 0.16) * a;
    if (net.bat()) {
      net.chem(x, y, rr, rot, clamp(age + l * 0.05, 0, 1), {
        el: l % 2 === 0 ? el : 'trang',
        el2: el,
        cung,
        day: 0.44,
        alpha: al,
      });
    } else {
      let px = 0;
      let py = 0;
      for (let i = 0; i <= segs; i++) {
        const u = i / segs;
        const z = rot - cung * 0.5 + u * cung;
        const bx = x + Math.cos(z) * rr;
        const by = y + Math.sin(z) * rr * 0.74;
        if (i > 0) {
          gfx.line(1, l % 2 === 0 ? c : '#ffffff', px, py, bx, by, l === 0 ? 2.2 : 1.4, al);
        }
        px = bx;
        py = by;
      }
    }
  }
}

/** Chùm tơ trắng mảnh uốn mềm nhiều sợi đặc trưng Phất trần (tuyệt đối không là một dải dày đặc) */
export function chumToMem(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  soSoi: number,
  t: number,
  el: ElementId,
  alpha = 1,
  uon = 8,
): void {
  const c = ELEMENTS[el].c;
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy);
  if (len < 3) {
    return;
  }
  const nx = -dy / len;
  const ny = dx / len;
  if (net.bat()) {
    net.doanTia(x0, y0, x1, y1, 3.2, { el: 'trang', el2: el, alpha: 0.5 * alpha });
  }
  const segs = 7;
  for (let s = 0; s < soSoi; s++) {
    const lech = (s - (soSoi - 1) * 0.5) * 4.2;
    const pha = s * 1.45;
    let px = x0;
    let py = y0;
    const trang = s % 2 === 0;
    for (let i = 1; i <= segs; i++) {
      const u = i / segs;
      const w = Math.sin(u * Math.PI) * (lech + Math.sin(u * Math.PI * 2 + t * 7 + pha) * uon);
      const bx = x0 + dx * u + nx * w;
      const by = y0 + dy * u + ny * w * 0.85;
      gfx.line(1, trang ? '#f8fbff' : c, px, py, bx, by, trang ? 1.5 : 1.3, (trang ? 1 : 0.7) * alpha);
      px = bx;
      py = by;
    }
  }
}

/** Lĩnh vực đổi mặt đất cho các chiêu Thiên (g=14) và Linh (g=18) của bộ riêng: lòng giữa thoáng, viền mọc vật rõ dáng */
export function linhVucBo(
  x: number,
  y: number,
  R: number,
  L: number,
  el: ElementId,
  soVien: number,
  veVien: (vx: number, vy: number, i: number, u: number, k: number, t: number, lang: number) => void,
  tLang = 0.34,
): void {
  const c = ELEMENTS[el].c;
  const diem = Array.from({ length: soVien }, (_, i) => vongTron(x, y, R, i, soVien, 0.25));
  addFx({
    lay: 0,
    l: L,
    draw() {
      const t = this.t;
      const k = hien(t, L, 0.26, 0.4);
      const lang = t > L - tLang ? clamp((t - (L - tLang)) / tLang, 0, 1) : 0;
      const rV = R * (1 - lang * 0.12);
      bongMem(x, y, rV * 1.03, 0.16 * k, 0.66);
      if (net.bat()) {
        net.tran(x, y, rV, 0.16 + 0.22 * (0.5 + 0.5 * Math.sin(t * 1.7)), {
          el,
          alpha: (0.42 + lang * 0.24) * k,
          kieu: 3,
          rot: t * 0.32,
        });
      } else {
        gfx.ring(0, c, x, y, rV, rV * 0.66, 2.2, 0.7 * k);
        gfx.ring(0, '#ffffff', x, y, rV * 0.91, rV * 0.6, 1, 0.45 * k);
      }
      for (let i = 0; i < soVien; i++) {
        const [ox, oy] = diem[i];
        const vx = x + (ox - x) * (1 - lang * 0.12);
        const vy = y + (oy - y) * (1 - lang * 0.12);
        const u = quaDa(clamp((t - i * 0.03) / 0.24, 0, 1));
        if (u > 0.02) {
          veVien(vx, vy, i, u, k, t, lang);
        }
      }
      if (lang > 0.05) {
        for (let i = 0; i < soVien; i += 2) {
          const [ox, oy] = diem[i];
          const gx = ox + (x - ox) * lang;
          const gy = oy + (y - oy) * lang;
          if (net.bat()) {
            net.doanTia(ox, oy - 10, gx, gy - 10, 2.1, { el: 'trang', el2: el, alpha: 0.85 * lang });
          } else {
            gfx.line(1, '#ffffff', ox, oy - 10, gx, gy - 10, 1.6, 0.8 * lang);
          }
        }
      }
      gfx.light(x, y, rV * 1.9, c, (0.42 + lang * 0.4) * k);
    },
  });
}

/** Khởi tạo cung tròn đều quanh một điểm */
export const gocDeu = (i: number, n: number, lech = 0): number => (i * TAU) / n + lech;

/** Vệt gặt của lưỡi hái: một lớp màu linh căn viền tím, không lõi trắng để vệt lớn khỏi cháy thành mảng che người */
export function vetGat(
  x: number,
  y: number,
  r: number,
  rot: number,
  age: number,
  el: ElementId,
  o: { lat?: number; cung?: number; day?: number; alpha?: number } = {},
): void {
  if (!net.bat()) {
    luoiTrangKhuyet(x, y, r, rot, age, el, o);
    return;
  }
  net.chem(x, y, r, rot, age, {
    el,
    el2: 'am',
    lat: o.lat,
    cung: o.cung ?? 2.4,
    day: Math.min(o.day ?? 0.8, 0.8),
    alpha: 0.72 * (o.alpha ?? 1),
    tranh: 0.22,
  });
}

/** Nét mực của lưỡi hái: cung mực sẫm dày, bên trong một nét màu linh căn mảnh. Bỏ lớp trắng của netThuyMac vì tầm lưỡi hái quá rộng */
export function mucGat(
  x: number,
  y: number,
  r: number,
  rot: number,
  age: number,
  el: ElementId,
  o: { lat?: number; cung?: number; day?: number; alpha?: number } = {},
): void {
  if (!net.bat()) {
    netThuyMac(x, y, r, rot, age, el, o);
    return;
  }
  const a = o.alpha ?? 1;
  const cung = o.cung ?? 2.25;
  net.toiNen(x + Math.cos(rot) * r * 0.3, y + Math.sin(rot) * r * 0.3, r * 0.62, age, 0.34 * a);
  net.chem(x, y, r, rot, age, { el: 'am', el2: 'am', lat: o.lat, cung, day: 1.5, alpha: 0.8 * a, tranh: 0 });
  net.chem(x, y, r * 0.94, rot, clamp(age * 1.06, 0, 1), {
    el,
    el2: 'am',
    lat: o.lat,
    cung: cung * 0.9,
    day: 0.55,
    alpha: 0.7 * a,
    tranh: 0.18,
  });
}

/** Ba tới bốn vệt cào song song sắc lẹm rách không khí của Trảo (lõi trắng viền màu linh căn, không cháy trắng) */
export function vetCaoTrao(
  x: number,
  y: number,
  dai: number,
  rot: number,
  age: number,
  el: ElementId,
  o: { so?: number; cong?: number; alpha?: number; day?: number } = {},
): void {
  const c = ELEMENTS[el].c;
  const so = o.so ?? 3;
  const cong = o.cong ?? 1;
  const a = (o.alpha ?? 1) * clamp(1 - age * 0.65, 0, 1);
  const day = o.day ?? 2.4;
  if (a <= 0.02) {
    return;
  }
  const dx = Math.cos(rot);
  const dy = Math.sin(rot);
  const nx = -dy;
  const ny = dx;
  const cach = Math.max(4.5, Math.min(9.5, dai * 0.12));
  if (net.bat()) {
    // mỗi vuốt một lưỡi liềm mảnh dài, xếp đồng tâm như dấu cào thật; bẻ thành nhiều đoạn thẳng thì ra chuỗi hạt
    const lat = cong >= 0 ? 1 : -1;
    const R = dai * 1.05;
    const cx = x + nx * lat * R;
    const cy = y + ny * lat * R;
    const goc = Math.atan2(-ny * lat, -nx * lat);
    for (let s = 0; s < so; s++) {
      const giua = s - (so - 1) * 0.5;
      net.chem(cx, cy, R + giua * cach, goc + giua * 0.05, clamp(age, 0, 1), {
        el,
        el2: 'trang',
        lat,
        cung: 1.12 - Math.abs(giua) * 0.12,
        day: 0.13 * (day / 2.4),
        alpha: Math.min(1, 1.05 * a),
        tranh: 0,
      });
    }
    return;
  }
  const segs = 6;
  for (let s = 0; s < so; s++) {
    const lech = (s - (so - 1) * 0.5) * cach;
    const tiLeDai = 1 - Math.abs(s - (so - 1) * 0.5) * 0.12;
    const len = dai * tiLeDai;
    const bx0 = x - dx * len * 0.46 + nx * lech;
    const by0 = y - dy * len * 0.46 + ny * lech * 0.84;
    let px = bx0;
    let py = by0;
    for (let i = 1; i <= segs; i++) {
      const u = i / segs;
      const vong = Math.sin(u * Math.PI) * cong * len * 0.14;
      const bx = bx0 + dx * len * u + nx * vong;
      const by = by0 + dy * len * u + ny * vong * 0.84;
      const w = Math.sin(u * Math.PI);
      gfx.line(1, c, px, py, bx, by, Math.max(1.2, day * 1.9 * w), 0.88 * a);
      gfx.line(1, '#f7fbff', px, py, bx, by, Math.max(0.8, day * 0.72 * w), 0.94 * a);
      px = bx;
      py = by;
    }
  }
}

/** Tia sáng màu linh căn bắn ra theo hướng cào (thay máu đỏ) */
export function tiaRachTrao(x: number, y: number, el: ElementId, so = 8, toc = 125): void {
  if (!net.bat()) {
    return;
  }
  net.hat({ x, y, el, loai: LoaiHat.TIA_LUA, soLuong: so, tocDo: toc, co: 3.2, doi: 0.46, bayLen: 36 });
  net.hat({
    x,
    y,
    el: 'trang',
    loai: LoaiHat.DOM,
    soLuong: Math.max(2, Math.floor(so * 0.45)),
    tocDo: toc * 0.8,
    co: 2.4,
    doi: 0.36,
    bayLen: 26,
  });
}

/** Vòng kim loại chạm hoa văn có dải sáng tròn kéo theo (đặc trưng Hoàn), tránh mảng đặc hay cháy trắng */
export function vongHoaVan(
  x: number,
  y: number,
  r: number,
  rot: number,
  el: ElementId,
  o: { alpha?: number; det?: number; khia?: number; long?: boolean; duoi?: number } = {},
): void {
  const c = ELEMENTS[el].c;
  const a = o.alpha ?? 1;
  const det = o.det ?? 0.78;
  const khia = o.khia ?? 6;
  if (a <= 0.02) {
    return;
  }
  const rNgoai = r;
  const rTrong = r * 0.72;
  if (net.bat()) {
    // Dải sáng tròn kéo theo dạng mảnh nhẹ (tranh <= 0.2 để không cháy trắng)
    net.chem(x, y, Math.min(rNgoai, 64), rot, 0.28, {
      el,
      el2: 'kim',
      cung: o.duoi ?? 3.4,
      day: 0.56,
      alpha: 0.52 * a,
      tranh: 0.16,
    });
  }
  // Vành kim loại ngoài và trong liền nét
  gfx.ring(1, c, x, y, rNgoai, rNgoai * det, 2.5, 0.88 * a);
  gfx.ring(1, '#f8fbff', x, y, rNgoai * 0.92, rNgoai * 0.92 * det, 1.1, 0.92 * a);
  if (o.long) {
    gfx.ring(1, c, x, y, rTrong, rTrong * det, 1.8, 0.72 * a);
  }
  // Khía hoa văn chạm dọc vành quay theo rot
  for (let i = 0; i < khia; i++) {
    const z = rot + (i * TAU) / khia;
    const x0 = x + Math.cos(z) * rTrong;
    const y0 = y + Math.sin(z) * rTrong * det;
    const x1 = x + Math.cos(z) * (rNgoai + 2.5);
    const y1 = y + Math.sin(z) * (rNgoai + 2.5) * det;
    gfx.line(1, i % 2 === 0 ? '#ffffff' : c, x0, y0, x1, y1, 1.5, 0.82 * a);
  }
}

/** Bánh răng cơ quan phát sáng (đặc trưng Nỏ): vòng răng cưa đều và nan trục xoay theo rot */
export function banhRangNo(x: number, y: number, r: number, rot: number, el: ElementId, alpha = 1, rang = 8, det = 0.72): void {
  if (alpha <= 0.02) {
    return;
  }
  const c = ELEMENTS[el].c;
  gfx.ring(0, c, x, y, r, r * det, 2, 0.85 * alpha);
  gfx.ring(0, '#f5fbff', x, y, r * 0.56, r * 0.56 * det, 1.2, 0.78 * alpha);
  for (let i = 0; i < rang; i++) {
    const z = rot + (i * TAU) / rang;
    const x0 = x + Math.cos(z) * r * 0.86;
    const y0 = y + Math.sin(z) * r * 0.86 * det;
    const x1 = x + Math.cos(z) * (r + 4.5);
    const y1 = y + Math.sin(z) * (r + 4.5) * det;
    gfx.line(0, i % 2 === 0 ? '#ffffff' : c, x0, y0, x1, y1, 2.2, 0.86 * alpha);
    if (i % 2 === 0) {
      const x2 = x + Math.cos(z) * r * 0.56;
      const y2 = y + Math.sin(z) * r * 0.56 * det;
      gfx.line(0, c, x, y, x2, y2, 1.4, 0.72 * alpha);
    }
  }
}

/** Mũi tên nỏ thân thẳng tắp kèm vệt xuyên phá thẳng (khác hẳn tên cong của Cung) */
export function muiTenThang(x0: number, y0: number, x1: number, y1: number, day: number, el: ElementId, alpha = 1): void {
  if (alpha <= 0.02) {
    return;
  }
  const c = ELEMENTS[el].c;
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy);
  if (len < 4) {
    return;
  }
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;
  if (net.bat()) {
    net.doanTia(x0, y0, x1, y1, day * 2.2, { el, alpha: 0.55 * alpha });
  }
  gfx.line(1, c, x0, y0, x1, y1, day * 1.5, 0.9 * alpha);
  gfx.line(1, '#ffffff', x0, y0, x1, y1, Math.max(1, day * 0.65), 0.96 * alpha);
  // Đầu mũi tên sắc nhọn chữ V ở đầu (x1, y1)
  const canh = Math.max(6, day * 3.1);
  const bx = x1 - ux * canh;
  const by = y1 - uy * canh;
  gfx.line(1, '#ffffff', x1, y1, bx + nx * canh * 0.48, by + ny * canh * 0.48, Math.max(1.3, day * 0.8), 0.95 * alpha);
  gfx.line(1, '#ffffff', x1, y1, bx - nx * canh * 0.48, by - ny * canh * 0.48, Math.max(1.3, day * 0.8), 0.95 * alpha);
}

/** Bóng tàn ảnh của chính nhân vật (đặc trưng Phi đao): dáng người tô tối, viền sáng theo hệ, chân đặt ở (x, y) */
export function bongToiVienSang(x: number, y: number, cao: number, el: ElementId, alpha = 1, pha = 0): void {
  if (alpha <= 0.02) {
    return;
  }
  const c = ELEMENTS[el].c;
  const ten = nguoiNet();
  const f = ten ? `${ten}/1/0` : heroFrame(game.p, 1, 0);
  const s = cao / 40;
  const z = 1 + Math.sin(pha) * 0.8;
  const o = { sx: s, sy: s, z, d: 99 + toPxY(y) };
  drawSprite('sh', x, y, { d: 21, a: 0.4 * alpha, sx: 0.5 * s, sy: 0.5 * s });
  for (const lech of [-0.8, 0.8]) {
    drawSprite(f, x + lech, y, { ...o, a: 0.45 * alpha, fill: c, d: o.d - 0.1 });
  }
  drawSprite(f, x, y, { ...o, a: 0.88 * alpha, t: '#56608c' });
  gfx.ring(0, c, x, y, cao * 0.34, cao * 0.17, 1.2, 0.5 * alpha);
}

/** Hàng nhiều phi đao mảnh nhỏ xếp thẳng hàng kèm vệt bóng tối viền sáng */
export function hangDaoManh(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  so: number,
  el: ElementId,
  alpha = 1,
  dai = 16,
): void {
  if (alpha <= 0.02) {
    return;
  }
  const c = ELEMENTS[el].c;
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy);
  if (len < 4) {
    return;
  }
  const a = Math.atan2(dy, dx);
  const ux = dx / len;
  const uy = dy / len;
  // Vệt bóng tối + viền sáng liền nét (nhiều nhất 1 net.doanTia làm quầng)
  gfx.line(1, '#10121c', x0, y0, x1, y1, 4.2, 0.48 * alpha);
  if (net.bat()) {
    net.doanTia(x0, y0, x1, y1, 4.5, { el, alpha: 0.48 * alpha });
  }
  gfx.line(1, c, x0, y0, x1, y1, 1.6, 0.85 * alpha);
  const n = Math.max(1, Math.min(8, so));
  for (let i = 0; i < n; i++) {
    const u = n === 1 ? 0.6 : (i + 0.5) / n;
    const px = x0 + dx * u;
    const py = y0 + dy * u;
    veBinhBo('phidao1', el, px, py, a, dai * 1.3, 0.95 * alpha);
    gfx.line(1, '#ffffff', px - ux * 5, py - uy * 5, px + ux * 7, py + uy * 7, 1.2, 0.92 * alpha);
  }
}
