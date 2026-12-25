// Ghi lại động tác vừa làm để gửi cho người chơi khác trong khu dựng lại (O07A, docs/55). Không ai xem thì không ghi.
import type { Point } from '../types';
import { game } from './state';

/** Loại động tác */
export const DONG = { danh: 0, chieu: 1, trong: 2, luot: 3, bay: 4 } as const;

/** Nhịp đánh thường: 0 tới 7 là nhịp trong chuỗi, 9 là nhát sau khi lướt */
export const NHIP_LUOT = 9;

export interface Dong {
  /** lúc làm, mili giây theo đồng hồ của người gửi */
  t: number;
  k: number;
  /** nhịp đánh, bậc trọng kích, mã chiêu, hoặc thời gian bay */
  v: number | string;
  /** góc đánh */
  a: number;
  /** đích so với chỗ đứng */
  x: number;
  y: number;
}

let so: Dong[] | null = null;
let gio = 0;

/** Bật hoặc tắt việc ghi */
export function batGhi(on: boolean): void {
  so = on ? (so ?? []) : null;
}

/** Đồng hồ của người gửi, lớp mạng đặt mỗi khung hình */
export function datGioGhi(ms: number): void {
  gio = ms;
}

/** Lấy hết phần đã ghi */
export function layDong(): Dong[] {
  const l = so ?? [];
  if (so) {
    so = [];
  }
  return l;
}

/** Tối đa bấy nhiêu động tác chờ gửi: quá thì bỏ cái cũ */
const MAX = 40;

export function ghiDong(k: number, v: number | string, a: number, to: Point): void {
  // trong ván dựng lại của người khác thì không ghi
  if (!so || game.khung) {
    return;
  }
  so.push({ t: gio, k, v, a, x: to.x - game.p.x, y: to.y - game.p.y });
  if (so.length > MAX) {
    so.shift();
  }
}
