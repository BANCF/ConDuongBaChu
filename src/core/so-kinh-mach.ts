// Sổ kinh mạch trống và cách chép (T81, docs/89). Dùng chung cho lõi và bản lưu.
import type { SoKinhMach } from '../data/kinh-mach';

export const kmMoi = (): SoKinhMach => ({ tp: [], xit: { linh: 0, the: 0, hon: 0 } });
export const chepKm = (s: SoKinhMach): SoKinhMach => ({ tp: [...s.tp], xit: { ...s.xit } });
