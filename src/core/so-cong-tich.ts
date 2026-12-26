// Sổ công tích trống và cách chép (T79, docs/88). Dùng chung cho lõi và bản lưu.
import type { CtDem, SoCongTich } from '../data/cong-tich';

export const ctDemMoi = (): CtDem => ({
  ne: 0,
  buoc: 0,
  khongTrung: 0,
  ren: 0,
  thien: 0,
  bi: 0,
  viecMon: 0,
  dan: 0,
  vq: 0,
  phanUng: 0,
  kiep: 0,
  monCong: 0,
  monBac: 0,
  ta: 0,
  khu: [],
});

export const ctMoi = (): SoCongTich => ({ nhan: {}, mo: {}, bac: 0, dem: ctDemMoi() });

export const chepCt = (s: SoCongTich): SoCongTich => ({
  nhan: { ...s.nhan },
  mo: { ...s.mo },
  bac: s.bac,
  dem: { ...s.dem, khu: [...s.dem.khu] },
});
