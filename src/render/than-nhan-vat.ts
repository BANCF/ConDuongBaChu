// Tấm hình nhân vật đang chơi: ghép một lần khi vào game và mỗi khi đổi đồ, rồi đưa cho Phaser; kèm ảnh nhỏ cho giao diện.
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
import { crisp } from './got-net';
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

/** Một tấm hình: 'n' của mình, 'nA' tới 'nL' của người chơi khác (O07A) */
interface Tam {
  key: string;
  sheet: HTMLCanvasElement;
  /** ô cầm nào đã ghép */
  xong: boolean[];
}
const tam: Record<string, Tam> = {};

function ghep(mk: HeroMaker, t: Tam, o: Outfit, s: number): void {
  const g = t.sheet.getContext('2d')!;
  g.clearRect(0, s * DIRS * CH, t.sheet.width, DIRS * CH);
  for (let r = 0; r < DIRS; r++) {
    for (let i = 0; i < HERO_FRAMES; i++) {
      // hai khung ngã chỉ vẽ một hướng
      if (i < 12 || !r) {
        g.putImageData(toImage(crisp(mk.frame(o, o.hold[s], r, i))), i * CW, (s * DIRS + r) * CH);
      }
    }
  }
  t.xong[s] = true;
}

/** Gọi đầu mỗi khung hình: đồ, màu hay dáng đổi thì ghép lại tấm hình, không đổi thì thôi.
 *  khung: tấm nào ('h' của mình, 'hA'... của người khác). cam: chỉ ghép ô cầm này, để người lạ hiện ra không làm khựng hình. */
export function syncHero(khung = 'h', cam?: number): void {
  const o = heroOutfit();
  const k = outfitKey(o);
  const T = scene?.textures;
  const ten = 'n' + khung.slice(1);
  let t = tam[ten];
  const du = (q: Tam) => (cam === undefined ? q.xong.every(Boolean) : q.xong[cam]);
  if (!T || (t && k == t.key && du(t) && T.exists(ten))) {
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
    t = tam[ten] = { key: '', sheet, xong: [] };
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
    return;
  }
  const c = T.addCanvas(ten, t.sheet);
  for (let y = 0; y < DIRS * HOLDS; y++) {
    for (let i = 0; i < HERO_FRAMES; i++) {
      const f = c.add(`${khung}/${Math.floor(y / DIRS)}/${y % DIRS}/${i}`, 0, i * CW, y * CH, CW, CH);
      f.customPivot = true;
      f.pivotX = FOOT_X / CW;
      f.pivotY = FOOT_Y / CH;
    }
  }
}

export interface Portrait {
  url: string;
  w: number;
  h: number;
}

const shots = new Map<string, Portrait>();

function toUrl(p: Pix): Portrait {
  const c = document.createElement('canvas');
  c.width = p.w;
  c.height = p.h;
  c.getContext('2d')!.putImageData(toImage(p), 0, 0);
  return { url: c.toDataURL(), w: p.w, h: p.h };
}

const NONE: Portrait = { url: '', w: 1, h: 1 };

/** Ảnh đứng của một bộ ngoại hình, cắt sát người. hold: ô cầm; r: 0 nhìn xuống, 1 nhìn ngang, 2 nhìn lên */
export function standing(o: Outfit, hold = 0, r = 0): Portrait {
  const k = `${outfitKey(o)}|${hold}|${r}`;
  let s = shots.get(k);
  if (!s) {
    const mk = heroMaker();
    if (!mk) {
      return NONE;
    }
    const f = crisp(mk.frame(o, o.hold[hold], r, 0));
    s = toUrl(cut(f, ...bounds(f)));
    if (shots.size > 120) {
      shots.clear();
    }
    shots.set(k, s);
  }
  return s;
}

/** Ảnh ô vuông từ đầu tới ngang người, cho thẻ nhân vật và ô chọn xuất thân */
export function bust(o: Outfit, w = 22, h = 24): Portrait {
  const k = `${outfitKey(o)}|mat|${w}|${h}`;
  let s = shots.get(k);
  if (!s) {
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
  return standing(heroOutfit(), +hold, +r);
}
