// Họa sĩ vẽ nhóm cánh & sau lưng phần 2 (T63, docs/69): Cửu Vĩ đuôi cáo thật, Băng Tinh, Huyết Ảnh Phi Phong, Hạc Vũ Dực 3 tầng lông và Băng Điệp Dực.
import {
  disc,
  drawCrystal,
  drawFeather,
  drawRibbon,
  drawStar4,
  fillPoly,
  hexCol,
  makeBuf,
  makeGlow,
  makeRamp,
  outline,
  pset,
  registerNtDrawer,
  seg,
  type NtBuf,
} from './nt-hinh';

const pair = (key: string, buf: NtBuf, glowHex: string, rad = 3, str = 0.78): Record<string, NtBuf> => ({
  [key]: buf,
  [key + '_g']: makeGlow(buf, glowHex, rad, str),
});

/** 7. Cửu Vĩ Linh Ảnh (vòng 2.5): đuôi cáo thanh thoát — gốc nhỏ, phình ở 2/3, thắt nhọn ở chóp; 1/3 chóp trắng tuyết ranh giới răng cưa rõ; kem đào ấm rõ khối, tách từng đuôi */
function veCuuVi(): Record<string, NtBuf> {
  const palFront = makeRamp(['#78505a', '#b68690', '#dbaeb6', '#f2d2d6', '#fcebe8'], 5);
  const palBack = makeRamp(['#603e48', '#986c76', '#be929c', '#d8b4bc', '#ecd4d8'], 5);
  const tipPal = makeRamp(['#b6c2d6', '#dde6f2', '#f4f8ff', '#ffffff'], 4);
  const makeTail = (curve: number, len: number, pal: readonly number[]): NtBuf => {
    const buf = makeBuf(42, 62, 21, 56);
    const steps = 95;
    const n = pal.length - 1;
    const nt = tipPal.length - 1;
    const centerAt = (u: number): [number, number] => [
      21 + Math.sin(u * Math.PI * 1.1) * curve * Math.pow(u, 0.85),
      56 - u * len,
    ];
    const widthAt = (u: number): number => {
      if (u < 0.65) {
        const k = u / 0.65;
        return 1.5 + Math.pow(k, 0.78) * 5.2;
      }
      const k = (u - 0.65) / 0.35;
      return 6.7 * Math.pow(1 - k, 1.28);
    };
    // lông tua ở hai mép chĩa theo chiều đuôi
    for (let t = 0; t < 10; t++) {
      const u0 = 0.16 + t * 0.074;
      const [cx0, cy0] = centerAt(u0);
      const hw = widthAt(u0);
      for (const side of [-1, 1]) {
        const bx = cx0 + side * (hw - 0.7);
        const by = cy0;
        const tx = bx + side * (2.2 + (t % 2) * 0.9);
        const ty = by - (3.2 + (t % 3) * 0.7);
        const isTip = u0 > 0.64;
        const tuftCol = isTip ? tipPal[side < 0 ? nt : nt - 2] : pal[side < 0 ? n - 1 : 1];
        fillPoly(
          buf,
          [
            [bx - side * 1.0, by + 1.2],
            [tx, ty],
            [bx - side * 0.4, by - 1.8],
          ],
          tuftCol,
        );
      }
    }
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const [px, py] = centerAt(u);
      const hw = Math.max(0.5, widthAt(u));
      const span = Math.ceil(hw);
      for (let s = -span; s <= span; s++) {
        const f = span > 0 ? s / span : 0;
        const jag = 0.66 + Math.sin(f * Math.PI * 3.5) * 0.065 + (Math.abs(f) > 0.5 ? 0.028 : -0.022);
        const inTip = u >= jag;
        const cyl = Math.sqrt(Math.max(0, 1 - f * f));
        const lit = Math.max(0, Math.min(1, cyl * 0.55 - f * 0.36 + 0.18));
        if (inTip) {
          const idx = lit > 0.68 ? nt : lit > 0.36 ? nt - 1 : nt - 2;
          pset(buf, px + s, py, tipPal[Math.max(0, idx)]);
        } else {
          // nhấn bóng nhẹ ngay sát ranh giới răng cưa để tách bạch chóp trắng tuyết
          const underJag = jag - u < 0.045 ? -0.14 : 0;
          const l2 = Math.max(0, lit + underJag);
          const idx = l2 > 0.74 ? n : l2 > 0.46 ? n - 1 : l2 > 0.22 ? 1 : 0;
          pset(buf, px + s, py, pal[idx]);
        }
      }
    }
    outline(buf, '#3d2430');
    return buf;
  };
  return {
    ...pair('c_cuuvi_0', makeTail(7.5, 50, palFront), '#ffd4e0', 2, 0.28),
    ...pair('c_cuuvi_1', makeTail(-6.5, 47, palBack), '#f0c0d2', 2, 0.24),
  };
}

/** 8. Băng Tinh Dực: cánh ghép từ phiến pha lê băng góc cạnh sắc lẹm, mặt cắt bắt sáng */
function veBangTinh(): Record<string, NtBuf> {
  const pal = makeRamp(['#133a64', '#266ea6', '#56b4e8', '#9ae4ff', '#dff8ff', '#ffffff'], 7);
  const a = makeBuf(80, 82, 10, 44);
  const b = makeBuf(80, 82, 10, 44);
  const big: [number, number, number, number, number][] = [
    [22, 34, -0.62, 52, 6.2],
    [26, 38, -0.3, 54, 6.4],
    [24, 43, 0.02, 48, 5.8],
    [20, 48, 0.34, 42, 5.2],
    [16, 52, 0.68, 36, 4.6],
  ];
  for (const [x, y, ang, len, wid] of big) {
    drawCrystal(b, x, y, ang, len, wid, pal);
  }
  outline(b, '#0d2240');
  const base: [number, number, number, number, number][] = [
    [10, 40, -0.92, 30, 5.2],
    [12, 42, -0.45, 34, 5.6],
    [12, 45, 0.14, 30, 5.0],
    [10, 49, 0.84, 26, 4.5],
  ];
  for (const [x, y, ang, len, wid] of base) {
    drawCrystal(a, x, y, ang, len, wid, pal);
  }
  outline(a, '#0d2240');
  return {
    ...pair('c_bang_a', a, '#68dcff', 3, 0.8),
    ...pair('c_bang_b', b, '#96f0ff', 3, 0.88),
  };
}

/** 9. Huyết Ảnh Phi Phong: áo choàng đỏ đen dài bay theo hướng chạy */
function veMaLiem(): Record<string, NtBuf> {
  const cloakPal = makeRamp(['#16070c', '#360c16', '#6c1422', '#b42030', '#ef464c', '#ff9488'], 6);
  const gold = makeRamp(['#5c2e12', '#b87628', '#f2c458', '#fff0a4'], 4);
  const makeCape = (w: number, h: number, sway: number): NtBuf => {
    const buf = makeBuf(w, h, Math.floor(w / 2), 10);
    const cx = Math.floor(w / 2);
    const pts: [number, number][] = [
      [cx - 11, 10],
      [cx + 11, 10],
      [cx + 18 + sway, 32],
      [cx + 22 + sway * 1.4, 54],
      [cx + 14 + sway * 1.3, 48],
      [cx + 10 + sway * 1.4, 58],
      [cx + 3 + sway * 1.2, 50],
      [cx + sway * 1.4, 60],
      [cx - 6 + sway * 1.2, 51],
      [cx - 12 + sway * 1.4, 58],
      [cx - 16 + sway * 1.2, 49],
      [cx - 21 + sway * 1.3, 54],
      [cx - 17 + sway * 0.8, 32],
    ];
    fillPoly(buf, pts, cloakPal[1]);
    for (let y = 10; y < h - 2; y++) {
      for (let x = 2; x < w - 2; x++) {
        const i = y * w + x;
        if (!buf.d[i]) {
          continue;
        }
        const v = (y - 10) / 50;
        const fold = Math.sin((x - cx - sway * v) * 0.42) * 0.5 + 0.5;
        const edge = !buf.d[i - 2] || !buf.d[i + 2] || y > 47;
        const idx = edge ? Math.min(5, 3 + Math.floor(v * 2.4)) : fold > 0.65 ? 2 : fold > 0.28 ? 1 : 0;
        buf.d[i] = cloakPal[idx];
      }
    }
    fillPoly(
      buf,
      [
        [cx - 12, 11],
        [cx - 15, 3],
        [cx - 6, 8],
      ],
      cloakPal[3],
    );
    fillPoly(
      buf,
      [
        [cx + 12, 11],
        [cx + 15, 3],
        [cx + 6, 8],
      ],
      cloakPal[3],
    );
    seg(buf, cx - 11, 10, cx + 11, 10, gold[2], 2);
    disc(buf, cx - 8, 11, 1.5, gold[3]);
    disc(buf, cx + 8, 11, 1.5, gold[3]);
    outline(buf, '#120408');
    return buf;
  };
  return {
    ...pair('c_maliem_0', makeCape(56, 66, 0), '#e8263c', 2, 0.72),
    ...pair('c_maliem_1', makeCape(56, 66, 4), '#ff384c', 2, 0.76),
  };
}

/** 10. Hạc Vũ Dực (vòng 2): 3 tầng lông trắng thấy rõ từng chiếc (bóng xám lam giữa các lông), chỉ chóp lông tầng ngoài là đen bản rộng, giảm sáng chống cháy trắng */
function veCanhHac(): Record<string, NtBuf> {
  const palWhite = makeRamp(['#6c829c', '#98aec6', '#c6d8e8', '#e6f0f8', '#f6faff'], 6);
  const palMid = makeRamp(['#5d738e', '#8aa2bc', '#bcd0e2', '#dfecf6', '#f2f7fc'], 6);
  const inkTip = makeRamp(['#121724', '#222b3e', '#3a465e', '#586882'], 4);
  const sepCol = hexCol('#50647e');
  const quill = hexCol('#ffffff');
  const a = makeBuf(78, 82, 10, 42);
  const b = makeBuf(78, 82, 10, 42);

  const outer: [number, number, number, number, number][] = [
    [32, 20, 68, 9, 5.1],
    [36, 27, 72, 20, 5.2],
    [35, 34, 68, 33, 5.0],
    [31, 41, 60, 46, 4.7],
    [27, 48, 50, 57, 4.3],
    [23, 55, 39, 67, 3.9],
  ];
  for (let i = outer.length - 1; i >= 0; i--) {
    const [cx, cy, x1, y1, w] = outer[i];
    drawRibbon(
      b,
      14,
      41 + i * 1.1,
      cx,
      cy + 2,
      x1,
      y1 + 1,
      (u) => w * Math.sin(Math.min(1, u * 0.95 + 0.05) * Math.PI) * 0.9,
      [sepCol, sepCol],
      0,
    );
    drawFeather(b, 14, 40 + i, cx, cy, x1, y1, w, palWhite, quill, i * 1.6, inkTip, 0.72);
  }
  outline(b, '#1d283c');

  const midF: [number, number, number, number, number][] = [
    [25, 25, 49, 17, 4.6],
    [28, 32, 51, 28, 4.5],
    [26, 39, 47, 39, 4.3],
    [23, 46, 40, 50, 4.0],
    [19, 52, 32, 59, 3.6],
  ];
  for (let i = midF.length - 1; i >= 0; i--) {
    const [cx, cy, x1, y1, w] = midF[i];
    drawRibbon(
      a,
      10,
      42 + i * 0.8,
      cx,
      cy + 2,
      x1,
      y1 + 1,
      (u) => w * Math.sin(Math.min(1, u * 0.95 + 0.05) * Math.PI) * 0.85,
      [sepCol, sepCol],
      0,
    );
    drawFeather(a, 10, 41 + i * 0.6, cx, cy, x1, y1, w, palMid, quill, i * 2.1);
  }
  const rootF: [number, number, number, number, number][] = [
    [18, 32, 32, 24, 3.8],
    [20, 37, 34, 34, 3.8],
    [19, 43, 31, 44, 3.6],
    [16, 48, 25, 52, 3.2],
  ];
  for (let i = rootF.length - 1; i >= 0; i--) {
    const [cx, cy, x1, y1, w] = rootF[i];
    drawRibbon(
      a,
      10,
      42,
      cx,
      cy + 2,
      x1,
      y1 + 1.5,
      (u) => w * Math.sin(Math.min(1, u * 0.95 + 0.05) * Math.PI) * 0.85,
      [sepCol, sepCol],
      0,
    );
    drawFeather(a, 10, 41, cx, cy, x1, y1, w, palWhite, quill, i * 2.7 + 3);
  }
  drawRibbon(a, 10, 41, 23, 24, 41, 16, (u) => 2.5 * (1 - u * 0.55), palMid, 0.35);
  outline(a, '#1d283c');

  return {
    ...pair('c_hac_a', a, '#98c8e8', 2, 0.36),
    ...pair('c_hac_b', b, '#b4dcf5', 2, 0.38),
  };
}

/** 11. Băng Điệp Dực: cánh bướm băng tinh khiết, giữ rõ gân và bông tuyết */
function veCanhDiep(): Record<string, NtBuf> {
  const buf = makeBuf(74, 78, 10, 42);
  const pal = makeRamp(['#12345c', '#22629c', '#4ca6df', '#8cd8fa', '#d4f4ff', '#ffffff'], 6);
  const upper: [number, number][] = [
    [10, 40],
    [20, 20],
    [42, 9],
    [66, 8],
    [62, 24],
    [68, 30],
    [52, 41],
    [30, 44],
    [10, 43],
  ];
  const lower: [number, number][] = [
    [10, 43],
    [34, 43],
    [54, 48],
    [52, 62],
    [40, 72],
    [26, 64],
    [10, 49],
  ];
  fillPoly(buf, upper, pal[1]);
  fillPoly(buf, lower, pal[1]);
  for (let y = 6; y < 74; y++) {
    for (let x = 10; x < 70; x++) {
      const i = y * buf.w + x;
      if (!buf.d[i]) {
        continue;
      }
      const d = Math.hypot((x - 12) / 58, (y - 42) / 36);
      const idx = d > 0.9 ? 0 : Math.min(4, Math.floor((0.12 + d * 0.75) * 4.5));
      buf.d[i] = pal[idx];
    }
  }
  for (const [x1, y1] of [
    [61, 12],
    [61, 29],
    [48, 38],
    [48, 55],
    [38, 67],
  ]) {
    seg(buf, 12, 42, x1, y1, pal[0], 2.2);
    seg(buf, 12, 42, x1, y1, pal[5], 1);
  }
  const [sx, sy] = [46, 24];
  for (let k = 0; k < 6; k++) {
    const a = (k * Math.PI) / 3;
    seg(buf, sx, sy, sx + Math.cos(a) * 7, sy + Math.sin(a) * 7, pal[5], 1.2);
  }
  drawStar4(buf, 38, 54, 3, pal[5], pal[3]);
  outline(buf, '#0c2444');
  return pair('c_bdiep', buf, '#58ccff', 2, 0.72);
}

registerNtDrawer((key) => {
  if (key.startsWith('c_cuuvi')) {
    return veCuuVi();
  }
  if (key.startsWith('c_bang')) {
    return veBangTinh();
  }
  if (key.startsWith('c_maliem')) {
    return veMaLiem();
  }
  if (key.startsWith('c_hac_')) {
    return veCanhHac();
  }
  if (key.startsWith('c_bdiep')) {
    return veCanhDiep();
  }
  return null;
});
