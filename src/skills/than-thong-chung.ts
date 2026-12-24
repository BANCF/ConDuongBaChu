// Phần chung của các thần thông: chuyện vừa xảy ra, đòn và đạn không để lại ấn.
import type { ElementId, Foe, HitOptions, Shot } from '../types';
import { hitArea, hitFoe } from '../core/damage';
import { addShot } from '../core/effects';
import { ELEMENTS } from '../data/elements';

/** Chuyện vừa xảy ra: quái liên quan, chỗ và góc */
export interface PowerCtx {
  e?: Foe;
  x: number;
  y: number;
  a: number;
  /** đã chạy mấy lần trong ván */
  n: number;
}

export const color = (el: ElementId) => ELEMENTS[el].c;

/** Đòn của thần thông: có hệ để cộng sát thương hệ, không để lại ấn, không kích phản ứng */
export const hurt = (e: Foe, v: number, el: ElementId | null, o: HitOptions = {}) => hitFoe(e, v, el, { noReact: 1, ...o });
export const area = (x: number, y: number, r: number, v: number, el: ElementId | null, o: HitOptions = {}) =>
  hitArea(x, y, r, v, el, { noReact: 1, ...o });

/** Đạn của thần thông, cũng không để lại ấn */
export const shot = (o: Partial<Shot>) => addShot({ noReact: 1, ...o });
