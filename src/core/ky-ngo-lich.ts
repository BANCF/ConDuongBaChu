// Lịch kỳ ngộ (T41, docs/47): từ đồng hồ suy ra lượt nào đang mở, ở khu nào. Cùng giờ, cùng đại lục, cùng sức thì ai cũng thấy như nhau.
import { KN_BAO, KN_MO, KN_NHIP, KN_THU_TU, type KnId } from '../data/ky-ngo';
import type { Foe, Point, RegionId, Zone, ZoneId } from '../types';
import { now } from './gio';
import { kyNow } from './giang-ho';
import { on } from './events';
import { kyIndex, prog } from './progress';
import { continentOf, currentRegion, getZone, zonesOfLand } from './world';

export interface Luot {
  luot: number;
  id: KnId;
  tu: number;
  den: number;
}

export function luotAt(t: number): Luot {
  const luot = Math.floor(t / KN_NHIP);
  const tu = luot * KN_NHIP;
  return { luot, id: KN_THU_TU[luot % KN_THU_TU.length], tu, den: tu + KN_MO };
}

/** Số giả ngẫu nhiên từ 0, cùng lượt cùng đại lục thì luôn ra một số */
export function knRoll(luot: number, reg: RegionId, salt = 0): number {
  let t = (luot * 0x9e3779b1 + reg.charCodeAt(0) * 0x85ebca6b + salt * 0xc2b2ae35) | 0;
  t = Math.imul(t ^ (t >>> 15), 0x2c1b3c6d);
  t = Math.imul(t ^ (t >>> 12), 0x297a2d39);
  return ((t ^ (t >>> 15)) >>> 0) % 100003;
}

/** Bãi quái thường của một khu */
export const knPacks = (z: Zone) => z.packs.filter((p) => p.k != 'boss' && !p.need);

const levelOf = (z: Zone): number => {
  const l = knPacks(z)
    .map((p) => kyIndex(p.realm, p.stage))
    .sort((a, b) => a - b);
  return l[Math.floor(l.length / 2)];
};

/** Khu mở kỳ ngộ của một lượt: hợp sức nhất trong đại lục, mấy khu ngang nhau thì đổi theo lượt */
export function knPlace(luot: number, reg: RegionId, ky: number): ZoneId | null {
  const list = zonesOfLand(continentOf(reg))
    .map((id) => getZone(id)!)
    .filter((z) => z && !z.safe && !z.instance && !z.kiep && !z.hiem && !z.lang && knPacks(z).length > 4);
  if (!list.length) {
    return null;
  }
  const gap = (z: Zone) => Math.abs(levelOf(z) - ky);
  const best = Math.min(...list.map(gap));
  const fit = list.filter((z) => gap(z) <= best + 1);
  return fit[knRoll(luot, reg, 7) % fit.length].id;
}

/** Khu đã chọn cho lượt đang tính: lên kỳ giữa chừng cũng không đổi chỗ */
const chosen = new Map<string, ZoneId | null>();
on('mode', () => chosen.clear());

export function knZoneOf(luot: number): ZoneId | null {
  const reg = currentRegion();
  const k = `${luot}.${reg}`;
  if (!chosen.has(k)) {
    if (chosen.size > 40) {
      chosen.clear();
    }
    chosen.set(k, knPlace(luot, reg, kyNow()));
  }
  return chosen.get(k)!;
}

export const isOpen = (l: Luot, t = now()): boolean => t >= l.tu && t < l.den;
export const isTaken = (l: Luot): boolean => prog.pl.kn >= l.luot;

/** Lượt đáng để ý lúc này: đang mở mà chưa dự, hoặc sắp mở trong ít phút */
export function luotNow(t = now()): Luot | null {
  if (!t) {
    return null;
  }
  const cur = luotAt(t);
  if (isOpen(cur, t) && !isTaken(cur)) {
    return cur;
  }
  const next = luotAt(cur.tu + KN_NHIP);
  return next.tu - t <= KN_BAO ? next : null;
}

/** Mấy lượt kế tiếp, kể cả lượt đang mở */
export function luotList(n: number, t = now()): Luot[] {
  const cur = luotAt(t);
  const from = isOpen(cur, t) ? cur.luot : cur.luot + 1;
  return Array.from({ length: n }, (_, i) => luotAt((from + i) * KN_NHIP));
}

// ===== Lượt đang dự =====

export interface DomSang extends Point {
  t: number;
}
export interface DaTroi extends Point {
  /** còn bao lâu thì rơi xuống; số âm là đã nằm trên đất */
  roi: number;
  /** đã đứng đào được bao lâu */
  dao: number;
  lay: boolean;
}

export interface KnRun {
  luot: number;
  id: KnId;
  zone: ZoneId;
  /** chỗ xảy ra */
  x: number;
  y: number;
  at: number;
  can: number;
  t: number;
  /** giờ nghỉ giữa hai đợt, hoặc nhịp thả đốm sáng */
  nghi: number;
  dom: DomSang[];
  da: DaTroi[];
  vua: Foe | null;
  /** nhịp ra đòn của Thú Vương, đã gọi bầy chưa */
  don: number;
  goi: boolean;
}

let run: KnRun | null = null;
export const knRun = (): KnRun | null => run;
export const setKnRun = (r: KnRun | null): void => {
  run = r;
};

/** Trong Linh Triều thì ngồi thiền hấp thụ nhanh gấp đôi */
export const knThienMul = (): number => (run?.id == 'linh' ? 2 : 1);
