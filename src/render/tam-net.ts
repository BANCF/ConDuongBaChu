// Tấm hình nét cao cho Phaser (T66): bản làm nét của từng tấm 'a', 'v', 'n', 'Y...' và nền khu, dựng lần đầu cần tới rồi giữ lại.
import { IMAGES } from '../assets';
import { MAU_NEN } from '../data/chat-dat';
import {
  CACH_HINH,
  CACH_NEN,
  CACH_NGUOI,
  dongTamDan,
  donNet,
  lamNet,
  lamNetDuoc,
  moTamDan,
  type CachLam,
  type OHinh,
  type TamDan,
} from './lam-net';

/** Đuôi tên tấm nét cao trong kho hình của Phaser */
const DUOI = '@';
/** Phaser.Textures.FilterMode.LINEAR */
const LINEAR = 0;
/** Hệ số to của tấm nét cao theo tên tấm gốc; 1 là vẽ thẳng tấm gốc */
const heSo = new Map<string, number>();
const cachCua = (key: string): CachLam => (key[0] === 'n' ? CACH_NGUOI : CACH_HINH);

/** Hình to thì làm trơn mạnh hơn: trùm nhất, rồi quái và yêu thân, rồi cây, đá, nhà; mặt người và biểu tượng nhỏ giữ nét chấm */
const mucTron = (n: string): number => (n.startsWith('b/') ? 1 : /^[my]\//.test(n) ? 0.8 : /^(p|bc|s)\//.test(n) ? 0.66 : 0);
/** Lọc trơn cho tấm vốn đã mềm (bóng, vòng xoay): khỏi làm nét, chỉ cần đừng để ô vuông lộ ra */
const chiLocTron = (key: string) => key === 'bong' || key.startsWith('Ynt_fs_');

function chepO(T: any, key: string): { o: OHinh[]; ten: string[] } {
  const t = T.get(key);
  const o: OHinh[] = [];
  const ten: string[] = [];
  for (const n in t.frames) {
    if (n !== '__BASE') {
      const f = t.frames[n];
      ten.push(n);
      o.push([f.cutX, f.cutY, f.cutWidth, f.cutHeight, key === 'a' ? mucTron(n) : 0]);
    }
  }
  return { o, ten };
}

/** Đưa canvas vào kho hình của Phaser: tải lên card đồ họa ngay, canvas dùng lại được cho tấm sau */
function dua(T: any, key: string, cv: HTMLCanvasElement): any {
  const q = T.create(key, cv);
  q.add('__BASE', 0, 0, 0, cv.width, cv.height);
  return q;
}

function dung(T: any, key: string): number {
  const t = T.get(key);
  if (chiLocTron(key)) {
    t.setFilter(LINEAR);
    return 1;
  }
  const src = t.getSourceImage();
  const { o, ten } = chepO(T, key);
  const c = cachCua(key);
  const cv = o.length ? lamNet(src, src.width, src.height, o, c) : null;
  if (!cv) {
    return 1;
  }
  const cu = T.exists(key + DUOI);
  const q = cu ? T.get(key + DUOI) : dua(T, key + DUOI, cv);
  if (cu) {
    q.source[0].updateSource(cv);
  }
  q.setFilter(LINEAR);
  ten.forEach((n, i) => {
    if (!q.has(n)) {
      const [x, y, w, h] = o[i];
      const g = t.frames[n];
      const f = q.add(n, 0, x * c.k, y * c.k, w * c.k, h * c.k);
      f.customPivot = g.customPivot;
      f.pivotX = g.pivotX;
      f.pivotY = g.pivotY;
    }
  });
  if (src.width * src.height > 1e6) {
    donNet();
  }
  return c.k;
}

/** Hệ số to của tấm nét cao thay cho tấm `key` ở khung f; 1 nghĩa là dùng tấm gốc */
export function heSoNet(T: any, key: string, f: string): number {
  let k = heSo.get(key);
  if (k === undefined || (k > 1 && !T.get(key + DUOI).has(f) && T.get(key).has(f))) {
    k = dung(T, key);
    heSo.set(key, k);
  }
  return k;
}

export const tenNet = (key: string): string => key + DUOI;

/** Card đồ họa vừa khởi động lại (máy ngủ dậy, trình điều khiển sập): mọi tấm nét phải dựng lại */
export const quenHet = (): void => heSo.clear();

/** Tấm gốc vừa vẽ lại (đổi áo, đổi tóc): lần dùng tới sẽ làm nét lại */
export function quenNet(key: string): void {
  heSo.delete(key);
}

/** Nền khu: mở việc làm nét từng dải, có phủ vân mặt đất (T68). Trống là máy không làm được */
export function moNen(bgKey: string, img: HTMLImageElement | ImageBitmap): TamDan | null {
  const mau = MAU_NEN[bgKey];
  const chat = mau && IMAGES.chatDat ? { hinh: IMAGES.chatDat, mau, san: IMAGES['da/' + bgKey] } : undefined;
  return moTamDan(img, img.width, img.height, CACH_NEN, chat);
}

/** Làm xong hết các dải: đưa vào kho hình dưới tên `key`. Trả hệ số to, 0 là hỏng */
export function xongNen(T: any, key: string, t: TamDan): number {
  const cv = dongTamDan(t, true);
  if (!cv) {
    return 0;
  }
  if (T.exists(key)) {
    T.remove(key);
  }
  dua(T, key, cv).setFilter(LINEAR);
  donNet();
  return CACH_NEN.k;
}

export { lamNetDuoc };
