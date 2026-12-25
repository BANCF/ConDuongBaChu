// Hiệu ứng khung hình ở vfx.webp (PVFX Foundry, CC0, xem docs/06), tô màu theo linh căn.
// Hình gốc là ảnh xám, tô kiểu overlay: xám giữa ra đúng màu linh căn, tối thì đậm, sáng thì ngả trắng.
// Hai linh căn gặp nhau thì tô chuyển màu từ trên xuống dưới.
import type { ElementId, Point } from '../types';
import { VFX_ANIM } from '../assets';
import { addFx } from '../core/effects';
import { reducedMotion } from '../core/env';
import { clamp } from '../core/math';
import { game } from '../core/state';
import { VFX_TONE } from '../data/vfx';
import { DEPTH_TOP, PAD_X, PAD_Y, UNIT, cam, drawSprite, gfx, toPxY, viewH, viewW } from '../render/view';

/** Thứ tự vẽ cho hình nằm sát nền: trên đất, dưới người và quái */
export const GROUND_D = 14;

/** Chế độ Gọn: bỏ các lớp phụ (vòng phù văn, khói, quầng sáng) cho máy yếu */
export let fxLite = false;

export function setFxLite(v: boolean) {
  fxLite = v;
}

/** Tông riêng không theo linh căn: trang = chớp sáng, bui = bụi đất, khoi = khói */
export type ToneId = ElementId | 'trang' | 'bui' | 'khoi';

const TONES: Record<string, string> = {
  trang: '#dfe6ff',
  bui: '#8f7d62',
  khoi: '#6f7282',
};

/** Màu tô cho hình xám: tông hiệu ứng của linh căn (data/vfx.ts) hoặc tông riêng */
export const toneOf = (id: ToneId): string => TONES[id] ?? VFX_TONE[id as ElementId];

/** Pha hai linh căn: nửa trên màu linh căn a, nửa dưới màu linh căn b */
export const mixTone = (a: ElementId, b: ElementId): [string, string] => [toneOf(a), toneOf(b)];

export interface VfxOpts {
  el?: ToneId;
  /** một màu, hoặc [nửa trên, nửa dưới] */
  tone?: string | [string, string];
  /** tô kiểu nhân thay cho overlay: hợp với nét mảnh như vòng phù văn */
  mul?: boolean;
  s?: number;
  sx?: number;
  sy?: number;
  r?: number;
  fx?: any;
  fy?: any;
  z?: number;
  /** thứ tự vẽ; bỏ trống thì xếp theo y như vật đứng */
  d?: number;
  a?: number;
  add?: any;
  /** tốc độ phát, 1 = đúng nhịp gốc */
  v?: number;
  /** thời gian sống, dùng cho hiệu ứng lặp */
  l?: number;
  /** bán kính quầng sáng (bỏ khi Gọn) */
  glow?: number;
  /** bán kính đèn động */
  light?: number;
  /** lớp phụ: bỏ hẳn khi Gọn */
  phu?: boolean;
  /** bán kính muốn hiện, đơn vị logic; thay cho s */
  rad?: number;
  /** bám theo một điểm đang chạy */
  at?: Point;
  /** độ lệch dọc so với điểm bám */
  dy?: number;
  /** đổi khung thứ i thành khung khác: bỏ một đoạn của dải hình */
  doi?: (i: number) => number;
}

/** Dải vòng phù văn có một cột sáng ở giữa (khung 8 tới 13), nhuộm màu thì thành cây cột đặc: thay bằng vòng chữ sáng tắt */
export const BO_COT = (i: number) => (i > 7 && i < 14 ? 6 + (i % 2) : i);

/** Khung thứ mấy ở thời điểm t; null nếu không có hiệu ứng này */
export function vfxIndex(name: string, t: number, v = 1): number | null {
  const A = VFX_ANIM[name];
  if (!A) {
    return null;
  }
  const i = Math.floor((t * 1000 * v) / A[1]);
  return A[2] ? i % A[0] : Math.min(A[0] - 1, i);
}

/** Có hình hiệu ứng này chưa (bài kiểm chạy không cần hình) */
export const hasVfx = (name: string) => !!VFX_ANIM[name];

/** Thời gian chạy hết một lượt, giây */
export const vfxTime = (name: string, v = 1) => (VFX_ANIM[name] ? (VFX_ANIM[name][0] * VFX_ANIM[name][1]) / 1000 / v : 0);

/** Số hình hiệu ứng cùng lúc tối đa. Tới trần thì bỏ lớp phụ cũ nhất, hết lớp phụ mới bỏ hình chính cũ nhất */
export const VFX_MAX = 72;

function makeRoom() {
  const live = game.fx.filter((o) => o.vfx);
  if (live.length < VFX_MAX) {
    return;
  }
  const old = live.find((o) => o.vfx == 2) ?? live[0];
  game.fx.splice(game.fx.indexOf(old), 1);
}

/** Phát một hiệu ứng tại (x, y). Không có hình thì bỏ qua, luật đánh không phụ thuộc vào đây */
export function playVfx(name: string, x: number, y: number, o: VfxOpts = {}) {
  const A = VFX_ANIM[name];
  if (!A || (o.phu && fxLite)) {
    return null;
  }
  const v = o.v || 1;
  const l = o.l ?? vfxTime(name, v);
  const tone = o.tone || toneOf(o.el || 'trang');
  const [hi, lo] = typeof tone == 'string' ? [tone, tone] : tone;
  const S = {
    s: o.rad ? (o.rad * UNIT) / Math.max(4, A[3]) : o.s,
    sx: o.sx,
    sy: o.sy,
    r: o.r || 0,
    fx: o.fx,
    fy: o.fy,
    z: o.z || 0,
    d: o.d,
    a: 1,
    add: o.add,
    t: hi,
    t2: lo,
    ov: o.mul ? 0 : 1,
  };
  makeRoom();
  return addFx({
    l,
    vfx: o.phu ? 2 : 1,
    draw() {
      const px = o.at ? o.at.x : x;
      const py = o.at ? o.at.y + (o.dy || 0) : y;
      const fade = A[2] ? clamp((l - this.t) * 5, 0, 1) * clamp(this.t * 8, 0, 1) : 1;
      S.a = (o.a ?? 1) * fade;
      S.d = o.d ?? 101 + toPxY(py);
      const i = vfxIndex(name, this.t, v)!;
      drawSprite('v/' + name + '/' + (o.doi ? o.doi(i) : i), px, py, S);
      const k = 1 - this.t / l;
      if (o.glow && !fxLite) {
        gfx.glow(px, py, o.glow, hi, 0.4 * k * fade, o.z || 0);
      }
      if (o.light) {
        gfx.light(px, py, o.light, hi, k * fade);
      }
    },
  });
}

/** Vòng phù văn dưới chân lúc vận công; hai linh căn thì thêm vòng trong màu linh căn sau */
export function castCircle(p: Point, el: ElementId, el2?: ElementId, big = false) {
  const s = big ? 1.25 : 0.85;
  // nét vòng mảnh nên tô kiểu nhân: nét sáng ra đúng màu linh căn, không ngả trắng
  playVfx('phu_van', p.x, p.y + 2, {
    el,
    mul: true,
    s,
    v: 2.2,
    d: GROUND_D,
    at: p,
    dy: 2,
    phu: true,
    light: big ? 70 : 0,
    doi: BO_COT,
  });
  if (el2 && el2 != el) {
    playVfx('phu_van', p.x, p.y + 2, {
      el: el2,
      mul: true,
      s: s * 0.62,
      fx: 1,
      v: 2.6,
      d: GROUND_D + 1,
      at: p,
      dy: 2,
      phu: true,
      doi: BO_COT,
    });
  }
}

/** Chiêu cuối: chớp sáng nhẹ cả màn 0,1 giây (bỏ khi máy bật giảm chuyển động) */
export function screenFlash(c: string, a = 0.28) {
  if (reducedMotion) {
    return;
  }
  addFx({
    l: 0.1,
    draw() {
      const cx = (cam.sx + viewW / 2 - PAD_X) / UNIT;
      const cy = (cam.sy + viewH / 2 - PAD_Y) / UNIT;
      drawSprite('px', cx, cy, {
        sx: viewW / 4 + 2,
        sy: viewH / 4 + 2,
        t: c,
        a: a * (1 - this.t / 0.1),
        add: 1,
        d: DEPTH_TOP + 400,
      });
    },
  });
}

/** Đếm khung để tự bật Gọn trên máy yếu: đo 8 giây đầu khi đang chơi */
const meter = { t: 0, n: 0, done: false };

/** Trả về true nếu vừa đo xong và thấy chậm hơn 50 khung mỗi giây */
export function meterFrame(dt: number): boolean {
  if (meter.done || !game || game.mode === 'menu') {
    return false;
  }
  meter.t += dt;
  meter.n++;
  if (meter.t < 8) {
    return false;
  }
  meter.done = true;
  return meter.n / meter.t < 50;
}
