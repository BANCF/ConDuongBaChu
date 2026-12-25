// Biểu tượng nét cao (T65, docs/71): cắt ô 96 điểm trong hinh/vat.webp, và đặt các tấm khung vẽ sẵn vào biến CSS --k-...
// Tấm vat tải sau, không bắt trang chờ; chưa có thì mọi chỗ dùng hình trong atlas như cũ.
import { IMAGES, assetUrl, taiHinh } from '../assets';
import { emit } from '../core/events';
import { HINH_NET } from '../data/hinh-net';
import { datCanhDem } from './canh-dem';

const O = 96;
const COT = 16;
const cho = new Map(HINH_NET.map((k, i) => [k, i]));
const kho = new Map<string, string>();

export const coNet = (k: string): boolean => cho.has(k) && !!IMAGES.vat;

/** Mã trong đuôi địa chỉ để CSS biết hình nét cao (khỏi phóng kiểu điểm ảnh) và hình chiêu vuông (trải kín ô) */
const duoi = (k: string) => (k.startsWith('k/') ? '#vuong' : '#net');

/** Địa chỉ ảnh của một biểu tượng, cắt một lần rồi giữ. Chưa có tấm hình thì trả chuỗi rỗng. */
export function hinhNet(k: string): string {
  const cu = kho.get(k);
  if (cu) {
    return cu;
  }
  if (!coNet(k)) {
    return '';
  }
  const i = cho.get(k)!;
  const c = document.createElement('canvas');
  c.width = c.height = O;
  c.getContext('2d')!.drawImage(IMAGES.vat, (i % COT) * O, Math.floor(i / COT) * O, O, O, 0, 0, O, O);
  const url = c.toDataURL() + duoi(k);
  kho.set(k, url);
  return url;
}

/** Vẽ thẳng một biểu tượng lên khung vẽ có sẵn */
export function veNet(g: CanvasRenderingContext2D, k: string, x: number, y: number, w: number, h = w): boolean {
  if (!coNet(k)) {
    return false;
  }
  const i = cho.get(k)!;
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = 'high';
  g.drawImage(IMAGES.vat, (i % COT) * O, Math.floor(i / COT) * O, O, O, x, y, w, h);
  return true;
}

const KHUNG = [
  'vong-mat',
  'thanh',
  'o',
  'bien-son',
  'nut-vang',
  'nut-go',
  'dong',
  'vong-ban-do',
  'trum',
  'chi-sen',
  'cuon',
  'bien-den',
  'khung',
];

/** Gọi một lần lúc mở trang: khung giao diện vào biến CSS, rồi tải tấm biểu tượng ở phía sau */
export function taiHinhNet(): void {
  const s = document.documentElement.style;
  for (const k of KHUNG) {
    // địa chỉ đầy đủ: biến CSS dùng trong file css thì địa chỉ tương đối bị tính từ chỗ file css
    s.setProperty('--k-' + k, `url("${new URL(assetUrl(`hinh/khung/${k}.webp`), document.baseURI).href}")`);
  }
  datCanhDem();
  void taiHinh('hinh/vat.webp')
    .then((i) => {
      IMAGES.vat = i;
      emit('hinhNet');
    })
    .catch(() => undefined);
}
