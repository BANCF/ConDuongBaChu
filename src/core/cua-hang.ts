// Tàng Kinh Các (T31, docs/37; T33, docs/39): chép công pháp, học vũ kỹ bằng linh thạch. Giá theo phẩm cấp, tính ở core/gia.ts.
import { ARTS, STARTER_ART } from '../data/cong-phap';
import { SKILLS } from '../data/skills';
import { SACH_REALM } from '../data/trang-bi';
import type { PathId, RegionId, WeaponId } from '../types';
import { learnArt } from './cong-phap';
import { emit } from './events';
import { giaSach } from './gia';
import { capOf } from './pham-cap';
import { prog } from './progress';
import { isCommon } from './rules';
import { build } from './state';
import { landRegion } from './world';
import { pushNews } from './tin';
import { isBookSkill, skillGrade } from './vu-ky';

export interface ShopItem {
  id: string;
  type: 'art' | 'book';
  /** null: có trên kệ nhưng không bán, chỉ rơi ngoài thế giới */
  price: number | null;
  owned: boolean;
  /** chỉ bán ở đại lục khác */
  xa?: RegionId;
  /** chưa đủ cảnh giới để chép: cần tới bậc này */
  cao?: number;
}

/** Quyển này kệ ở đây có bán không, người này đã chép được chưa (T36) */
const limits = (vung: RegionId | undefined, g: number): Pick<ShopItem, 'xa' | 'cao'> => ({
  xa: vung && vung != landRegion() ? vung : undefined,
  cao: prog.realm < SACH_REALM[capOf(g)] ? SACH_REALM[capOf(g)] : undefined,
});
/** Sách của đại lục này trước, sách đại lục khác cuối kệ */
const byShelf = (a: ShopItem, b: ShopItem) => Number(!!a.xa) - Number(!!b.xa);

/** Công pháp trên kệ: đã có thì vẫn bày, ghi "đã học" */
export const artShelf = (): ShopItem[] =>
  Object.keys(ARTS)
    .filter((id) => id != STARTER_ART && !ARTS[id].mon)
    .map((id) => ({
      id,
      type: 'art' as const,
      price: ARTS[id].boss || ARTS[id].chest ? null : giaSach(ARTS[id].g),
      owned: !!prog.arts.known[id],
      ...limits(ARTS[id].vung, ARTS[id].g),
    }))
    .sort(byShelf);

/**
 * Sách vũ kỹ cho các vũ khí đang có: vũ kỹ của Tàng Kinh Các trước (T33), dùng chung kế tiếp, chiêu trái đại đạo sau cùng.
 */
export const bookShelf = (): ShopItem[] => {
  if (!build.wp.length) {
    return [];
  }
  const own = Object.keys(SKILLS).filter(
    (k) => isBookSkill(k) && !SKILLS[k].mon && !isCommon(k) && build.wp.includes(k.split('_')[0] as WeaponId),
  );
  const common = Object.keys(SKILLS).filter(isCommon);
  const off = build.wp.flatMap((w) =>
    (['linh', 'the', 'hon'] as PathId[]).filter((p) => !build.path.includes(p)).map((p) => `${w}_${p}`),
  );
  return [...own, ...common, ...off]
    .map((id) => ({
      id,
      type: 'book' as const,
      price: giaSach(skillGrade(id)),
      owned: prog.books.includes(id),
      ...limits(SKILLS[id].vung, skillGrade(id)),
    }))
    .sort(byShelf);
};

export const canBuy = (i: ShopItem) => !i.owned && !i.xa && !i.cao && i.price !== null && prog.coin >= i.price;

export function buy(i: ShopItem): boolean {
  const list = i.type == 'art' ? artShelf() : bookShelf();
  const it = list.find((q) => q.id == i.id);
  if (!it || !canBuy(it)) {
    return false;
  }
  prog.coin -= it.price!;
  if (it.type == 'art') {
    learnArt(it.id);
  } else {
    prog.books.push(it.id);
    pushNews(`Học được vũ kỹ: ${SKILLS[it.id].n}`, '#8fdc7a', 'i/scroll');
    emit('arts');
  }
  emit('progress');
  return true;
}
