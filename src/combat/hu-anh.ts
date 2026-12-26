// Hình của chiêu yêu thân (T51, docs/57): hư ảnh linh thú, vệt vuốt, đất nứt, vòng gầm, thân mãng xà. Khung trong atlas là hình xám, nhuộm theo linh căn lúc vẽ.
import type { ElementId, SpriteOptions } from '../types';
import { BODY_Y } from '../core/constants';
import { addFx } from '../core/effects';
import { clamp } from '../core/math';
import { game } from '../core/state';
import { ELEMENTS } from '../data/elements';
import { HU_TONE } from '../data/vfx';
import { DEPTH_TOP, UNIT, drawSprite, gfx, toPxY } from '../render/view';

/** Vẽ một khung xám thành hai lớp khác sắc: lớp dưới nhuộm màu lòng, lớp trên cộng màu rực. sang: lớp trên bằng mấy phần lớp dưới */
export function huAnh(f: string, x: number, y: number, el: ElementId, a: number, o: SpriteOptions = {}, sang = 0.5) {
  const d = o.d ?? 100 + toPxY(y);
  const [long, ruc] = HU_TONE[el];
  drawSprite(f, x, y, { ...o, t: long, ov: 1, a, d });
  if (sang > 0) {
    drawSprite(f, x, y, { ...o, t: ruc, add: 1, a: a * sang, d: d + 1 });
  }
}

/** Thứ tự vẽ của hư ảnh lớn đứng ở (x, y): gần người đánh thì lùi ra sau lưng, không che người */
export function sauLung(x: number, y: number, d: number): number {
  const p = game.p;
  return Math.abs(p.x - x) < 90 && Math.abs(p.y - y) < 90 ? Math.min(d, 100 + toPxY(p.y) - 3) : d;
}

/** Vệt vuốt trước mặt người đánh, f = 1 xuôi, -1 ngược. Sáu khung: vút xuống, rực lên, rách rồi tan.
 *  bo: 'vuot' là bốn vuốt lớn của mãnh hổ, 'cao' là ba vuốt mảnh */
export function clawSweep(a: number, f: number, el: ElementId, s: number, o = 28, l = 0.26, bo: 'vuot' | 'cao' = 'vuot') {
  const p = game.p;
  addFx({
    l,
    draw() {
      const k = this.t / l;
      const x = p.x + Math.cos(a) * o;
      const y = p.y - BODY_Y + Math.sin(a) * o;
      const i = Math.min(5, Math.floor(k * 6));
      huAnh(`y/${bo}/${i}`, x, y, el, 1, { r: a, fy: f < 0, s, d: DEPTH_TOP + 8 }, 0.6);
      gfx.light(x, y, 60 * s, ELEMENTS[el].c, 0.8 * (1 - k));
    },
  });
}

/** Lớp đất và lớp lõi của một vết hằn: đất tối, lõi rực rồi nguội dần */
function vetHan(f: string, x: number, y: number, el: ElementId, o: SpriteOptions, k: number, t: number) {
  drawSprite(f + '/0', x, y, { ...o, t: '#a08470', a: 0.92 * k, d: 22 });
  drawSprite(f + '/1', x, y, { ...o, t: ELEMENTS[el].c, add: 1, a: k * (0.5 + 0.5 * Math.exp(-t * 2.5)), d: 23 });
}

/** Đất nứt toác quanh điểm giáng, bán kính R */
export function nutDat(x: number, y: number, R: number, el: ElementId, l = 1.1) {
  const f = `y/nut/${Math.floor(Math.abs(x + y)) % 2}`;
  addFx({
    lay: 0,
    l,
    draw() {
      const u = 1 - (1 - Math.min(1, this.t * 6)) ** 3;
      vetHan(f, x, y, el, { s: ((R * UNIT) / 82) * (0.3 + 0.7 * u) }, clamp((l - this.t) * 2.6, 0, 1), this.t);
    },
  });
}

/** Khe nứt xé đất gãy khúc chạy từ (x, y) theo hướng a: rộng ở giữa nhọn hai đầu, nhánh con lệch nhau, lõi sáng hệ, mép đất vụn mờ */
export function ranhDat(x: number, y: number, a: number, el: ElementId, s: number, l = 1.3) {
  const LEN = 94 * s;
  const ca = Math.cos(a);
  const sa = Math.sin(a);
  const nx = -sa;
  const ny = ca;
  const c = ELEMENTS[el].c;
  const hat = Math.round(x * 3.1 + y * 7.3 + a * 53.7);
  const ngau = (i: number) => {
    const v = Math.sin(hat + i * 12.9898) * 43758.5453;
    return v - Math.floor(v);
  };
  // khe chính gãy khúc tự nhiên (10 đoạn, lệch dần không răng cưa đều), nhọn hai đầu, phình ở giữa
  const N = 10;
  const P: [number, number][] = [];
  let lechDan = 0;
  for (let i = 0; i <= N; i++) {
    const v = i / N;
    const g = i === 0 || i === N ? 0 : (ngau(i * 3 + 1) - 0.5) * 0.04;
    const d = (v + g) * LEN;
    if (i === 0 || i === N) {
      lechDan = 0;
    } else {
      const buoc = (ngau(i * 3 + 2) - 0.5) * 4.4 * s;
      lechDan = clamp(lechDan * 0.55 + buoc, -4.6 * s, 4.6 * s);
    }
    const lech = lechDan * Math.sin(v * Math.PI) ** 0.75;
    P.push([x + ca * d + nx * lech, y + sa * d + ny * lech]);
  }
  // 5 nhánh con ngắn lệch nhau hai bên khe chính, mỗi nhánh gãy 2 khúc nhọn đầu
  const NHANH: [moc: number, x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, rong: number][] = [];
  const dinhNhanh = [2, 3, 5, 7, 8];
  const benNhanh = [1, -1, 1, -1, 1];
  dinhNhanh.forEach((idx, j) => {
    const v = idx / N;
    const [bx, by] = P[idx];
    const ben = benNhanh[j] * (ngau(38 + j) > 0.2 ? 1 : -1);
    const g1 = a + ben * (0.45 + ngau(40 + j * 5) * 0.62);
    const g2 = g1 + (ngau(41 + j * 5) - 0.5) * 0.52;
    const dai = (10 + ngau(42 + j * 5) * 14) * s * (0.5 + 0.5 * Math.sin(v * Math.PI));
    const mx = bx + Math.cos(g1) * dai * 0.52;
    const my = by + Math.sin(g1) * dai * 0.52;
    const ex = mx + Math.cos(g2) * dai * 0.52;
    const ey = my + Math.sin(g2) * dai * 0.52;
    NHANH.push([v, bx, by, mx, my, ex, ey, (2.2 + ngau(43 + j * 5) * 1.2) * s]);
  });
  // vụn đất mờ rải không đều dọc hai mép khe nứt
  const VUN: [moc: number, vx: number, vy: number, rx: number, ry: number, mau: string, dam: number][] = [];
  const MAU_DAT = ['#3a281c', '#58412f', '#6d533d', '#2b1d14'];
  for (let i = 0; i < 18; i++) {
    const v = 0.08 + ngau(90 + i * 4) * 0.84;
    const k = Math.min(N - 1, Math.floor(v * N));
    const f = v * N - k;
    const px = P[k][0] + (P[k + 1][0] - P[k][0]) * f;
    const py = P[k][1] + (P[k + 1][1] - P[k][1]) * f;
    const ben = i % 2 ? 1 : -1;
    const xa = (3.5 + ngau(91 + i * 4) * 6.5) * s * Math.sin(v * Math.PI);
    const r = (2.2 + ngau(92 + i * 4) * 3.4) * s;
    VUN.push([
      v,
      px + nx * ben * xa,
      py + ny * ben * xa,
      r,
      r * (0.55 + ngau(93 + i * 4) * 0.3),
      MAU_DAT[i % 4],
      0.18 + ngau(94 + i * 4) * 0.2,
    ]);
  }
  addFx({
    lay: 0,
    l,
    draw() {
      const k = clamp((l - this.t) * 2.5, 0, 1);
      if (k <= 0.01) {
        return;
      }
      const u = Math.min(1, this.t * 7);
      const hot = 0.45 + 0.55 * Math.exp(-this.t * 2.5);
      // lớp mép đất vụn mờ xung quanh khe nứt
      for (const [moc, vx, vy, rx, ry, mau, dam] of VUN) {
        if (u >= moc) {
          gfx.ell(0, mau, vx, vy, rx, ry, dam * k);
        }
      }
      // nhánh con ngắn lệch nhau
      for (const [moc, x0, y0, x1, y1, x2, y2, rong] of NHANH) {
        if (u < moc) {
          continue;
        }
        const m = clamp((u - moc) * 5, 0, 1);
        const mx = x0 + (x1 - x0) * Math.min(1, m * 2);
        const my = y0 + (y1 - y0) * Math.min(1, m * 2);
        gfx.line(0, '#3a281c', x0, y0, mx, my, rong * 1.9, 0.26 * k);
        gfx.line(0, '#140c08', x0, y0, mx, my, rong, 0.82 * k);
        gfx.line(0, c, x0, y0, mx, my, rong * 0.5, 0.58 * hot * k);
        if (m > 0.5) {
          const m2 = (m - 0.5) * 2;
          const ex = x1 + (x2 - x1) * m2;
          const ey = y1 + (y2 - y1) * m2;
          gfx.line(0, '#3a281c', x1, y1, ex, ey, rong * 1.15, 0.2 * k);
          gfx.line(0, '#140c08', x1, y1, ex, ey, rong * 0.52, 0.72 * k);
          gfx.line(0, c, x1, y1, ex, ey, rong * 0.24, 0.45 * hot * k);
        }
      }
      // khe chính gãy khúc: rộng ở giữa, nhọn hai đầu
      for (let i = 0; i < N; i++) {
        const v0 = i / N;
        if (u <= v0) {
          break;
        }
        const seg = clamp((u - v0) * N, 0, 1);
        const [x0, y0] = P[i];
        const x1 = x0 + (P[i + 1][0] - x0) * seg;
        const y1 = y0 + (P[i + 1][1] - y0) * seg;
        const tap = Math.sin(((i + 0.5) / N) * Math.PI) ** 0.92;
        gfx.line(0, '#3e2b1d', x0, y0, x1, y1, (11.5 * tap + 2.4) * s, 0.28 * k);
        gfx.line(0, '#120b08', x0, y0, x1, y1, (6.4 * tap + 1.1) * s, 0.88 * k);
        gfx.line(0, c, x0, y0, x1, y1, (3.6 * tap + 0.6) * s, 0.68 * hot * k);
        if (tap > 0.28) {
          gfx.line(0, '#fff3dc', x0, y0, x1, y1, (1.3 * tap + 0.3) * s, 0.52 * hot * k);
        }
      }
    },
  });
}

/** Vòng sóng của tiếng gầm, bán kính ngang r */
export function vongGam(x: number, y: number, r: number, el: ElementId, a: number) {
  huAnh('y/vong', x, y, el, a, { s: (r * UNIT) / 104, d: DEPTH_TOP + 5 }, 0.5);
}

type Than = 'mang' | 'mang_nho';

/** Thân mãng xà trườn theo đường cong `duong` (u từ 0 ở đuôi tới 1 ở phía đầu, đơn vị logic).
 *  Đốt rải đều theo chiều dài nhìn thấy trên màn hình nên hoa văn liền mạch, chỗ nào cũng dày như nhau.
 *  co: thân to nhỏ theo u; d: thứ tự vẽ của từng đốt */
export function thanXa(
  bo: Than,
  duong: (u: number) => [number, number],
  el: ElementId,
  a: number,
  o: { co?: (u: number) => number; d: (y: number, u: number) => number },
) {
  const buoc = bo == 'mang' ? 7 : 4;
  const M = 64;
  const [long, ruc] = HU_TONE[el];
  let [x0, y0] = duong(0);
  let toi = 0;
  let n = 0;
  for (let j = 1; j <= M; j++) {
    const [x1, y1] = duong(j / M);
    const dx = (x1 - x0) * UNIT;
    const dy = (y1 - y0) * UNIT;
    const L = Math.hypot(dx, dy);
    const r = Math.atan2(dy, dx);
    const fy = dx < 0;
    while (toi < L) {
      const v = toi / L;
      const u = (j - 1 + v) / M;
      const s = o.co ? o.co(u) : 1;
      const x = x0 + (x1 - x0) * v;
      const y = y0 + (y1 - y0) * v;
      const f = `y/${bo}/than${n % 4}`;
      const d = o.d(y, u);
      drawSprite(f, x, y, { r, fy, s, t: long, ov: 1, a, d });
      // mỗi đốt rộng bằng hai bước: cộng sáng cách một đốt là vừa phủ kín
      if (n % 2 == 0) {
        drawSprite(f, x, y, { r, fy, s, t: ruc, add: 1, a: 0.45 * a, d: d + 0.01 });
      }
      toi += buoc * s;
      n++;
    }
    toi -= L;
    x0 = x1;
    y0 = y1;
  }
}

/** Đầu mãng xà nhìn theo góc r. ham: 0 ngậm, 1 hé, 2 há to. Cổ dài khoảng 20 đơn vị nằm sẵn trong hình */
export function dauXa(bo: Than, x: number, y: number, r: number, ham: number, el: ElementId, a: number, o: SpriteOptions) {
  huAnh(`y/${bo}/${ham}`, x, y, el, a, { r, fy: Math.cos(r) < 0, ...o }, 0.4);
}
