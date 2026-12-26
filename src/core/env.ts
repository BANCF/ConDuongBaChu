// Truy cập trang và mức chuyển động: theo cài đặt của máy, hoặc theo lựa chọn trong Cài đặt của trò chơi (T59).

export const $ = (s: string): any => document.querySelector(s);

export const isNarrow = () => typeof innerWidth == 'number' && innerWidth < 760;

const may = typeof matchMedia == 'function' ? matchMedia('(prefers-reduced-motion:reduce)') : null;

/** Đang giảm chuyển động: cánh, hào quang, nước đứng yên, màn hình không rung */
export let reducedMotion = !!may?.matches;

/** Máy đang tắt hiệu ứng hoạt ảnh trong cài đặt của nó */
export const mayTatDong = (): boolean => !!may?.matches;

export type DongLevel = 'tu' | 'du' | 'giam';

const goc = new WeakMap<MediaList, string>();
/** Áp mức chuyển động cho hình trong trận và cho cả các khối giảm chuyển động của giao diện */
export function datChuyenDong(k: DongLevel): void {
  reducedMotion = k === 'tu' ? mayTatDong() : k === 'giam';
  for (const to of typeof document == 'undefined' ? [] : document.styleSheets) {
    // bảng kiểu lấy từ nơi khác (phông chữ) thì trình duyệt không cho đọc
    if (to.href && !to.href.startsWith(location.origin)) {
      continue;
    }
    for (const r of to.cssRules) {
      if (!(r instanceof CSSMediaRule)) {
        continue;
      }
      const cu = goc.get(r.media) ?? r.media.mediaText;
      if (cu.includes('prefers-reduced-motion')) {
        goc.set(r.media, cu);
        r.media.mediaText = k === 'tu' ? cu : k === 'giam' ? 'all' : 'not all';
      }
    }
  }
}
