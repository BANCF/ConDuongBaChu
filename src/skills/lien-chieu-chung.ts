// Mảnh ghép đánh, bảo vệ trần chỉ số và hiệu ứng hình dùng chung cho 48 cú chốt liên chiêu (T107).
import type { ElementId, Foe, HitOptions, Target, WeaponId } from '../types';
import { burstFx } from '../combat/fx';
import { BODY_Y } from '../core/constants';
import { addShield, hitFoe } from '../core/damage';
import { addFx } from '../core/effects';
import { TAU, angleDiff, angleTo, clamp, dist } from '../core/math';
import { game } from '../core/state';
import { ELEMENTS } from '../data/elements';
import { LC_HE } from '../data/lien-chieu';
import { SKILLS } from '../data/skills';
import { UNIT, gfx, net, toPxX, toPxY } from '../render/view';
import { hien, veBinh } from './dai-chieu';
import { luoiTrangKhuyet, netThuyMac, tanTro } from './sach-tan-chung';
import { foesIn } from './shared';
import { bongBinh, trongDai } from './tran-phai-chung';

export interface LcCtx {
  /** Mã liên chiêu vừa chốt */
  ma: string;
  /** Mã chiêu cuối vừa kích chốt */
  k: string;
  el: ElementId;
  c: string;
  a: number;
  T: Target;
  /** Vị trí người chơi lúc chốt */
  x0: number;
  y0: number;
  /** Vị trí mục tiêu lúc chốt */
  tx: number;
  ty: number;
  /** Vũ khí liên quan (1 phần tử hoặc 2 phần tử với đổi binh) */
  vk: readonly WeaponId[];
}

export type LcRun = (ctx: LcCtx) => void;

/** Hệ số sát thương đã khử luc riêng của chiêu cuối và nhân hệ số chuẩn hóa LC_HE */
export function coLc(ma: string, k: string, goc: number): number {
  const luc = SKILLS[k]?.luc || 1;
  return (goc * (LC_HE[ma] ?? 1)) / luc;
}

/** Đánh một mục tiêu bằng cú chốt: trần choáng 0,6s và không bao giờ choáng trùm */
export function danhLc(e: Foe, co: number, el: ElementId, o: HitOptions = {}) {
  if (e.dead || e.born > 0) {
    return;
  }
  const stun = o.stun ? (e.k == 'boss' ? 0 : Math.min(0.6, o.stun)) : undefined;
  hitFoe(e, co, el, { sk: 1, noReact: 1, ...o, stun });
}

/** Đánh vòng tròn theo luật liên chiêu */
export function vungLc(x: number, y: number, r: number, co: number, el: ElementId, o: HitOptions = {}): Foe[] {
  const ds = foesIn(x, y, r);
  for (const e of ds) {
    danhLc(e, co, el, { a: angleTo({ x, y }, e), ...o });
  }
  return ds;
}

/** Đánh dải thẳng theo luật liên chiêu */
export function daiLc(
  x0: number,
  y0: number,
  a: number,
  len: number,
  half: number,
  co: number,
  el: ElementId,
  o: HitOptions = {},
): Foe[] {
  const ds = trongDai(x0, y0, a, len, half, -8);
  for (const e of ds) {
    danhLc(e, co, el, { a, ...o });
  }
  return ds;
}

/** Đánh hình quạt theo luật liên chiêu */
export function quatLc(
  x0: number,
  y0: number,
  a: number,
  r: number,
  halfArc: number,
  co: number,
  el: ElementId,
  o: HitOptions = {},
): Foe[] {
  const ds: Foe[] = [];
  for (const e of foesIn(x0, y0, r)) {
    if (angleDiff(angleTo({ x: x0, y: y0 }, e), a) <= halfArc || dist({ x: x0, y: y0 }, e) < 26) {
      danhLc(e, co, el, { a, ...o });
      ds.push(e);
    }
  }
  return ds;
}

/** Choáng ngắn trần 0,6 giây, tuyệt đối không choáng trùm */
export function choangLc(e: Foe, giay: number) {
  if (e.dead || e.born > 0 || e.k == 'boss') {
    return;
  }
  e.stun = Math.max(e.stun, Math.min(0.6, giay));
}

/** Làm chậm mục tiêu */
export function chamLc(e: Foe, giay: number) {
  if (e.dead || e.born > 0) {
    return;
  }
  e.slow = Math.max(e.slow, giay);
}

/** Phá giáp mục tiêu */
export function phaGiapLc(e: Foe, giay: number) {
  if (e.dead || e.born > 0) {
    return;
  }
  e.sunder = Math.max(e.sunder, giay);
}

/** Kéo nhẹ quái thường về (x, y), không kéo trùm hay cọc */
export function keoLc(e: Foe, x: number, y: number, giay = 0.28) {
  if (e.dead || e.k == 'boss' || e.k == 'coc') {
    return;
  }
  e.pull = { x, y, t: giay };
}

/** Khiên liên chiêu: trần 8% sinh lực */
export function khienLc(phan: number, giay = 3.2) {
  addShield(game.p.max * Math.min(0.08, phan), giay);
}

/** Vẽ vụ nổ tranh động gọn của hệ kèm tàn tro, giữ một vật sáng duy nhất và không che nhân vật hay trùm */
export function tranhNoLc(x: number, y: number, r: number, el: ElementId, l = 0.46) {
  const c = ELEMENTS[el].c;
  if (net.bat()) {
    addFx({
      l,
      draw() {
        const u = this.t / l;
        const k = clamp((l - this.t) / (l * 0.48), 0, 1);
        net.no(x, y - 6, r, u, { el, alpha: 0.62 * k, manh: 0.84, toiNen: 0.38 });
        if (u < 0.78) {
          net.song(x, y, r * 1.16, u / 0.78, { el, alpha: 0.54 * k });
        }
        gfx.light(x, y - 6, r * 1.35, c, 0.3 * k);
      },
    });
    tanTro(x, y - 6, el, 10, 92);
  } else {
    burstFx(x, y - 6, r * 0.84, el, 0.88);
  }
}

/** Vẽ vòng linh thuẫn trong thoáng ôm quanh người, giữ rõ nhân vật */
export function songKhienLc(el: ElementId, l = 0.65) {
  const c = ELEMENTS[el].c;
  addFx({
    l,
    draw() {
      const p = game.p;
      const u = this.t / l;
      const k = hien(this.t, l, 0.1, 0.28);
      if (net.bat()) {
        net.chung('khien', p.x, p.y - BODY_Y + 2, 22, u, { el, alpha: 0.48 * k });
        net.song(p.x, p.y + 3, 24 + 12 * u, u, { el, alpha: 0.5 * k });
      } else {
        gfx.ring(1, c, p.x, p.y - BODY_Y, 22, 20, 1.8, 0.58 * k);
        gfx.ring(1, '#ffffff', p.x, p.y - BODY_Y, 18, 16, 1, 0.4 * k);
      }
      gfx.light(p.x, p.y - 6, 48, c, 0.3 * k);
    },
  });
}

/** Vẽ vòng trận mảnh dưới đất (lay: 0), giữ lòng thoáng để không che báo đòn trùm */
export function vongTranLc(x: number, y: number, r: number, el: ElementId, l = 0.9, kieu = 2) {
  const c = ELEMENTS[el].c;
  addFx({
    lay: 0,
    l,
    draw() {
      const u = this.t / l;
      const k = hien(this.t, l, 0.12, 0.32);
      if (net.bat()) {
        net.tran(x, y, r, 0.18 + u * 0.28, { el, alpha: 0.62 * k, kieu, rot: this.t * 0.65 });
      } else {
        gfx.ring(0, c, x, y, r, r * 0.68, 2, 0.68 * k);
        for (let i = 0; i < 6; i++) {
          const z = (i * TAU) / 6 + this.t * 0.65;
          gfx.line(
            0,
            '#ffffff',
            x + Math.cos(z) * (r * 0.8),
            y + Math.sin(z) * (r * 0.54),
            x + Math.cos(z) * r,
            y + Math.sin(z) * (r * 0.68),
            1.3,
            0.5 * k,
          );
        }
      }
    },
  });
}

/** Vẽ chữ thập chém thủy mặc hoặc trăng khuyết hai màu giao nhau tại (x, y) */
export function chuThapLc(x: number, y: number, r: number, a: number, el: ElementId, thuyMac = false, l = 0.46) {
  const c = ELEMENTS[el].c;
  addFx({
    l,
    draw() {
      const u = this.t / l;
      const k = clamp((l - this.t) / (l * 0.45), 0, 1);
      const R = r * (0.72 + 0.32 * Math.min(1, u * 3));
      if (net.bat()) {
        net.toiNen(x, y - 6, r * 0.7, u, 0.28 * k);
      }
      if (thuyMac) {
        netThuyMac(x, y - 6, R, a + 0.72, u, el, { lat: 1, cung: 2.25, day: 1.55, alpha: k });
        netThuyMac(x, y - 6, R, a - 0.72, u, el, { lat: -1, cung: 2.25, day: 1.55, alpha: k });
      } else {
        luoiTrangKhuyet(x, y - 6, R, a + 0.72, u, el, { lat: 1, cung: 2.25, day: 1.5, alpha: k });
        luoiTrangKhuyet(x, y - 6, R, a - 0.72, u, el, { lat: -1, cung: 2.25, day: 1.5, alpha: k });
      }
      gfx.light(x, y - 6, r * 1.25, c, 0.3 * k);
    },
  });
}

/** Vẽ pháp khí có sẵn trong tấm binh-khi.webp (tháp, đỉnh, ấn, chuông) */
export function vePhapKhiLc(
  ten: 'thap' | 'dinh' | 'an' | 'chuong',
  el: ElementId,
  x: number,
  y: number,
  dai: number,
  a = 1,
  rot = 0,
) {
  if (net.bat()) {
    net.toiNen(x, y, dai * 0.48, 0.3, 0.34 * a);
  }
  if (net.hinh(ten, toPxX(x), toPxY(y), dai * UNIT, rot, { el, alpha: a, quang: 1.2 })) {
    return;
  }
  gfx.ring(1, ELEMENTS[el].c, x, y, dai * 0.42, dai * 0.42, 2.2, 0.8 * a);
}

/** Vẽ bóng Pháp Trượng riêng biệt (thân trượng có đầu bảo châu và vòng phù văn), không rơi về hình kiếm */
export function veTruongLc(el: ElementId, x: number, y: number, rot: number, dai: number, a = 1) {
  const c = ELEMENTS[el].c;
  const half = dai * 0.48;
  const tx0 = x - Math.cos(rot) * half;
  const ty0 = y - Math.sin(rot) * half;
  const tx1 = x + Math.cos(rot) * half;
  const ty1 = y + Math.sin(rot) * half;
  const nx = -Math.sin(rot);
  const ny = Math.cos(rot);
  if (net.bat()) {
    net.toiNen(x, y, dai * 0.36, 0.3, 0.32 * a);
    net.doanTia(tx0, ty0, tx1, ty1, 3.6, { el: 'am', el2: el, alpha: 0.92 * a });
    net.doanTia(tx0, ty0, tx1, ty1, 1.8, { el: 'trang', el2: el, alpha: 0.9 * a });
    // vòng trăng khuyết ôm lấy bảo châu đầu trượng
    net.chem(tx1, ty1, dai * 0.22, rot, 0.26, { el, el2: 'trang', cung: 3.1, day: 1.15, alpha: 0.94 * a });
    net.cau(tx1, ty1, dai * 0.14, rot, { el: 'trang', el2: el, duoi: 0.7, alpha: 0.96 * a });
    net.song(tx1, ty1, dai * 0.24, 0.3, { el, det: 0.85, alpha: 0.72 * a });
    // hai vòng khuyên đồng gần đầu trượng
    const mx = tx1 - Math.cos(rot) * (dai * 0.22);
    const my = ty1 - Math.sin(rot) * (dai * 0.22);
    net.doanTia(mx - nx * 7, my - ny * 7, mx + nx * 7, my + ny * 7, 2.2, { el: 'kim', el2: 'trang', alpha: 0.9 * a });
    return;
  }
  bongBinh('staff_tich', x, y, rot, dai / 26, a, { t: c });
}

/** Vẽ bóng binh khí đúng loại cho cả 6 vũ khí (trượng dùng hình Pháp Trượng riêng) kèm lớp nền tối nổi nét */
export function veBinhLc(w: WeaponId, el: ElementId, x: number, y: number, rot: number, dai: number, a = 1, quang = 1.25) {
  if (w === 'truong') {
    veTruongLc(el, x, y, rot, dai, a);
    return;
  }
  if (net.bat()) {
    net.toiNen(x, y, dai * 0.34, 0.3, 0.3 * a);
  }
  veBinh(w, el, x, y, rot, dai, a, quang);
}

/** Vẽ song binh khí đối giao nhau cho các liên chiêu đổi binh */
export function songBinhLc(w1: WeaponId, w2: WeaponId, x: number, y: number, a: number, el: ElementId, dai = 62, l = 0.56) {
  addFx({
    l,
    draw() {
      const u = this.t / l;
      const k = hien(this.t, l, 0.08, 0.26);
      const s = 0.82 + 0.26 * Math.min(1, u * 3);
      const off = 22 * (1 - Math.min(1, u * 2.2) * 0.32);
      const nx = -Math.sin(a) * off;
      const ny = Math.cos(a) * off;
      veBinhLc(w1, el, x + nx, y - BODY_Y + ny, a + 0.48 - u * 0.45, dai * s, 0.96 * k, 1.3);
      veBinhLc(w2, el, x - nx, y - BODY_Y - ny, a - 0.48 + u * 0.45, dai * s, 0.96 * k, 1.3);
    },
  });
}
