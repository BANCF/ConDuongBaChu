// Từ bộ nhân vật và đồ đang mặc suy ra phải vẽ những gì lên người (T13, docs/29).
import { GEAR, type GearSlot } from '../data/trang-bi';
import { BEASTS, WEAPON_ART, WEAR } from '../data/ngoai-hinh';
import type { Hold, Outfit } from '../render/ngoai-hinh';
import type { BeastId, Build, WeaponId } from '../types';
import type { NtSlot } from '../data/ngoai-trang';
import { shownNt } from './ngoai-trang';
import { prog, type GearItem } from './progress';
import { build } from './state';
import { opts, type WearLevel } from './tuy-chon';

type Worn = Partial<Record<GearSlot, GearItem>>;

const BARE: Hold = { kind: 'quyen', art: '' };
/** Thứ tự vẽ: áo trước, đồ treo, mặt nạ, mũ sau cùng */
const ORDER: GearSlot[] = ['ao', 'giay', 'gang', 'dai', 'ngoc', 'phapBao', 'mu'];

const lookOf = (i?: GearItem) => (i ? GEAR[i.b]?.look : undefined);

/** Món đang cầm: lấy đúng hình của trang bị, không có thì lấy hình gốc của loại vũ khí (đánh thử ở lò rèn) */
function holdOf(w: WeaponId | undefined, i?: GearItem): Hold {
  if (!w) {
    return BARE;
  }
  const def = i && GEAR[i.b]?.w == w ? GEAR[i.b] : undefined;
  return w == 'quyen'
    ? { kind: w, art: def?.dang === 'trao' || def?.dang === 'hoan' ? def.ic.slice(2) : '', look: def?.look ?? 'quyen_thep' }
    : { kind: w, art: def ? def.ic.slice(2) : WEAPON_ART[w] };
}

export function outfitOf(b: Build, eq: Worn, show: WearLevel = 'du'): Outfit {
  return {
    look: b.look,
    wear: ORDER.filter((s) => show == 'du' || (show == 'mu' && s != 'mu'))
      .map((s) => lookOf(eq[s]))
      .filter((l): l is string => !!l && !!WEAR[l]),
    hold: [BARE, holdOf(b.wp[0], eq.wp), holdOf(b.wp[1], eq.wp2)],
  };
}

/** Ngoại trang đè lên hình trang bị (T42): áo thay cả áo, đai, giày; đồ cài đầu thay mũ; món đeo lưng thêm vào */
export function dressUp(o: Outfit, eq: Worn, nt: NtWorn): Outfit {
  const off: GearSlot[] = [...(nt.ao ? (['ao', 'dai', 'giay'] as const) : []), ...(nt.dau ? (['mu'] as const) : [])];
  const gone = off.map((s) => lookOf(eq[s]));
  return {
    ...o,
    wear: [...o.wear.filter((w) => !gone.includes(w)), ...[nt.ao, nt.dau, nt.lung].filter((k): k is string => !!k)],
  };
}
export type NtWorn = Partial<Record<NtSlot, string | null>>;

/** Bộ hình của nhân vật đang chơi, theo mức hiện đồ trong Cài đặt và ngoại trang đang mặc. thu: mặc thử món chưa mua. */
export const heroOutfit = (thu: NtWorn = {}): Outfit =>
  dressUp(outfitOf(build, prog.gear.eq, opts.mac), prog.gear.eq, {
    ao: shownNt('ao'),
    dau: shownNt('dau'),
    lung: shownNt('lung'),
    ...thu,
  });

/** Bản thể khi hóa hình; nhân vật không phải Yêu tu mà hóa hình thì mượn linh hồ */
export const heroBeast = (): BeastId => (build.beast && BEASTS[build.beast].mo ? build.beast : 'ho_ly');
