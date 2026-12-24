// Ngày đêm và thời tiết (T26, docs/33 mục 6): từ một mốc thời gian suy ra giờ, độ tối và trời của từng đại lục.
// Lõi không đọc đồng hồ: ai gọi thì đưa mốc vào. Cùng một mốc thì mọi người chơi thấy cùng một bầu trời.
import {
  DAWN,
  DAY_MS,
  DUSK,
  FADE_HOURS,
  GLOOM,
  HOURS,
  NIGHT,
  SLOT_HOURS,
  WARM,
  WARM_MAX,
  WEATHER,
  type Weather,
} from '../data/troi';
import type { RegionId, Zone } from '../types';
import { clamp, mixRgb } from './math';

export interface Sky {
  /** giờ trong game, 0 tới 24 */
  h: number;
  /** 0 là ban ngày, 1 là đêm hẳn */
  dem: number;
  /** nắng sớm nắng chiều đậm tới đâu, 0 tới 1 */
  am: number;
  /** trời đang thế nào và đã đậm tới đâu (đã nhân với sức của nó) */
  tiet: Weather;
  k: number;
}

const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

export const nightOf = (h: number): number => (h < 12 ? 1 - smooth(DAWN[0], DAWN[1], h) : smooth(DUSK[0], DUSK[1], h));

/** Nắng xiên: đậm nhất lúc trời vừa sáng hẳn và lúc sắp tối */
export function warmOf(h: number): number {
  const mid = h < 12 ? DAWN[1] - 0.2 : DUSK[0] + 0.1;
  return clamp(1 - Math.abs(h - mid) / 1.5, 0, 1);
}

/** Số giả ngẫu nhiên từ 0 tới 1, cùng lượt cùng đại lục thì luôn ra một số */
function roll(slot: number, reg: RegionId): number {
  let t = (slot * 0x9e3779b1 + reg.charCodeAt(0) * 0x85ebca6b + reg.length * 0xc2b2ae35) | 0;
  t = Math.imul(t ^ (t >>> 15), 0x2c1b3c6d);
  t = Math.imul(t ^ (t >>> 12), 0x297a2d39);
  return ((t ^ (t >>> 15)) >>> 0) / 4294967296;
}

/** Trời của lượt thứ slot ở một đại lục */
export function weatherAt(slot: number, reg: RegionId): Weather {
  const list = WEATHER[reg];
  let x = roll(slot, reg) * 100;
  for (const q of list) {
    x -= q.w;
    if (x < 0) {
      return q;
    }
  }
  return list[0];
}

export function skyAt(ms: number, reg: RegionId): Sky {
  const hours = (ms / DAY_MS) * 24;
  const h = ((hours % 24) + 24) % 24;
  const slot = Math.floor(hours / SLOT_HOURS);
  const into = hours - slot * SLOT_HOURS;
  const tiet = weatherAt(slot, reg);
  // hai lượt liền nhau cùng một kiểu trời thì nối luôn, không tắt đi rồi bật lại
  const edge = (other: number, t: number) => (weatherAt(other, reg) === tiet ? 1 : clamp(t / FADE_HOURS, 0, 1));
  const k = tiet.s * Math.min(edge(slot - 1, into), edge(slot + 1, SLOT_HOURS - into));
  return { h, dem: nightOf(h), am: warmOf(h), tiet, k };
}

/** Khu có trời trên đầu: không phải hang, bí cảnh hay Vấn Kiếp Đài */
export const openSky = (z: Zone | null | undefined): boolean => !!z && !z.kin && !z.instance && !z.lang && !z.kiep;

/** Màu ánh sáng nền của khu dưới bầu trời này. Khu vốn đã tối (có amb riêng) thì đêm chỉ tối thêm chút ít. */
export function ambientOf(base: number, reg: RegionId, s: Sky, dim: boolean): number {
  const [gc, gk] = GLOOM[s.tiet.k];
  let c = mixRgb(base, s.h < 12 ? WARM.sang : WARM.chieu, s.am * WARM_MAX * (dim ? 0.5 : 1));
  c = mixRgb(c, gc, s.k * gk * (1 - s.dem * 0.6));
  return mixRgb(c, NIGHT[reg], s.dem * (dim ? 0.45 : 1));
}

/** Canh giờ: "Tuất" */
export const hourName = (h: number): string => HOURS[Math.floor(((h + 1) % 24) / 2)];

/** Dòng cạnh bản đồ nhỏ: "Giờ Tuất, tuyết rơi" */
export function skyLine(s: Sky): string {
  const part = s.dem > 0.5 ? 'đêm quang' : 'trời quang';
  return `Giờ ${hourName(s.h)}, ${s.k > 0.12 ? s.tiet.n : part}`;
}
