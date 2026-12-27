// Mảnh ghép đánh, bảo vệ trần chỉ số và hiệu ứng vẽ dùng chung cho 40 ý cảnh vũ kỹ (T105).
import type { ElementId, Foe, HitOptions, Target, WeaponId } from '../types';
import { burstFx } from '../combat/fx';
import { BODY_Y } from '../core/constants';
import { addShield, healHero, hitFoe } from '../core/damage';
import { addFx } from '../core/effects';
import { tonChieu } from '../core/linh-luc';
import { TAU, angleDiff, angleTo, clamp, dist } from '../core/math';
import { heldWeapon, isCommon } from '../core/rules';
import { game, napLinh } from '../core/state';
import { skillCdMul, skillMpMul } from '../core/vu-ky';
import { ELEMENTS } from '../data/elements';
import { SKILLS } from '../data/skills';
import { YC_HE } from '../data/y-canh';
import { gfx, net } from '../render/view';
import { hien, veBinh } from './dai-chieu';
import { luoiTrangKhuyet, tanTro } from './sach-tan-chung';
import { foesIn } from './shared';
import { trongDai } from './tran-phai-chung';

export interface YcCtx {
  k: string;
  el: ElementId;
  c: string;
  a: number;
  T: Target;
  /** 1 Đại thành, 2 Viên mãn */
  muc: 1 | 2;
  /** Vị trí người chơi lúc ra chiêu */
  x0: number;
  y0: number;
  /** Tâm mục tiêu lúc ra chiêu */
  tx: number;
  ty: number;
  /** Vũ khí hợp với chiêu để vẽ binh khí/tàn ảnh */
  w: WeaponId;
}

export type YcRun = (ctx: YcCtx) => void;

/** Vũ khí hiển thị cho chiêu k */
export function binhCuaChieu(k: string): WeaponId {
  if (!isCommon(k)) {
    const p = k.split('_')[0];
    if (p == 'kiem' || p == 'dao' || p == 'thuong' || p == 'quyen' || p == 'cung' || p == 'truong') {
      return p;
    }
  }
  const h = heldWeapon();
  return h == 'tay' ? 'kiem' : h;
}

/** Hệ số sát thương đã khử luc riêng của chiêu và nhân hệ số chuẩn hóa YC_HE */
export function coYc(k: string, goc: number): number {
  const luc = SKILLS[k]?.luc || 1;
  return (goc * (YC_HE[k] ?? 1)) / luc;
}

/** Đánh một mục tiêu bằng ý cảnh: tôn trọng trần choáng 0,5s và không bao giờ choáng trùm */
export function danhYc(e: Foe, co: number, el: ElementId, o: HitOptions = {}) {
  if (e.dead || e.born > 0) {
    return;
  }
  const stun = o.stun ? (e.k == 'boss' ? 0 : Math.min(0.5, o.stun)) : undefined;
  hitFoe(e, co, el, { sk: 1, noReact: 1, ...o, stun });
}

/** Đánh vòng tròn theo luật ý cảnh */
export function vungYc(x: number, y: number, r: number, co: number, el: ElementId, o: HitOptions = {}): Foe[] {
  const ds = foesIn(x, y, r);
  for (const e of ds) {
    danhYc(e, co, el, { a: angleTo({ x, y }, e), ...o });
  }
  return ds;
}

/** Đánh dải thẳng theo luật ý cảnh */
export function daiYc(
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
    danhYc(e, co, el, { a, ...o });
  }
  return ds;
}

/** Đánh hình quạt theo luật ý cảnh */
export function quatYc(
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
      danhYc(e, co, el, { a, ...o });
      ds.push(e);
    }
  }
  return ds;
}

/** Choáng ngắn có trần 0,5 giây và không choáng trùm */
export function choangYc(e: Foe, giay: number) {
  if (e.dead || e.born > 0 || e.k == 'boss') {
    return;
  }
  e.stun = Math.max(e.stun, Math.min(0.5, giay));
}

/** Làm chậm mục tiêu */
export function chamYc(e: Foe, giay: number) {
  if (e.dead || e.born > 0) {
    return;
  }
  e.slow = Math.max(e.slow, giay);
}

/** Phá giáp mục tiêu */
export function phaGiapYc(e: Foe, giay: number) {
  if (e.dead || e.born > 0) {
    return;
  }
  e.sunder = Math.max(e.sunder, giay);
}

/** Kéo nhẹ quái thường về (x, y), không kéo trùm hay cọc */
export function keoYc(e: Foe, x: number, y: number, giay = 0.25) {
  if (e.dead || e.k == 'boss' || e.k == 'coc') {
    return;
  }
  e.pull = { x, y, t: giay };
}

/** Khiên ý cảnh: trần 8% sinh lực */
export function khienYc(phan: number, giay = 3) {
  addShield(game.p.max * Math.min(0.08, phan), giay);
}

/** Hồi sinh lực theo phần trăm máu tối đa */
export function hoiMauYc(phan: number) {
  healHero(game.p.max * clamp(phan, 0, 0.08));
}

/** Hoàn linh lực: trần 20% giá linh lực thực của chiêu */
export function hoiKhiYc(k: string, phan: number) {
  const gia = tonChieu(k) * skillMpMul(k);
  napLinh(gia * Math.min(0.2, phan));
}

/** Giảm hồi chiêu: trần 10% hồi chiêu thực của chiêu */
export function giamHoiYc(k: string, phan: number) {
  const p = game.p;
  const cdGoc = SKILLS[k].cd * (1 - p.cooldownCut) * skillCdMul(k);
  const giam = cdGoc * Math.min(0.1, phan);
  if ((p.cd[k] || 0) > 0) {
    p.cd[k] = Math.max(0.1, p.cd[k] - giam);
  }
}

/** Tăng tốc chạy tạm thời */
export function tocYc(giay: number) {
  game.p.haste = Math.max(game.p.haste, giay);
}

/** Đẩy trượt mượt người chơi (chỉ khi không đang lướt hay bay cột gió) */
export function truotYc(a: number, luc: number) {
  const p = game.p;
  if (p.dash || game.gio) {
    return;
  }
  p.vx += Math.cos(a) * luc;
  p.vy += Math.sin(a) * luc;
}

/** Vẽ tàn ảnh chiến đấu thanh thoát theo linh căn và binh khí, không phủ trắng nhân vật */
export function tanAnhFx(x: number, y: number, a: number, el: ElementId, w: WeaponId, l = 0.48) {
  const c = ELEMENTS[el].c;
  addFx({
    l,
    draw() {
      const u = this.t / l;
      const k = hien(this.t, l, 0.08, 0.24);
      if (net.bat()) {
        net.toiNen(x, y - 6, 17, u, 0.28 * k);
        net.chung('hao', x, y + 4, 17, u, { el, alpha: 0.46 * k });
      } else {
        gfx.ring(0, c, x, y, 16 * (0.8 + 0.3 * u), 11 * (0.8 + 0.3 * u), 1.6, 0.6 * k);
      }
      veBinh(w, el, x + Math.cos(a) * 14, y - BODY_Y + Math.sin(a) * 14, a, 38, 0.85 * k, 1.1);
      luoiTrangKhuyet(x + Math.cos(a) * 16, y - BODY_Y + Math.sin(a) * 16, 28, a, u, el, {
        cung: 1.75,
        day: 1.05,
        alpha: 0.56 * k,
      });
    },
  });
}

/** Vẽ vụ nổ tranh động gọn của hệ kèm tàn tro, không phủ kín màn */
export function tranhNoYc(x: number, y: number, r: number, el: ElementId, l = 0.44) {
  const c = ELEMENTS[el].c;
  if (net.bat()) {
    addFx({
      l,
      draw() {
        const u = this.t / l;
        const k = clamp((l - this.t) / (l * 0.48), 0, 1);
        net.no(x, y - 6, r, u, { el, alpha: 0.74 * k, manh: 0.92, toiNen: 0.28 });
        if (u < 0.75) {
          net.song(x, y, r * 1.15, u / 0.75, { el, alpha: 0.58 * k });
        }
        gfx.light(x, y - 6, r * 1.6, c, 0.48 * k);
      },
    });
    tanTro(x, y - 6, el, 10, 88);
  } else {
    burstFx(x, y - 6, r * 0.85, el, 0.9);
  }
}

/** Vẽ vòng linh thuẫn trong thoáng ôm quanh người bằng tranh chung 'khien', giữ rõ nhân vật */
export function khienFx(el: ElementId, l = 0.65) {
  const c = ELEMENTS[el].c;
  addFx({
    l,
    draw() {
      const p = game.p;
      const u = this.t / l;
      const k = hien(this.t, l, 0.1, 0.28);
      if (net.bat()) {
        net.chung('khien', p.x, p.y - BODY_Y + 2, 21, u, { el, alpha: 0.5 * k });
        net.song(p.x, p.y + 3, 24 + 10 * u, u, { el, alpha: 0.5 * k });
      } else {
        gfx.ring(1, c, p.x, p.y - BODY_Y, 21, 19, 1.8, 0.58 * k);
        gfx.ring(1, '#ffffff', p.x, p.y - BODY_Y, 18, 16, 1, 0.42 * k);
      }
      gfx.light(p.x, p.y - 6, 52, c, 0.34 * k);
    },
  });
}

/** Vẽ vòng trận mảnh làm chậm / giữ chân trên mặt đất, giữ lòng thoáng để không che báo đòn trùm */
export function vongTranYc(x: number, y: number, r: number, el: ElementId, l = 0.9, kieu = 2) {
  const c = ELEMENTS[el].c;
  addFx({
    lay: 0,
    l,
    draw() {
      const u = this.t / l;
      const k = hien(this.t, l, 0.14, 0.32);
      if (net.bat()) {
        net.tran(x, y, r, 0.18 + u * 0.28, { el, alpha: 0.62 * k, kieu, rot: this.t * 0.6 });
      } else {
        gfx.ring(0, c, x, y, r, r * 0.68, 2, 0.68 * k);
        for (let i = 0; i < 6; i++) {
          const z = (i * TAU) / 6 + this.t * 0.6;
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
