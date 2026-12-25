// Đồ dùng chung của các nội tại Huyền cấp (T46, docs/51): sổ nhớ của ván, chọn mục tiêu, nhịp mờ vào mờ ra.
import type { Foe, Point } from '../types';
import { nearestFoe } from './foes';
import { clamp, dist } from './math';
import { game } from './state';

/** Những gì phải nhớ trong một ván: hạn của giáp vàng, giảm đòn các cấp, số hồn trong hồ lô, dấu gương trên từng con */
export interface Nho {
  of: unknown;
  giapT: number;
  giapV: number;
  giamCap: { t: number; v: number }[];
  hon: number;
  kinh: WeakMap<Foe, { t: number; v: number }>;
  lanVe: WeakMap<Foe, number>;
}
const moi = (of: unknown): Nho => ({ of, giapT: 0, giapV: 0, giamCap: [], hon: 0, kinh: new WeakMap(), lanVe: new WeakMap() });
let nho = moi(null);
export const lay = () => (nho.of === game ? nho : (nho = moi(game)));

/** Đòn của nội tại không để lại ấn, không kích phản ứng */
export const NT = { noReact: 1 };
export const song = (e: Foe) => !e.dead && !(e.born > 0) && !e.retreat;
export const quanh = (o: Point, r: number) => game.foes.filter((e) => song(e) && dist(e, o) < r + e.r);
/** Mờ vào rồi mờ ra trong l giây */
export const ra = (t: number, l: number, vao = 6, tat = 4) => Math.min(1, t * vao) * clamp((l - t) * tat, 0, 1);
/** Chỗ tung chiêu nhắm tới: quái gần nhất, không có thì trước mặt */
export function dich(r = 190): Point {
  const p = game.p;
  const e = nearestFoe(p, r);
  return e ? { x: e.x, y: e.y } : { x: p.x + Math.cos(p.aim) * 60, y: p.y + Math.sin(p.aim) * 60 };
}
/** Cùng một hình vẽ trên một con quái thì cách nhau chừng này giây */
export const VE_LAI = 0.45;
