// Kiểu dữ liệu của trận Thiên Kiếp đang diễn ra (T03). Dùng qua types.ts.
import type { KiepVolley } from './data/thien-kiep';

/** Chỉ số so trước và sau khi đột phá */
export interface HeroStatLine {
  max: number;
  mpMax: number;
  atk: number;
  df: number;
}

export interface KiepRun {
  /** đại cảnh giới sắp lên */
  realm: number;
  waves: number;
  /** đợt đang đánh, đếm từ 0 */
  wave: number;
  /** tu: đang ngưng tụ; truot: ngưng tụ hỏng; mo: mây tụ; danh: sét đang giáng; qua: đã lên; guc: đã gục */
  phase: 'tu' | 'truot' | 'mo' | 'danh' | 'qua' | 'guc';
  /** giây trong đợt (hoặc trong lúc mây tụ, lúc đã qua) */
  w: number;
  /** giây từ lúc sét bắt đầu giáng */
  t: number;
  /** các loạt còn lại của đợt này: [giây trong đợt, kiểu] */
  plan: [number, KiepVolley][];
  /** tu vi đã mất vì trượt hoặc gục */
  mat: number;
  /** số tia đã trúng người */
  hits: number;
  /** độ sáng chớp cả màn hiện tại, lúc chớp gần nhất, tổng số lần */
  flash: number;
  flashT: number;
  flashes: number;
  soundT: number;
  truoc: HeroStatLine;
  sau?: HeroStatLine;
}
