// Phần vẽ riêng (phần 1) cho hai thần thông Linh cấp: Nhất Niệm Khai Thiên và Kiếp Lôi Diệt Thế (T121).
import { ranhDat } from '../combat/hu-anh';
import { haSangCanh } from '../combat/vfx';
import { addFx, addSparks } from '../core/effects';
import { clamp } from '../core/math';
import { LoaiHat, OAnh, gfx, net } from '../render/view';
import { bungNhanh, hien, muot, quaDa, veAnh } from './dai-chieu';

/** Đường nét sáng gọn: dùng lớp nét cao khi bật, tự lùi về gfx.line khi tắt */
export function netSang(ax: number, ay: number, bx: number, by: number, rong: number, mau: string, alpha: number, mau2?: string) {
  if (alpha <= 0.01) {
    return;
  }
  if (net.bat()) {
    net.doanTia(ax, ay, bx, by, rong, { el: mau, el2: mau2, alpha });
  } else {
    gfx.line(1, mau, ax, ay, bx, by, rong * 0.9, alpha);
  }
}

/** Số giả ngẫu nhiên tất định trong [0, 1) cho hình vẽ, không đụng bộ sinh số của luật chơi */
function hatVe(i: number, goc = 0): number {
  const v = Math.sin(i * 12.9898 + goc * 78.233) * 43758.5453;
  return v - Math.floor(v);
}

/**
 * Nhất Niệm Khai Thiên:
 * - Tụ (0..0.44s): trời tối sâu, một đường sáng mảnh sắc lẹm vạch chéo suốt từ góc này sang góc kia màn hình.
 * - Bung (0.44..1.28s): khoảnh khắc 0,11 giây lõi trắng sắc rạch suốt màn hình, rồi hai mép rách so le tách rộng để lộ khe tối sâu ở giữa, đất hai bên trượt lệch nhau.
 * - Dư chấn (1.28..2.38s): hai làn sóng sáng tối dạt ra hai bên, sẹo trời khép dần, khe đất trượt lệch còn đỏ vàng rồi nguội.
 */
export function veKhaiThien(
  cx: number,
  cy: number,
  a: number,
  tTu: number,
  tBung: number,
  onBung: () => void,
  onKet: () => void,
) {
  // Đường chéo cắt trọn màn 16:9 (khoảng 32 độ) để không bị dựng đứng hay nằm ngang
  const dauX = Math.cos(a) >= 0 ? 1 : -1;
  const dauY = Math.sin(a) >= 0 ? 1 : -1;
  const va = Math.abs(Math.sin(a)) < 0.36 || Math.abs(Math.cos(a)) < 0.58 ? Math.atan2(dauY * 0.62, dauX) : a;
  const ca = Math.cos(va);
  const sa = Math.sin(va);
  const nx = -sa;
  const ny = ca;
  const NUA_DAI = 290;
  const tDu = 1.1;

  // Hai dãy đỉnh rách gãy khúc so le nhau hẳn giữa mép tối (trên trái) và mép sáng (dưới phải)
  const SEG = 14;
  const lechGiua: number[] = [];
  const lechToi: number[] = [];
  const lechSang: number[] = [];
  for (let i = 0; i <= SEG; i++) {
    const u = i / SEG;
    const giua = Math.sin(u * Math.PI);
    const tam = (hatVe(i + 3, va) - 0.5) * 8.5 * giua;
    const rang = (i % 2 === 0 ? 1 : -1) * 7.4 * giua;
    lechGiua.push(tam);
    lechToi.push(tam + rang + (hatVe(i + 19, va) - 0.5) * 8.5 * giua);
    lechSang.push(tam - rang + (hatVe(i + 41, va) - 0.5) * 8.5 * giua);
  }

  haSangCanh(tTu + tBung + tDu * 0.72, 1.05);

  const veVetTach = (mo: number, k: number, kNen: number, uBung: number, dangMo: boolean, tSauBung: number) => {
    const xDau = cx - ca * NUA_DAI;
    const yDau = cy - sa * NUA_DAI;
    const xCuoi = cx + ca * NUA_DAI;
    const yCuoi = cy + sa * NUA_DAI;

    // Màn sáng tối hai bên nửa bầu trời (vẽ ở lớp đất 0 để người và quái luôn nổi rõ)
    const daiToi: readonly [number, number, number][] = [
      [26, 36, 0.58],
      [58, 44, 0.4],
      [96, 50, 0.25],
      [138, 56, 0.12],
    ];
    for (const [xa, rong, dam] of daiToi) {
      gfx.line(0, '#04030c', xDau - nx * xa, yDau - ny * xa, xCuoi - nx * xa, yCuoi - ny * xa, rong, dam * kNen);
    }
    const daiSang: readonly [number, number, string, number][] = [
      [24, 30, '#8f4f0a', 0.34],
      [54, 38, '#b56c12', 0.22],
      [86, 44, '#d48a1c', 0.12],
    ];
    for (const [xa, rong, mau, dam] of daiSang) {
      gfx.line(0, mau, xDau + nx * xa, yDau + ny * xa, xCuoi + nx * xa, yCuoi + ny * xa, rong, dam * kNen);
    }

    // Khe tối sâu ở giữa (vẽ lớp 0 dưới thân nhân vật và quái) và đất trượt lệch hai bên đường rách
    const truot = Math.min(18, mo * 0.58);
    for (let i = 0; i < SEG; i++) {
      const s0 = (i / SEG) * 2 - 1;
      const s1 = ((i + 1) / SEG) * 2 - 1;
      const sm = (s0 + s1) * 0.5;
      const tap0 = 0.22 + 0.78 * Math.sin((s0 + 1) * 0.5 * Math.PI) ** 0.7;
      const tap1 = 0.22 + 0.78 * Math.sin((s1 + 1) * 0.5 * Math.PI) ** 0.7;
      const tapM = 0.22 + 0.78 * Math.sin((sm + 1) * 0.5 * Math.PI) ** 0.7;
      const ax = cx + ca * s0 * NUA_DAI + nx * lechGiua[i];
      const ay = cy + sa * s0 * NUA_DAI + ny * lechGiua[i];
      const bx = cx + ca * s1 * NUA_DAI + nx * lechGiua[i + 1];
      const by = cy + sa * s1 * NUA_DAI + ny * lechGiua[i + 1];
      const d0 = mo * tap0;
      const d1 = mo * tap1;
      const dm = mo * tapM;

      // Khe tối đen hun hút nằm rõ ở chính giữa hai mép rách
      gfx.line(0, '#030208', ax, ay, bx, by, Math.max(5, dm * 1.75), 0.92 * kNen);
      gfx.line(0, '#0a081a', ax, ay, bx, by, Math.max(3, dm * 0.92), 0.85 * kNen);

      // Hai mép rách so le: bên tối trượt về trước (+ca*truot), bên sáng trượt ngược (-ca*truot) tạo cảm giác đất nứt xê dịch
      const tx0 = cx + ca * (s0 * NUA_DAI + truot * 0.45) + nx * (lechToi[i] - d0);
      const ty0 = cy + sa * (s0 * NUA_DAI + truot * 0.45) + ny * (lechToi[i] - d0);
      const tx1 = cx + ca * (s1 * NUA_DAI + truot * 0.45) + nx * (lechToi[i + 1] - d1);
      const ty1 = cy + sa * (s1 * NUA_DAI + truot * 0.45) + ny * (lechToi[i + 1] - d1);

      const sx0 = cx + ca * (s0 * NUA_DAI - truot * 0.45) + nx * (lechSang[i] + d0);
      const sy0 = cy + sa * (s0 * NUA_DAI - truot * 0.45) + ny * (lechSang[i] + d0);
      const sx1 = cx + ca * (s1 * NUA_DAI - truot * 0.45) + nx * (lechSang[i + 1] + d1);
      const sy1 = cy + sa * (s1 * NUA_DAI - truot * 0.45) + ny * (lechSang[i + 1] + d1);

      // Mảng đất bị xé trượt lệch hai bên khe tối (vệt nứt gãy 2 khúc tự nhiên lệch pha hẳn nhau qua khe)
      if (i >= 1 && i <= SEG - 2 && i % 2 === 0 && mo > 7) {
        const ganX = cx + ca * (sm * NUA_DAI);
        const ganY = cy + sa * (sm * NUA_DAI);
        const daiNg = (18 + 15 * tapM) * Math.min(1, mo / 16);
        const be = (hatVe(i + 71, va) - 0.5) * 10;
        const p1x = ganX + ca * truot - nx * (dm * 0.92);
        const p1y = ganY + sa * truot - ny * (dm * 0.92);
        const m1x = p1x - nx * (daiNg * 0.52) + ca * (4 + be * 0.45);
        const m1y = p1y - ny * (daiNg * 0.52) + sa * (4 + be * 0.45);
        const e1x = p1x - nx * daiNg + ca * (8 - be * 0.35);
        const e1y = p1y - ny * daiNg + sa * (8 - be * 0.35);
        gfx.line(0, '#070512', p1x, p1y, m1x, m1y, 4.6, 0.84 * kNen);
        gfx.line(0, '#070512', m1x, m1y, e1x, e1y, 2.6, 0.76 * kNen);
        gfx.line(0, '#8ca4f6', p1x, p1y, m1x, m1y, 1.6, 0.8 * k);
        gfx.line(0, '#8ca4f6', m1x, m1y, e1x, e1y, 1.0, 0.68 * k);
        const p2x = ganX - ca * truot + nx * (dm * 0.92);
        const p2y = ganY - sa * truot + ny * (dm * 0.92);
        const m2x = p2x + nx * (daiNg * 0.52) - ca * (4 - be * 0.45);
        const m2y = p2y + ny * (daiNg * 0.52) - sa * (4 - be * 0.45);
        const e2x = p2x + nx * daiNg - ca * (8 + be * 0.35);
        const e2y = p2y + ny * daiNg - sa * (8 + be * 0.35);
        gfx.line(0, '#160b04', p2x, p2y, m2x, m2y, 4.6, 0.84 * kNen);
        gfx.line(0, '#160b04', m2x, m2y, e2x, e2y, 2.6, 0.76 * kNen);
        gfx.line(0, '#f2ac2a', p2x, p2y, m2x, m2y, 1.6, 0.84 * k);
        gfx.line(0, '#f2ac2a', m2x, m2y, e2x, e2y, 1.0, 0.72 * k);
      }

      // Mép rách so le phía tối: gờ đá đen + viền lam bạc mảnh sắc nét
      gfx.line(0, '#05030d', tx0, ty0, tx1, ty1, 5.6 * tapM + 1.5, 0.9 * kNen);
      netSang(tx0, ty0, tx1, ty1, 2.7 * tapM + 0.8, '#88a2f8', 0.92 * k, '#e6eeff');

      // Mép rách so le phía sáng: viền vàng hổ phách ấm + mép sắc sáng
      gfx.line(0, '#2a1404', sx0, sy0, sx1, sy1, 5.8 * tapM + 1.5, 0.78 * kNen);
      netSang(sx0, sy0, sx1, sy1, 3.4 * tapM + 1.0, '#e69618', 0.94 * k, '#fff0b8');

      // Tia sáng mảnh rọi chéo từ mép sáng ra ngoài
      if (dangMo && i >= 2 && i <= SEG - 3 && i % 2 === 1) {
        const daiTia = (22 + 20 * tapM) * (0.65 + 0.35 * Math.sin(uBung * 6 + i));
        const mx = (sx0 + sx1) * 0.5;
        const my = (sy0 + sy1) * 0.5;
        netSang(mx, my, mx + (nx * 0.88 + ca * 0.32) * daiTia, my + (ny * 0.88 + sa * 0.32) * daiTia, 1.6, '#dc901a', 0.42 * k);
      }

      if (net.bat() && dangMo && i % 2 === 1) {
        net.khoi((tx0 + tx1) * 0.5, (ty0 + ty1) * 0.5, Math.max(14, dm * 0.95), 0.36, {
          el: '#100a22',
          alpha: 0.48 * kNen,
          seed: i * 0.17,
        });
      }
    }

    // Khoảnh khắc 0,11 giây đầu nhịp Bung: lõi trắng sắc lẹm rạch xuyên suốt màn hình trước khi khe tối hé rộng
    if (dangMo && tSauBung >= 0 && tSauBung < 0.115) {
      const kLoe = (1 - tSauBung / 0.115) ** 0.55;
      for (let i = 0; i < SEG; i++) {
        const s0 = (i / SEG) * 2 - 1;
        const s1 = ((i + 1) / SEG) * 2 - 1;
        const ax = cx + ca * s0 * NUA_DAI + nx * lechGiua[i];
        const ay = cy + sa * s0 * NUA_DAI + ny * lechGiua[i];
        const bx = cx + ca * s1 * NUA_DAI + nx * lechGiua[i + 1];
        const by = cy + sa * s1 * NUA_DAI + ny * lechGiua[i + 1];
        gfx.line(1, '#04030b', ax, ay, bx, by, 18 * kLoe + 3, 0.92 * kLoe);
        gfx.line(1, '#f4ae24', ax, ay, bx, by, 10.5 * kLoe + 1.8, 0.95 * kLoe);
        gfx.line(1, '#ffffff', ax, ay, bx, by, 5.4 * kLoe + 1.2, 1.0 * kLoe);
      }
      netSang(xDau, yDau, xCuoi, yCuoi, 5.0 * kLoe + 1.2, '#fff8de', 0.98 * kLoe, '#ffffff');
    }
  };

  // Nhịp 1: TỤ (trời tối sâu, một tia sáng mảnh sắc vạch chéo suốt màn hình)
  addFx({
    l: tTu,
    draw() {
      const u = clamp(this.t / tTu, 0, 1);
      const dai = NUA_DAI * muot(clamp(u / 0.64, 0, 1));
      const x1 = cx - ca * dai;
      const y1 = cy - sa * dai;
      const x2 = cx + ca * dai;
      const y2 = cy + sa * dai;
      const ro = Math.min(1, u * 5.5);
      gfx.line(1, '#05040d', x1, y1, x2, y2, 4.4, 0.64 * ro);
      netSang(x1, y1, x2, y2, 2.8 + 1.2 * u, '#f0a828', 0.96 * ro, '#fff4cc');
      const sao = 16 * Math.sin(clamp(u * 1.15, 0, 1) * Math.PI);
      if (sao > 1) {
        netSang(cx - nx * sao, cy - ny * sao, cx + nx * sao, cy + ny * sao, 2.0, '#f4c652', 0.9 * ro, '#fff6d8');
      }
      gfx.light(cx, cy, 135, '#e8a028', 0.36 * ro);
    },
    end() {
      onBung();
      // Đất nứt trượt lệch hai bên đường rạch khai thiên
      for (const off of [-175, -80, 15, 105]) {
        ranhDat(cx + ca * (off + 12) - nx * 10, cy + sa * (off + 12) - ny * 10, va, 'kim', 1.35, tBung + tDu);
        ranhDat(cx + ca * (off - 12) + nx * 10, cy + sa * (off - 12) + ny * 10, va, 'kim', 1.35, tBung + tDu);
      }
      if (net.bat()) {
        for (let i = -3; i <= 3; i++) {
          net.hat({
            x: cx + ca * i * 44,
            y: cy + sa * i * 44,
            el: i % 2 === 0 ? '#ea9f20' : '#6c80dc',
            loai: LoaiHat.TIA_LUA,
            soLuong: 4,
            tocDo: 125,
            co: 2.8,
            doi: 0.5,
            goc: va + (i % 2 === 0 ? Math.PI * 0.5 : -Math.PI * 0.5),
            xoe: 0.75,
            alpha: 0.82,
          });
        }
      } else {
        addSparks(cx, cy, '#f0be4a', 16, 150, { up: 45, l: 0.8 });
      }

      // Nhịp 2: BUNG (0,11s lóe lõi trắng sắc -> hai mép rách so le mở rộng để lộ khe tối sâu và đất trượt lệch)
      addFx({
        l: tBung,
        draw() {
          const u = clamp(this.t / tBung, 0, 1);
          const uMo = clamp((this.t - 0.05) / (tBung * 0.42), 0, 1);
          const mo = 3 + bungNhanh(uMo) * 29;
          const k = hien(this.t, tBung, 0.03, 0.14);
          veVetTach(mo, k, k, u, true, this.t);
          gfx.light(cx, cy, 175, '#e8a230', 0.44 * k);
        },
        end() {
          onKet();
          if (net.bat()) {
            for (let i = -3; i <= 3; i++) {
              net.hat({
                x: cx + ca * i * 40,
                y: cy + sa * i * 40,
                el: i % 2 === 0 ? '#ea9f20' : '#6e7ee0',
                loai: LoaiHat.DOM,
                soLuong: 3,
                tocDo: 105,
                co: 2.8,
                doi: 0.82,
                bayLen: 38,
                trongLuc: -18,
                alpha: 0.76,
              });
            }
          } else {
            addSparks(cx, cy, '#f0be4a', 18, 170, { up: 55, l: 0.95 });
          }

          // Nhịp 3: DƯ CHẤN (hai dải sáng tối dạt ra hai bên, sẹo trời khép mảnh, khe nứt đất trượt lệch còn âm ỉ)
          addFx({
            l: tDu,
            draw() {
              const u = clamp(this.t / tDu, 0, 1);
              const tan = (1 - u) ** 1.3;
              if (u < 0.36) {
                const v = u / 0.36;
                const xa = 24 + muot(v) * 56;
                const aSong = (1 - v) ** 1.15;
                const d = NUA_DAI * 0.86;
                netSang(
                  cx - ca * d + nx * xa,
                  cy - sa * d + ny * xa,
                  cx + ca * d + nx * xa,
                  cy + sa * d + ny * xa,
                  2.8,
                  '#eba426',
                  0.76 * aSong,
                );
                netSang(
                  cx - ca * d - nx * xa,
                  cy - sa * d - ny * xa,
                  cx + ca * d - nx * xa,
                  cy + sa * d - ny * xa,
                  2.4,
                  '#6678d4',
                  0.66 * aSong,
                );
              }
              veVetTach(26 * (1 - u * 0.88), tan * 0.78, tan * 0.68, u, false, 9);
              gfx.light(cx, cy, 125, '#d99220', 0.28 * tan);
            },
          });
        },
      });
    },
  });
}

/** Vẽ một tia sét phân nhánh sắc từ đỉnh (x0, y0) xuống chân (x1, y1), giữ màu tím điện đậm, không cháy trắng */
function veTiaSetNhanh(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  u: number,
  k: number,
  day: number,
  seed: number,
  soNhanh: number,
) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy);
  if (len < 4 || k <= 0.01) {
    return;
  }
  const ang = Math.atan2(dy, dx);
  const nx = -Math.sin(ang);
  const ny = Math.cos(ang);
  const N = 5;
  const pts: [number, number][] = [];
  for (let i = 0; i <= N; i++) {
    const f = i / N;
    const giua = Math.sin(f * Math.PI);
    const rung = (hatVe(i * 7 + Math.floor(u * 14), seed) - 0.5) * 18 * giua;
    pts.push([x0 + dx * f + nx * rung, y0 + dy * f + ny * rung]);
  }
  if (net.bat()) {
    net.set(x0, y0, x1, y1, u, { el: '#8a48ff', day: day * 1.25, seed, alpha: 0.96 * k });
    net.set(x0, y0, x1, y1, u, { el: '#e0ccff', day: day * 0.46, seed: seed + 0.19, alpha: 0.86 * k });
  } else {
    for (let i = 0; i < N; i++) {
      gfx.line(1, '#8a48ff', pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], day * 2.5, 0.92 * k);
      gfx.line(1, '#efe4ff', pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], day * 0.9, 0.94 * k);
    }
  }
  // Các nhánh sét rẽ gãy khúc ra hai bên thân chính
  for (let j = 0; j < soNhanh; j++) {
    const idx = Math.min(N - 1, 1 + (j % (N - 1)));
    const [bx, by] = pts[idx];
    const ben = j % 2 === 0 ? 1 : -1;
    const g1 = ang + ben * (0.48 + hatVe(j * 11 + 3, seed) * 0.46);
    const dai1 = Math.min(58, len * (0.28 + 0.14 * (day > 2 ? 1 : 0)));
    const mx = bx + Math.cos(g1) * dai1 * 0.56;
    const my = by + Math.sin(g1) * dai1 * 0.56;
    const g2 = g1 + ben * (0.24 + (hatVe(j * 13 + 7, seed) - 0.5) * 0.42);
    const ex = mx + Math.cos(g2) * dai1 * 0.54;
    const ey = my + Math.sin(g2) * dai1 * 0.54;
    if (net.bat()) {
      net.set(bx, by, mx, my, u, { el: '#995eff', day: day * 0.68, seed: seed + 0.13 * (j + 1), alpha: 0.88 * k });
      net.set(mx, my, ex, ey, u, { el: '#ba8eff', day: day * 0.48, seed: seed + 0.29 * (j + 1), alpha: 0.78 * k });
    } else {
      gfx.line(1, '#995eff', bx, by, mx, my, day * 1.35, 0.86 * k);
      gfx.line(1, '#ba8eff', mx, my, ex, ey, day * 0.85, 0.76 * k);
    }
  }
}

/** Vết cháy hình nhánh sét (Lichtenberg) hằn đen dưới đất kèm gân tím nguội dần */
function vetChayNhanh(x: number, y: number, r: number, soNhanh: number, l: number, seed: number) {
  const nhanh: [number, number, number, number, number, number, number][] = [];
  for (let i = 0; i < soNhanh; i++) {
    const g0 = (i * Math.PI * 2) / soNhanh + (hatVe(i * 5, seed) - 0.5) * 0.42;
    const d1 = r * (0.42 + hatVe(i * 5 + 1, seed) * 0.18);
    const g1 = g0 + (hatVe(i * 5 + 2, seed) - 0.5) * 0.52;
    const d2 = r * (0.38 + hatVe(i * 5 + 3, seed) * 0.24);
    const mx = x + Math.cos(g0) * d1;
    const my = y + Math.sin(g0) * d1 * 0.64;
    const ex = mx + Math.cos(g1) * d2;
    const ey = my + Math.sin(g1) * d2 * 0.64;
    const gc = g1 + (i % 2 === 0 ? 0.62 : -0.62);
    const cx2 = mx + Math.cos(gc) * d2 * 0.58;
    const cy2 = my + Math.sin(gc) * d2 * 0.58 * 0.64;
    nhanh.push([mx, my, ex, ey, cx2, cy2, 2.6 + (r > 48 ? 1.8 : 0)]);
  }
  addFx({
    lay: 0,
    l,
    draw() {
      const u = clamp(this.t / l, 0, 1);
      const k = clamp((l - this.t) / (l * 0.38), 0, 1) ** 1.2;
      const nong = 0.35 + 0.65 * Math.exp(-this.t * 1.9);
      // Lõi đất cháy sém dưới chân tia sét
      gfx.ell(0, '#0c0514', x, y, r * 0.28, r * 0.18, 0.72 * k);
      for (const [mx, my, ex, ey, cx2, cy2, w] of nhanh) {
        gfx.line(0, '#1e0e32', x, y, mx, my, w * 2.4, 0.48 * k);
        gfx.line(0, '#08030e', x, y, mx, my, w * 1.25, 0.92 * k);
        gfx.line(0, '#965cff', x, y, mx, my, w * 0.52, 0.85 * nong * k);
        gfx.line(0, '#180b28', mx, my, ex, ey, w * 1.35, 0.5 * k);
        gfx.line(0, '#08030e', mx, my, ex, ey, w * 0.8, 0.88 * k);
        gfx.line(0, '#b080ff', mx, my, ex, ey, w * 0.36, 0.76 * nong * k);
        gfx.line(0, '#0a0412', mx, my, cx2, cy2, w * 0.68, 0.82 * k);
        gfx.line(0, '#9e68ff', mx, my, cx2, cy2, w * 0.3, 0.66 * nong * k);
      }
      if (net.bat() && u < 0.55 && Math.floor(this.t * 14) % 3 === 0) {
        net.hat({
          x,
          y: y - 4,
          el: '#9a62ff',
          loai: LoaiHat.SET_CON,
          soLuong: 2,
          tocDo: 58,
          co: 2.8,
          doi: 0.26,
          bayLen: 24,
          alpha: 0.72 * k,
        });
      }
    },
  });
}

export interface DiemSet {
  x: number;
  y: number;
  onHit?: () => void;
}

/**
 * Kiếp Lôi Diệt Thế (Thanh Tiêu Kiếp Lôi Điển):
 * - Tụ (0..0.32s): xoáy mây đen tím cuộn trên cao kèm mắt xoáy và tia điện ngầm trong mây.
 * - Bung (0.32..0.72s): nhiều tia sét phân nhánh giáng lần lượt vào từng mục tiêu theo thứ tự, tia cuối to và nhiều nhánh nhất.
 * - Dư chấn (0.72..1.84s): đất còn vết cháy hình nhánh sét rẽ khắp nơi và xoáy mây đen tím tan dần.
 */
export function veThanhTieuLoiDien(cloudX: number, cloudY: number, diem: DiemSet[], tTu: number, onCuoi: () => void) {
  const n = Math.max(1, diem.length);
  const step = n > 1 ? Math.min(0.085, 0.36 / (n - 1)) : 0;
  const tCuoi = tTu + (n - 1) * step;
  const tMay = tCuoi + 0.72;
  const tDu = 1.12;

  haSangCanh(tCuoi + 0.72, 1.55);

  // Xoáy mây đen tím trên cao sống suốt từ Tụ qua Bung tới đầu Dư chấn
  addFx({
    l: tMay,
    draw() {
      const t = this.t;
      const k = hien(t, tMay, 0.2, 0.45);
      const phong = muot(clamp(t / 0.28, 0, 1));
      const rx = 92 * (0.45 + 0.55 * phong);
      const ry = 32 * (0.45 + 0.55 * phong);
      if (net.bat()) {
        net.toiNen(cloudX, cloudY, rx * 1.22, 0.34, 0.62 * k);
        for (let i = 0; i < 8; i++) {
          const z = (i * Math.PI * 2) / 8 + t * (1.7 + (i % 2) * 0.45);
          const rr = i % 2 === 0 ? 0.74 : 0.42;
          const mx = cloudX + Math.cos(z) * rx * rr;
          const my = cloudY + Math.sin(z) * ry * rr;
          net.khoi(mx, my, 36 + (i % 3) * 10, 0.34, {
            el: i % 2 === 0 ? '#180a2e' : '#32145c',
            alpha: 0.78 * k,
            rot: z,
            seed: i * 0.19,
          });
        }
        // Mắt xoáy tím thẫm giữ dẹt nằm ngang trên tầng mây (không xoay lật đứng), kèm mây và tia điện cuộn vòng quanh
        veAnh(OAnh.HO_DEN, '#6e32e6', cloudX, cloudY, rx * 0.72, 0.72 * k, {
          det: 0.36,
          rot: Math.sin(t * 2.6) * 0.06,
          nhuom: 0.42,
          sang: 0.55,
          nen: 0,
        });
        for (let i = 0; i < 3; i++) {
          const z0 = t * 3.0 + i * 2.1;
          const z1 = z0 + 1.5;
          net.set(
            cloudX + Math.cos(z0) * rx * 0.7,
            cloudY + Math.sin(z0) * ry * 0.7,
            cloudX + Math.cos(z1) * rx * 0.7,
            cloudY + Math.sin(z1) * ry * 0.7,
            (t * 2.4 + i * 0.3) % 1,
            { el: '#945cff', day: 0.85, seed: i * 0.31, alpha: 0.76 * k },
          );
        }
      } else {
        for (let i = 0; i < 7; i++) {
          const z = (i * Math.PI * 2) / 7 + t * 1.8;
          gfx.ell(
            1,
            i % 2 === 0 ? '#16092a' : '#301458',
            cloudX + Math.cos(z) * rx * 0.55,
            cloudY + Math.sin(z) * ry * 0.55,
            34,
            18,
            0.7 * k,
          );
        }
        gfx.ring(1, '#8c52ff', cloudX, cloudY, rx * 0.68, ry * 0.68, 2.2, 0.64 * k);
        gfx.ring(1, '#b68aff', cloudX, cloudY, rx * 0.42, ry * 0.42, 1.4, 0.56 * k);
      }
      gfx.light(cloudX, cloudY + 12, 135, '#7e42f0', 0.38 * k);
    },
  });

  // Vòng tĩnh điện tối nhẹ báo trước vị trí từng mục tiêu trong nhịp Tụ
  addFx({
    lay: 0,
    l: tTu,
    draw() {
      const u = clamp(this.t / tTu, 0, 1);
      const k = Math.min(1, u * 4) * (1 - u * 0.25);
      for (let i = 0; i < n; i++) {
        const d = diem[i];
        const cuoi = i === n - 1;
        const r = (cuoi ? 28 : 16) * (1.15 - u * 0.25);
        gfx.ell(0, '#140924', d.x, d.y, r * 0.8, r * 0.5, 0.34 * k);
        gfx.ring(0, cuoi ? '#a470ff' : '#7a44e8', d.x, d.y, r, r * 0.64, cuoi ? 2.2 : 1.4, 0.68 * k);
      }
    },
  });

  // Lần lượt giáng từng tia sét phân nhánh theo thứ tự, tia cuối to nhất
  diem.forEach((d, i) => {
    const cuoi = i === n - 1;
    const tre = tTu + i * step;
    const daiTia = cuoi ? 0.44 : 0.24;
    const ox = ((i % 3) - 1) * 28;
    addFx({
      l: tre + daiTia,
      up() {
        if (this.t >= tre && !this.daGiang) {
          this.daGiang = true;
          d.onHit?.();
          if (cuoi) {
            onCuoi();
          }
          vetChayNhanh(d.x, d.y, cuoi ? 76 : 38, cuoi ? 8 : 5, cuoi ? tDu : tDu * 0.88, i * 0.37 + 0.11);
          if (net.bat()) {
            net.hat({
              x: d.x,
              y: d.y - 8,
              el: '#965cff',
              loai: LoaiHat.SET_CON,
              soLuong: cuoi ? 22 : 8,
              tocDo: cuoi ? 185 : 110,
              co: cuoi ? 4.6 : 3.2,
              doi: cuoi ? 0.48 : 0.28,
              bayLen: cuoi ? 78 : 36,
              alpha: 0.88,
            });
            if (cuoi) {
              net.song(d.x, d.y, 82, 0.2, { el: '#8448f5', alpha: 0.62, manh: 0.95 });
            }
          } else {
            addSparks(d.x, d.y - 8, '#b082ff', cuoi ? 20 : 8, cuoi ? 180 : 105, { up: 55 });
          }
        }
      },
      draw() {
        if (this.t < tre) {
          return;
        }
        const u = clamp((this.t - tre) / daiTia, 0, 1);
        const k = (1 - u) ** 1.15;
        const sx = cuoi ? cloudX : cloudX + ox;
        const sy = cloudY + 4;
        if (cuoi) {
          // Tia cuối cùng: ba thân sét bện lớn từ mắt xoáy mây kèm 6 nhánh tỏa rộng và hư ảnh SET_TIM sắc tím
          veTiaSetNhanh(sx - 10, sy, d.x, d.y, u, k, 2.8, 0.17, 6);
          veTiaSetNhanh(sx + 12, sy + 2, d.x, d.y, u, k * 0.9, 1.9, 0.63, 4);
          veAnh(OAnh.SET_TIM, '#7b3ef0', d.x, d.y - 34, 54 * quaDa(clamp(u * 4, 0, 1)), 0.72 * k, {
            nhuom: 0.24,
            sang: 0.64,
            nen: 0.34,
          });
          gfx.light(d.x, d.y - 16, 165, '#9256ff', 0.6 * k);
        } else {
          veTiaSetNhanh(sx, sy, d.x, d.y, u, k, 1.45, i * 0.29 + 0.07, 3);
          gfx.light(d.x, d.y - 12, 90, '#884ef5', 0.38 * k);
        }
      },
    });
  });
}
