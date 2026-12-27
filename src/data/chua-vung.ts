// Chúa vùng (T35, docs/42): mỗi đại lục một con Trung kỳ và một con Hậu kỳ, bốn khu Hiểm Địa Tứ Lục và bốn khu Thượng Không Phù Châu mỗi khu một con, mỗi con một lối đánh ghép từ các đòn chung. Luật ở src/core/chua-vung.ts. Chỉ dữ liệu.
import type { ElementId } from '../types';
import { LORDS_HOA_THAN } from './chua-vung-hoa-than';

/** lao: lướt thẳng mấy nhịp; theo: vòng đỏ rơi xuống chỗ người vừa đứng; hoa: sáu vòng quanh thân, chừa khe;
 *  quet: quạt rộng bên này rồi bên kia; dam: đạp dưới chân rồi lan ra vành ngoài; luoi: ba vệt dọc rồi ba vệt ngang;
 *  xoay: chữ thập dài qua thân, mỗi nhịp xoay thêm một góc, bước theo chiều xoay thì thoát;
 *  gom: vành ngoài nổ trước rồi khép dần vào giữa, chạy ra sau lưng vành vừa nổ; tu: quạt trước sau rồi quạt hai bên;
 *  mua: rơi khắp sân, chừa khe, chỗ rơi để lại độc hoặc tơ;
 *  giat: từng dải dây chắn ngang quét từ gần ra xa, dải nào cũng hở một khe, khe lệch qua lệch lại;
 *  sao: hàng sao rơi đuổi theo hướng đang chạy, chạy thẳng mãi thì trúng, rẽ ngang thì thoát */
export type LordMove = 'lao' | 'theo' | 'hoa' | 'quet' | 'dam' | 'luoi' | 'xoay' | 'gom' | 'tu' | 'mua' | 'giat' | 'sao';

export interface LordKit {
  el: ElementId;
  c: string;
  /** trình tự ra đòn, xoay vòng */
  moves: LordMove[];
  /** nghỉ giữa hai đòn, giây; còn nửa máu thì nhanh hơn một phần tư */
  every: number;
  /** vòng đỏ để lại đất cháy */
  lua?: boolean;
  /** chỗ rơi của đòn mưa để lại gì */
  rot?: 'doc' | 'to';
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
  // Hiểm Địa Tứ Lục (bước 3)
  thu_mau: {
    el: 'moc',
    c: '#e6d8ff',
    moves: ['gom', 'mua', 'lao', 'theo'],
    every: 1.5,
    rot: 'to',
    gian: 'tơ khắp rừng rung lên',
  },
  cot_soai: { el: 'tho', c: '#ffd9a0', moves: ['tu', 'theo', 'quet', 'dam'], every: 1.5, gian: 'xương trên đường đứng dậy' },
  xa_hau: { el: 'hoa', c: '#ff9a80', moves: ['mua', 'quet', 'lao', 'gom'], every: 1.4, rot: 'doc', gian: 'vảy đỏ dựng lên' },
  thach_tuong: { el: 'loi', c: '#c8a8ff', moves: ['tu', 'xoay', 'gom', 'luoi', 'mua'], every: 1.5, gian: 'sáu tay cùng mở ra' },
  // Thượng Không Phù Châu (T49)
  dien_vuong: { el: 'phong', c: '#ffb8a0', moves: ['giat', 'theo', 'quet', 'giat'], every: 1.4, gian: 'trăm dải đuôi bung ra' },
  ngoc_tuong: { el: 'kim', c: '#c8f4e0', moves: ['tu', 'xoay', 'dam', 'quet'], every: 1.4, gian: 'vành ngọc quay nhanh dần' },
  loi_man: { el: 'loi', c: '#c0b0ff', moves: ['luoi', 'sao', 'gom', 'theo'], every: 1.3, gian: 'cả hồ sét trắng xóa' },
  nga_mau: {
    el: 'bang',
    c: '#d0dcff',
    moves: ['sao', 'lao', 'theo', 'mua', 'lao', 'theo', 'giat'],
    every: 1.1,
    gian: 'phấn sao phủ kín vách',
  },
  // Tinh Không Cổ Chiến Trường (T97)
  ...LORDS_HOA_THAN,
  // Vấn Tâm Tháp (T43): bóng của chính người chơi, hệ và màu lấy theo linh căn đầu
  tam_anh: {
    el: 'kim',
    c: '#b9a6ff',
    moves: ['lao', 'xoay', 'theo', 'quet', 'luoi', 'gom'],
    every: 1.3,
    gian: 'bóng nhìn thẳng vào mình',
  },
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
  gom: { vanh: [182, 124, 66], warn: 0.95, cach: 0.55, dmg: 1.15 },
  tu: { r: 156, arc: 0.6, warn: 0.85, cach: 0.7, dmg: 1.15 },
  mua: { r: 34, xa: 150, giua: 82, so: 9, warn: 0.95, dmg: 1, de: 4 },
  giat: { half: 13, dai: 170, khe: 30, lech: 34, dau: 46, cach: 46, so: 4, nhip: 0.3, warn: 0.95, dmg: 1.1 },
  sao: { r: 31, cach: 46, so: 6, nhip: 0.15, warn: 0.9, dmg: 1.05 },
} as const;
