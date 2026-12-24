// Đồ giám yêu thú (T25): danh sách loài gom từ bãi quái và bí cảnh, số con đã hạ, mốc mở lời ghi chép.
import { SECRETS } from '../data/bi-canh';
import { BEAST_NOTES, BOOK_STEPS, BOOK_STEPS_BOSS } from '../data/do-giam';
import { QUAI } from '../data/quai';
import { REGIONS } from '../data/regions';
import { TAP_VAT_CUA } from '../data/tap-vat';
import { ZONES } from '../data/the-gioi/dai-luc';
import type { ElementId, Foe, FoeKind, RegionId } from '../types';
import { foeDisplayName, foeSpriteInfo } from './foes';
import { dist } from './math';
import { prog } from './progress';
import { game } from './state';
import { pushNews } from './tin';
import { currentRegion } from './world';

export interface Beast {
  id: string;
  name: string;
  region: RegionId;
  /** khung hình trong atlas */
  frame: string;
  tint?: string;
  el: ElementId;
  /** cảnh giới thấp nhất và cao nhất từng gặp, tính theo kỳ: (cảnh giới - 1) × 4 + kỳ - 1 */
  band: [number, number];
  places: string[];
  drops: readonly string[];
  boss: boolean;
  elite: boolean;
}

export const beastId = (e: { k: FoeKind; loai?: string }, r: RegionId = currentRegion()): string => e.loai ?? `${r}.${e.k}`;

let list: Beast[] | null = null;

/** Mọi loài trong game, theo thứ tự đại lục rồi tới khu gặp đầu tiên */
export function beasts(): Beast[] {
  if (list) {
    return list;
  }
  const by = new Map<string, Beast>();
  const add = (s: { k: FoeKind; loai?: string; realm: number; stage: number }, r: RegionId, place: string) => {
    const id = beastId(s, r);
    const ky = (s.realm - 1) * 4 + s.stage - 1;
    const old = by.get(id);
    if (old) {
      old.band = [Math.min(old.band[0], ky), Math.max(old.band[1], ky)];
      if (!old.places.includes(place)) {
        old.places.push(place);
      }
      return;
    }
    const look = foeSpriteInfo(s, r);
    by.set(id, {
      id,
      name: foeDisplayName(s, r),
      region: r,
      frame: look.art ? (look.artN ? `${look.art}/0` : look.art) : `${look.prefix}${look.sprite}/0`,
      tint: look.tint,
      el: REGIONS[r].el,
      band: [ky, ky],
      places: [place],
      drops: TAP_VAT_CUA[id] ?? [],
      elite: !!(s.loai && QUAI[s.loai]?.elite),
      boss: s.k === 'boss' || Object.values(SECRETS).some((d) => d.boss?.loai === s.loai && !!s.loai),
    });
  };
  for (const r of Object.keys(REGIONS) as RegionId[]) {
    for (const z of Object.values(ZONES)) {
      if (z.region === r) {
        z.packs.forEach((p) => add(p, r, z.name));
      }
    }
    for (const d of Object.values(SECRETS)) {
      if (d.region === r) {
        d.waves.flat().forEach((w) => add(w, r, d.name));
        if (d.boss) {
          add(d.boss, r, d.name);
        }
      }
    }
  }
  // loài chỉ hiện theo luật riêng của bí cảnh thì vẫn có trang, xếp cuối đại lục của nó
  list = [...by.values()];
  return list;
}

export const beastOf = (id: string): Beast | undefined => beasts().find((b) => b.id === id);

/** Đã gặp chưa, và đã hạ bao nhiêu */
export const beastMet = (id: string): boolean => id in prog.quai;
export const beastKills = (id: string): number => prog.quai[id] ?? 0;

export const beastSteps = (id: string): readonly number[] => (beastOf(id)?.boss ? BOOK_STEPS_BOSS : BOOK_STEPS);

/** Số dòng ghi chép đã mở */
export const beastRank = (id: string): number => beastSteps(id).filter((n) => beastKills(id) >= n).length;

const known = (id: string): boolean => !!BEAST_NOTES[id];

/** Hạ một con: cộng số, tới mốc thì báo tin */
export function noteBeastKill(e: Foe): void {
  const id = beastId(e);
  if (game.mode !== 'world' || e.k === 'coc' || !known(id)) {
    return;
  }
  const was = beastRank(id);
  prog.quai[id] = beastKills(id) + 1;
  const now = beastRank(id);
  if (now > was) {
    pushNews(`Đồ giám: mở lời ghi chép ${now}/3 về ${foeDisplayName(e)}`, '#ffd98a', 'i/scroll');
  }
}

/** Tầm coi là đã nhìn rõ mặt */
const SEE_R = 170;
let clock = 0;

/** Tới gần loài chưa có trong sách thì ghi tên vào */
export function stepBeasts(dt: number): void {
  clock -= dt;
  if (clock > 0 || game.mode !== 'world') {
    return;
  }
  clock = 0.5;
  for (const e of game.foes) {
    const id = beastId(e);
    // bóng trong Vấn Tâm Tháp không phải con thú thật (T43)
    if (!e.dead && !e.bong && e.k !== 'coc' && known(id) && !beastMet(id) && dist(e, game.p) < SEE_R) {
      prog.quai[id] = 0;
      pushNews(`Đồ giám: ghi thêm ${foeDisplayName(e)}`, '#ffd98a', 'i/scroll');
    }
  }
}
