// Hàm toán dùng chung.
import type { Point } from '../types';

export const TAU = Math.PI * 2;

/** rand() trong [0,1), rand(a) trong [0,a), rand(a, b) trong [a,b) */
export const rand = (a = 1, b?: number) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));

/** Số gọn cho chữ nổi: 980, 1,2k, 12,4k, 3,5tr (docs/11 mục 6) */
export function shortNum(v: number): string {
  const n = Math.round(v);
  const a = Math.abs(n);
  const f = (x: number) => (x >= 100 ? String(Math.round(x)) : x.toFixed(1).replace(/\.0$/, '').replace('.', ','));
  if (a < 1000) {
    return String(n);
  }
  return (n < 0 ? '-' : '') + (a < 1e6 ? f(a / 1000) + 'k' : f(a / 1e6) + 'tr');
}

export const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);

export const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

export const angleTo = (a: Point, b: Point) => Math.atan2(b.y - a.y, b.x - a.x);

export const angleDiff = (a: number, b: number) => Math.abs(((a - b + Math.PI * 3) % TAU) - Math.PI);
