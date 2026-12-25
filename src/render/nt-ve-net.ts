// Các nét vẽ pixel art phức hợp và phép xoay-ép-dẹt cho ngoại trang (T63, docs/69): lông vũ, dải cong, kiếm thật, pha lê, sao, viền tối, lớp sáng nở mờ và rotSquash.
import { disc, fillPoly, hexCol, hexRgb, makeBuf, pset, rgba, seg, type NtBuf } from './nt-hinh';

/** Một chiếc lông vũ cong (Bézier bậc 2): có bóng khối, khía rìa, tùy chọn đổi bảng màu ở chóp lông bản rộng (như lông hạc), và sống lông sáng ở giữa */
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
  tipPal?: readonly number[],
  tipStart = 0.74,
): void {
  const len = Math.hypot(cx - x0, cy - y0) + Math.hypot(x1 - cx, y1 - cy);
  const steps = Math.max(16, Math.ceil(len * 1.8));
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
    const profile = Math.pow(Math.sin(Math.min(1, u * 0.96 + 0.04) * Math.PI), 0.65) * (1 - u * 0.18);
    const hw = Math.max(0.85, maxW * profile);
    const notch = Math.sin(u * 26 + notchSeed) > 0.74 && u > 0.2 && u < 0.88 ? 0.7 : 1;
    const span = Math.ceil(hw * notch);
    const useTip = !!tipPal && u >= tipStart;
    const curPal = useTip ? tipPal : pal;
    const n = curPal.length - 1;
    for (let s = -span; s <= span; s++) {
      const f = span > 0 ? s / span : 0;
      const edge = 1 - Math.abs(f);
      const lightSide = nx * f * -0.35 + ny * f * -0.45;
      const shade = useTip
        ? Math.max(0, Math.min(1, (1 - (u - tipStart) / (1 - tipStart)) * 0.55 + edge * 0.35 + lightSide * 0.25))
        : Math.max(0, Math.min(1, u * 0.52 + edge * 0.36 + lightSide * 0.28 + 0.06));
      const idx = Math.min(n, Math.max(0, Math.floor(shade * (n + 0.92))));
      pset(buf, px + nx * s, py + ny * s, curPal[idx]);
    }
  }
  const qSteps = Math.floor(steps * (tipPal ? Math.min(0.8, tipStart + 0.05) : 0.84));
  for (let i = 2; i <= qSteps; i++) {
    const u = i / steps;
    const inv = 1 - u;
    const px = inv * inv * x0 + 2 * inv * u * cx + u * u * x1;
    const py = inv * inv * y0 + 2 * inv * u * cy + u * u * y1;
    pset(buf, px, py, quillCol);
  }
}

/** Dải cong uốn có bề rộng biến thiên */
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

/** Vẽ thanh phi kiếm thật sắc nét: lưỡi thẳng thon dài (gốc ~5px thuôn nhọn về mũi), sống sáng chính giữa, chắn tay ngang rõ, chuôi 5px, đốc tròn và tua nhỏ */
export function drawSword(
  buf: NtBuf,
  x0: number,
  y0: number,
  ang: number,
  len: number,
  halfW: number,
  bladePal: readonly number[],
  hiltPal: readonly number[],
  tasselHex?: string,
): void {
  const dx = Math.cos(ang);
  const dy = Math.sin(ang);
  const nx = -dy;
  const ny = dx;
  const n = bladePal.length - 1;
  if (tasselHex) {
    const tc = hexCol(tasselHex);
    const tcHi = hexCol('#fff0c8');
    seg(buf, x0 - dx * 6.5, y0 - dy * 6.5, x0 - dx * 10.5 + nx * 1.4, y0 - dy * 10.5 + ny * 1.4, tc, 1.3);
    pset(buf, x0 - dx * 8.5 + nx * 0.6, y0 - dy * 8.5 + ny * 0.6, tcHi);
  }
  seg(buf, x0 - dx * 5.2, y0 - dy * 5.2, x0, y0, hiltPal[0], 2.0);
  seg(buf, x0 - dx * 4.2, y0 - dy * 4.2, x0 - dx * 1.2, y0 - dy * 1.2, hiltPal[1], 1.1);
  disc(buf, x0 - dx * 5.6, y0 - dy * 5.6, 1.4, hiltPal[hiltPal.length - 1]);
  const guardW = Math.max(4.5, halfW * 2.1);
  seg(buf, x0 - nx * guardW, y0 - ny * guardW, x0 + nx * guardW, y0 + ny * guardW, hiltPal[1], 2.2);
  seg(
    buf,
    x0 - nx * (guardW - 0.6) + dx * 0.6,
    y0 - ny * (guardW - 0.6) + dy * 0.6,
    x0 + nx * (guardW - 0.6) + dx * 0.6,
    y0 + ny * (guardW - 0.6) + dy * 0.6,
    hiltPal[hiltPal.length - 1],
    1,
  );
  const steps = Math.max(24, Math.ceil(len * 2.4));
  for (let i = 1; i <= steps; i++) {
    const u = i / steps;
    const taper = u > 0.76 ? Math.pow((1 - u) / 0.24, 0.9) * 0.66 : 1 - u * 0.44;
    const hw = Math.max(0.25, halfW * taper);
    const px = x0 + dx * (1.2 + u * len);
    const py = y0 + dy * (1.2 + u * len);
    const span = Math.round(hw);
    for (let s = -span; s <= span; s++) {
      const side = s === 0 ? 1 : s < 0 ? 0.68 + u * 0.22 : 0.16 + u * 0.34;
      const idx = Math.min(n, Math.max(0, Math.floor(side * n)));
      pset(buf, px + nx * s, py + ny * s, bladePal[idx]);
    }
    if (u < 0.96) {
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
  fillPoly(buf, [baseL, midL, spine, [x0, y0]], pal[Math.min(n, Math.floor(n * 0.78))]);
  fillPoly(buf, [midL, tip, spine], pal[n]);
  fillPoly(buf, [[x0, y0], spine, midR, baseR], pal[Math.max(0, Math.floor(n * 0.22))]);
  fillPoly(buf, [spine, tip, midR], pal[Math.floor(n * 0.48)]);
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

/** Xoay tấm tròn src đi ang radian TRƯỚC rồi ép chiều cao còn sy (0,5 mặc định), lấy điểm gần nhất, giữ nét điểm ảnh */
export function rotSquash(src: NtBuf, ang: number, sy = 0.5): NtBuf {
  const ow = src.w;
  const oh = Math.max(2, Math.ceil(src.h * sy));
  const opx = src.px;
  const opy = Math.round(src.py * sy);
  const out = makeBuf(ow, oh, opx, opy);
  const cos = Math.cos(-ang);
  const sin = Math.sin(-ang);
  const invSy = 1 / sy;
  const sw = src.w;
  const sh = src.h;
  const sd = src.d;
  const spx = src.px;
  const spy = src.py;
  for (let y = 0; y < oh; y++) {
    const dy = (y - opy) * invSy;
    const row = y * ow;
    const bx = -dy * sin + spx;
    const by = dy * cos + spy;
    for (let x = 0; x < ow; x++) {
      const dx = x - opx;
      const sx = Math.round(dx * cos + bx);
      const syi = Math.round(dx * sin + by);
      if (sx >= 0 && sx < sw && syi >= 0 && syi < sh) {
        const c = sd[syi * sw + sx];
        if (c) {
          out.d[row + x] = c;
        }
      }
    }
  }
  return out;
}
