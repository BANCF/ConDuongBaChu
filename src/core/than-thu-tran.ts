// Linh thú đánh theo chủ (T84, docs/113): chỉ đánh con đang nhắm vào chủ, đòn thường đều nhịp, chiêu riêng có hồi. Hình chiêu ở combat/thu-chieu.ts.
import { hinhCan, hinhCau } from '../combat/thu-chieu';
import { CHIEU_THU } from '../combat/thu-chieu-lon';
import { LINH_LUC, THU_DON } from '../data/than-thu';
import type { Foe, Hero, HitOptions } from '../types';
import { addShield, hitFoe } from './damage';
import { floatText, later } from './effects';
import { angleTo, dist, rand } from './math';
import { prog } from './progress';
import { game } from './state';
import { heSoCua, kyLuc } from './than-thu';
import { isHoiSinhChan } from './hoi-sinh';
import { isMeditating } from './thien';
import { world } from './world';

/** Chỗ đứng và dáng của con thú quanh một người; người chơi khác trong khu cũng có riêng */
export interface Theo {
  x: number;
  y: number;
  t: number;
  trai: boolean;
  /** hướng nhìn: 0 trước, 1 ngang, 2 sau */
  r: number;
  di: boolean;
  /** con đang đánh, chỉ có ở linh thú của mình */
  dich: Foe | null;
  /** cú nhào: đi từ đâu tới đâu, cao bao nhiêu, đã được bao lâu */
  nhao: { x0: number; y0: number; x1: number; y1: number; cao: number; t: number; l: number } | null;
  /** độ cao đang nhấc khỏi đất */
  z: number;
}

const theo = new WeakMap<Hero, Theo>();
const traiCu = new WeakMap<Hero, boolean>();
/** Quay mặt sang trái: đi gần thẳng đứng thì giữ phía cũ, kẻo hình lật qua lật lại */
export function quayTrai(p: Hero): boolean {
  const c = Math.cos(p.moving ? p.ma : p.aim);
  const v = Math.abs(c) < 0.12 ? (traiCu.get(p) ?? c < 0) : c < 0;
  traiCu.set(p, v);
  return v;
}

/** Thú đứng cách người bấy nhiêu, xa hơn chừng kia thì nhảy thẳng tới */
const CACH = 26;
const XA = 300;

/** Đưa con thú đi tới giờ hiện tại: đang có kẻ địch thì vào tầm đánh, không thì lẽo đẽo sau lưng chủ. Gọi nhiều lần cùng một lúc cũng như một lần. */
export function diTheo(p: Hero): Theo {
  const lung = quayTrai(p) ? 1 : -1;
  let gx = p.x + lung * CACH;
  let gy = p.y + 5;
  let s = theo.get(p);
  if (!s || Math.hypot(s.x - p.x, s.y - p.y) > XA) {
    s = { x: gx, y: gy, t: game.t, trai: lung > 0, r: 1, di: false, dich: null, nhao: null, z: 0 };
    theo.set(p, s);
  }
  const dt = Math.min(0.1, Math.max(0, game.t - s.t));
  s.t = game.t;
  if (s.nhao) {
    const n = s.nhao;
    n.t += dt;
    const k = Math.min(1, n.t / n.l);
    s.x = n.x0 + (n.x1 - n.x0) * k;
    s.y = n.y0 + (n.y1 - n.y0) * k;
    s.z = Math.sin(k * Math.PI) * n.cao;
    s.di = true;
    s.r = 1;
    if (Math.abs(n.x1 - n.x0) > 2) {
      s.trai = n.x1 < n.x0;
    }
    if (k >= 1) {
      s.nhao = null;
      s.z = 0;
    }
    return s;
  }
  const e = s.dich && !s.dich.dead ? s.dich : null;
  if (e) {
    // đứng về phía mình đang có mặt, cách con mồi một thân, con đánh xa thì đứng xa
    const ben = s.x < e.x ? -1 : 1;
    const c = (prog.thu.linh && LINH_LUC[prog.thu.linh].xa ? THU_DON.xa : THU_DON.gan) + e.r;
    if (c < THU_DON.xa || Math.abs(dist(s, e) - c) > 26) {
      gx = e.x + ben * c;
      gy = e.y + 2;
    } else {
      gx = s.x;
      gy = s.y;
    }
  }
  const dx = gx - s.x;
  const dy = gy - s.y;
  const d = Math.hypot(dx, dy);
  // đang đứng thì phải lệch hẳn mới nhấc chân, khỏi giật từng chút
  s.di = d > (s.di ? 3 : e ? 8 : 15);
  if (s.di) {
    const v = Math.min(d, Math.max(e ? 170 : 70, d * 3.6) * dt);
    s.x += (dx / d) * v;
    s.y += (dy / d) * v;
    if (Math.abs(dx) > 4) {
      s.trai = dx < 0;
    }
    s.r = Math.abs(dx) > Math.abs(dy) * 0.7 ? 1 : dy > 0 ? 0 : 2;
  } else {
    s.r = e ? 1 : 0;
  }
  if (e && !s.di) {
    s.trai = e.x < s.x;
  }
  return s;
}

/** Nhào từ chỗ đang đứng tới một điểm */
export function nhaoToi(s: Theo, x: number, y: number, l: number, cao: number): void {
  s.nhao = { x0: s.x, y0: s.y, x1: x, y1: y, cao, t: 0, l };
}

let don = 0;
let chieu = 0;
let ho = 0;
let tim = 0;

/** Giờ hồi chiêu còn lại, cho giao diện và bài kiểm */
export const chieuCon = (): number => chieu;

const danhDuoc = (e: Foe): boolean =>
  !e.dead && e.born <= 0 && !e.retreat && !((e.invulnT ?? 0) > 0) && !((e.hideT ?? 0) > 0) && e.k != 'coc';

/** Chọn con đang nhắm vào chủ và gần chủ nhất. Không tự chọc bãi quái đang yên. */
function chonDich(p: Hero): Foe | null {
  const dangDanh = !!world.zone?.instance && game.t - (game.lastCombatT ?? -99) < 4;
  let gan: Foe | null = null;
  let d = THU_DON.tam as number;
  for (const e of game.foes as Foe[]) {
    if (!danhDuoc(e) || !(e.aggro || dangDanh)) {
      continue;
    }
    const q = dist(p, e) - e.r;
    if (q < d) {
      d = q;
      gan = e;
    }
  }
  return gan;
}

/** Thú đánh một nhát: lực tính theo công của chủ, không để lại ấn, không kích phản ứng */
export function thuDanh(e: Foe, co: number, o: HitOptions & { cham?: number; chay?: number } = {}): void {
  const id = prog.thu.linh;
  if (!id || e.dead) {
    return;
  }
  const p = game.p;
  const no = p.hp < p.max * 0.5 ? 1 + kyLuc(id, 'cuong_no') : 1;
  hitFoe(e, co * heSoCua(id) * no, LINH_LUC[id].el, { ...o, noReact: 1 });
  if (o.cham) {
    e.slow = Math.max(e.slow, o.cham);
  }
  if (o.chay) {
    e.burn = Math.max(e.burn, o.chay);
  }
}

function danhThuong(s: Theo, e: Foe, el: (typeof LINH_LUC)['giap_quy']['el'], xa: boolean, ben: 1 | -1): void {
  if (xa) {
    const l = Math.min(0.4, 0.12 + dist(s, e) / 420);
    hinhCau(s, e, el, l, ben);
    later(l, () => thuDanh(e, THU_DON.co));
    return;
  }
  const a = angleTo(s, e);
  nhaoToi(s, s.x + Math.cos(a) * 9, s.y + Math.sin(a) * 6, 0.16, 7);
  hinhCan(e, a, el, ben);
  thuDanh(e, THU_DON.co, { a });
}

/** Gọi mỗi bước, sau khi chủ đã đi: hộ chủ, tìm con để đánh, ra đòn */
export function stepLinhThu(dt: number): void {
  const p = game.p;
  const id = prog.thu.linh;
  if (!id || game.mode != 'world') {
    return;
  }
  const s = diTheo(p);
  don -= dt;
  chieu -= dt;
  ho -= dt;
  tim -= dt;
  if (p.dead || game.over || game.guc || isHoiSinhChan() || game.talk || game.gio || game.cuoi || isMeditating()) {
    s.dich = null;
    return;
  }
  const hoChu = kyLuc(id, 'ho_chu');
  if (hoChu && ho <= 0 && p.hp < p.max * 0.3) {
    ho = 40;
    addShield(p.max * hoChu, 5);
    floatText(p.x, p.y - 56, 'Hộ Chủ', '#9fe0c8', 1.1);
  }
  if (tim <= 0 || (s.dich && !danhDuoc(s.dich))) {
    tim = 0.25;
    const cu = s.dich;
    s.dich = chonDich(p);
    if (s.dich && !cu) {
      // mới vào trận: chiêu không nổ ngay giây đầu
      don = Math.max(don, 0.35);
      chieu = Math.max(chieu, 2.2);
    }
  }
  const e = s.dich;
  if (!e || s.nhao) {
    return;
  }
  const L = LINH_LUC[id];
  const tam = (L.xa ? THU_DON.xa + 34 : THU_DON.gan + 20) + e.r;
  if (dist(s, e) > tam) {
    return;
  }
  if (chieu <= 0) {
    chieu = L.ch.cd * (1 - kyLuc(id, 'nhanh_tri'));
    don = Math.max(don, 0.9);
    floatText(s.x, s.y - 46, L.ch.n, '#d8ffe8', 0.95);
    CHIEU_THU[L.ch.k](s, e, id);
    return;
  }
  if (don <= 0) {
    don = THU_DON.nhip;
    const ben = rand() < 0.5 ? 1 : -1;
    danhThuong(s, e, L.el, !!L.xa, ben);
    if (rand() < kyLuc(id, 'lien_kich')) {
      later(0.24, () => {
        if (!e.dead) {
          danhThuong(s, e, L.el, !!L.xa, ben == 1 ? -1 : 1);
        }
      });
    }
  }
}

/** Kẻ địch quanh một điểm mà thú đánh được */
export const quanh = (x: number, y: number, r: number): Foe[] =>
  (game.foes as Foe[]).filter((e) => danhDuoc(e) && Math.hypot(e.x - x, e.y - y) - e.r < r);
