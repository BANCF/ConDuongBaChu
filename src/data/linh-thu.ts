// Ba linh thú của thế giới sau Bạch Hổ (T24, docs/40): hệ, lời gầm, thứ tự đòn từng giai đoạn. Chỉ dữ liệu; đòn viết ở src/core/linh-thu.ts.
import type { ElementId } from '../types';

/** hoi: long tức hình quạt; quay: quật đuôi quanh thân; cot: gai mọc đuổi theo người; hang: rễ trồi theo hàng, chừa khe;
 * dan: đạn tỏa vòng; lan: lặn xuống rồi trồi lên dưới chân người; xoay: xoáy hút vào giữa đài */
export type BeastMove = 'hoi' | 'quay' | 'cot' | 'hang' | 'dan' | 'lan' | 'xoay';

export interface BeastKit {
  el: ElementId;
  /** màu tia và vòng sáng */
  c: string;
  /** chữ hiện khi sang giai đoạn 2, 3 */
  cry: [string, string];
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
    near: 'quay',
    moves: [
      ['hoi', 'cot', 'dan', 'hang'],
      ['lan', 'hoi', 'hang', 'cot', 'dan'],
      ['xoay', 'lan', 'hoi', 'hang', 'cot'],
    ],
  },
};
