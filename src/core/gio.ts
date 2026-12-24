// Đồng hồ cho sự kiện (T41): lõi không tự đọc giờ máy. Vòng lặp chính đặt mốc mỗi khung; chưa ai đặt thì là 0 và mọi sự kiện nằm im.
let ms = 0;
let fixed: number | null = null;

export const setNow = (v: number): void => {
  ms = fixed ?? v;
};
/** Giữ yên đồng hồ để thử; null thì chạy lại theo giờ máy */
export const fixNow = (v: number | null): void => {
  fixed = v;
  ms = v ?? ms;
};
export const now = (): number => ms;

/** Ngày theo giờ máy người chơi, dạng 20261225 */
export function dayOf(t = ms): number {
  const d = new Date(t);
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
}
export const monthOf = (day: number): number => Math.floor(day / 100);
/** 0 giờ của ngày dạng 20261225 */
export const dayStart = (day: number): number =>
  new Date(Math.floor(day / 10000), (Math.floor(day / 100) % 100) - 1, day % 100).getTime();
export const DAY = 86_400_000;
/** Thứ Hai đầu tuần, dạng 20261221 */
export function weekOf(t = ms): number {
  const d = new Date(t);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return dayOf(d.getTime());
}
/** 0 giờ thứ Hai tuần sau */
export const nextWeek = (t = ms): number => dayStart(weekOf(dayStart(weekOf(t)) + 7.5 * DAY));

/** 6:05, 1:02:03; từ một ngày trở lên thì ghi "3 ngày 4 giờ" */
export function clockText(left: number): string {
  const s = Math.max(0, Math.ceil(left / 1000));
  if (s >= 86400) {
    const h = Math.floor((s % 86400) / 3600);
    return `${Math.floor(s / 86400)} ngày${h ? ` ${h} giờ` : ''}`;
  }
  const two = (n: number) => String(n).padStart(2, '0');
  const h = Math.floor(s / 3600);
  return h ? `${h}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}` : `${Math.floor(s / 60)}:${two(s % 60)}`;
}
/** Giờ trong ngày, dạng 14:20 */
export function hourText(t: number): string {
  const d = new Date(t);
  return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
}
/** 20261225 thành 25/12 */
export const dayText = (day: number): string => `${day % 100}/${Math.floor(day / 100) % 100}`;
