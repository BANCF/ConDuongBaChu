// Hành trang T09 (docs/34): công dụng và thứ tự xếp món T02 trong túi. Ô trang bị nằm ở trang-bi.ts (T31). Chỉ dữ liệu.
import type { ElementId } from '../types';

/** Món T02 trong túi: biểu tượng, công dụng */
export const BAG_ITEMS = {
  yeuDan: { ic: 'i/pearl', use: 'Luyện tầng Linh mạch' },
  tinhHuyet: { ic: 'i/trophies16', use: 'Luyện tầng Thể mạch' },
  yeuHon: { ic: 'i/trophies4', use: 'Luyện tầng Hồn mạch' },
} as const;

/** Thứ tự xếp: theo loại rồi theo hệ */
export const BAG_ORDER = ['yeuDan', 'tinhHuyet', 'yeuHon'] as const;
export const ELEMENT_ORDER: ElementId[] = ['kim', 'moc', 'thuy', 'hoa', 'tho', 'bang', 'phong', 'loi'];
