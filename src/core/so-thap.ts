// Sổ Vấn Tâm Tháp trống và cách chép (T43). Dùng chung cho lõi và bản lưu.
import type { SoThap } from '../types';

export const thapMoi = (): SoThap => ({ tuan: 0, tang: 0, phuc: {}, ruong: 0, cao: 0, cho: false });
export const chepThap = (t: SoThap): SoThap => ({ ...t, phuc: { ...t.phuc } });
