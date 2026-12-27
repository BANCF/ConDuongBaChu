// Hình vẽ tay thêm ngoài bộ T72 (T101, docs/108): số tờ tính trong TO_THEM, còn lại như khung-ve.ts. Do cong-cu/hinh/dong_tran_thap.py ghi ra.
import type { KhungVe } from './khung-ve';

export const TO_THEM: readonly string[] = ['tran-thap'];

export const KHUNG_THEM: Readonly<Record<string, KhungVe>> = {
  'dai/tran_dich': [0, 0, 0, 344, 255, 0.5, 0.489, 2],
  'dai/cong_khu': [0, 346, 0, 268, 206, 0.5, 0.464, 2],
  'p/van_tam_thap': [0, 616, 0, 227, 544, 0.5, 0.955, 2],
};
