// Cửa vào nhân vật thử (T61): chỉ khi game mở trên chính máy này. Bản dựng cho bài kiểm thì phải ghi thêm `nhanvat` trên địa chỉ.
import type { SaveFile } from '../save/schema';
import type { SaveStorage, SaveStore } from '../save/store';

export const mayNha = (host: string, gia: boolean, search: string) =>
  ['localhost', '127.0.0.1', '[::1]'].includes(host) && (!gia || search.includes('nhanvat'));

/** Trả về hàm gọi khi rời nhân vật thử. Bản mở công khai thì không tải thêm gì. */
export async function ganThu(base: SaveStorage | null, play: (store: SaveStore, save: SaveFile) => void) {
  if (!base || !mayNha(location.hostname, import.meta.env.VITE_GIA_LAP === '1', location.search)) {
    return null;
  }
  return (await import('./bang-thu')).ganNhanVatThu({ base, play }).roi;
}
