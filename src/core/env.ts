// Truy cập trang và tùy chọn giảm chuyển động của máy.

export const $ = (s: string): any => document.querySelector(s);

export const isNarrow = () => typeof innerWidth == 'number' && innerWidth < 760;

export const reducedMotion = typeof matchMedia == 'function' && matchMedia('(prefers-reduced-motion:reduce)').matches;
