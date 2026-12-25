// Họa sĩ vẽ hào quang, đài sen 3D nhìn chéo, ngọn lửa 4 khung, kiếm thật, trăng có khối và trận pháp phẳng xoay trước ép dẹt (T63 vòng 2, docs/69).
import {
  disc,
  drawRibbon,
  drawRing,
  drawStar4,
  drawSword,
  fillPoly,
  hexCol,
  makeBuf,
  makeGlow,
  makeRamp,
  outline,
  pset,
  registerFlatSpin,
  registerNtDrawer,
  seg,
  shadedDisc,
  type NtBuf,
} from './nt-hinh';

const pair = (key: string, buf: NtBuf, glowHex: string, rad = 3, str = 0.72): Record<string, NtBuf> => ({
  [key]: buf,
  [key + '_g']: makeGlow(buf, glowHex, rad, str),
});

// ===== HÀM DÙNG CHUNG VẼ NGỌN LỬA THẬT (đáy tròn, thân uốn chữ S, lưỡi tách, lõi gần trắng) =====

export function drawFlame(
  buf: NtBuf,
  cx: number,
  baseY: number,
  h: number,
  maxW: number,
  phase: number,
  pal: readonly number[],
  ink: string,
): void {
  const n = pal.length - 1;
  const steps = Math.max(24, Math.ceil(h * 2.2));
  // Lưỡi lửa phụ nhỏ tách ra từ thân ở hai bên
  const drawLick = (uStart: number, side: number, len: number, thick: number) => {
    const sy0 = baseY - h * uStart;
    const sx0 = cx + Math.sin(uStart * Math.PI * 1.6 + phase) * maxW * 0.42 * uStart + side * maxW * 0.4;
    const scx = sx0 + side * len * 0.72;
    const scy = sy0 - len * 0.36;
    const sx1 = sx0 + side * len * 0.45 + Math.cos(phase + side) * 1.4;
    const sy1 = sy0 - len;
    drawRibbon(buf, sx0, sy0, scx, scy, sx1, sy1, (u) => thick * Math.pow(1 - u, 0.85), pal.slice(0, Math.max(3, n)), 0.55);
  };
  drawLick(0.32, 1, h * 0.34, maxW * 0.34);
  drawLick(0.46, -1, h * 0.28, maxW * 0.28);

  // Thân lửa chính: đáy tròn đầy -> thân uốn chữ S -> đầu vút nhọn sắc
  for (let i = 0; i <= steps; i++) {
    const u = i / steps; // 0 đáy -> 1 chóp
    const py = baseY - u * h;
    // uốn cong hình chữ S rõ nét
    const sway = Math.sin(u * Math.PI * 1.65 + phase) * maxW * 0.55 * Math.pow(u, 0.78);
    const px = cx + sway;
    // đáy tròn (0..0.28), thon dần lên đỉnh nhọn sắc
    const profile =
      u < 0.24
        ? Math.sqrt(Math.max(0.08, 1 - Math.pow((0.24 - u) / 0.24, 2)))
        : Math.pow(Math.max(0, 1 - (u - 0.24) / 0.76), 1.18);
    const hw = Math.max(0.45, maxW * profile);
    const span = Math.ceil(hw);
    for (let s = -span; s <= span; s++) {
      const f = span > 0 ? Math.abs(s) / span : 0; // 0 tâm -> 1 rìa
      // lõi gần trắng nằm ở đáy-giữa (u 0.08..0.52), mép ngoài đậm
      const coreBoost = u < 0.56 ? (1 - f) * (1 - Math.abs(u - 0.26) / 0.36) * 0.65 : 0;
      const shade = Math.max(0, Math.min(1, (1 - f) * 0.62 + (1 - u) * 0.22 + coreBoost));
      const idx = Math.min(n, Math.max(0, Math.floor(shade * (n + 0.88))));
      pset(buf, px + s, py, pal[idx]);
    }
  }
  // Đốm lửa nhỏ tách rời phía trên chóp
  const tipX = cx + Math.sin(Math.PI * 1.65 + phase) * maxW * 0.55;
  const sparkX = tipX + Math.sin(phase * 1.7) * 2.5;
  const sparkY = baseY - h - 2.5 - (Math.sin(phase) * 0.5 + 0.5) * 2;
  disc(buf, sparkX, sparkY, 1.1, pal[n - 1]);
  pset(buf, sparkX, sparkY, pal[n]);
  outline(buf, ink);
}

// ===== MỤC 1: CÁC TRẬN PHÁP XOAY TRƯỚC RỒI ÉP DẸT (KHÔNG NGHIÊNG!) =====

function buildBatQuaiNgoai(): { base: NtBuf; glow: NtBuf } {
  const S = 112;
  const cx = S / 2;
  const cy = S / 2;
  const gold = hexCol('#ffe28a');
  const warm = hexCol('#e6a83c');
  const bright = hexCol('#fff8d6');
  const ngoai = makeBuf(S, S, cx, cy);
  drawRing(ngoai, cx, cy, 42, 13, hexCol('#2c1c0c', 175));
  drawRing(ngoai, cx, cy, 51, 2.4, warm);
  drawRing(ngoai, cx, cy, 48, 1.4, bright);
  drawRing(ngoai, cx, cy, 35, 2.0, warm);
  const ques = [7, 3, 5, 1, 6, 2, 4, 0];
  for (let i = 0; i < 8; i++) {
    const aDiv = ((i + 0.5) * Math.PI) / 4;
    seg(ngoai, cx + Math.cos(aDiv) * 35, cy + Math.sin(aDiv) * 35, cx + Math.cos(aDiv) * 48, cy + Math.sin(aDiv) * 48, warm, 1);
    const a = (i * Math.PI) / 4;
    const dx = Math.cos(a);
    const dy = Math.sin(a);
    const tx = -dy;
    const ty = dx;
    for (let h = 0; h < 3; h++) {
      const r = 38.5 + h * 3.2;
      const mx = cx + dx * r;
      const my = cy + dy * r;
      if ((ques[i] >> h) & 1) {
        seg(ngoai, mx - tx * 6.5, my - ty * 6.5, mx + tx * 6.5, my + ty * 6.5, bright, 1.6);
      } else {
        seg(ngoai, mx - tx * 6.5, my - ty * 6.5, mx - tx * 1.5, my - ty * 1.5, gold, 1.6);
        seg(ngoai, mx + tx * 1.5, my + ty * 1.5, mx + tx * 6.5, my + ty * 6.5, gold, 1.6);
      }
    }
  }
  outline(ngoai, '#3a220c');
  return { base: ngoai, glow: makeGlow(ngoai, '#ffcf58', 2, 0.7) };
}

function buildBatQuaiTrong(): { base: NtBuf; glow: NtBuf } {
  const tc = 36;
  const gold = hexCol('#ffe28a');
  const bright = hexCol('#fff8d6');
  const trong = makeBuf(72, 72, tc, tc);
  for (let i = 0; i < 8; i++) {
    const a0 = (i * Math.PI) / 4;
    const a1 = ((i + 1) * Math.PI) / 4;
    seg(trong, tc + Math.cos(a0) * 31, tc + Math.sin(a0) * 31, tc + Math.cos(a1) * 31, tc + Math.sin(a1) * 31, gold, 1.8);
  }
  drawRing(trong, tc, tc, 21, 1.8, bright);
  const yin = hexCol('#203458', 225);
  const yang = hexCol('#fff4cc', 235);
  for (let y = -20; y <= 20; y++) {
    for (let x = -20; x <= 20; x++) {
      if (x * x + y * y > 20 * 20) {
        continue;
      }
      const dTop = Math.hypot(x, y + 10);
      const dBot = Math.hypot(x, y - 10);
      const isYang = dTop <= 10 ? true : dBot <= 10 ? false : x >= 0;
      pset(trong, tc + x, tc + y, isYang ? yang : yin);
    }
  }
  disc(trong, tc, tc - 10, 3, yin);
  disc(trong, tc, tc + 10, 3, yang);
  outline(trong, '#3a220c');
  return { base: trong, glow: makeGlow(trong, '#ffe694', 2, 0.68) };
}

function buildTinhHaVong(): { base: NtBuf; glow: NtBuf } {
  const S = 112;
  const c = S / 2;
  const pal = makeRamp(['#181c54', '#384cb4', '#7086f2', '#bc9eff', '#f4ecff'], 5);
  const vong = makeBuf(S, S, c, c);
  drawRing(vong, c, c, 36, 16, hexCol('#121642', 165));
  for (let arm = 0; arm < 2; arm++) {
    const a0 = arm * Math.PI;
    for (let i = 0; i < 150; i++) {
      const u = i / 149;
      const a = a0 + u * Math.PI * 2.15;
      const r = 15 + u * 35;
      const x = c + Math.cos(a) * r;
      const y = c + Math.sin(a) * r;
      const rad = 1.6 + Math.sin(u * Math.PI) * 2.8;
      disc(vong, x, y, rad, pal[1]);
      disc(vong, x, y, rad * 0.55, pal[3]);
      if (i % 14 === 0) {
        drawStar4(vong, x + Math.sin(i * 4.1) * 3, y + Math.cos(i * 3.7) * 3, 2, pal[4], pal[2]);
      }
    }
  }
  drawRing(vong, c, c, 46, 1.3, hexCol('#9ab8ff', 180));
  drawRing(vong, c, c, 32, 1.0, hexCol('#d6b4ff', 165));
  return { base: vong, glow: makeGlow(vong, '#7c9aff', 2, 0.72) };
}

function buildLoiVong(variant: number): { base: NtBuf; glow: NtBuf } {
  const S = 104;
  const c = S / 2;
  const dark = hexCol('#442096');
  const mid = hexCol('#9a68ff');
  const bright = hexCol('#e4d4ff');
  const core = hexCol('#ffffff');
  const buf = makeBuf(S, S, c, c);
  drawRing(buf, c, c, 44, 6, hexCol('#241054', 175));
  drawRing(buf, c, c, 44, 2.2, hexCol('#8a58f0', 225));
  drawRing(buf, c, c, 38, 1.2, hexCol('#c6a4ff', 180));
  const pts: [number, number][] = Array.from({ length: 6 }, (_, i) => {
    const a = (i * Math.PI) / 3;
    return [c + Math.cos(a) * 44, c + Math.sin(a) * 44];
  });
  for (let i = 0; i < 6; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[(i + 1) % 6];
    let px = x0;
    let py = y0;
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    for (let s = 1; s <= 5; s++) {
      const u = s / 5;
      // đối xứng 6 lần nên sóng lệch chỉ phụ thuộc s và variant
      const jit = s === 5 ? 0 : Math.sin(s * 6.1 + variant * 4.7) * 4.8;
      const qx = x0 + dx * u + nx * jit;
      const qy = y0 + dy * u + ny * jit;
      seg(buf, px, py, qx, qy, dark, 2.8);
      seg(buf, px, py, qx, qy, mid, 1.6);
      seg(buf, px, py, qx, qy, core, 1);
      px = qx;
      py = qy;
    }
    disc(buf, x0, y0, 4.2, dark);
    disc(buf, x0, y0, 2.8, bright);
    disc(buf, x0, y0, 1.4, core);
  }
  return { base: buf, glow: makeGlow(buf, '#a470ff', 2, 0.78) };
}

function buildTuyetVong(): { base: NtBuf; glow: NtBuf } {
  const S = 100;
  const c = S / 2;
  const pal = makeRamp(['#2a6ea4', '#6ecaf6', '#cff6ff', '#ffffff'], 4);
  const vong = makeBuf(S, S, c, c);
  for (let arm = 0; arm < 3; arm++) {
    const a0 = (arm * Math.PI * 2) / 3;
    for (let i = 0; i < 66; i++) {
      const u = i / 65;
      const a = a0 + u * 2.15;
      const r = 21 + u * 24;
      disc(
        vong,
        c + Math.cos(a) * r,
        c + Math.sin(a) * r,
        1.2 + Math.sin(u * Math.PI) * 1.4,
        pal[Math.min(3, Math.floor(u * 3.8))],
      );
    }
  }
  drawRing(vong, c, c, 44, 1.3, hexCol('#8ce4ff', 160));
  return { base: vong, glow: makeGlow(vong, '#7ce2ff', 2, 0.68) };
}

function buildLuaVong(): { base: NtBuf; glow: NtBuf } {
  const S = 94;
  const c = S / 2;
  const vong = makeBuf(S, S, c, c);
  drawRing(vong, c, c, 40, 2.2, hexCol('#38a8f4', 185));
  drawRing(vong, c, c, 35, 1.2, hexCol('#b8f0ff', 175));
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    for (let k = 0; k < 22; k++) {
      const u = k / 21;
      const aa = a + u * 1.1;
      const r = 34 + Math.sin(u * Math.PI) * 7;
      disc(vong, c + Math.cos(aa) * r, c + Math.sin(aa) * r, 1.3 * (1 - u * 0.5), hexCol('#84e4ff', 200));
    }
  }
  return { base: vong, glow: makeGlow(vong, '#42beff', 2, 0.72) };
}

function buildSaoVong(): { base: NtBuf; glow: NtBuf } {
  const S = 98;
  const c = S / 2;
  const vong = makeBuf(S, S, c, c);
  drawRing(vong, c, c, 42, 2.0, hexCol('#9e84f4', 185));
  drawRing(vong, c, c, 39, 1.1, hexCol('#ffeeb8', 180));
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    drawStar4(vong, c + Math.cos(a) * 41, c + Math.sin(a) * 41, 3, hexCol('#ffffff'), hexCol('#d6b8ff'));
  }
  return { base: vong, glow: makeGlow(vong, '#a88cff', 2, 0.72) };
}

// Đăng ký toàn bộ vòng trận xoay-trước-ép-dẹt (bước góc 3 độ, dựng lười từng khung)
registerFlatSpin('bq_ngoai', 1, buildBatQuaiNgoai, 3, 0.5);
registerFlatSpin('bq_trong', 1, buildBatQuaiTrong, 3, 0.5);
registerFlatSpin('th_vong', 2, buildTinhHaVong, 3, 0.5);
registerFlatSpin('th_ngang', 2, buildTinhHaVong, 3, 0.4);
registerFlatSpin('lv_0', 6, () => buildLoiVong(0), 3, 0.5);
registerFlatSpin('lv_1', 6, () => buildLoiVong(1), 3, 0.5);
registerFlatSpin('lv_ngang', 6, () => buildLoiVong(0), 3, 0.4);
registerFlatSpin('tv_vong', 3, buildTuyetVong, 3, 0.5);
registerFlatSpin('lx_vong', 4, buildLuaVong, 3, 0.5);
registerFlatSpin('vs_vong', 4, buildSaoVong, 3, 0.48);

// ===== MỤC 2: ĐÀI SEN 3D NHÌN CHÉO TỪ TRÊN (hao_dai_sen và hao_hong_lien) =====

/** Vẽ một cánh sen 3D có độ cong, sống gân sáng, mép màu nổi bật và bóng khối rõ */
function drawLotusPetal3D(
  buf: NtBuf,
  x0: number,
  y0: number,
  cx: number,
  cy: number,
  x1: number,
  y1: number,
  maxW: number,
  pal: readonly number[],
  edgeCol: number,
  veinCol: number,
): void {
  const len = Math.hypot(cx - x0, cy - y0) + Math.hypot(x1 - cx, y1 - cy);
  const steps = Math.max(20, Math.ceil(len * 2.2));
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
    // cánh sen bầu đầy ở đoạn giữa (u = 0.45) rồi vút nhọn đầu cánh
    const profile = Math.pow(Math.sin(Math.min(1, u * 0.94 + 0.06) * Math.PI), 0.72) * (1 - u * 0.12);
    const hw = Math.max(0.7, maxW * profile);
    const span = Math.ceil(hw);
    for (let s = -span; s <= span; s++) {
      const f = span > 0 ? Math.abs(s) / span : 0;
      const isEdge = f > 0.78 || u > 0.88;
      // sáng từ trên trái và sống giữa cánh
      const shade = Math.max(0, Math.min(1, u * 0.48 + (1 - f) * 0.42 + (s < 0 ? 0.12 : -0.06)));
      const c = isEdge && u > 0.35 ? edgeCol : pal[Math.min(n, Math.floor(shade * (n + 0.9)))];
      pset(buf, px + nx * s, py + ny * s, c);
    }
  }
  // gân chính sáng dọc giữa cánh sen
  for (let i = 3; i < Math.floor(steps * 0.86); i++) {
    const u = i / steps;
    const inv = 1 - u;
    const px = inv * inv * x0 + 2 * inv * u * cx + u * u * x1;
    const py = inv * inv * y0 + 2 * inv * u * cy + u * u * y1;
    pset(buf, px, py, veinCol);
  }
}

/** Vòng sáng dẹt mờ trên đất bên dưới đài sen */
function makeGroundGlowDisc(hex1: string, hex2: string): NtBuf {
  const b = makeBuf(106, 54, 53, 27);
  const [r1, g1, b1] = [parseInt(hex1.slice(1, 3), 16), parseInt(hex1.slice(3, 5), 16), parseInt(hex1.slice(5, 7), 16)];
  const [r2, g2, b2] = [parseInt(hex2.slice(1, 3), 16), parseInt(hex2.slice(3, 5), 16), parseInt(hex2.slice(5, 7), 16)];
  for (let y = 0; y < 54; y++) {
    for (let x = 0; x < 106; x++) {
      const d = Math.hypot((x - 53) / 50, (y - 27) / 24);
      if (d >= 1) {
        continue;
      }
      const ring = Math.exp(-Math.pow((d - 0.72) / 0.18, 2)) * 0.65;
      const core = Math.pow(1 - d, 1.8) * 0.72;
      const a = Math.min(1, core + ring);
      const u = Math.min(1, d * 1.2);
      const c =
        (((Math.round(a * 195) & 255) << 24) |
          ((Math.round(b1 + (b2 - b1) * u) & 255) << 16) |
          ((Math.round(g1 + (g2 - g1) * u) & 255) << 8) |
          (Math.round(r1 + (r2 - r1) * u) & 255)) >>>
        0;
      b.d[y * 106 + x] = c;
    }
  }
  return b;
}

function veDaiSen(): Record<string, NtBuf> {
  // Đài Sen Sáng: cánh ngọc-vàng pha hồng sen tinh tế ở mép và chóp cánh, người đứng giữa hoa
  const backPal = makeRamp(['#7a4230', '#c47c54', '#f0b880', '#ffe4b4', '#fff7e4'], 6);
  const frontPal = makeRamp(['#8f4c36', '#d88e60', '#ffc98c', '#ffedc2', '#fffbf0'], 6);
  const edge = hexCol('#ff9eb8');
  const vein = hexCol('#fffbe8');
  const ink = '#422014';

  // Hàng cánh SAU (sau: true): dựng cao 24-28px tới ngang gối, 2 tầng so le, đầu cánh cong ra ngoài
  const sau = makeBuf(104, 52, 52, 42);
  // Tầng sau ngoài (4 cánh rộng cong ra hai bên)
  drawLotusPetal3D(sau, 36, 40, 18, 28, 8, 22, 9.5, backPal, edge, vein);
  drawLotusPetal3D(sau, 68, 40, 86, 28, 96, 22, 9.5, backPal, edge, vein);
  drawLotusPetal3D(sau, 42, 38, 30, 20, 24, 10, 9.0, backPal, edge, vein);
  drawLotusPetal3D(sau, 62, 38, 74, 20, 80, 10, 9.0, backPal, edge, vein);
  // Tầng sau trong (3 cánh dựng cao so le ở chính giữa-sau)
  drawLotusPetal3D(sau, 46, 39, 39, 23, 36, 13, 8.2, frontPal, edge, vein);
  drawLotusPetal3D(sau, 58, 39, 65, 23, 68, 13, 8.2, frontPal, edge, vein);
  drawLotusPetal3D(sau, 52, 38, 52, 20, 52, 9, 8.6, frontPal, edge, vein);
  outline(sau, ink);

  // Hàng cánh TRƯỚC (sau: false): xòe thấp trước mũi chân (không che quá mắt cá)
  const truoc = makeBuf(104, 34, 52, 11);
  // hai cánh bên xòe ra trái-phải
  drawLotusPetal3D(truoc, 34, 12, 18, 15, 7, 19, 7.6, backPal, edge, vein);
  drawLotusPetal3D(truoc, 70, 12, 86, 15, 97, 19, 7.6, backPal, edge, vein);
  // ba cánh trước thấp ôm mũi chân
  drawLotusPetal3D(truoc, 41, 13, 31, 20, 23, 27, 8.4, frontPal, edge, vein);
  drawLotusPetal3D(truoc, 63, 13, 73, 20, 81, 27, 8.4, frontPal, edge, vein);
  drawLotusPetal3D(truoc, 52, 14, 52, 23, 52, 30, 9.0, frontPal, edge, vein);
  outline(truoc, ink);

  return {
    h_ds_dat: makeGroundGlowDisc('#ffe696', '#ff9e48'),
    ...pair('h_ds_sau', sau, '#ffd268', 2, 0.56),
    ...pair('h_ds_truoc', truoc, '#ffda78', 2, 0.52),
  };
}

function veHongLien(key: string): Record<string, NtBuf> {
  // Hồng Liên Nghiệp Hỏa: dựng lười theo từng khung để mỗi lần dựng đầu thật nhẹ (< 12 ms)
  if (key === 'h_hl_dat') {
    return { h_hl_dat: makeGroundGlowDisc('#ff6e28', '#c81c18') };
  }
  const m = key.match(/_(\d)(?:_g)?$/);
  const f = m ? parseInt(m[1], 10) : 0;
  const backPal = makeRamp(['#4c0810', '#96161c', '#dc341e', '#ff7024', '#ffbe48'], 6);
  const frontPal = makeRamp(['#660c14', '#b81e20', '#f44c22', '#ff8e2c', '#ffdc68'], 6);
  const edge = hexCol('#ffd858');
  const vein = hexCol('#fff4be');
  const firePal = makeRamp(['#780e14', '#d82c1c', '#ff7622', '#ffd852', '#fff8d0'], 5);
  const ink = '#2e0508';
  const ph = (f * Math.PI * 2) / 3;

  if (key.startsWith('h_hl_sau_')) {
    const sau = makeBuf(108, 56, 54, 46);
    drawLotusPetal3D(sau, 37, 44, 18, 31, 8, 24, 9.8, backPal, edge, vein);
    drawLotusPetal3D(sau, 71, 44, 90, 31, 100, 24, 9.8, backPal, edge, vein);
    drawLotusPetal3D(sau, 43, 42, 30, 23, 23, 12, 9.2, backPal, edge, vein);
    drawLotusPetal3D(sau, 65, 42, 78, 23, 85, 12, 9.2, backPal, edge, vein);
    drawLotusPetal3D(sau, 47, 43, 39, 26, 36, 15, 8.5, frontPal, edge, vein);
    drawLotusPetal3D(sau, 61, 43, 69, 26, 72, 15, 8.5, frontPal, edge, vein);
    drawLotusPetal3D(sau, 54, 42, 54, 23, 54, 11, 9.0, frontPal, edge, vein);
    for (const [fx, fy, fh, k] of [
      [11, 24, 11, 0],
      [25, 13, 12, 1],
      [54, 12, 12, 2],
      [83, 13, 12, 3],
      [97, 24, 11, 4],
    ]) {
      drawFlame(sau, fx, fy + 2, fh, 3.2, ph + k * 1.4, firePal, ink);
    }
    outline(sau, ink);
    return pair(`h_hl_sau_${f}`, sau, '#ff4c1c', 2, 0.62);
  }
  const truoc = makeBuf(108, 36, 54, 11);
  drawLotusPetal3D(truoc, 35, 12, 18, 16, 7, 20, 7.8, backPal, edge, vein);
  drawLotusPetal3D(truoc, 73, 12, 90, 16, 101, 20, 7.8, backPal, edge, vein);
  drawLotusPetal3D(truoc, 42, 13, 31, 21, 22, 28, 8.6, frontPal, edge, vein);
  drawLotusPetal3D(truoc, 66, 13, 77, 21, 86, 28, 8.6, frontPal, edge, vein);
  drawLotusPetal3D(truoc, 54, 14, 54, 24, 54, 31, 9.2, frontPal, edge, vein);
  for (const [fx, fy, k] of [
    [14, 19, 1],
    [54, 28, 2],
    [94, 19, 3],
  ]) {
    drawFlame(truoc, fx, fy + 1, 9, 2.6, ph + k * 1.9, firePal, ink);
  }
  outline(truoc, ink);
  return pair(`h_hl_truoc_${f}`, truoc, '#ff6822', 2, 0.56);
}

// ===== CÁC HÀO QUANG KHÁC (Pháp Luân, Kiếm Luân, Huyết Nguyệt, Kiếm Ảnh, Tuyết Vũ, Lam Diễm, Vòng Sao, Trăng) =====

function vePhapLuan(): Record<string, NtBuf> {
  const pal = makeRamp(['#6b3810', '#b8701e', '#efb43e', '#ffe27c', '#fff7cc', '#ffffff'], 6);
  const ink = '#361906';
  const ngoai = makeBuf(88, 88, 44, 44);
  const c = 44;
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    const dx = Math.cos(a);
    const dy = Math.sin(a);
    const nx = -dy;
    const ny = dx;
    const isLong = i % 2 === 0;
    const r0 = 28;
    const r1 = isLong ? 41 : 36;
    const hw = isLong ? 3.4 : 2.3;
    fillPoly(
      ngoai,
      [
        [c + dx * r0 + nx * hw, c + dy * r0 + ny * hw],
        [c + dx * r1, c + dy * r1],
        [c + dx * r0 - nx * hw, c + dy * r0 - ny * hw],
      ],
      isLong ? pal[3] : pal[2],
    );
    seg(ngoai, c + dx * r0, c + dy * r0, c + dx * (r1 - 1), c + dy * (r1 - 1), pal[5], 1);
  }
  drawRing(ngoai, c, c, 30, 3.2, pal[2]);
  drawRing(ngoai, c, c, 28, 1.5, pal[5]);
  drawRing(ngoai, c, c, 23, 1.8, pal[3]);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    disc(ngoai, c + Math.cos(a) * 26.5, c + Math.sin(a) * 26.5, 1.8, pal[5]);
  }
  outline(ngoai, ink);

  const trong = makeBuf(56, 56, 28, 28);
  const tc = 28;
  drawRing(trong, tc, tc, 21, 2.2, pal[3]);
  drawRing(trong, tc, tc, 10, 1.6, pal[4]);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    seg(trong, tc + Math.cos(a) * 9, tc + Math.sin(a) * 9, tc + Math.cos(a) * 21, tc + Math.sin(a) * 21, pal[4], 1.6);
    const a2 = a + Math.PI / 8;
    disc(trong, tc + Math.cos(a2) * 14, tc + Math.sin(a2) * 14, 2.1, pal[2]);
    pset(trong, tc + Math.cos(a2) * 14, tc + Math.sin(a2) * 14, pal[5]);
  }
  shadedDisc(trong, tc, tc, 5.5, pal);
  outline(trong, ink);

  return {
    ...pair('h_pl_ngoai', ngoai, '#ffcb48', 3, 0.72),
    ...pair('h_pl_trong', trong, '#ffe57a', 3, 0.68),
  };
}

/** Mục 4: Kiếm Luân Quy Nhất — thanh kiếm thật dài 28px, gốc rộng 5px, chắn tay ngang, chuôi 5px, tua nhỏ */
function veKiemLuan(): Record<string, NtBuf> {
  const blade = makeRamp(['#183e6e', '#3680c8', '#7cd4ff', '#d6f6ff', '#ffffff'], 5);
  const hilt = makeRamp(['#5c3010', '#b87624', '#f4c854', '#fff6bc'], 4);
  const kiem = makeBuf(22, 46, 11, 26);
  drawSword(kiem, 11, 33, -Math.PI / 2, 28, 2.3, blade, hilt, '#e04842');
  outline(kiem, '#0e1d36');

  const vong = makeBuf(86, 86, 43, 43);
  drawRing(vong, 43, 43, 36, 1.6, hexCol('#84deff', 210));
  drawRing(vong, 43, 43, 32, 1.0, hexCol('#e2f8ff', 190));
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    disc(vong, 43 + Math.cos(a) * 34, 43 + Math.sin(a) * 34, 1.6, hexCol('#fff6c8', 220));
  }
  return {
    ...pair('h_vk_kiem', kiem, '#68d8ff', 2, 0.66),
    ...pair('h_vk_vong', vong, '#68d4ff', 2, 0.62),
  };
}

function veHuyetNguyet(): Record<string, NtBuf> {
  const S = 84;
  const c = S / 2;
  const pal = makeRamp(['#2c060c', '#630e18', '#a81c28', '#e63a3e', '#ff7c68', '#ffd4b8'], 6);
  const trang = makeBuf(S, S, c, c);
  const R = 33;
  drawRing(trang, c, c, R + 2, 3.0, hexCol('#ff463c', 200));
  for (let y = -R; y <= R; y++) {
    for (let x = -R; x <= R; x++) {
      const d = Math.hypot(x, y);
      if (d > R) {
        continue;
      }
      const f = d / R;
      const crater = Math.sin(x * 0.14 + y * 0.08) * Math.cos(y * 0.16 - x * 0.09) + Math.sin((x + 9) * 0.22) * 0.45;
      const rim = Math.pow(f, 2.2) * 0.55;
      const shade = Math.max(0.08, Math.min(0.92, 0.34 + rim - crater * 0.22 + (-x * 0.008 - y * 0.008)));
      pset(trang, c + x, c + y, pal[Math.min(5, Math.floor(shade * 5.6))]);
    }
  }
  drawRing(trang, c, c, R, 1.4, pal[4]);
  outline(trang, '#1c0408');

  const makeBat = (wingUp: number): NtBuf => {
    const b = makeBuf(22, 16, 11, 8);
    const body = hexCol('#1a080e');
    const rim = hexCol('#c82834');
    fillPoly(
      b,
      [
        [11, 7],
        [6, 4 + wingUp],
        [2, 6 + wingUp * 1.4],
        [5, 10 + wingUp * 0.5],
        [11, 9],
        [17, 10 + wingUp * 0.5],
        [20, 6 + wingUp * 1.4],
        [16, 4 + wingUp],
      ],
      body,
    );
    seg(b, 2, 6 + wingUp * 1.4, 6, 4 + wingUp, rim, 1);
    seg(b, 20, 6 + wingUp * 1.4, 16, 4 + wingUp, rim, 1);
    pset(b, 10, 7, hexCol('#ff4a44'));
    pset(b, 12, 7, hexCol('#ff4a44'));
    return b;
  };
  return {
    ...pair('h_hn_trang', trang, '#ff2c3a', 3, 0.72),
    h_doi_0: makeBat(-2.5),
    h_doi_1: makeBat(2.5),
  };
}

function veHaoKhac(key: string): Record<string, NtBuf> | null {
  if (key === 'h_th_sao' || key === 'h_th_sao_g') {
    const sao = makeBuf(16, 16, 8, 8);
    drawStar4(sao, 8, 8, 6, hexCol('#ffffff'), hexCol('#9ec2ff'));
    return pair('h_th_sao', sao, '#c6b4ff', 2, 0.8);
  }
  if (key.startsWith('h_ka_')) {
    // Mục 4: Kiếm Ảnh Hoàn — thanh kiếm thật dài 26px, rộng 5px ở gốc, sống sáng, chắn tay ngang, chuôi 5px + tua
    const blade = makeRamp(['#1a4674', '#3c8cd2', '#82dcff', '#dcf8ff', '#ffffff'], 5);
    const hilt = makeRamp(['#5e3212', '#c07e28', '#ffd868', '#fff8c8'], 4);
    const kiem = makeBuf(22, 44, 11, 24);
    drawSword(kiem, 11, 32, -Math.PI / 2, 26, 2.2, blade, hilt, '#58c4ff');
    outline(kiem, '#0e2038');
    const vet = makeBuf(34, 18, 26, 9);
    drawRibbon(vet, 26, 9, 14, 12, 2, 8, (u) => 2.6 * (1 - u * 0.85), blade, 0.2);
    return {
      ...pair('h_ka_kiem', kiem, '#72dcff', 2, 0.62),
      h_ka_vet: makeGlow(vet, '#64d0ff', 2, 0.68),
    };
  }
  if (key.startsWith('h_tv_bong')) {
    const pal = makeRamp(['#2a6ea4', '#6ecaf6', '#cff6ff', '#ffffff'], 4);
    const bong = makeBuf(20, 20, 10, 10);
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3;
      const dx = Math.cos(a);
      const dy = Math.sin(a);
      seg(bong, 10, 10, 10 + dx * 8, 10 + dy * 8, pal[3], 1.4);
      const mx = 10 + dx * 4.8;
      const my = 10 + dy * 4.8;
      seg(bong, mx, my, mx + Math.cos(a + 0.7) * 3, my + Math.sin(a + 0.7) * 3, pal[2], 1);
      seg(bong, mx, my, mx + Math.cos(a - 0.7) * 3, my + Math.sin(a - 0.7) * 3, pal[2], 1);
    }
    disc(bong, 10, 10, 2, pal[3]);
    outline(bong, '#18446c');
    return pair('h_tv_bong', bong, '#8ce8ff', 2, 0.7);
  }
  if (key.startsWith('h_lx_')) {
    // Mục 3: Lam Diễm Hoàn — dựng lười từng khung trong 4 khung ngọn lửa thật uốn chữ S
    const pal = makeRamp(['#0d2a64', '#1b64b8', '#42b4f4', '#a4ecff', '#f2fcff'], 5);
    const m = key.match(/^h_lx_(\d)/);
    const f = m ? parseInt(m[1], 10) : 0;
    const b = makeBuf(28, 36, 14, 29);
    drawFlame(b, 14, 29, 24, 6.2, (f * Math.PI) / 2, pal, '#08183c');
    return pair(`h_lx_${f}`, b, '#38bcff', 2, 0.72);
  }
  if (key.startsWith('h_vs_sao')) {
    const sao = makeBuf(18, 18, 9, 9);
    drawStar4(sao, 9, 9, 7, hexCol('#ffffff'), hexCol('#d6b8ff'));
    outline(sao, '#2c1c5a');
    return pair('h_vs_sao', sao, '#ffe498', 2, 0.78);
  }
  if (key.startsWith('h_tl_')) {
    // Mục 8: Trăng Trong Lòng — khối cầu 3D rìa phải dưới ngả lam xám, vết hồ sẫm nhẹ, viền sáng mảnh, quầng 2 vòng, không cháy trắng
    const S = 84;
    const c = S / 2;
    const pal = makeRamp(['#3c4870', '#5a6a98', '#8090bc', '#a8b6d8', '#cad4ec', '#e2e9fa'], 6);
    const trang = makeBuf(S, S, c, c);
    const R = 24;
    // hai vòng quầng mờ dịu quanh trăng
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const d = Math.hypot(x - c, y - c);
        if (d <= R || d > R + 14) {
          continue;
        }
        const q1 = Math.exp(-Math.pow((d - (R + 4.2)) / 3.0, 2)) * 78;
        const q2 = Math.exp(-Math.pow((d - (R + 10.2)) / 2.8, 2)) * 42;
        const al = Math.round(q1 + q2);
        if (al > 8) {
          pset(trang, x, y, hexCol('#96a8e0', al));
        }
      }
    }
    // đĩa trăng có khối cầu (ánh sáng từ trên-trái, rìa phải-dưới ngả lam xám rõ rệt)
    const maria: [number, number, number][] = [
      [-7, -6, 6.8],
      [6, -8, 5.8],
      [-3, 5, 6.5],
      [8, 4, 5.6],
      [1, -1, 4.4],
    ];
    for (let y = -R; y <= R; y++) {
      for (let x = -R; x <= R; x++) {
        const d = Math.hypot(x, y);
        if (d > R) {
          continue;
        }
        const nx = x / R;
        const ny = y / R;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        let lit = Math.max(0.05, Math.min(0.92, 0.3 + (-nx * 0.52 - ny * 0.56 + nz * 0.54) * 0.66));
        for (const [mx, my, mr] of maria) {
          const md = Math.hypot((x - mx) * 1.05, (y - my) * 0.9) / mr;
          if (md < 1) {
            lit -= (1 - md * md) * 0.24;
          }
        }
        lit = Math.max(0.04, Math.min(0.92, lit));
        pset(trang, c + x, c + y, pal[Math.min(5, Math.floor(lit * 5.6))]);
      }
    }
    // viền sáng mảnh sắc nét quanh rìa trăng (sáng phía trên-trái, lam xám phía dưới-phải)
    for (let i = 0; i < 180; i++) {
      const a = (i / 180) * Math.PI * 2;
      const vx = Math.cos(a);
      const vy = Math.sin(a);
      const topLeft = -vx * 0.6 - vy * 0.6 > -0.15;
      pset(trang, c + vx * R, c + vy * R, topLeft ? hexCol('#e8eeff', 240) : hexCol('#6878a6', 230));
    }
    return pair('h_tl_trang', trang, '#8ea0e0', 2, 0.36);
  }
  return null;
}

registerNtDrawer((key) => {
  if (key.startsWith('h_ds_')) {
    return veDaiSen();
  }
  if (key.startsWith('h_hl_')) {
    return veHongLien(key);
  }
  if (key.startsWith('h_pl_')) {
    return vePhapLuan();
  }
  if (key.startsWith('h_vk_')) {
    return veKiemLuan();
  }
  if (key.startsWith('h_hn_') || key.startsWith('h_doi_')) {
    return veHuyetNguyet();
  }
  if (key.startsWith('h_')) {
    return veHaoKhac(key);
  }
  return null;
});
