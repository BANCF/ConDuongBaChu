// Phần chung cho 24 thần thông hai thức (T110): đặt vật sống trên sân, dò việc người chơi làm, bung thức hai, tự dọn sạch.
import type { ElementId, Foe, HitOptions } from '../types';
import { burstFx, ringFx } from '../combat/fx';
import { playSound } from '../core/audio';
import { addShield, healHero } from '../core/damage';
import { addFx } from '../core/effects';
import { on } from '../core/events';
import { TAU, angleDiff, angleTo, clamp, dist } from '../core/math';
import { game } from '../core/state';
import { world } from '../core/world';
import { ELEMENTS } from '../data/elements';
import { gfx, net } from '../render/view';
import { bay } from './dai-chieu';
import { luoiTrangKhuyet, tanTro } from './sach-tan-chung';
import { foesIn } from './shared';
import { hurt } from './than-thong-chung';
import { trongDai } from './tran-phai-chung';

/** Bảy loại việc người chơi phải làm với vật để lại trên sân để bung thức hai */
export type ViecHaiThuc = 'luot_qua' | 'danh_trung' | 'dung_trong' | 'du_quai' | 'doi_vu_khi' | 'chieu_qua' | 'roi_xa';

/** Trần số vật thần thông hai thức cùng tồn tại trên sân */
export const MAX_VAT_HAI_THUC = 2;

export interface VatHaiThuc {
  id: string;
  x: number;
  y: number;
  r: number;
  el: ElementId;
  viec: ViecHaiThuc;
  /** thời gian đã sống và tổng thời gian sống (giây) */
  t: number;
  l: number;
  /** ngưỡng kích (giây đứng trong, khoảng cách rời xa, hoặc số quái cần dụ vào) */
  can: number;
  /** tiến độ 0..1 để vẽ vòng báo nhịp cho người chơi */
  tienDo: number;
  daBung: boolean;
  daTan: boolean;
  huy(): void;
}

export interface DatVatOpts {
  id: string;
  x: number;
  y: number;
  r: number;
  l: number;
  el: ElementId;
  viec: ViecHaiThuc;
  /** mặc định: dung_trong 1s, roi_xa 95, du_quai 1 con */
  can?: number;
  ve(vat: VatHaiThuc, k: number, nhip: number, sapHet: number): void;
  bung(vat: VatHaiThuc): void;
  tan?(vat: VatHaiThuc): void;
}

interface KhoVat {
  of: unknown;
  zone: string | null;
  ds: VatHaiThuc[];
  bungN: Record<string, number>;
  tanN: Record<string, number>;
}

let kho: KhoVat = { of: null, zone: null, ds: [], bungN: {}, tanN: {} };

function layKho(): KhoVat {
  const z = world.zone?.id ?? null;
  if (kho.of !== game || kho.zone !== z) {
    for (const v of kho.ds) {
      v.huy();
    }
    kho = { of: game, zone: z, ds: [], bungN: {}, tanN: {} };
  }
  return kho;
}

/** Xóa sạch mọi vật đang chờ trên sân, không bung thức hai */
export function donVatHaiThuc(): void {
  const ds = [...kho.ds];
  kho.ds = [];
  for (const v of ds) {
    v.huy();
  }
}

on('zone', donVatHaiThuc);
on('guc', donVatHaiThuc);

/** Danh sách vật hai thức đang sống trên sân */
export function vatHaiThuc(): readonly VatHaiThuc[] {
  return layKho().ds;
}

/** Thống kê số lần bung thức hai và số lần tự tan trong ván, dùng cho bài kiểm */
export function demHaiThuc() {
  const k = layKho();
  return { bung: k.bungN, tan: k.tanN };
}

/** Đánh một mục tiêu theo luật hai thức: choáng tối đa 0,6 giây và không bao giờ choáng trùm */
export function danhHt(e: Foe, v: number, el: ElementId | null, o: HitOptions = {}): void {
  if (e.dead || e.born > 0) {
    return;
  }
  const stun = o.stun ? (e.k == 'boss' ? 0 : Math.min(0.6, o.stun)) : undefined;
  hurt(e, v, el, { ...o, stun });
}

/** Đánh mọi quái trong vòng tròn theo luật hai thức */
export function vungHt(x: number, y: number, r: number, v: number, el: ElementId | null, o: HitOptions = {}): Foe[] {
  const ds = foesIn(x, y, r);
  for (const e of ds) {
    danhHt(e, v, el, { a: angleTo({ x, y }, e), ...o });
  }
  return ds;
}

/** Khiên hai thức: trần 15% sinh lực tối đa */
export function khienHt(phan: number, giay = 5): void {
  addShield(game.p.max * Math.min(0.15, phan), giay);
}

/** Hồi máu hai thức: trần 5% sinh lực tối đa */
export function hoiMauHt(phan: number): void {
  healHero(game.p.max * clamp(phan, 0, 0.05));
}

/** Gọn cú pháp thêm hiệu ứng chỉ có hàm vẽ */
export const fxHt = (l: number, draw: (t: number, u: number) => void) =>
  addFx({
    l,
    draw() {
      draw(this.t, this.t / l);
    },
  });

/** Vẽ vòng sóng xung kích lớp nét cao hoặc vòng dự phòng */
export function veSongHt(x: number, y: number, r: number, u: number, el: ElementId, manh: number, a: number, el2?: string) {
  if (net.bat()) {
    net.song(x, y, r, u, { el: el2 ?? el, el2: el, manh, alpha: a });
  } else {
    gfx.ring(1, el2 == 'trang' ? '#ffffff' : ELEMENTS[el].c, x, y, r, r * 0.68, 3, a);
  }
}

/** Vẽ khung đa giác khép kín từ danh sách đỉnh */
export function veKhungHt(lay: 0 | 1, col: string, pts: readonly [number, number][], lw: number, a: number, dy = 0) {
  for (let i = 0; i < pts.length; i++) {
    const [ax, ay] = pts[i];
    const [bx, by] = pts[(i + 1) % pts.length];
    gfx.line(lay, col, ax, ay + dy, bx, by + dy, lw, a);
  }
}

/** Đánh diện rộng kèm bùng hạt trên từng quái trúng đòn */
export function danhBungHt(
  x: number,
  y: number,
  r: number,
  v: number,
  el: ElementId,
  o: HitOptions = {},
  sau?: (e: Foe) => void,
  hat = 20,
): Foe[] {
  const ds = vungHt(x, y, r, v, el, o);
  for (const e of ds) {
    sau?.(e);
    burstFx(e.x, e.y - 10, hat, el, hat > 20 ? 1 : 0.94);
  }
  return ds;
}

/** Đánh dải dọc theo hướng dir kết hợp vùng quanh vật, mỗi quái chịu đòn một lần */
export function danhDaiHt(
  vat: VatHaiThuc,
  dir: number,
  dai: number,
  rong: number,
  rTron: number,
  v: number,
  el: ElementId,
  o: HitOptions,
  sau?: (e: Foe) => void,
  them: Foe[] = [],
): void {
  const da = new Set<Foe>();
  const ox = Math.cos(dir) * 20;
  const oy = Math.sin(dir) * 20;
  for (const f of [...trongDai(vat.x - ox, vat.y - oy, dir, dai, rong, 0), ...foesIn(vat.x, vat.y, rTron), ...them]) {
    if (!da.has(f)) {
      da.add(f);
      danhHt(f, v, el, { a: dir, ...o });
      sau?.(f);
      burstFx(f.x, f.y - 10, 13, el, 0.9);
    }
  }
}

/** Phóng tỏa so lưỡi trăng khuyết ra xung quanh vật */
export function toaTrangHt(vat: VatHaiThuc, so: number, xa: number, v: number, el: ElementId): void {
  for (let i = 0; i < so; i++) {
    const z = (i * TAU) / so + 0.16;
    bay(
      0.5,
      (u) => [vat.x + Math.cos(z) * xa * u, vat.y + Math.sin(z) * xa * 0.72 * u, z],
      26,
      v,
      el,
      { noReact: true, toiDa: 1 },
      (X, Y, r, k) => luoiTrangKhuyet(X, Y - 12, 28, r, 0.26, el, { el2: 'trang', cung: 2, day: 1.35, alpha: k }),
    );
  }
}

/** Chọn điểm đặt vật lệch khỏi đám quái để người chơi phải chủ động dụ quái vào */
export function diemLech(x: number, y: number, a: number, khoang = 64): { x: number; y: number } {
  const goc = [a + Math.PI * 0.52, a - Math.PI * 0.52, a + Math.PI, a];
  for (const g of goc) {
    const cx = clamp(x + Math.cos(g) * khoang, 56, Math.max(80, world.w - 56));
    const cy = clamp(y + Math.sin(g) * khoang, 84, Math.max(100, world.h - 48));
    if (!foesIn(cx, cy, 44).length) {
      return { x: cx, y: cy };
    }
  }
  return {
    x: clamp(x + Math.cos(a + Math.PI * 0.5) * khoang, 56, Math.max(80, world.w - 56)),
    y: clamp(y + Math.sin(a + Math.PI * 0.5) * khoang, 84, Math.max(100, world.h - 48)),
  };
}

/** Khoảng cách từ điểm (px, py) tới đoạn thẳng (x0, y0)-(x1, y1) */
function cachDoan(px: number, py: number, x0: number, y0: number, x1: number, y1: number): number {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len2 = dx * dx + dy * dy;
  if (len2 < 0.001) {
    return Math.hypot(px - x0, py - y0);
  }
  const u = clamp(((px - x0) * dx + (py - y0) * dy) / len2, 0, 1);
  return Math.hypot(px - (x0 + dx * u), py - (y0 + dy * u));
}

/** Hiệu ứng tan nhẹ khi vật hết giờ mà người chơi không kích hoạt, tự hết trong 0,34 giây */
function tanMacDinh(vat: VatHaiThuc): void {
  const c = ELEMENTS[vat.el].c;
  const L = 0.34;
  addFx({
    l: L,
    draw() {
      const u = this.t / L;
      const k = 1 - u;
      if (net.bat()) {
        net.khoi(vat.x, vat.y - 8, vat.r * (0.7 + 0.3 * u), u, { el: vat.el, alpha: 0.42 * k });
      } else {
        gfx.ring(0, c, vat.x, vat.y, vat.r * (0.85 - 0.3 * u), vat.r * 0.68 * (0.85 - 0.3 * u), 1.4, 0.45 * k);
      }
    },
  });
  tanTro(vat.x, vat.y - 8, vat.el, 6, 48);
}

/** Vẽ vòng nền mảnh dưới vật: có nhịp sáng, vòng tiến độ và nhạt dần ở giây cuối */
function veNenVat(vat: VatHaiThuc, k: number, nhip: number, sapHet: number): void {
  const c = ELEMENTS[vat.el].c;
  const nhap = sapHet > 0 ? 0.55 + 0.45 * Math.sin(vat.t * 18) : 0.8 + 0.2 * nhip;
  const a = k * nhap;
  const r = vat.r * (0.96 + 0.04 * nhip);
  if (net.bat()) {
    net.tran(vat.x, vat.y, r, 0.16 + 0.2 * nhip, {
      el: vat.el,
      alpha: 0.38 * a,
      kieu: vat.viec == 'dung_trong' || vat.viec == 'du_quai' ? 2 : 1,
      rot: vat.t * 0.55,
    });
    if (vat.tienDo > 0.03) {
      net.song(vat.x, vat.y, r * (0.3 + 0.7 * vat.tienDo), 0.32, {
        el: 'trang',
        el2: vat.el,
        alpha: 0.72 * k,
        manh: 1.05,
      });
    }
  } else {
    gfx.ring(0, c, vat.x, vat.y, r, r * 0.68, 1.8, 0.52 * a);
    gfx.ring(0, '#ffffff', vat.x, vat.y, r * 0.88, r * 0.6, 1, 0.32 * a);
    if (vat.tienDo > 0.03) {
      const rr = r * (0.25 + 0.75 * vat.tienDo);
      gfx.ring(0, '#ffffff', vat.x, vat.y, rr, rr * 0.68, 1.8, 0.72 * k);
    }
  }
  // bốn dấu chỉ hướng nhẹ ở mép vòng để nhìn là biết vật đang chờ tương tác
  for (let i = 0; i < 4; i++) {
    const z = (i * TAU) / 4 + vat.t * 0.7;
    const x1 = vat.x + Math.cos(z) * (r * 0.84);
    const y1 = vat.y + Math.sin(z) * (r * 0.57);
    const x2 = vat.x + Math.cos(z) * (r * 1.02);
    const y2 = vat.y + Math.sin(z) * (r * 0.69);
    gfx.line(0, i % 2 ? c : '#ffffff', x1, y1, x2, y2, 1.4, 0.58 * a);
  }
  gfx.light(vat.x, vat.y - 6, r * 1.65, c, 0.42 * a);
}

/** Đặt một vật thần thông hai thức xuống sân, tự quản lý vòng đời, dò việc người chơi làm và dọn sạch */
export function datVatHaiThuc(opts: DatVatOpts): VatHaiThuc {
  const k = layKho();
  // Trần 2 vật cùng lúc trên sân: có hơn thì cho vật cũ nhất tan ngay, không bung thức hai
  while (k.ds.length >= MAX_VAT_HAI_THUC) {
    const cu = k.ds.shift()!;
    cu.daTan = true;
    k.tanN[cu.id] = (k.tanN[cu.id] ?? 0) + 1;
    cu.huy();
    tanMacDinh(cu);
  }

  const ownGame = game;
  const ownZone = world.zone?.id ?? null;
  const p0 = game.p;
  const x = clamp(opts.x, 48, Math.max(80, world.w - 48));
  const y = clamp(opts.y, 76, Math.max(100, world.h - 40));
  const can = opts.can ?? (opts.viec == 'dung_trong' ? 1 : opts.viec == 'roi_xa' ? 95 : opts.viec == 'du_quai' ? 1 : 0);

  let song = true;
  let px = p0.x;
  let py = p0.y;
  let prevSwing = p0.swing;
  let w0 = p0.weaponIdx;
  let casts0 = game.casts ?? 0;
  let khoaLuot = !!p0.dash;
  let tich = 0;

  const vat: VatHaiThuc = {
    id: opts.id,
    x,
    y,
    r: opts.r,
    el: opts.el,
    viec: opts.viec,
    t: 0,
    l: clamp(opts.l, 3, 5),
    can,
    tienDo: 0,
    daBung: false,
    daTan: false,
    huy() {
      song = false;
      fx.l = 0;
    },
  };

  const xoaKhoiKho = () => {
    const idx = k.ds.indexOf(vat);
    if (idx >= 0) {
      k.ds.splice(idx, 1);
    }
  };

  const kichBung = () => {
    if (!song) {
      return;
    }
    song = false;
    vat.daBung = true;
    vat.tienDo = 1;
    fx.l = 0;
    xoaKhoiKho();
    k.bungN[vat.id] = (k.bungN[vat.id] ?? 0) + 1;
    ringFx(vat.x, vat.y, vat.r * 1.15, ELEMENTS[vat.el].c, 0.34, 0);
    burstFx(vat.x, vat.y - 10, 22, vat.el, 0.9);
    playSound('unlock', 1.25, 0.42);
    opts.bung(vat);
  };

  const fx = addFx({
    l: vat.l,
    up(dt: number) {
      if (!song) {
        this.l = 0;
        return;
      }
      if (
        game !== ownGame ||
        (world.zone?.id ?? null) !== ownZone ||
        game.mode != 'world' ||
        game.over ||
        game.p.dead ||
        game.p.hp <= 0
      ) {
        song = false;
        this.l = 0;
        xoaKhoiKho();
        return;
      }

      vat.t = this.t;
      const p = game.p;
      const d = dist(p, vat);

      if (vat.viec == 'luot_qua') {
        if (khoaLuot) {
          if (!p.dash) {
            khoaLuot = false;
          }
        } else if (vat.t >= 0.08 && (p.dash || p.after > 0.36)) {
          if (cachDoan(vat.x, vat.y, px, py, p.x, p.y) <= vat.r + 14 || d <= vat.r + 12) {
            kichBung();
            return;
          }
        }
      } else if (vat.viec == 'danh_trung') {
        if (vat.t >= 0.08) {
          const vuaVung = !!p.swing && p.swing !== prevSwing;
          const ganHoacHuong = d <= vat.r + 42 || (d <= 145 && angleDiff(p.aim, angleTo(p, vat)) <= 0.9);
          if (vuaVung && ganHoacHuong) {
            kichBung();
            return;
          }
          for (const s of game.shots) {
            if (!s.foe && dist(s, vat) <= vat.r + 16) {
              kichBung();
              return;
            }
          }
        }
      } else if (vat.viec == 'dung_trong') {
        if (d <= vat.r + 8) {
          tich += dt;
          vat.tienDo = clamp(tich / Math.max(0.2, vat.can), 0, 1);
          if (tich >= vat.can) {
            kichBung();
            return;
          }
        } else if (tich > 0) {
          tich = Math.max(0, tich - dt * 0.5);
          vat.tienDo = clamp(tich / Math.max(0.2, vat.can), 0, 1);
        }
      } else if (vat.viec == 'du_quai') {
        if (vat.t >= 0.35) {
          const so = foesIn(vat.x, vat.y, vat.r + 6).length;
          vat.tienDo = clamp(so / Math.max(1, vat.can), 0, 1);
          if (so >= vat.can) {
            kichBung();
            return;
          }
        }
      } else if (vat.viec == 'doi_vu_khi') {
        if (p.weaponIdx !== w0) {
          w0 = p.weaponIdx;
          if (d <= vat.r + 52) {
            kichBung();
            return;
          }
        }
      } else if (vat.viec == 'chieu_qua') {
        const cur = game.casts ?? 0;
        if (cur > casts0) {
          casts0 = cur;
          if (vat.t >= 0.08 && d <= 155) {
            const dx = vat.x - p.x;
            const dy = vat.y - p.y;
            const ca = Math.cos(p.aim);
            const sa = Math.sin(p.aim);
            const doc = dx * ca + dy * sa;
            const ngang = Math.abs(-dx * sa + dy * ca);
            if (d <= vat.r + 28 || (doc >= -14 && ngang <= vat.r + 38)) {
              kichBung();
              return;
            }
          }
        }
      } else if (vat.viec == 'roi_xa') {
        vat.tienDo = clamp(d / Math.max(40, vat.can), 0, 1);
        if (vat.t >= 0.2 && d >= vat.can) {
          kichBung();
          return;
        }
      }

      px = p.x;
      py = p.y;
      prevSwing = p.swing;
    },
    draw() {
      if (!song) {
        return;
      }
      const con = vat.l - this.t;
      const sapHet = con < 1.05 ? clamp(1 - con / 1.05, 0, 1) : 0;
      const k = clamp(this.t / 0.18, 0, 1) * clamp(con / 0.9, 0.22, 1);
      const nhip = 0.5 + 0.5 * Math.sin(this.t * (sapHet > 0 ? 14 : 4.2));
      veNenVat(vat, k, nhip, sapHet);
      opts.ve(vat, k, nhip, sapHet);
    },
    end() {
      if (!song) {
        return;
      }
      song = false;
      vat.daTan = true;
      xoaKhoiKho();
      k.tanN[vat.id] = (k.tanN[vat.id] ?? 0) + 1;
      if (opts.tan) {
        opts.tan(vat);
      } else {
        tanMacDinh(vat);
      }
    },
  });

  k.ds.push(vat);
  return vat;
}
