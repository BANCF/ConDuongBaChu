// Sổ treo máy trống và cách chép (T102, docs/109). Dùng chung cho lõi và bản lưu.
import type { SoTreo } from '../data/treo-may';

export const treoMoi = (): SoTreo => ({ ngay: 0, dung: 0, moc: 0 });
export const chepTreo = (s: SoTreo): SoTreo => ({ ngay: s.ngay, dung: s.dung, moc: s.moc });
