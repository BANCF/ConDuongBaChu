// Chúa vùng (T35, docs/42): mỗi đại lục một con Trung kỳ và một con Hậu kỳ, mỗi con một lối đánh ghép từ các đòn chung. Luật ở src/core/chua-vung.ts. Chỉ dữ liệu.
import type { ElementId } from '../types';

/** lao: lướt thẳng mấy nhịp; theo: vòng đỏ rơi xuống chỗ người vừa đứng; hoa: sáu vòng quanh thân, chừa khe;
 *  quet: quạt rộng bên này rồi bên kia; dam: đạp dưới chân rồi lan ra vành ngoài; luoi: ba vệt dọc rồi ba vệt ngang;
 *  xoay: chữ thập dài qua thân, mỗi nhịp xoay thêm một góc, bước theo chiều xoay thì thoát */
export type LordMove = 'lao' | 'theo' | 'hoa' | 'quet' | 'dam' | 'luoi' | 'xoay';

export interface LordKit {
  el: ElementId;
  c: string;
  /** trình tự ra đòn, xoay vòng */
  moves: LordMove[];
  /** nghỉ giữa hai đòn, giây; còn nửa máu thì nhanh hơn một phần tư */
  every: number;
  /** vòng đỏ để lại đất cháy */
  lua?: boolean;
  /** câu hiện trên đầu khi còn nửa máu */
  gian: string;
}

export const LORDS: Record<string, LordKit> = {
  ho_vuong: { el: 'bang', c: '#cfeeff', moves: ['lao', 'theo', 'hoa'], every: 1.5, gian: 'tuyết nổi quanh nó' },
  quy_vuong: { el: 'phong', c: '#b8f0d0', moves: ['quet', 'theo', 'quet', 'hoa'], every: 1.6, gian: 'gió nổi trong chùa' },
  viem_nhan_vuong: {
    el: 'hoa',
    c: '#ffb46a',
    moves: ['dam', 'theo', 'quet', 'theo'],
    every: 1.8,
    lua: true,
    gian: 'đất đỏ rực lên',
  },
  loi_chuong: { el: 'loi', c: '#c8b8ff', moves: ['luoi', 'theo', 'dam', 'luoi'], every: 1.7, gian: 'sét chạy khắp mình' },
  bang_hau: { el: 'bang', c: '#9adcff', moves: ['xoay', 'theo', 'lao'], every: 1.5, gian: 'băng trên tay nứt ra' },
  dao_cong: { el: 'thuy', c: '#8ab8ff', moves: ['theo', 'quet', 'theo', 'hoa'], every: 1.5, gian: 'nước sông dâng lên' },
  kinh_vuong: { el: 'kim', c: '#ffe0a8', moves: ['xoay', 'theo', 'xoay', 'hoa'], every: 1.6, gian: 'mặt gương rạn' },
  thu_vuong: { el: 'moc', c: '#a8e0a0', moves: ['luoi', 'dam', 'hoa'], every: 1.6, gian: 'rễ trồi khắp đảo' },
};

/** Số đo từng đòn: tầm, thời gian báo trước (giây), sát thương nhân với công; tho là lao xong đứng thở bấy lâu, chỗ để đánh trả */
export const LORD_HIT = {
  lao: { len: 230, half: 22, warn: 0.75, dmg: 1.15, nhip: 2, tho: 1.1 },
  theo: { r: 38, warn: 0.85, dmg: 1, nhip: 3, cach: 0.42 },
  hoa: { r: 40, xa: 84, warn: 1, dmg: 1.1, so: 6 },
  quet: { r: 132, arc: 0.95, warn: 0.8, dmg: 1.2 },
  dam: { r: 80, ngoai: 158, warn: 0.9, dmg: 1.3 },
  luoi: { len: 340, half: 17, cach: 66, warn: 0.95, dmg: 1.15 },
  xoay: { len: 190, half: 18, trong: 40, warn: 0.95, dmg: 1.1, nhip: 3, cach: 0.6, goc: 0.52 },
} as const;
