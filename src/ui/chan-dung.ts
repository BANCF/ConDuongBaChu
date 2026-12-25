// Khung mặt của nhân vật có tên (T50, docs/56): lấy trong tấm hinh/chan-dung.webp, vị trí từng người ở data/chan-dung.ts.
import { assetUrl, IMAGES } from '../assets';
import { CHAN_DUNG, CHAN_DUNG_TAM } from '../data/chan-dung';
import { art } from './sach-mon';

let dat = false;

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
    document.documentElement.style.setProperty('--chan-dung', `url("${u}")`);
  }
  const { cot } = CHAN_DUNG_TAM;
  return `<i class="mat-nguoi" aria-hidden="true" style="--x:${i % cot};--y:${Math.floor(i / cot)}"></i>`;
}
