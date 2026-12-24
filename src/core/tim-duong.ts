// Tìm đường trong một khu (T21): lưới ô 12 đơn vị, tránh nước và vật cản, rồi kéo thẳng các đoạn thấy nhau.
import type { Point } from '../types';
import { collide, world } from './world';

/** Cạnh một ô lưới */
const CELL = 12;
/** Người chơi coi như tròn bán kính này lúc tìm đường: rộng hơn va chạm thật một chút để không quệt vào góc */
const BODY = 9;

interface Grid {
  zone: unknown;
  n: number;
  cols: number;
  rows: number;
  /** 1 là ô không đi được */
  bad: Uint8Array;
}

let grid: Grid | null = null;

function standable(x: number, y: number): boolean {
  if (world.block && (world.wet(x, y + 2) || world.wet(x - 5, y + 2) || world.wet(x + 5, y + 2))) {
    return false;
  }
  const o = { x, y };
  collide(o, BODY);
  return Math.abs(o.x - x) + Math.abs(o.y - y) < 0.5;
}

/** Lưới của khu đang đứng; làm lại khi sang khu khác hoặc có vật cản vừa vỡ */
function gridNow(): Grid {
  const n = world.obs?.length ?? 0;
  if (grid && grid.zone === world.zone && grid.n == n && grid.cols == Math.ceil(world.w / CELL)) {
    return grid;
  }
  const cols = Math.ceil(world.w / CELL);
  const rows = Math.ceil(world.h / CELL);
  const bad = new Uint8Array(cols * rows);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      bad[r * cols + c] = standable((c + 0.5) * CELL, (r + 0.5) * CELL) ? 0 : 1;
    }
  }
  grid = { zone: world.zone, n, cols, rows, bad };
  return grid;
}

const cellOf = (g: Grid, p: Point) => ({
  c: Math.max(0, Math.min(g.cols - 1, Math.floor(p.x / CELL))),
  r: Math.max(0, Math.min(g.rows - 1, Math.floor(p.y / CELL))),
});

/** Ô đi được gần nhất, tìm loang ra tối đa `max` vòng */
function freeCell(g: Grid, p: Point, max: number): number {
  const { c, r } = cellOf(g, p);
  let best = -1;
  let bd = 1e9;
  for (let k = 0; k <= max && best < 0; k++) {
    for (let y = r - k; y <= r + k; y++) {
      for (let x = c - k; x <= c + k; x++) {
        if (Math.max(Math.abs(x - c), Math.abs(y - r)) != k || x < 0 || y < 0 || x >= g.cols || y >= g.rows) {
          continue;
        }
        const d = Math.hypot((x + 0.5) * CELL - p.x, (y + 0.5) * CELL - p.y);
        if (!g.bad[y * g.cols + x] && d < bd) {
          bd = d;
          best = y * g.cols + x;
        }
      }
    }
  }
  return best;
}

/** Đi thẳng từ a tới b không vướng gì; có `heavy` thì cũng không cắt ngang vòng nên tránh */
function clear(g: Grid, a: Point, b: Point, heavy: Float32Array | null = null): boolean {
  const d = Math.hypot(b.x - a.x, b.y - a.y);
  const n = Math.ceil(d / 5);
  for (let i = 0; i <= n; i++) {
    const { c, r } = cellOf(g, { x: a.x + ((b.x - a.x) * i) / n, y: a.y + ((b.y - a.y) * i) / n });
    if (g.bad[r * g.cols + c] || heavy?.[r * g.cols + c]) {
      return false;
    }
  }
  return true;
}

/** Đống nhỏ nhất ở đỉnh, xếp theo f */
function push(h: number[], f: Float32Array, v: number) {
  let i = h.push(v) - 1;
  while (i > 0) {
    const p = (i - 1) >> 1;
    if (f[h[p]] <= f[h[i]]) {
      break;
    }
    [h[p], h[i]] = [h[i], h[p]];
    i = p;
  }
}

function pop(h: number[], f: Float32Array): number {
  const top = h[0];
  const last = h.pop()!;
  if (h.length) {
    h[0] = last;
    for (let i = 0; ;) {
      const l = 2 * i + 1;
      const s = l + 1 < h.length && f[h[l + 1]] < f[h[l]] ? l + 1 : l;
      if (s >= h.length || f[h[i]] <= f[h[s]]) {
        break;
      }
      [h[s], h[i]] = [h[i], h[s]];
      i = s;
    }
  }
  return top;
}

/** Vòng tròn nên đi vòng qua: mỗi ô trong vòng coi như dài gấp `nang` lần, hết đường khác thì vẫn đi xuyên */
export interface Shun extends Point {
  r: number;
  nang: number;
}

/** Độ nặng từng ô theo các vòng nên tránh; vòng nào trùm lên điểm đến thì thu lại cho vừa */
function weigh(g: Grid, shun: Shun[], to: Point): Float32Array {
  const w = new Float32Array(g.cols * g.rows);
  for (const s of shun) {
    const r = Math.min(s.r, Math.hypot(to.x - s.x, to.y - s.y) - CELL);
    if (r <= 0) {
      continue;
    }
    const a = cellOf(g, { x: s.x - r, y: s.y - r });
    const b = cellOf(g, { x: s.x + r, y: s.y + r });
    for (let y = a.r; y <= b.r; y++) {
      for (let x = a.c; x <= b.c; x++) {
        if (Math.hypot((x + 0.5) * CELL - s.x, (y + 0.5) * CELL - s.y) <= r) {
          w[y * g.cols + x] = Math.max(w[y * g.cols + x], s.nang);
        }
      }
    }
  }
  return w;
}

/** Các điểm phải đi qua để tới `to`, điểm cuối là chỗ đứng được gần `to` nhất. Không có đường thì null. */
export function findPath(from: Point, to: Point, shun: Shun[] = []): Point[] | null {
  const g = gridNow();
  const heavy = shun.length ? weigh(g, shun, to) : null;
  const a = freeCell(g, from, 4);
  const b = freeCell(g, to, 8);
  if (a < 0 || b < 0) {
    return null;
  }
  const N = g.cols * g.rows;
  const cost = new Float32Array(N).fill(1e9);
  const f = new Float32Array(N).fill(1e9);
  const prev = new Int32Array(N).fill(-1);
  const shut = new Uint8Array(N);
  const bx = b % g.cols;
  const by = (b / g.cols) | 0;
  const guess = (v: number) => {
    const dx = Math.abs((v % g.cols) - bx);
    const dy = Math.abs(((v / g.cols) | 0) - by);
    return Math.max(dx, dy) + 0.414 * Math.min(dx, dy);
  };
  const heap: number[] = [];
  cost[a] = 0;
  f[a] = guess(a);
  push(heap, f, a);
  while (heap.length) {
    const v = pop(heap, f);
    if (v == b) {
      break;
    }
    if (shut[v]) {
      continue;
    }
    shut[v] = 1;
    const c = v % g.cols;
    const r = (v / g.cols) | 0;
    for (let y = -1; y <= 1; y++) {
      for (let x = -1; x <= 1; x++) {
        const nc = c + x;
        const nr = r + y;
        if ((!x && !y) || nc < 0 || nr < 0 || nc >= g.cols || nr >= g.rows) {
          continue;
        }
        const w = nr * g.cols + nc;
        // đi chéo thì hai ô bên cạnh cũng phải trống, không lách qua khe
        if (g.bad[w] || shut[w] || (x && y && (g.bad[r * g.cols + nc] || g.bad[nr * g.cols + c]))) {
          continue;
        }
        const k = cost[v] + (x && y ? 1.414 : 1) * (1 + (heavy ? heavy[w] : 0));
        if (k < cost[w] - 1e-4) {
          cost[w] = k;
          f[w] = k + guess(w);
          prev[w] = v;
          push(heap, f, w);
        }
      }
    }
  }
  if (a != b && prev[b] < 0) {
    return null;
  }
  const raw: Point[] = [];
  for (let v = b; v >= 0; v = prev[v]) {
    raw.unshift({ x: ((v % g.cols) + 0.5) * CELL, y: (((v / g.cols) | 0) + 0.5) * CELL });
  }
  // số ô nặng tính tới từng điểm: đoạn nào vốn không qua ô nặng thì kéo thẳng cũng không được cắt qua
  const sum = [0];
  for (const q of raw) {
    const { c, r } = cellOf(g, q);
    sum.push(sum[sum.length - 1] + (heavy?.[r * g.cols + c] ? 1 : 0));
  }
  const free = (i: number, j: number) => (sum[j + 1] == sum[i] ? heavy : null);
  // kéo thẳng: từ mỗi điểm nhảy tới điểm xa nhất còn nhìn thấy
  const out: Point[] = [];
  let at: Point = raw[0];
  for (let i = 0; i < raw.length - 1;) {
    let j = raw.length - 1;
    while (j > i + 1 && !clear(g, at, raw[j], free(i, j))) {
      j--;
    }
    out.push(raw[j]);
    at = raw[j];
    i = j;
  }
  const end = cellOf(g, to);
  const tail = out[out.length - 1] ?? raw[0];
  if (!g.bad[end.r * g.cols + end.c] && clear(g, tail, to)) {
    out.pop();
    out.push({ x: to.x, y: to.y });
  }
  if (!out.length) {
    return [tail];
  }
  // đứng sát vách thì lùi ra giữa ô trước, đi thẳng ngay sẽ quệt vào góc
  if (Math.hypot(raw[0].x - from.x, raw[0].y - from.y) > CELL * 0.6 && !clear(g, from, out[0])) {
    out.unshift(raw[0]);
  }
  return out;
}
