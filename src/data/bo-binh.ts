// Bộ riêng của mười sáu dạng binh khí (T111, docs/117): tiền tố mã chiêu và khí ấn. Chỉ dữ liệu.
import type { DangId } from '../types';
import { CAM_AN } from './bo/cam';
import { CON_AN } from './bo/con-bo';
import { DINHBA_AN } from './bo/dinhba';
import { HOAN_AN } from './bo/hoan';
import { KICH_AN } from './bo/kich';
import { LIEM_AN } from './bo/liem';
import { LOANDAO_AN } from './bo/loandao';
import { NHUYENKIEM_AN } from './bo/nhuyenkiem';
import { NO_AN } from './bo/no';
import { PHATTRAN_AN } from './bo/phattran';
import { PHIDAO_AN } from './bo/phidao';
import { PHIEN_AN } from './bo/phien';
import { PHU_AN } from './bo/phu';
import { SONGKIEM_AN } from './bo/songkiem';
import { TRAO_AN } from './bo/trao';
import { TRONGKIEM_AN } from './bo/trongkiem';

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
  trao: TRAO_AN,
  hoan: HOAN_AN,
  no: NO_AN,
  phi_dao: PHIDAO_AN,
  song_kiem: SONGKIEM_AN,
  trong_kiem: TRONGKIEM_AN,
  nhuyen_kiem: NHUYENKIEM_AN,
  loan_dao: LOANDAO_AN,
  phu: PHU_AN,
  con: CON_AN,
  kich: KICH_AN,
  dinh_ba: DINHBA_AN,
};
