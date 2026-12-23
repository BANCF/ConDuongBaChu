// Hạ quái: nhận tu vi, linh khí vào đan điền, món rơi nằm trên đất tự hút vào người (docs/11).
import { ELEMENTS } from '../data/elements';
import { QUAI } from '../data/quai';
import { REGIONS } from '../data/regions';
import { realmName } from './char-sheet';
import { LENH_ELITE_RATE } from '../data/bi-canh';
import { DROP_MAGNET_R, ITEM_COLORS, ITEM_NAMES, KILL_KIND } from '../data/tu-vi';
import { DEPTH_TOP, drawSprite, gfx } from '../render/view';
import type { ElementId, Foe } from '../types';
import { addFx, addSparks, floatText } from './effects';
import { emit } from './events';
import { TAU, dist, rand } from './math';
import {
  addItem,
  addLenh,
  addLinhKhi,
  gainExp,
  diffRow,
  killExp,
  kyDiff,
  lenhName,
  prog,
  rollDrops,
  splitKill,
  type FoeClass,
  type ItemKind,
  type KillInfo,
} from './progress';
import { dropScroll, rollArtDrop } from './bi-kip';
import { heldWeapon } from './rules';
import { build, game } from './state';
import { pushNews } from './tin';
import { gainMastery } from './vu-ky';
import { currentRegion } from './world';

/** Đã báo "đan điền đầy" cho lần đầy này chưa */
let fullNoticed = false;

export const foeClass = (e: Foe): FoeClass => (e.k == 'boss' ? 'trum' : e.loai && QUAI[e.loai]?.elite ? 'tinhAnh' : 'thuong');

export function killInfoOf(e: Foe): KillInfo {
  return { realm: e.realm ?? prog.realm, stage: e.stage ?? prog.stage, cls: foeClass(e), scale: e.scale };
}

/** Nhãn cảnh giới trên đầu quái, tô màu theo độ chênh với người chơi (docs/11 mục 2) */
export function foeTag(e: Foe): { realm: string; color: string } {
  const k = killInfoOf(e);
  return { realm: realmName(undefined, k.realm, k.stage), color: diffRow(kyDiff(k)).color };
}

/** Chỉ tính trong thế giới. Chế độ đánh đợt cũ chỉ còn cho bài đo cân bằng, không cho tu vi. */
const counts = (e: Foe) => e.k != 'coc' && game.mode == 'world';

export function onFoeKilled(e: Foe) {
  if (!counts(e)) {
    return;
  }
  const k = killInfoOf(e);
  // công pháp tăng tu vi từ quái (T29)
  const exp = killExp(k, { org: build.org, roots: build.root.length }) * (game.p.expMul ?? 1);
  // thuần thục vũ khí đang cầm: thường 1, tinh anh 3, trùm 10, theo độ chênh như tu vi (T29)
  const w = heldWeapon();
  if (w != 'tay') {
    gainMastery(w, KILL_KIND[k.cls] * diffRow(kyDiff(k)).exp);
  }
  if (exp > 0) {
    const art = rollArtDrop(e.loai, k.cls != 'thuong');
    if (art) {
      dropScroll(e.x, e.y, art);
    }
  }
  if (exp > 0) {
    const { direct, linhKhi } = splitKill(exp);
    if (addLinhKhi(linhKhi) > 0) {
      noticeFull(e);
    }
    floatText(e.x, e.y - 40, `+${Math.max(1, Math.round(exp))} tu vi`, '#f4d873', 0.8);
    gainExp(direct);
  }
  // quái trong bí cảnh không rơi lẻ, phần thưởng nằm trong rương (T28)
  if (e.secret) {
    return;
  }
  const el: ElementId = REGIONS[currentRegion()]?.el ?? 'kim';
  for (const kind of rollDrops(k, build.path)) {
    dropOrb(e.x + rand(-10, 10), e.y + rand(-6, 6), kind, el);
  }
  // Bí cảnh lệnh: tinh anh 20%, trùm chắc 1, chỉ khi quái chưa xám
  const cls = foeClass(e);
  if (exp > 0 && (cls == 'trum' || (cls == 'tinhAnh' && rand() < LENH_ELITE_RATE))) {
    const r = currentRegion();
    addLenh(r);
    floatText(e.x, e.y - 56, `+1 ${lenhName(r)}`, '#f4d873', 1.1);
    pushNews(`Nhận ${lenhName(r)}`, '#f4d873');
    addSparks(e.x, e.y - 20, '#f4d873', 14, 90);
  }
}

function noticeFull(e: Foe) {
  if (fullNoticed) {
    return;
  }
  fullNoticed = true;
  floatText(e.x, e.y - 58, 'Đan điền đầy, nên ngồi thiền (V)', '#8fd0ff', 1);
  emit('danDienFull');
}

/** Đan điền vơi đi (sau khi thiền) thì lần đầy sau báo lại */
export function resetFullNotice() {
  fullNoticed = false;
}

/** Viên món rơi: nảy ra, nằm chờ, đến gần thì bay vào người */
export function dropOrb(x: number, y: number, kind: ItemKind, el: ElementId) {
  const c = kind == 'yeuHon' ? ELEMENTS[el].c : ITEM_COLORS[kind];
  const a = rand(TAU);
  let vx = Math.cos(a) * 40;
  let vy = Math.sin(a) * 24;
  let ox = x;
  let oy = y;
  let pulled = false;
  addFx({
    l: 120,
    lay: 0,
    up(dt: number) {
      const p = game.p;
      const d = dist(p, { x: ox, y: oy });
      if (d < DROP_MAGNET_R && this.t > 0.4) {
        pulled = true;
      }
      if (pulled) {
        const k = Math.min(1, dt * 10);
        ox += (p.x - ox) * k;
        oy += (p.y - 10 - oy) * k;
        if (d < 14) {
          addItem(kind, el);
          const name = kind == 'yeuHon' ? `${ITEM_NAMES.yeuHon} (${ELEMENTS[el].n})` : ITEM_NAMES[kind];
          floatText(p.x, p.y - 58, `+1 ${name}`, c, 1);
          pushNews(`Nhặt ${name}`, c);
          addSparks(p.x, p.y - 14, c, 10, 70);
          this.t = this.l;
        }
        return;
      }
      ox += vx * dt;
      oy += vy * dt;
      vx *= 0.9;
      vy *= 0.9;
    },
    draw() {
      const bob = Math.sin(this.t * 4) * 2;
      gfx.glow(ox, oy - 6 + bob, 14, c, 0.7);
      drawSprite('glow', ox, oy - 6 + bob, { s: 0.12, t: c, a: 0.95, add: 1, d: DEPTH_TOP + 210 });
      gfx.ell(0, '#000000', ox, oy + 1, 5, 2, 0.25);
    },
  });
}
