// Hào quang lấp lánh quanh tọa kỵ, linh thú và cánh (T90, docs/98): mỗi con một cặp màu, một kiểu hạt. Chỉ dữ liệu.
import type { ThuId } from './thu-cuoi';

/** Kiểu hạt: sao bốn cánh, tàn lửa bay lên, tuyết rơi, mây khói, lá ngọc, tia chớp */
export type KieuHao = 'sao' | 'lua' | 'tuyet' | 'may' | 'la' | 'set';
export interface HaoDef {
  /** màu quầng ôm sát thân */
  c: string;
  /** màu hạt và đốm sáng bay quanh */
  h: string;
  k: KieuHao;
  /** mạnh cỡ nào, 0 tới 1 */
  m: number;
}

export const HAO_THU: Record<ThuId, HaoDef> = {
  o_van: { c: '#8a5cff', h: '#d9c2ff', k: 'may', m: 0.6 },
  bach_kiem: { c: '#9fd4ff', h: '#cfe8ff', k: 'sao', m: 0.65 },
  tuyet_ung: { c: '#7fd8ff', h: '#eafaff', k: 'tuyet', m: 0.75 },
  viem_lan: { c: '#ff6a2a', h: '#ffd27a', k: 'lua', m: 0.9 },
  thien_ma: { c: '#ffd98a', h: '#fff6d8', k: 'sao', m: 0.9 },
  tu_su: { c: '#a86cff', h: '#ffd87a', k: 'set', m: 1 },
  bang_con: { c: '#3fbfe8', h: '#9ffff0', k: 'tuyet', m: 1 },
  giap_quy: { c: '#4fd8a0', h: '#d8ffe6', k: 'la', m: 0.55 },
  ngan_ho: { c: '#b8d0f0', h: '#cfe8ff', k: 'sao', m: 0.6 },
  kim_dieu: { c: '#ffc23c', h: '#fff0b8', k: 'sao', m: 0.6 },
  lam_ho: { c: '#5fa4ff', h: '#e4ccff', k: 'lua', m: 0.7 },
  au_long: { c: '#38d890', h: '#e0ffc8', k: 'la', m: 1 },
  au_tuoc: { c: '#ff7a2a', h: '#ffe08a', k: 'lua', m: 1 },
  au_quy: { c: '#3fa8e8', h: '#cff2ff', k: 'may', m: 0.95 },
  au_ho: { c: '#ffcf4a', h: '#fff8d8', k: 'sao', m: 1 },
};

/** Cánh nét cao theo mã ở nguoi-net.ts */
export const HAO_CANH: Record<string, HaoDef> = {
  phuong: { c: '#ff7a2a', h: '#ffe08a', k: 'lua', m: 1 },
  hac_long: { c: '#8a4cff', h: '#ff7a9a', k: 'may', m: 0.8 },
  hao_quang: { c: '#ffb83a', h: '#ffe9a0', k: 'sao', m: 1 },
  bang: { c: '#4fb8ff', h: '#b8f0ff', k: 'tuyet', m: 0.9 },
  loi: { c: '#7f9cff', h: '#f0ecff', k: 'set', m: 1 },
  van_kiem: { c: '#ffc85a', h: '#fff4cc', k: 'sao', m: 0.85 },
  hoa_diep: { c: '#ff9ac8', h: '#fff0f8', k: 'la', m: 0.8 },
  co_quan: { c: '#5fd8b0', h: '#ffe6a8', k: 'sao', m: 0.6 },
  tinh_ha: { c: '#8a78ff', h: '#e8f0ff', k: 'sao', m: 1 },
};
