// Ghép biểu tượng từ atlas.
import type { ElementId } from '../types';
import { ATLAS, IMAGES } from '../assets';
import { clamp } from '../core/math';
import { ELEMENTS } from '../data/elements';
import { SKILL_ICON } from '../data/icons';
import { BEASTS } from '../data/ngoai-hinh';
import { heroBeast } from '../core/ngoai-hinh';

// icon cho giao diện, ghép từ chính hình trong game
const iconCache: Record<string, string> = {};

/** Hình xám của yêu thân (T19) phải nhuộm theo linh căn mới ra màu */
const GREY = /^y\/(cuu_vi|vuot|mang|ran|khoi)/;

/** Cắt một khung ra khung vẽ riêng, hình xám thì nhuộm theo linh căn */
function piece(f: string, el?: ElementId | null): [CanvasImageSource, number, number, number, number] {
  const [x, y, w, h] = ATLAS[f.replace('E', el || 'hoa')];
  if (!GREY.test(f)) {
    return [IMAGES.atlas, x, y, w, h];
  }
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d')!;
  g.drawImage(IMAGES.atlas, x, y, w, h, 0, 0, w, h);
  g.globalCompositeOperation = 'multiply';
  g.fillStyle = ELEMENTS[el || 'hoa'].c;
  g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'destination-in';
  g.drawImage(IMAGES.atlas, x, y, w, h, 0, 0, w, h);
  return [c, 0, 0, w, h];
}

export function makeIcon(f: string, el?: ElementId | null, sc0 = 1, rot = 0, rep = 1) {
  if (!IMAGES.atlas) {
    return '';
  }
  const K = [f, el, sc0, rot].join();
  if (iconCache[K]) {
    return iconCache[K];
  }
  const c = document.createElement('canvas');
  c.width = c.height = 44;
  const g = c.getContext('2d');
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
  const [im, x, y, w, h] = piece(f, el);
  for (let i = 0; i < rep; i++) {
    g.save();
    g.translate(22 + (i - (rep - 1) / 2) * 9, 22 + (i - (rep - 1) / 2) * (rep > 1 ? -3 : 0));
    g.rotate(rot);
    g.scale(sc0, sc0);
    g.drawImage(im, x, y, w, h, -Math.round(w / 2), -Math.round(h / 2), w, h);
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

/** Hình của chiêu; chiêu hóa hình thì lấy hình bản thể của người chơi (T19) */
const artOf = (k: string): [string, number, number, number?] => {
  if (k != 'yeu') {
    return SKILL_ICON[k];
  }
  const f = `${BEASTS[heroBeast()].art}/0/0`;
  return [f, 42 / ATLAS[f][3], 0];
};

/** Hình chiêu không khung, 40 điểm, để đặt vào ô của cuốn sách (T31) */
export function skillArt(k: string, el?: ElementId | null): string {
  const [f, sc, rot, rep = 1] = artOf(k);
  const key = ['chieu', f, sc, rot, rep, el].join('.');
  if (iconCache[key] || !IMAGES.atlas) {
    return iconCache[key] ?? '';
  }
  const [im, x, y, w, h] = piece(f, el);
  const c = document.createElement('canvas');
  c.width = c.height = 40;
  const g = c.getContext('2d')!;
  g.imageSmoothingEnabled = false;
  for (let i = 0; i < rep; i++) {
    const o = i - (rep - 1) / 2;
    g.save();
    g.translate(20 + o * 10, 20 - o * (rep > 1 ? 3 : 0));
    g.rotate(rot);
    g.scale(sc * 1.1, sc * 1.1);
    g.drawImage(im, x, y, w, h, -Math.round(w / 2), -Math.round(h / 2), w, h);
    g.restore();
  }
  return (iconCache[key] = c.toDataURL());
}

export const skillIcon = (k: string, el?: ElementId | null) => {
  const [f, s, r, n] = artOf(k);
  return makeIcon(f, el, s, r, n || 1);
};

export function cropArt(w, h, f) {
  if (!IMAGES.atlas) {
    return '';
  }
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  f(g, (n, x, y, s = 1) => {
    const [a, b, q, e, ax, ay] = ATLAS[n];
    g.drawImage(IMAGES.atlas, a, b, q, e, Math.round(x - ax * s), Math.round(y - ay * s), q * s, e * s);
  });
  return c.toDataURL();
}
