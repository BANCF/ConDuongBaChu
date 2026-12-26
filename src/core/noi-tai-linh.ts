// Thực thi 18 luật chơi nhỏ của trang bị Linh cấp (T92): tàn ảnh đánh thay, xóa hồi lướt, tụ khí xuyên hàng, huyết tế chuyển linh...
import type { KhuonMoi } from '../data/khuon-moi';
import type { KhuonTrangThai } from '../data/trang-bi';
import { heroFrame, heroPose } from '../render/hero-pose';
import { DEPTH_TOP, drawSprite, gfx, net } from '../render/view';
import type { ElementId, Foe, Point } from '../types';
import { playSound } from './audio';
import { addShield } from './damage';
import { addFx, later } from './effects';
import { nearestFoe } from './foes';
import { quanh, ra, song } from './noi-tai-chung';
import { veKichHoat, veThuyMac, veTrangKhuyet } from './noi-tai-them-ve';
import { game, napLinh } from './state';
import { walkTo } from './world';

/** Bộ hàm dùng chung do noi-tai-them.ts truyền sang để tránh vòng phụ thuộc */
export interface LinhCtx {
  baoCount: WeakMap<Foe, number>;
  datTuKhiXuyen: (v: boolean) => void;
  danhCon: (e: Foe, v: number, tt?: KhuonTrangThai, a?: number) => void;
  danhVung: (x: number, y: number, r: number, v: number, tt?: KhuonTrangThai) => void;
  chayTrangKhuyet: (he: ElementId, he2: ElementId | undefined, v: number, r?: number, tt?: KhuonTrangThai, tam?: Point) => void;
  chayThuyMac: (id: string, he: ElementId, v: number, r?: number, tt?: KhuonTrangThai, tam?: Point, anV?: number) => void;
  chaySetNhanh: (he: ElementId, v: number, n?: number, r?: number, tt?: KhuonTrangThai, e?: Foe) => boolean;
  chayTanTro: (he: ElementId, v: number, r?: number, l?: number, n?: number, tt?: KhuonTrangThai, tam?: Point) => void;
  chayVatDat: (id: string, m: KhuonMoi, v: number, e?: Foe) => void;
}

/** Chạy luật chơi nhỏ cho một món Linh cấp; trả false khi thiếu điều kiện phụ để giữ lại hồi chiêu */
export function chayLuatLinh(ctx: LinhCtx, id: string, m: KhuonMoi, v: number, e?: Foe): boolean | void {
  const p = game.p;
  const luat = m.luat;
  if (!luat) return;

  if (luat === 'tanAnhDanhThay') {
    const { x, y, aim } = p;
    const pose = heroPose(p);
    const fr = heroFrame(p, pose.r, 2);
    for (let i = 0; i < 3; i++) {
      later(0.12 + i * 0.24, () => {
        const q = nearestFoe({ x, y }, 120);
        const rot = q ? Math.atan2(q.y - y, q.x - x) : aim + (i - 1) * 0.45;
        ctx.danhVung(x + Math.cos(rot) * 26, y + Math.sin(rot) * 22, 46, v, m.tt);
        addFx({
          l: 0.32,
          draw() {
            veThuyMac(m.he, x + Math.cos(rot) * 22, y + Math.sin(rot) * 18, 42, rot, this.t / 0.32);
          },
        });
      });
    }
    addFx({
      l: 0.92,
      draw() {
        const k = ra(this.t, 0.92, 10, 4);
        drawSprite(fr, x, y, { fx: pose.fx, a: 0.72 * k, fill: '#1b2434', d: DEPTH_TOP + 2 });
        gfx.ring(0, '#eef7ff', x, y, 22, 14, 1.4, 0.7 * k);
      },
    });
    playSound('slash', 1.35, 0.35);
    return;
  }

  if (luat === 'resetLuot') {
    p.dodgeT = 0;
    ctx.chayTrangKhuyet(m.he, m.he2, v, m.r ?? 64, m.tt);
    return;
  }

  if (luat === 'tuKhiXuyen') {
    ctx.datTuKhiXuyen(false);
    const rot = p.aim;
    const x0 = p.x;
    const y0 = p.y - 10;
    const len = 210;
    const da = new Set<Foe>();
    addFx({
      l: 0.42,
      up() {
        const d = (this.t / 0.42) * len;
        const px = x0 + Math.cos(rot) * d;
        const py = y0 + Math.sin(rot) * d;
        for (const q of quanh({ x: px, y: py + 10 }, 24)) {
          if (!da.has(q)) {
            da.add(q);
            ctx.danhCon(q, v, m.tt, rot);
          }
        }
      },
      draw() {
        const u = this.t / 0.42;
        const px = x0 + Math.cos(rot) * u * len;
        const py = y0 + Math.sin(rot) * u * len;
        veTrangKhuyet(m.he, m.he2, px, py + 8, 36, rot, u);
        if (net.bat()) {
          net.tia(x0, y0, u * len, 14, rot, u, { el: m.he, alpha: 0.85 * (1 - u) });
        }
      },
    });
    playSound('slash', 1.1, 0.35);
    return;
  }

  if (luat === 'songBinhAo') {
    const cx = p.x + Math.cos(p.aim) * 28;
    const cy = p.y + Math.sin(p.aim) * 24;
    ctx.chayTrangKhuyet(m.he, m.he2, v, 58, m.tt, { x: cx, y: cy });
    later(0.16, () => ctx.chayThuyMac(id, m.he, v * 0.85, 58, m.tt, { x: cx, y: cy }));
    return;
  }

  if (luat === 'huyetChuyenLinh') {
    if (p.hp > p.max * 0.25) {
      p.hp = Math.max(1, p.hp - p.max * 0.05);
    }
    napLinh(p.mpMax * 0.25);
    ctx.chayTanTro(m.he, v, 56, 2.0, 3, { dot: 2 }, { x: p.x, y: p.y });
    return;
  }

  if (luat === 'loiXaLinh') {
    p.mp = Math.max(0, p.mp - p.mpMax * 0.08);
    if (!ctx.chaySetNhanh(m.he, v, 4, 175, m.tt, e)) {
      return false;
    }
    later(0.2, () => void ctx.chaySetNhanh(m.he2 ?? m.he, v * 0.65, 3, 155, m.tt, e));
    return;
  }

  if (luat === 'khienVoNo') {
    const sh = p.shieldHp;
    ctx.chayThuyMac(id, m.he, v + (sh > 0 && p.max > 0 ? (sh / p.max) * 2.0 : 0), 76, m.tt, { x: p.x, y: p.y });
    later(0.6, () => addShield(p.max * 0.08, 4));
    return;
  }

  if (luat === 'xichCongChan') {
    if (!ctx.chaySetNhanh(m.he, v, 5, 160, m.tt, e)) {
      return false;
    }
    return;
  }

  if (luat === 'doatHonHoiChieu') {
    for (const k of Object.keys(p.cd)) {
      p.cd[k] = Math.max(0, p.cd[k] * 0.65);
    }
    ctx.chayTrangKhuyet(m.he, m.he2, v, 72, m.tt, { x: p.x, y: p.y });
    return;
  }

  if (luat === 'baBaoKhacAn') {
    const q = e && song(e) ? e : nearestFoe(p, 200);
    if (!q) return false;
    const n = (ctx.baoCount.get(q) ?? 0) + 1;
    if (n < 3) {
      ctx.baoCount.set(q, n);
      addFx({
        l: 0.28,
        draw() {
          veKichHoat('thuyMac', m.he, m.he2, q.x, q.y, n * 1.1, this.t / 0.28);
        },
      });
      return false;
    }
    ctx.baoCount.set(q, 0);
    q.sunder = Math.max(q.sunder, 0.8);
    ctx.chayThuyMac(id, m.he, v, 46, { choang: 0.35 }, q, 0.04);
    return;
  }

  if (luat === 'diHinhLui') {
    const q = nearestFoe(p, 120);
    const away = q ? Math.atan2(p.y - q.y, p.x - q.x) : p.aim + Math.PI;
    const ox = p.x;
    const oy = p.y;
    walkTo(p, p.x + Math.cos(away) * 42, p.y + Math.sin(away) * 42);
    ctx.chayVatDat(id, { ...m, k: 'vatDat', vat: 'cotDa', phe: 'noKich', r: 54, l: 1.4 }, v, { x: ox, y: oy } as Foe);
    return;
  }

  if (luat === 'hoiHuongHaiChieu') {
    const q = e && song(e) ? e : nearestFoe(p, 260);
    if (!q) return false;
    const back = Math.atan2(p.y - q.y, p.x - q.x);
    const sx = q.x - Math.cos(back) * 48;
    const sy = q.y - Math.sin(back) * 38;
    later(0.18, () => ctx.chayTrangKhuyet(m.he, m.he2, v, 52, m.tt, { x: sx, y: sy }));
    return;
  }

  if (luat === 'nghichChuyenTt') {
    const q = e && song(e) ? e : nearestFoe(p, 220);
    if (!q) return false;
    if (q.slow > 0) q.slow = Math.max(q.slow, 2.5);
    if (q.burn > 0) q.burn = Math.max(q.burn, 3.0);
    return ctx.chaySetNhanh(m.he, v, 3, 155, m.tt, q);
  }

  if (luat === 'amDuongGioi') {
    ctx.chayVatDat(id, { ...m, k: 'vatDat', vat: 'tranMuc', phe: 'hoTro', hoTro: 'linh', hoTroV: v, r: 56, l: 4, n: 6 }, 0.08);
    return;
  }

  if (luat === 'hoiThanhNhan') {
    const ds = quanh(p, 240);
    if (!ds.length) return false;
    for (let i = 0; i < 2; i++) {
      const q = ds[i % ds.length];
      later(i * 0.12, () => {
        if (song(q)) {
          ctx.chayTrangKhuyet(m.he, m.he2, v, 44, m.tt, q);
        }
      });
    }
    return;
  }

  if (luat === 'doatMenhGan') {
    const q = e && song(e) ? e : nearestFoe(p, 90);
    if (!q || q.hp / Math.max(1, q.max) > 0.38) return false;
    ctx.chayTrangKhuyet(m.he, m.he2, v, 48, m.tt, q);
    later(0.18, () => {
      if (song(q)) ctx.chayThuyMac(id, m.he, v * 0.8, 48, m.tt, q);
    });
    return;
  }

  if (luat === 'khienHoanh') {
    addShield(p.max * 0.09, 4);
    ctx.chayTrangKhuyet(m.he, m.he2, v, 58, m.tt);
  }
}
