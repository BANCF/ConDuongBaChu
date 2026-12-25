// Sổ phúc lợi, tủ ngoại trang và sổ vòng quay trống, và cách chép chúng (T41, T42, T57). Dùng chung cho lõi và bản lưu.
import type { PhucLoi, SoVongQuay, TuNgoaiTrang } from '../types';

/** Sổ trống của nhân vật mới */
export const phucLoiMoi = (): PhucLoi => ({
  thang: 0,
  lan: 0,
  ruong: 0,
  ngay: 0,
  bay: 0,
  khoa: 0,
  viec: {},
  hop: 0,
  ky: 0,
  kn: 0,
  knNgay: 0,
  knTong: 0,
  vuong: 0,
  ngoc: 0,
  le: null,
});
export const chepPhucLoi = (p: PhucLoi): PhucLoi => ({
  ...p,
  viec: { ...p.viec },
  le: p.le ? { ...p.le, doi: { ...p.le.doi } } : null,
});
export const tuMoi = (): TuNgoaiTrang => ({ co: [], mac: {}, an: [] });
export const chepTu = (t: TuNgoaiTrang): TuNgoaiTrang => ({ co: [...t.co], mac: { ...t.mac }, an: [...t.an] });

/** Băm mốc tạo và đạo hiệu thành hạt nguyên dương 31-bit cho vòng quay */
export function gieoHatVq(moc: number, ten = ''): number {
  let h = (Math.floor(moc) ^ 0x811c9dc5) >>> 0;
  for (let i = 0; i < ten.length; i++) {
    h = Math.imul(h ^ ten.charCodeAt(i), 0x01000193) >>> 0;
  }
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b) >>> 0;
  h = (h ^ (h >>> 16)) & 0x7fffffff;
  return h || 1;
}

/** Sổ vòng quay trống; hat = 0 nghĩa là chưa gieo (lõi sẽ gieo một lần qua rand() khi cần) */
export const vqMoi = (hat = 0): SoVongQuay => ({ hat, ky: -1, o: [], mien: 0, bao: -1 });
export const chepVq = (v: SoVongQuay): SoVongQuay => ({ ...v, o: [...v.o] });
