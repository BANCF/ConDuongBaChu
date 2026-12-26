// Lò rèn của Thạch Đại Ngưu (T31, docs/37): cường hóa, khai tương hợp, tinh luyện, phân giải.
import { PHAM } from '../data/pham-cap';
import { GEAR, REN, type GearSlot } from '../data/trang-bi';
import type { ElementId } from '../types';
import { emit } from './events';
import { giaCuong, giaHop, giaLuyen } from './gia';
import { gradeColor, gradeName, phamOf } from './pham-cap';
import { prog, type GearItem } from './progress';
import { rand } from './math';
import { pushNews } from './tin';
import { dropPool, gearChanged, gearDef, gearLabel, makeGear } from './trang-bi';
import { noteDay } from './nhat-khoa';
import { noteCt } from './cong-tich';

/** Chỗ để món: đang mặc ở ô nào, hay thứ mấy trong túi */
export type GearAt = { slot: GearSlot } | { bag: number };

export const gearAt = (a: GearAt): GearItem | undefined => ('slot' in a ? prog.gear.eq[a.slot] : prog.gear.bag[a.bag]);

export interface Cost {
  coin: number;
  yeuCot?: number;
  tinhThach?: number;
}

/** Giá bậc cường hóa kế tiếp, hoặc null khi đã tối đa */
export const enhanceCost = (i: GearItem): Cost | null => (i.r >= REN.max ? null : { yeuCot: REN.cot[i.r], coin: giaCuong(i) });

export const canEnhance = (i: GearItem) => {
  const c = enhanceCost(i);
  return !!c && prog.coin >= c.coin && prog.mat.yeuCot >= (c.yeuCot ?? 0);
};

export function enhance(a: GearAt): boolean {
  const i = gearAt(a);
  if (!i || !canEnhance(i)) {
    return false;
  }
  const c = enhanceCost(i)!;
  prog.coin -= c.coin;
  prog.mat.yeuCot -= c.yeuCot ?? 0;
  i.r++;
  noteDay('ren');
  noteCt('ren');
  pushNews(`Cường hóa ${gearLabel(i)}`, gradeColor(i.g), gearDef(i).ic);
  gearChanged();
  return true;
}

export const hopCost = (i: GearItem): Cost => ({ coin: giaHop(i), tinhThach: REN.hop.tinhThach });
/** Khai tương hợp cần từ Trung phẩm */
export const hopOpen = (i: GearItem) => phamOf(i.g) >= REN.hop.pham;

export const canHop = (i: GearItem, el: ElementId) =>
  hopOpen(i) && i.el != el && prog.coin >= hopCost(i).coin && (prog.mat.tinhThach[el] ?? 0) >= REN.hop.tinhThach;

/** Khai tương hợp hệ el. Món đã khai hệ khác thì đổi sang hệ mới. */
export function openHop(a: GearAt, el: ElementId): boolean {
  const i = gearAt(a);
  if (!i || !canHop(i, el)) {
    return false;
  }
  prog.coin -= hopCost(i).coin;
  prog.mat.tinhThach[el]! -= REN.hop.tinhThach;
  if (!prog.mat.tinhThach[el]) {
    delete prog.mat.tinhThach[el];
  }
  i.el = el;
  noteDay('ren');
  noteCt('ren');
  pushNews(`Khai tương hợp cho ${gearDef(i).n}`, gradeColor(i.g), gearDef(i).ic);
  gearChanged();
  return true;
}

/** Tinh luyện: đủ 5 món trong túi cùng bậc, chưa phải Cực phẩm */
export function refineReady(idx: number[]): { ok: boolean; why: string; coin: number } {
  const list = idx.map((k) => prog.gear.bag[k]).filter(Boolean);
  if (!list.length) {
    return { ok: false, why: `Chọn ${REN.luyen.n} món cùng phẩm`, coin: 0 };
  }
  const g = list[0].g;
  const coin = giaLuyen(list[0]);
  if (list.some((i) => i.bm !== undefined)) {
    return { ok: false, why: 'Bản mệnh không bỏ vào lò luyện', coin };
  }
  if (list.some((i) => i.g != g)) {
    return { ok: false, why: 'Các món phải cùng phẩm', coin };
  }
  if (phamOf(g) >= PHAM.length - 1) {
    return { ok: false, why: 'Cực phẩm không luyện lên được nữa', coin: 0 };
  }
  if (new Set(idx).size != REN.luyen.n || list.length != REN.luyen.n) {
    return { ok: false, why: `Còn thiếu ${REN.luyen.n - list.length} món ${gradeName(g)}`, coin };
  }
  return prog.coin >= coin ? { ok: true, why: '', coin } : { ok: false, why: 'Thiếu linh thạch', coin };
}

/** Gộp 5 món thành 1 món phẩm trên, cùng loại với món đầu tiên chọn. Cường hóa của món mạnh nhất được giữ lại. */
export function refineUp(idx: number[]): GearItem | null {
  const r = refineReady(idx);
  if (!r.ok) {
    return null;
  }
  const list = idx.map((k) => prog.gear.bag[k]);
  const d = gearDef(list[0]);
  const pool = dropPool(d.cap).filter((b) => GEAR[b].k == d.k && GEAR[b].w == d.w);
  const pick = GEAR[list[0].b].dau || !pool.length ? pool[Math.floor(rand(pool.length)) % (pool.length || 1)] : list[0].b;
  const made = makeGear(pick ?? list[0].b, phamOf(list[0].g) + 1);
  made.r = Math.max(...list.map((i) => i.r));
  prog.coin -= r.coin;
  prog.gear.bag = prog.gear.bag.filter((_, k) => !idx.includes(k));
  prog.gear.bag.unshift(made);
  noteDay('ren');
  noteCt('ren');
  pushNews(`Tinh luyện ra ${gearDef(made).n}, ${gradeName(made.g)}`, gradeColor(made.g), gearDef(made).ic);
  gearChanged();
  return made;
}

/** Yêu cốt nhận lại khi phân giải: theo phẩm, cộng nửa số đã dùng để cường hóa */
export const salvageGain = (i: GearItem) =>
  REN.phanGiai[phamOf(i.g)] + Math.floor(REN.cot.slice(0, i.r).reduce((a, b) => a + b, 0) / 2);

export function salvage(idx: number[]): number {
  const list = [...new Set(idx)].filter((k) => prog.gear.bag[k] && prog.gear.bag[k].bm === undefined);
  const got = list.reduce((a, k) => a + salvageGain(prog.gear.bag[k]), 0);
  if (!got) {
    return 0;
  }
  prog.gear.bag = prog.gear.bag.filter((_, k) => !list.includes(k));
  prog.mat.yeuCot += got;
  noteDay('ren');
  noteCt('ren');
  pushNews(`Phân giải ${list.length} món, được ${got} yêu cốt`, '#e6dcc2');
  emit('gear');
  emit('progress');
  return got;
}
