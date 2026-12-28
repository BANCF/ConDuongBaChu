// Khí ấn Hồn Ngân của bộ Liêm (T111, docs/117): bám sau lưng quái, trúng rìa lưỡi khắc thêm, chiêu gặt thu về chém dọc đường và hồi máu.
import type { ElementId, Foe, Seal } from '../types';
import { burstFx, ringFx } from './fx';
import { addSeal, sealsOf, spendSeals } from './seals';
import { playSound } from '../core/audio';
import { BODY_Y } from '../core/constants';
import { healHero, hitFoe } from '../core/damage';
import { addFx } from '../core/effects';
import { angleTo, clamp, dist } from '../core/math';
import { game } from '../core/state';
import { ELEMENTS } from '../data/elements';
import { LoaiHat, gfx, net } from '../render/view';

let liemGame: unknown = null;
let liemStats = { soKhacRia: 0, soGat: 0, soGatYeu: 0 };

function damBaoVan(): void {
  if (liemGame !== game) {
    liemGame = game;
    liemStats = { soKhacRia: 0, soGat: 0, soGatYeu: 0 };
  }
}

/** Số liệu theo dõi của bộ Liêm cho bài kiểm luật */
export function liemThongKe(): Readonly<{ soKhacRia: number; soGat: number; soGatYeu: number }> {
  damBaoVan();
  return liemStats;
}

/** Kiểm tra quái e đang mang Hồn Ngân không */
export function coHonNgan(e: Foe): boolean {
  return game.seals.some((o) => o.w === 'liem' && o.e === e && o.t > 0);
}

/** Quái e đang ở dưới 30% sinh lực (ngưỡng gặt mạnh của Liêm) */
export const duoiNguongGat = (e: Foe): boolean => !e.dead && e.max > 0 && e.hp / e.max <= 0.3;

/** Hệ số thưởng khi gặt quái dưới 30% máu: quái thường +45%, trùm chỉ +15% (không giết ngay) */
export const heSoGatYeu = (e: Foe): number => (duoiNguongGat(e) ? (e.k === 'boss' ? 1.15 : 1.45) : 1);

/** Khắc thêm Hồn Ngân lên quái e khi trúng ở rìa lưỡi */
export function khacHonRia(e: Foe): void {
  damBaoVan();
  if (e.dead || e.born > 0) {
    return;
  }
  addSeal('liem', e.x, e.y, { e });
  liemStats.soKhacRia++;
}

/** Tìm mọi quái nằm dọc đoạn thẳng từ (x0,y0) tới (x1,y1) với bán kính quét r */
function quaiTrenDoan(x0: number, y0: number, x1: number, y1: number, r: number): Foe[] {
  const vx = x1 - x0;
  const vy = y1 - y0;
  const len2 = vx * vx + vy * vy;
  const ds: Foe[] = [];
  for (const e of game.foes) {
    if (e.dead || e.born > 0) {
      continue;
    }
    const t = len2 > 1e-4 ? clamp(((e.x - x0) * vx + (e.y - y0) * vy) / len2, 0, 1) : 0;
    const dx = e.x - (x0 + vx * t);
    const dy = e.y - (y0 + vy * t);
    if (dx * dx + dy * dy <= (r + e.r) * (r + e.r)) {
      ds.push(e);
    }
  }
  return ds;
}

/**
 * Thu mọi Hồn Ngân đang có về người chơi: mỗi ấn bay về là một lát chém trên đường về và hồi nhẹ sinh lực (trần 6%).
 * Trả về số ấn đã gặt và có gặt trúng quái dưới 30% máu hay không.
 */
export function gatHonNgan(
  coMoiAn: number,
  el: ElementId,
  o: { giuAn?: boolean; hoiMoiAn?: number; heSo?: number; stun?: number } = {},
): { so: number; coYeu: boolean } {
  damBaoVan();
  const l = o.giuAn ? [...sealsOf('liem')] : spendSeals('liem');
  if (!l.length) {
    return { so: 0, coYeu: false };
  }
  const p = game.p;
  const c = ELEMENTS[el].c;
  const heSo = o.heSo ?? 1;
  let coYeu = false;
  for (const s of l) {
    const sx = s.e && !s.e.dead ? s.e.x : s.x;
    const sy = s.e && !s.e.dead ? s.e.y : s.y;
    const d = Math.max(12, dist({ x: sx, y: sy }, p));
    const dir = angleTo({ x: sx, y: sy }, p);
    const yeu = s.e ? duoiNguongGat(s.e) : false;
    if (yeu) {
      coYeu = true;
      liemStats.soGatYeu++;
    }
    const mulYeu = s.e ? heSoGatYeu(s.e) : 1;
    const duong = quaiTrenDoan(sx, sy, p.x, p.y, 20);
    if (s.e && !s.e.dead && !duong.includes(s.e)) {
      duong.push(s.e);
    }
    for (const f of duong) {
      const m = f === s.e ? mulYeu : heSoGatYeu(f);
      const stun = o.stun && f.k !== 'boss' ? Math.min(0.6, o.stun) : 0;
      hitFoe(f, coMoiAn * heSo * m, el, { sk: 1, a: dir, stun: stun || undefined });
      burstFx(f.x, f.y - BODY_Y, 15, el, 0.85);
    }
    const dur = clamp(0.24 + d / 780, 0.24, 0.44);
    addFx({
      l: dur,
      draw() {
        const u = clamp(this.t / dur, 0, 1);
        const bx = sx + (p.x - sx) * u;
        const by = sy - BODY_Y + (p.y - BODY_Y - (sy - BODY_Y)) * u;
        if (net.bat()) {
          net.chem(bx, by, yeu ? 28 : 22, dir, u, {
            el,
            el2: 'am',
            cung: 1.9,
            day: yeu ? 1.15 : 0.85,
            alpha: 1 - u * 0.35,
          });
          net.chem(bx, by, yeu ? 24 : 18, dir, u, { el: 'trang', cung: 1.7, day: 0.4, alpha: 1 - u * 0.3 });
          net.cau(bx, by, yeu ? 8.5 : 6.5, dir, {
            el: yeu ? 'trang' : el,
            el2: el,
            duoi: 3.1,
            alpha: 0.92 * (1 - u * 0.25),
          });
        } else {
          gfx.line(1, c, sx, sy - BODY_Y, bx, by, 2.4, 0.75 * (1 - u * 0.4));
          gfx.line(1, '#ffffff', sx, sy - BODY_Y, bx, by, 1.1, 0.85 * (1 - u * 0.4));
        }
      },
    });
    if (net.bat()) {
      net.hat({ x: sx, y: sy - BODY_Y, el, loai: LoaiHat.DOM, soLuong: yeu ? 8 : 5, tocDo: 80, co: 3.4, doi: 0.5, bayLen: 46 });
    }
  }
  liemStats.soGat += l.length;
  const phanHoi = Math.min(0.06, l.length * (o.hoiMoiAn ?? 0.015));
  if (phanHoi > 0) {
    healHero(p.max * phanHoi);
  }
  ringFx(p.x, p.y - 6, 36, c, 0.28, 0);
  playSound('slash', 1.18, 0.45);
  return { so: l.length, coYeu };
}

/** Bước khung hình của Hồn Ngân: cập nhật pha sáng của vệt liềm trên lưng quái */
export function anLiemBuoc(dt: number, l: Seal[]): void {
  damBaoVan();
  for (const o of l) {
    o.a += dt * 1.6;
  }
}
