// Trời của bốn đại lục, Hiểm Địa Tứ Lục, Thượng Không Phù Châu và Tinh Không Cổ Chiến Trường (T26, docs/33 mục 6): một ngày dài mấy phút, màu đêm, màu sớm chiều, thời tiết từng nơi hay gặp.
// Chỉ là cảnh: không số nào ở đây dính tới luật đánh.
import type { RegionId } from '../types';

export type WeatherKind = 'quang' | 'tuyet' | 'cat' | 'mua';

export interface Weather {
  k: WeatherKind;
  /** sức của trời, 0 tới 1: 0,4 là nhẹ, 1 là bão */
  s: number;
  /** chữ hiện cạnh bản đồ nhỏ */
  n: string;
  /** phần hay gặp, cả bảng cộng lại là 100 */
  w: number;
}

/** Một ngày trong game dài 24 phút thật, tức mỗi giờ là một phút */
export const DAY_MS = 24 * 60 * 1000;
/** Cứ bốn giờ trong game thì trời đổi một lần */
export const SLOT_HOURS = 4;
/** Trời đổi từ từ trong chừng này giờ ở đầu và cuối mỗi lượt */
export const FADE_HOURS = 0.4;

/** Giờ trời bắt đầu tối, tối hẳn, bắt đầu sáng, sáng hẳn */
export const DUSK = [17.5, 19.5] as const;
export const DAWN = [4.5, 6.5] as const;

/** Màu ánh trăng phủ lên cảnh khi đêm xuống: xanh lạnh, đủ sáng để còn thấy đường */
export const NIGHT: Record<RegionId, number> = {
  tuyet: 0x6c84bc,
  truc: 0x7c98ba,
  viem: 0x7a70a4,
  dao: 0x5c7cac,
  giua: 0x74789c,
  troi: 0x7a86c4,
  sao: 0x6c72b8,
};

/** Nắng sớm và nắng chiều */
export const WARM = { sang: 0xffd0b0, chieu: 0xff9c68 };

/** Nắng chiều và mây bão nhuộm cảnh nhiều nhất bấy nhiêu phần */
export const WARM_MAX = 0.55;
export const GLOOM: Record<WeatherKind, [number, number]> = {
  quang: [0xffffff, 0],
  tuyet: [0xa8b8d4, 0.34],
  cat: [0xe0b078, 0.42],
  mua: [0x8a9cb8, 0.46],
};

export const WEATHER: Record<RegionId, Weather[]> = {
  tuyet: [
    { k: 'quang', s: 0, n: 'trời quang', w: 35 },
    { k: 'tuyet', s: 0.45, n: 'tuyết rơi', w: 40 },
    { k: 'tuyet', s: 1, n: 'bão tuyết', w: 25 },
  ],
  truc: [
    { k: 'quang', s: 0, n: 'trời quang', w: 65 },
    { k: 'mua', s: 0.4, n: 'mưa bụi', w: 35 },
  ],
  viem: [
    { k: 'quang', s: 0, n: 'trời quang', w: 50 },
    { k: 'cat', s: 0.5, n: 'gió cát', w: 32 },
    { k: 'cat', s: 1, n: 'bão cát', w: 18 },
  ],
  dao: [
    { k: 'quang', s: 0, n: 'trời quang', w: 45 },
    { k: 'mua', s: 0.5, n: 'mưa biển', w: 35 },
    { k: 'mua', s: 1, n: 'mưa giông', w: 20 },
  ],
  // bốn hướng gió gặp nhau: trời đổi liên tục
  giua: [
    { k: 'quang', s: 0, n: 'trời quang', w: 34 },
    { k: 'cat', s: 0.4, n: 'gió bụi', w: 26 },
    { k: 'mua', s: 0.5, n: 'mưa rào', w: 24 },
    { k: 'tuyet', s: 0.4, n: 'mưa tuyết', w: 16 },
  ],
  // trên mây nên ít khi có gì che nắng, chỉ thỉnh thoảng mây mưa kéo ngang
  troi: [
    { k: 'quang', s: 0, n: 'trời quang', w: 66 },
    { k: 'mua', s: 0.4, n: 'mưa mây', w: 22 },
    { k: 'mua', s: 1, n: 'mưa giông', w: 12 },
  ],
  // rìa tinh không: trời sao trong vắt, thỉnh thoảng bụi sao hoặc gió kiếp quét ngang
  sao: [
    { k: 'quang', s: 0, n: 'trời sao', w: 58 },
    { k: 'tuyet', s: 0.35, n: 'bụi sao', w: 28 },
    { k: 'mua', s: 0.85, n: 'gió kiếp', w: 14 },
  ],
};

/** Mười hai canh giờ, giờ Tý bắt đầu lúc 23 giờ */
export const HOURS = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
