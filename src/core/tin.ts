// Bảng tin góc màn (T30): lõi đẩy dòng tin như nhặt đồ, lĩnh ngộ chiêu, công pháp lên tầng; giao diện đọc và vẽ.
import { emit } from './events';
import { game } from './state';

export interface News {
  s: string;
  /** câu gốc, để gộp các dòng giống nhau liền nhau thành ×2, ×3 */
  base: string;
  n: number;
  c: string;
  /** giờ trong game lúc báo */
  t: number;
  /** khung hình biểu tượng, có thể trống */
  ic?: string;
}

/** Tối đa giữ bấy nhiêu dòng */
export const NEWS_KEEP = 24;
/** Cùng câu báo lại trong bấy nhiêu giây thì gộp */
const MERGE_SEC = 3;

export const news: News[] = [];

export function pushNews(s: string, c = '#f1e6c8', ic?: string) {
  const t = game ? game.t : 0;
  const last = news[news.length - 1];
  if (last && last.base == s && t - last.t < MERGE_SEC) {
    last.n++;
    last.s = `${s} ×${last.n}`;
    last.t = t;
  } else {
    news.push({ s, base: s, n: 1, c, t, ic });
    if (news.length > NEWS_KEEP) {
      news.shift();
    }
  }
  emit('news');
}

export function clearNews() {
  news.length = 0;
}
