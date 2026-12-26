// Tấm thân nhân vật nét cao (T66, docs/72): nạp tranh theo dáng, nhuộm tóc, áo, viền theo lựa chọn và đồ đang mặc, đưa vào Phaser.
// Khung N/<hướng>/<dáng> là của mình, NA/... tới NL/... là của người chơi khác. C/<cánh> và V/<đồ> là cánh và binh khí cầm tay.
import { IMAGES, taiHinh } from '../assets';
import { emit } from '../core/events';
import { heroOutfit } from '../core/ngoai-hinh';
import { build, game } from '../core/state';
import { HINH_NET } from '../data/hinh-net';
import { CLOTH_COLORS, HAIR_COLORS, SKIN_COLORS } from '../data/ngoai-hinh';
import { CAM, CANH, CANH_O, NGUOI, NGUOI_NET, type NguoiDef } from '../data/nguoi-net';
import type { BodyId, WeaponId } from '../types';
import { outfitKey, wearDef, type Outfit } from './ngoai-hinh';
import { dangNet, scene } from './view';

type Mau = [number, number, number];
const LINEAR = 0;

const tranh: Partial<Record<BodyId, HTMLImageElement>> = {};
const dangTai = new Set<string>();

function tai(ten: string, file: string, xong: (i: HTMLImageElement) => void): void {
  if (dangTai.has(ten)) {
    return;
  }
  dangTai.add(ten);
  taiHinh(file)
    .then(xong)
    .catch(() => setTimeout(() => dangTai.delete(ten), 15000));
}

const so = (hex: string): Mau => {
  const n = parseInt(hex.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
};
const tron = (a: Mau, b: Mau, k: number): Mau => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

/** Dải màu 256 bậc từ tối tới sáng: một màu thì tự suy ra bóng (màu ấy nằm ở chỗ sáng), nhiều màu thì trải đều */
function dai(cols: string[]): Float32Array {
  const m = cols.map(so);
  const toi: Mau = [14, 10, 34];
  const g: Mau[] =
    m.length > 1 ? m : [tron(m[0], toi, 0.9), tron(m[0], toi, 0.62), tron(m[0], toi, 0.26), tron(m[0], [255, 255, 255], 0.12)];
  const t = new Float32Array(768);
  for (let i = 0; i < 256; i++) {
    // nét viền và nếp gấp phải xuống hẳn màu tối, không thì áo sáng làm viền quanh mặt cũng sáng theo
    const u = Math.min(0.9999, i / 236) ** 1.7 * (g.length - 1);
    const k = Math.floor(u);
    t.set(tron(g[k], g[k + 1], u - k), i * 3);
  }
  return t;
}

const kep = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/**
 * Tranh tô theo mã: tóc (0.3, 1, 0.3), áo (0.3, 0.3, 1), viền (1, 0.3, 0.3) nhân độ sáng. Gỡ từng điểm ra phần của ba mã
 * (điểm ở ranh giới là pha của hai mã), rồi thay mỗi phần bằng dải màu mới. Da, mắt, giày không theo mã nên giữ nguyên.
 */
function nhuom(d: Uint8ClampedArray, toc: Float32Array, ao: Float32Array, vien: Float32Array, da?: Mau): void {
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) {
      continue;
    }
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];
    const nen = ((r + g + b) / 1.6) * 0.3;
    const x = Math.max(0, (r - nen) / 0.7);
    const y = Math.max(0, (g - nen) / 0.7);
    const z = Math.max(0, (b - nen) / 0.7);
    const mx = Math.max(x, y, z);
    const mn = Math.min(x, y, z) / Math.max(1, mx);
    const t = x + y + z;
    // bóng da, mí mắt, nét viền nâu sẫm quanh mặt cũng ngả đỏ: mã viền thật thì đỏ hẳn và sáng, còn lại để yên
    const w = x === mx ? kep((0.2 - mn) * 8) * kep((t - 110) / 50) : kep((0.42 - mn) * 6);
    if (w > 0) {
      const k = Math.min(255, Math.round(t)) * 3;
      for (let j = 0; j < 3; j++) {
        const m = (toc[k + j] * y + ao[k + j] * z + vien[k + j] * x) / t;
        d[i + j] += (m - d[i + j]) * w;
      }
    } else if (da && r > 150 && g > b && r - b > 24 && r - b < 130) {
      d[i] = Math.min(255, (r * da[0]) / 250);
      d[i + 1] = Math.min(255, (g * da[1]) / 205);
      d[i + 2] = Math.min(255, (b * da[2]) / 172);
    }
  }
}

function mauAo(o: Outfit, def: NguoiDef) {
  const mac = o.wear.map((w) => wearDef(w)?.mau).filter((m) => !!m);
  const aoMac = mac.map((m) => m!.ao).filter((m) => !!m);
  const vienMac = mac.flatMap((m) => [m!.dai, m!.phu]).filter((m) => !!m);
  const cloth = CLOTH_COLORS[o.look.cloth]?.[1];
  const hair = HAIR_COLORS[o.look.hair]?.[1];
  return {
    toc: dai(hair ? [hair] : def.toc),
    ao: dai(aoMac.length ? aoMac[aoMac.length - 1]! : cloth ? [cloth] : def.ao),
    vien: dai(vienMac.length ? vienMac[vienMac.length - 1]! : def.vien),
    da: o.look.skin ? so(SKIN_COLORS[o.look.skin][1]) : undefined,
  };
}

const daNhuom = new Map<string, HTMLCanvasElement>();

/** Tranh thân đã nhuộm của một bộ ngoại hình; chưa tải xong hoặc dáng chưa có tranh thì null */
export function thanNet(o: Outfit): HTMLCanvasElement | null {
  const def = NGUOI_NET[o.look.body];
  if (!def) {
    return null;
  }
  const img = tranh[o.look.body];
  if (!img) {
    tai(o.look.body, `hinh/nguoi/${o.look.body}.webp`, (i) => {
      tranh[o.look.body] = i;
      emit('hinhNet');
    });
    return null;
  }
  const key = outfitKey(o);
  const cu = daNhuom.get(key);
  if (cu) {
    return cu;
  }
  const c = document.createElement('canvas');
  c.width = img.width;
  c.height = img.height;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height);
  const m = mauAo(o, def);
  nhuom(d.data, m.toc, m.ao, m.vien, m.da);
  g.putImageData(d, 0, 0);
  if (daNhuom.size > 16) {
    daNhuom.clear();
  }
  daNhuom.set(key, c);
  return c;
}

const khoaTam: Record<string, string> = {};

/** Tên tấm thân nét cao đang dùng được ('N', 'NA'...), hoặc null thì vẽ bằng tấm ghép cũ */
export function nguoiNet(): string | null {
  if (!dangNet() || !NGUOI_NET[build.look.body]) {
    return null;
  }
  const ten = 'N' + (game.khung ? game.khung.slice(1) : '');
  const o = heroOutfit();
  const k = outfitKey(o);
  const T = scene.textures;
  if (khoaTam[ten] === k && T.exists(ten)) {
    return ten;
  }
  const c = thanNet(o);
  if (!c) {
    return T.exists(ten) && khoaTam[ten]?.split('|')[0] === o.look.body ? ten : null;
  }
  khoaTam[ten] = k;
  if (T.exists(ten)) {
    const s = T.get(ten).source[0];
    s.updateSource(c);
    return ten;
  }
  const t = T.addCanvas(ten, c);
  t.setFilter(LINEAR);
  for (let r = 0; r < NGUOI.hang; r++) {
    for (let i = 0; i < NGUOI.cot; i++) {
      const f = t.add(`${ten}/${r}/${i}`, 0, i * NGUOI.w, r * NGUOI.h, NGUOI.w, NGUOI.h);
      f.customPivot = true;
      f.pivotX = NGUOI.x / NGUOI.w;
      f.pivotY = NGUOI.y / NGUOI.h;
    }
  }
  return ten;
}

/** Tấm cánh đã nạp chưa; chưa thì bắt đầu tải */
export function coCanh(): boolean {
  if (!dangNet()) {
    return false;
  }
  const T = scene.textures;
  if (T.exists('C')) {
    return true;
  }
  tai('canh', 'hinh/canh.webp', (img) => {
    const t = T.addImage('C', img);
    t.setFilter(LINEAR);
    for (const k in CANH) {
      const { i, y } = CANH[k];
      const f = t.add(`C/${k}`, 0, (i % 3) * CANH_O, Math.floor(i / 3) * CANH_O, CANH_O, CANH_O);
      f.customPivot = true;
      f.pivotX = 0;
      f.pivotY = y / CANH_O;
    }
  });
  return false;
}

/** Khung binh khí cầm tay V/<loại>/<hình> trong vat.webp; chưa có hình riêng thì lấy hình gốc của loại */
export function khungCam(w: WeaponId, art: string, goc: string): string | null {
  if (!dangNet() || !IMAGES.vat || !CAM[w]) {
    return null;
  }
  const T = scene.textures;
  const t = T.exists('V') ? T.get('V') : T.addImage('V', IMAGES.vat);
  let i = HINH_NET.indexOf('i/' + art);
  if (i < 0) {
    i = HINH_NET.indexOf('i/' + goc);
  }
  if (i < 0) {
    return null;
  }
  const ten = `V/${w}/${i}`;
  if (!t.has(ten)) {
    t.setFilter(LINEAR);
    const f = t.add(ten, 0, (i % 16) * 96, Math.floor(i / 16) * 96, 96, 96);
    f.customPivot = true;
    f.pivotX = CAM[w]!.x;
    f.pivotY = CAM[w]!.y;
  }
  return ten;
}

/** Khung binh khí bay nét cao V/bay/<i> trong vat.webp, tâm xoay ở chính giữa (0.5, 0.5) */
export function khungBay(art: string): string | null {
  if (!dangNet() || !IMAGES.vat) {
    return null;
  }
  const i = HINH_NET.indexOf('i/' + art);
  if (i < 0) {
    return null;
  }
  const T = scene.textures;
  const t = T.exists('V') ? T.get('V') : T.addImage('V', IMAGES.vat);
  const ten = `V/bay/${i}`;
  if (!t.has(ten)) {
    t.setFilter(LINEAR);
    const f = t.add(ten, 0, (i % 16) * 96, Math.floor(i / 16) * 96, 96, 96);
    f.customPivot = true;
    f.pivotX = 0.5;
    f.pivotY = 0.5;
  }
  return ten;
}
