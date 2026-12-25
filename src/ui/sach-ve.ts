// Vẽ khung cuốn sách bằng điểm ảnh (T31, docs/37): gỗ bịt đồng, biển son, trang giấy cũ, tranh núi mực, kệ gỗ, hình món đồ.
import { heroShot } from '../render/than-nhan-vat';
import { K_ANH, mauNet } from '../render/anh-net';
import { ATLAS, IMAGES } from '../assets';
import { on } from '../core/events';
import { coNet, hinhNet } from './hinh-net';
import { canhDem } from './canh-dem';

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
  mountUrl = canhDem(680, 640, true).toDataURL('image/webp', 0.9);
}
export const mountainUrl = () => mountUrl;

const cache: Record<string, string> = {};
on('hinhNet', () => Object.keys(cache).forEach((k) => delete cache[k]));

/** Sách và trúc giản từ Địa cấp trở lên (g >= 8) mượn nền Huyền cấp cùng hệ, vẽ thêm sắc và viền theo cấp */
const HIGH_COVER = /^(bk|tg)\/([^/]+)\/(\d+)$/;
const CAP_STYLE: Record<number, { wash: string; rim: string; glow: string; star: string }> = {
  2: { wash: 'rgba(206, 140, 48, 0.24)', rim: '#e6b85c', glow: '#f8d88a', star: '#ffe6a8' },
  3: { wash: 'rgba(84, 168, 255, 0.25)', rim: '#92d2ff', glow: '#fff0a8', star: '#ffffff' },
  4: { wash: 'rgba(190, 110, 255, 0.28)', rim: '#e4b8ff', glow: '#fff4b8', star: '#fff8d6' },
};

function baseHighCover(f: string): { base: string; cap: number; kind: string } | null {
  const m = HIGH_COVER.exec(f);
  if (!m) {
    return null;
  }
  const g = Number(m[3]);
  if (g < 8) {
    return null;
  }
  return { base: `${m[1]}/${m[2]}/${4 + (g % 4)}`, cap: Math.min(4, Math.floor(g / 4)), kind: m[1] };
}

/** Cắt một khung trong atlas thành ảnh đúng cỡ gốc; tone thì nhuộm theo màu hệ */
export function cutIcon(f: string, tone?: string): string {
  // h/... là hình nhân vật đang chơi, đổi theo đồ mặc nên không giữ ở đây
  if (f.startsWith('h/')) {
    return heroShot(f).url;
  }
  const key = f + (tone ?? '');
  const nc = coNet(key) ? key : f;
  if (coNet(nc)) {
    return hinhNet(nc);
  }
  if (cache[key]) {
    return cache[key];
  }
  const hi = ATLAS[f] ? null : baseHighCover(f);
  const a = ATLAS[hi ? hi.base : f];
  if (!a || !IMAGES.atlas) {
    return '';
  }
  const [x, y, w, h] = a;
  const net = mauNet(IMAGES.atlas, x, y, w, h);
  const k = net ? K_ANH : 1;
  const c = paint(w * k, h * k, (g) => {
    const hinh = () => (net ? g.drawImage(net, 0, 0) : g.drawImage(IMAGES.atlas, x, y, w, h, 0, 0, w, h));
    hinh();
    if (hi) {
      const st = CAP_STYLE[hi.cap] ?? CAP_STYLE[2];
      // phủ nhẹ màu cấp lên bìa gấm mà giữ nguyên đường viền đen và nét vẽ gốc
      g.globalCompositeOperation = 'source-atop';
      R(g, st.wash, 0, 0, w * k, h * k);
      g.globalCompositeOperation = 'source-over';
      if (hi.kind == 'bk') {
        // chỉ viền sáng và chấm sao đánh dấu cấp Địa, Thiên, Linh
        const bx = 11 * k;
        const by = 4 * k;
        const bw = 24 * k;
        const bh = 41 * k;
        R(g, st.rim, bx, by, bw, k);
        R(g, st.rim, bx, by + bh, bw, k);
        R(g, st.rim, bx, by, k, bh);
        R(g, st.rim, bx + bw - k, by, k, bh);
        const so = hi.cap - 1;
        for (let i = 0; i < so; i++) {
          const sx = Math.round((15 + i * 7) * k);
          const sy = Math.round(47 * k);
          R(g, st.glow, sx, sy, 2 * k, 2 * k);
          R(g, st.star, sx, sy, k, k);
        }
        if (hi.cap >= 3) {
          R(g, st.star, 31 * k, 7 * k, 2 * k, 2 * k);
          R(g, st.glow, 30 * k, 8 * k, 4 * k, k);
        }
        if (hi.cap >= 4) {
          R(g, st.star, 13 * k, 7 * k, 2 * k, 2 * k);
          R(g, st.glow, 12 * k, 8 * k, 4 * k, k);
        }
      } else {
        // trúc giản cấp cao: thêm hai đường chỉ sáng ở mép trên dưới
        R(g, st.rim, 10 * k, 5 * k, 32 * k, k);
        R(g, st.rim, 10 * k, 44 * k, 32 * k, k);
        for (let i = 0; i < hi.cap - 1; i++) {
          R(g, st.star, (20 + i * 5) * k, 7 * k, 2 * k, 2 * k);
        }
      }
    }
    if (tone) {
      g.globalCompositeOperation = 'color';
      R(g, tone, 0, 0, w * k, h * k);
      g.globalCompositeOperation = 'destination-in';
      hinh();
    }
  });
  return (cache[key] = c.toDataURL() + (net ? '#net' : ''));
}

/** Cỡ gốc của khung, để phóng đúng số lần nguyên */
export const iconSize = (f: string): [number, number] => {
  if (f.startsWith('h/')) {
    const s = heroShot(f);
    return [s.w, s.h];
  }
  const hi = ATLAS[f] ? null : baseHighCover(f);
  const key = hi ? hi.base : f;
  const a = ATLAS[key];
  if (a && coNet(f)) {
    // hình nét cao nằm trong ô vuông
    const o = Math.max(a[2], a[3]);
    return [o, o];
  }
  return a ? [a[2], a[3]] : [28, 28];
};
