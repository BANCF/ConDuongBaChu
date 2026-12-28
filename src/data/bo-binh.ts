// Bộ riêng của mười sáu dạng binh khí (T111, docs/117): tiền tố mã chiêu và khí ấn. Chỉ dữ liệu.
import type { DangId } from '../types';
import { CAM_AN } from './bo/cam';
import { LIEM_AN } from './bo/liem';
import { PHATTRAN_AN } from './bo/phattran';
import { PHIEN_AN } from './bo/phien';

/** Khí ấn đặt ở đâu: 'dat' nằm trên sân, 'than' xoay quanh người, 'quai' bám trên quái */
export type AnKieu = 'dat' | 'than' | 'quai';

export interface BoBinhDef {
  /** Tiền tố mã chiêu, không có gạch dưới: phien_k, songkiem_linh */
  pre: string;
  an: { n: string; ic: string; d: string; kieu: AnKieu };
}

/** Tiền tố mã chiêu của mọi dạng. Đã vào bản lưu thì không đổi. */
export const BO_PRE: Record<DangId, string> = {
  song_kiem: 'songkiem',
  trong_kiem: 'trongkiem',
  phu: 'phu',
  liem: 'liem',
  con: 'con',
  trao: 'trao',
  no: 'no',
  phien: 'phien',
  nhuyen_kiem: 'nhuyenkiem',
  loan_dao: 'loandao',
  kich: 'kich',
  dinh_ba: 'dinhba',
  hoan: 'hoan',
  phi_dao: 'phidao',
  cam: 'cam',
  phat_tran: 'phattran',
};

/** Dạng đã có bộ riêng. Dạng chưa có tên ở đây vẫn dùng chiêu, khí ấn, thuần thục của loại gốc. */
export const BO_RIENG: Partial<Record<DangId, BoBinhDef>> = {
  phien: PHIEN_AN,
  liem: LIEM_AN,
  cam: CAM_AN,
  phat_tran: PHATTRAN_AN,
};
