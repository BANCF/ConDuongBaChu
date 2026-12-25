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
  /** số của vùng liền nhau mà ô này thuộc về, 0 là ô không đi được */
  vung: Uint16Array;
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
  grid = { zone: world.zone, n, cols, rows, bad, vung: chiaVung(bad, cols) };
  return grid;
}

/** Đánh số các vùng ô liền nhau: khác số thì trên lưới không có đường sang */
function chiaVung(bad: Uint8Array, cols: number): Uint16Array {
  const vung = new Uint16Array(bad.length);
  let so = 0;
  for (let s = 0; s < bad.length; s++) {
    if (bad[s] || vung[s]) {
      continue;
    }
    vung[s] = ++so;
    const cho = [s];
    while (cho.length) {
      const v = cho.pop()!;
      const c = v % cols;
      for (const w of [c ? v - 1 : -1, c < cols - 1 ? v + 1 : -1, v - cols, v + cols]) {
        if (w >= 0 && w < bad.length && !bad[w] && !vung[w]) {
          vung[w] = so;
          cho.push(w);
        }
      }
    }
  }
  return vung;
}

/**
 * Lối lách từ một hốc hẹp ra vùng `vung` (T44). Lưới coi người to hơn thật một chút nên khe vừa người vẫn bị coi là kín;
 * ở đây dò từng 4 điểm bằng đúng bán kính va chạm. Trả về các điểm đi qua, điểm cuối nằm trong ô của vùng đó.
 */
function lachRa(g: Grid, p: Point, vung: number): Point[] | null {
  const cols = Math.ceil(world.w / LACH);
  const o0 = Math.round(p.y / LACH) * cols + Math.round(p.x / LACH);
  const truoc = new Map<number, number>([[o0, -1]]);
  const hang = [o0];
  for (let i = 0; i < hang.length && i < 6000; i++) {
    const v = hang[i];
    const x = (v % cols) * LACH;
    const y = Math.floor(v / cols) * LACH;
    const { c, r } = cellOf(g, { x, y });
    if (g.vung[r * g.cols + c] == vung) {
      const ra: Point[] = [{ x: (c + 0.5) * CELL, y: (r + 0.5) * CELL }];
      for (let k = v; k >= 0; k = truoc.get(k)!) {
        ra.unshift({ x: (k % cols) * LACH, y: Math.floor(k / cols) * LACH });
      }
      return ra;
    }
    for (const w of [v - 1, v + 1, v - cols, v + cols]) {
      if (w >= 0 && !truoc.has(w) && dungDuoc((w % cols) * LACH, Math.floor(w / cols) * LACH)) {
        truoc.set(w, v);
        hang.push(w);
      }
    }
  }
  return null;
}

const cellOf = (g: Grid, p: Point) => ({
  c: Math.max(0, Math.min(g.cols - 1, Math.floor(p.x / CELL))),
  r: Math.max(0, Math.min(g.rows - 1, Math.floor(p.y / CELL))),
});

/** Bán kính thân thật lúc va chạm, và bước dò khi lách khỏi hốc hẹp */
const THAN = 7;
const LACH = 4;

/** Người thật đứng được ở đây: không ướt chân, không chạm vật cản */
function dungDuoc(x: number, y: number): boolean {
  if (world.block && world.wet(x, y + 2)) {
    return false;
  }
  const o = { x, y };
  collide(o, THAN);
  return Math.abs(o.x - x) + Math.abs(o.y - y) < 0.01;
}

/** Bước thẳng từ a tới b được, dò sát hơn lưới: mép nước hay góc đá có khi chỉ ăn vào góc một ô */
export function thong(a: Point, b: Point): boolean {
  const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 2));
  for (let i = 1; i <= n; i++) {
    if (!dungDuoc(a.x + ((b.x - a.x) * i) / n, a.y + ((b.y - a.y) * i) / n)) {
      return false;
    }
  }
  return true;
}

/** Ô đi được gần nhất, tìm loang ra tối đa `max` vòng. `from`: chỉ lấy ô bước thẳng tới được. */
function freeCell(g: Grid, p: Point, max: number, from = false): number {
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
        if (!g.bad[y * g.cols + x] && d < bd && (!from || thong(p, { x: (x + 0.5) * CELL, y: (y + 0.5) * CELL }))) {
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
  const tu = freeCell(g, from, 4, true);
  const den = freeCell(g, to, 8);
  if (den < 0 || (tu >= 0 && g.vung[tu] == g.vung[den])) {
    return tren(g, from, to, shun);
  }
  // đang ở trong hốc hẹp thì lách ra đã; nơi đến nằm trong hốc thì đi tới miệng hốc rồi lách vào
  const ra = lachRa(g, from, g.vung[den]);
  if (ra) {
    const tiep = tren(g, ra[ra.length - 1], to, shun);
    return tiep && [...ra, ...tiep];
  }
  const vao = tu >= 0 ? lachRa(g, to, g.vung[tu]) : null;
  if (!vao) {
    return null;
  }
  vao.reverse();
  const toi = tren(g, from, vao[0], shun);
  return toi && [...toi, ...vao];
}

/** Tìm trên lưới, khi hai đầu cùng một vùng */
function tren(g: Grid, from: Point, to: Point, shun: Shun[]): Point[] | null {
  const heavy = shun.length ? weigh(g, shun, to) : null;
  const gan = freeCell(g, from, 4, true);
  const a = gan < 0 ? freeCell(g, from, 4) : gan;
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
  const xa = Math.hypot(raw[0].x - from.x, raw[0].y - from.y) > CELL * 0.6;
  if ((xa && !clear(g, from, out[0])) || !thong(from, out[0])) {
    out.unshift(raw[0]);
  }
  return out;
}
