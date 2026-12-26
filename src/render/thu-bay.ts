// Phần sáng của tọa kỵ bay (T88, docs/96): dải cực quang mọc từ chót đuôi, bóng mờ của nhịp vây trước, vệt sáng dưới bụng, sao bốn cánh.
import { reducedMotion } from '../core/env';
import { game } from '../core/state';
import { BAY_DUOI, BAY_NHIP } from '../data/thu-bay';
import type { ThuId } from '../data/thu-cuoi';
import type { Hero } from '../types';
import { net } from './net';
import { DEPTH_TOP, UNIT, drawSprite } from './view';

export const laBay = (id: ThuId): boolean => !!BAY_NHIP[id];

/** Màu dải cực quang từ gốc ra ngọn: lục ngọc, lam, tím */
export const CUC_QUANG = ['#4dffd0', '#4fd8ff', '#6fa4ff', '#a47cff', '#c06cff'] as const;
export const mauCucQuang = (u: number): string => CUC_QUANG[Math.min(CUC_QUANG.length - 1, Math.floor(u * CUC_QUANG.length))];

/** Dải dài bấy nhiêu giây, mỗi mốc cách nhau bấy nhiêu giây */
export const DAI_GIAY = 1.15;
const MOC = 0.055;
/** Dải trôi về phía sau lưng con thú nhanh bấy nhiêu, để đứng yên vẫn thấy bay */
const TROI = 46;

interface Vet {
  x: number;
  y: number;
  z: number;
  t: number;
  vx: number;
  h: number;
}
interface Bay {
  ds: Vet[];
  t: number;
}
const so = new WeakMap<Hero, Bay>();

/** Độ uốn của dải ở tuổi a: càng già càng lượn rộng */
export const uon = (a: number, t0: number): number => Math.sin(t0 * 5.2 + a * 4.4) * a * 17;

/** Phần nằm sau con thú. l: đang quay trái; i: nhịp; x0: chân con thú; nen: thứ tự vẽ của người */
export function veSauBay(p: Hero, id: ThuId, l: boolean, i: number, x0: number, a: number, nen: number): void {
  const n = BAY_NHIP[id]!;
  const T = game.t;
  // vệt sáng hắt xuống đất
  const tho = 0.8 + 0.2 * Math.sin(T * 2.2);
  drawSprite('glow', p.x, p.y + 1, { sx: 0.62, sy: 0.24, t: '#3fe6d2', a: 0.42 * a * tho, d: 21.2 });
  // bóng mờ của hai nhịp trước: vây quạt mạnh thì thấy nó kéo theo
  const fx = l;
  if (!reducedMotion) {
    for (const [lui, mo] of [
      [1, 0.2],
      [2, 0.1],
    ]) {
      drawSprite(`K/${id}/0/${(i + n - lui) % n}`, x0, p.y, { fx, a: a * mo, t: '#a8d8ff', d: nen - 2.3 - lui * 0.1 });
    }
  }
  const [dx, dz] = BAY_DUOI[id]![0][i];
  const x = x0 + ((fx ? -1 : 1) * dx) / UNIT;
  let s = so.get(p);
  if (!s || T < s.t || T - s.t > 0.6) {
    s = { ds: [], t: T };
    so.set(p, s);
  }
  s.t = T;
  const cu = s.ds[0];
  if (cu && Math.hypot(cu.x - x, cu.y - p.y) > 160) {
    s.ds.length = 0;
  }
  if (!cu || T - cu.t >= MOC) {
    s.ds.unshift({
      x,
      y: p.y,
      z: dz,
      t: T,
      vx: (l ? 1 : -1) * TROI,
      h: 0.6 + 0.4 * Math.sin(T * 9.7) * Math.sin(T * 4.3),
    });
    while (s.ds.length && T - s.ds.at(-1)!.t > DAI_GIAY) {
      s.ds.pop();
    }
  }
  if (a < 0.4) {
    return;
  }
  // điểm đầu luôn dính vào đuôi
  let px = x;
  let py = p.y - dz / UNIT;
  const sau = nen - 2.6;
  for (const v of s.ds) {
    const g = T - v.t;
    const u = g / DAI_GIAY;
    if (u >= 1) {
      break;
    }
    const w = uon(g, v.t);
    const qx = v.x + v.vx * g;
    const qy = v.y - v.z / UNIT + w * 0.7;
    const c = mauCucQuang(u);
    const k = (1 - u) ** 1.15 * a;
    // lụa mềm: chuỗi quầng tròn chồng lên nhau, phình ở giữa, tan dần ở ngọn; không có mép cứng
    const phong = Math.sin(Math.min(1, u * 1.25 + 0.12) * Math.PI) ** 0.7;
    const lat = 0.55 + 0.45 * Math.sin(g * 7 + v.t * 6);
    drawSprite('glow', qx, qy - (5 * phong) / UNIT, {
      sx: 0.3,
      sy: 0.34 * phong * (0.6 + 0.4 * lat) + 0.05,
      t: c,
      a: 0.34 * k,
      d: sau,
    });
    drawSprite('glow', qx, qy, { sx: 0.2, sy: 0.1 * phong + 0.04, t: c, a: 0.5 * k, d: sau + 0.02 });
    if (net.bat()) {
      net.doanTia(px, py, qx, qy, 1.2 + 2.6 * lat * phong, { el: c, alpha: 0.4 * k, age: 0.28 });
    }
    px = qx;
    py = qy;
  }
}

/** Sao bốn cánh lấp lánh quanh mình, vẽ trên cùng. Vị trí theo nhịp thời gian nên không giữ gì trong bộ nhớ */
export function veSaoBay(p: Hero, a: number): void {
  if (reducedMotion || a < 0.4) {
    return;
  }
  for (let j = 0; j < 5; j++) {
    const T = game.t * 0.9 + j * 0.37;
    const k = Math.floor(T);
    const u = T - k;
    const h = Math.abs(Math.sin(k * 127.1 + j * 311.7) * 43758.5) % 1;
    const h2 = Math.abs(Math.sin(k * 269.5 + j * 183.3) * 28001.8) % 1;
    const s = Math.sin(u * Math.PI) ** 2;
    const x = p.x + (h - 0.5) * 92;
    const y = p.y - 8 - h2 * 62 + u * 7;
    for (const q of [0, Math.PI / 2]) {
      drawSprite('px', x, y, {
        sx: 1.7 * s,
        sy: 0.24,
        r: q,
        t: j % 2 ? '#ffffff' : '#a8fff0',
        a: 0.95 * s * a,
        add: 1,
        d: DEPTH_TOP + 8,
      });
    }
  }
}
