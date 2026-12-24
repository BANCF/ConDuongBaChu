// Nhật khóa (T41, docs/47): đếm việc trong ngày. Các phần khác của lõi chỉ gọi noteDay.
import { KN_NHIP } from '../data/ky-ngo';
import { NHAT_KHOA, type NgayId } from '../data/phuc-loi';
import { emit } from './events';
import { DAY, dayOf, now } from './gio';
import { prog } from './progress';
import { game } from './state';
import { pushNews } from './tin';

/** Sang ngày mới thì mở sổ mới. Đồng hồ máy vặn lùi thì giữ nguyên sổ đang có. */
export function syncDay(): void {
  if (!now()) {
    return;
  }
  const d = dayOf();
  const pl = prog.pl;
  // máy từng chạy nhầm giờ tương lai thì sổ kẹt tới tận ngày đó: lệch quá hai ngày thì kéo về hôm nay, mai lại nhận bình thường
  if (Math.max(pl.khoa, pl.ngay) > dayOf(now() + 2 * DAY)) {
    pl.khoa = d;
    pl.ngay = Math.min(pl.ngay, d);
    pl.kn = Math.min(pl.kn, Math.floor(now() / KN_NHIP));
  }
  if (d > pl.khoa) {
    pl.khoa = d;
    pl.viec = { vao: 1 };
    pl.hop = 0;
    pl.knNgay = 0;
    emit('phucLoi');
  }
}

export const dayAt = (k: NgayId): number => Math.min(NHAT_KHOA[k].so, prog.pl.viec[k] ?? 0);
export const dayDone = (k: NgayId): boolean => dayAt(k) >= NHAT_KHOA[k].so;

/** Làm xong một phần việc trong ngày */
export function noteDay(k: NgayId, n = 1): void {
  if (game?.mode !== 'world' || !now()) {
    return;
  }
  syncDay();
  if (dayDone(k)) {
    return;
  }
  prog.pl.viec[k] = (prog.pl.viec[k] ?? 0) + n;
  emit('progress');
  if (dayDone(k)) {
    pushNews(`Nhật khóa xong: ${NHAT_KHOA[k].n}`, '#ffd98a', 'i/scroll');
    emit('phucLoi');
  }
}
