// Hàm toán dùng chung.
import type { Point } from '../types';

export const TAU = Math.PI * 2;

/** rand() trong [0,1), rand(a) trong [0,a), rand(a, b) trong [a,b) */
export const rand = (a = 1, b?: number) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));

export const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);

export const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

export const angleTo = (a: Point, b: Point) => Math.atan2(b.y - a.y, b.x - a.x);

export const angleDiff = (a: number, b: number) => Math.abs(((a - b + Math.PI * 3) % TAU) - Math.PI);
