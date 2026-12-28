// Lịch hôm nay cho trang chủ (T119): kỳ ngộ 20 phút một lượt, lễ theo mùa, kỳ vòng quay. Đọc thẳng bảng số của game nên trang nói đúng như trong game.
import { KN_MO, KN_NHIP, KN_THU_TU, KY_NGO, type KnId } from './data/ky-ngo';
import { LE_HOI, LICH_LE } from './data/le-hoi';
import { VQ_KY, VQ_MOC, VQ_NGAY } from './data/vong-quay';

const PHUT = 60_000;
const NGAY = 86_400_000;

export interface LuotTrang {
  id: KnId;
  ten: string;
  chu: string;
  tu: number;
  den: number;
}

/** Mấy lượt kỳ ngộ tới, kể cả lượt đang mở. Cùng cách tính với core/ky-ngo-lich.ts (có bài kiểm so hai bên). */
export function luotToi(t: number, n: number): LuotTrang[] {
  const nay = Math.floor(t / KN_NHIP);
  const dau = t < nay * KN_NHIP + KN_MO ? nay : nay + 1;
  return Array.from({ length: n }, (_, i) => {
    const id = KN_THU_TU[(dau + i) % KN_THU_TU.length];
    const tu = (dau + i) * KN_NHIP;
    return { id, ten: KY_NGO[id].n, chu: KY_NGO[id].chu, tu, den: tu + KN_MO };
  });
}

const soNgay = (t: number): number => {
  const d = new Date(t);
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
};
const dauNgay = (so: number): number => new Date(Math.floor(so / 10000), (Math.floor(so / 100) % 100) - 1, so % 100).getTime();
const ngayThang = (so: number): string => `${so % 100}/${Math.floor(so / 100) % 100}`;

/** Lễ đang mở, không có thì lễ sắp tới */
export function leTrang(t: number): { ten: string; chu: string; dang: boolean; ngay: string } | null {
  const d = soNgay(t);
  const l = LICH_LE.find((x) => x.den >= d);
  if (!l) return null;
  const dang = d >= l.tu;
  return {
    ten: LE_HOI[l.id].n,
    chu: LE_HOI[l.id].chu,
    dang,
    ngay: dang ? `Đang mở, đến hết ${ngayThang(l.den)}` : `Mở ngày ${ngayThang(l.tu)}`,
  };
}

/** Kỳ vòng quay đang mở và số ngày còn lại */
export function quayTrang(t: number): { ten: string; con: number } | null {
  const lech = Math.round((dauNgay(soNgay(t)) - dauNgay(VQ_MOC)) / NGAY);
  if (lech < 0) return null;
  return { ten: VQ_KY[Math.floor(lech / VQ_NGAY) % VQ_KY.length].ten, con: VQ_NGAY - (lech % VQ_NGAY) };
}

export const gioPhut = (t: number): string => {
  const d = new Date(t);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

/** "đang mở, còn 5 phút" hoặc "còn 12 phút" */
export function tinhTrang(l: LuotTrang, t: number): string {
  if (t >= l.tu) return `đang mở, còn ${Math.max(1, Math.ceil((l.den - t) / PHUT))} phút`;
  const p = Math.ceil((l.tu - t) / PHUT);
  return p < 60 ? `còn ${p} phút` : `còn ${Math.floor(p / 60)} giờ ${p % 60 ? `${p % 60} phút` : ''}`.trim();
}
