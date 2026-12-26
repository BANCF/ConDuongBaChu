// Sinh ra bởi cong-cu/blender/dong_con.py (T88), không sửa tay. Tọa kỵ bay: tấm có 12 cột nhịp nối vòng, đứng yên cũng vỗ vây.
import type { ThuId } from './thu-cuoi';

/** Mấy cột nhịp */
export const BAY_NHIP: Partial<Record<ThuId, number>> = { bang_con: 12 };
export const BAY_TAM = { bang_con: [320, 256, 160, 240] as [number, number, number, number] };
/** Chỗ ngồi theo hướng rồi theo nhịp (điểm của cảnh) */
export const BAY_GHE: Partial<Record<ThuId, [number, number][][]>> = {
  bang_con: [
    [
      [12, 65],
      [12.2, 65.7],
      [12.6, 66.4],
      [13.1, 67],
      [13.5, 67.2],
      [13.7, 67],
      [13.7, 66.5],
      [13.5, 65.8],
      [13.1, 65.2],
      [12.7, 64.6],
      [12.2, 64.4],
      [12, 64.5],
    ],
  ],
};
/** Chót đuôi theo hướng rồi theo nhịp: lệch ngang, cao hơn chân */
export const BAY_DUOI: Partial<Record<ThuId, [number, number][][]>> = {
  bang_con: [
    [
      [-50.5, 57.9],
      [-50.7, 55.5],
      [-51.2, 55.5],
      [-51.8, 57.8],
      [-52.4, 61.8],
      [-52.8, 66.6],
      [-52.8, 70.6],
      [-52.6, 72.9],
      [-52.1, 72.8],
      [-51.5, 70.4],
      [-51, 66.4],
      [-50.6, 61.8],
    ],
  ],
};
