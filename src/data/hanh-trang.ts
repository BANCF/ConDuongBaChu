// Hành trang T09 phần A (docs/34): ô trang bị, túi, công dụng món T02. Chỉ dữ liệu.
import type { ElementId } from '../types';

export type EquipSlotId = 'wp' | 'wp2' | 'mu' | 'ao' | 'giay' | 'phapBao' | 'gang' | 'dai' | 'ngoc' | 'z' | 'x';

/** Ô quanh nhân vật: [mã, tên, biểu tượng mờ khi trống, cột, cỡ lớn] theo thứ tự trên xuống */
export const EQUIP_SLOTS: [EquipSlotId, string, string, 'ngoaiTrai' | 'trai' | 'phai' | 'ngoaiPhai', boolean][] = [
  ['phapBao', 'Pháp bảo', 'i/bagua', 'ngoaiTrai', false],
  ['gang', 'Găng', 'i/bracer', 'ngoaiTrai', false],
  ['dai', 'Đai', 'i/trophies12', 'ngoaiTrai', false],
  ['ngoc', 'Ngọc bội', 'i/jade', 'ngoaiTrai', false],
  ['wp', 'Vũ khí cầm tay', 'i/sword', 'trai', true],
  ['wp2', 'Vũ khí đổi (Q)', 'i/sword', 'trai', true],
  ['mu', 'Mũ', 'i/mask', 'phai', true],
  ['ao', 'Áo', 'i/trophies3', 'phai', true],
  ['giay', 'Giày', 'i/boot', 'phai', true],
  ['z', 'Dùng nhanh Z', 'i/potion', 'ngoaiPhai', false],
  ['x', 'Dùng nhanh X', 'i/gourd', 'ngoaiPhai', false],
];

/** Túi: số cột và số hàng mỗi trang, sức chứa */
export const BAG_COLS = 10;
export const BAG_ROWS = 4;
export const BAG_CAP = 300;

/** Món T02 trong túi: biểu tượng, công dụng */
export const BAG_ITEMS = {
  yeuDan: { ic: 'i/pearl', use: 'Luyện tầng Linh mạch' },
  tinhHuyet: { ic: 'i/trophies16', use: 'Luyện tầng Thể mạch' },
  yeuHon: { ic: 'i/trophies4', use: 'Luyện tầng Hồn mạch' },
} as const;

/** Thứ tự xếp: theo loại rồi theo hệ */
export const BAG_ORDER = ['yeuDan', 'tinhHuyet', 'yeuHon'] as const;
export const ELEMENT_ORDER: ElementId[] = ['kim', 'moc', 'thuy', 'hoa', 'tho', 'bang', 'phong', 'loi'];
