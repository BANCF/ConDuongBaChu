// Họa sĩ vẽ cánh và đồ sau lưng bằng điểm ảnh (T63, docs/69): 11 món cánh/choàng, mỗi món một dáng và dải màu riêng, viền tối 1px, lớp sáng cộng màu giữ màu gốc.
import {
  disc,
  drawCrystal,
  drawFeather,
  drawRibbon,
  drawStar4,
  drawSword,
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

/** 1. Phượng Hoàng Dực: 2 lớp (gốc + lông đầu dài cong) để vỗ có trễ, 3 tầng lông rực lửa + đuôi phượng dài */
function vePhuongHoang(): Record<string, NtBuf> {
  const palInner = makeRamp(['#4a0a10', '#8f181c', '#d83a1e', '#ff7b28', '#ffd052', '#fff4b8'], 7);
  const palOuter = makeRamp(['#6b1218', '#b8241e', '#f25820', '#ff9a2e', '#ffe066', '#fff8d4'], 7);
  const quill = hexCol('#fff6c8');
  const a = makeBuf(82, 86, 10, 44);
  const b = makeBuf(82, 86, 10, 44);
  // Lớp ngoài (mảnh b: lông đầu cực dài + 2 lông đuôi phượng uốn rủ)
  const primaries: [number, number, number, number, number][] = [
    [32, 22, 68, 8, 5.2],
    [36, 28, 76, 18, 5.4],
    [36, 35, 74, 31, 5.0],
    [34, 42, 68, 44, 4.6],
    [30, 49, 60, 56, 4.2],
    [26, 55, 50, 67, 3.8],
  ];
  for (let i = 0; i < primaries.length; i++) {
    const [cx, cy, x1, y1, w] = primaries[i];
    drawFeather(b, 14, 41 + i * 1.2, cx, cy, x1, y1, w, palOuter, quill, i * 1.7);
  }
  // hai dải lông đuôi phượng uốn cong rủ xuống sâu rồi hất đầu
  drawFeather(b, 18, 49, 44, 65, 68, 79, 3.6, palOuter, quill, 9.1);
  drawFeather(b, 15, 51, 30, 72, 46, 82, 3.2, palInner, quill, 11.4);
  outline(b, '#2e070c');

  // Lớp gốc (mảnh a: cung cánh trên + lông giữa + lông gốc phủ vai)
  const mids: [number, number, number, number, number][] = [
    [26, 26, 50, 18, 4.8],
    [28, 33, 52, 29, 4.6],
    [26, 41, 46, 41, 4.3],
    [24, 48, 40, 52, 3.9],
    [20, 53, 33, 60, 3.5],
  ];
  for (let i = 0; i < mids.length; i++) {
    const [cx, cy, x1, y1, w] = mids[i];
    drawFeather(a, 10, 43, cx, cy, x1, y1, w, palInner, quill, i * 2.3 + 4);
  }
  // lông gốc ngắn đỏ thẫm dày ở khớp vai
  for (let i = 0; i < 4; i++) {
    drawFeather(a, 10, 43, 18 + i * 2, 34 + i * 4, 28 + i * 3, 29 + i * 6, 3.6, palInner, hexCol('#ffd87a'), i * 3);
  }
  // cung sống trên uốn vàng kim rực
  drawRibbon(a, 9, 43, 26, 22, 46, 15, (u) => 3.2 * (1 - u * 0.6), palOuter, 0.65);
  outline(a, '#2a060a');

  return {
    ...pair('c_phuong_a', a, '#ff5e1c', 3, 0.8),
    ...pair('c_phuong_b', b, '#ff8828', 3, 0.88),
  };
}

/** 2. Hắc Long Dực: cánh màng rồng đen rộng, xương sáng đỏ, vuốt cong sắc ở khớp */
function veHacLong(): Record<string, NtBuf> {
  const buf = makeBuf(80, 82, 10, 44);
  const bonePal = makeRamp(['#1a0c14', '#401522', '#7a1c28', '#cc2834', '#ff5e56', '#ffb49c'], 6);
  const memPal = makeRamp(['#120a14', '#211220', '#381828', '#5c1d2e', '#942434'], 6);
  const clawPal = makeRamp(['#2a1018', '#7a2228', '#d9483e', '#ffaa88', '#fff0d8'], 5);
  // khớp vai -> đỉnh khớp trên -> 4 đầu nan xương
  const joint: [number, number] = [34, 15];
  const tips: [number, number][] = [
    [74, 14],
    [72, 38],
    [60, 58],
    [40, 72],
  ];
  // Vẽ 4 khoang màng cánh có mép võng (scalloped) giữa các nan xương
  const drawWeb = (p0: [number, number], p1: [number, number], p2: [number, number], sag: number) => {
    const pts: [number, number][] = [p0, p1];
    const midX = (p1[0] + p2[0]) * 0.5 - sag * 0.65;
    const midY = (p1[1] + p2[1]) * 0.5 - sag * 0.75;
    for (let i = 1; i <= 8; i++) {
      const u = i / 8;
      const inv = 1 - u;
      pts.push([inv * inv * p1[0] + 2 * inv * u * midX + u * u * p2[0], inv * inv * p1[1] + 2 * inv * u * midY + u * u * p2[1]]);
    }
    fillPoly(buf, pts, memPal[1]);
    // mảng sáng khối gần gốc nan trên
    fillPoly(buf, [p0, [(p0[0] + p1[0]) * 0.55, (p0[1] + p1[1]) * 0.55], [midX, midY]], memPal[2]);
    // gân đỏ phát sáng chạy dọc màng
    seg(buf, (p0[0] + p1[0]) * 0.45, (p0[1] + p1[1]) * 0.45, midX, midY, memPal[4], 1);
    seg(buf, (p0[0] + p2[0]) * 0.5, (p0[1] + p2[1]) * 0.5, midX, midY, memPal[3], 1);
  };
  drawWeb(joint, tips[0], tips[1], 11);
  drawWeb(joint, tips[1], tips[2], 10);
  drawWeb(joint, tips[2], tips[3], 9);
  drawWeb([12, 46], joint, tips[3], 10);

  // khung xương chính từ vai lên khớp trên
  drawRibbon(buf, 10, 44, 18, 25, joint[0], joint[1], (u) => 3.5 - u * 0.7, bonePal, 0.55);
  // các nan xương dài tỏa ra
  for (let i = 0; i < tips.length; i++) {
    const [tx, ty] = tips[i];
    const mx = (joint[0] + tx) * 0.5 + (i === 0 ? 4 : 2);
    const my = (joint[1] + ty) * 0.5 - (i < 2 ? 4 : 1);
    drawRibbon(buf, joint[0], joint[1], mx, my, tx, ty, (u) => (2.5 - i * 0.25) * (1 - u * 0.65), bonePal, 0.6);
  }
  // vuốt cong sắc ở đỉnh khớp vai
  drawRibbon(
    buf,
    joint[0],
    joint[1],
    joint[0] - 2,
    joint[1] - 9,
    joint[0] + 7,
    joint[1] - 11,
    (u) => 2.2 * (1 - u * 0.8),
    clawPal,
    0.75,
  );
  // vết rãnh đỏ sáng dọc xương
  seg(buf, 13, 41, joint[0], joint[1], hexCol('#ff5850'), 1);
  seg(buf, joint[0], joint[1], tips[0][0] - 4, tips[0][1] + 1, hexCol('#ff4642'), 1);
  outline(buf, '#14060b');
  return pair('c_haclong', buf, '#ff2a38', 3, 0.82);
}

/** 3. Lôi Đình Dực: 3 biến thể khung cánh kết từ tia sét rực sáng kèm màng điện tím bán trong suốt */
function veLoiDinh(): Record<string, NtBuf> {
  const out: Record<string, NtBuf> = {};
  const core = hexCol('#ffffff');
  const bright = hexCol('#e2ccff');
  const mid = hexCol('#925cf8');
  const dark = hexCol('#3a1888');
  const field = hexCol('#4a20a8', 115);
  const fieldEdge = hexCol('#7c4ce8', 155);

  const bolt = (buf: NtBuf, x0: number, y0: number, x1: number, y1: number, w: number, seed: number, segs = 6) => {
    let px = x0;
    let py = y0;
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    for (let i = 1; i <= segs; i++) {
      const u = i / segs;
      const jit = i === segs ? 0 : Math.sin(seed * 13.7 + i * 7.3) * Math.min(6.5, len * 0.13);
      const qx = x0 + dx * u + nx * jit;
      const qy = y0 + dy * u + ny * jit;
      seg(buf, px, py, qx, qy, dark, w + 2.4);
      seg(buf, px, py, qx, qy, mid, w + 1.1);
      seg(buf, px, py, qx, qy, bright, Math.max(1.1, w * 0.65));
      if (w >= 1.4) {
        seg(buf, px, py, qx, qy, core, 1);
      }
      px = qx;
      py = qy;
    }
  };

  for (let v = 0; v < 3; v++) {
    const buf = makeBuf(82, 84, 10, 44);
    const s = v * 3.17 + 1;
    const j1: [number, number] = [32 + Math.sin(s) * 2, 15 + Math.cos(s) * 2];
    const j2: [number, number] = [74, 10 + (v - 1) * 2];
    // mảng năng lượng điện tím bán trong suốt tạo silhouette cánh đại bàng rõ ràng
    fillPoly(buf, [[10, 44], j1, j2, [68, 28], [58, 44], [44, 58], [28, 70], [12, 52]], field);
    fillPoly(buf, [[14, 42], j1, [62, 16], [46, 36], [22, 48]], fieldEdge);
    // khung cánh sét chính sắc bén vút cao
    bolt(buf, 10, 44, j1[0], j1[1], 3.0, s + 1, 5);
    bolt(buf, j1[0], j1[1], j2[0], j2[1], 2.6, s + 2, 5);
    // 6 lông sét tỏa mạnh dọc theo hình cánh
    const feathers: [number, number, number, number][] = [
      [34, 17, 74, 23],
      [30, 22, 69, 35],
      [26, 28, 61, 47],
      [22, 35, 52, 58],
      [18, 41, 41, 67],
      [14, 47, 28, 74],
    ];
    for (let i = 0; i < feathers.length; i++) {
      const [fx0, fy0, fx1, fy1] = feathers[i];
      bolt(buf, fx0, fy0, fx1, fy1, 2.0 - i * 0.14, s + 4 + i * 2.1, 6);
      const mx = (fx0 + fx1) * 0.56;
      const my = (fy0 + fy1) * 0.56;
      bolt(buf, mx, my, mx + 9, my + 5 + (v - 1) * 2, 1.1, s + 20 + i, 3);
    }
    disc(buf, j1[0], j1[1], 4.2, mid);
    disc(buf, j1[0], j1[1], 2.4, bright);
    disc(buf, j1[0], j1[1], 1.2, core);
    Object.assign(out, pair(`c_loi_${v}`, buf, '#8a52ff', 3, 0.85));
  }
  return out;
}

/** 4. Vạn Kiếm Dực: mỗi lông là một thanh phi kiếm phát sáng, tách 2 lớp gốc và lớp ngoài xòe quạt */
function veVanKiem(): Record<string, NtBuf> {
  const bladeA = makeRamp(['#1a4068', '#347ab4', '#6ec6f5', '#c8f2ff', '#ffffff'], 6);
  const bladeB = makeRamp(['#224d7a', '#4898d8', '#8ae0ff', '#dff8ff', '#ffffff'], 6);
  const hilt = makeRamp(['#5c3012', '#a86820', '#e8b648', '#fff2a4'], 4);
  const a = makeBuf(84, 84, 10, 44);
  const b = makeBuf(84, 84, 10, 44);

  // Lớp ngoài (b): 5 thanh phi kiếm dài xòe rộng như cánh đại bàng
  const outer: [number, number, number, number, number][] = [
    [18, 34, -0.58, 56, 2.8],
    [20, 38, -0.32, 60, 2.8],
    [20, 42, -0.06, 56, 2.6],
    [18, 46, 0.22, 50, 2.5],
    [15, 50, 0.54, 42, 2.4],
  ];
  for (const [x, y, ang, len, wid] of outer) {
    drawSword(b, x, y, ang, len, wid, bladeB, hilt);
  }
  outline(b, '#122038');

  // Lớp gốc (a): 4 thanh kiếm ngắn hơn đan xen + cung kiếm trận nối chuôi
  const inner: [number, number, number, number, number][] = [
    [12, 36, -0.78, 36, 2.5],
    [14, 40, -0.44, 40, 2.5],
    [14, 44, 0.08, 36, 2.4],
    [12, 48, 0.72, 32, 2.3],
  ];
  for (const [x, y, ang, len, wid] of inner) {
    drawSword(a, x, y, ang, len, wid, bladeA, hilt);
  }
  drawRibbon(a, 10, 46, 19, 34, 24, 24, (u) => 1.8 * Math.sin(u * Math.PI), hilt, 0.6);
  outline(a, '#122038');

  return {
    ...pair('c_kiem_a', a, '#68d6ff', 3, 0.78),
    ...pair('c_kiem_b', b, '#8ce8ff', 3, 0.88),
  };
}

/** 5. Hạo Quang Dực: ba đôi cánh ánh sáng trắng vàng trong suốt, 3 tầng rõ rệt, giữ sắc vàng kim không cháy trắng */
function veHaoQuang(): Record<string, NtBuf> {
  const palTop = makeRamp(['#6c4212', '#b47824', '#e4b248', '#ffe086', '#fff6cc'], 6);
  const palMid = makeRamp(['#7a4c16', '#c6882c', '#f2c458', '#ffe89c', '#fff9d8'], 6);
  const quill = hexCol('#fffbe8');
  const a = makeBuf(80, 86, 10, 44);
  const b = makeBuf(80, 86, 10, 44);

  // Cánh tầng trên (vút cao) và tầng dưới (rủ mềm) vẽ vào mảnh a
  const topF: [number, number, number, number, number][] = [
    [28, 22, 54, 8, 4.2],
    [32, 26, 62, 16, 4.3],
    [30, 31, 56, 25, 3.8],
    [25, 35, 44, 32, 3.4],
  ];
  for (let i = 0; i < topF.length; i++) {
    const [cx, cy, x1, y1, w] = topF[i];
    drawFeather(a, 10, 39, cx, cy, x1, y1, w, palTop, quill, i * 2);
  }
  // Cánh tầng dưới (đôi thứ ba, rủ dài uyển chuyển)
  const lowF: [number, number, number, number, number][] = [
    [24, 54, 46, 62, 3.8],
    [22, 60, 40, 72, 3.6],
    [18, 64, 30, 78, 3.2],
  ];
  for (let i = 0; i < lowF.length; i++) {
    const [cx, cy, x1, y1, w] = lowF[i];
    drawFeather(a, 10, 48, cx, cy, x1, y1, w, palTop, quill, i * 3 + 5);
  }
  outline(a, '#5e3c14');

  // Cánh tầng giữa lớn nhất (đôi chính, xòe rộng sang ngang) vẽ vào mảnh b để vỗ trễ nhẹ
  const midF: [number, number, number, number, number][] = [
    [34, 30, 72, 22, 4.6],
    [36, 37, 74, 34, 4.7],
    [34, 44, 68, 46, 4.3],
    [30, 50, 58, 56, 3.9],
  ];
  for (let i = 0; i < midF.length; i++) {
    const [cx, cy, x1, y1, w] = midF[i];
    drawFeather(b, 12, 43, cx, cy, x1, y1, w, palMid, quill, i * 1.9 + 2);
  }
  outline(b, '#6b4416');

  return {
    ...pair('c_hao_a', a, '#ffd86e', 3, 0.85),
    ...pair('c_hao_b', b, '#ffe588', 3, 0.9),
  };
}

/** 6. Mộng Điệp Dực: cánh bướm tím lam khổng lồ, đuôi én, gân sáng, mắt bướm tinh vân */
function veMongDiep(): Record<string, NtBuf> {
  const buf = makeBuf(78, 84, 10, 44);
  const pal = makeRamp(['#1a1040', '#38227c', '#6342b8', '#7074e8', '#78c0ff', '#d6b4ff', '#f5ecff'], 7);
  // Cánh trên to vút nhọn lên trên-phải
  const upper: [number, number][] = [
    [10, 42],
    [18, 22],
    [38, 9],
    [62, 6],
    [72, 14],
    [68, 30],
    [54, 42],
    [32, 47],
    [10, 46],
  ];
  // Cánh dưới tròn duyên dáng có đuôi én thon cong
  const lower: [number, number][] = [
    [10, 45],
    [36, 44],
    [58, 48],
    [60, 62],
    [48, 70],
    [52, 80],
    [44, 78],
    [36, 68],
    [20, 64],
    [10, 52],
  ];
  fillPoly(buf, upper, pal[1]);
  fillPoly(buf, lower, pal[1]);
  // chuyển sắc từ gốc tím đậm ra rìa lam ngọc + hồng tinh vân
  for (let y = 4; y < 82; y++) {
    for (let x = 10; x < 74; x++) {
      const i = y * buf.w + x;
      if (!buf.d[i]) {
        continue;
      }
      const d = Math.hypot((x - 10) / 62, (y - 44) / 38);
      const wave = Math.sin(x * 0.16 + y * 0.12) * 0.08;
      const u = Math.max(0, Math.min(1, d * 0.85 + wave));
      // viền ngoài đậm 3px để khung cánh bướm sắc rõ
      const idx = d > 0.92 ? 0 : Math.min(5, Math.floor(u * 5.6));
      buf.d[i] = pal[idx];
    }
  }
  // gân cánh phát sáng xanh ngọc - tím sáng
  const veins: [number, number, number, number][] = [
    [11, 43, 64, 12],
    [12, 44, 66, 24],
    [12, 45, 56, 36],
    [12, 46, 54, 54],
    [12, 47, 46, 68],
    [12, 48, 28, 62],
  ];
  for (const [x0, y0, x1, y1] of veins) {
    seg(buf, x0, y0, x1, y1, pal[4], 1.2);
  }
  // hai mắt bướm lấp lánh tinh vân
  disc(buf, 52, 22, 6.5, pal[0]);
  disc(buf, 52, 22, 4.8, pal[4]);
  disc(buf, 51, 21, 2.8, pal[6]);
  disc(buf, 44, 56, 4.5, pal[0]);
  disc(buf, 44, 56, 3.0, pal[5]);
  disc(buf, 43, 55, 1.5, pal[6]);
  // phấn sao dọc mép cánh
  for (const [sx, sy] of [
    [64, 15],
    [60, 29],
    [54, 58],
    [36, 18],
    [28, 56],
  ]) {
    drawStar4(buf, sx, sy, 2, pal[6], pal[4]);
  }
  outline(buf, '#13092b');
  return pair('c_mdiep', buf, '#8a7cff', 3, 0.84);
}

/** 7. Cửu Vĩ Linh Ảnh: 2 dáng đuôi cáo thon dài uốn chữ S mềm mại (tầng trước trắng hồng, tầng sau hồng tím rõ tách lớp) */
function veCuuVi(): Record<string, NtBuf> {
  const palFront = makeRamp(['#5e284c', '#9c4a78', '#da82ae', '#ffc2de', '#ffecf4', '#ffffff'], 7);
  const palBack = makeRamp(['#42183a', '#7c3266', '#b85c94', '#ee9ec6', '#ffdcf0', '#fff4fa'], 7);
  const makeTail = (curve: number, len: number, pal: readonly number[], tipHex: string): NtBuf => {
    const buf = makeBuf(46, 78, 23, 70);
    const tipTint = hexCol(tipHex);
    const steps = 94;
    const n = pal.length - 1;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const py = 70 - u * len;
      const px = 23 + Math.sin(u * Math.PI * 1.45) * curve * (0.2 + u * 0.9);
      // gốc mảnh (1.8), thân đuôi phồng gọn (5.4), đầu đuôi vút nhọn rõ
      const hw = 1.6 + Math.pow(Math.sin(Math.min(1, u * 0.95 + 0.05) * Math.PI), 0.78) * 4.8 * (1 - u * 0.25);
      const fluff = 1 + Math.sin(u * 28) * 0.12;
      const span = Math.ceil(hw * fluff);
      for (let s = -span; s <= span; s++) {
        const f = span > 0 ? s / span : 0;
        const core = Math.sqrt(Math.max(0, 1 - f * f));
        const shade = Math.max(0, Math.min(1, u * 0.42 + core * 0.46 + (f < 0 ? 0.14 : -0.08)));
        const c = u > 0.78 && Math.abs(f) > 0.5 ? tipTint : pal[Math.min(n, Math.floor(shade * (n + 0.85)))];
        pset(buf, px + s, py, c);
      }
    }
    for (let i = 12; i < steps - 6; i++) {
      const u = i / steps;
      const py = 70 - u * len;
      const px = 23 + Math.sin(u * Math.PI * 1.45) * curve * (0.2 + u * 0.9) - 1;
      pset(buf, px, py, pal[n]);
    }
    outline(buf, '#2c0f24');
    return buf;
  };
  return {
    ...pair('c_cuuvi_0', makeTail(12, 65, palFront, '#ff8eb8'), '#ff98c4', 2, 0.72),
    ...pair('c_cuuvi_1', makeTail(-11, 61, palBack, '#e878b4'), '#e87cc4', 2, 0.68),
  };
}

/** 8. Băng Tinh Dực: cánh ghép từ phiến pha lê băng góc cạnh sắc lẹm, mặt cắt bắt sáng */
function veBangTinh(): Record<string, NtBuf> {
  const pal = makeRamp(['#133a64', '#266ea6', '#56b4e8', '#9ae4ff', '#dff8ff', '#ffffff'], 7);
  const a = makeBuf(80, 82, 10, 44);
  const b = makeBuf(80, 82, 10, 44);

  // Mảnh ngoài (b): 5 phiến tinh thể băng dài vút nhọn sắc cạnh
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

  // Mảnh gốc (a): cụm tinh thể gốc ôm vai tỏa ra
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

/** 9. Huyết Ảnh Phi Phong: áo choàng đỏ đen dài, 2 mảnh (giữa + vạt bên) bay theo hướng chạy */
function veMaLiem(): Record<string, NtBuf> {
  const cloakPal = makeRamp(['#16070c', '#360c16', '#6c1422', '#b42030', '#ef464c', '#ff9488'], 6);
  const gold = makeRamp(['#5c2e12', '#b87628', '#f2c458', '#fff0a4'], 4);
  const makeCape = (w: number, h: number, sway: number): NtBuf => {
    const buf = makeBuf(w, h, Math.floor(w / 2), 10);
    const cx = Math.floor(w / 2);
    // thân choàng rộng dần xuống dưới, mép dưới xé tà 5 nhọn lượn sóng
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
    // bóng nếp gấp vải + viền đỏ rực dọc mép ngoài và dưới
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
    // cổ áo dựng cao hai bên vai viền vàng đỏ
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

/** 10. Hạc Vũ Dực (vẽ lại): cánh tiên hạc trắng sứ, chóp lông đen mực đặc trưng, 2 lớp gốc/đầu */
function veCanhHac(): Record<string, NtBuf> {
  const palWhite = makeRamp(['#5d7a98', '#8eb0cc', '#c2dcf0', '#e8f5ff', '#ffffff'], 6);
  const inkTip = makeRamp(['#121622', '#262e42', '#4a5672', '#a8c6dc', '#f0f8ff'], 5);
  const quill = hexCol('#ffffff');
  const a = makeBuf(76, 80, 10, 42);
  const b = makeBuf(76, 80, 10, 42);

  // Lớp ngoài (b): lông dài trắng muốt với chóp lông đen mực đặc trưng của tiên hạc
  const outer: [number, number, number, number, number][] = [
    [32, 20, 66, 9, 4.6],
    [35, 27, 70, 20, 4.7],
    [34, 34, 66, 33, 4.5],
    [30, 41, 58, 45, 4.2],
    [26, 48, 48, 56, 3.8],
    [22, 54, 38, 65, 3.4],
  ];
  for (let i = 0; i < outer.length; i++) {
    const [cx, cy, x1, y1, w] = outer[i];
    drawFeather(b, 14, 40, cx, cy, x1, y1, w, palWhite, quill, i * 1.6);
    // chấm đầu lông đen mực ở 24% cuối lông ngoài
    const tx = 0.76 * cx + 0.24 * x1;
    const ty = 0.76 * cy + 0.24 * y1;
    drawRibbon(b, tx, ty, (tx + x1) * 0.5, (ty + y1) * 0.5, x1, y1, (u) => w * 0.48 * (1 - u * 0.75), inkTip, 0);
  }
  outline(b, '#1d283c');

  // Lớp gốc (a): 2 tầng lông phủ trắng ngọc mềm mại
  const inner: [number, number, number, number, number][] = [
    [24, 26, 46, 19, 4.4],
    [26, 33, 48, 30, 4.2],
    [24, 40, 44, 41, 4.0],
    [20, 47, 36, 51, 3.6],
  ];
  for (let i = 0; i < inner.length; i++) {
    const [cx, cy, x1, y1, w] = inner[i];
    drawFeather(a, 10, 41, cx, cy, x1, y1, w, palWhite, quill, i * 2.2);
  }
  drawRibbon(a, 10, 41, 24, 24, 42, 16, (u) => 2.8 * (1 - u * 0.55), palWhite, 0.5);
  outline(a, '#1d283c');

  return {
    ...pair('c_hac_a', a, '#b4e4ff', 3, 0.68),
    ...pair('c_hac_b', b, '#d6f2ff', 3, 0.75),
  };
}

/** 11. Băng Điệp Dực (vẽ lại): cánh bướm băng tinh khiết, viền góc cạnh băng tinh thể, giữ rõ gân và bông tuyết */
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
  // gân băng sáng trắng sắc nét trên nền lam sâu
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
  if (key.startsWith('c_phuong')) {
    return vePhuongHoang();
  }
  if (key.startsWith('c_haclong')) {
    return veHacLong();
  }
  if (key.startsWith('c_loi_')) {
    return veLoiDinh();
  }
  if (key.startsWith('c_kiem')) {
    return veVanKiem();
  }
  if (key.startsWith('c_hao')) {
    return veHaoQuang();
  }
  if (key.startsWith('c_mdiep')) {
    return veMongDiep();
  }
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
