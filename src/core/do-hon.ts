// Món nào trong túi hơn món đang mặc (T44, docs/49). Dùng cho thẻ mặc nhanh và lời khuyên sau khi gục.
import { MAC_NHANH } from '../data/loi-khuyen';
import { prog, type GearItem } from './progress';
import { gearDef, gearScore, slotsFor } from './trang-bi';

export interface DoHon {
  idx: number;
  item: GearItem;
  slot: ReturnType<typeof slotsFor>[number];
  /** lực chiến tăng thêm */
  them: number;
  /** ô đang trống */
  trong: boolean;
}

/** Món đáng thay nhất. Bỏ qua ô vũ khí phụ (đổi loại vũ khí là việc người chơi tự chọn) và vũ khí đã nhận chủ. */
export function betterGear(bo?: WeakSet<GearItem>): DoHon | null {
  let ra: DoHon | null = null;
  prog.gear.bag.forEach((item, idx) => {
    if (bo?.has(item)) {
      return;
    }
    const diem = gearScore(item);
    for (const slot of slotsFor(item)) {
      const cu = prog.gear.eq[slot];
      if (slot == 'wp2' || (cu && cu.bm !== undefined) || (slot == 'wp' && gearDef(item).dau)) {
        continue;
      }
      const them = diem - (cu ? gearScore(cu) : 0);
      if (them > (cu ? gearScore(cu) * MAC_NHANH.hon : 0) && (!ra || them > ra.them)) {
        ra = { idx, item, slot, them, trong: !cu };
      }
    }
  });
  return ra;
}
