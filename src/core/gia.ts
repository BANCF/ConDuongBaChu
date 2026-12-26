// Tính giá theo quy chuẩn (T32, docs/38): tách số linh thạch ra bốn phẩm, giá sách, giá món, giá bán lại, giá rèn.
import {
  BAN_LAI,
  GIA_BAC,
  GIA_CAP,
  GIA_DAN,
  GIA_GOC,
  GIA_NGUYEN_LIEU,
  GIA_REN,
  GIA_SACH_BAC,
  GIA_SACH_HUYEN,
  LINH_THACH,
  LINH_THACH_RATE,
} from '../data/gia';
import { DI_VAT, type DiId } from '../data/di-vat';
import { GEAR } from '../data/trang-bi';
import { capOf, phamOf } from './pham-cap';
import type { GearItem } from './progress';

export type LoaiGia = keyof typeof GIA_GOC;
export type NguyenLieu = keyof typeof GIA_NGUYEN_LIEU;

const viens = (v: number) => Math.max(1, Math.round(v));

/** Giá gốc của một loại hàng ở bậc phẩm cấp g */
export const giaGoc = (loai: LoaiGia, g: number) => GIA_GOC[loai][phamOf(g)] * GIA_CAP ** capOf(g);

/** Công pháp, vũ kỹ bậc g */
export function giaSach(g: number): number {
  const cap = capOf(g);
  return cap ? GIA_SACH_HUYEN[phamOf(g)] * GIA_SACH_BAC ** (cap - 1) : giaGoc('sach', g);
}

const gearBase = (i: GearItem) => giaGoc('trangBi', GEAR[i.b].cap * 4 + phamOf(i.g));

/** Mua một món trang bị của Đa Bảo Các: đúng giá gốc theo phẩm cấp (T34) */
export const muaTrangBi = (i: GearItem) => gearBase(i);
/** Bán một món trang bị cho Đa Bảo Các */
export const banTrangBi = (i: GearItem) => viens(gearBase(i) * (1 + GIA_BAC * i.r) * BAN_LAI.trangBi);
/** Bán một món tạp vật phẩm ph (0 tới 3) */
export const banTapVat = (ph: number) => viens(GIA_GOC.tapVat[ph] * BAN_LAI.tapVat);
export const muaNguyenLieu = (k: NguyenLieu) => GIA_NGUYEN_LIEU[k];
export const banNguyenLieu = (k: NguyenLieu) => viens(GIA_NGUYEN_LIEU[k] * BAN_LAI.nguyenLieu);

/** Một phần tinh hoa dị vật (T58): bán đúng giá, vì người ta tranh nhau mua */
export const banDiVat = (id: DiId) => DI_VAT[id].gia;

export const giaDan = (id: string) => GIA_DAN[id] ?? 0;
export const banDan = (id: string) => viens(giaDan(id) * BAN_LAI.dan);

/** Linh thạch cho bậc cường hóa kế tiếp */
export const giaCuong = (i: GearItem) => viens(gearBase(i) * GIA_REN.cuong[i.r]);
export const giaHop = (i: GearItem) => viens(gearBase(i) * GIA_REN.hop);
/** Nhỏ máu nhận chủ (T10): món lên luôn cấp hợp với chủ nên tính theo giá gốc ở cấp đó */
export const giaBanMenh = (i: GearItem, cap: number) =>
  viens(giaGoc('trangBi', Math.max(cap, capOf(i.g)) * 4 + phamOf(i.g)) * GIA_REN.banMenh);
/** Tinh luyện: tính theo món phẩm trên sẽ ra lò */
export const giaLuyen = (i: GearItem) =>
  viens(giaGoc('trangBi', GEAR[i.b].cap * 4 + Math.min(3, phamOf(i.g) + 1)) * GIA_REN.luyen);
/** Tẩy luyện dòng phụ: 0,2 lần giá gốc của món, mỗi dòng khóa nhân đôi (T83) */
export const giaTay = (i: GearItem, khoa = 0) => viens(gearBase(i) * GIA_REN.tay * 2 ** Math.max(0, khoa));
/** Tháo một viên ngọc khảm: 0,05 lần giá gốc của món (T83) */
export const giaThaoNgoc = (i: GearItem) => viens(gearBase(i) * GIA_REN.thao);

/** Tách số viên Hạ phẩm thành [số viên, phẩm] từ phẩm cao xuống, bỏ phẩm nào không có viên */
export function tachLinhThach(n: number): [number, number][] {
  const out: [number, number][] = [];
  let left = Math.max(0, Math.floor(n));
  for (let ph = LINH_THACH.pham.length - 1; ph >= 0; ph--) {
    const one = LINH_THACH_RATE ** ph;
    const k = Math.floor(left / one);
    if (k) {
      out.push([k, ph]);
      left -= k * one;
    }
  }
  return out.length ? out : [[0, 0]];
}

/** Cách ghi giá: nếu chia hết thì ghi trọn bằng linh thạch phẩm ph, không thì tách ra */
export function ghiGia(n: number, ph?: number): [number, number][] {
  const one = LINH_THACH_RATE ** (ph ?? 0);
  return ph !== undefined && n >= one && n % one == 0 ? [[n / one, ph]] : tachLinhThach(n);
}

/** "4 trung 5 hạ" */
export const chuLinhThach = (n: number, ph?: number) =>
  ghiGia(n, ph)
    .map(([k, p]) => `${k} ${LINH_THACH.pham[p].ngan}`)
    .join(' ');
