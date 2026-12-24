// Tàng Kinh Các (T31, docs/37): chép công pháp Sơ và Trung phẩm, học chiêu trái đại đạo bằng linh thạch.
import { ARTS, STARTER_ART } from '../data/cong-phap';
import { SKILLS } from '../data/skills';
import { GIA_CONG_PHAP, GIA_VU_KY } from '../data/trang-bi';
import type { PathId } from '../types';
import { learnArt } from './cong-phap';
import { emit } from './events';
import { prog } from './progress';
import { build } from './state';
import { pushNews } from './tin';

export interface ShopItem {
  id: string;
  type: 'art' | 'book';
  /** null: có trên kệ nhưng không bán, chỉ rơi ngoài thế giới */
  price: number | null;
  owned: boolean;
}

/** Công pháp trên kệ: đã có thì vẫn bày, ghi "đã học" */
export const artShelf = (): ShopItem[] =>
  Object.keys(ARTS)
    .filter((id) => id != STARTER_ART)
    .map((id) => ({
      id,
      type: 'art' as const,
      price: ARTS[id].boss || ARTS[id].chest ? null : GIA_CONG_PHAP[ARTS[id].g],
      owned: !!prog.arts.known[id],
    }));

/** Sách chiêu trái đạo của các vũ khí đang có */
export const bookShelf = (): ShopItem[] =>
  build.wp.flatMap((w) =>
    (['linh', 'the', 'hon'] as PathId[])
      .filter((p) => !build.path.includes(p))
      .map((p) => ({ id: `${w}_${p}`, type: 'book' as const, price: GIA_VU_KY, owned: prog.books.includes(`${w}_${p}`) })),
  );

export const canBuy = (i: ShopItem) => !i.owned && i.price !== null && prog.coin >= i.price;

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
    pushNews(`Học được sách chiêu: ${SKILLS[it.id].n}`, '#8fdc7a', 'i/scroll');
    emit('arts');
  }
  emit('progress');
  return true;
}
