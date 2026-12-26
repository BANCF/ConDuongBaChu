// Hư ảnh vẽ tay cho mức "Gọn" và máy không chạy được lớp nét cao (T74, docs/78): cùng tấm hieu-ung.webp, vẽ bằng lớp hình thường của Phaser.
import { taiHinh } from '../assets';
import { clamp } from '../core/math';
import { HANG_ANH } from './net/loai';
import { DEPTH_TOP, UNIT, drawSprite, hexToInt, scene, type OAnh } from './view';

const COT = 3;
/** Tải hỏng thì đợi bấy nhiêu mili giây rồi mới thử lại */
const NGHI = 15000;
let hen = 0;

/** Đổi nền đen thành trong suốt: chỗ càng sáng càng đặc, quầng mờ ở rìa ô thì bỏ để không lộ ô vuông (cùng cách với shader ANH) */
export function tachNen(d: Uint8ClampedArray, w: number, h: number): void {
  for (let y = 0; y < h; y++) {
    const v = (y / (h - 1)) * 2 - 1;
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const u = (x / (w - 1)) * 2 - 1;
      const s = clamp((Math.sqrt(u * u + v * v) - 0.5) / 0.6, 0, 1);
      const bo = 6.4 + 92 * s * s * (3 - 2 * s);
      const r = Math.max(0, d[i] - bo);
      const g = Math.max(0, d[i + 1] - bo);
      const b = Math.max(0, d[i + 2] - bo);
      const m = Math.max(r, g, b);
      const mep = clamp((1 - Math.max(Math.abs(u), Math.abs(v))) / 0.16, 0, 1);
      if (m < 4) {
        d[i + 3] = 0;
        continue;
      }
      d[i] = (r * 255) / m;
      d[i + 1] = (g * 255) / m;
      d[i + 2] = (b * 255) / m;
      d[i + 3] = Math.min(255, m * 1.35) * mep;
    }
  }
}

/** Mỗi nhịp tách một ô nên máy yếu không khựng */
function gan(img: HTMLImageElement): void {
  const w = Math.floor(img.width / COT);
  const h = Math.floor(img.height / HANG_ANH);
  const cv = document.createElement('canvas');
  cv.width = w * COT;
  cv.height = h * HANG_ANH;
  const c = cv.getContext('2d', { willReadFrequently: true });
  if (!c) {
    return;
  }
  let o = 0;
  const buoc = () => {
    const x = (o % COT) * w;
    const y = Math.floor(o / COT) * h;
    c.drawImage(img, ((o % COT) * img.width) / COT, y, w, h, x, y, w, h);
    const d = c.getImageData(x, y, w, h);
    tachNen(d.data, w, h);
    c.putImageData(d, x, y);
    if (++o < COT * HANG_ANH) {
      setTimeout(buoc, 12);
      return;
    }
    const t = scene.textures.addCanvas('U', cv);
    for (let i = 0; i < COT * HANG_ANH; i++) {
      t.add(`U/${i}`, 0, (i % COT) * w, Math.floor(i / COT) * h, w, h);
    }
    t.setFilter(0);
  };
  buoc();
}

/** Tấm đã sẵn sàng để vẽ chưa; chưa thì bắt đầu tải */
export function coAnhNhe(): boolean {
  const T = scene?.textures;
  if (!T) {
    return false;
  }
  if (T.exists('U')) {
    return true;
  }
  if (hen <= performance.now()) {
    hen = Infinity;
    taiHinh('hinh/hieu-ung.webp')
      .then(gan)
      .catch(() => (hen = performance.now() + NGHI));
  }
  return false;
}

/** Pha trắng với màu hệ theo phần nhuộm, để hình giữ nét vẽ gốc mà vẫn ngả màu */
export const mauNhuom = (c: string, k: number): number => {
  const n = hexToInt(c);
  const p = clamp(k, 0, 1);
  const o = (dich: number) => Math.round(255 + (((n >> dich) & 255) - 255) * p);
  return (o(16) << 16) | (o(8) << 8) | o(0);
};

/** Vẽ hư ảnh cỡ r (nửa bề ngang, đơn vị của cảnh). Trả về false khi tranh chưa tải xong */
export function veAnhNhe(
  o: OAnh,
  mau: string,
  x: number,
  y: number,
  r: number,
  a: number,
  q: { tuoi?: number; nhuom?: number; det?: number; rot?: number; lat?: boolean } = {},
): boolean {
  if (!coAnhNhe()) {
    return false;
  }
  const s = (r * 2 * UNIT) / (scene.textures.getFrame('U', 'U/0').width as number);
  const nhat = 1 - clamp(((q.tuoi ?? 0.34) - 0.34) / 0.66, 0, 1);
  if (a * nhat > 0.01 && s > 0) {
    drawSprite(`U/${o}`, x, y, {
      sx: s,
      sy: s * (q.det ?? 1),
      r: q.rot ?? 0,
      fx: q.lat ? 1 : 0,
      a: clamp(a, 0, 1) * nhat,
      t: mauNhuom(mau, (q.nhuom ?? 0.16) * 0.8),
      d: DEPTH_TOP + 6,
    });
  }
  return true;
}
