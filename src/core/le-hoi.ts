// Lễ theo mùa (T41, docs/47): lễ nào đang mở, gom vật của lễ, nhận mốc, đổi quà, hết lễ thì đổi phần dư ra Duyên Ngọc.
import { LE_DOI, LE_DU, LE_HOI, LE_MOC, LE_ROI, LICH_LE, type LeDef, type LeId } from '../data/le-hoi';
import { NGOAI_TRANG } from '../data/ngoai-trang';
import type { Foe } from '../types';
import { floatText } from './effects';
import { emit } from './events';
import { DAY, dayOf, dayStart, now } from './gio';
import { rand } from './math';
import { ownNt } from './ngoai-trang';
import { giveQua } from './phuc-loi';
import { prog, type FoeClass } from './progress';
import { dropThing } from './roi';
import { game } from './state';
import { pushNews } from './tin';

export interface LeKy {
  id: LeId;
  ma: string;
  def: LeDef;
  tu: number;
  den: number;
  /** mốc mili giây lễ mở và lễ đóng */
  mo: number;
  dong: number;
}

const ky = (l: (typeof LICH_LE)[number]): LeKy => ({
  ...l,
  ma: `${l.id}_${l.tu}`,
  def: LE_HOI[l.id],
  mo: dayStart(l.tu),
  dong: dayStart(l.den) + DAY,
});

export function leNow(t = now()): LeKy | null {
  if (!t) {
    return null;
  }
  const d = dayOf(t);
  const l = LICH_LE.find((x) => d >= x.tu && d <= x.den);
  return l ? ky(l) : null;
}
export function leNext(t = now()): LeKy | null {
  const d = dayOf(t);
  const l = LICH_LE.find((x) => x.tu > d);
  return l ? ky(l) : null;
}

/** Mở sổ cho lễ đang diễn ra; lễ cũ đã qua thì vật dư đổi thành Duyên Ngọc */
export function syncLe(): void {
  if (!now()) {
    return;
  }
  const cur = leNow();
  const s = prog.pl.le;
  if (s && s.id != cur?.ma) {
    const kind = LICH_LE.find((l) => `${l.id}_${l.tu}` == s.id)?.id;
    const n = Math.floor(s.co / LE_DU);
    if (n && kind) {
      prog.pl.ngoc += n;
      pushNews(`${LE_HOI[kind].n} đã hết: ${s.co} ${LE_HOI[kind].vat.n} đổi ra ${n} Duyên Ngọc`, LE_HOI[kind].vat.c);
    }
    prog.pl.le = null;
    emit('progress');
  }
  if (cur && !prog.pl.le) {
    prog.pl.le = { id: cur.ma, co: 0, tong: 0, moc: 0, doi: {} };
  }
}

export function addLe(n: number): void {
  const l = leNow();
  if (!l) {
    return;
  }
  syncLe();
  const s = prog.pl.le!;
  const before = LE_MOC.filter((m) => m.n <= s.tong).length;
  s.co += n;
  s.tong += n;
  const got = LE_MOC.filter((m) => m.n <= s.tong).length;
  if (got > before) {
    pushNews(`${l.def.n}: tới mốc ${LE_MOC[got - 1].n} ${l.def.vat.n}, vào Phúc lợi nhận quà`, l.def.vat.c, l.def.vat.ic);
  }
  emit('progress');
  emit('phucLoi');
}

/** Quái rơi vật của lễ. Gọi từ loot.ts, chỉ khi con đó còn cho tu vi. */
export function dropLe(e: Foe, cls: FoeClass): void {
  const l = leNow();
  if (!l) {
    return;
  }
  const n = cls == 'thuong' ? (rand() < LE_ROI.thuong ? 1 : 0) : LE_ROI[cls];
  if (!n) {
    return;
  }
  const v = l.def.vat;
  dropThing({
    x: e.x,
    y: e.y + 6,
    c: v.c,
    ic: v.ic,
    s: 0.5,
    r: 90,
    onPick() {
      addLe(n);
      floatText(game.p.x, game.p.y - 50, `+${n} ${v.n}`, v.c, 0.9);
    },
  });
}

// ===== Mốc và quầy đổi =====

export const mocState = (i: number): 'chua' | 'mo' | 'roi' => {
  const s = prog.pl.le;
  return !s ? 'chua' : s.moc & (1 << i) ? 'roi' : s.tong >= LE_MOC[i].n ? 'mo' : 'chua';
};
export function takeMoc(i: number): boolean {
  const l = leNow();
  if (!l || mocState(i) != 'mo') {
    return false;
  }
  prog.pl.le!.moc |= 1 << i;
  giveQua({ ...LE_MOC[i].qua, ...(i == LE_MOC.length - 1 ? { nt: l.def.hieu } : {}) }, `Mốc ${LE_MOC[i].n}`);
  return true;
}
export const lePending = (): boolean => !!leNow() && LE_MOC.some((_, i) => mocState(i) == 'mo');

/** Còn đổi được mấy lần */
export const doiLeft = (id: string): number => {
  const d = LE_DOI.find((x) => x.id == id);
  return d ? d.lan - (prog.pl.le?.doi[id] ?? 0) : prog.nt.co.includes(id) ? 0 : 1;
};
const priceOf = (l: LeKy, id: string) =>
  LE_DOI.find((x) => x.id == id)?.gia ?? l.def.rieng.find(([k]) => k == id)?.[1] ?? Infinity;
export const canTrade = (id: string): boolean => {
  const l = leNow();
  return !!l && !!prog.pl.le && doiLeft(id) > 0 && prog.pl.le.co >= priceOf(l, id);
};
export function tradeLe(id: string): boolean {
  const l = leNow();
  if (!l || !canTrade(id)) {
    return false;
  }
  const s = prog.pl.le!;
  s.co -= priceOf(l, id);
  s.doi[id] = (s.doi[id] ?? 0) + 1;
  const d = LE_DOI.find((x) => x.id == id);
  if (d) {
    giveQua(d.qua, l.def.n);
  } else {
    ownNt(id);
    pushNews(`${l.def.n}: đổi được ${NGOAI_TRANG[id].n}`, l.def.vat.c, 'i/ngoai_trang');
  }
  return true;
}
