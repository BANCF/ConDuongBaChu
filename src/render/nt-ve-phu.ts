// Họa sĩ vẽ 5 đồ trên đầu mới, 11 vết chân và 12 loại đốm/cột sáng bằng điểm ảnh (T63, docs/69).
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

const pair = (key: string, buf: NtBuf, glowHex: string, rad = 2, str = 0.82): Record<string, NtBuf> => ({
  [key]: buf,
  [key + '_g']: makeGlow(buf, glowHex, rad, str),
});

// ===== 5 MÓN TRÊN ĐẦU MỚI (neo ở giữa đỉnh trán/tóc) =====

/** 1. Kim Long Quan: mão vàng hai sừng rồng cong vút, giữa đính ngọc đỏ sáng */
function veLongQuan(): Record<string, NtBuf> {
  const gold = makeRamp(['#5c2e0c', '#a86418', '#eab43c', '#ffe47c', '#fff8ce'], 5);
  const gem = makeRamp(['#6c0814', '#d81e2c', '#ff6454', '#ffe0b8'], 4);
  const ink = '#2d1406';
  const make = (r: number): NtBuf => {
    const b = makeBuf(38, 30, 19, 25);
    const cx = 19;
    // thân mão vàng gọn vừa khít đỉnh búi tóc, không che trán mắt
    const w = r === 1 ? 6 : 7;
    fillPoly(
      b,
      [
        [cx - w, 25],
        [cx - w + 1, 18],
        [cx, 15],
        [cx + w - 1, 18],
        [cx + w, 25],
      ],
      gold[2],
    );
    seg(b, cx - w + 1, 19, cx + w - 1, 19, gold[4], 1.2);
    seg(b, cx - w, 23, cx + w, 23, gold[1], 1.4);
    const sx = r === 1 ? [cx - 3, cx + 2] : [cx - 5, cx + 5];
    drawRibbon(b, sx[0], 19, sx[0] - 7, 11, sx[0] - 10, 3, (u) => 2.0 * (1 - u * 0.65), gold, 0.7);
    drawRibbon(b, sx[0] - 4, 13, sx[0] - 1, 8, sx[0] + 1, 6, (u) => 1.2 * (1 - u * 0.6), gold, 0.75);
    drawRibbon(b, sx[1], 19, sx[1] + 7, 11, sx[1] + 10, 3, (u) => 2.0 * (1 - u * 0.65), gold, 0.7);
    drawRibbon(b, sx[1] + 4, 13, sx[1] + 1, 8, sx[1] - 1, 6, (u) => 1.2 * (1 - u * 0.6), gold, 0.75);
    if (r !== 2) {
      const gx = r === 1 ? cx + 4 : cx;
      shadedDisc(b, gx, 20, 2.3, gem);
      pset(b, gx - 1, 19, hexCol('#ffffff'));
    }
    outline(b, ink);
    return b;
  };
  return {
    ...pair('d_long_0', make(0), '#ffd04c', 2, 0.85),
    ...pair('d_long_1', make(1), '#ffd04c', 2, 0.85),
    ...pair('d_long_2', make(2), '#ffd04c', 2, 0.8),
  };
}

/** 2. Phượng Vũ Trâm: trâm phượng vàng cánh xòe, lông đuôi lửa dài rủ xuống một bên */
function vePhuongTram(): Record<string, NtBuf> {
  const gold = makeRamp(['#6e320e', '#c4781c', '#f5c248', '#fff4b0'], 4);
  const fire = makeRamp(['#6c0c14', '#cc2620', '#ff6e26', '#ffd652', '#fff6c8'], 5);
  const ink = '#32090c';
  const make = (r: number): NtBuf => {
    const b = makeBuf(48, 38, 24, 19);
    const side = r === 1 ? -1 : 1;
    // thân trâm phượng vàng cài chếch cao trên búi tóc, đuôi rủ lệch hẳn ra ngoài nên không bao giờ che mặt
    seg(b, 17, 17, 30, 12, gold[2], 1.6);
    fillPoly(
      b,
      [
        [24, 14],
        [18, 7],
        [23, 10],
        [28, 5],
        [30, 11],
      ],
      gold[3],
    );
    disc(b, 25, 13, 2.0, fire[2]);
    pset(b, 25, 12, fire[4]);
    const rootX = 24 + side * 7;
    drawFeather(b, rootX, 14, rootX + side * 9, 17, rootX + side * 14, 33, 2.6, fire, fire[4], 1);
    drawFeather(b, rootX, 15, rootX + side * 6, 22, rootX + side * 8, 35, 2.2, fire, fire[4], 3);
    drawFeather(b, rootX + side * 1, 13, rootX + side * 11, 13, rootX + side * 16, 23, 2.1, fire, fire[4], 5);
    outline(b, ink);
    return b;
  };
  return {
    ...pair('d_phuong_0', make(0), '#ff7426', 2, 0.88),
    ...pair('d_phuong_1', make(1), '#ff7426', 2, 0.88),
    ...pair('d_phuong_2', make(2), '#ff7426', 2, 0.85),
  };
}

/** 3. Linh Hồ Nhĩ: đôi tai cáo trắng mềm, lòng tai hồng phấn, có thêm bản vẫy tai */
function veHoNhi(): Record<string, NtBuf> {
  const fur = makeRamp(['#7a6882', '#b8acc4', '#e4deee', '#faf8ff', '#ffffff'], 5);
  const pink = makeRamp(['#a84672', '#e47ea8', '#ffb8d4', '#ffe4ee'], 4);
  const ink = '#322038';
  const drawEar = (b: NtBuf, x: number, y: number, lean: number, showInner: boolean) => {
    const tipX = x + lean;
    const tipY = y - 13;
    fillPoly(
      b,
      [
        [x - 4.5, y],
        [x - 2.5 + lean * 0.3, y - 8],
        [tipX, tipY],
        [x + 3.5 + lean * 0.4, y - 7],
        [x + 4.5, y],
      ],
      fur[3],
    );
    // chóp tai phớt hồng đào nhẹ
    disc(b, tipX, tipY + 1.5, 1.5, pink[2]);
    if (showInner) {
      fillPoly(
        b,
        [
          [x - 2.2, y - 1],
          [tipX, tipY + 3.5],
          [x + 2.2, y - 1],
        ],
        pink[1],
      );
      seg(b, x, y - 2, tipX, tipY + 5, pink[2], 1.2);
    } else {
      // mặt sau tai có bóng lông mềm
      seg(b, x + 1, y - 2, tipX, tipY + 3, fur[1], 2);
    }
    // lọn lông trắng che cửa tai
    pset(b, x - 2, y - 1, fur[4]);
    pset(b, x + 1, y - 2, fur[4]);
  };
  const make = (r: number, twitch: number): NtBuf => {
    const b = makeBuf(36, 24, 18, 21);
    if (r === 1) {
      drawEar(b, 14, 19, -3, true);
      drawEar(b, 20, 19, 2 + twitch, true);
    } else {
      drawEar(b, 12, 19, -5, r === 0);
      drawEar(b, 24, 19, 5 + twitch, r === 0);
    }
    outline(b, ink);
    return b;
  };
  return {
    ...pair('d_ho_0', make(0, 0), '#ffcce0', 2, 0.55),
    ...pair('d_ho_0w', make(0, 3.5), '#ffcce0', 2, 0.55),
    ...pair('d_ho_1', make(1, 0), '#ffcce0', 2, 0.55),
    ...pair('d_ho_1w', make(1, 3), '#ffcce0', 2, 0.55),
    ...pair('d_ho_2', make(2, 0), '#ffcce0', 2, 0.52),
  };
}

/** 4. Ma Tôn Giác: cặp sừng cong đen nhánh đồ sộ, rãnh đỏ phát sáng dọc thân sừng */
function veMaGiac(): Record<string, NtBuf> {
  const horn = makeRamp(['#120810', '#2b101c', '#4e1a28', '#782636'], 4);
  const vein = hexCol('#ff3842');
  const hot = hexCol('#ffaa8e');
  const ink = '#0d0408';
  const make = (r: number): NtBuf => {
    const b = makeBuf(44, 30, 22, 25);
    const drawHorn = (sx: number, dir: number, sc: number) => {
      drawRibbon(b, sx, 22, sx + dir * 13 * sc, 17, sx + dir * 14 * sc, 3, (u) => (3.6 - u * 2.5) * sc, horn, 0.35);
      // rãnh đỏ phát sáng chạy dọc thân sừng
      for (let i = 3; i < 16; i++) {
        const u = i / 18;
        const inv = 1 - u;
        const px = inv * inv * sx + 2 * inv * u * (sx + dir * 13 * sc) + u * u * (sx + dir * 14 * sc);
        const py = inv * inv * 22 + 2 * inv * u * 17 + u * u * 3;
        pset(b, px, py, i % 3 === 0 ? hot : vein);
      }
    };
    if (r === 1) {
      drawHorn(18, -1, 0.85);
      drawHorn(23, 1, 1);
    } else {
      drawHorn(15, -1, 1);
      drawHorn(29, 1, 1);
    }
    outline(b, ink);
    return b;
  };
  return {
    ...pair('d_ma_0', make(0), '#ff2a3c', 2, 0.86),
    ...pair('d_ma_1', make(1), '#ff2a3c', 2, 0.86),
    ...pair('d_ma_2', make(2), '#ff2a3c', 2, 0.82),
  };
}

/** 5. Băng Tinh Miện: vương miện năm mũi tinh thể băng trong suốt, ánh lạnh lấp lánh */
function veBangQuan(): Record<string, NtBuf> {
  const pal = makeRamp(['#1c5488', '#449cd4', '#8ce4ff', '#dff8ff', '#ffffff'], 5);
  const ink = '#0d2846';
  const make = (r: number): NtBuf => {
    const b = makeBuf(36, 26, 18, 23);
    const cx = 18;
    const w = r === 1 ? 7 : 10;
    // vành miện bạc-lam
    seg(b, cx - w, 20, cx + w, 20, pal[1], 2.5);
    seg(b, cx - w + 1, 19, cx + w - 1, 19, pal[3], 1.2);
    // 5 mũi tinh thể băng tỏa lên
    const spikes: [number, number, number, number][] =
      r === 1
        ? [
            [cx - 4, 19, -1.85, 11],
            [cx, 18, -Math.PI / 2, 15],
            [cx + 4, 19, -1.28, 12],
          ]
        : [
            [cx - 8, 19, -2.05, 10],
            [cx - 4, 19, -1.78, 13],
            [cx, 18, -Math.PI / 2, 16],
            [cx + 4, 19, -1.36, 13],
            [cx + 8, 19, -1.09, 10],
          ];
    for (const [x, y, ang, len] of spikes) {
      drawCrystal(b, x, y, ang, len, 2.3, pal);
    }
    outline(b, ink);
    return b;
  };
  return {
    ...pair('d_bang_0', make(0), '#78e8ff', 2, 0.85),
    ...pair('d_bang_1', make(1), '#78e8ff', 2, 0.85),
    ...pair('d_bang_2', make(2), '#78e8ff', 2, 0.82),
  };
}

// ===== 11 VẾT CHÂN (5 mới + 6 cũ nâng cấp to gấp rưỡi, có lớp sáng) =====

function veBuoc(key: string): Record<string, NtBuf> | null {
  if (key.startsWith('b_kim_lien')) {
    const pal = makeRamp(['#784210', '#d49028', '#ffd862', '#fff6c4', '#ffffff'], 5);
    const b = makeBuf(42, 26, 21, 13);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const dx = Math.cos(a);
      const dy = Math.sin(a) * 0.56;
      const nx = -Math.sin(a);
      const ny = Math.cos(a) * 0.56;
      fillPoly(
        b,
        [
          [21 + dx * 4 + nx * 2.5, 13 + dy * 4 + ny * 2.5],
          [21 + dx * 12 + nx * 4.2, 13 + dy * 12 + ny * 4.2],
          [21 + dx * 18, 13 + dy * 18],
          [21 + dx * 12 - nx * 4.2, 13 + dy * 12 - ny * 4.2],
          [21 + dx * 4 - nx * 2.5, 13 + dy * 4 - ny * 2.5],
        ],
        i % 2 ? pal[2] : pal[3],
      );
      seg(b, 21 + dx * 5, 13 + dy * 5, 21 + dx * 16, 13 + dy * 16, pal[4], 1);
    }
    disc(b, 21, 13, 3.2, pal[4]);
    outline(b, '#3e2006');
    return pair('b_kim_lien', b, '#ffd454', 2, 0.88);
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
    return pair('b_loi_an', b, '#a874ff', 2, 0.9);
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
    return pair('b_bang_hoa', b, '#7ce8ff', 2, 0.86);
  }
  if (key.startsWith('b_hoa_an')) {
    const pal = makeRamp(['#5c0c10', '#c8261c', '#ff6e24', '#ffd858', '#fff8ce'], 5);
    const b = makeBuf(40, 26, 20, 14);
    drawRing(b, 20, 15, 13, 2.2, pal[2], 0.55);
    drawRing(b, 20, 15, 9, 1.5, pal[3], 0.55);
    for (let i = 0; i < 5; i++) {
      const x = 11 + i * 4.5;
      drawRibbon(
        b,
        x,
        16 + (i % 2) * 2,
        x + (i - 2),
        9,
        x + (i - 2) * 0.5,
        4 + (i % 2) * 3,
        (u) => 2.5 * (1 - u * 0.75),
        pal,
        0.65,
      );
    }
    outline(b, '#2e0608');
    return pair('b_hoa_an', b, '#ff5e1e', 2, 0.9);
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
    return pair('b_tinh_tran', b, '#8aa8ff', 2, 0.9);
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
    return pair('b_canh_dao', b, '#ff8ec0', 2, 0.76);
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
    return pair('b_vet_tuyet', b, '#92e4ff', 2, 0.78);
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
    return pair('b_muc_loang', b, '#7c88bc', 2, 0.65);
  }
  if (key.startsWith('b_la_truc')) {
    const pal = makeRamp(['#1a5428', '#3c9644', '#86dc6c', '#dcffb4'], 4);
    const b = makeBuf(24, 16, 12, 8);
    drawRibbon(b, 3, 10, 12, 5, 21, 7, (u) => 3.4 * Math.sin(u * Math.PI), pal, 0.5);
    seg(b, 5, 9, 19, 7, pal[3], 1);
    outline(b, '#103018');
    return pair('b_la_truc', b, '#78e068', 2, 0.72);
  }
  if (key.startsWith('b_dom_lua')) {
    const pal = makeRamp(['#8a1a14', '#ea4c1c', '#ffaa34', '#fff6b8'], 4);
    const b = makeBuf(22, 24, 11, 18);
    drawRibbon(b, 11, 20, 9, 12, 12, 4, (u) => 4.2 * Math.sin((1 - u * 0.8) * Math.PI * 0.8), pal, 0.7);
    outline(b, '#3e0a08');
    return pair('b_dom_lua', b, '#ff6e20', 2, 0.9);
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
    return pair('b_vet_sen', b, '#b882ff', 2, 0.86);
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
    // Cột sáng nhạt bốc lên cho trọn bộ (trắng để nhuộm bằng mau)
    const b = makeBuf(36, 92, 18, 86);
    for (let y = 0; y < 92; y++) {
      const v = 1 - y / 91; // 0 ở đáy, 1 ở đỉnh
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
    // Quầng lóe 1 lần lúc vừa mặc đủ bộ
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
    return veLongQuan();
  }
  if (key.startsWith('d_phuong_')) {
    return vePhuongTram();
  }
  if (key.startsWith('d_ho_')) {
    return veHoNhi();
  }
  if (key.startsWith('d_ma_')) {
    return veMaGiac();
  }
  if (key.startsWith('d_bang_')) {
    return veBangQuan();
  }
  if (key.startsWith('b_')) {
    return veBuoc(key);
  }
  if (key.startsWith('p_')) {
    return veDom(key);
  }
  return null;
});
