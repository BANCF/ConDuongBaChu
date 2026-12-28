// Chọn khung hình nhân vật theo hướng và động tác.
import type { Hero } from '../types';
import { heldWeapon } from '../core/rules';
import { heroBeast } from '../core/ngoai-hinh';
import { prog } from '../core/progress';
import { game } from '../core/state';
import { BEASTS } from '../data/ngoai-hinh';
import { DANG_CU } from '../data/nguoi-net';
import { nguoiNet } from './nguoi-net';
import { tamYeu } from './tam-yeu';

export const weaponAway = () => game.shots.some((o) => o.k == 'spr' || o.k == 'axe' || o.k == 'ring') || game.whirl > game.t;

/** Khung của nhân vật: h/<ô cầm>/<hướng>/<khung>, ô cầm 0 là tay không (render/than-nhan-vat.ts). Trong ván của người khác thì là hA/... */
export const heroFrame = (p, r, i) => {
  const net = nguoiNet();
  return net ? `${net}/${r}/${DANG_CU[i] ?? 0}` : khungCu(r, i);
};

/** Khung của tấm ghép điểm ảnh cũ, dùng khi máy vẽ nhẹ hoặc dáng chưa có tranh nét cao */
const khungCu = (r, i) =>
  `${game.khung ?? 'h'}/${weaponAway() || heldWeapon() == 'tay' ? 0 : game.p.weaponIdx + 1}/${i == 12 || i == 13 ? 0 : r}/${i}`;

/** Nhịp của yêu hình (T51): 0..3 đứng, 4..9 chạy, 10 lấy đà, 11 ra đòn, 12 thu về, 13 trúng đòn */
function beastBeat(p: Hero, [run, idle]: [number, number]): number {
  if (p.dead || p.flash > 0) {
    return 13;
  }
  if (p.dash || game.gio) {
    return 11;
  }
  if (p.swing) {
    const u = p.swing.t / p.swing.d;
    return u < 0.3 ? 10 : u < 0.72 ? 11 : 12;
  }
  if (p.castT > 0) {
    return p.castT > 0.2 ? 10 : 11;
  }
  if (p.attackT > 0.12) {
    return 12;
  }
  return p.moving ? 4 + (Math.floor(game.t * run) % 6) : Math.floor(game.t * idle) % 4;
}

/** Người đang quay mặt sang trái: nhắm gần thẳng đứng thì giữ phía cũ, kẻo hình lật qua lật lại */
const leftward = new WeakMap<Hero, boolean>();

/** Khung yêu hình theo bản thể (T13, T19, T51): ba hướng; linh hồ ba, sáu, chín đuôi theo đại cảnh giới */
export function beastFrame(p: Hero): { f: string; fx: boolean } {
  const b = BEASTS[heroBeast()];
  const { r, c } = heroPose(p);
  const left = Math.abs(c) < 0.12 ? (leftward.get(p) ?? c < 0) : c < 0;
  leftward.set(p, left);
  const tam = b.tam[Math.min(prog.realm, b.tam.length) - 1];
  if (!tamYeu(tam)) {
    return { f: `${b.art}/0/0`, fx: left };
  }
  // hướng nhìn xuống và nhìn ngang vẽ quay sang phải, hướng nhìn lên vẽ quay sang trái
  return { f: `Y/${tam}/${r}/${beastBeat(p, b.nhip)}`, fx: r == 2 ? !left : left };
}

/** Yêu hình cao hơn người bấy nhiêu đơn vị: tên trên đầu nhấc theo */
export const beastTall = (): number => (game.p.form > 0 ? BEASTS[heroBeast()].cao : nguoiNet() ? 7 : 0);

const SHOW_T = 1.2;
let showAt = 0;

/** Bấm vào sân khấu ở màn tạo: quay sang hướng kế tiếp ngay */
export function turnShow() {
  showAt = (Math.floor(game.t / SHOW_T + showAt) + 1.01 - game.t / SHOW_T) % 4;
}

export function heroPose(p: Hero) {
  const T = game.t;
  const act = p.swing || p.castT > 0 || p.charging;
  // màn tạo nhân vật: đứng xoay cho xem đủ mặt trước, bên phải, sau lưng, bên trái
  if (game.mode == 'menu' && !act) {
    const q = Math.floor(T / SHOW_T + showAt + 4) % 4;
    return { r: [0, 1, 2, 1][q], fx: q == 3, i: 0, c: q == 3 ? -1 : 1 };
  }
  const a = !game.gio && (act || !p.moving) ? p.aim : p.ma;
  const c = Math.cos(a);
  const sp = p.swing && p.swing.spin && !(p.flash > 0);
  let r = Math.abs(c) > 0.4 ? 1 : Math.sin(a) > 0 ? 0 : 2;
  let fx = r == 1 && c < 0;
  if (sp) {
    const q = Math.floor(T * 19 + (c < 0 ? 2 : 0)) % 4;
    r = [1, 0, 1, 2][q];
    fx = q == 2;
  }
  let i = 0;
  if (p.dead) {
    i = (game.over ?? game.guc)?.t < 0.25 ? 12 : 13;
  } else if (p.flash > 0) {
    i = 9;
  } else if (p.castT > 0) {
    i = p.castT > 0.2 ? 10 : 11;
  } else if (p.swing) {
    const f = p.swing.fr || [5, 6, 7, 8];
    i = f[Math.min(f.length - 1, Math.floor((p.swing.t / p.swing.d) * f.length))];
  } else if (p.charging) {
    i = heldWeapon() == 'kiem' || heldWeapon() == 'dao' ? 6 : 5;
  } else if (p.dash || game.gio) {
    i = 2;
  } else if (p.moving && !game.cuoi) {
    i = 1 + (Math.floor(T * 11) % 4);
  }
  return {
    r,
    fx,
    i,
    /** cosin của hướng nhìn: âm là quay sang trái */
    c: sp ? (fx ? -1 : 1) : c,
  };
}
