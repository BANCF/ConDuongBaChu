// Ghép biểu tượng từ atlas.
import type { ElementId } from '../types';
import { ATLAS, IMAGES } from '../assets';
import { clamp } from '../core/math';
import { ELEMENTS } from '../data/elements';
import { ICON_MUON } from '../data/icon-muon';
import { SKILL_ICON } from '../data/icons';
import { BEASTS } from '../data/ngoai-hinh';
import { HU_TONE } from '../data/vfx';
import { heroBeast } from '../core/ngoai-hinh';
import { on } from '../core/events';
import { K_ANH, mauNet, veKhung } from '../render/anh-net';
import { lamNetDuoc } from '../render/lam-net';
import { coNet, hinhNet, veNet } from './hinh-net';

// icon cho giao diện, ghép từ chính hình trong game
const iconCache: Record<string, string> = {};
on('hinhNet', () => Object.keys(iconCache).forEach((k) => delete iconCache[k]));

/** Hư ảnh, vệt vuốt của yêu thân (T51) vẽ xám, phải nhuộm theo linh căn mới ra màu */
const GREY = /^y\/(cuu_vi|anh_ho|anh_xa|ho_gam|mang|ran|quan|bang|long_vu|cu_quy|vuot|cao|ranh|nut|vong|giap|khoi)/;

/** Hình yêu thân to hơn ô nhiều lần: thu nhỏ thì làm mịn, tỷ lệ 0 là vừa khít ô `box` điểm */
const fit = (f: string, sc: number, box: number): number => {
  const [, , w, h] = ATLAS[f.replace('E', 'hoa')];
  return sc || box / Math.max(w, h);
};
const smooth = (g: CanvasRenderingContext2D, f: string, sc: number) => {
  g.imageSmoothingEnabled = f.startsWith('y/') && sc < 0.8;
  g.imageSmoothingQuality = 'high';
};

/** Cắt một khung ra khung vẽ riêng; hình xám thì nhuộm hai sắc theo linh căn, trùng cách nhuộm của combat/hu-anh.ts */
function piece(f: string, el?: ElementId | null): Mau {
  const [x, y, w, h] = ATLAS[f.replace('E', el || 'hoa')];
  if (!GREY.test(f)) {
    const net = mauNet(IMAGES.atlas, x, y, w, h);
    return net ? [net, 0, 0, w, h, K_ANH] : [IMAGES.atlas, x, y, w, h, 1];
  }
  const nhuom = (mau: string, kieu: GlobalCompositeOperation) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d')!;
    g.drawImage(IMAGES.atlas, x, y, w, h, 0, 0, w, h);
    g.globalCompositeOperation = kieu;
    g.fillStyle = mau;
    g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'destination-in';
    g.drawImage(IMAGES.atlas, x, y, w, h, 0, 0, w, h);
    return { c, g };
  };
  const [long, ruc] = HU_TONE[el || 'hoa'];
  const { c, g } = nhuom(long, 'overlay');
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = 0.5;
  g.drawImage(nhuom(ruc, 'multiply').c, 0, 0);
  const net = mauNet(c, 0, 0, w, h);
  return net ? [net, 0, 0, w, h, K_ANH] : [c, 0, 0, w, h, 1];
}

/** Mẩu hình: nguồn, góc cắt, cỡ theo điểm ảnh cũ, và nguồn to gấp mấy lần cỡ đó (bản làm nét) */
type Mau = [CanvasImageSource, number, number, number, number, number];

/** Đặt mẩu hình vào giữa gốc tọa độ */
const datMau = (g: CanvasRenderingContext2D, [im, x, y, w, h, k]: Mau) => {
  if (k > 1) {
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = 'high';
  }
  g.drawImage(im, x, y, w * k, h * k, -Math.round(w / 2), -Math.round(h / 2), w, h);
};

export function makeIcon(f: string, el?: ElementId | null, sc0 = 1, rot = 0, rep = 1) {
  if (!IMAGES.atlas) {
    return '';
  }
  const K = [f, el, sc0, rot, rep].join();
  if (iconCache[K]) {
    return iconCache[K];
  }
  const c = document.createElement('canvas');
  const cao = lamNetDuoc() || (coNet(f) && !rot && rep == 1) ? 3 : 1;
  c.width = c.height = 44 * cao;
  const g = c.getContext('2d');
  g.scale(cao, cao);
  g.imageSmoothingEnabled = false;
  const R = (q, x, y, w, h) => {
    g.fillStyle = q;
    g.fillRect(x, y, w, h);
  };
  const E0 = el
    ? ELEMENTS[el]
    : {
        c: '#c98f52',
        d: '#5b3a2a',
      };
  R('#140f1e', 2, 0, 40, 44);
  R('#140f1e', 0, 2, 44, 40);
  R('#8a6236', 2, 2, 40, 40);
  R('#d9a85a', 3, 2, 38, 1);
  R('#d9a85a', 2, 3, 1, 38);
  R('#5a3a26', 3, 41, 38, 1);
  R('#140f1e', 4, 4, 36, 36);
  const m = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const D = m(E0.d);
  for (let y = 0; y < 34; y++) {
    for (let x = 0; x < 34; x++) {
      const d = Math.hypot(x - 16.5, y - 15) / 24;
      const k = clamp(1.02 - d - ((x + y) % 2) * 0.07, 0.2, 1);
      const z = 0.35 + (0.75 * Math.floor(k * 6)) / 6;
      R(`rgb(${D.map((v) => Math.round(v * z * 0.8))})`, 5 + x, 5 + y, 1, 1);
    }
  }
  g.save();
  g.beginPath();
  g.rect(5, 5, 34, 34);
  g.clip();
  const mau = piece(f, el);
  const sc = fit(f, sc0, 34);
  smooth(g, f, sc);
  for (let i = coNet(f) && !rot && rep == 1 && veNet(g, f, 6, 6, 32) ? rep : 0; i < rep; i++) {
    g.save();
    g.translate(22 + (i - (rep - 1) / 2) * 9, 22 + (i - (rep - 1) / 2) * (rep > 1 ? -3 : 0));
    g.rotate(rot);
    g.scale(sc, sc);
    datMau(g, mau);
    g.restore();
  }
  g.restore();
  for (const [a, b] of [
    [4, 4],
    [38, 4],
    [4, 38],
    [38, 38],
  ]) {
    R('#d9a85a', a, b, 2, 2);
  }
  return (iconCache[K] = c.toDataURL());
}

/** Hình của chiêu; chiêu hóa hình thì lấy hình bản thể của người chơi (T19), chiêu mới mượn icon cũ (T91) */
const artOf = (k: string): [string, number, number, number?] => {
  if (k != 'yeu') {
    const goc = ICON_MUON[k] ?? k;
    return SKILL_ICON[goc];
  }
  return [`${BEASTS[heroBeast()].art}/0/0`, 0, 0];
};

/** Hình chiêu không khung, 40 điểm, để đặt vào ô của cuốn sách (T31) */
export function skillArt(k: string, el?: ElementId | null): string {
  const goc = ICON_MUON[k] ?? k;
  if (coNet('k/' + goc)) {
    return hinhNet('k/' + goc);
  }
  const [f, sc0, rot, rep = 1] = artOf(goc);
  const key = ['chieu', f, sc0, rot, rep, el].join('.');
  if (iconCache[key] || !IMAGES.atlas) {
    return iconCache[key] ?? '';
  }
  const mau = piece(f, el);
  const c = document.createElement('canvas');
  const cao = mau[5] > 1 ? 3 : 1;
  c.width = c.height = 40 * cao;
  const g = c.getContext('2d')!;
  g.scale(cao, cao);
  const sc = fit(f, sc0 * 1.1, 39);
  smooth(g, f, sc);
  for (let i = 0; i < rep; i++) {
    const o = i - (rep - 1) / 2;
    g.save();
    g.translate(20 + o * 10, 20 - o * (rep > 1 ? 3 : 0));
    g.rotate(rot);
    g.scale(sc, sc);
    datMau(g, mau);
    g.restore();
  }
  return (iconCache[key] = c.toDataURL());
}

/** Hình đang đo hay đang vẽ đều xếp như nhau: `rep` con xòe quạt quanh gốc, đơn vị là điểm của ô 44 */
function xep(g: CanvasRenderingContext2D, mau: Mau, sc: number, rot: number, rep: number) {
  for (let i = 0; i < rep; i++) {
    const o = i - (rep - 1) / 2;
    g.save();
    g.translate(o * 9, rep > 1 ? -o * 3 : 0);
    g.rotate(rot);
    g.scale(sc, sc);
    datMau(g, mau);
    g.restore();
  }
}

/** Mép của phần nhìn thấy, đo trên khung nháp */
function mep(p: Mau, sc: number, rot: number, rep: number): [number, number, number, number] {
  const K = 3;
  const N = 288;
  const c = document.createElement('canvas');
  c.width = c.height = N;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.setTransform(K, 0, 0, K, N / 2, N / 2);
  xep(g, p, sc, rot, rep);
  const d = g.getImageData(0, 0, N, N).data;
  let [a, b, m, n] = [N, N, 0, 0];
  for (let i = 3; i < d.length; i += 4) {
    if (d[i] > 40) {
      const x = ((i - 3) / 4) % N;
      const y = Math.floor((i - 3) / 4 / N);
      a = Math.min(a, x);
      b = Math.min(b, y);
      m = Math.max(m, x + 1);
      n = Math.max(n, y + 1);
    }
  }
  return m > a ? [(a - N / 2) / K, (b - N / 2) / K, (m - N / 2) / K, (n - N / 2) / K] : [-17, -17, 17, 17];
}

/**
 * Hình đứng một mình trên màn chơi (T52, docs/59): không khung, không nền, tự phóng cho vừa ô `side` điểm. Quanh hình có
 * quầng tối mỏng để trên tuyết hay cát vẫn rõ. Vẽ gấp đôi cỡ hiện; hình món đồ (i/...) phóng số lần nguyên cho điểm ảnh đều.
 */
export function bareIcon(side: number, f: string, el?: ElementId | null, sc0 = 1, rot = 0, rep = 1): string {
  if (coNet(f)) {
    return hinhNet(f);
  }
  const key = ['tran', side, f, el, sc0, rot, rep].join('.');
  if (iconCache[key] || !IMAGES.atlas) {
    return iconCache[key] ?? '';
  }
  const p = piece(f, el);
  const sc = fit(f, sc0, 34);
  const [a, b, m, n] = mep(p, sc, rot, rep);
  const N = side * 2;
  const mon = f.startsWith('i/') && !rot && rep == 1;
  let z = (N - (mon ? 4 : N * 0.1)) / Math.max(m - a, n - b);
  if (mon && sc * z >= 1) {
    z = Math.floor(sc * z + 0.02) / sc;
  }
  const c = document.createElement('canvas');
  c.width = c.height = N;
  const g = c.getContext('2d')!;
  g.setTransform(z, 0, 0, z, Math.round(N / 2 - ((a + m) / 2) * z), Math.round(N / 2 - ((b + n) / 2) * z));
  g.imageSmoothingEnabled = sc * z < 1;
  g.imageSmoothingQuality = 'high';
  g.shadowColor = '#0b0812';
  g.shadowBlur = N * 0.05;
  xep(g, p, sc, rot, rep);
  g.shadowBlur = N * 0.02;
  xep(g, p, sc, rot, rep);
  return (iconCache[key] = c.toDataURL());
}

/**
 * Hình nằm trong ô chiêu của màn chơi (T65): có tranh vẽ thì dùng tranh; chưa có thì lấy hình cũ đặt trên nền tỏa sáng
 * theo màu hệ. `ma` là mã tranh (k/...), khung ô do CSS vẽ.
 */
export function oChieu(ma: string, f: string, el?: ElementId | null, sc0 = 1, rot = 0, rep = 1): string {
  if (coNet(ma)) {
    return hinhNet(ma);
  }
  const key = ['o', f, el, sc0, rot, rep].join('.');
  if (iconCache[key] || !IMAGES.atlas) {
    return iconCache[key] ?? '';
  }
  const N = 104;
  const c = document.createElement('canvas');
  c.width = c.height = N;
  const g = c.getContext('2d')!;
  const E = el ? ELEMENTS[el] : { c: '#d9a85a', d: '#5b3a2a' };
  const nen = g.createRadialGradient(N / 2, N * 0.46, 2, N / 2, N / 2, N * 0.74);
  nen.addColorStop(0, E.c + 'c0');
  nen.addColorStop(0.45, E.d);
  nen.addColorStop(1, '#0a0710');
  g.fillStyle = '#0a0710';
  g.fillRect(0, 0, N, N);
  g.fillStyle = nen;
  g.fillRect(0, 0, N, N);
  const p = piece(f, el);
  const sc = fit(f, sc0, 34);
  const [a, b, m, n] = mep(p, sc, rot, rep);
  const z = (N * 0.84) / Math.max(m - a, n - b);
  g.setTransform(z, 0, 0, z, N / 2 - ((a + m) / 2) * z, N / 2 - ((b + n) / 2) * z);
  g.imageSmoothingEnabled = sc * z < 1.2;
  g.shadowColor = '#000';
  g.shadowBlur = 8;
  xep(g, p, sc, rot, rep);
  return (iconCache[key] = c.toDataURL() + '#vuong');
}

/** Hình ô chiêu của một vũ kỹ */
export const oSkill = (k: string, el?: ElementId | null) => {
  const goc = ICON_MUON[k] ?? k;
  const [f, s, r, n] = artOf(goc);
  return oChieu('k/' + goc, f, el, s, r, n || 1);
};

export function cropArt(w, h, f) {
  if (!IMAGES.atlas) {
    return '';
  }
  const c = document.createElement('canvas');
  const cao = lamNetDuoc() ? 3 : 1;
  c.width = w * cao;
  c.height = h * cao;
  const g = c.getContext('2d');
  g.scale(cao, cao);
  g.imageSmoothingEnabled = cao > 1;
  f(g, (n, x, y, s = 1) => {
    const [, , q, e, ax, ay] = ATLAS[n];
    veKhung(g, n, Math.round(x - ax * s), Math.round(y - ay * s), q * s, e * s);
  });
  return c.toDataURL();
}
