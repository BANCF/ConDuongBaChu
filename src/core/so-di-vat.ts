// Sổ dị vật trống và cách chép (T58). Dùng chung cho lõi và bản lưu.
import type { SoDiVat } from '../data/di-vat';

export const diMoi = (): SoDiVat => ({ dau: {}, phan: {}, tang: {}, dung: null });
export const chepDi = (s: SoDiVat): SoDiVat => ({ dau: { ...s.dau }, phan: { ...s.phan }, tang: { ...s.tang }, dung: s.dung });
