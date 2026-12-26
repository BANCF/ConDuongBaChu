// Hình vẽ lại nét cao của quái, trùm, dân làng, nhà, cây, đồ vật (T72, docs/79): tờ nào có vật đang cần thì mới nạp tờ đó;
// chưa nạp xong thì vẫn vẽ hình cũ đã làm trơn.
import { taiHinh } from '../assets';
import { KHUNG_VE, TO_VE } from '../data/khung-ve';

/** Phaser.Textures.FilterMode.LINEAR */
const LINEAR = 0;
/** tờ -> tên trong kho hình của Phaser; 0 là đang tải */
const da: (string | 0)[] = [];
let dangTai = 0;

function dua(T: any, n: number, img: HTMLImageElement): void {
  const ten = 'Q' + n;
  const t = T.exists(ten) ? T.get(ten) : T.addImage(ten, img);
  t.setFilter(LINEAR);
  for (const f in KHUNG_VE) {
    const [to, x, y, w, h, nx, ny] = KHUNG_VE[f];
    if (to === n && !t.has(f)) {
      const k = t.add(f, 0, x, y, w, h);
      k.customPivot = true;
      k.pivotX = nx;
      k.pivotY = ny;
    }
  }
  da[n] = ten;
}

/** Tấm hình có khung f; null là chưa có hình mới hoặc tờ còn đang tải */
export function tamVe(T: any, f: string): string | null {
  const q = KHUNG_VE[f];
  if (!q) {
    return null;
  }
  const n = q[0];
  if (da[n] === undefined) {
    da[n] = 0;
    dangTai++;
    taiHinh(`hinh/ve/${TO_VE[n]}.webp`)
      .then((i) => dua(T, n, i))
      .catch(() => setTimeout(() => delete da[n], 15000))
      .finally(() => dangTai--);
  }
  return da[n] || null;
}

/** Vừa sang khu: nạp sẵn các tờ có vật của khu để lúc mở màn không thấy hình đổi nét */
export function napVe(T: any, khung: Iterable<string>): void {
  for (const f of khung) {
    tamVe(T, f);
  }
}
export const veXong = (): boolean => !dangTai;

/** Tờ vẽ to gấp mấy lần khung gốc */
export const heSoVe = (f: string): number => KHUNG_VE[f][7];
