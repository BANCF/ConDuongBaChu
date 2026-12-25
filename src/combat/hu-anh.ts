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

/** Bốn rãnh vuốt xé đất chạy từ (x, y) theo hướng a */
export function ranhDat(x: number, y: number, a: number, el: ElementId, s: number, l = 1.3) {
  addFx({
    lay: 0,
    l,
    draw() {
      const u = Math.min(1, this.t * 7);
      vetHan('y/ranh', x, y, el, { r: a, sx: s * u, sy: s }, clamp((l - this.t) * 2.5, 0, 1), this.t);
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
