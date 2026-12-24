// Vẽ khung cuốn sách bằng điểm ảnh (T31, docs/37): gỗ bịt đồng, biển son, trang giấy cũ, tranh núi mực, kệ gỗ, hình món đồ.
import { heroShot } from '../render/than-nhan-vat';
import { ATLAS, IMAGES } from '../assets';

type G = CanvasRenderingContext2D;

function paint(w: number, h: number, f: (g: G) => void): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d')!;
  g.imageSmoothingEnabled = false;
  f(g);
  return c;
}

const R = (g: G, c: string, x: number, y: number, w = 1, h = 1) => {
  g.fillStyle = c;
  g.fillRect(x, y, w, h);
};

/** Số ngẫu nhiên cố định để giấy và núi lần nào mở cũng giống nhau */
function seeded(s: number) {
  let k = s;
  return () => (k = (k * 16807) % 2147483647) / 2147483647;
}

/** Khung gỗ chín mảnh, cạnh 12 điểm: vân gỗ, chỉ đồng trong, góc bịt đồng chạm mây */
const frame = () =>
  paint(36, 36, (g) => {
    R(g, '#140f1e', 0, 0, 36, 36);
    R(g, '#4b2a1c', 1, 1, 34, 34);
    R(g, '#8a5332', 1, 1, 34, 1);
    R(g, '#8a5332', 1, 1, 1, 34);
    R(g, '#2f1811', 1, 34, 34, 1);
    R(g, '#2f1811', 34, 1, 1, 34);
    // vân gỗ chạy dọc bốn cạnh
    for (const k of [3, 5]) {
      R(g, '#613721', 12, k, 12, 1);
      R(g, '#613721', k, 12, 1, 12);
      R(g, '#3d2015', 12, 35 - k, 12, 1);
      R(g, '#3d2015', 35 - k, 12, 1, 12);
    }
    R(g, '#140f1e', 7, 7, 22, 22);
    R(g, '#d9a85a', 8, 8, 20, 20);
    R(g, '#8a5a2a', 9, 9, 19, 19);
    R(g, '#140f1e', 10, 10, 16, 16);
    R(g, '#8d7046', 11, 11, 14, 14);
    R(g, '#d3bb8f', 12, 12, 12, 12);
    for (const [a, b, sx, sy] of [
      [0, 0, 1, 1],
      [35, 0, -1, 1],
      [0, 35, 1, -1],
      [35, 35, -1, -1],
    ]) {
      const P = (c: string, x: number, y: number, w = 1, h = 1) => {
        for (let i = 0; i < w; i++) {
          for (let j = 0; j < h; j++) {
            R(g, c, a + sx * (x + i), b + sy * (y + j));
          }
        }
      };
      P('#140f1e', 0, 0, 12, 12);
      P('#b07a35', 1, 1, 10, 10);
      P('#f0c878', 1, 1, 10, 1);
      P('#f0c878', 1, 1, 1, 10);
      P('#7c4f20', 10, 2, 1, 9);
      P('#7c4f20', 2, 10, 9, 1);
      // mây cuộn chạm nổi
      P('#5b3616', 3, 3, 6, 1);
      P('#5b3616', 3, 3, 1, 6);
      P('#5b3616', 5, 5, 4, 1);
      P('#5b3616', 5, 5, 1, 4);
      P('#5b3616', 8, 5, 1, 3);
      P('#5b3616', 7, 7, 1, 1);
      P('#f6d992', 4, 4, 1, 1);
      P('#140f1e', 11, 11, 1, 1);
    }
  });

/** Biển son treo tên trang */
const sign = () =>
  paint(24, 20, (g) => {
    R(g, '#140f1e', 0, 0, 24, 20);
    R(g, '#e0b064', 1, 1, 22, 18);
    R(g, '#8a5a2a', 2, 2, 21, 17);
    R(g, '#140f1e', 3, 3, 18, 14);
    R(g, '#7d2114', 4, 4, 16, 12);
    R(g, '#a93a24', 4, 4, 16, 1);
    R(g, '#5d160d', 4, 15, 16, 1);
    for (const [x, y] of [
      [4, 4],
      [19, 4],
      [4, 15],
      [19, 15],
    ]) {
      R(g, '#e0b064', x, y);
    }
    for (const [x, y] of [
      [0, 0],
      [23, 0],
      [0, 19],
      [23, 19],
    ]) {
      g.clearRect(x, y, 1, 1);
    }
  });

/** Giấy dó cũ: sợi giấy, ố vàng dần ra mép */
const paper = () =>
  paint(320, 400, (g) => {
    const rnd = seeded(7);
    const T = ['#dcc79c', '#d7c094', '#d1b98b', '#e1cea6', '#caaf80'];
    for (let y = 0; y < 400; y++) {
      for (let x = 0; x < 320; x++) {
        const e = Math.min(x, y, 319 - x, 399 - y);
        let i = rnd() < 0.8 ? 0 : rnd() < 0.6 ? 1 : 3;
        if (e < 16 && rnd() < (16 - e) / 18) {
          i = 2;
        }
        if (e < 6 && rnd() < (7 - e) / 7) {
          i = 4;
        }
        R(g, T[i], x, y);
      }
    }
    for (let i = 0; i < 96; i++) {
      R(g, '#c9ae7e', Math.floor(rnd() * 312), Math.floor(rnd() * 395), 2 + Math.floor(rnd() * 7), 1);
    }
  });

/** Chỉ kép viền trang như bản khắc gỗ, bốn góc khuyết */
const ruled = () =>
  paint(24, 24, (g) => {
    const L = '#a98455';
    R(g, L, 5, 1, 14, 1);
    R(g, L, 5, 22, 14, 1);
    R(g, L, 1, 5, 1, 14);
    R(g, L, 22, 5, 1, 14);
    R(g, '#bf9d6c', 5, 3, 14, 1);
    R(g, '#bf9d6c', 5, 20, 14, 1);
    R(g, '#bf9d6c', 3, 5, 1, 14);
    R(g, '#bf9d6c', 20, 5, 1, 14);
    for (const [a, b, sx, sy] of [
      [0, 0, 1, 1],
      [23, 0, -1, 1],
      [0, 23, 1, -1],
      [23, 23, -1, -1],
    ]) {
      const P = (x: number, y: number) => R(g, L, a + sx * x, b + sy * y);
      for (const [x, y] of [
        [5, 2],
        [5, 3],
        [5, 4],
        [5, 5],
        [4, 5],
        [3, 5],
        [2, 5],
        [2, 2],
        [3, 2],
        [2, 3],
      ]) {
        P(x, y);
      }
    }
  });

/** Kệ gỗ nằm dưới hàng sách */
const shelf = () =>
  paint(32, 9, (g) => {
    R(g, '#140f1e', 0, 0, 32, 9);
    R(g, '#a57443', 0, 1, 32, 1);
    R(g, '#7d5230', 0, 2, 32, 4);
    R(g, '#5a3820', 0, 6, 32, 2);
    R(g, '#8f6239', 3, 3, 9, 1);
    R(g, '#6a4326', 14, 4, 13, 1);
    R(g, '#8f6239', 22, 3, 6, 1);
  });

/** Tranh núi mực: vầng trăng, hai lớp núi, bệ đá tròn */
export const mountain = (w: number, h: number) =>
  paint(w, h, (g) => {
    const rnd = seeded(11);
    const cx = w / 2;
    const cy = h * 0.42;
    const r = h * 0.36;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d < r && ((x + y) % 2 || d < r - 3)) {
          R(g, d < r * 0.96 ? '#ead9b2' : '#c9a970', x, y);
        }
      }
    }
    const layer = (base: number, amp: number, c: string, c2: string, k: number) => {
      for (let x = 0; x < w; x++) {
        const e = Math.min(1, Math.min(x, w - 1 - x) / 26);
        const t =
          base -
          amp *
            (Math.abs(Math.sin(x * 0.045 * k + k)) * 0.7 +
              Math.abs(Math.sin(x * 0.11 * k + 2)) * 0.25 +
              Math.sin(x * 0.5) * 0.03) *
            e;
        for (let y = Math.floor(t); y < h - 6; y++) {
          const f = (y - t) / (h - t);
          if (rnd() < e * 1.3 && f < 0.5 + rnd() * 0.5) {
            R(g, f < 0.12 ? c2 : c, x, y);
          }
        }
      }
    };
    layer(h * 0.68, h * 0.34, '#bda880', '#a68f68', 1);
    layer(h * 0.8, h * 0.26, '#9d8a68', '#7f6c50', 1.5);
    for (let y = -9; y <= 9; y++) {
      for (let x = -44; x <= 44; x++) {
        const d = Math.hypot(x / 44, y / 9);
        if (d <= 1) {
          const c = d > 0.93 ? '#2b1f1d' : d > 0.8 ? '#c9964c' : d > 0.74 ? '#2b1f1d' : (x + y) % 2 ? '#6c4a35' : '#75523b';
          R(g, c, Math.floor(cx + x), h - 12 + y);
        }
      }
    }
  });

let ready = false;
let mountUrl = '';

/** Đặt các hình khung vào biến CSS, chỉ làm một lần sau khi tải xong hình */
export function installBookArt() {
  if (ready) {
    return;
  }
  ready = true;
  const s = document.documentElement.style;
  const U = (c: HTMLCanvasElement) => `url(${c.toDataURL()})`;
  s.setProperty('--khung', U(frame()));
  s.setProperty('--bien', U(sign()));
  s.setProperty('--giay', U(paper()));
  s.setProperty('--chi', U(ruled()));
  s.setProperty('--ke', U(shelf()));
  mountUrl = mountain(170, 160).toDataURL();
}
export const mountainUrl = () => mountUrl;

const cache: Record<string, string> = {};

/** Cắt một khung trong atlas thành ảnh đúng cỡ gốc; tone thì nhuộm theo màu hệ */
export function cutIcon(f: string, tone?: string): string {
  // h/... là hình nhân vật đang chơi, đổi theo đồ mặc nên không giữ ở đây
  if (f.startsWith('h/')) {
    return heroShot(f).url;
  }
  const key = f + (tone ?? '');
  if (cache[key]) {
    return cache[key];
  }
  const a = ATLAS[f];
  if (!a || !IMAGES.atlas) {
    return '';
  }
  const [x, y, w, h] = a;
  const c = paint(w, h, (g) => {
    g.drawImage(IMAGES.atlas, x, y, w, h, 0, 0, w, h);
    if (tone) {
      g.globalCompositeOperation = 'color';
      R(g, tone, 0, 0, w, h);
      g.globalCompositeOperation = 'destination-in';
      g.drawImage(IMAGES.atlas, x, y, w, h, 0, 0, w, h);
    }
  });
  return (cache[key] = c.toDataURL());
}

/** Cỡ gốc của khung, để phóng đúng số lần nguyên */
export const iconSize = (f: string): [number, number] => {
  if (f.startsWith('h/')) {
    const s = heroShot(f);
    return [s.w, s.h];
  }
  const a = ATLAS[f];
  return a ? [a[2], a[3]] : [28, 28];
};
