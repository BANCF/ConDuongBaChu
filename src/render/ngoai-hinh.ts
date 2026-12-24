// Ghép hình nhân vật từ thân, màu đã chọn và đồ đang mặc (T13, docs/29). Hàm thuần trên mảng điểm ảnh, không gọi Phaser hay trình duyệt.
import { BODIES, LINING, PIXEL_GROUP, WEAR, type PixelGroup, type WearDef } from '../data/ngoai-hinh';
import { NGOAI_TRANG } from '../data/ngoai-trang';
import type { BodyId, Look } from '../types';

/** Cách mặc của một món lên người: khóa là trường look của trang bị, hoặc mã ngoại trang (T42) */
export const wearDef = (k: string): WearDef | undefined => WEAR[k] ?? NGOAI_TRANG[k]?.mac;

/** Khung nhân vật trong game: 104x108, chân đứng ở (52, 84). Thân 64x64 đặt ở (20, 24). */
export const CW = 104;
export const CH = 108;
export const FOOT_X = 52;
export const FOOT_Y = 84;
const DX = 20;
const DY = 24;
const B = 64;
/** Đứng, bốn khung chạy, bốn khung đánh, trúng đòn, hai khung niệm chú, hai khung ngã */
export const HERO_FRAMES = 14;

/** Ảnh dạng mảng 32 bit, 0 là trong suốt */
export interface Pix {
  w: number;
  h: number;
  d: Uint32Array;
}

/** [cột thân, lớp (0 không, 1 dưới thân, 2 trên thân), góc, x tay, y tay, x cầm, y cầm, cỡ] */
type Grip = number[];

/** hinh/than/than.json, do cong-cu/hinh/xuat_than.py ghi ra */
export interface BodySheet {
  dang: Record<
    BodyId,
    { n: number; mau: Record<string, string[]>; tay: Record<string, Grip[][]>; dau: ([number, number] | null)[][] }
  >;
  /** x, y, rộng, cao; món đeo lưng có thêm số dòng từ mép trên tới điểm vai */
  do: Record<string, number[]>;
}

/** Kiểu cầm: tay không hoặc một loại vũ khí kèm tên hình trong hinh/than/do.png */
export interface Hold {
  kind: string;
  art: string;
  /** quyền sáo: không có hình cầm, chỉ nhuộm bàn tay */
  look?: string;
}

export interface Outfit {
  look: Look;
  /** trường look của các món đang mặc, trừ vũ khí */
  wear: string[];
  /** ô 0 là tay không, ô 1 và 2 là hai món vũ khí */
  hold: Hold[];
}

export const outfitKey = (o: Outfit): string =>
  [
    o.look.body,
    o.look.hair,
    o.look.cloth,
    o.look.skin,
    o.wear.join(','),
    o.hold.map((h) => `${h.kind}:${h.art}${h.look ?? ''}`).join(','),
  ].join('|');

export const newPix = (w: number, h: number): Pix => ({ w, h, d: new Uint32Array(w * h) });

/** Mảng byte RGBA thành ảnh 32 bit; điểm trong suốt đưa hết về 0 */
export function toPix(rgba: Uint8ClampedArray | Uint8Array, w: number, h: number): Pix {
  const p = newPix(w, h);
  for (let i = 0, j = 0; i < p.d.length; i++, j += 4) {
    p.d[i] = rgba[j + 3] ? ((255 << 24) | (rgba[j + 2] << 16) | (rgba[j + 1] << 8) | rgba[j]) >>> 0 : 0;
  }
  return p;
}

export function cut(s: Pix, x: number, y: number, w: number, h: number): Pix {
  const o = newPix(w, h);
  for (let j = 0; j < h; j++) {
    o.d.set(s.d.subarray((y + j) * s.w + x, (y + j) * s.w + x + w), j * w);
  }
  return o;
}

const rgb = (hex: string) => {
  const n = parseInt(hex.replace('#', ''), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
};
const pack = (r: number, g: number, b: number) => ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
const lum = (c: number) => 0.299 * (c & 255) + 0.587 * ((c >> 8) & 255) + 0.114 * ((c >> 16) & 255);

/** n bậc màu chia đều dọc dải */
export function ramp(cols: string[], n: number): number[] {
  const p = cols.map(rgb);
  return Array.from({ length: n }, (_, i) => {
    const u = n == 1 ? (p.length - 1) / 2 : (i / (n - 1)) * (p.length - 1);
    const a = p[Math.floor(u)];
    const b = p[Math.min(p.length - 1, Math.floor(u) + 1)];
    const f = u - Math.floor(u);
    return pack(...(a.map((v, k) => Math.round(v * (1 - f) + b[k] * f)) as [number, number, number]));
  });
}

// ---- xoay vũ khí kiểu rotsprite, cho ra đúng từng điểm ảnh với hàm rot() trong cong-cu/hinh/chung.py

/** Phóng đôi giữ nét chéo (scale2x), mép ảnh cuốn vòng như bản Python */
function twice({ w, h, d }: Pix): Pix {
  const o = newPix(w * 2, h * 2);
  for (let y = 0; y < h; y++) {
    const up = ((y + h - 1) % h) * w;
    const dn = ((y + 1) % h) * w;
    for (let x = 0; x < w; x++) {
      const e = d[y * w + x];
      const A = d[up + x];
      const D = d[dn + x];
      const l = d[y * w + ((x + w - 1) % w)];
      const r = d[y * w + ((x + 1) % w)];
      const i = y * 2 * o.w + x * 2;
      o.d[i] = l == A && l != D && A != r ? A : e;
      o.d[i + 1] = A == r && A != l && r != D ? r : e;
      o.d[i + o.w] = D == l && D != r && l != A ? l : e;
      o.d[i + o.w + 1] = r == D && r != A && D != l ? r : e;
    }
  }
  return o;
}

/** Làm tròn nửa về số chẵn, như round() của Python */
export function even(v: number): number {
  const f = Math.floor(v);
  const q = v - f;
  return q > 0.5 || (q == 0.5 && f % 2 != 0) ? f + 1 : f;
}

const fix = (v: number) => Math.floor(v * 65536 + 0.5);
const r15 = (v: number) => Math.round(v * 1e15) / 1e15;

/** Xoay deg độ theo chiều kim đồng hồ, khung nới vừa ảnh, lấy điểm gần nhất (cách tính của Pillow) */
function turn(s: Pix, deg: number): Pix {
  const q = (((-deg % 360) + 360) % 360) as number;
  const { w, h } = s;
  if (q % 90 == 0) {
    const flat = q % 180 == 0;
    const o = newPix(flat ? w : h, flat ? h : w);
    for (let y = 0; y < o.h; y++) {
      for (let x = 0; x < o.w; x++) {
        const [sx, sy] = q == 0 ? [x, y] : q == 180 ? [w - 1 - x, h - 1 - y] : q == 90 ? [w - 1 - y, x] : [y, h - 1 - x];
        o.d[y * o.w + x] = s.d[sy * w + sx];
      }
    }
    return o;
  }
  const t = (-q * Math.PI) / 180;
  const a = r15(Math.cos(t));
  const b = r15(Math.sin(t));
  const d = r15(-Math.sin(t));
  const e = a;
  let c = a * (-w / 2) + b * (-h / 2) + w / 2;
  let f = d * (-w / 2) + e * (-h / 2) + h / 2;
  const xs = [0, w, w, 0].map((x, i) => a * x + b * [0, 0, h, h][i] + c);
  const ys = [0, w, w, 0].map((x, i) => d * x + e * [0, 0, h, h][i] + f);
  const nw = Math.ceil(Math.max(...xs)) - Math.floor(Math.min(...xs));
  const nh = Math.ceil(Math.max(...ys)) - Math.floor(Math.min(...ys));
  const mx = -(nw - w) / 2;
  const my = -(nh - h) / 2;
  [c, f] = [a * mx + b * my + c, d * mx + e * my + f];
  const o = newPix(nw, nh);
  const [A, B2, D, E] = [fix(a), fix(b), fix(d), fix(e)];
  let X0 = fix(c + a * 0.5 + b * 0.5);
  let Y0 = fix(f + d * 0.5 + e * 0.5);
  for (let y = 0; y < nh; y++) {
    let X = X0;
    let Y = Y0;
    for (let x = 0; x < nw; x++) {
      const sx = X >> 16;
      const sy = Y >> 16;
      if (sx >= 0 && sx < w && sy >= 0 && sy < h) {
        o.d[y * nw + x] = s.d[sy * w + sx];
      }
      X += A;
      Y += D;
    }
    X0 += B2;
    Y0 += E;
  }
  return o;
}

/** Vị trí lấy điểm khi thu ảnh n về m; cộng dồn từng bước như Pillow để sai số làm tròn cũng giống */
const picks = (n: number, m: number): number[] => {
  const st = n / m;
  let v = st * 0.5;
  return Array.from({ length: m }, () => {
    const r = Math.floor(v);
    v += st;
    return Math.min(n - 1, r);
  });
};

function shrink(s: Pix, w: number, h: number): Pix {
  const o = newPix(w, h);
  const xs = picks(s.w, w);
  picks(s.h, h).forEach((sy, y) => xs.forEach((sx, x) => (o.d[y * w + x] = s.d[sy * s.w + sx])));
  return o;
}

export function rotSprite(s: Pix, deg: number, sc = 1): Pix {
  const b = turn(twice(twice(s)), deg);
  return shrink(b, Math.max(1, even((b.w * sc) / 4)), Math.max(1, even((b.h * sc) / 4)));
}

/** Dán b lên a tại (x, y), phần ra ngoài thì cắt */
export function lay(a: Pix, b: Pix, x: number, y: number) {
  for (let j = Math.max(0, -y); j < b.h && y + j < a.h; j++) {
    for (let i = Math.max(0, -x); i < b.w && x + i < a.w; i++) {
      const c = b.d[j * b.w + i];
      if (c) {
        a.d[(y + j) * a.w + x + i] = c;
      }
    }
  }
}

/** Bộ ghép: giữ hình thân, hình đồ và các góc xoay đã tính để lần sau khỏi tính lại */
export class HeroMaker {
  private turns = new Map<string, Pix>();
  private luts = new Map<string, Uint32Array>();

  constructor(
    private sheet: BodySheet,
    /** ảnh hinh/than/<dáng>.png */
    private body: (b: BodyId) => Pix,
    private items: Pix,
  ) {}

  /** Hình một món trong do.png */
  item(name: string): Pix | null {
    const a = this.sheet.do[name];
    return a ? cut(this.items, a[0], a[1], a[2], a[3]) : null;
  }

  private turned(art: string, deg: number, sc: number): Pix | null {
    const key = `${art}|${deg}|${sc}`;
    let r = this.turns.get(key);
    if (!r) {
      const src = this.item(art);
      if (!src) {
        return null;
      }
      r = rotSprite(src, deg, sc);
      this.turns.set(key, r);
    }
    return r;
  }

  /** Bảng đổi màu [nhóm * 64 + thứ tự màu] của một bộ áo quần, 0 là giữ nguyên */
  private lut(o: Outfit): Uint32Array {
    const key = [o.look.body, o.look.hair, o.look.cloth, o.look.skin, ...o.wear].join('|');
    const old = this.luts.get(key);
    if (old) {
      return old;
    }
    const t = new Uint32Array(16 * 64);
    const img = this.body(o.look.body);
    const half = img.h / 2;
    // màu gốc của từng thứ tự trong nhóm
    const src = new Uint32Array(16 * 64);
    for (let i = 0; i < half * img.w; i++) {
      const m = img.d[half * img.w + i];
      if (m) {
        src[(m & 15) * 64 + ((m >> 8) & 63)] = img.d[i];
      }
    }
    const mau = this.sheet.dang[o.look.body].mau;
    const pick: [number, number][] = [
      [PIXEL_GROUP.toc, o.look.hair],
      [PIXEL_GROUP.ao, o.look.cloth],
      [PIXEL_GROUP.phu, o.look.cloth],
      [PIXEL_GROUP.da, o.look.skin],
      [PIXEL_GROUP.tay, o.look.skin],
    ];
    for (const [g, i] of pick) {
      const s = i > 0 ? mau[g == PIXEL_GROUP.tay ? PIXEL_GROUP.da : g]?.[i] : undefined;
      for (let k = 0; s && k * 6 < s.length; k++) {
        t[g * 64 + k] = pack(...(rgb(s.slice(k * 6, k * 6 + 6)) as [number, number, number]));
      }
    }
    const dye = (g: PixelGroup, cols: string[]) => {
      const at = PIXEL_GROUP[g] * 64;
      const ids = Array.from({ length: 64 }, (_, k) => k)
        .filter((k) => src[at + k])
        .sort((a, b) => lum(src[at + a]) - lum(src[at + b]));
      const r = ramp(cols, ids.length);
      ids.forEach((k, n) => (t[at + k] = r[n]));
    };
    const worn = o.wear.flatMap((w) => Object.entries(wearDef(w)?.mau ?? {}) as [PixelGroup, string[]][]);
    if (o.look.cloth || worn.some(([g]) => g == 'ao')) {
      dye('lot', LINING);
    }
    worn.forEach(([g, cols]) => dye(g, cols));
    if (this.luts.size > 64) {
      this.luts.clear();
    }
    this.luts.set(key, t);
    return t;
  }

  /** Vẽ một khung vào out (104x108, đã xóa trắng) */
  frame(set: Outfit, hold: Hold, r: number, i: number, out: Pix = newPix(CW, CH)): Pix {
    const o = hold.look ? { ...set, wear: [...set.wear, hold.look] } : set;
    const { body } = o.look;
    const def = this.sheet.dang[body];
    const kind = hold.kind == 'kiem' && hold.art == 'sword' && def.tay.kiem0 ? 'kiem0' : hold.kind;
    const g = (def.tay[kind] ?? def.tay.quyen)[r][i];
    const col = g[0];
    const drawArm = (over: boolean) => {
      if (!hold.art || !g[1] || (g[1] == 2) != over) {
        return;
      }
      const [, , ang, hx, hy, gx, gy, sc] = g;
      const im = this.turned(hold.art, ang + 45, sc);
      if (!im) {
        return;
      }
      const t = ((ang + 45) * Math.PI) / 180;
      const ax = (gx - 16) * sc;
      const ay = (gy - 16) * sc;
      lay(
        out,
        im,
        even(DX + hx - (im.w / 2 + ax * Math.cos(t) - ay * Math.sin(t))),
        even(DY + hy - (im.h / 2 + ax * Math.sin(t) + ay * Math.cos(t))),
      );
    };
    const back = i < 5 || (i > 8 && i < 12);
    // khung đánh gốc của hiệp khách đã vẽ sẵn thanh kiếm đầu tiên trong tay
    const drawn = kind == 'kiem0' && !back;
    // nhìn trước và nhìn ngang thì món đeo lưng nằm sau người, nhìn từ sau thì đè lên lưng (T42)
    if (r < 2) {
      this.drawBack(o, r, i, col, out);
    }
    drawArm(false);
    this.drawBody(o, r, col, out);
    if (back) {
      drawArm(true);
    }
    if (r == 2) {
      this.drawBack(o, r, i, col, out);
    }
    this.drawWorn(o, r, col, out, i > 11);
    if (!back && !drawn) {
      drawArm(true);
    }
    return out;
  }

  private drawBody(o: Outfit, r: number, col: number, out: Pix) {
    const img = this.body(o.look.body);
    const t = this.lut(o);
    const half = (img.h / 2) * img.w;
    const ring = o.wear.map((w) => wearDef(w)?.vong).find(Boolean);
    const hand: number[] = [];
    for (let y = 0; y < B; y++) {
      for (let x = 0; x < B; x++) {
        const p = (r * B + y) * img.w + col * B + x;
        const c = img.d[p];
        if (!c) {
          continue;
        }
        const m = img.d[half + p];
        const at = (DY + y) * CW + DX + x;
        out.d[at] = (m && t[(m & 15) * 64 + ((m >> 8) & 63)]) || c;
        if (ring && (m & 15) == PIXEL_GROUP.tay) {
          hand.push(at);
        }
      }
    }
    if (ring && hand.length) {
      this.drawRing(out, hand, ring);
    }
  }

  /** Hộ oản: viền quanh bàn tay, chỉ tô lên điểm ảnh của người nên không lem ra ngoài */
  private drawRing(out: Pix, hand: number[], [dark, light]: [string, string]) {
    const own = new Set(hand);
    const cols = [pack(...(rgb(dark) as [number, number, number])), pack(...(rgb(light) as [number, number, number]))];
    const next = new Set<number>();
    for (const p of hand) {
      for (const q of [p - CW, p - CW - 1, p - CW + 1, p - 1, p + 1]) {
        if (!own.has(q) && out.d[q]) {
          next.add(q);
        }
      }
    }
    for (const q of next) {
      out.d[q] = cols[(Math.floor(q / CW) + q) % 2];
    }
  }

  /** Món đeo sau lưng: đứng yên thì khép, chạy hay ra đòn thì xòe; nằm ngã thì bỏ */
  private drawBack(o: Outfit, r: number, i: number, col: number, out: Pix, over = '') {
    const d = o.wear.map(wearDef).find((w) => w?.cho == 'lung');
    const head = d && i < 12 && this.sheet.dang[o.look.body].dau[r][col];
    if (!head) {
      return;
    }
    const open = i > 0 && i < 10 ? 'x' : '';
    const name = [`${d.do}/${r}${open}${over}`, `${d.do}/${r}${over}`].find((k) => this.sheet.do[k]);
    const im = name && this.item(name);
    if (im) {
      // chạy thì cánh nhấp nhô theo bước
      lay(out, im, DX + head[0] - im.w / 2, DY + head[1] + 16 - this.sheet.do[name][4] + (open && i < 5 ? i % 2 : 0));
    }
  }

  /** Vai giáp, đồ treo hông, mặt nạ, mũ */
  private drawWorn(o: Outfit, r: number, col: number, out: Pix, down: boolean) {
    const head = this.sheet.dang[o.look.body].dau[r][col];
    if (!head) {
      return;
    }
    const [hx, hy] = [DX + head[0], DY + head[1]];
    if (!down) {
      this.drawBack(o, r, 0, col, out, 't');
    }
    const put = (name: string, x: number, y: number) => {
      const im = this.item(`${name}/${r}`) ?? this.item(`${name}/0`);
      if (im) {
        lay(out, im, Math.round(x - im.w / 2), y - im.h);
      }
      return im;
    };
    const at = (cho: string) => o.wear.map(wearDef).filter((d) => d?.cho == cho && d.do);
    if (!down) {
      for (const d of at('vai')) {
        put(d.do!, hx, hy + 20);
      }
      // hai món treo hai bên hông; nhìn ngang thì cùng một bên, lệch nhau một chút
      at('hong').forEach((d, k) => put(d.do!, hx + (r == 1 ? [-3, 3][k] : [-6, 6][k]) * (r == 2 ? -1 : 1), hy + 31));
    }
    for (const d of at('mat')) {
      put(d.do!, hx + [7, -4, -7][r], hy + 9);
    }
    for (const d of at('dau')) {
      const im = this.item(`${d.do}/${r}`);
      if (!im) {
        continue;
      }
      const x0 = Math.round(hx - im.w / 2);
      // đầu trọc không có búi tóc nên trán nằm cao hơn, đồ cài phải nhích lên theo
      const y0 = hy + d.y! - im.h - (d.cai && !hasHair(o.look.body) ? 4 : 0);
      if (!d.cai) {
        this.trimHair(o, r, col, out, im, x0, y0);
      }
      lay(out, im, x0, y0);
    }
  }

  /** Búi tóc, đồ cài đầu nhô lên khỏi mũ thì cất vào trong mũ; tay áo giơ cao thì để nguyên */
  private trimHair(o: Outfit, r: number, col: number, out: Pix, hat: Pix, x0: number, y0: number) {
    const img = this.body(o.look.body);
    const half = (img.h / 2) * img.w;
    for (let i = 0; i < hat.w; i++) {
      let top = 0;
      while (top < hat.h && !hat.d[top * hat.w + i]) {
        top++;
      }
      const x = x0 + i - DX;
      for (let y = Math.max(0, y0 + top - DY - 12); y < y0 + top - DY && x >= 0 && x < B; y++) {
        const g = img.d[half + (r * B + y) * img.w + col * B + x] & 15;
        if (!g || g == PIXEL_GROUP.toc || g == PIXEL_GROUP.da) {
          out.d[(DY + y) * CW + DX + x] = 0;
        }
      }
    }
  }
}

/** Khung bao phần có hình */
export function bounds(p: Pix): [number, number, number, number] {
  let [x0, y0, x1, y1] = [p.w, p.h, 0, 0];
  for (let y = 0; y < p.h; y++) {
    for (let x = 0; x < p.w; x++) {
      if (p.d[y * p.w + x]) {
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x + 1);
        y0 = Math.min(y0, y);
        y1 = y + 1;
      }
    }
  }
  return x1 ? [x0, y0, x1 - x0, y1 - y0] : [0, 0, 1, 1];
}

/** Dáng có tóc để đổi màu không */
export const hasHair = (b: BodyId) => !BODIES[b].troc;
