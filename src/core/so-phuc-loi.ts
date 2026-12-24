// Sổ phúc lợi và tủ ngoại trang trống, và cách chép chúng (T41, T42). Dùng chung cho lõi và bản lưu.
import type { PhucLoi, TuNgoaiTrang } from '../types';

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
