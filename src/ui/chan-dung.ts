// Khung mặt của nhân vật có tên (T50, docs/56): lấy trong tấm hinh/chan-dung.webp, vị trí từng người ở data/chan-dung.ts.
import { assetUrl, IMAGES } from '../assets';
import { CHAN_DUNG, CHAN_DUNG_TAM } from '../data/chan-dung';
import { CACH_NGUOI, lamNet, type OHinh } from '../render/lam-net';
import { art } from './sach-mon';

let dat = false;

/** Làm nét từng khung mặt rồi thay tấm cũ; máy không làm được thì giữ nguyên */
function lamNetMat(dan: (u: string) => void): void {
  const im = IMAGES.chanDung;
  const { cot, w, h } = CHAN_DUNG_TAM;
  const o: OHinh[] = [];
  for (let y = 0; y < im.height; y += h) {
    for (let x = 0; x < cot * w; x += w) {
      o.push([x, y, w, h, 0]);
    }
  }
  const c = lamNet(im, im.width, im.height, o, { ...CACH_NGUOI, k: 4 });
  c?.toBlob((b) => b && dan(URL.createObjectURL(b)), 'image/webp', 0.94);
}

/** Mặt của người mã `id`. Không có trong tấm (vật, người chơi) hay tấm chưa tải được thì dùng hình đứng `f` phóng `k` lần. */
export function chanDung(id: string, f: string | null, k: number): string {
  const i = CHAN_DUNG[id];
  if (i === undefined || !IMAGES.chanDung) {
    return f ? art(f, k) : '';
  }
  if (!dat) {
    dat = true;
    // đường dẫn đầy đủ: nằm trong biến CSS thì đường dẫn tương đối bị tính theo thư mục của file CSS
    const u = new URL(assetUrl('hinh/chan-dung.webp'), document.baseURI).href;
    const dan = (d: string) => document.documentElement.style.setProperty('--chan-dung', `url("${d}")`);
    dan(u);
    lamNetMat(dan);
  }
  const { cot } = CHAN_DUNG_TAM;
  return `<i class="mat-nguoi" aria-hidden="true" style="--x:${i % cot};--y:${Math.floor(i / cot)}"></i>`;
}
