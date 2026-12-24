// Ba linh thú của thế giới sau Bạch Hổ (T24, docs/40): hệ, lời gầm, thứ tự đòn từng giai đoạn. Chỉ dữ liệu; đòn viết ở src/core/linh-thu.ts.
import type { ElementId } from '../types';

/** hoi: long tức hình quạt; quay: quật đuôi quanh thân; cot: gai mọc đuổi theo người; hang: rễ trồi theo hàng, chừa khe;
 * dan: đạn tỏa vòng; lan: lặn xuống rồi trồi lên dưới chân người; xoay: xoáy hút vào giữa đài;
 * lao: sà dọc đài để lại dải lửa; mua: lông lửa rơi khắp đài; niet: lửa kín đài chừa một khe, hai lượt;
 * lon: rụt mai lăn nhiều lượt; dam: giậm đất, sóng lan từng vòng */
export type BeastMove = 'hoi' | 'quay' | 'cot' | 'hang' | 'dan' | 'lan' | 'xoay' | 'lao' | 'mua' | 'niet' | 'lon' | 'dam';

export interface BeastKit {
  el: ElementId;
  /** màu tia và vòng sáng */
  c: string;
  /** chữ hiện khi sang giai đoạn 2, 3 */
  cry: [string, string];
  /** tên hiện lên khi ra đòn xoáy hút, đòn niết bàn */
  xoay?: string;
  niet?: string;
  /** đòn khi người chơi áp sát, xen kẽ với bảng đòn */
  near: BeastMove;
  /** bảng đòn của ba giai đoạn, đi vòng */
  moves: [BeastMove[], BeastMove[], BeastMove[]];
}

/** Sinh lực còn lại bao nhiêu thì sang giai đoạn 2, 3 */
export const BEAST_PHASE = [0.65, 0.3] as const;

export const BEASTS: Record<string, BeastKit> = {
  thuong_long: {
    el: 'moc',
    c: '#7ff0c0',
    cry: ['Thương Long nổi giận', 'Long Đàm dậy sóng'],
    xoay: 'Long Đàm Hấp Thủy',
    near: 'quay',
    moves: [
      ['hoi', 'cot', 'dan', 'hang'],
      ['lan', 'hoi', 'hang', 'cot', 'dan'],
      ['xoay', 'lan', 'hoi', 'hang', 'cot'],
    ],
  },
  chu_tuoc: {
    el: 'hoa',
    c: '#ffa04a',
    cry: ['Chu Tước bừng lửa', 'Lửa Niết Bàn thức dậy'],
    niet: 'Niết Bàn Chi Hỏa',
    near: 'quay',
    moves: [
      ['lao', 'mua', 'hoi', 'dan'],
      ['mua', 'lao', 'hang', 'hoi', 'dan'],
      ['niet', 'lao', 'mua', 'hang', 'hoi'],
    ],
  },
  huyen_vu: {
    el: 'thuy',
    c: '#7ad0ff',
    cry: ['Huyền Vũ rung mai', 'Thương Lãng cuộn trời'],
    xoay: 'Thương Lãng Cuốn Thủy',
    near: 'quay',
    moves: [
      ['lon', 'hang', 'hoi', 'dan'],
      ['dam', 'lon', 'hang', 'hoi', 'dan'],
      ['xoay', 'dam', 'lon', 'hang', 'hoi'],
    ],
  },
};
