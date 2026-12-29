// Cột gió Thượng Không Phù Châu (T49, docs/54): bước vào vòng gió thì được nâng bay theo cung sang chỗ đã định. Chỉ người chơi dùng, yêu thú không bay theo.
// Đi bộ tự động và mũi tên chỉ đường không tính cột gió: khu nào cũng có cầu, cột gió là lối tắt và chỗ thoát thân.
import { ringFx } from '../combat/fx';
import { QUAI } from '../data/quai';
import type { Point, WindColumn } from '../types';
import { playSound } from './audio';
import { DONG, ghiDong } from './ghi-dong';
import { addSparks } from './effects';
import { clamp, dist, rand } from './math';
import { isHoiSinhChan } from './hoi-sinh';
import { game } from './state';
import { walking } from './tu-di';
import { settle, world } from './world';

/** Vòng gió dưới chân cột, dẹt theo mặt đất */
export const GIO_R = 26;
export const GIO_FLAT = 0.72;
/** Lên cao nhất chừng này điểm ảnh của hình (nhân với độ phóng của màn) */
export const GIO_CAO = 54;
/** Đơn vị bay được mỗi giây, và thời gian bay ngắn nhất, dài nhất */
const GIO_V = 330;
export const GIO_T = [0.8, 1.4] as const;
/** Đáp xuống thì gió dạt yêu thú quanh đó ra */
const DAP_R = 62;
const DAP_DAY = 190;

export const inGio = (pt: Point, g: Point, r = GIO_R): boolean => Math.hypot(pt.x - g.x, (pt.y - g.y) / GIO_FLAT) < r;

/** Cột gió đang đứng trong, hoặc null */
export const gioAt = (pt: Point, r = GIO_R): WindColumn | null => world.zone?.gio?.find((g) => inGio(pt, g, r)) ?? null;

/** Độ cao lúc này, 0 tới 1 */
export const gioCao = (): number => (game.gio ? Math.sin(Math.min(1, game.gio.t / game.gio.d) * Math.PI) : 0);

function rise(g: WindColumn): void {
  const p = game.p;
  const [x1, y1] = g.toi;
  const d = clamp(Math.hypot(x1 - p.x, y1 - p.y) / GIO_V, GIO_T[0], GIO_T[1]);
  ghiDong(DONG.bay, d, 0, { x: x1, y: y1 });
  game.gio = { x0: p.x, y0: p.y, x1, y1, t: 0, d };
  p.dash = null;
  p.swing = null;
  p.charging = null;
  p.vx = p.vy = 0;
  p.invulnT = Math.max(p.invulnT, 0.12);
  p.ma = Math.atan2(y1 - p.y, x1 - p.x);
  ringFx(p.x, p.y, 46, '#dff4ff', 0.5, 0);
  addSparks(p.x, p.y, '#ffffff', 10, 90, { up: 90 });
  playSound('swing', 0.6, 0.55);
}

function land(): void {
  const p = game.p;
  game.gio = null;
  game.gioKhoa = true;
  settle(p, 7);
  p.invulnT = Math.max(p.invulnT, 0.25);
  ringFx(p.x, p.y, DAP_R, '#dff4ff', 0.45, 0);
  addSparks(p.x, p.y, '#e8f6ff', 12, 120, { up: 26 });
  playSound('punch', 0.7, 0.4);
  for (const e of game.foes) {
    const d = dist(e, p);
    // linh thú, chúa vùng nặng quá, gió không đẩy nổi
    if (e.dead || e.k == 'boss' || QUAI[e.loai ?? '']?.elite || d > DAP_R) {
      continue;
    }
    const a = d < 1 ? rand(Math.PI * 2) : Math.atan2(e.y - p.y, e.x - p.x);
    e.vx += Math.cos(a) * DAP_DAY;
    e.vy += Math.sin(a) * DAP_DAY;
  }
}

/** Một nhịp: đang bay thì trả true, lúc đó không nhận phím, không ra chiêu, không trúng đòn */
export function stepGio(dt: number): boolean {
  const p = game.p;
  const f = game.gio;
  if (f) {
    f.t += dt;
    const u = Math.min(1, f.t / f.d);
    // lên chậm, giữa nhanh, xuống chậm
    const k = u * u * (3 - 2 * u);
    p.x = f.x0 + (f.x1 - f.x0) * k;
    p.y = f.y0 + (f.y1 - f.y0) * k;
    p.vx = p.vy = 0;
    p.invulnT = Math.max(p.invulnT, 0.12);
    if (rand() < 0.5) {
      addSparks(p.x + rand(-9, 9), p.y - 40 * gioCao(), '#e8f6ff', 1, 20, { up: -10 });
    }
    if (u >= 1) {
      land();
      return false;
    }
    return true;
  }
  if (game.mode != 'world' || game.over || game.guc || isHoiSinhChan() || game.talk || game.travel?.fade || !world.zone?.gio) {
    return false;
  }
  const g = gioAt(p);
  if (!g) {
    // ra khỏi vòng gió rồi thì vòng nào cũng bay được lại
    game.gioKhoa = false;
    return false;
  }
  if (game.gioKhoa || walking()) {
    return false;
  }
  rise(g);
  return true;
}

/** Lần đầu lại gần một cột gió trong ván thì nhắc một câu */
export function stepGioNhac(): void {
  if (game.gioTold || game.gio || !gioAt(game.p, GIO_R * 3.6)) {
    return;
  }
  game.gioTold = true;
  game.zoneNotice = { ten: 'Cột gió', text: 'Bước vào vòng gió để bay sang đảo bên kia, đang bay không trúng đòn', t: 3.4 };
}
