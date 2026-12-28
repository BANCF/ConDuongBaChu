// Sinh ra bởi cong-cu/hinh/yeu3d/dong_ky.py (T59), không sửa tay. Tấm hình tọa kỵ và linh thú: 5 cột nhịp, 3 hàng hướng, tranh gấp đôi cỡ cảnh.
import { BAY_GHE, BAY_TAM } from './thu-bay';
import type { ThuId } from './thu-cuoi';

/** Mỗi tấm: rộng, cao một ô; điểm đặt chân trong ô (điểm của tranh) */
export const THU_TAM: Record<ThuId, [number, number, number, number]> = {
  o_van: [194, 156, 107, 143],
  bach_kiem: [206, 162, 96, 151],
  tuyet_ung: [210, 184, 134, 174],
  viem_lan: [212, 214, 111, 174],
  thien_ma: [200, 176, 115, 168],
  tu_su: [252, 224, 137, 188],
  giap_quy: [120, 70, 62, 63],
  ngan_ho: [116, 78, 60, 71],
  kim_dieu: [94, 86, 61, 74],
  lam_ho: [122, 84, 79, 75],
  au_long: [132, 110, 69, 100],
  au_tuoc: [98, 94, 68, 87],
  au_quy: [126, 78, 71, 72],
  au_ho: [126, 90, 64, 79],
  ...BAY_TAM,
};

/** Con mới có tranh nhìn nghiêng: tấm chỉ có một hàng, đi hướng nào cũng nhìn ngang */
export const THU_MOT: ThuId[] = [
  'o_van',
  'bach_kiem',
  'tuyet_ung',
  'thien_ma',
  'giap_quy',
  'ngan_ho',
  'kim_dieu',
  'lam_ho',
  'au_long',
  'au_tuoc',
  'au_quy',
  'au_ho',
  'bang_con',
];

/** Chỗ ngồi trên lưng theo hướng rồi theo nhịp: lệch ngang, cao hơn chân (điểm của cảnh, lúc con thú chưa lật) */
export const THU_GHE: Partial<Record<ThuId, [number, number][][]>> = {
  o_van: [
    [
      [1.2, 45.5],
      [0.9, 45.5],
      [1.2, 46.6],
      [1.4, 45.5],
      [1.2, 46.6],
    ],
  ],
  bach_kiem: [
    [
      [0, 45.5],
      [-0.3, 45.5],
      [0, 46.5],
      [0.3, 45.5],
      [0, 46.5],
    ],
  ],
  tuyet_ung: [
    [
      [-8.3, 52],
      [-10.1, 52],
      [-10.5, 54.6],
      [-10.1, 56.5],
      [-9.6, 54.1],
    ],
  ],
  viem_lan: [
    [
      [-0.3, 44.3],
      [-0.3, 46.3],
      [-0.3, 44.7],
      [-0.3, 46.1],
      [-0.3, 44.4],
    ],
    [
      [-0.5, 45.4],
      [-0.5, 47.4],
      [-0.5, 45.8],
      [-0.5, 47.3],
      [-0.5, 45.5],
    ],
    [
      [0.3, 43.2],
      [0.3, 45.2],
      [0.3, 43.6],
      [0.3, 45],
      [0.3, 43.3],
    ],
  ],
  thien_ma: [
    [
      [1.9, 45.5],
      [1.6, 46],
      [1.9, 47.5],
      [2.1, 45.9],
      [1.9, 47.5],
    ],
  ],
  tu_su: [
    [
      [-1.5, 41.8],
      [-1.5, 41.2],
      [-1.5, 42.9],
      [-1.5, 41.2],
      [-1.5, 42.9],
    ],
    [
      [-2.8, 42.2],
      [-2.8, 41.6],
      [-2.8, 43.3],
      [-2.8, 41.6],
      [-2.8, 43.3],
    ],
    [
      [1.7, 39],
      [1.7, 38.5],
      [1.7, 40.1],
      [1.7, 38.5],
      [1.7, 40.1],
    ],
  ],
  ...BAY_GHE,
};
