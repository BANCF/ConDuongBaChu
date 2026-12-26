// Tấm hình nhân vật đang chơi: ghép một lần khi vào game và mỗi khi đổi đồ, rồi đưa cho Phaser; kèm tấm viền sáng áo quý (T63) và ảnh nhỏ cho giao diện.
import { BODY_SHEET, IMAGES } from '../assets';
import { heroOutfit } from '../core/ngoai-hinh';
import type { BodyId } from '../types';
import {
  CH,
  CW,
  FOOT_X,
  FOOT_Y,
  HERO_FRAMES,
  HeroMaker,
  bounds,
  cut,
  newPix,
  outfitKey,
  toPix,
  wearDef,
  type Outfit,
  type Pix,
} from './ngoai-hinh';
import { shownNt } from '../core/ngoai-trang';
import { on } from '../core/events';
import { anhDung, anhMat, mauNet } from './anh-net';
import { crisp } from './got-net';
import { NT_LUNG_MOI } from './nt-lop';
import { quenNet } from './tam-net';
import { scene } from './view';

/** Ba ô cầm (tay không, vũ khí, vũ khí phụ), mỗi ô ba hướng nhìn */
const HOLDS = 3;
const DIRS = 3;

let maker: HeroMaker | null = null;
const bodies: Partial<Record<BodyId, Pix>> = {};

function readImage(img: HTMLImageElement): Pix {
  const c = document.createElement('canvas');
  c.width = img.width;
  c.height = img.height;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.drawImage(img, 0, 0);
  return toPix(g.getImageData(0, 0, c.width, c.height).data, c.width, c.height);
}

function heroMaker(): HeroMaker | null {
  if (!maker && BODY_SHEET.dang && IMAGES['than/do']) {
    maker = new HeroMaker(BODY_SHEET, (b) => (bodies[b] ??= readImage(IMAGES['than/' + b])), readImage(IMAGES['than/do']));
  }
  return maker;
}

const toImage = (p: Pix) =>
  new ImageData(new Uint8ClampedArray(p.d.buffer as ArrayBuffer, p.d.byteOffset, p.d.byteLength), p.w, p.h);

/** Bỏ món cánh vẽ bằng lớp mới ra khỏi tấm thân để không vẽ chồng hình cũ nhỏ trong do.png */
function stripNewWings(o: Outfit): Outfit {
  return o.wear.some((w) => NT_LUNG_MOI.has(w)) ? { ...o, wear: o.wear.filter((w) => !NT_LUNG_MOI.has(w)) } : o;
}

/** Tấm viền sáng quanh người (T63): nở mặt nạ thân 1 rồi 2 điểm ảnh, trừ thân; vẽ cộng màu phía sau */
export function makeRimPix(p: Pix): Pix {
  const { w, h, d } = p;
  const out = newPix(w, h);
  const ring1 = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    const row = y * w;
    for (let x = 0; x < w; x++) {
      const i = row + x;
      if (d[i]) {
        continue;
      }
      if ((x > 0 && d[i - 1]) || (x < w - 1 && d[i + 1]) || (y > 0 && d[i - w]) || (y < h - 1 && d[i + w])) {
        ring1[i] = 1;
        out.d[i] = ((235 << 24) | 0xffffff) >>> 0;
      }
    }
  }
  for (let y = 0; y < h; y++) {
    const row = y * w;
    for (let x = 0; x < w; x++) {
      const i = row + x;
      if (d[i] || ring1[i]) {
        continue;
      }
      if ((x > 0 && ring1[i - 1]) || (x < w - 1 && ring1[i + 1]) || (y > 0 && ring1[i - w]) || (y < h - 1 && ring1[i + w])) {
        out.d[i] = ((108 << 24) | 0xffffff) >>> 0;
      }
    }
  }
  return out;
}

/** Một tấm hình: 'n' của mình, 'nA' tới 'nL' của người chơi khác (O07A) */
interface Tam {
  key: string;
  sheet: HTMLCanvasElement;
  rim: HTMLCanvasElement;
  /** ô cầm nào đã ghép */
  xong: boolean[];
}
const tam: Record<string, Tam> = {};

/** Gom cả một ô cầm vào đây rồi đưa lên canvas một lượt, nhanh hơn đưa từng khung */
let gom: [Pix, Pix] | null = null;

function chep(vao: Pix, p: Pix, x0: number, y0: number): void {
  for (let y = 0; y < p.h; y++) {
    vao.d.set(p.d.subarray(y * p.w, (y + 1) * p.w), (y0 + y) * vao.w + x0);
  }
}

function ghep(mk: HeroMaker, t: Tam, o: Outfit, s: number): void {
  gom ??= [newPix(CW * HERO_FRAMES, CH * DIRS), newPix(CW * HERO_FRAMES, CH * DIRS)];
  const [than, vien] = gom;
  than.d.fill(0);
  vien.d.fill(0);
  const clean = stripNewWings(o);
  for (let r = 0; r < DIRS; r++) {
    for (let i = 0; i < HERO_FRAMES; i++) {
      // hai khung ngã chỉ vẽ một hướng
      if (i < 12 || !r) {
        const pix = crisp(mk.frame(clean, clean.hold[s], r, i));
        chep(than, pix, i * CW, r * CH);
        chep(vien, makeRimPix(pix), i * CW, r * CH);
      }
    }
  }
  t.sheet.getContext('2d')!.putImageData(toImage(than), 0, s * DIRS * CH);
  t.rim.getContext('2d')!.putImageData(toImage(vien), 0, s * DIRS * CH);
  t.xong[s] = true;
}

function addSheetFrames(tex: any, prefix: string): void {
  for (let y = 0; y < DIRS * HOLDS; y++) {
    for (let i = 0; i < HERO_FRAMES; i++) {
      const f = tex.add(`${prefix}/${Math.floor(y / DIRS)}/${y % DIRS}/${i}`, 0, i * CW, y * CH, CW, CH);
      f.customPivot = true;
      f.pivotX = FOOT_X / CW;
      f.pivotY = FOOT_Y / CH;
    }
  }
}

/** Gọi đầu mỗi khung hình: đồ, màu hay dáng đổi thì ghép lại tấm hình và tấm viền, không đổi thì thôi.
 *  khung: tấm nào ('h' của mình, 'hA'... của người khác). cam: chỉ ghép ô cầm này, để người lạ hiện ra không làm khựng hình. */
export function syncHero(khung = 'h', cam?: number): void {
  const o = heroOutfit();
  const k = outfitKey(o);
  const T = scene?.textures;
  const ten = 'n' + khung.slice(1);
  const rimTexKey = 'Yvg_' + ten;
  let t = tam[ten];
  const du = (q: Tam) => (cam === undefined ? q.xong.every(Boolean) : q.xong[cam]);
  if (!T || (t && k == t.key && du(t) && T.exists(ten) && T.exists(rimTexKey))) {
    return;
  }
  const mk = heroMaker();
  if (!mk) {
    return;
  }
  if (!t) {
    const sheet = document.createElement('canvas');
    sheet.width = CW * HERO_FRAMES;
    sheet.height = CH * DIRS * HOLDS;
    const rim = document.createElement('canvas');
    rim.width = sheet.width;
    rim.height = sheet.height;
    t = tam[ten] = { key: '', sheet, rim, xong: [] };
  }
  if (t.key != k) {
    t.key = k;
    t.xong = Array.from({ length: HOLDS }, () => false);
  }
  for (let s = 0; s < HOLDS; s++) {
    if (!t.xong[s] && (cam === undefined || cam === s)) {
      ghep(mk, t, o, s);
    }
  }
  if (T.exists(ten)) {
    T.get(ten).refresh();
    quenNet(ten);
  } else {
    addSheetFrames(T.addCanvas(ten, t.sheet), khung);
  }
  if (T.exists(rimTexKey)) {
    T.get(rimTexKey).refresh();
    quenNet(rimTexKey);
  } else {
    addSheetFrames(T.addCanvas(rimTexKey, t.rim), `Y/vg_${ten}`);
  }
}

export interface Portrait {
  url: string;
  w: number;
  h: number;
}

const shots = new Map<string, Portrait>();
on('hinhNet', () => shots.clear());

function toUrl(p: Pix): Portrait {
  const c = document.createElement('canvas');
  c.width = p.w;
  c.height = p.h;
  c.getContext('2d')!.putImageData(toImage(p), 0, 0);
  const net = mauNet(c, 0, 0, p.w, p.h, true);
  return { url: net ? net.toDataURL() + '#net' : c.toDataURL(), w: p.w, h: p.h };
}

const NONE: Portrait = { url: '', w: 1, h: 1 };

/** Ảnh đứng của một bộ ngoại hình, cắt sát người. hold: ô cầm; r: 0 nhìn xuống, 1 nhìn ngang, 2 nhìn lên */
export function standing(o: Outfit, hold = 0, r = 0, coCanhNt = false): Portrait {
  const k = `${outfitKey(o)}|${hold}|${r}|${coCanhNt ? shownNt('lung') : ''}`;
  let s = shots.get(k);
  if (!s) {
    const ve = anhDung(o, hold, r, coCanhNt);
    if (ve) {
      s = { url: ve.c.toDataURL() + '#net', w: ve.w, h: ve.h };
      shots.set(k, s);
      return s;
    }
    const mk = heroMaker();
    if (!mk) {
      return NONE;
    }
    const clean = stripNewWings(o);
    const f = crisp(mk.frame(clean, clean.hold[hold], r, 0));
    s = toUrl(cut(f, ...bounds(f)));
    if (shots.size > 120) {
      shots.clear();
    }
    shots.set(k, s);
  }
  return s;
}

export interface FrameCanvas {
  body: HTMLCanvasElement;
  rim: HTMLCanvasElement;
}

const frameCvs = new Map<string, FrameCanvas>();

/** Khung nhân vật nguyên cỡ 104x108 (chân ở 52, 84) kèm tấm viền sáng để vẽ trực tiếp lên canvas tủ ngoại trang */
export function heroFrameCanvas(o: Outfit, hold = 0, r = 0, i = 0): FrameCanvas | null {
  const k = `${outfitKey(o)}|${hold}|${r}|${i}`;
  const hit = frameCvs.get(k);
  if (hit) {
    return hit;
  }
  const mk = heroMaker();
  if (!mk) {
    return null;
  }
  const clean = stripNewWings(o);
  const pix = crisp(mk.frame(clean, clean.hold[hold], r, i));
  const rimPix = makeRimPix(pix);
  const toCv = (p: Pix) => {
    const c = document.createElement('canvas');
    c.width = p.w;
    c.height = p.h;
    c.getContext('2d')!.putImageData(toImage(p), 0, 0);
    return c;
  };
  const res = { body: toCv(pix), rim: toCv(rimPix) };
  if (frameCvs.size > 160) {
    frameCvs.clear();
  }
  frameCvs.set(k, res);
  return res;
}

/** Ảnh ô vuông từ đầu tới ngang người, cho thẻ nhân vật và ô chọn xuất thân */
export function bust(o: Outfit, w = 22, h = 24): Portrait {
  const k = `${outfitKey(o)}|mat|${w}|${h}`;
  let s = shots.get(k);
  if (!s) {
    const ve = anhMat(o, w, h);
    if (ve) {
      s = { url: ve.toDataURL() + '#net', w, h };
      shots.set(k, s);
      return s;
    }
    const mk = heroMaker();
    if (!mk) {
      return NONE;
    }
    // ảnh thẻ chỉ lấy đầu và vai, món đeo lưng làm lệch khung nên bỏ ra
    const bare = { ...o, wear: o.wear.filter((w) => wearDef(w)?.cho != 'lung') };
    const f = crisp(mk.frame(bare, o.hold[0], 0, 0));
    const out = newPix(w, h);
    const [x, y, bw] = bounds(f);
    const src = cut(f, Math.max(0, Math.round(x + bw / 2 - w / 2)), Math.max(0, y - 1), w, h);
    out.d.set(src.d);
    s = toUrl(out);
    shots.set(k, s);
  }
  return s;
}

/** Ảnh của nhân vật đang chơi theo tên khung h/<ô cầm>/<hướng>/0 */
export function heroShot(f: string): Portrait {
  const [, hold, r] = f.split('/');
  return standing(heroOutfit(), +hold, +r, true);
}
