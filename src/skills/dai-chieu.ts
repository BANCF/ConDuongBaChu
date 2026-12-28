// Khuôn dựng đại chiêu Địa, Thiên, Linh cấp (T56 đợt 2, T74): vật khổng lồ giáng xuống, thú linh, vùng trận, pháp tướng, dấu đất, vụ nổ.
// Máy có card đồ họa thì vẽ bằng lớp nét cao và tranh hư ảnh; máy không có thì còn vòng sáng, vụ nổ và binh khí điểm ảnh.
import type { ElementId, Foe, WeaponId } from '../types';
import { elementVerb } from '../combat/element-verbs';
import { boomFx, burstFx, noTrung, ringFx } from '../combat/fx';
import { nutDat } from '../combat/hu-anh';
import { haSangCanh } from '../combat/vfx';
import { playSound } from '../core/audio';
import { hitArea, hitFoe } from '../core/damage';
import { addFx, addSparks, shakeScreen } from '../core/effects';
import { TAU, clamp } from '../core/math';
import { game } from '../core/state';
import { ELEMENTS } from '../data/elements';
import { veAnhNhe } from '../render/hu-anh-nhe';
import { DEPTH_TOP, LoaiHat, OAnh, UNIT, drawSprite, gfx, net, toPxX, toPxY, tenBinh } from '../render/view';
import { foesIn } from './shared';

export type Huong = [x: number, y: number, a: number];
export type KieuDat = 'nut' | 'chay' | 'bang' | 'nuoc' | 'mau' | 'an' | 'dat';

/** Độ rõ của một cảnh dài l giây: hiện dần trong vao giây, tan chậm trong ra giây cuối */
export const hien = (t: number, l: number, vao = 0.16, ra = 0.36) => clamp(t / vao, 0, 1) * clamp((l - t) / ra, 0, 1) ** 1.25;
/** Tuổi của hư ảnh: đứng yên ở nấc rõ nhất, ra giây cuối mới tan rã */
export const tuoi = (t: number, l: number, ra = 0.4) => (t < l - ra ? 0.34 : 0.34 + 0.66 * clamp((t - l + ra) / ra, 0, 1));
export const muot = (u: number) => u * u * (3 - 2 * u);
/** Phóng to có quá đà nhẹ rồi co về 1 (cho hình lớn xuất hiện có lực, không bật đột ngột) */
export const quaDa = (u: number) => {
  const x = clamp(u, 0, 1) - 1;
  return Math.max(0, 1 + 2.7 * x * x * x + 1.7 * x * x);
};
/** Lấy đà chậm đầu nhịp rồi bung nhanh về cuối */
export const bungNhanh = (u: number) => {
  const x = clamp(u, 0, 1);
  return x < 0.32 ? 0.12 * (x / 0.32) ** 2 : 0.12 + 0.88 * (1 - (1 - (x - 0.32) / 0.68) ** 3);
};
const gon = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const KHUNG_CU: Partial<Record<WeaponId, string>> = { kiem: 'fly', dao: 'daoh', thuong: 'spr' };
/** Loại hạt theo linh căn, gọi khi vẽ để tránh đọc LoaiHat lúc nạp mô-đun trong bài kiểm giả lập view */
const hatHe = (el: ElementId): LoaiHat => {
  switch (el) {
    case 'hoa':
    case 'kim':
      return LoaiHat.TIA_LUA;
    case 'bang':
      return LoaiHat.MANH_BANG;
    case 'thuy':
      return LoaiHat.GIOT_NUOC;
    case 'tho':
      return LoaiHat.BUI_DA;
    case 'loi':
      return LoaiHat.SET_CON;
    default:
      return LoaiHat.LA;
  }
};
const DAT_MAC_DINH: Record<ElementId, KieuDat> = {
  hoa: 'chay',
  bang: 'bang',
  thuy: 'nuoc',
  tho: 'dat',
  loi: 'nut',
  kim: 'nut',
  moc: 'nut',
  phong: 'nut',
};

/** Binh khí khổng lồ, mũi chỉ theo góc rot; dai tính bằng đơn vị của cảnh */
export function veBinh(w: WeaponId, el: ElementId, x: number, y: number, rot: number, dai: number, a = 1, quang = 1.3) {
  if (net.hinh(tenBinh(w, el), toPxX(x), toPxY(y), dai * UNIT, rot, { el, alpha: a, quang })) {
    return;
  }
  if (w === 'quyen') {
    veAnh(OAnh.CHUONG_VANG, el, x, y, dai * 0.48, a, { rot, nhuom: 0.16 });
    return;
  }
  drawSprite(KHUNG_CU[w] ?? 'fly', x, y, { r: rot, s: dai / 15, a, d: DEPTH_TOP + 8 });
  gfx.glow(x, y, dai * 0.34, ELEMENTS[el].c, 0.18 * a);
}

export interface TuyChonAnh {
  tuoi?: number;
  rot?: number;
  nhuom?: number;
  sang?: number;
  det?: number;
  lat?: boolean;
  seed?: number;
  /** độ tối lớp lót sau lưng hư ảnh để giữ nét vẽ trên nền sáng (0 tới 0.8) */
  nen?: number;
  el2?: string;
  /** làm mờ dần phần đáy hư ảnh từ 0 tới 0.95 để không đè nhân vật hay cắt vòng chân */
  catDuoi?: number;
}

/** Hư ảnh vẽ tay, giữ nét gốc với nhuom mặc định thấp và lớp nền tối tùy chọn cho nổi khối */
export function veAnh(o: OAnh, el: string, x: number, y: number, r: number, a = 1, q: TuyChonAnh = {}) {
  const c = el in ELEMENTS ? ELEMENTS[el as ElementId].c : '#ffd68a';
  if (net.bat()) {
    if (q.nen && q.nen > 0) {
      net.toiNen(x, y, r * 0.96, q.tuoi ?? 0.34, q.nen * a);
    }
    net.anh(o, x, y, r, q.tuoi ?? 0.34, {
      el,
      el2: q.el2,
      alpha: a,
      nhuom: q.nhuom ?? 0.16,
      sang: q.sang ?? 1.1,
      det: q.det,
      rot: q.rot,
      lat: q.lat,
      seed: q.seed ?? 0.4,
      catDuoi: q.catDuoi,
    });
    return;
  }
  if (veAnhNhe(o, c, x, y, r, a, q)) {
    return;
  }
  gfx.glow(x, y, r * 0.78, c, 0.4 * a);
  gfx.ring(1, c, x, y, r * 0.78, r * 0.78 * (q.det ?? 1), 2.4, 0.8 * a);
}

/** Bóng mềm mờ dần ra mép dưới chân vật nặng (núi, chưởng ấn, vật rơi), tránh hình bầu dục đen cứng */
export function bongMem(x: number, y: number, r: number, a = 0.55, det = 0.52) {
  if (a <= 0.01) {
    return;
  }
  if (net.bat()) {
    net.toiNen(x, y, r, 0.34, a);
    if (a > 0.38) {
      net.toiNen(x, y, r * 0.62, 0.34, a * 0.42);
    }
    return;
  }
  const buoc: [number, number][] = [
    [1, 0.06],
    [0.84, 0.08],
    [0.68, 0.1],
    [0.52, 0.12],
    [0.36, 0.14],
  ];
  for (const [ty, dam] of buoc) {
    gfx.ell(0, '#090604', x, y, r * ty, r * det * ty, dam * a);
  }
}

/** Hư ảnh đặc khối và nặng (núi, ma thần, chưởng ấn, hố đen, trăng, tinh vân): lót nền tối chắc để không mờ như ma */
export function veAnhDac(o: OAnh, el: string, x: number, y: number, r: number, a = 1, q: TuyChonAnh = {}) {
  if (net.bat()) {
    const nen = q.nen ?? 0.62;
    net.toiNen(x, y, r * 0.92, q.tuoi ?? 0.34, nen * a);
  } else {
    bongMem(x, y, r * 0.76, 0.55 * a, q.det ?? 0.72);
  }
  veAnh(o, el, x, y, r, a, { nhuom: 0.08, sang: 1.25, ...q, nen: 0 });
}

/** Thú linh nhìn ngang, đầu quay theo hướng bay. Tranh gốc quay mặt sang trái, riêng phượng sang phải */
export function veThu(o: OAnh, el: ElementId, x: number, y: number, r: number, huong: number, a = 1, nhuom = 0.14, nen = 0.34) {
  const phai = Math.cos(huong) >= 0;
  const rot = clamp(gon(phai ? huong : huong - Math.PI), -0.68, 0.68);
  veAnh(o, el, x, y, r, a, { rot, lat: o === OAnh.PHUONG ? !phai : phai, nhuom, sang: 1.18, nen });
}

/** Trận dưới đất kèm ánh sáng, giữ nét vừa phải để không lấn hình chính */
export function veTran(x: number, y: number, r: number, el: ElementId, k: number, t: number, kieu = 1, a = 0.68) {
  const c = ELEMENTS[el].c;
  if (net.bat()) {
    net.tran(x, y, r, 0.14 + 0.28 * (0.5 + 0.5 * Math.sin(t * 2)), { el, alpha: a * k, kieu, rot: t * 0.45 });
  } else {
    bongMem(x, y, r * 0.94, 0.26 * k, 0.68);
    const dam = Math.max(0.5, a) * k;
    gfx.ring(0, c, x, y, r, r * 0.68, 1.8, 0.62 * dam);
    gfx.ring(0, c, x, y, r * 0.72, r * 0.49, 1.2, 0.42 * dam);
    for (let i = 0; i < 6; i++) {
      const z = (i * TAU) / 6 + t * 0.45;
      gfx.line(
        0,
        c,
        x + Math.cos(z) * r * 0.72,
        y + Math.sin(z) * r * 0.49,
        x + Math.cos(z) * r,
        y + Math.sin(z) * r * 0.68,
        1.4,
        0.48 * dam,
      );
    }
  }
  gfx.light(x, y, r * 1.8, c, 0.52 * k);
}

/** Dấu phản ứng mặt đất còn lại 1,3 tới 1,8 giây rồi tan dần: nứt, cháy, đóng băng, vũng nước, biển máu, dấu chưởng */
export function dauDat(x: number, y: number, R: number, el: ElementId, kieu?: KieuDat, l = 1.6) {
  const loai = kieu ?? DAT_MAC_DINH[el];
  if (loai === 'nut' || loai === 'chay' || loai === 'dat' || loai === 'an') {
    nutDat(x, y, R * 0.9, loai === 'chay' ? 'hoa' : el, l);
  }
  addFx({
    lay: 0,
    l,
    draw() {
      const t = this.t;
      const k = clamp((l - t) / (l * 0.45), 0, 1) ** 1.3;
      const mo = Math.min(1, t * 7);
      if (loai === 'bang') {
        if (net.bat()) {
          net.toiNen(x, y, R * 0.9, 0.34, 0.28 * k);
          net.anh(OAnh.BANG_NO, x, y, R * 0.88 * mo, 0.34 + 0.55 * (t / l), {
            el: 'bang',
            det: 0.64,
            alpha: 0.65 * k,
            nhuom: 0.12,
            sang: 1.1,
          });
          net.khoi(x, y, R * 0.72, t / l, { el: 'bang', alpha: 0.32 * k });
        } else {
          bongMem(x, y, R * 0.82 * mo, 0.28 * k, 0.62);
          for (let i = 0; i < 6; i++) {
            const z = (i * TAU) / 6 + 0.3;
            const d = R * 0.78 * mo;
            gfx.line(0, '#8fe8ff', x, y, x + Math.cos(z) * d, y + Math.sin(z) * d * 0.64, 2, 0.46 * k);
          }
          gfx.ring(0, '#c8f5ff', x, y, R * 0.64 * mo, R * 0.42 * mo, 1.4, 0.36 * k);
        }
      } else if (loai === 'nuoc') {
        if (net.bat()) {
          net.toiNen(x, y, R * 0.95, 0.34, 0.32 * k);
          net.song(x, y, R * (0.4 + 0.75 * ((t * 0.9) % 1)), (t * 0.9) % 1, { el: 'thuy', alpha: 0.58 * k });
        } else {
          bongMem(x, y, R * 0.88 * mo, 0.34 * k, 0.62);
          for (let i = 0; i < 2; i++) {
            const u = (t * 0.85 + i * 0.5) % 1;
            const rr = R * (0.3 + 0.68 * u) * mo;
            gfx.ring(0, '#74d2ff', x, y, rr, rr * 0.64, 1.8, 0.48 * k * (1 - u));
          }
        }
      } else if (loai === 'chay') {
        if (net.bat()) {
          net.toiNen(x, y, R * 0.92, 0.34, 0.42 * k);
          net.khoi(x, y, R * 0.75, t / l, { el: 'hoa', alpha: 0.38 * k });
          net.anh(OAnh.DUNG_NHAM, x, y, R * 0.65 * mo, 0.34 + 0.55 * (t / l), {
            el: 'hoa',
            det: 0.64,
            alpha: 0.52 * k,
            nhuom: 0.1,
            sang: 1.05,
          });
        } else {
          bongMem(x, y, R * 0.88 * mo, 0.48 * k, 0.62);
          gfx.ring(0, '#ff7832', x, y, R * 0.54 * mo, R * 0.35 * mo, 1.6, 0.34 * k);
        }
      } else if (loai === 'mau') {
        bongMem(x, y + 2, R * 1.05 * mo, 0.52 * k, 0.62);
        if (net.bat()) {
          net.khoi(x, y + 2, R * 0.92 * mo, t / l, { el: 'huyet', alpha: 0.44 * k });
          net.song(x, y, R * (0.35 + 0.65 * ((t * 0.8) % 1)), (t * 0.8) % 1, { el: 'huyet', alpha: 0.48 * k });
        } else {
          const u = (t * 0.8) % 1;
          gfx.ring(0, '#b81a38', x, y, R * (0.35 + 0.55 * u) * mo, R * (0.22 + 0.36 * u) * mo, 2, 0.48 * k * (1 - u));
        }
      } else if (loai === 'an') {
        bongMem(x, y + 3, R * 1.18 * mo, 0.68 * k, 0.58);
        bongMem(x, y + 4, R * 0.74 * mo, 0.48 * k, 0.54);
        if (net.bat()) {
          net.khoi(x, y + 4, R * 0.95, t / l, { el: 'bui', alpha: 0.48 * k });
          net.anh(OAnh.CHUONG_AP, x, y + 2, R * 1.08 * mo, 0.34 + 0.52 * (t / l), {
            el,
            det: 0.58,
            alpha: 0.92 * k,
            nhuom: 0.14,
            sang: 1.14,
          });
        } else {
          gfx.ring(0, ELEMENTS[el].c, x, y + 2, R * 0.76 * mo, R * 0.46 * mo, 1.8, 0.48 * k);
        }
      } else if (loai === 'dat') {
        if (net.bat()) {
          net.toiNen(x, y, R * 0.92, 0.34, 0.46 * k);
          net.khoi(x, y, R * 0.88, t / l, { el: 'bui', alpha: 0.55 * k });
        } else {
          bongMem(x, y, R * 0.88 * mo, 0.48 * k, 0.62);
        }
      } else if (net.bat()) {
        net.toiNen(x, y, R * 0.82, 0.34, 0.32 * k);
        net.khoi(x, y, R * 0.7, t / l, { el: 'bui', alpha: 0.34 * k });
      }
    },
  });
}

interface No {
  stun?: number;
  knock?: number;
  hut?: number;
  rung?: number;
  /** khựng hình, giây */
  khung?: number;
  /** bề cao cột sáng, 0 là không có */
  cot?: number;
  tieng?: number;
  /** hư ảnh nở ra ở tâm */
  anh?: OAnh;
  /** độ nhuộm của hư ảnh nổ */
  nhuomAnh?: number;
  nut?: boolean;
  /** kiểu dấu mặt đất sau vụ nổ */
  dat?: KieuDat;
  /** thu nhỏ quầng nổ, cột sáng và hư ảnh (0..1) khi chiêu đã có hình kết riêng; vùng trúng không đổi */
  nho?: number;
  /** đòn thần thông: không để lại ấn, không kích phản ứng */
  noReact?: boolean;
  /** hệ dùng khi tính sát thương (dùng null cho công pháp không phân hệ) */
  hitEl?: ElementId | null;
}
/** Vụ nổ lớn ở tâm chiêu: sát thương, lóe sáng 3 khung lúc trúng, sóng đẩy, mảnh văng và dấu mặt đất */
export function noLon(x: number, y: number, r: number, el: ElementId, co: number, o: No = {}): Foe[] {
  const c = ELEMENTS[el].c;
  const trung = foesIn(x, y, r);
  const dmgEl = o.hitEl !== undefined ? o.hitEl : el;
  hitArea(
    x,
    y,
    r,
    co,
    dmgEl,
    o.noReact
      ? { noReact: 1, stun: o.stun, knockback: o.knock, lifesteal: o.hut }
      : { sk: 1, stun: o.stun, knockback: o.knock, lifesteal: o.hut },
  );
  shakeScreen(o.rung ?? 9);
  game.stop = Math.max(game.stop ?? 0, o.khung ?? 0.05);
  playSound('explosion', o.tieng ?? 0.85, 0.6);
  if (o.nut !== false) {
    dauDat(x, y, r * 0.88, el, o.dat, 1.55);
  }
  if (!net.bat()) {
    boomFx(x, y, r, el);
    ringFx(x, y, r * 1.25, c, 0.35, 0);
    addSparks(x, y, c, 18, 195, { up: 85, g: 300 });
    if (o.anh !== undefined) {
      const L = 0.58;
      addFx({
        l: L,
        draw() {
          const t = this.t;
          const tan = clamp((L - t) / 0.3, 0, 1);
          const s = quaDa(clamp(t / 0.18, 0, 1));
          veAnh(o.anh!, el, x, y - r * 0.24, r * (0.8 + 0.22 * s), 0.82 * tan, {
            tuoi: tuoi(t, L, 0.32),
            nhuom: o.nhuomAnh ?? 0.14,
          });
        },
      });
    }
    return trung;
  }
  const L = 0.88;
  const q = o.nho ?? 1;
  addFx({
    l: L,
    draw() {
      const t = this.t;
      const tan = clamp((L - t) / 0.38, 0, 1);
      net.toiNen(x, y, r * 1.5, t / L, 0.38 * tan * q);
      // lóe sáng sắc 3 khung đầu lúc trúng đòn
      if (t < 0.075) {
        const ch = 1 - t / 0.075;
        net.no(x, y - 6, r * q * (0.75 + 0.45 * (1 - ch)), t / 0.075, { el: 'trang', manh: 1.45, alpha: 0.95 * ch });
        net.song(x, y, r * 1.3, t / 0.075, { el: 'trang', manh: 1.25, alpha: 0.85 * ch });
      }
      if (t < 0.64) {
        net.no(x, y - 6, r * 1.15 * q, t / 0.64, { el, manh: 1.32 });
      }
      if (t > 0.06 && t < 0.56) {
        net.song(x, y, r * 1.65, (t - 0.06) / 0.5, { el, manh: 1.25 });
      }
      if (o.cot && t < 0.82) {
        net.cot(x, y + 4, r * 0.85 * q, o.cot * (0.4 + 0.6 * q), t / 0.82, { el, manh: 1.38 });
      }
      if (o.anh !== undefined) {
        const s = quaDa(clamp(t / 0.22, 0, 1));
        net.anh(o.anh, x, y - r * 0.24, r * q * (0.85 + 0.28 * s), tuoi(t, L, 0.42), {
          el,
          alpha: 0.95 * tan * (0.4 + 0.6 * q),
          nhuom: o.nhuomAnh ?? 0.14,
          sang: 1.25,
        });
      }
      gfx.light(x, y - 10, r * 2.8, c, 1.35 * tan);
    },
  });
  net.hat({ x, y, el, loai: hatHe(el), soLuong: 24, tocDo: 225, co: 4.8, doi: 0.65, bayLen: 120 });
  net.hat({ x, y, el, loai: LoaiHat.DOM, soLuong: 14, tocDo: 95, co: 3.4, doi: 1.05, bayLen: 65, trongLuc: -30 });
  return trung;
}

/** Vật lớn giáng từ trên cao xuống (x, y): giữ trong khung hình, lấy đà chậm trên cao rồi đập mạnh xuống */
export function giang(
  x: number,
  y: number,
  R: number,
  el: ElementId,
  o: { t?: number; h?: number; nghieng?: number; tran?: boolean },
  ve: (x: number, y: number, a: number, u: number) => void,
  cham: () => void,
) {
  const T = o.t ?? 0.45;
  const H = Math.min(o.h ?? 112, 138);
  const c = ELEMENTS[el].c;
  addFx({
    lay: 0,
    l: T,
    draw() {
      const u = clamp(this.t / T, 0, 1);
      const roi = bungNhanh(u);
      bongMem(x, y + 2, R * (0.42 + 0.62 * roi), 0.48 * Math.min(1, u * 3), 0.56);
      if (o.tran !== false) {
        veTran(x, y, R * (0.72 + 0.28 * muot(u)), el, Math.min(1, u * 4.5), this.t, 1, 0.46);
      }
    },
  });
  addFx({
    l: T,
    draw() {
      const u = clamp(this.t / T, 0, 1);
      // lấy đà lơ lửng rõ trong khung hình 32% nhịp đầu, rồi lao nhanh đập xuống
      const roi = bungNhanh(u);
      const z = (1 - roi) * H;
      const X = x - (o.nghieng ?? 0) * z;
      const Y = y - z;
      const a = Math.min(1, u * 5.5);
      if (net.bat() && u > 0.25) {
        net.tia(X - (o.nghieng ?? 0) * 44, Y - 62, 74, R * 0.46, Math.PI / 2 + Math.atan(o.nghieng ?? 0), 0.3, {
          el,
          alpha: 0.55 * a * roi,
        });
      }
      ve(X, Y, a, u);
      gfx.light(X, y, R * 2.1, c, 0.72 * u);
    },
    end: cham,
  });
}

/** Vật bay theo đường cho trước, trúng con nào trên đường thì đánh; mỗi con nhiều nhất toiDa lần, cách nhau nhip giây */
export function bay(
  l: number,
  duong: (u: number) => Huong,
  r: number,
  co: number,
  el: ElementId,
  o: {
    nhip?: number;
    toiDa?: number;
    stun?: number;
    knock?: number;
    hut?: number;
    keo?: boolean;
    noReact?: boolean;
    hitEl?: ElementId | null;
  },
  ve: (x: number, y: number, a: number, k: number, t: number) => void,
  het?: (x: number, y: number, a: number) => void,
) {
  const so = new Map<Foe, [lan: number, luc: number]>();
  const dmgEl = o.hitEl !== undefined ? o.hitEl : el;
  addFx({
    l,
    up() {
      const [x, y, a] = duong(clamp(this.t / l, 0, 1));
      for (const e of foesIn(x, y, r)) {
        const q = so.get(e);
        if (q && (q[0] >= (o.toiDa ?? 1) || this.t - q[1] < (o.nhip ?? 0.28))) {
          continue;
        }
        so.set(e, [(q?.[0] ?? 0) + 1, this.t]);
        hitFoe(
          e,
          co,
          dmgEl,
          o.noReact
            ? { noReact: 1, a, stun: o.stun, knockback: o.knock, lifesteal: o.hut }
            : { sk: 1, a, stun: o.stun, knockback: o.knock, lifesteal: o.hut },
        );
        noTrung(e, 16, el, 0.9);
        if (o.keo && !e.dead && e.k != 'coc' && e.k != 'boss') {
          e.pull = { x: x + Math.cos(a) * 26, y: y + Math.sin(a) * 26, t: 0.2 };
        }
      }
    },
    draw() {
      const [x, y, a] = duong(clamp(this.t / l, 0, 1));
      ve(x, y, a, hien(this.t, l, 0.1, 0.22), this.t);
      gfx.light(x, y, r * 2.8, ELEMENTS[el].c, 0.85);
    },
    end: het && (() => het(...duong(1))),
  });
}

/** Vùng trận tồn tại l giây, n nhịp đánh chia đều; theo thì đi theo người. ve nhận độ rõ và số giây đã qua */
export function vung(
  x: number,
  y: number,
  r: number,
  l: number,
  n: number,
  co: number,
  el: ElementId,
  o: { stun?: number; hut?: number; keo?: boolean; theo?: boolean; lay?: number; noReact?: boolean; hitEl?: ElementId | null },
  ve: (x: number, y: number, k: number, t: number) => void,
  het?: () => void,
) {
  let i = 0;
  const dmgEl = o.hitEl !== undefined ? o.hitEl : el;
  addFx({
    l,
    lay: o.lay ?? 1,
    up() {
      const q = o.theo ? game.p : { x, y };
      if (i < n && this.t >= ((i + 0.5) * l) / n) {
        i++;
        hitArea(
          q.x,
          q.y,
          r,
          co,
          dmgEl,
          o.noReact ? { noReact: 1, stun: o.stun, lifesteal: o.hut } : { sk: 1, stun: o.stun, lifesteal: o.hut },
        );
      }
      if (o.keo) {
        for (const e of foesIn(q.x, q.y, r * 1.35)) {
          if (e.k != 'coc' && e.k != 'boss') {
            e.pull = { x: q.x + Math.cos(e.x) * 9, y: q.y + Math.sin(e.y) * 6, t: 0.14 };
          }
        }
      }
    },
    draw() {
      const q = o.theo ? game.p : { x, y };
      ve(q.x, q.y, hien(this.t, l, 0.2, 0.36), this.t);
    },
    end: het,
  });
}

/** Pháp tướng khổng lồ hiện sau lưng người trong l giây: alpha tối đa 0,85, phóng to quá đà nhẹ, giữ trọn trong khung hình */
export function phapTuong(anh: OAnh, el: ElementId, l: number, co = 64, cao = 50, nhuom = 0.1, nen = 0.48, tran = false) {
  haSangCanh(Math.min(l * 0.85, 2.1));
  playSound('magic_cast', 0.55, 0.6);
  addFx({
    l,
    draw() {
      const p = game.p;
      const k = hien(this.t, l, 0.22, 0.38);
      const phong = quaDa(clamp(this.t / 0.32, 0, 1));
      const y = p.y - cao - 2.5 * Math.sin(this.t * 2.4);
      bongMem(p.x, p.y + 3, 40, 0.36 * k, 0.52);
      veAnh(anh, el, p.x, y, co * (0.45 + 0.55 * phong), 0.84 * k, {
        tuoi: tuoi(this.t, l, 0.4),
        nhuom,
        sang: 1.22,
        nen,
      });
      if (tran) {
        veTran(p.x, p.y, 34, el, k, this.t, 2, 0.45);
      }
      gfx.light(p.x, y, co * 2.4, ELEMENTS[el].c, 0.85 * k);
    },
  });
}

/** Mưa vật rơi quanh (x, y): vật thứ i rơi ở cho(i), chạm đất gây co công trong bán kính r */
export function muaRoi(
  n: number,
  dai: number,
  cho: (i: number) => [x: number, y: number],
  r: number,
  co: number,
  el: ElementId,
  o: {
    t?: number;
    h?: number;
    nghieng?: number;
    no?: number;
    stun?: number;
    tieng?: 'slash' | 'explosion';
    noReact?: boolean;
    hitEl?: ElementId | null;
  },
  ve: (x: number, y: number, a: number, i: number) => void,
) {
  const T = o.t ?? 0.24;
  const H = Math.min(o.h ?? 150, 175);
  const dmgEl = o.hitEl !== undefined ? o.hitEl : el;
  for (let i = 0; i < n; i++) {
    const [x, y] = cho(i);
    const cho0 = (i * dai) / n;
    addFx({
      l: cho0 + T,
      draw() {
        const t = this.t - cho0;
        if (t < 0) {
          return;
        }
        const u = t / T;
        const z = (1 - u * u) * H;
        ve(x - (o.nghieng ?? 0) * z, y - z, Math.min(1, u * 5), i);
        bongMem(x, y + 2, r * 0.62 * u, 0.3 * u, 0.54);
      },
      end() {
        hitArea(x, y, r, co, dmgEl, o.noReact ? { noReact: 1, stun: o.stun } : { sk: 1, stun: o.stun });
        burstFx(x, y - 5, o.no ?? r * 0.75, el);
        if (net.bat()) {
          net.hat({ x, y, el, loai: hatHe(el), soLuong: 5, tocDo: 130, co: 3.6, doi: 0.45, bayLen: 65 });
        }
        if (i % 3 == 0) {
          shakeScreen(3);
          playSound(o.tieng ?? 'slash', 0.9 + (i % 5) * 0.12, 0.3);
        }
      },
    });
  }
}

/** Điểm thứ i trong n điểm rải đều kín hình bầu dục bán kính R (xoắn ốc hướng dương, không cần gieo số) */
export const raiDeu = (x: number, y: number, R: number, i: number, n: number, lech = 0): [number, number] => {
  const r = Math.sqrt((i + 0.5) / n) * R;
  const z = i * 2.39996 + lech;
  return [x + Math.cos(z) * r, y + Math.sin(z) * r * 0.68];
};
/** Điểm thứ i trong n điểm trên vòng bán kính R */
export const vongTron = (x: number, y: number, R: number, i: number, n: number, lech = 0): [number, number] => {
  const z = (i * TAU) / n + lech;
  return [x + Math.cos(z) * R, y + Math.sin(z) * R * 0.68];
};

/** Linh căn của người ra chiêu bộc phát ở nhát cuối, như mọi vũ kỹ khác */
export const ketHe = (el: ElementId, w: WeaponId, x: number, y: number, a: number, r = 44) =>
  elementVerb(el, { t: 'ring', x, y, a, r, w }, foesIn(x, y, r + 14));
