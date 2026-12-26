// Hình nét cao cho giao diện (T66, docs/72): làm nét từng mẩu hình điểm ảnh, và ghép hình đứng của nhân vật kèm cánh, binh khí lên canvas.
import { ATLAS, IMAGES, taiHinh } from '../assets';
import { emit } from '../core/events';
import { shownNt } from '../core/ngoai-trang';
import { HINH_NET } from '../data/hinh-net';
import { WEAPON_ART } from '../data/ngoai-hinh';
import { CAM, CANH, CANH_CAO, CANH_NT, CANH_O, NGUOI, NGUOI_CAO } from '../data/nguoi-net';
import type { WeaponId } from '../types';
import { CACH_HINH, CACH_NGUOI, lamNet, lamNetDuoc } from './lam-net';
import type { Outfit } from './ngoai-hinh';
import { thanNet } from './nguoi-net';
import { NGHI } from './ve-nguoi';

/** Số điểm nét cao trên một điểm ảnh cũ */
export const K_ANH = 4;

const kho = new WeakMap<object, Map<string, HTMLCanvasElement | null>>();

/** Mẩu hình (x, y, w, h) của tấm src đã làm nét, to gấp K_ANH lần. Máy không làm nét được thì null */
export function mauNet(
  src: CanvasImageSource,
  x: number,
  y: number,
  w: number,
  h: number,
  nguoi = false,
): HTMLCanvasElement | null {
  if (!lamNetDuoc()) {
    return null;
  }
  let m = kho.get(src as object);
  if (!m) {
    kho.set(src as object, (m = new Map()));
  }
  const key = `${x},${y},${w},${h}`;
  let c = m.get(key);
  if (c === undefined) {
    const n = document.createElement('canvas');
    n.width = w;
    n.height = h;
    n.getContext('2d')!.drawImage(src, x, y, w, h, 0, 0, w, h);
    const r = lamNet(n, w, h, [[0, 0, w, h, 0]], { ...(nguoi ? CACH_NGUOI : CACH_HINH), k: K_ANH });
    c = null;
    if (r) {
      c = document.createElement('canvas');
      c.width = r.width;
      c.height = r.height;
      c.getContext('2d')!.drawImage(r, 0, 0);
    }
    if (m.size > 600) {
      m.clear();
    }
    m.set(key, c);
  }
  return c;
}

/** Vẽ khung f của atlas lên g, góc trên trái tại (dx, dy), cỡ dw x dh: bản làm nét nếu có, không thì điểm ảnh gốc */
export function veKhung(
  g: CanvasRenderingContext2D,
  f: string,
  dx: number,
  dy: number,
  dw?: number,
  dh?: number,
  src: CanvasImageSource = IMAGES.atlas,
): void {
  const [x, y, w, h] = ATLAS[f];
  const c = mauNet(src, x, y, w, h);
  if (c) {
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = 'high';
    g.drawImage(c, dx, dy, dw ?? w, dh ?? h);
  } else {
    g.drawImage(src, x, y, w, h, dx, dy, dw ?? w, dh ?? h);
  }
}

let canh: HTMLImageElement | null = null;
let canhTai = false;

function tamCanh(): HTMLImageElement | null {
  if (!canh && !canhTai) {
    canhTai = true;
    taiHinh('hinh/canh.webp')
      .then((i) => {
        canh = i;
        emit('hinhNet');
      })
      .catch(() => (canhTai = false));
  }
  return canh;
}

/** Vẽ đôi cánh quanh vai (0, 0 là chân, đơn vị điểm ảnh của cảnh). vo: nhịp vỗ -1 tới 1 */
export function veCanh2d(g: CanvasRenderingContext2D, k: string, r: number, fx: boolean, vo = 0): boolean {
  const im = tamCanh();
  if (!im) {
    return false;
  }
  const d = CANH[k];
  const s = CANH_CAO / CANH_O;
  const mot = (ben: number, x: number, sx: number, nang: number, xoay: number, mo: number) => {
    g.save();
    g.globalAlpha *= mo;
    g.translate(x, -26 - nang);
    g.scale(ben * sx * s, s);
    g.rotate(xoay);
    g.drawImage(im, (d.i % 3) * CANH_O, Math.floor(d.i / 3) * CANH_O, CANH_O, CANH_O, 0, -d.y, CANH_O, CANH_O);
    g.restore();
  };
  const sx = 1 + vo * 0.09;
  const xoay = -0.05 - vo * 0.08;
  if (r === 1) {
    const dir = fx ? -1 : 1;
    mot(-dir, -dir * 3, sx * 0.62, 1.5, xoay + 0.34, 0.82);
    mot(-dir, -dir * 2, sx * 0.86, 0, xoay, 1);
  } else {
    mot(1, 2, sx, 0, xoay, 1);
    mot(-1, -2, sx, 0, xoay, 1);
  }
  return true;
}

function veCam2d(g: CanvasRenderingContext2D, o: Outfit, hold: number, r: number, fx: boolean, truoc: boolean): void {
  const cam = o.hold[hold];
  const w = cam?.kind as WeaponId;
  const c = CAM[w];
  if (!c || !IMAGES.vat || (w === 'quyen' && !cam.art) || (hold === 0 && !cam.art)) {
    return;
  }
  const [x, z, ng, tr] = NGHI[w === 'cung' ? 'cung' : w === 'thuong' || w === 'truong' ? 'can' : 'luoi'][r];
  if (tr !== truoc) {
    return;
  }
  const i = Math.max(HINH_NET.indexOf('i/' + cam.art), HINH_NET.indexOf('i/' + WEAPON_ART[w]));
  const j = HINH_NET.indexOf('i/' + cam.art);
  const o1 = j >= 0 ? j : i;
  if (o1 < 0) {
    return;
  }
  const dir = fx ? -1 : 1;
  const goc = ((dir < 0 ? 180 - ng : ng) * Math.PI) / 180;
  const lat = Math.cos(goc) < 0;
  const goc0 = (c.goc * Math.PI) / 180;
  const s = (w === 'quyen' && cam.art ? 0.74 : c.s) / 3;
  g.save();
  g.translate(x * dir, -z);
  g.rotate(goc - (lat ? -goc0 : goc0));
  g.scale(s, lat ? -s : s);
  g.drawImage(IMAGES.vat, (o1 % 16) * 96, Math.floor(o1 / 16) * 96, 96, 96, -c.x * 96, -c.y * 96, 96, 96);
  g.restore();
}

/** Vẽ người đứng (chân ở gốc tọa độ, đơn vị điểm ảnh của cảnh): cánh sau, thân, binh khí, cánh trước. Trả false khi chưa có tranh */
export function veDung2d(
  g: CanvasRenderingContext2D,
  o: Outfit,
  hold: number,
  r: number,
  fx: boolean,
  opt: { canh?: string | null; dang?: number; vo?: number; khongCanh?: boolean } = {},
): boolean {
  const t = thanNet(o);
  if (!t) {
    return false;
  }
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = 'high';
  const k = opt.canh && CANH_NT[opt.canh];
  if (k && r !== 2) {
    veCanh2d(g, k, r, fx, opt.vo);
  }
  veCam2d(g, o, hold, r, fx, false);
  const s = NGUOI_CAO / NGUOI.cao;
  g.save();
  g.scale(fx ? -s : s, s);
  g.drawImage(t, (opt.dang ?? 0) * NGUOI.w, r * NGUOI.h, NGUOI.w, NGUOI.h, -NGUOI.x, -NGUOI.y, NGUOI.w, NGUOI.h);
  g.restore();
  veCam2d(g, o, hold, r, fx, true);
  if (k && r === 2) {
    veCanh2d(g, k, r, fx, opt.vo);
  }
  return true;
}

/** Bề rộng, cao và chỗ chân của ảnh đứng, theo điểm ảnh của cảnh */
const D = { w: 108, h: 92, x: 54, y: 86 };

/** Ảnh đứng nét cao cắt sát hình, kèm cánh đang đeo. Trả canvas to gấp 3 và cỡ theo điểm ảnh cũ */
export function anhDung(
  o: Outfit,
  hold: number,
  r: number,
  coCanhNt = false,
): { c: HTMLCanvasElement; w: number; h: number } | null {
  const c = document.createElement('canvas');
  c.width = D.w * 3;
  c.height = D.h * 3;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.scale(3, 3);
  g.translate(D.x, D.y);
  if (!veDung2d(g, o, hold, r, false, { canh: coCanhNt ? shownNt('lung') : null })) {
    return null;
  }
  const d = g.getImageData(0, 0, c.width, c.height).data;
  let [x0, y0, x1, y1] = [c.width, c.height, 0, 0];
  for (let y = 0; y < c.height; y++) {
    for (let x = 0; x < c.width; x++) {
      if (d[(y * c.width + x) * 4 + 3] > 24) {
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x + 1);
        y0 = Math.min(y0, y);
        y1 = Math.max(y1, y + 1);
      }
    }
  }
  const q = document.createElement('canvas');
  q.width = Math.max(1, x1 - x0);
  q.height = Math.max(1, y1 - y0);
  q.getContext('2d')!.drawImage(c, -x0, -y0);
  return { c: q, w: Math.round(q.width / 3), h: Math.round(q.height / 3) };
}

/** Ảnh mặt nét cao: đầu và vai nhìn trước, vuông w x h theo điểm ảnh cũ */
export function anhMat(o: Outfit, w: number, h: number): HTMLCanvasElement | null {
  const t = thanNet(o);
  if (!t) {
    return null;
  }
  const c = document.createElement('canvas');
  c.width = w * 4;
  c.height = h * 4;
  const g = c.getContext('2d')!;
  g.imageSmoothingQuality = 'high';
  // đầu và vai cao khoảng 62 phần trăm người
  const cao = NGUOI.cao * 0.62;
  const s = c.height / cao;
  const rong = c.width / s;
  g.drawImage(t, NGUOI.x - rong / 2, NGUOI.y - NGUOI.cao - 2, rong, cao, 0, 0, c.width, c.height);
  return c;
}
