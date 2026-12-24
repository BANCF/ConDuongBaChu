// Từ bộ nhân vật và đồ đang mặc suy ra phải vẽ những gì lên người (T13, docs/29).
import { GEAR, type GearSlot } from '../data/trang-bi';
import { BEASTS, WEAPON_ART, WEAR } from '../data/ngoai-hinh';
import type { Hold, Outfit } from '../render/ngoai-hinh';
import type { BeastId, Build, WeaponId } from '../types';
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
    ? { kind: w, art: '', look: def?.look ?? 'quyen_thep' }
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

/** Bộ hình của nhân vật đang chơi, theo mức hiện đồ trong Cài đặt */
export const heroOutfit = (): Outfit => outfitOf(build, prog.gear.eq, opts.mac);

/** Bản thể khi hóa hình; nhân vật không phải Yêu tu mà hóa hình thì mượn linh hồ */
export const heroBeast = (): BeastId => (build.beast && BEASTS[build.beast].mo ? build.beast : 'ho_ly');
