// Sổ thú trống và cách chép (T59, T84). Dùng chung cho lõi và bản lưu.
import type { KyGiu, LinhId, NuoiThu, SoThu } from '../data/thu-cuoi';

export const nuoiMoi = (): NuoiThu => ({ cap: 1, exp: 0, sao: 0, xit: 0, ky: [] });
export const thuMoi = (): SoThu => ({ co: [], duyen: {}, ky: null, linh: null, cuoi: false, nuoi: {}, phien: 0 });

const chepNuoi = (n: NuoiThu): NuoiThu => ({ ...n, ky: n.ky.map((k): KyGiu => [...k]) });
export const chepThu = (s: SoThu): SoThu => ({
  co: [...s.co],
  duyen: { ...s.duyen },
  ky: s.ky,
  linh: s.linh,
  cuoi: s.cuoi,
  nuoi: Object.fromEntries(Object.entries(s.nuoi ?? {}).map(([k, n]) => [k as LinhId, chepNuoi(n)])),
  phien: s.phien ?? 0,
});
