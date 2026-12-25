// Họa sĩ vẽ 5 đồ trên đầu ôm sát đầu, 11 vết chân (gồm lửa 4 khung, hỏa ấn bẹp, kim liên nhìn chéo) và đốm bay (T63 vòng 2, docs/69).
import {
  disc,
  drawCrystal,
  drawFeather,
  drawRibbon,
  drawRing,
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
  shadedDisc,
  type NtBuf,
} from './nt-hinh';
import { drawFlame } from './nt-ve-hao';

const pair = (key: string, buf: NtBuf, glowHex: string, rad = 2, str = 0.7): Record<string, NtBuf> => ({
  [key]: buf,
  [key + '_g']: makeGlow(buf, glowHex, rad, str),
});

// ===== 5 MÓN TRÊN ĐẦU MỚI (neo ở mép dưới vành/gốc để ôm khít lên tóc ngang trên trán) =====

/** 1. Kim Long Quan: mão vàng gọn vừa bằng đầu, ôm ngang trên trán che bớt búi tóc, hai sừng rồng thanh thoát, dựng lười từng hướng */
function veLongQuan(key: string): Record<string, NtBuf> {
  const r = parseInt(key.charAt(7), 10) || 0;
  const gold = makeRamp(['#5c2e0c', '#a86418', '#eab43c', '#ffe47c', '#fff8ce'], 5);
  const gem = makeRamp(['#6c0814', '#d81e2c', '#ff6454', '#ffe0b8'], 4);
  const ink = '#2d1406';
  const b = makeBuf(32, 26, 16, 23);
  const cx = 16;
  const w = r === 1 ? 4.5 : 5.5;
  // thân mão nhỏ gọn ôm khít ngang trán
  fillPoly(
    b,
    [
      [cx - w, 23],
      [cx - w + 0.5, 18],
      [cx, 16],
      [cx + w - 0.5, 18],
      [cx + w, 23],
    ],
    gold[2],
  );
  seg(b, cx - w, 22, cx + w, 22, gold[1], 1.5);
  seg(b, cx - w + 1, 18.5, cx + w - 1, 18.5, gold[4], 1.0);
  // hai sừng rồng vàng cong vút cân đối gọn gàng
  const sx = r === 1 ? [cx - 2.2, cx + 1.8] : [cx - 3.6, cx + 3.6];
  drawRibbon(b, sx[0], 18.5, sx[0] - 5, 12.5, sx[0] - 6.5, 6.5, (u) => 1.45 * (1 - u * 0.65), gold, 0.7);
  drawRibbon(b, sx[0] - 2.8, 13.5, sx[0] - 0.8, 10, sx[0] + 0.8, 8.5, (u) => 0.9 * (1 - u * 0.6), gold, 0.75);
  drawRibbon(b, sx[1], 18.5, sx[1] + 5, 12.5, sx[1] + 6.5, 6.5, (u) => 1.45 * (1 - u * 0.65), gold, 0.7);
  drawRibbon(b, sx[1] + 2.8, 13.5, sx[1] + 0.8, 10, sx[1] - 0.8, 8.5, (u) => 0.9 * (1 - u * 0.6), gold, 0.75);
  if (r !== 2) {
    const gx = r === 1 ? cx + 2.8 : cx;
    shadedDisc(b, gx, 20, 1.7, gem);
    pset(b, gx - 0.5, 19, hexCol('#ffffff'));
  }
  outline(b, ink);
  return pair(`d_long_${r}`, b, '#ffd04c', 2, r === 2 ? 0.55 : 0.62);
}

/** 2. Phượng Vũ Trâm: cài sát vào búi tóc, dựng lười từng hướng */
function vePhuongTram(key: string): Record<string, NtBuf> {
  const r = parseInt(key.charAt(9), 10) || 0;
  const gold = makeRamp(['#6e320e', '#c4781c', '#f5c248', '#fff4b0'], 4);
  const fire = makeRamp(['#6c0c14', '#cc2620', '#ff6e26', '#ffd652', '#fff6c8'], 5);
  const ink = '#32090c';
  const b = makeBuf(46, 38, 23, 18);
  const side = r === 1 ? -1 : 1;
  seg(b, 17, 17, 29, 13, gold[2], 1.5);
  fillPoly(
    b,
    [
      [23, 14],
      [18, 8],
      [22, 11],
      [27, 6],
      [29, 12],
    ],
    gold[3],
  );
  disc(b, 24, 13.5, 1.8, fire[2]);
  pset(b, 24, 12.5, fire[4]);
  const rootX = 23 + side * 6;
  drawFeather(b, rootX, 14, rootX + side * 9, 18, rootX + side * 13, 33, 2.4, fire, fire[4], 1);
  drawFeather(b, rootX, 15, rootX + side * 6, 22, rootX + side * 8, 34, 2.0, fire, fire[4], 3);
  drawFeather(b, rootX + side * 1, 13, rootX + side * 10, 14, rootX + side * 15, 24, 1.9, fire, fire[4], 5);
  outline(b, ink);
  return pair(`d_phuong_${r}`, b, '#ff7426', 2, r === 2 ? 0.68 : 0.72);
}

/** 3. Linh Hồ Nhĩ (vòng 2.5): tai cáo tam giác mềm mại có khối lông, gốc ôm cong đỉnh đầu, mép lông trắng tua, lòng tai hồng đào 3 bậc, dựng lười từng hướng */
function veHoNhi(key: string): Record<string, NtBuf> {
  const baseKey = key.endsWith('_g') ? key.slice(0, -2) : key;
  const r = parseInt(baseKey.charAt(5), 10) || 0;
  const twitch = baseKey.endsWith('w') ? 2.2 : 0;
  const fur = makeRamp(['#826e84', '#b8a8be', '#e0d6e6', '#f4eef8', '#ffffff'], 5);
  const pink = makeRamp(['#9e4268', '#da78a0', '#ffadc8', '#ffe4ee'], 4);
  const ink = '#462c48';
  const drawFoxEar = (b: NtBuf, bx: number, by: number, lean: number, showInner: boolean, h = 11) => {
    const outDir = lean < 0 ? -1 : 1;
    const tipX = bx + lean;
    const tipY = by - h;
    // thân tai tam giác bo mềm ở gốc và má ngoài, vút nhọn tinh tế ở đỉnh
    fillPoly(
      b,
      [
        [bx - outDir * 3.0, by],
        [bx - outDir * 2.2 + lean * 0.25, by - h * 0.48],
        [tipX, tipY],
        [bx + outDir * 3.8 + lean * 0.36, by - h * 0.42],
        [bx + outDir * 3.6, by - 0.5],
      ],
      fur[3],
    );
    // khối lông bóng mềm dọc mép ngoài và gốc tai (tạo độ phồng 3D thay vì phẳng như tấm bìa)
    seg(b, bx + outDir * 3.1, by - 1, tipX, tipY + 1.5, fur[1], 1.4);
    seg(b, bx - outDir * 2.4, by - 0.5, bx + outDir * 2.6, by - 0.5, fur[2], 1.2);
    // hai chùm lông tua nhỏ chĩa ra ở rìa ngoài
    pset(b, bx + outDir * 4.2 + lean * 0.2, by - 3.6, fur[4]);
    pset(b, bx + outDir * 3.5 + lean * 0.35, by - 6.6, fur[4]);
    if (showInner) {
      fillPoly(
        b,
        [
          [bx - outDir * 1.4, by - 1.2],
          [tipX - outDir * 0.8, tipY + 3.2],
          [bx + outDir * 2.2, by - 1.2],
        ],
        pink[1],
      );
      seg(b, bx + outDir * 0.2, by - 1.6, tipX - outDir * 0.8, tipY + 4.4, pink[0], 1.0);
      seg(b, bx + outDir * 1.1, by - 1.5, tipX - outDir * 0.6, tipY + 5.2, pink[2], 1.0);
      // lọn lông trắng tơi che nhẹ cửa tai
      pset(b, bx - outDir * 0.9, by - 2.0, fur[4]);
      pset(b, bx + outDir * 0.3, by - 1.4, fur[4]);
      pset(b, bx - outDir * 1.4, by - 3.2, fur[3]);
    } else {
      // mặt sau tai có độ tròn khối màu kem-xám mềm + chóp phớt hồng nhạt
      fillPoly(
        b,
        [
          [bx - outDir * 1.8, by - 1],
          [tipX, tipY + 2],
          [bx + outDir * 2.5, by - 1],
        ],
        fur[2],
      );
      seg(b, bx, by - 1, tipX, tipY + 2, fur[3], 1.2);
    }
    pset(b, tipX, tipY + 1, pink[2]);
  };
  const b = makeBuf(36, 26, 18, 22);
  if (r === 1) {
    // nhìn ngang: hai tai xếp gần nhau hơn theo chiều sâu đầu
    drawFoxEar(b, 15.5, 22, -2.4, true, 10);
    drawFoxEar(b, 20.0, 22, 2.4 + twitch, true, 11);
  } else {
    drawFoxEar(b, 13.0, 22, -4.4, r === 0, 11);
    drawFoxEar(b, 23.0, 22, 4.4 + twitch, r === 0, 11);
  }
  outline(b, ink);
  return pair(baseKey, b, '#ffd0e4', 2, r === 2 ? 0.26 : 0.3);
}

/** 4. Ma Tôn Giác: cặp sừng cong đen rãnh đỏ mọc từ hai bên đầu, dựng lười từng hướng */
function veMaGiac(key: string): Record<string, NtBuf> {
  const r = parseInt(key.charAt(5), 10) || 0;
  const horn = makeRamp(['#120810', '#2b101c', '#4e1a28', '#782636'], 4);
  const vein = hexCol('#ff3842');
  const hot = hexCol('#ffaa8e');
  const ink = '#0d0408';
  const b = makeBuf(42, 28, 21, 23);
  const drawHorn = (sx: number, dir: number, sc: number) => {
    drawRibbon(b, sx, 22, sx + dir * 11 * sc, 17, sx + dir * 12 * sc, 5, (u) => (3.0 - u * 2.1) * sc, horn, 0.35);
    for (let i = 3; i < 15; i++) {
      const u = i / 17;
      const inv = 1 - u;
      const px = inv * inv * sx + 2 * inv * u * (sx + dir * 11 * sc) + u * u * (sx + dir * 12 * sc);
      const py = inv * inv * 22 + 2 * inv * u * 17 + u * u * 5;
      pset(b, px, py, i % 3 === 0 ? hot : vein);
    }
  };
  if (r === 1) {
    drawHorn(18, -1, 0.85);
    drawHorn(22, 1, 1);
  } else {
    drawHorn(15, -1, 1);
    drawHorn(27, 1, 1);
  }
  outline(b, ink);
  return pair(`d_ma_${r}`, b, '#ff2a3c', 2, r === 2 ? 0.68 : 0.72);
}

/** 5. Băng Tinh Miện: vương miện tinh thể băng gọn vừa đầu, ôm khít trên trán, dựng lười từng hướng */
function veBangQuan(key: string): Record<string, NtBuf> {
  const r = parseInt(key.charAt(7), 10) || 0;
  const pal = makeRamp(['#1c5488', '#449cd4', '#8ce4ff', '#dff8ff', '#ffffff'], 5);
  const ink = '#0d2846';
  const b = makeBuf(32, 24, 16, 21);
  const cx = 16;
  const w = r === 1 ? 5 : 6.5;
  seg(b, cx - w, 21, cx + w, 21, pal[1], 2.2);
  seg(b, cx - w + 1, 20, cx + w - 1, 20, pal[3], 1.1);
  const spikes: [number, number, number, number][] =
    r === 1
      ? [
          [cx - 3, 20, -1.85, 8.5],
          [cx, 19.5, -Math.PI / 2, 11.5],
          [cx + 3, 20, -1.28, 9],
        ]
      : [
          [cx - 6, 20, -2.02, 7.5],
          [cx - 3, 20, -1.75, 10],
          [cx, 19.5, -Math.PI / 2, 12.5],
          [cx + 3, 20, -1.39, 10],
          [cx + 6, 20, -1.12, 7.5],
        ];
  for (const [x, y, ang, len] of spikes) {
    drawCrystal(b, x, y, ang, len, 1.9, pal);
  }
  outline(b, ink);
  return pair(`d_bang_${r}`, b, '#78e8ff', 2, r === 2 ? 0.64 : 0.68);
}

// ===== 11 VẾT CHÂN (Mục 3 & 11: Kim Liên dẹt nhìn chéo đủ cánh, Hỏa Ấn dấu lửa bẹp trên đất, Đốm Lửa 4 khung lửa thật) =====

function drawSmallPetal(
  buf: NtBuf,
  x0: number,
  y0: number,
  cx: number,
  cy: number,
  x1: number,
  y1: number,
  w: number,
  pal: readonly number[],
): void {
  const steps = 16;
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
    const hw = Math.max(0.5, w * Math.sin(Math.min(1, u * 0.94 + 0.06) * Math.PI));
    const span = Math.ceil(hw);
    for (let s = -span; s <= span; s++) {
      const f = span > 0 ? Math.abs(s) / span : 0;
      const shade = Math.max(0, Math.min(1, u * 0.5 + (1 - f) * 0.45));
      pset(buf, px + nx * s, py + ny * s, pal[Math.min(n, Math.floor(shade * (n + 0.85)))]);
    }
  }
}

function veBuoc(key: string): Record<string, NtBuf> | null {
  if (key.startsWith('b_kim_lien')) {
    // Mục 11: đóa sen vàng dẹt nhìn chéo, đủ cánh sau-ngang-trước tách rạch ròi từng cánh và nhụy sáng
    const palBack = makeRamp(['#6e3a0c', '#bc781e', '#efb844', '#ffe896'], 4);
    const palFront = makeRamp(['#7e4410', '#d48c26', '#ffd25c', '#fff6c4'], 4);
    const b = makeBuf(46, 26, 23, 14);
    const sep = hexCol('#623008');
    // hàng cánh sau hơi dựng lên nhẹ
    drawSmallPetal(b, 17, 13, 11, 8, 7, 6, 3.6, palBack);
    drawSmallPetal(b, 29, 13, 35, 8, 39, 6, 3.6, palBack);
    drawSmallPetal(b, 20, 12, 17, 7, 16, 4, 3.4, palBack);
    drawSmallPetal(b, 26, 12, 29, 7, 30, 4, 3.4, palBack);
    drawSmallPetal(b, 23, 12, 23, 6, 23, 3, 3.6, palFront);
    // viền mảnh phân cách cánh sau-trước
    seg(b, 12, 13, 34, 13, sep, 1);
    // hai cánh ngang xòe rộng hai bên
    drawSmallPetal(b, 16, 14, 9, 14, 3, 15, 3.8, palFront);
    drawSmallPetal(b, 30, 14, 37, 14, 43, 15, 3.8, palFront);
    // nhụy sen sáng giữa hoa
    disc(b, 23, 14, 3.2, hexCol('#fff4b4'));
    pset(b, 22, 13, hexCol('#ffffff'));
    pset(b, 24, 13, hexCol('#ffffff'));
    // hàng cánh trước xòe mềm về phía trước (kèm viền chia cánh)
    drawSmallPetal(b, 18, 15, 13, 19, 9, 22, 3.8, palFront);
    drawSmallPetal(b, 28, 15, 33, 19, 37, 22, 3.8, palFront);
    seg(b, 19, 16, 17, 22, sep, 1);
    seg(b, 27, 16, 29, 22, sep, 1);
    drawSmallPetal(b, 23, 16, 23, 21, 23, 24, 4.0, palFront);
    outline(b, '#3e2006');
    return pair('b_kim_lien', b, '#ffd454', 2, 0.54);
  }
  if (key.startsWith('b_hoa_an')) {
    // Mục 11: dấu lửa cháy bẹp trên đất (các lưỡi lửa bất đối xứng + tàn than xung quanh)
    const pal = makeRamp(['#48080c', '#a81e18', '#f05420', '#ffb83c', '#fff4b0'], 5);
    const b = makeBuf(48, 26, 24, 13);
    // lõi than cháy bẹp ở giữa
    for (let y = -4; y <= 4; y++) {
      for (let x = -9; x <= 9; x++) {
        const d = Math.hypot(x / 9, y / 4);
        if (d < 1) {
          pset(b, 24 + x, 13 + y, pal[Math.min(4, Math.floor((1 - d) * 4.2))]);
        }
      }
    }
    // 7 lưỡi lửa bò lan bẹp không đều trên mặt đất (tỉ lệ 0,5)
    const rays: [number, number, number, number][] = [
      [0.08, 19, 2.3, 0.22],
      [0.95, 14, 1.9, -0.2],
      [1.82, 16, 2.0, 0.25],
      [2.85, 20, 2.4, -0.18],
      [3.75, 15, 1.9, 0.24],
      [4.65, 17, 2.1, -0.22],
      [5.45, 13, 1.7, 0.18],
    ];
    for (const [ang, len, wid, bend] of rays) {
      const mx = 24 + Math.cos(ang + bend) * (len * 0.56);
      const my = 13 + Math.sin(ang + bend) * (len * 0.56) * 0.5;
      const ex = 24 + Math.cos(ang) * len;
      const ey = 13 + Math.sin(ang) * len * 0.5;
      drawRibbon(b, 24, 13, mx, my, ex, ey, (u) => wid * (1 - u * 0.85), pal, 0.25);
    }
    // đốm tàn lửa tách rời xung quanh
    for (const [tx, ty] of [
      [8, 9],
      [39, 8],
      [12, 20],
      [36, 19],
      [25, 4],
    ]) {
      pset(b, tx, ty, pal[3]);
      pset(b, tx + 1, ty, pal[2]);
    }
    disc(b, 24, 13, 2.3, pal[4]);
    outline(b, '#2a0508');
    return pair('b_hoa_an', b, '#ff5c1c', 2, 0.68);
  }
  if (key.startsWith('b_dom_lua')) {
    // Mục 3: Đốm Lửa dựng lười từng khung trong 4 khung ngọn lửa thật uốn chữ S
    const pal = makeRamp(['#6c0e12', '#cc281c', '#ff7622', '#ffd852', '#fff9d6'], 5);
    const m = key.match(/^b_dom_lua_(\d)/);
    const f = m ? parseInt(m[1], 10) : 0;
    const b = makeBuf(22, 28, 11, 23);
    drawFlame(b, 11, 23, 17, 4.6, (f * Math.PI) / 2, pal, '#320608');
    return pair(`b_dom_lua_${f}`, b, '#ff6a1c', 2, 0.72);
  }
  if (key.startsWith('b_loi_an')) {
    const b = makeBuf(42, 26, 21, 13);
    const dark = hexCol('#441e96');
    const mid = hexCol('#a470ff');
    const core = hexCol('#ffffff');
    drawRing(b, 21, 13, 12, 1.5, mid, 0.55);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 + 0.25;
      const mx = 21 + Math.cos(a) * 9 + Math.sin(i * 4) * 2;
      const my = 13 + Math.sin(a) * 5;
      const tx = 21 + Math.cos(a + 0.18) * 18;
      const ty = 13 + Math.sin(a + 0.18) * 10;
      seg(b, 21, 13, mx, my, dark, 2.4);
      seg(b, 21, 13, mx, my, mid, 1.4);
      seg(b, mx, my, tx, ty, mid, 1.4);
      seg(b, 21, 13, mx, my, core, 1);
    }
    disc(b, 21, 13, 2.5, core);
    return pair('b_loi_an', b, '#a874ff', 2, 0.78);
  }
  if (key.startsWith('b_bang_hoa')) {
    const pal = makeRamp(['#1c588c', '#58baf0', '#b8f0ff', '#ffffff'], 4);
    const b = makeBuf(42, 26, 21, 13);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const dx = Math.cos(a);
      const dy = Math.sin(a) * 0.56;
      seg(b, 21, 13, 21 + dx * 17, 13 + dy * 17, pal[1], 2.2);
      seg(b, 21, 13, 21 + dx * 16, 13 + dy * 16, pal[3], 1);
      const mx = 21 + dx * 10;
      const my = 13 + dy * 10;
      seg(b, mx, my, mx + Math.cos(a + 0.7) * 5, my + Math.sin(a + 0.7) * 3, pal[2], 1.2);
      seg(b, mx, my, mx + Math.cos(a - 0.7) * 5, my + Math.sin(a - 0.7) * 3, pal[2], 1.2);
    }
    disc(b, 21, 13, 2.6, pal[3]);
    outline(b, '#103254');
    return pair('b_bang_hoa', b, '#7ce8ff', 2, 0.75);
  }
  if (key.startsWith('b_tinh_tran')) {
    const b = makeBuf(42, 24, 21, 12);
    const pal = makeRamp(['#3844a8', '#7894f8', '#cca8ff', '#ffffff'], 4);
    for (const [x, y, r] of [
      [21, 12, 5],
      [11, 10, 3],
      [31, 13, 3],
      [16, 17, 2],
      [27, 7, 2],
    ]) {
      drawStar4(b, x, y, r, pal[3], pal[1]);
    }
    for (let i = 0; i < 12; i++) {
      pset(b, 7 + i * 2.5, 12 + Math.sin(i * 2.1) * 5, pal[(i % 3) + 1]);
    }
    return pair('b_tinh_tran', b, '#8aa8ff', 2, 0.78);
  }
  if (key.startsWith('b_canh_dao')) {
    const pal = makeRamp(['#8f2854', '#da6496', '#ffa8cc', '#ffe8f2'], 4);
    const b = makeBuf(24, 18, 12, 9);
    fillPoly(
      b,
      [
        [5, 11],
        [9, 4],
        [17, 5],
        [19, 10],
        [13, 14],
      ],
      pal[2],
    );
    seg(b, 8, 9, 16, 7, pal[3], 1.5);
    outline(b, '#4c122a');
    return pair('b_canh_dao', b, '#ff8ec0', 2, 0.66);
  }
  if (key.startsWith('b_vet_tuyet')) {
    const pal = makeRamp(['#4c8ab8', '#98dcff', '#e4f8ff', '#ffffff'], 4);
    const b = makeBuf(34, 22, 17, 11);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      seg(b, 17, 11, 17 + Math.cos(a) * 12, 11 + Math.sin(a) * 6.5, pal[2], 1.8);
    }
    disc(b, 17, 11, 4, pal[3]);
    outline(b, '#224a6e');
    return pair('b_vet_tuyet', b, '#92e4ff', 2, 0.68);
  }
  if (key.startsWith('b_muc_loang')) {
    const pal = makeRamp(['#0e0c18', '#222036', '#46446a', '#98a0c8'], 4);
    const b = makeBuf(36, 22, 18, 11);
    for (let y = -8; y <= 8; y++) {
      for (let x = -14; x <= 14; x++) {
        const d = Math.hypot(x / 13, y / 7) + Math.sin(Math.atan2(y, x) * 5) * 0.14;
        if (d < 1) {
          pset(b, 18 + x, 11 + y, pal[d > 0.82 ? 3 : d > 0.55 ? 2 : 0]);
        }
      }
    }
    disc(b, 6, 8, 1.8, pal[1]);
    disc(b, 30, 14, 1.5, pal[1]);
    return pair('b_muc_loang', b, '#7c88bc', 2, 0.58);
  }
  if (key.startsWith('b_la_truc')) {
    const pal = makeRamp(['#1a5428', '#3c9644', '#86dc6c', '#dcffb4'], 4);
    const b = makeBuf(24, 16, 12, 8);
    drawRibbon(b, 3, 10, 12, 5, 21, 7, (u) => 3.4 * Math.sin(u * Math.PI), pal, 0.5);
    seg(b, 5, 9, 19, 7, pal[3], 1);
    outline(b, '#103018');
    return pair('b_la_truc', b, '#78e068', 2, 0.64);
  }
  if (key.startsWith('b_vet_sen')) {
    const pal = makeRamp(['#3c1c6e', '#7c48c4', '#c292ff', '#f4e6ff'], 4);
    const b = makeBuf(38, 24, 19, 12);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const dx = Math.cos(a);
      const dy = Math.sin(a) * 0.56;
      const nx = -Math.sin(a);
      const ny = Math.cos(a) * 0.56;
      fillPoly(
        b,
        [
          [19 + dx * 3 + nx * 2, 12 + dy * 3 + ny * 2],
          [19 + dx * 10 + nx * 3.8, 12 + dy * 10 + ny * 3.8],
          [19 + dx * 16, 12 + dy * 16],
          [19 + dx * 10 - nx * 3.8, 12 + dy * 10 - ny * 3.8],
          [19 + dx * 3 - nx * 2, 12 + dy * 3 - ny * 2],
        ],
        i % 2 ? pal[1] : pal[2],
      );
    }
    disc(b, 19, 12, 2.8, pal[3]);
    outline(b, '#220c44');
    return pair('b_vet_sen', b, '#b882ff', 2, 0.72);
  }
  return null;
}

// ===== ĐỐM BAY VÀ CỘT SÁNG TRỌN BỘ =====

function veDom(key: string): NtBuf | null {
  if (key === 'p_lua') {
    const b = makeBuf(10, 12, 5, 7);
    disc(b, 5, 7, 3, hexCol('#ff6a22', 220));
    disc(b, 5, 6, 1.8, hexCol('#ffe066', 255));
    pset(b, 5, 3, hexCol('#fff8d4', 240));
    return b;
  }
  if (key === 'p_vay') {
    const b = makeBuf(10, 10, 5, 5);
    fillPoly(
      b,
      [
        [5, 1],
        [8, 5],
        [5, 9],
        [2, 5],
      ],
      hexCol('#ffd452', 240),
    );
    pset(b, 5, 4, hexCol('#ffffff', 255));
    return b;
  }
  if (key === 'p_tuyet') {
    const b = makeBuf(12, 12, 6, 6);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      seg(b, 6, 6, 6 + Math.cos(a) * 4.5, 6 + Math.sin(a) * 4.5, hexCol('#b8f2ff', 235), 1);
    }
    disc(b, 6, 6, 1.2, hexCol('#ffffff', 255));
    return b;
  }
  if (key === 'p_set') {
    const b = makeBuf(14, 14, 7, 7);
    seg(b, 2, 11, 6, 7, hexCol('#b482ff', 230), 1.6);
    seg(b, 6, 7, 5, 5, hexCol('#ffffff', 255), 1);
    seg(b, 5, 5, 11, 2, hexCol('#e2d0ff', 240), 1.4);
    return b;
  }
  if (key === 'p_khoi') {
    const b = makeBuf(14, 14, 7, 7);
    disc(b, 7, 7, 5, hexCol('#a81628', 120));
    disc(b, 6, 6, 3, hexCol('#ff3848', 165));
    return b;
  }
  if (key === 'p_sao') {
    const b = makeBuf(12, 12, 6, 6);
    drawStar4(b, 6, 6, 4, hexCol('#ffffff', 255), hexCol('#a6c0ff', 220));
    return b;
  }
  if (key === 'p_nang') {
    const b = makeBuf(12, 12, 6, 6);
    disc(b, 6, 6, 4.2, hexCol('#ffaa28', 150));
    disc(b, 6, 6, 2.2, hexCol('#fff4a8', 255));
    return b;
  }
  if (key === 'p_hoa') {
    const b = makeBuf(10, 10, 5, 5);
    fillPoly(
      b,
      [
        [2, 5],
        [5, 2],
        [8, 5],
        [5, 8],
      ],
      hexCol('#ff9cc8', 240),
    );
    pset(b, 4, 4, hexCol('#fff0f8', 255));
    return b;
  }
  if (key === 'p_long') {
    const b = makeBuf(12, 10, 6, 5);
    seg(b, 2, 7, 10, 3, hexCol('#5ee8c4', 235), 2);
    seg(b, 3, 6, 9, 3, hexCol('#dcfff4', 255), 1);
    return b;
  }
  if (key === 'p_lan') {
    const b = makeBuf(12, 12, 6, 6);
    disc(b, 6, 6, 4, hexCol('#38d882', 140));
    disc(b, 6, 6, 2, hexCol('#d4ffe6', 255));
    return b;
  }
  if (key === 'p_cot') {
    const b = makeBuf(36, 92, 18, 86);
    for (let y = 0; y < 92; y++) {
      const v = 1 - y / 91;
      const fadeY = Math.sin(Math.min(1, v * 1.15) * Math.PI) * (1 - v * 0.45);
      for (let x = 0; x < 36; x++) {
        const dx = Math.abs(x - 18) / 17;
        if (dx >= 1) {
          continue;
        }
        const stripe = 0.65 + 0.35 * Math.cos((x - 18) * 0.9);
        const a = Math.pow(1 - dx, 1.8) * fadeY * stripe;
        if (a > 0.03) {
          pset(b, x, y, hexCol('#ffffff', Math.min(220, Math.round(a * 210))));
        }
      }
    }
    return b;
  }
  if (key === 'p_loe') {
    const b = makeBuf(64, 64, 32, 32);
    for (let y = 0; y < 64; y++) {
      for (let x = 0; x < 64; x++) {
        const d = Math.hypot(x - 32, y - 32) / 31;
        if (d < 1) {
          const a = Math.pow(1 - d, 1.7);
          pset(b, x, y, hexCol('#ffffff', Math.round(a * 240)));
        }
      }
    }
    drawStar4(b, 32, 32, 26, hexCol('#ffffff', 255), hexCol('#ffffff', 160));
    return b;
  }
  return null;
}

registerNtDrawer((key) => {
  if (key.startsWith('d_long_')) {
    return veLongQuan(key);
  }
  if (key.startsWith('d_phuong_')) {
    return vePhuongTram(key);
  }
  if (key.startsWith('d_ho_')) {
    return veHoNhi(key);
  }
  if (key.startsWith('d_ma_')) {
    return veMaGiac(key);
  }
  if (key.startsWith('d_bang_')) {
    return veBangQuan(key);
  }
  if (key.startsWith('b_')) {
    return veBuoc(key);
  }
  if (key.startsWith('p_')) {
    return veDom(key);
  }
  return null;
});
