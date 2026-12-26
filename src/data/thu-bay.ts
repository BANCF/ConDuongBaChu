// Sinh ra bởi cong-cu/hinh/ve_con.py (T88), không sửa tay. Tọa kỵ bay: tấm có 12 cột nhịp nối vòng, đứng yên cũng vỗ vây.
import type { ThuId } from './thu-cuoi';

/** Mấy cột nhịp */
export const BAY_NHIP: Partial<Record<ThuId, number>> = { bang_con: 12 };
export const BAY_TAM = { bang_con: [300, 224, 158, 206] as [number, number, number, number] };
/** Chỗ ngồi theo hướng rồi theo nhịp (điểm của cảnh) */
export const BAY_GHE: Partial<Record<ThuId, [number, number][][]>> = {
  bang_con: [
    [
      [12.3, 66],
      [12.3, 65.6],
      [12.3, 64.8],
      [12.3, 63.9],
      [12.3, 63.1],
      [12.3, 62.7],
      [12.3, 62.7],
      [12.3, 63.1],
      [12.3, 63.9],
      [12.3, 64.8],
      [12.3, 65.6],
      [12.3, 66],
    ],
  ],
};
/** Chót đuôi theo hướng rồi theo nhịp: lệch ngang, cao hơn chân */
export const BAY_DUOI: Partial<Record<ThuId, [number, number][][]>> = {
  bang_con: [
    [
      [-59, 61],
      [-59, 64.2],
      [-59, 66.5],
      [-59, 67.3],
      [-59, 66.5],
      [-59, 64.2],
      [-59, 61],
      [-59, 57.9],
      [-59, 55.5],
      [-59, 54.7],
      [-59, 55.5],
      [-59, 57.8],
    ],
  ],
};
