// Sổ thú trống và cách chép (T59). Dùng chung cho lõi và bản lưu.
import type { SoThu } from '../data/thu-cuoi';

export const thuMoi = (): SoThu => ({ co: [], duyen: {}, ky: null, linh: null, cuoi: false });
export const chepThu = (s: SoThu): SoThu => ({ co: [...s.co], duyen: { ...s.duyen }, ky: s.ky, linh: s.linh, cuoi: s.cuoi });
