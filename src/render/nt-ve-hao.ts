// Họa sĩ vẽ 14 hào quang và trận pháp bằng điểm ảnh (T63, docs/69): 8 món mới + 6 món cũ vẽ lại to, sắc nét, phát sáng, hai vòng xoay ngược chiều.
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
  registerNtDrawer,
  seg,
  shadedDisc,
  type NtBuf,
} from './nt-hinh';

const pair = (key: string, buf: NtBuf, glowHex: string, rad = 3, str = 0.8): Record<string, NtBuf> => ({
  [key]: buf,
  [key + '_g']: makeGlow(buf, glowHex, rad, str),
});

/** 1. Bát Quái Trận Đồ: vòng ngoài tám quẻ, vòng trong bát giác và Thái Cực */
function veBatQuai(): Record<string, NtBuf> {
  const S = 112;
  const cx = S / 2;
  const cy = S / 2;
  const gold = hexCol('#ffe28a');
  const warm = hexCol('#e6a83c');
  const bright = hexCol('#fff8d6');
  const ink = '#3a220c';

  const ngoai = makeBuf(S, S, cx, cy);
  // vành nền trầm để tám quẻ vàng kim nổi bật rõ cả trên tuyết ban ngày
  drawRing(ngoai, cx, cy, 42, 13, hexCol('#2c1c0c', 175));
  drawRing(ngoai, cx, cy, 51, 2.4, warm);
  drawRing(ngoai, cx, cy, 48, 1.4, bright);
  drawRing(ngoai, cx, cy, 35, 2.0, warm);
  // 8 vạch chia cung + 8 quẻ chuẩn (3 hào liền/đứt theo nhị phân 0..7)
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
      const solid = (ques[i] >> h) & 1;
      if (solid) {
        seg(ngoai, mx - tx * 6.5, my - ty * 6.5, mx + tx * 6.5, my + ty * 6.5, bright, 1.6);
      } else {
        seg(ngoai, mx - tx * 6.5, my - ty * 6.5, mx - tx * 1.5, my - ty * 1.5, gold, 1.6);
        seg(ngoai, mx + tx * 1.5, my + ty * 1.5, mx + tx * 6.5, my + ty * 6.5, gold, 1.6);
      }
    }
  }
  outline(ngoai, ink);

  const trong = makeBuf(72, 72, 36, 36);
  const tc = 36;
  // bát giác trong
  for (let i = 0; i < 8; i++) {
    const a0 = (i * Math.PI) / 4;
    const a1 = ((i + 1) * Math.PI) / 4;
    seg(trong, tc + Math.cos(a0) * 31, tc + Math.sin(a0) * 31, tc + Math.cos(a1) * 31, tc + Math.sin(a1) * 31, gold, 1.6);
  }
  drawRing(trong, tc, tc, 21, 1.8, bright);
  // Thái Cực âm dương sắc nét
  const yin = hexCol('#24385c', 220);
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
  outline(trong, ink);

  return {
    ...pair('h_bq_ngoai', ngoai, '#ffcf58', 2, 0.8),
    ...pair('h_bq_trong', trong, '#ffe694', 2, 0.78),
  };
}

/** 2. Song Long Hộ Thể: đầu rồng có sừng, bờm, râu + đốt thân có vảy và vây lưng (bản vàng và lam) */
function veSongLong(): Record<string, NtBuf> {
  const buildDragon = (tag: string, stops: readonly string[], eyeHex: string, hornStops: readonly string[], ink: string) => {
    const pal = makeRamp(stops, 6);
    const horn = makeRamp(hornStops, 4);
    const eye = hexCol(eyeHex);
    // Đầu rồng quay sang phải, neo ở giữa đầu (18, 16)
    const dau = makeBuf(36, 32, 18, 16);
    // bờm cổ phía sau đầu
    fillPoly(
      dau,
      [
        [15, 11],
        [4, 7],
        [9, 14],
        [3, 17],
        [10, 19],
        [6, 24],
        [16, 21],
      ],
      pal[2],
    );
    // sừng rồng 2 nhánh cong vút ra sau-trên
    drawRibbon(dau, 16, 12, 10, 5, 4, 2, (u) => 1.9 * (1 - u * 0.65), horn, 0.6);
    drawRibbon(dau, 11, 7, 13, 3, 16, 2, (u) => 1.3 * (1 - u * 0.7), horn, 0.7);
    drawRibbon(dau, 18, 11, 14, 5, 9, 3, (u) => 1.5 * (1 - u * 0.65), horn, 0.6);
    // đầu và mõm rồng uy nghi
    fillPoly(
      dau,
      [
        [13, 11],
        [24, 11],
        [31, 14],
        [30, 17],
        [22, 18],
        [29, 20],
        [25, 22],
        [14, 21],
      ],
      pal[3],
    );
    // sống mũi và trán sáng
    seg(dau, 15, 12, 29, 14, pal[5], 1.5);
    seg(dau, 18, 14, 28, 15, pal[4], 1.2);
    // mắt rồng rực sáng
    disc(dau, 20, 14, 1.5, eye);
    pset(dau, 20, 13, hexCol('#ffffff'));
    // râu rồng uốn lượn dài mềm mại
    drawRibbon(dau, 27, 17, 25, 24, 17, 28, (u) => 1.1 * (1 - u * 0.5), pal, 0.8);
    drawRibbon(dau, 29, 16, 33, 21, 31, 27, (u) => 1.0 * (1 - u * 0.6), pal, 0.85);
    outline(dau, ink);

    // Đốt thân rồng thuôn dài nối liền mạch thành thân uốn sóng có vảy sáng + vây lưng gai
    const than = makeBuf(24, 18, 12, 10);
    drawRibbon(than, 2, 10, 12, 9, 22, 10, (u) => 4.2 + Math.sin(u * Math.PI) * 1.4, pal, 0.35);
    // vây lưng nhọn uốn xuôi dọc thân
    fillPoly(
      than,
      [
        [7, 5],
        [11, 1],
        [16, 5],
      ],
      horn[3],
    );
    seg(than, 5, 8, 18, 8, pal[5], 1.2);
    pset(than, 9, 10, pal[4]);
    pset(than, 14, 10, pal[4]);
    outline(than, ink);

    // Đuôi rồng dài thuôn nối khít đốt cuối cùng chùm lông đuôi sáng
    const duoi = makeBuf(26, 16, 20, 8);
    drawRibbon(duoi, 22, 8, 12, 6, 3, 9, (u) => 4.0 * (1 - u * 0.72), pal, 0.7);
    fillPoly(
      duoi,
      [
        [8, 7],
        [1, 2],
        [5, 9],
        [1, 14],
        [9, 10],
      ],
      horn[2],
    );
    outline(duoi, ink);

    const glowCol = stops[stops.length - 2];
    return {
      ...pair(`h_rl_${tag}_dau`, dau, glowCol, 2, 0.86),
      ...pair(`h_rl_${tag}_than`, than, glowCol, 2, 0.78),
      ...pair(`h_rl_${tag}_duoi`, duoi, glowCol, 2, 0.8),
    };
  };

  return {
    ...buildDragon(
      'v',
      ['#6e340c', '#b86818', '#efa634', '#ffd866', '#fff2ae', '#ffffff'],
      '#ff3828',
      ['#8a3014', '#e07a24', '#ffd45c', '#fff6c4'],
      '#381806',
    ),
    ...buildDragon(
      'l',
      ['#0e3464', '#1e66a8', '#44a8e4', '#8ce0ff', '#d8f6ff', '#ffffff'],
      '#ffe868',
      ['#185284', '#4ec0f0', '#b4f0ff', '#ffffff'],
      '#081b38',
    ),
  };
}

/** 3. Kim Quang Pháp Luân: hai vòng pháp luân vàng nhiều tầng sau vai, tia sáng quạt ra */
function vePhapLuan(): Record<string, NtBuf> {
  const pal = makeRamp(['#6b3810', '#b8701e', '#efb43e', '#ffe27c', '#fff7cc', '#ffffff'], 6);
  const ink = '#361906';
  // Tầng ngoài (đường kính 86px): 12 tia quạt lớn + vành bánh xe đôi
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
  // 12 hạt bảo châu đính quanh vành
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    disc(ngoai, c + Math.cos(a) * 26.5, c + Math.sin(a) * 26.5, 1.8, pal[5]);
  }
  outline(ngoai, ink);

  // Tầng trong (đường kính 56px): 8 nan pháp luân + hoa sen tâm xoay ngược
  const trong = makeBuf(56, 56, 28, 28);
  const tc = 28;
  drawRing(trong, tc, tc, 21, 2.2, pal[3]);
  drawRing(trong, tc, tc, 10, 1.6, pal[4]);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    seg(trong, tc + Math.cos(a) * 9, tc + Math.sin(a) * 9, tc + Math.cos(a) * 21, tc + Math.sin(a) * 21, pal[4], 1.6);
    // cánh hoa tâm
    const a2 = a + Math.PI / 8;
    disc(trong, tc + Math.cos(a2) * 14, tc + Math.sin(a2) * 14, 2.1, pal[2]);
    pset(trong, tc + Math.cos(a2) * 14, tc + Math.sin(a2) * 14, pal[5]);
  }
  shadedDisc(trong, tc, tc, 5.5, pal);
  outline(trong, ink);

  return {
    ...pair('h_pl_ngoai', ngoai, '#ffcb48', 3, 0.86),
    ...pair('h_pl_trong', trong, '#ffe57a', 3, 0.82),
  };
}

/** 4. Kiếm Luân Quy Nhất: vòng kiếm trận mỏng + thanh kiếm sáng sắc nét (xếp 12 thanh sau lưng) */
function veKiemLuan(): Record<string, NtBuf> {
  const blade = makeRamp(['#1d4a7a', '#3c8cd2', '#82d8ff', '#d8f6ff', '#ffffff'], 5);
  const hilt = makeRamp(['#6b3c12', '#c8842a', '#ffe078', '#ffffff'], 4);
  const kiem = makeBuf(16, 32, 8, 22);
  drawSword(kiem, 8, 25, -Math.PI / 2, 22, 2.5, blade, hilt);
  outline(kiem, '#102038');

  const vong = makeBuf(84, 84, 42, 42);
  drawRing(vong, 42, 42, 36, 1.6, hexCol('#84deff', 210));
  drawRing(vong, 42, 42, 32, 1.0, hexCol('#e2f8ff', 190));
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    disc(vong, 42 + Math.cos(a) * 34, 42 + Math.sin(a) * 34, 1.6, hexCol('#fff6c8', 220));
  }
  return {
    ...pair('h_vk_kiem', kiem, '#7ae2ff', 2, 0.88),
    ...pair('h_vk_vong', vong, '#72d8ff', 2, 0.72),
  };
}

/** 5. Hồng Liên Nghiệp Hỏa: 2 tầng cánh sen lửa dưới chân + lưỡi lửa liếm quanh cánh */
function veHongLien(): Record<string, NtBuf> {
  const pal = makeRamp(['#520810', '#a8181c', '#eb421e', '#ff8028', '#ffd454', '#fff6c4'], 6);
  const ink = '#300508';
  const makeLotus = (S: number, count: number, rIn: number, rOut: number, wid: number): NtBuf => {
    const buf = makeBuf(S, S, S / 2, S / 2);
    const c = S / 2;
    for (let i = 0; i < count; i++) {
      const a = (i * Math.PI * 2) / count;
      const dx = Math.cos(a);
      const dy = Math.sin(a);
      const nx = -dy;
      const ny = dx;
      const mid = (rIn + rOut) * 0.56;
      fillPoly(
        buf,
        [
          [c + dx * rIn + nx * (wid * 0.45), c + dy * rIn + ny * (wid * 0.45)],
          [c + dx * mid + nx * wid, c + dy * mid + ny * wid],
          [c + dx * rOut, c + dy * rOut],
          [c + dx * mid - nx * wid, c + dy * mid - ny * wid],
          [c + dx * rIn - nx * (wid * 0.45), c + dy * rIn - ny * (wid * 0.45)],
        ],
        pal[2],
      );
      // lớp trong sáng rực hơn của từng cánh sen lửa
      fillPoly(
        buf,
        [
          [c + dx * (rIn + 3), c + dy * (rIn + 3)],
          [c + dx * mid + nx * (wid * 0.55), c + dy * mid + ny * (wid * 0.55)],
          [c + dx * (rOut - 2), c + dy * (rOut - 2)],
          [c + dx * mid - nx * (wid * 0.55), c + dy * mid - ny * (wid * 0.55)],
        ],
        pal[4],
      );
      seg(buf, c + dx * (rIn + 4), c + dy * (rIn + 4), c + dx * (rOut - 2), c + dy * (rOut - 2), pal[5], 1.2);
    }
    drawRing(buf, c, c, rIn + 1, 1.8, pal[4]);
    outline(buf, ink);
    return buf;
  };
  const ngoai = makeLotus(112, 12, 22, 52, 8.2);
  const trong = makeLotus(76, 8, 12, 34, 6.8);
  // ngọn lửa nhỏ liếm quanh rìa cánh
  const lua = makeBuf(16, 22, 8, 18);
  drawRibbon(lua, 8, 18, 6, 11, 9, 3, (u) => 4.2 * Math.sin((1 - u * 0.85) * Math.PI * 0.8), pal, 0.7);
  outline(lua, ink);
  return {
    ...pair('h_hl_ngoai', ngoai, '#ff4c1c', 3, 0.84),
    ...pair('h_hl_trong', trong, '#ff8e28', 3, 0.86),
    ...pair('h_hl_lua', lua, '#ff7422', 2, 0.9),
  };
}

/** 6. Tinh Hà Tuyền: dải thiên hà xoắn ốc tím lam rải sao + tinh cầu nhỏ */
function veTinhHa(): Record<string, NtBuf> {
  const S = 112;
  const c = S / 2;
  const pal = makeRamp(['#1a1e58', '#3c4eb8', '#7084f0', '#b89eff', '#f2e8ff'], 5);
  const vong = makeBuf(S, S, c, c);
  drawRing(vong, c, c, 36, 18, hexCol('#121642', 165));
  // hai nhánh xoắn ốc thiên hà mềm mại nhiều lớp chấm sao
  for (let arm = 0; arm < 2; arm++) {
    const a0 = arm * Math.PI;
    for (let i = 0; i < 160; i++) {
      const u = i / 159;
      const a = a0 + u * Math.PI * 2.15;
      const r = 16 + u * 35;
      const x = c + Math.cos(a) * r;
      const y = c + Math.sin(a) * r;
      const rad = 1.6 + Math.sin(u * Math.PI) * 3.0;
      disc(vong, x, y, rad, pal[1]);
      disc(vong, x, y, rad * 0.55, pal[3]);
      if (i % 13 === 0) {
        drawStar4(vong, x + Math.sin(i * 4.1) * 3, y + Math.cos(i * 3.7) * 3, 2, pal[4], pal[2]);
      }
    }
  }
  drawRing(vong, c, c, 46, 1.2, hexCol('#9ab8ff', 175));
  drawRing(vong, c, c, 32, 1.0, hexCol('#d6b4ff', 160));
  const sao = makeBuf(16, 16, 8, 8);
  drawStar4(sao, 8, 8, 6, hexCol('#ffffff'), hexCol('#9ec2ff'));
  return {
    ...pair('h_th_vong', vong, '#7c9aff', 3, 0.85),
    ...pair('h_th_sao', sao, '#c6b4ff', 2, 0.92),
  };
}

/** 7. Lôi Võng Hoàn: vòng điện 6 nút, sét nhỏ đánh nối giữa các nút (2 frame đổi dáng) */
function veLoiVong(): Record<string, NtBuf> {
  const S = 104;
  const c = S / 2;
  const dark = hexCol('#442096');
  const mid = hexCol('#9a68ff');
  const bright = hexCol('#e4d4ff');
  const core = hexCol('#ffffff');
  const out: Record<string, NtBuf> = {};

  for (let f = 0; f < 2; f++) {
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
        const jit = s === 5 ? 0 : Math.sin((i + 1) * 9.3 + s * 6.1 + f * 4.7) * 5.2;
        const qx = x0 + dx * u + nx * jit;
        const qy = y0 + dy * u + ny * jit;
        seg(buf, px, py, qx, qy, dark, 3);
        seg(buf, px, py, qx, qy, mid, 1.8);
        seg(buf, px, py, qx, qy, core, 1);
        px = qx;
        py = qy;
      }
      // nút lôi ấn lục giác sáng
      disc(buf, x0, y0, 4.2, dark);
      disc(buf, x0, y0, 2.8, bright);
      disc(buf, x0, y0, 1.4, core);
    }
    Object.assign(out, pair(`h_lv_${f}`, buf, '#a470ff', 3, 0.9));
  }
  return out;
}

/** 8. Huyết Nguyệt Lâm Không: vầng trăng máu lớn sau lưng + dơi nhỏ 2 frame vỗ cánh */
function veHuyetNguyet(): Record<string, NtBuf> {
  const S = 84;
  const c = S / 2;
  const pal = makeRamp(['#2c060c', '#630e18', '#a81c28', '#e63a3e', '#ff7c68', '#ffd4b8'], 6);
  const trang = makeBuf(S, S, c, c);
  const R = 34;
  // vành nhật thực cháy đỏ ngoài rìa
  drawRing(trang, c, c, R + 2, 3.2, hexCol('#ff463c', 210));
  for (let y = -R; y <= R; y++) {
    for (let x = -R; x <= R; x++) {
      const d = Math.hypot(x, y);
      if (d > R) {
        continue;
      }
      const f = d / R;
      // vân biển tối trên mặt trăng (dùng sóng giao thoa xác định)
      const crater = Math.sin(x * 0.14 + y * 0.08) * Math.cos(y * 0.16 - x * 0.09) + Math.sin((x + 9) * 0.22) * 0.45;
      // rìa sáng nhật thực, giữa tối hơn một chút để tên nhân vật trên đầu luôn nổi rõ!
      const rim = Math.pow(f, 2.2) * 0.55;
      const shade = Math.max(0.08, Math.min(0.95, 0.34 + rim - crater * 0.22 + (-x * 0.008 - y * 0.008)));
      pset(trang, c + x, c + y, pal[Math.min(5, Math.floor(shade * 5.6))]);
    }
  }
  drawRing(trang, c, c, R, 1.5, pal[4]);
  outline(trang, '#1c0408');

  // hai frame dơi nhỏ bay qua trăng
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
    ...pair('h_hn_trang', trang, '#ff2c3a', 3, 0.84),
    h_doi_0: makeBat(-2.5),
    h_doi_1: makeBat(2.5),
  };
}

/** 9-14. Sáu hào quang cũ vẽ lại cho to, sắc nét và sáng rực */
function veHaoCu(key: string): Record<string, NtBuf> | null {
  if (key.startsWith('h_ka_')) {
    // Kiếm Ảnh Hoàn: phi kiếm lớn + vệt sáng cong kéo sau kiếm
    const blade = makeRamp(['#1d4e78', '#4298d6', '#8ce0ff', '#dff8ff', '#ffffff'], 5);
    const hilt = makeRamp(['#6b3c14', '#c98830', '#ffe282', '#ffffff'], 4);
    const kiem = makeBuf(16, 28, 8, 18);
    drawSword(kiem, 8, 22, -Math.PI / 2, 19, 2.3, blade, hilt);
    outline(kiem, '#102238');
    const vet = makeBuf(34, 20, 26, 10);
    drawRibbon(vet, 26, 10, 14, 13, 2, 9, (u) => 3.2 * (1 - u * 0.85), blade, 0.2);
    return {
      ...pair('h_ka_kiem', kiem, '#88e2ff', 2, 0.88),
      h_ka_vet: makeGlow(vet, '#72d8ff', 2, 0.8),
    };
  }
  if (key.startsWith('h_ds_')) {
    // Đài Sen Sáng: 2 tầng nhiều lớp cánh sen vàng ngọc
    const pal = makeRamp(['#784818', '#c68a30', '#f5cb66', '#fff0a8', '#ffffff'], 5);
    const ink = '#42240a';
    const lotus = (S: number, count: number, rIn: number, rOut: number, wid: number): NtBuf => {
      const b = makeBuf(S, S, S / 2, S / 2);
      const c = S / 2;
      for (let i = 0; i < count; i++) {
        const a = (i * Math.PI * 2) / count;
        const dx = Math.cos(a);
        const dy = Math.sin(a);
        const nx = -dy;
        const ny = dx;
        const m = (rIn + rOut) * 0.54;
        fillPoly(
          b,
          [
            [c + dx * rIn + nx * (wid * 0.4), c + dy * rIn + ny * (wid * 0.4)],
            [c + dx * m + nx * wid, c + dy * m + ny * wid],
            [c + dx * rOut, c + dy * rOut],
            [c + dx * m - nx * wid, c + dy * m - ny * wid],
            [c + dx * rIn - nx * (wid * 0.4), c + dy * rIn - ny * (wid * 0.4)],
          ],
          pal[2],
        );
        fillPoly(
          b,
          [
            [c + dx * (rIn + 2), c + dy * (rIn + 2)],
            [c + dx * m + nx * (wid * 0.55), c + dy * m + ny * (wid * 0.55)],
            [c + dx * (rOut - 2), c + dy * (rOut - 2)],
            [c + dx * m - nx * (wid * 0.55), c + dy * m - ny * (wid * 0.55)],
          ],
          pal[3],
        );
        seg(b, c + dx * (rIn + 3), c + dy * (rIn + 3), c + dx * (rOut - 2), c + dy * (rOut - 2), pal[4], 1);
      }
      outline(b, ink);
      return b;
    };
    return {
      ...pair('h_ds_ngoai', lotus(104, 10, 20, 48, 8.5), '#ffd872', 3, 0.8),
      ...pair('h_ds_trong', lotus(70, 8, 10, 31, 6.4), '#ffea98', 3, 0.84),
    };
  }
  if (key.startsWith('h_tv_')) {
    // Tuyết Vũ Hoàn: vòng gió tuyết + bông tuyết 6 cánh sắc nét
    const vong = makeBuf(98, 98, 49, 49);
    const c = 49;
    const pal = makeRamp(['#3c88bc', '#88dcff', '#dff8ff', '#ffffff'], 4);
    for (let arm = 0; arm < 3; arm++) {
      const a0 = (arm * Math.PI * 2) / 3;
      for (let i = 0; i < 64; i++) {
        const u = i / 63;
        const a = a0 + u * 2.1;
        const r = 24 + u * 21;
        disc(
          vong,
          c + Math.cos(a) * r,
          c + Math.sin(a) * r,
          1.1 + Math.sin(u * Math.PI) * 1.3,
          pal[Math.min(3, Math.floor(u * 4))],
        );
      }
    }
    const bong = makeBuf(20, 20, 10, 10);
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3;
      const dx = Math.cos(a);
      const dy = Math.sin(a);
      seg(bong, 10, 10, 10 + dx * 8, 10 + dy * 8, pal[3], 1.4);
      // nhánh chữ V trên mỗi cánh tuyết
      const mx = 10 + dx * 4.8;
      const my = 10 + dy * 4.8;
      seg(bong, mx, my, mx + Math.cos(a + 0.7) * 3, my + Math.sin(a + 0.7) * 3, pal[2], 1);
      seg(bong, mx, my, mx + Math.cos(a - 0.7) * 3, my + Math.sin(a - 0.7) * 3, pal[2], 1);
    }
    disc(bong, 10, 10, 2, pal[3]);
    outline(bong, '#18446c');
    return {
      ...pair('h_tv_vong', vong, '#82e2ff', 2, 0.78),
      ...pair('h_tv_bong', bong, '#9cf0ff', 2, 0.85),
    };
  }
  if (key.startsWith('h_lx_')) {
    // Lam Diễm Hoàn: 3 frame ngọn lửa lam to gấp đôi + vòng khí lam
    const pal = makeRamp(['#0e3068', '#1c6ec0', '#48b8f8', '#a6ecff', '#ffffff'], 5);
    const out: Record<string, NtBuf> = {};
    for (let f = 0; f < 3; f++) {
      const b = makeBuf(22, 30, 11, 22);
      const sway = (f - 1) * 2.5;
      drawRibbon(
        b,
        11,
        24,
        11 + sway,
        13,
        11 - sway * 0.6,
        3,
        (u) => 6.4 * Math.pow(Math.sin(Math.min(1, u * 0.9 + 0.1) * Math.PI), 0.72),
        pal,
        0.55,
      );
      // lõi trắng xanh rực
      drawRibbon(b, 11, 22, 11 + sway * 0.5, 16, 11, 10, (u) => 2.8 * (1 - u * 0.7), [pal[3], pal[4]], 0.7);
      outline(b, '#0a1c42');
      Object.assign(out, pair(`h_lx_${f}`, b, '#48c4ff', 3, 0.9));
    }
    const vong = makeBuf(92, 92, 46, 46);
    drawRing(vong, 46, 46, 40, 2, hexCol('#52c4ff', 180));
    drawRing(vong, 46, 46, 35, 1, hexCol('#c6f4ff', 160));
    Object.assign(out, pair('h_lx_vong', vong, '#48c4ff', 2, 0.75));
    return out;
  }
  if (key.startsWith('h_vs_')) {
    // Vòng Sao Đêm: dải sáng nối vòng + ngôi sao sáng sắc nét
    const vong = makeBuf(96, 96, 48, 48);
    drawRing(vong, 48, 48, 42, 1.8, hexCol('#b69cff', 185));
    drawRing(vong, 48, 48, 39, 1.0, hexCol('#fff0be', 175));
    const sao = makeBuf(18, 18, 9, 9);
    drawStar4(sao, 9, 9, 7, hexCol('#ffffff'), hexCol('#d6b8ff'));
    outline(sao, '#2c1c5a');
    return {
      ...pair('h_vs_vong', vong, '#b092ff', 2, 0.78),
      ...pair('h_vs_sao', sao, '#ffe498', 2, 0.9),
    };
  }
  if (key.startsWith('h_tl_')) {
    // Trăng Trong Lòng: vầng trăng tròn lớn có vân nguyệt quế + quầng mây sáng
    const S = 76;
    const c = S / 2;
    const pal = makeRamp(['#4a4478', '#807cb8', '#b8b6e6', '#e4e2fc', '#faf8ff'], 5);
    const trang = makeBuf(S, S, c, c);
    const R = 28;
    for (let y = -R; y <= R; y++) {
      for (let x = -R; x <= R; x++) {
        const d = Math.hypot(x, y);
        if (d > R) {
          continue;
        }
        const f = d / R;
        const m = Math.sin(x * 0.16 + y * 0.1) * Math.cos(y * 0.14 - x * 0.12) * 0.16;
        // giữa dịu nhẹ không chói trắng để chữ tên nhân vật đọc rất rõ
        const shade = Math.max(0.15, Math.min(0.92, 0.48 + f * 0.36 + m));
        pset(trang, c + x, c + y, pal[Math.min(4, Math.floor(shade * 4.8))]);
      }
    }
    drawRing(trang, c, c, R, 1.4, pal[4]);
    drawRing(trang, c, c, R + 5, 1.2, hexCol('#c6b8ff', 150));
    outline(trang, '#221c44');
    return pair('h_tl_trang', trang, '#c4b6ff', 3, 0.85);
  }
  return null;
}

registerNtDrawer((key) => {
  if (key.startsWith('h_bq_')) {
    return veBatQuai();
  }
  if (key.startsWith('h_rl_')) {
    return veSongLong();
  }
  if (key.startsWith('h_pl_')) {
    return vePhapLuan();
  }
  if (key.startsWith('h_vk_')) {
    return veKiemLuan();
  }
  if (key.startsWith('h_hl_')) {
    return veHongLien();
  }
  if (key.startsWith('h_th_')) {
    return veTinhHa();
  }
  if (key.startsWith('h_lv_')) {
    return veLoiVong();
  }
  if (key.startsWith('h_hn_') || key.startsWith('h_doi_')) {
    return veHuyetNguyet();
  }
  if (key.startsWith('h_')) {
    return veHaoCu(key);
  }
  return null;
});
