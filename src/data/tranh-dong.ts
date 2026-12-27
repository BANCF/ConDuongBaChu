// Tranh động của chiêu thức (T89, docs/107): mỗi linh căn một tấm trong hinh/tranh/. File do cong-cu/hinh/dong_tranh_dong.py ghi ra, đừng sửa tay.
// VFX: KanaWorks_AI (@KanaWorks_AI), giấy phép ở docs/06.

/** Một cảnh động: x, y của ô đầu, rộng và cao một ô, số ô mỗi hàng, số khung, gốc đứng theo bề cao (0 tới 1), 1 là mọc từ đất, 1 là lặp */
export type CanhDong = readonly [number, number, number, number, number, number, number, number, number];

export interface TamDong {
  w: number;
  h: number;
  canh: Record<string, CanhDong>;
}

export const TRANH_DONG: Record<string, TamDong> = {
  hoa: {
    w: 1280,
    h: 1422,
    canh: {
      no: [0, 0, 159, 150, 8, 14, 0.536, 0, 0],
      lon: [0, 300, 172, 169, 7, 14, 0.513, 0, 0],
      cot: [0, 638, 119, 233, 10, 14, 0.935, 1, 0],
      dan: [0, 1104, 126, 136, 10, 10, 0.514, 0, 1],
      sao: [0, 1240, 149, 91, 8, 10, 0.51, 0, 1],
    },
  },
  thuy: {
    w: 1280,
    h: 1056,
    canh: {
      no: [0, 0, 150, 154, 8, 14, 0.514, 0, 0],
      lon: [0, 308, 162, 152, 7, 14, 0.505, 0, 0],
      cot: [0, 612, 113, 222, 11, 14, 0.932, 1, 0],
    },
  },
  bang: {
    w: 1280,
    h: 896,
    canh: {
      no: [0, 0, 155, 150, 8, 14, 0.51, 0, 0],
      gai: [0, 300, 169, 112, 7, 14, 0.9, 1, 0],
      dan: [0, 524, 130, 135, 9, 10, 0.511, 0, 1],
      ten: [0, 794, 136, 51, 9, 10, 0.557, 0, 1],
    },
  },
  loi: {
    w: 1280,
    h: 746,
    canh: {
      no: [0, 0, 155, 151, 8, 14, 0.51, 0, 0],
      cot: [0, 302, 121, 222, 10, 14, 0.932, 1, 0],
    },
  },
  phong: {
    w: 1280,
    h: 772,
    canh: {
      no: [0, 0, 155, 148, 8, 14, 0.925, 1, 0],
      cot: [0, 296, 134, 238, 9, 14, 0.937, 1, 0],
    },
  },
  tho: {
    w: 1280,
    h: 1018,
    canh: {
      no: [0, 0, 155, 152, 8, 14, 0.505, 0, 0],
      cot: [0, 304, 119, 223, 10, 14, 0.932, 1, 0],
      gai: [0, 750, 165, 134, 7, 14, 0.917, 1, 0],
    },
  },
  kim: {
    w: 1280,
    h: 770,
    canh: {
      no: [0, 0, 147, 150, 8, 14, 0.5, 0, 0],
      cot: [0, 300, 134, 235, 9, 14, 0.936, 1, 0],
    },
  },
  moc: {
    w: 1280,
    h: 875,
    canh: {
      no: [0, 0, 158, 153, 8, 14, 0.512, 0, 0],
      cot: [0, 306, 118, 223, 10, 14, 0.932, 1, 0],
      dan: [0, 752, 123, 123, 10, 10, 0.505, 0, 1],
    },
  },
  chung: {
    w: 1280,
    h: 1848,
    canh: {
      hao: [0, 0, 129, 183, 9, 12, 0.917, 1, 1],
      tu: [0, 366, 182, 182, 7, 16, 0.502, 0, 0],
      khien: [0, 912, 175, 172, 7, 10, 0.509, 0, 1],
      chem: [0, 1256, 154, 142, 8, 12, 0.473, 0, 0],
      toi: [0, 1540, 159, 154, 8, 14, 0.512, 0, 0],
    },
  },
};
