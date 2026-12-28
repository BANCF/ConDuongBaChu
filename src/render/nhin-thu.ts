// Tham số địa chỉ ?nhin=1.25 hoặc ?nhin=1.5 để thử mức phóng trên điện thoại ở bản kiểm/localhost (T122).
import type { ZoomOption } from './view';

const CAC_MUC: Record<string, number> = {
  '1.25': 1.25,
  '1.5': 1.5,
};

/** Chỉ cho phép ở localhost và bản dev/bản kiểm (VITE_GIA_LAP=1); bản phát hành luôn trả 1 */
export function heSoNhin(host: string, search: string, choPhep: boolean): number {
  if (!choPhep || !['localhost', '127.0.0.1', '[::1]'].includes(host)) {
    return 1;
  }
  const v = new URLSearchParams(search).get('nhin');
  return (v && CAC_MUC[v]) || 1;
}

/** Đọc hệ số phóng thử hiện tại từ địa chỉ trang */
export function nhinThuHienTai(): number {
  if (typeof location === 'undefined') {
    return 1;
  }
  const choPhep = import.meta.env.DEV || import.meta.env.VITE_GIA_LAP === '1';
  return heSoNhin(location.hostname, location.search, choPhep);
}

/** Nhân mức phóng điện thoại khi đang thử ?nhin=1.25 hoặc ?nhin=1.5; bình thường giữ nguyên */
export function apNhinThu(opt: ZoomOption): ZoomOption {
  const k = nhinThuHienTai();
  return k === 1 ? opt : { ...opt, zoom: opt.zoom * k };
}

/** Bội số chia khung vẽ sao cho viewW * zoom ra đúng số nguyên điểm ảnh */
export function buocChanZoom(z: number): number {
  if (z % 1 === 0) {
    return 1;
  }
  if ((z * 2) % 1 === 0) {
    return 2;
  }
  if ((z * 4) % 1 === 0) {
    return 4;
  }
  return 8;
}
