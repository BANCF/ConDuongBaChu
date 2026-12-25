// Hệ dựng hình pixel art ngoại trang bằng mã lúc cần (T63, docs/69): vẽ ra canvas đúng cỡ điểm ảnh nhân vật, dùng chung cho game (Phaser) và tủ đồ (Canvas 2D).
import { scene } from './view';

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
  frame: string;
  canvas: HTMLCanvasElement;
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

/** Cộng sáng 1 điểm ảnh vào đệm (dùng cho ánh sáng lấp lánh bên trong hình) */
export function padd(buf: NtBuf, x: number, y: number, r: number, g: number, b: number, a: number): void {
  const ix = Math.round(x);
  const iy = Math.round(y);
  if (ix < 0 || ix >= buf.w || iy < 0 || iy >= buf.h || a <= 0) {
    return;
  }
  const idx = iy * buf.w + ix;
  const dst = buf.d[idx];
  const da = (dst >>> 24) & 255;
  const dr = dst & 255;
  const dg = (dst >> 8) & 255;
  const db = (dst >> 16) & 255;
  const k = a / 255;
  buf.d[idx] = rgba(
    Math.min(255, Math.round(dr + r * k)),
    Math.min(255, Math.round(dg + g * k)),
    Math.min(255, Math.round(db + b * k)),
    Math.min(255, Math.max(da, Math.round(a))),
  );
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

/** Một chiếc lông vũ cong (Bézier bậc 2): có bóng khối, khía rìa, chuyển sắc từ gốc tối tới đầu sáng, và sống lông sáng ở giữa */
export function drawFeather(
  buf: NtBuf,
  x0: number,
  y0: number,
  cx: number,
  cy: number,
  x1: number,
  y1: number,
  maxW: number,
  pal: readonly number[],
  quillCol: number,
  notchSeed = 0,
): void {
  const len = Math.hypot(cx - x0, cy - y0) + Math.hypot(x1 - cx, y1 - cy);
  const steps = Math.max(16, Math.ceil(len * 1.8));
  const n = pal.length - 1;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const inv = 1 - u;
    const px = inv * inv * x0 + 2 * inv * u * cx + u * u * x1;
    const py = inv * inv * y0 + 2 * inv * u * cy + u * u * y1;
    // tiếp tuyến
    const tx = 2 * inv * (cx - x0) + 2 * u * (x1 - cx);
    const ty = 2 * inv * (cy - y0) + 2 * u * (y1 - cy);
    const tl = Math.hypot(tx, ty) || 1;
    const nx = -ty / tl;
    const ny = tx / tl;
    // thân lông phình ở đoạn 0.28..0.68 rồi vút nhọn ở đầu
    const profile = Math.pow(Math.sin(Math.min(1, u * 0.96 + 0.04) * Math.PI), 0.65) * (1 - u * 0.22);
    const hw = Math.max(0.8, maxW * profile);
    // khía nhỏ dọc rìa lông cho giống lông thật
    const notch = Math.sin(u * 26 + notchSeed) > 0.72 && u > 0.2 && u < 0.88 ? 0.68 : 1;
    const span = Math.ceil(hw * notch);
    for (let s = -span; s <= span; s++) {
      const f = span > 0 ? s / span : 0; // -1..1 ngang mặt lông
      const edge = 1 - Math.abs(f); // 0 ở rìa, 1 ở sống giữa
      // ánh sáng từ trên trái
      const lightSide = nx * f * -0.35 + ny * f * -0.45;
      const shade = Math.max(0, Math.min(1, u * 0.56 + edge * 0.34 + lightSide * 0.25 + 0.08));
      const idx = Math.min(n, Math.max(0, Math.floor(shade * (n + 0.95))));
      pset(buf, px + nx * s, py + ny * s, pal[idx]);
    }
  }
  // sống lông sáng sắc nét chạy dọc giữa lông tới 84% chiều dài
  const qSteps = Math.floor(steps * 0.84);
  for (let i = 2; i <= qSteps; i++) {
    const u = i / steps;
    const inv = 1 - u;
    const px = inv * inv * x0 + 2 * inv * u * cx + u * u * x1;
    const py = inv * inv * y0 + 2 * inv * u * cy + u * u * y1;
    pset(buf, px, py, quillCol);
  }
}

/** Dải cong uốn có bề rộng biến thiên (dùng cho đuôi cáo, thân rồng, sừng, tia lửa) */
export function drawRibbon(
  buf: NtBuf,
  x0: number,
  y0: number,
  cx: number,
  cy: number,
  x1: number,
  y1: number,
  wFn: (u: number) => number,
  pal: readonly number[],
  brightTip = 0.45,
): void {
  const len = Math.hypot(cx - x0, cy - y0) + Math.hypot(x1 - cx, y1 - cy);
  const steps = Math.max(18, Math.ceil(len * 2));
  const n = pal.length - 1;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const inv = 1 - u;
    const px = inv * inv * x0 + 2 * inv * u * cx + u * u * x1;
    const py = inv * inv * y0 + 2 * inv * u * cy + u * u * y1;
    const tx = 2 * inv * (cx - x0) + 2 * u * (x1 - cx);
    const ty = 2 * inv * (cy - y0) + 2 * u * (y1 - cy);
    const tl = Math.hypot(tx, ty) || 1;
    const nx = -ty / tl;
    const ny = tx / tl;
    const hw = Math.max(0.6, wFn(u));
    const span = Math.ceil(hw);
    for (let s = -span; s <= span; s++) {
      const f = span > 0 ? s / span : 0;
      const core = Math.sqrt(Math.max(0, 1 - f * f));
      const lit = Math.max(0, Math.min(1, u * brightTip + core * 0.48 + (-nx * f * 0.25 - ny * f * 0.35) * 0.32));
      pset(buf, px + nx * s, py + ny * s, pal[Math.min(n, Math.floor(lit * (n + 0.95)))]);
    }
  }
}

/** Vẽ một thanh phi kiếm pixel art sắc nét theo góc ang, gốc ở chuôi (x0, y0) */
export function drawSword(
  buf: NtBuf,
  x0: number,
  y0: number,
  ang: number,
  len: number,
  wid: number,
  bladePal: readonly number[],
  hiltPal: readonly number[],
): void {
  const dx = Math.cos(ang);
  const dy = Math.sin(ang);
  const nx = -dy;
  const ny = dx;
  const n = bladePal.length - 1;
  // chuôi kiếm
  seg(buf, x0 - dx * 4.5, y0 - dy * 4.5, x0, y0, hiltPal[1], 1.6);
  disc(buf, x0 - dx * 5, y0 - dy * 5, 1.3, hiltPal[hiltPal.length - 1]);
  // hộ thủ chữ V
  seg(buf, x0 + nx * (wid * 1.45), y0 + ny * (wid * 1.45), x0 + dx * 1.5, y0 + dy * 1.5, hiltPal[2], 1.5);
  seg(buf, x0 - nx * (wid * 1.45), y0 - ny * (wid * 1.45), x0 + dx * 1.5, y0 + dy * 1.5, hiltPal[1], 1.5);
  // lưỡi kiếm 2 mặt vát sáng/tối
  const steps = Math.max(12, Math.ceil(len * 2));
  for (let i = 1; i <= steps; i++) {
    const u = i / steps;
    const taper = u > 0.78 ? (1 - u) / 0.22 : 1 - u * 0.18;
    const hw = Math.max(0.4, wid * taper);
    const px = x0 + dx * (u * len);
    const py = y0 + dy * (u * len);
    const span = Math.ceil(hw);
    for (let s = -span; s <= span; s++) {
      const side = s === 0 ? 1 : s < 0 ? 0.72 + u * 0.25 : 0.25 + u * 0.35;
      const idx = Math.min(n, Math.max(0, Math.floor(side * n)));
      pset(buf, px + nx * s, py + ny * s, bladePal[idx]);
    }
    // sống kiếm sáng chói
    if (u < 0.92) {
      pset(buf, px, py, bladePal[n]);
    }
  }
}

/** Vẽ một phiến pha lê/tinh thể góc cạnh có mặt vát sáng-tối rõ rệt */
export function drawCrystal(
  buf: NtBuf,
  x0: number,
  y0: number,
  ang: number,
  len: number,
  wid: number,
  pal: readonly number[],
): void {
  const dx = Math.cos(ang);
  const dy = Math.sin(ang);
  const nx = -dy;
  const ny = dx;
  const n = pal.length - 1;
  const mid = 0.62;
  const baseL: [number, number] = [x0 + nx * (wid * 0.5), y0 + ny * (wid * 0.5)];
  const baseR: [number, number] = [x0 - nx * (wid * 0.5), y0 - ny * (wid * 0.5)];
  const midL: [number, number] = [x0 + dx * (len * mid) + nx * wid, y0 + dy * (len * mid) + ny * wid];
  const midR: [number, number] = [x0 + dx * (len * mid) - nx * wid, y0 + dy * (len * mid) - ny * wid];
  const spine: [number, number] = [x0 + dx * (len * 0.55), y0 + dy * (len * 0.55)];
  const tip: [number, number] = [x0 + dx * len, y0 + dy * len];
  // 4 mặt vát sáng tối khác nhau tạo cảm giác pha lê đa diện
  fillPoly(buf, [baseL, midL, spine, [x0, y0]], pal[Math.min(n, Math.floor(n * 0.78))]);
  fillPoly(buf, [midL, tip, spine], pal[n]);
  fillPoly(buf, [[x0, y0], spine, midR, baseR], pal[Math.max(0, Math.floor(n * 0.22))]);
  fillPoly(buf, [spine, tip, midR], pal[Math.floor(n * 0.48)]);
  // sống phản quang sáng nhất
  seg(buf, x0 + dx * 2, y0 + dy * 2, tip[0], tip[1], pal[n], 1);
  seg(buf, midL[0], midL[1], tip[0], tip[1], pal[n], 1);
}

/** Vẽ ngôi sao 4 cánh lấp lánh sắc nét */
export function drawStar4(buf: NtBuf, cx: number, cy: number, r: number, coreCol: number, edgeCol: number): void {
  for (let i = -r; i <= r; i++) {
    const k = 1 - Math.abs(i) / (r + 1);
    const c = k > 0.55 ? coreCol : edgeCol;
    pset(buf, cx + i, cy, c);
    pset(buf, cx, cy + i, c);
  }
  const d = Math.max(1, Math.floor(r * 0.38));
  for (let i = -d; i <= d; i++) {
    pset(buf, cx + i, cy + i, edgeCol);
    pset(buf, cx + i, cy - i, edgeCol);
  }
  pset(buf, cx, cy, coreCol);
}

/** Bọc viền tối 1 điểm ảnh sắc nét quanh toàn bộ phần đục của đệm */
export function outline(buf: NtBuf, inkHex: string, minAlpha = 140): void {
  const { w, h, d } = buf;
  const ink = hexCol(inkHex, 255);
  const edges: number[] = [];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (((d[i] >>> 24) & 255) >= minAlpha) {
        continue;
      }
      const near =
        (x > 0 && ((d[i - 1] >>> 24) & 255) >= minAlpha) ||
        (x < w - 1 && ((d[i + 1] >>> 24) & 255) >= minAlpha) ||
        (y > 0 && ((d[i - w] >>> 24) & 255) >= minAlpha) ||
        (y < h - 1 && ((d[i + w] >>> 24) & 255) >= minAlpha);
      if (near) {
        edges.push(i);
      }
    }
  }
  for (const i of edges) {
    d[i] = ink;
  }
}

/** Tạo bản nở mờ phát sáng từ chính hình gốc, giữ màu rực chứ không trắng cháy */
export function makeGlow(src: NtBuf, tintHex: string, rad = 3, strength = 0.78): NtBuf {
  const { w, h, d } = src;
  const [tr, tg, tb] = hexRgb(tintHex);
  const r0 = new Float32Array(w * h);
  const g0 = new Float32Array(w * h);
  const b0 = new Float32Array(w * h);
  const a0 = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const c = d[i];
    const sa = ((c >>> 24) & 255) / 255;
    if (sa <= 0) {
      continue;
    }
    const sr = c & 255;
    const sg = (c >> 8) & 255;
    const sb = (c >> 16) & 255;
    // chỉ phần sáng và rìa màu mới phát quang mạnh, giữ màu gốc đậm để không cháy trắng dưới bloom
    const lum = (0.299 * sr + 0.587 * sg + 0.114 * sb) / 255;
    const wgt = sa * Math.max(0, (lum - 0.16) / 0.84);
    r0[i] = (sr * 0.28 + tr * 0.72) * wgt;
    g0[i] = (sg * 0.28 + tg * 0.72) * wgt;
    b0[i] = (sb * 0.28 + tb * 0.72) * wgt;
    a0[i] = wgt;
  }
  const blur = (inp: Float32Array): Float32Array => {
    const tmp = new Float32Array(w * h);
    const out = new Float32Array(w * h);
    const span = rad * 2 + 1;
    for (let y = 0; y < h; y++) {
      const row = y * w;
      let s = 0;
      for (let x = -rad; x <= rad; x++) {
        s += inp[row + Math.max(0, Math.min(w - 1, x))];
      }
      for (let x = 0; x < w; x++) {
        tmp[row + x] = s / span;
        s += inp[row + Math.min(w - 1, x + rad + 1)] - inp[row + Math.max(0, x - rad)];
      }
    }
    for (let x = 0; x < w; x++) {
      let s = 0;
      for (let y = -rad; y <= rad; y++) {
        s += tmp[Math.max(0, Math.min(h - 1, y)) * w + x];
      }
      for (let y = 0; y < h; y++) {
        out[y * w + x] = s / span;
        s += tmp[Math.min(h - 1, y + rad + 1) * w + x] - tmp[Math.max(0, y - rad) * w + x];
      }
    }
    return out;
  };
  const br = blur(blur(r0));
  const bg = blur(blur(g0));
  const bb = blur(blur(b0));
  const ba = blur(blur(a0));
  const out = makeBuf(w, h, src.px, src.py);
  for (let i = 0; i < w * h; i++) {
    const a = ba[i];
    if (a < 0.025) {
      continue;
    }
    const inv = 1 / Math.max(0.06, a);
    const al = Math.min(220, Math.round(a * 230 * strength));
    out.d[i] = rgba(
      Math.min(205, Math.round(br[i] * inv)),
      Math.min(205, Math.round(bg[i] * inv)),
      Math.min(205, Math.round(bb[i] * inv)),
      al,
    );
  }
  return out;
}

// ===== Kho dựng hình theo yêu cầu (lazy) dùng chung cho Phaser và Canvas 2D =====

type Drawer = (key: string) => NtBuf | Record<string, NtBuf> | null;
const drawers: Drawer[] = [];
const cache = new Map<string, NtSprite>();

export function registerNtDrawer(fn: Drawer): void {
  drawers.push(fn);
}

function bufToSprite(key: string, buf: NtBuf): NtSprite {
  const c = document.createElement('canvas');
  c.width = buf.w;
  c.height = buf.h;
  const g = c.getContext('2d')!;
  const img = new ImageData(new Uint8ClampedArray(buf.d.buffer as ArrayBuffer, buf.d.byteOffset, buf.d.byteLength), buf.w, buf.h);
  g.putImageData(img, 0, 0);
  const frame = `Y/nt_${key}/0`;
  const sp: NtSprite = { key, frame, canvas: c, w: buf.w, h: buf.h, px: buf.px, py: buf.py };
  cache.set(key, sp);
  syncPhaserSprite(sp);
  return sp;
}

function syncPhaserSprite(sp: NtSprite): void {
  const T = scene?.textures;
  const texKey = `Ynt_${sp.key}`;
  if (!T || T.exists(texKey)) {
    return;
  }
  const tex = T.addCanvas(texKey, sp.canvas);
  if (!tex) {
    return;
  }
  const f = tex.add(sp.frame, 0, 0, 0, sp.w, sp.h);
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
  const hit = cache.get(key);
  if (hit) {
    syncPhaserSprite(hit);
    return hit;
  }
  for (const fn of drawers) {
    const res = fn(key);
    if (!res) {
      continue;
    }
    if ('d' in res) {
      return bufToSprite(key, res as NtBuf);
    }
    for (const [k, b] of Object.entries(res)) {
      if (!cache.has(k)) {
        bufToSprite(k, b);
      }
    }
    const got = cache.get(key);
    if (got) {
      return got;
    }
  }
  return null;
}
