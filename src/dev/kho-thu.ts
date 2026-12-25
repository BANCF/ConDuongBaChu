// Kho lưu riêng của nhân vật thử (T61): mọi khóa nằm sau một chữ đầu, không lẫn với ô lưu thật.
import type { SaveStorage } from '../save/store';

export const TIEN_TO = 'thu.';

export const khoRieng = (base: SaveStorage): SaveStorage => ({
  getItem: (k) => base.getItem(TIEN_TO + k),
  setItem: (k, v) => base.setItem(TIEN_TO + k, v),
  removeItem: (k) => base.removeItem(TIEN_TO + k),
});
