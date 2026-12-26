// Thiên phú kinh mạch chạy trong trận (T81, docs/89). Như nội tại trang bị: chỉ chạy trong thế giới, sân luyện và bài đo không tính.
import { boltFx, burstFx, ringFx } from '../combat/fx';
import type { ThienPhuId } from '../data/kinh-mach';
import type { Foe } from '../types';
import { BODY_Y } from './constants';
import { addShield, healHero, hitFoe } from './damage';
import { addSparks, floatText, later } from './effects';
import { tpChay } from './kinh-mach';
import { dist } from './math';
import { game, napLinh } from './state';

interface TrangThai {
  of: unknown;
  /** hạn của các khoảng mạnh lên, theo giờ trong game */
  den: Partial<Record<ThienPhuId, number>>;
  /** giờ chạy lại được */
  nghi: Partial<Record<ThienPhuId, number>>;
  chieu: number;
  trung: number;
  an: WeakMap<Foe, number>;
  ban: boolean;
}
const moi = (): TrangThai => ({ of: game, den: {}, nghi: {}, chieu: 0, trung: 0, an: new WeakMap(), ban: false });
let st: TrangThai = moi();

function tt(): TrangThai {
  if (st.of !== game) {
    st = moi();
  }
  return st;
}
const KHONG = new Map<ThienPhuId, number>();
const co = () => (game && game.mode == 'world' ? tpChay() : KHONG);
const con = (id: ThienPhuId) => (tt().den[id] ?? -1) > game.t;

/** Hết giờ nghỉ thì trả true và tính lại giờ nghỉ */
function nghiXong(id: ThienPhuId, cho: number): boolean {
  const s = tt();
  if ((s.nghi[id] ?? -1) > game.t) {
    return false;
  }
  s.nghi[id] = game.t + cho;
  return true;
}

const gan = (r: number): Foe[] =>
  game.foes.filter((q) => !q.dead && q.born <= 0 && dist(q, game.p) < r + q.r).sort((a, b) => dist(a, game.p) - dist(b, game.p));

/** Nhân sát thương của đòn vào quái e */
export function tpDmg(e: Foe): number {
  const on = co();
  if (!on.size) {
    return 1;
  }
  const p = game.p;
  const mau = e.max > 0 ? e.hp / e.max : 1;
  let k = 1;
  const them = (id: ThienPhuId, duoc: boolean) => {
    if (duoc) {
      k += on.get(id) ?? 0;
    }
  };
  them('hai4', p.mp > p.mpMax * 0.6);
  them('liet2', mau > 0.7);
  them('sat2', mau < 0.3);
  them('huyet4', p.hp < p.max * 0.35);
  them('nhiep3', e.slow > 0);
  for (const id of ['liet4', 'hop2', 'chan3', 'sat4', 'phong2'] as const) {
    them(id, con(id));
  }
  return k;
}

/** Nhân phần sinh lực mất khi trúng đòn */
export function tpChiu(): number {
  const v = co().get('kim2');
  return v && game.p.hp < game.p.max * 0.5 ? 1 - v : 1;
}

export const tpToc = (): number => (co().has('sat4') && con('sat4') ? 0.12 : 0);

export function tpChieu(): void {
  const s = tt();
  if (co().has('liet4') && ++s.chieu >= 4) {
    s.chieu = 0;
    s.den.liet4 = game.t + 1.2;
    ringFx(game.p.x, game.p.y, 34, '#ffd36a', 0.35, 1);
  }
}

export function tpCuoi(): void {
  const on = co();
  if (on.has('hop2')) {
    tt().den.hop2 = game.t + 6;
  }
  const v = on.get('hop4');
  if (v) {
    const ds = gan(320);
    for (let i = 0; i < 4 && ds.length; i++) {
      const e = ds[i % ds.length];
      later(0.25 + i * 0.14, () => {
        if (!e.dead) {
          boltFx(game.p, e, '#ffe08a');
          burstFx(e.x, e.y - BODY_Y, 20, 'kim');
          hitFoe(e, v, null, { noReact: 1 });
        }
      });
    }
  }
}

export function tpHa(): void {
  const on = co();
  const p = game.p;
  if (on.has('hai3')) {
    napLinh(p.mpMax * on.get('hai3')!);
  }
  if (on.has('huyet2')) {
    healHero(p.max * on.get('huyet2')!);
  }
  if (on.has('sat4')) {
    tt().den.sat4 = game.t + 4;
  }
}

export function tpTrungDon(): void {
  const on = co();
  if (!on.size) {
    return;
  }
  const s = tt();
  const p = game.p;
  if (on.has('kim4') && p.hp > 0 && p.hp < p.max * 0.3 && nghiXong('kim4', 40)) {
    addShield(p.max * on.get('kim4')!, 6);
    ringFx(p.x, p.y, 34, '#ffe08a', 0.6);
    floatText(p.x, p.y - 60, 'Kim Thân Bất Hoại', '#ffe08a', 1.2);
  }
  if (on.has('chan3')) {
    s.den.chan3 = game.t + 3;
  }
  const ke = gan(110)[0];
  if (on.has('chan2') && ke && nghiXong('chan2', 1)) {
    addSparks(ke.x, ke.y - BODY_Y, '#ffb070', 8, 110);
    hitFoe(ke, on.get('chan2')!, null, { noReact: 1, a: Math.atan2(ke.y - p.y, ke.x - p.x), knockback: 60 });
  }
  if (on.has('chan4') && ++s.trung >= 4) {
    s.trung = 0;
    ringFx(p.x, p.y, 110, '#cfa468', 0.5);
    burstFx(p.x, p.y, 60, 'tho');
    for (const q of gan(110)) {
      q.slow = Math.max(q.slow, 1.5);
      hitFoe(q, on.get('chan4')!, null, { noReact: 1, a: Math.atan2(q.y - p.y, q.x - p.x), knockback: 120 });
    }
  }
}

export function tpLuot(): void {
  const on = co();
  if (on.has('phong2')) {
    tt().den.phong2 = game.t + 2;
  }
  const v = on.get('phong4');
  if (v && nghiXong('phong4', 3)) {
    const { x, y } = game.p;
    ringFx(x, y, 22, '#b08cff', 0.5);
    later(0.5, () => {
      burstFx(x, y - 8, 58, 'loi');
      for (const q of game.foes) {
        if (!q.dead && dist(q, { x, y }) < 66 + q.r) {
          hitFoe(q, v, null, { noReact: 1 });
        }
      }
    });
  }
}

export function tpBao(e: Foe): void {
  const on = co();
  const s = tt();
  // đòn của Hồn Ấn cũng bạo kích được: không để nó tự gọi lại mình
  if (s.ban || !on.size) {
    return;
  }
  if (on.has('nhiep2')) {
    e.slow = Math.max(e.slow, on.get('nhiep2')!);
  }
  const v = on.get('nhiep4');
  if (v) {
    const n = (s.an.get(e) ?? 0) + 1;
    s.an.set(e, n % 3);
    if (n >= 3 && !e.dead) {
      s.ban = true;
      burstFx(e.x, e.y - BODY_Y, 34, 'loi');
      hitFoe(e, v, null, { noReact: 1 });
      s.ban = false;
    }
  }
}
