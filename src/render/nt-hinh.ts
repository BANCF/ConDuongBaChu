// Hệ dựng hình pixel art ngoại trang bằng mã lúc cần (T63, docs/69): vẽ ra canvas đúng cỡ điểm ảnh nhân vật, hỗ trợ xoay-trước-ép-dẹt cho trận pháp, dùng chung cho game (Phaser) và tủ đồ (Canvas 2D).
import { rotSquash } from './nt-ve-net';
import { scene } from './view';

export { drawCrystal, drawFeather, drawRibbon, drawStar4, drawSword, makeGlow, outline, rotSquash } from './nt-ve-net';

/** Đệm điểm ảnh 32-bit RGBA (little-endian: R | G<<8 | B<<16 | A<<24) cùng điểm neo (px, py) */
export interface NtBuf {
  w: number;
  h: number;
  d: Uint32Array;
  px: number;
  py: number;
}

/** Hình đã dựng thành canvas và đăng ký khung cho Phaser */
export interface NtSprite {
  key: string;
  texKey: string;
  frame: string;
  canvas: HTMLCanvasElement;
  sx: number;
  sy: number;
  w: number;
  h: number;
  px: number;
  py: number;
}

export const makeBuf = (w: number, h: number, px = Math.floor(w / 2), py = Math.floor(h / 2)): NtBuf => ({
  w,
  h,
  d: new Uint32Array(w * h),
  px,
  py,
});

export function hexRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export const rgba = (r: number, g: number, b: number, a = 255): number =>
  (((a & 255) << 24) | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;

export function hexCol(hex: string, a = 255): number {
  const [r, g, b] = hexRgb(hex);
  return rgba(r, g, b, a);
}

/** Pha trộn 2 màu hex theo tỉ lệ u (0..1) */
export function mixHex(c1: string, c2: string, u: number): string {
  const t = u < 0 ? 0 : u > 1 ? 1 : u;
  const a = hexRgb(c1);
  const b = hexRgb(c2);
  const h = (v: number) => Math.round(v).toString(16).padStart(2, '0');
  return `#${h(a[0] + (b[0] - a[0]) * t)}${h(a[1] + (b[1] - a[1]) * t)}${h(a[2] + (b[2] - a[2]) * t)}`;
}

/** Tạo dải n bậc màu chuyển mượt từ tối ấm tới sáng gần trắng */
export function makeRamp(stops: readonly string[], n: number): number[] {
  const pts = stops.map(hexRgb);
  return Array.from({ length: n }, (_, i) => {
    const u = n <= 1 ? 0.5 : (i / (n - 1)) * (pts.length - 1);
    const k = Math.min(pts.length - 2, Math.floor(u));
    const f = u - k;
    const a = pts[k];
    const b = pts[k + 1];
    return rgba(
      Math.round(a[0] + (b[0] - a[0]) * f),
      Math.round(a[1] + (b[1] - a[1]) * f),
      Math.round(a[2] + (b[2] - a[2]) * f),
      255,
    );
  });
}

/** Đặt 1 điểm ảnh, có pha mờ nếu alpha < 255 */
export function pset(buf: NtBuf, x: number, y: number, c: number): void {
  const ix = Math.round(x);
  const iy = Math.round(y);
  if (ix < 0 || ix >= buf.w || iy < 0 || iy >= buf.h) {
    return;
  }
  const sa = (c >>> 24) & 255;
  if (!sa) {
    return;
  }
  const idx = iy * buf.w + ix;
  if (sa === 255) {
    buf.d[idx] = c;
    return;
  }
  const dst = buf.d[idx];
  const da = (dst >>> 24) & 255;
  if (!da) {
    buf.d[idx] = c;
    return;
  }
  const sr = c & 255;
  const sg = (c >> 8) & 255;
  const sb = (c >> 16) & 255;
  const dr = dst & 255;
  const dg = (dst >> 8) & 255;
  const db = (dst >> 16) & 255;
  const oa = sa + Math.round((da * (255 - sa)) / 255);
  if (!oa) {
    return;
  }
  const f = sa / oa;
  buf.d[idx] = rgba(Math.round(dr + (sr - dr) * f), Math.round(dg + (sg - dg) * f), Math.round(db + (sb - db) * f), oa);
}

/** Vẽ hình tròn đặc */
export function disc(buf: NtBuf, cx: number, cy: number, r: number, c: number): void {
  const r2 = r * r;
  const x0 = Math.floor(cx - r);
  const x1 = Math.ceil(cx + r);
  const y0 = Math.floor(cy - r);
  const y1 = Math.ceil(cy + r);
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const dx = x - cx;
      const dy = y - cy;
      if (dx * dx + dy * dy <= r2) {
        pset(buf, x, y, c);
      }
    }
  }
}

/** Vẽ hình tròn chuyển sắc có bóng khối từ trên trái */
export function shadedDisc(buf: NtBuf, cx: number, cy: number, r: number, pal: readonly number[]): void {
  const n = pal.length - 1;
  const x0 = Math.floor(cx - r);
  const x1 = Math.ceil(cx + r);
  const y0 = Math.floor(cy - r);
  const y1 = Math.ceil(cy + r);
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const dx = (x - cx) / r;
      const dy = (y - cy) / r;
      const d2 = dx * dx + dy * dy;
      if (d2 <= 1) {
        const nz = Math.sqrt(Math.max(0, 1 - d2));
        const lit = Math.max(0, Math.min(1, 0.45 + (-dx * 0.45 - dy * 0.55 + nz * 0.55) * 0.65));
        pset(buf, x, y, pal[Math.min(n, Math.floor(lit * (n + 0.99)))]);
      }
    }
  }
}

/** Vẽ đoạn thẳng sắc nét độ dày w */
export function seg(buf: NtBuf, x0: number, y0: number, x1: number, y1: number, c: number, w = 1): void {
  const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
  const rad = Math.max(0, (w - 1) * 0.5);
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const x = x0 + (x1 - x0) * u;
    const y = y0 + (y1 - y0) * u;
    if (rad <= 0.35) {
      pset(buf, x, y, c);
    } else {
      disc(buf, x, y, rad, c);
    }
  }
}

/** Vẽ vòng tròn nét pixel sắc */
export function drawRing(buf: NtBuf, cx: number, cy: number, r: number, thick: number, c: number, sy = 1): void {
  const steps = Math.max(48, Math.ceil(r * 7));
  const rad = Math.max(0, (thick - 1) * 0.5);
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r * sy;
    if (rad <= 0.35) {
      pset(buf, x, y, c);
    } else {
      disc(buf, x, y, rad, c);
    }
  }
}

/** Đa giác tô đặc bằng scanline */
export function fillPoly(buf: NtBuf, pts: readonly [number, number][], c: number): void {
  if (pts.length < 3) {
    return;
  }
  let yMin = Infinity;
  let yMax = -Infinity;
  for (const [, y] of pts) {
    if (y < yMin) {
      yMin = y;
    }
    if (y > yMax) {
      yMax = y;
    }
  }
  const ys0 = Math.max(0, Math.floor(yMin));
  const ys1 = Math.min(buf.h - 1, Math.ceil(yMax));
  for (let y = ys0; y <= ys1; y++) {
    const xs: number[] = [];
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [x1, y1] = pts[j];
      const [x2, y2] = pts[i];
      if ((y1 <= y && y2 > y) || (y2 <= y && y1 > y)) {
        xs.push(x1 + ((y - y1) * (x2 - x1)) / (y2 - y1));
      }
    }
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const x0 = Math.max(0, Math.floor(xs[k]));
      const x1 = Math.min(buf.w - 1, Math.ceil(xs[k + 1]));
      for (let x = x0; x <= x1; x++) {
        pset(buf, x, y, c);
      }
    }
  }
}

// ===== Kho dựng hình lười (sprite đơn + dải xoay-ép-dẹt cho trận pháp) =====

type Drawer = (key: string) => NtBuf | Record<string, NtBuf> | null;
const drawers: Drawer[] = [];
const cache = new Map<string, NtSprite>();
/** Thời gian dựng lần đầu của từng món (ms), để kiểm tra không vượt 12 ms */
export const ntBuildMs: Record<string, number> = {};

export function registerNtDrawer(fn: Drawer): void {
  drawers.push(fn);
}

interface FlatSpinEntry {
  id: string;
  frames: number;
  period: number;
  sy: number;
  build: () => { base: NtBuf; glow?: NtBuf };
  base?: NtBuf;
  glow?: NtBuf;
  cols?: number;
  fw?: number;
  fh?: number;
  fpx?: number;
  fpy?: number;
  baseCv?: HTMLCanvasElement;
  glowCv?: HTMLCanvasElement;
  bakedBase?: Uint8Array;
  bakedGlow?: Uint8Array;
}

const flatRegistry = new Map<string, FlatSpinEntry>();

/** Đăng ký một tấm tròn xoay trước rồi ép dẹt (bước góc <= 3 độ, đối xứng sym lần, dựng lười từng khung vào 1 canvas chung) */
export function registerFlatSpin(
  id: string,
  sym: number,
  build: () => { base: NtBuf; glow?: NtBuf },
  stepDeg = 3,
  sy = 0.5,
): void {
  const period = (Math.PI * 2) / sym;
  const frames = Math.max(1, Math.round(360 / sym / stepDeg));
  flatRegistry.set(id, { id, frames, period, sy, build });
}

function ensureFlatInit(e: FlatSpinEntry): void {
  if (e.base) {
    return;
  }
  const t0 = typeof performance !== 'undefined' ? performance.now() : 0;
  const res = e.build();
  e.base = res.base;
  e.glow = res.glow;
  e.fw = res.base.w;
  e.fh = Math.max(2, Math.ceil(res.base.h * e.sy));
  e.fpx = res.base.px;
  e.fpy = Math.round(res.base.py * e.sy);
  e.cols = Math.min(e.frames, Math.max(1, Math.floor(2048 / e.fw)));
  const rows = Math.ceil(e.frames / e.cols);
  const makeSheet = () => {
    const c = document.createElement('canvas');
    c.width = e.cols! * e.fw!;
    c.height = rows * e.fh!;
    return c;
  };
  e.baseCv = makeSheet();
  e.bakedBase = new Uint8Array(e.frames);
  if (e.glow) {
    e.glowCv = makeSheet();
    e.bakedGlow = new Uint8Array(e.frames);
  }
  if (t0) {
    ntBuildMs[`fs_${e.id}`] = +(performance.now() - t0).toFixed(3);
  }
}

function syncFlatTex(
  texKey: string,
  cv: HTMLCanvasElement,
  frame: string,
  sx: number,
  sy: number,
  w: number,
  h: number,
  px: number,
  py: number,
  dirty: boolean,
): void {
  const T = scene?.textures;
  if (!T) {
    return;
  }
  const tex = T.exists(texKey) ? T.get(texKey) : T.addCanvas(texKey, cv);
  if (!tex) {
    return;
  }
  if (!tex.has(frame)) {
    const f = tex.add(frame, 0, sx, sy, w, h);
    if (f) {
      f.customPivot = true;
      f.pivotX = px / w;
      f.pivotY = py / h;
    }
  }
  if (dirty) {
    tex.refresh();
  }
}

function getFlatSprite(key: string): NtSprite | null {
  const isGlow = key.endsWith('_g');
  const core = isGlow ? key.slice(3, -2) : key.slice(3);
  const sep = core.lastIndexOf('_');
  if (sep <= 0) {
    return null;
  }
  const id = core.slice(0, sep);
  const idx = parseInt(core.slice(sep + 1), 10);
  const e = flatRegistry.get(id);
  if (!e || Number.isNaN(idx)) {
    return null;
  }
  ensureFlatInit(e);
  const f = ((idx % e.frames) + e.frames) % e.frames;
  const src = isGlow ? e.glow : e.base;
  const cv = isGlow ? e.glowCv : e.baseCv;
  const baked = isGlow ? e.bakedGlow : e.bakedBase;
  if (!src || !cv || !baked) {
    return null;
  }
  const col = f % e.cols!;
  const row = Math.floor(f / e.cols!);
  const sx = col * e.fw!;
  const sy = row * e.fh!;
  const texSuffix = `nt_fs_${id}${isGlow ? '_g' : ''}`;
  const texKey = `Y${texSuffix}`;
  const frame = `Y/${texSuffix}/${f}`;
  let dirty = false;
  if (!baked[f]) {
    const ang = (f / e.frames) * e.period;
    const flat = rotSquash(src, ang, e.sy);
    const img = new ImageData(
      new Uint8ClampedArray(flat.d.buffer as ArrayBuffer, flat.d.byteOffset, flat.d.byteLength),
      flat.w,
      flat.h,
    );
    cv.getContext('2d')!.putImageData(img, sx, sy);
    baked[f] = 1;
    dirty = true;
  }
  syncFlatTex(texKey, cv, frame, sx, sy, e.fw!, e.fh!, e.fpx!, e.fpy!, dirty);
  let sp = cache.get(key);
  if (!sp) {
    sp = { key, texKey, frame, canvas: cv, sx, sy, w: e.fw!, h: e.fh!, px: e.fpx!, py: e.fpy! };
    cache.set(key, sp);
  }
  return sp;
}

function bufToSprite(key: string, buf: NtBuf): NtSprite {
  const c = document.createElement('canvas');
  c.width = buf.w;
  c.height = buf.h;
  const g = c.getContext('2d')!;
  const img = new ImageData(new Uint8ClampedArray(buf.d.buffer as ArrayBuffer, buf.d.byteOffset, buf.d.byteLength), buf.w, buf.h);
  g.putImageData(img, 0, 0);
  const texKey = `Ynt_${key}`;
  const frame = `Y/nt_${key}/0`;
  const sp: NtSprite = { key, texKey, frame, canvas: c, sx: 0, sy: 0, w: buf.w, h: buf.h, px: buf.px, py: buf.py };
  cache.set(key, sp);
  syncPhaserSprite(sp);
  return sp;
}

function syncPhaserSprite(sp: NtSprite): void {
  const T = scene?.textures;
  if (!T || T.exists(sp.texKey)) {
    return;
  }
  const tex = T.addCanvas(sp.texKey, sp.canvas);
  if (!tex) {
    return;
  }
  const f = tex.add(sp.frame, 0, sp.sx, sp.sy, sp.w, sp.h);
  if (f) {
    f.customPivot = true;
    f.pivotX = sp.px / sp.w;
    f.pivotY = sp.py / sp.h;
  }
}

/** Lấy (hoặc dựng lần đầu) hình ngoại trang theo mã. Tự đăng ký vào Phaser nếu đã có scene. */
export function ntSprite(key: string): NtSprite | null {
  if (typeof document === 'undefined') {
    return null;
  }
  if (key.startsWith('fs_')) {
    return getFlatSprite(key);
  }
  const hit = cache.get(key);
  if (hit) {
    syncPhaserSprite(hit);
    return hit;
  }
  const t0 = typeof performance !== 'undefined' ? performance.now() : 0;
  for (const fn of drawers) {
    const res = fn(key);
    if (!res) {
      continue;
    }
    if ('d' in res) {
      const sp = bufToSprite(key, res as NtBuf);
      if (t0) {
        ntBuildMs[key] = +(performance.now() - t0).toFixed(3);
      }
      return sp;
    }
    for (const [k, b] of Object.entries(res)) {
      if (!cache.has(k)) {
        bufToSprite(k, b);
      }
    }
    const got = cache.get(key);
    if (got) {
      if (t0) {
        ntBuildMs[key] = +(performance.now() - t0).toFixed(3);
      }
      return got;
    }
  }
  return null;
}
