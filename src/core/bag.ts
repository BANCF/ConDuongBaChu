// Túi đồ T09 phần A: dựng danh sách món từ progress.items, xếp theo loại rồi hệ, tìm theo tên không dấu.
import type { ElementId } from '../types';
import { ELEMENTS } from '../data/elements';
import { BAG_ITEMS, BAG_ORDER, ELEMENT_ORDER } from '../data/hanh-trang';
import { ITEM_NAMES, ITEM_COLORS } from '../data/tu-vi';
import type { Progress } from './progress';

export interface BagEntry {
  /** khóa ổn định: yeuDan, tinhHuyet, yeuHon.hoa... */
  key: string;
  kind: (typeof BAG_ORDER)[number];
  el: ElementId | null;
  name: string;
  n: number;
  ic: string;
  color: string;
  use: string;
}

/** Bỏ dấu tiếng Việt và viết thường để so khi tìm */
export const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .trim();

/** Các món đang có (số lớn hơn 0), theo thứ tự nhặt: loại rồi hệ */
export function bagEntries(items: Progress['items']): BagEntry[] {
  const out: BagEntry[] = [];
  for (const kind of BAG_ORDER) {
    const info = BAG_ITEMS[kind];
    if (kind == 'yeuHon') {
      for (const el of ELEMENT_ORDER) {
        const n = items.yeuHon[el] ?? 0;
        if (n > 0) {
          out.push({
            key: 'yeuHon.' + el,
            kind,
            el,
            name: `${ITEM_NAMES.yeuHon} ${ELEMENTS[el].n}`,
            n,
            ic: info.ic,
            color: ELEMENTS[el].c,
            use: info.use,
          });
        }
      }
    } else if (items[kind] > 0) {
      out.push({
        key: kind,
        kind,
        el: null,
        name: ITEM_NAMES[kind],
        n: items[kind],
        ic: info.ic,
        color: ITEM_COLORS[kind],
        use: info.use,
      });
    }
  }
  return out;
}

/** Lọc theo chữ tìm, bỏ dấu khi so; chữ rỗng thì giữ hết */
export function searchBag(list: BagEntry[], q: string): BagEntry[] {
  const k = fold(q);
  return k ? list.filter((e) => fold(e.name).includes(k)) : list;
}

/** Tổng số món, để hiện "n/300" */
export const bagCount = (list: BagEntry[]) => list.reduce((a, e) => a + e.n, 0);
