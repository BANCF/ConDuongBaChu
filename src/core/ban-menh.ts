// Vũ khí bản mệnh (T10, docs/43): nhận chủ ở lò rèn, lớn lên khi chủ hạ yêu thú, thăng phẩm, độ kiếp cùng chủ, khí linh ra đòn.
import { burstFx, ringFx } from '../combat/fx';
import { BM, HO_CHU, KHI_LINH, THANG_PHAM, TRONG } from '../data/ban-menh';
import { ELEMENTS } from '../data/elements';
import { PHAM } from '../data/pham-cap';
import type { ElementId, Foe } from '../types';
import { playSound } from './audio';
import { addShield, hitFoe } from './damage';
import { addFx, addSparks, floatText } from './effects';
import { giaBanMenh } from './gia';
import { dist } from './math';
import { capForRealm, capOf, gradeColor, gradeName, phamOf } from './pham-cap';
import { prog, type GearItem } from './progress';
import { gearAt, type Cost, type GearAt } from './ren';
import { drawSpiritFlight } from '../render/ban-menh';
import { build, game } from './state';
import { pushNews } from './tin';
import { bmLevel, gearChanged, gearDef, rollAffix } from './trang-bi';

/** Vũ khí bản mệnh đang ở đâu: trong tay, ô phụ, hay trong túi */
export const bmItem = (): GearItem | undefined =>
  [prog.gear.eq.wp, prog.gear.eq.wp2, ...prog.gear.bag].find((i) => i?.bm !== undefined);

/** Đang cầm trên tay */
export function bmHeld(): GearItem | undefined {
  const i = prog.gear.eq[game?.p.weaponIdx == 1 ? 'wp2' : 'wp'];
  return i?.bm !== undefined ? i : undefined;
}

export const trongName = (lv: number) => `${TRONG[lv - 1]} trọng`;

/** Tiến độ tới trọng kế: [đã có, cần], hoặc null khi đã Cửu trọng */
export function bmStep(i: GearItem): [number, number] | null {
  const lv = bmLevel(i);
  return lv >= BM.need.length ? null : [i.bm! - BM.need[lv - 1], BM.need[lv] - BM.need[lv - 1]];
}

export const bindCost = (i: GearItem): Cost => ({ coin: giaBanMenh(i, capForRealm(prog.realm)), yeuCot: BM.yeuCot });

/** Vì sao chưa nhận chủ được, rỗng là được */
export function bindDeny(i: GearItem | undefined): string {
  if (prog.realm < BM.realm) {
    return 'Đột phá Trúc Cơ rồi mới có thể nhỏ máu nhận chủ.';
  }
  if (!i || gearDef(i).k != 'vuKhi') {
    return 'Chọn một vũ khí để nhận làm bản mệnh.';
  }
  if (i.bm !== undefined) {
    return 'Món này đã là bản mệnh của ngươi.';
  }
  const c = bindCost(i);
  return prog.coin < c.coin ? 'Thiếu linh thạch.' : prog.mat.yeuCot < c.yeuCot! ? 'Thiếu yêu cốt.' : '';
}

/** Nhận chủ. Đang có bản mệnh khác thì món cũ thành vũ khí thường, món mới nhận lại một nửa tu vi của nó. */
export function bindWeapon(a: GearAt): boolean {
  const i = gearAt(a);
  if (bindDeny(i) || !i) {
    return false;
  }
  const old = bmItem();
  const c = bindCost(i);
  prog.coin -= c.coin;
  prog.mat.yeuCot -= c.yeuCot!;
  i.bm = Math.floor((old?.bm ?? 0) * BM.doi);
  if (old) {
    delete old.bm;
    delete old.bmP;
  }
  fitRealm(i);
  risePham(i);
  pushNews(`${gearDef(i).n} đã nhận chủ`, gradeColor(i.g), gearDef(i).ic);
  gearChanged();
  return true;
}

/** Lên cấp cho hợp cảnh giới của chủ */
function fitRealm(i: GearItem): boolean {
  const up = capForRealm(prog.realm) - capOf(i.g);
  if (up <= 0) {
    return false;
  }
  i.g += up * PHAM.length;
  return true;
}

/** Qua mốc thăng phẩm nào mà chưa nhận thì nhận nốt */
function risePham(i: GearItem): boolean {
  const lv = bmLevel(i);
  let up = false;
  while ((i.bmP ?? 0) < THANG_PHAM.filter((q) => q <= lv).length) {
    i.bmP = (i.bmP ?? 0) + 1;
    if (phamOf(i.g) < PHAM.length - 1) {
      i.g++;
      i.af = rollAffix(i.b, i.g, PHAM[phamOf(i.g)].lines, i.af);
      up = true;
    }
  }
  return up;
}

/** Chủ hạ yêu thú được bấy nhiêu tu vi: vũ khí đang mặc nhận một phần, không trừ của chủ */
export function growWeapon(exp: number): void {
  const i = [prog.gear.eq.wp, prog.gear.eq.wp2].find((q) => q?.bm !== undefined);
  if (!i || exp <= 0) {
    return;
  }
  const was = bmLevel(i);
  i.bm = Math.min(BM.need[BM.need.length - 1], i.bm! + exp * BM.share);
  const lv = bmLevel(i);
  if (lv == was) {
    return;
  }
  const up = risePham(i);
  const c = gradeColor(i.g);
  pushNews(`${gearDef(i).n} lên ${trongName(lv)}${up ? `, thành ${gradeName(i.g)}` : ''}`, c, gearDef(i).ic);
  if (game?.p) {
    floatText(game.p.x, game.p.y - 58, `Linh tính ${trongName(lv)}`, c, 1.6);
    ringFx(game.p.x, game.p.y, 60, c, 0.6);
    playSound('unlock', 0.8, 0.5);
  }
  gearChanged();
}

/** Chủ qua Thiên Kiếp sang cảnh giới mới: vũ khí bản mệnh qua kiếp cùng, lên cấp hợp với chủ */
export function weaponAscend(): void {
  const i = bmItem();
  if (i && fitRealm(i)) {
    pushNews(`${gearDef(i).n} độ kiếp cùng ngươi, thành ${gradeName(i.g)}`, gradeColor(i.g), gearDef(i).ic);
    gearChanged();
  }
}

/** Hệ của khí linh: theo tương hợp của vũ khí, chưa khai thì theo linh căn đầu của chủ */
export const spiritEl = (i: GearItem): ElementId => i.el ?? build.root[0];

/** Đồng hồ của khí linh, tính theo ván */
let st = { of: null as unknown, hit: 0, guard: 0, bay: 0 };
const state = () => (st.of === game ? st : (st = { of: game, hit: 0, guard: 0, bay: 0 }));

/** Khí linh đang rời vai chủ đi đánh thì đừng vẽ ở vai */
export const spiritAway = () => state().bay > game.t;

function strike(i: GearItem, e: Foe, k: number) {
  const el = spiritEl(i);
  const p = game.p;
  const from = { x: p.x - Math.cos(p.aim) * 14, y: p.y - 20 };
  const l = KHI_LINH.bay;
  const ic = gearDef(i).ic;
  const spin = Math.atan2(e.y - from.y, e.x - from.x);
  let done = false;
  state().bay = game.t + l * 1.8;
  addFx({
    l: l * 1.8,
    lay: 1,
    up() {
      if (!done && this.t >= l) {
        done = true;
        if (!e.dead) {
          hitFoe(e, KHI_LINH.v, el, { noReact: 1, a: spin, knockback: 40 });
          burstFx(e.x, e.y - 12, 20, el);
        }
      }
    },
    draw() {
      drawSpiritFlight(ic, ELEMENTS[el].c, from, e, this.t / l, k);
    },
  });
  addSparks(from.x, from.y, ELEMENTS[el].c, 5, 60);
  playSound('swing', 1.5, 0.3);
}

/** Mỗi nhịp trong thế giới: khí linh tìm quái gần nhất mà đánh, chủ nguy thì khoác khiên */
export function stepWeaponSpirit(): void {
  const i = bmHeld();
  const p = game.p;
  if (!i || game.over || p.hp <= 0) {
    return;
  }
  const lv = bmLevel(i);
  const s = state();
  if (lv >= HO_CHU.trong && p.hp < p.max * HO_CHU.hp && s.guard <= game.t) {
    s.guard = game.t + HO_CHU.every;
    addShield(p.max * HO_CHU.v, HO_CHU.t);
    ringFx(p.x, p.y, 34, ELEMENTS[spiritEl(i)].c, 0.6);
    floatText(p.x, p.y - 58, 'Khí linh hộ chủ', ELEMENTS[spiritEl(i)].c, 1.2);
  }
  // chỉ ra tay khi chủ đang đánh nhau, đi ngang qua bãi quái ngủ thì để yên
  if (lv < KHI_LINH.trong || s.hit > game.t || game.t - (game.lastCombatT ?? -99) > 2) {
    return;
  }
  const near = game.foes
    .filter((e) => !e.dead && e.born <= 0 && !e.retreat && dist(e, p) < KHI_LINH.r + e.r)
    .sort((a, b) => dist(a, p) - dist(b, p));
  if (!near.length) {
    return;
  }
  const top = lv >= KHI_LINH.cuu.trong;
  s.hit = game.t + (top ? KHI_LINH.cuu.every : KHI_LINH.every);
  near.slice(0, top ? KHI_LINH.cuu.n : 1).forEach((e, k) => strike(i, e, k));
}
