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
import { DEPTH_TOP, OAnh, PAD_X, PAD_Y, UNIT, cam, drawSprite, gfx, net, toPxY, viewH, viewW } from '../render/view';

/** Thứ tự vẽ cho hình nằm sát nền: trên đất, dưới người và quái */
export const GROUND_D = 14;

/** Chế độ Gọn: bỏ các lớp phụ (vòng phù văn, khói, quầng sáng) cho máy yếu */
export let fxLite = false;

export function setFxLite(v: boolean) {
  fxLite = v;
  net.datGon(v);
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
  let didHat = false;
  const seed = ((Math.round(x * 7) * 31 + Math.round(y * 11) * 17) & 1023) / 1024;
  return addFx({
    l,
    vfx: o.phu ? 2 : 1,
    draw() {
      const px = o.at ? o.at.x : x;
      const py = o.at ? o.at.y + (o.dy || 0) : y;
      const fade = A[2] ? clamp((l - this.t) * 5, 0, 1) * clamp(this.t * 8, 0, 1) : 1;
      const k = 1 - this.t / l;
      if (net.bat()) {
        const age = A[2] ? ((this.t * v) / Math.max(0.12, vfxTime(name))) % 1 : clamp(this.t / Math.max(0.01, l), 0, 1);
        const rad = o.rad ?? (A[3] * (o.s ?? 1)) / UNIT;
        const ok = net.veVfx(name, px, py, rad, age, {
          el: o.el ?? hi,
          el2: hi !== lo ? lo : undefined,
          alpha: (o.a ?? 1) * fade,
          rot: o.r || 0,
          z: o.z || 0,
          sx: o.sx,
          sy: o.sy,
          fx: !!o.fx,
          fy: !!o.fy,
          seed,
        });
        if (ok) {
          if (!didHat && !o.phu && rad >= 16) {
            didHat = true;
            net.hat({
              x: px,
              y: py,
              el: o.el ?? hi,
              soLuong: Math.min(12, Math.max(4, Math.round(rad * 0.2))),
              tocDo: 70 + rad * 1.6,
              co: Math.max(3, rad * 0.12),
              doi: 0.36,
              alpha: (o.a ?? 1) * 0.85,
            });
          }
          if (o.light) {
            gfx.light(px, py, o.light, hi, k * fade);
          }
          return;
        }
      }
      S.a = (o.a ?? 1) * fade;
      S.d = o.d ?? 101 + toPxY(py);
      const i = vfxIndex(name, this.t, v)!;
      drawSprite('v/' + name + '/' + (o.doi ? o.doi(i) : i), px, py, S);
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
/** Chiêu cuối và thần thông: cảnh tối xuống một nhịp cho chiêu nổi rực, tự sáng lại */
export function haSangCanh(l: number, muc = 1) {
  addFx({
    l,
    phu: true,
    draw() {
      net.haSang(muc);
    },
  });
}

export function castCircle(p: Point, el: ElementId, el2?: ElementId, big = false) {
  if (net.bat() && !fxLite) {
    if (big) {
      haSangCanh(1.3);
    }
    const l = big ? 0.52 : 0.38;
    const rad = big ? 36 : 24;
    addFx({
      l,
      lay: 0,
      vfx: 2,
      draw() {
        const age = clamp(this.t / l, 0, 1);
        net.tran(p.x, p.y + 2, rad, age, { el, alpha: big ? 0.65 : 0.48 });
        if (el2 && el2 !== el) {
          net.tran(p.x, p.y + 2, rad * 0.6, age, { el: el2, alpha: big ? 0.55 : 0.4, seed: 0.37 });
        }
        // khí bốc quanh chân lúc vận công; chiêu cuối thì linh khí tụ xoáy dưới chân, nhạt để không che người
        net.chung('hao', p.x, p.y + 4, big ? 32 : 24, age * 0.9, {
          el,
          alpha: 0.95 * Math.sin(Math.min(1, age * 1.25) * Math.PI),
        });
        if (big) {
          net.chung('tu', p.x, p.y, 32, age, { el: el2 ?? el, alpha: 0.42 });
          gfx.light(p.x, p.y, 65, toneOf(el), 0.8 * (1 - age));
        }
      },
    });
    return;
  }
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
    l: 0.12,
    draw() {
      const cx = (cam.sx + viewW / 2 - PAD_X) / UNIT;
      const cy = (cam.sy + viewH / 2 - PAD_Y) / UNIT;
      const k = this.t / 0.12;
      if (net.bat()) {
        // Sóng sáng mở nhẹ từ tâm màn hình, tránh trắng xóa toàn cảnh
        net.song(cx, cy, Math.max(viewW, viewH) * 0.42, k, { el: c, det: viewH / Math.max(1, viewW), alpha: a * 0.75 });
        return;
      }
      drawSprite('px', cx, cy, {
        sx: viewW / 4 + 2,
        sy: viewH / 4 + 2,
        t: c,
        a: a * (1 - k),
        add: 1,
        d: DEPTH_TOP + 400,
      });
    },
  });
}

/** Đếm khung để tự giảm tải trên máy yếu (T103, docs/110) */
const meter = { cho: 0, t: 0, n: 0, dem: 0, lan: 0, done: false };
/** Vừa vào, vừa đổi khu thì còn nạp hình: bỏ bấy nhiêu giây rồi mới đo */
const DO_CHO = 5;
/** Mỗi lượt đo bấy nhiêu giây; hai lượt liền cùng kết quả thì mới tin */
const DO_LUOT = 6;
/** Dưới mức này là chậm. Lớp nét cao tự hạ độ phân giải trước khi tới đây (render/net/toa-do.ts) */
export const DO_CHAM = 42;

/** Đo lại từ đầu */
export function doLai(): void {
  Object.assign(meter, { cho: 0, t: 0, n: 0, dem: 0, lan: 0, done: false });
}

/** Hai lượt liền chậm thì trả về lần chậm thứ mấy (1, 2), không thì 0. Hai lượt liền mượt hay đã hạ hai lần thì thôi đo. */
export function meterFrame(dt: number): number {
  if (meter.done || !game || game.mode === 'menu') {
    return 0;
  }
  if (game.travel?.fade || game.travel?.loading) {
    meter.cho = meter.t = meter.n = 0;
    return 0;
  }
  if (meter.cho < DO_CHO) {
    meter.cho += dt;
    return 0;
  }
  meter.t += dt;
  meter.n++;
  if (meter.t < DO_LUOT) {
    return 0;
  }
  const cham = meter.n / meter.t < DO_CHAM;
  meter.t = meter.n = 0;
  meter.dem = cham ? Math.max(0, meter.dem) + 1 : Math.min(0, meter.dem) - 1;
  if (Math.abs(meter.dem) < 2) {
    return 0;
  }
  meter.dem = 0;
  if (!cham) {
    meter.done = true;
    return 0;
  }
  meter.lan++;
  meter.done = meter.lan > 1;
  return meter.lan;
}
