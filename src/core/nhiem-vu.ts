// Luật nhiệm vụ (T08, docs/26): việc nào nhận được, đang ở bước nào, đếm tiến độ, trả việc và thưởng. Không biết giao diện.
import { FEAT_TEXT, QUEST_DROP, QUEST_ITEMS, QUEST_LIST, QUEST_TRACK } from '../data/nhiem-vu';
import { REACTIONS } from '../data/elements';
import { NPCS } from '../data/the-gioi/nguoi';
import { ROOT_RATE } from '../data/tu-vi';
import type { Feat, Foe, Goal, Quest, QuestSpan, RegionId } from '../types';
import { playSound } from './audio';
import { realmName } from './char-sheet';
import { addDan } from './dan-duoc';
import { noteCt } from './cong-tich';
import { addSparks, floatText } from './effects';
import { emit, on } from './events';
import { foeQuestCountKey } from './foes';
import { SKY_REALM, STAR_REALM, WILD_REALM, wildClosed } from './giang-ho';
import { dist, rand } from './math';
import { addLenh, gainExp, prog } from './progress';
import { addCoin, addTinhThach, addYeuCot, dropThing } from './roi';
import { build, game } from './state';
import { pushNews } from './tin';
import { currentRegion, world } from './world';
import { ringFx } from '../combat/fx';

export const QUEST_COLOR = '#7dff8a';
/** Chạm vào món nhiệm vụ trong tầm này là nhặt */
export const PICK_R = 22;

const BY_ID = new Map(QUEST_LIST.map((q) => [q.id, q]));
export const questOf = (id: string): Quest | undefined => BY_ID.get(id);

const SYSTEM = QUEST_LIST.filter((q) => q.loai == 'he_thong');

const mainOf = (r: RegionId) => QUEST_LIST.filter((q) => q.loai == 'chinh' && q.vung == r);
/** Mã việc chính số n (từ 1) của đại lục đã chọn */
export const mainId = (n: number, r: RegionId = build.reg): string => mainOf(r)[n - 1]?.id ?? '';
/** Trong danh sách `sau`, '*3' là việc chính số 3 của đại lục đã chọn */
const real = (id: string) => (id[0] == '*' ? mainId(+id.slice(1)) : id);

export const isDone = (id: string) => prog.nv.done.includes(real(id));
export const isActive = (id: string) => id in prog.nv.active;
/** Chương đầu của mỗi đại lục có bấy nhiêu việc chính; các việc sau là chương hai, từ Trúc Cơ (T35, docs/42) */
export const CHAPTER_ONE = 6;
/** Xong cả chương đầu của một đại lục */
export const chapterDone = (r: RegionId = build.reg) =>
  mainOf(r)
    .slice(0, CHAPTER_ONE)
    .every((q) => prog.nv.done.includes(q.id));
/** Thợ rèn chỉ đưa vũ khí sau việc số 2, lúc Hệ Thống thức tỉnh (T15) */
export const weaponOpen = () => isDone('*2');

/** Việc của đại lục khác chỉ mở khi đã xong chương của đại lục mình; hai vùng hoang thì mở theo cảnh giới */
const landOpen = (q: Quest) =>
  q.vung == 'giua'
    ? prog.realm >= WILD_REALM && !wildClosed()
    : q.vung == 'troi'
      ? prog.realm >= SKY_REALM
      : q.vung == 'sao'
        ? prog.realm >= STAR_REALM
        : !q.vung || q.vung == build.reg || chapterDone();

export const canOffer = (q: Quest): boolean =>
  !isDone(q.id) && !isActive(q.id) && landOpen(q) && (q.sau ?? []).every(isDone) && (!q.sauMot || q.sauMot.some(isDone));

/** Mục tiêu thật của một việc. Đơn linh căn, hoặc cặp linh căn không có phản ứng, thì việc phản ứng đổi thành đòn kết. */
export function goalsOf(q: Quest): Goal[] {
  const r = build.root;
  const reacts = r.some((a, i) => r.slice(i + 1).some((b) => REACTIONS[[a, b].sort().join('+')]));
  return reacts ? q.goals : q.goals.map((g) => (g.t == 'feat' && g.feat == 'phan_ung' ? { ...g, feat: 'don_ket' } : g));
}

export const goalNeed = (g: Goal): number => ('n' in g ? g.n : 1);
export const goalCount = (id: string, i: number): number => prog.nv.active[id]?.[i] ?? 0;
const goalMet = (q: Quest, i: number) => goalCount(q.id, i) >= goalNeed(q.goals[i]);

/** Bước đang làm: mục tiêu đầu tiên chưa xong; bằng số mục tiêu là đã xong hết, chờ trả */
export function questStep(id: string): number {
  const q = questOf(id);
  if (!q) {
    return 0;
  }
  const i = q.goals.findIndex((_, k) => !goalMet(q, k));
  return i < 0 ? q.goals.length : i;
}

export const isReady = (id: string) => isActive(id) && questStep(id) >= (questOf(id)?.goals.length ?? 1);

/** Mục tiêu này đang được tính: chưa đủ, và đúng lượt nếu việc phải làm lần lượt */
const goalOpen = (q: Quest, i: number) => isActive(q.id) && !goalMet(q, i) && (!q.lanLuot || questStep(q.id) == i);

/** Việc đang làm và đang ở trong khoảng bước này */
export function inSpan([id, a, b]: QuestSpan): boolean {
  const s = questStep(id);
  return isActive(id) && s >= a && s <= b;
}

/** Việc đang làm: chính trước, rồi phụ, rồi Hệ Thống */
export const activeQuests = (): Quest[] => QUEST_LIST.filter((q) => isActive(q.id)).sort((a, b) => rank(a) - rank(b));
export const openQuests = (): Quest[] =>
  QUEST_LIST.filter((q) => q.loai != 'he_thong' && canOffer(q)).sort((a, b) => rank(a) - rank(b));
const rank = (q: Quest) => (q.loai == 'chinh' ? 0 : q.loai == 'phu' ? 1 : 2);

export const turnInNpc = (q: Quest) => q.tra ?? q.giao;

const itemName = (id: string) => QUEST_ITEMS[id].n;

/** Chữ ở dòng theo dõi */
export function goalText(q: Quest, g: Goal, foeName: (la: string, r?: RegionId) => string): string {
  if (g.chu) {
    return g.chu;
  }
  switch (g.t) {
    case 'kill':
      return `Hạ ${foeName(g.la, q.vung)}`;
    case 'drop':
      return `Lấy ${itemName(g.item)} từ ${foeName(g.la, q.vung)}`;
    case 'collect':
      return `Nhặt ${itemName(g.item)}`;
    case 'talk':
      return `Nói chuyện với ${NPCS[g.npc]?.name ?? g.npc}`;
    case 'reach':
      return 'Tới chỗ đánh dấu';
    case 'realm':
      return `Đạt ${realmName(build.path[0], g.realm, g.stage)}`;
    case 'boss':
      return `Hạ ${foeName('boss', g.region)}`;
    case 'feat':
      return FEAT_TEXT[g.feat];
  }
}

export function setTracked(id: string, on: boolean) {
  const t = prog.nv.theo.filter((x) => x != id);
  prog.nv.theo = on && isActive(id) ? [id, ...t].slice(0, QUEST_TRACK) : t;
  emit('quest');
}

/** Nhận việc. Việc chính lên đầu dòng theo dõi. */
export function acceptQuest(id: string): boolean {
  const q = questOf(id);
  if (!q || !canOffer(q)) {
    return false;
  }
  prog.nv.active[id] = q.goals.map(() => 0);
  const rest = prog.nv.theo.filter((x) => isActive(x));
  // đã theo dõi đủ số thì việc chính chen lên đầu, việc khác để người chơi tự bật
  prog.nv.theo = q.loai == 'chinh' ? [id, ...rest].slice(0, QUEST_TRACK) : [...rest, id].slice(0, QUEST_TRACK);
  pushNews(`Việc mới: ${q.ten}`, QUEST_COLOR, 'i/scroll');
  playSound('unlock', 1.2, 0.35);
  checkRealm();
  emit('quest');
  emit('questLog');
  return true;
}

/** Xong một mục tiêu: xếp cảnh nói chuyện chờ hết giao chiến, việc xong hết thì báo đi trả */
function goalDone(q: Quest, i: number) {
  const g = q.goals[i];
  if (g.canh) {
    (game.canhCho ??= []).push(g.canh);
  }
  playSound('unlock', 1.4, 0.4);
  if (isReady(q.id) && q.loai != 'he_thong') {
    const who = NPCS[turnInNpc(q) ?? '']?.name;
    pushNews(`Xong việc: ${q.ten}${who ? `. Về gặp ${who}` : ''}`, QUEST_COLOR, 'i/scroll');
  }
}

/** Cộng tiến độ cho một mục tiêu. set: đặt thẳng số đếm (chuỗi hạ liền có thể tụt về 0). */
export function bumpGoal(id: string, i: number, n = 1, set = false): boolean {
  const q = questOf(id);
  if (!q || !q.goals[i] || !goalOpen(q, i)) {
    return false;
  }
  const at = prog.nv.active[id];
  const was = at[i] ?? 0;
  at[i] = Math.max(0, Math.min(goalNeed(q.goals[i]), set ? n : was + n));
  if (at[i] == was) {
    return false;
  }
  if (goalMet(q, i)) {
    goalDone(q, i);
  }
  emit('quest');
  return true;
}

/** Mọi mục tiêu đang mở khớp điều kiện */
function openGoals(ok: (g: Goal, q: Quest) => boolean): { q: Quest; i: number; g: Goal }[] {
  const out: { q: Quest; i: number; g: Goal }[] = [];
  for (const id of Object.keys(prog.nv.active)) {
    const q = questOf(id);
    if (q) {
      goalsOf(q).forEach((g, i) => {
        if (goalOpen(q, i) && ok(g, q)) {
          out.push({ q, i, g });
        }
      });
    }
  }
  return out;
}

/** Số con liền chưa để lại món, theo mã món */
const missed: Record<string, number> = {};

/** Một con vừa chết. Gọi từ loot.ts, sau khi món thường đã gieo xong. */
export function noteKill(e: Foe) {
  const la = foeQuestCountKey(e);
  const reg = currentRegion();
  const here = (q: Quest) => !q.vung || q.vung == reg;
  for (const { q, i, g } of openGoals(
    (g, q) =>
      (g.t == 'boss' && e.k == 'boss' && !e.secret && g.region == reg) ||
      ((g.t == 'kill' || g.t == 'drop') && g.la == la && here(q)),
  )) {
    if (g.t != 'drop') {
      if (bumpGoal(q.id, i) && g.t == 'kill') {
        floatText(e.x, e.y - 52, `${goalCount(q.id, i)}/${g.n}`, QUEST_COLOR, 0.9);
      }
      continue;
    }
    const d = QUEST_ITEMS[g.item];
    if ((missed[g.item] ?? 0) < QUEST_DROP.pity && rand() >= QUEST_DROP.rate) {
      missed[g.item] = (missed[g.item] ?? 0) + 1;
      continue;
    }
    missed[g.item] = 0;
    dropThing({ x: e.x, y: e.y, c: d.c, ic: d.ic, s: d.s, r: 120, onPick: () => gotItem(q.id, i) });
  }
  game.chuoiSach = (game.chuoiSach ?? 0) + 1;
  noteFeat('chuoi_sach', game.chuoiSach, true);
}

/** Nhặt được một món nhiệm vụ */
function gotItem(id: string, i: number): boolean {
  const g = questOf(id)!.goals[i];
  if ((g.t != 'drop' && g.t != 'collect') || !bumpGoal(id, i)) {
    return false;
  }
  const d = QUEST_ITEMS[g.item];
  const p = game.p;
  floatText(p.x, p.y - 58, `${d.n[0].toUpperCase()}${d.n.slice(1)} ${goalCount(id, i)}/${g.n}`, d.c, 1);
  addSparks(p.x, p.y - 14, d.c, 10, 70);
  return true;
}

/** Thành tích trong trận: né xuyên đòn, phản ứng, đòn kết, hạ liền không mất máu */
export function noteFeat(feat: Feat, n = 1, set = false) {
  if (game?.mode != 'world') {
    return;
  }
  for (const { q, i } of openGoals((g) => g.t == 'feat' && g.feat == feat)) {
    if (bumpGoal(q.id, i, n, set) && feat != 'chuoi_sach') {
      const p = game.p;
      floatText(p.x, p.y - 50, `${FEAT_TEXT[feat]} ${goalCount(q.id, i)}/${goalNeed(q.goals[i])}`, '#8fd0ff', 0.9);
    }
  }
}

/** Đòn vừa đi xuyên qua người lúc đang lướt: mỗi nửa giây tính một lần */
export function noteDodge() {
  if (game.mode != 'world' || game.t - (game.neLan ?? -9) < 0.5) {
    return;
  }
  game.neLan = game.t;
  noteFeat('ne_don');
  noteCt('ne');
}

/** Vừa mất sinh lực: chuỗi hạ liền về 0 */
export function noteHurt() {
  if (game.chuoiSach) {
    game.chuoiSach = 0;
    noteFeat('chuoi_sach', 0, true);
  }
}

function checkRealm() {
  for (const { q, i, g } of openGoals((g) => g.t == 'realm')) {
    if (g.t == 'realm' && (prog.realm > g.realm || (prog.realm == g.realm && prog.stage >= g.stage))) {
      bumpGoal(q.id, i);
    }
  }
}

on('levelup', checkRealm);

/** Món nhiệm vụ này đang có việc cần không */
export const itemWanted = (item: string) => openGoals((g) => g.t == 'collect' && g.item == item).length > 0;

/** Vật trong khu đổi hình khi việc của nó xong tới bước đã hẹn */
function swapProps() {
  const d = world.zone?.doi;
  if (d && (isDone(d.viec) || (isActive(d.viec) && questStep(d.viec) >= d.buoc))) {
    for (const o of world.props) {
      if (o.f == d.f) {
        o.f = d.thanh;
      }
    }
  }
}
on('quest', swapProps);

/** Khu đang đứng: dựng lại các món nhiệm vụ nằm trên đất */
export function initPickups() {
  swapProps();
  game.nhat = (world.zone?.pickups ?? []).map((k) => ({ ...k, t: 0 }));
}

function stepPickups(dt: number) {
  const p = game.p;
  for (const k of game.nhat ?? []) {
    if (k.t > 0) {
      k.t -= dt;
      continue;
    }
    if (dist(k, p) < PICK_R) {
      for (const { q, i } of openGoals((g) => g.t == 'collect' && g.item == k.item)) {
        if (gotItem(q.id, i)) {
          k.t = k.every;
          playSound('unlock', 1.3, 0.35);
        }
      }
    }
  }
}

function stepSpots() {
  const spots = world.zone?.spots ?? [];
  for (const { q, i, g } of openGoals((g) => g.t == 'reach')) {
    const s = g.t == 'reach' ? spots.find((x) => x.id == g.spot) : undefined;
    if (s && dist(s, game.p) <= s.r && bumpGoal(q.id, i)) {
      ringFx(s.x, s.y, 40, '#ffe6a0', 0.7);
      addSparks(s.x, s.y - 16, '#ffd98a', 16, 70, { up: 40 });
    }
  }
}

/** Hệ Thống tự giao việc, xong thì tự thưởng. Lời của nó xếp hàng như các cảnh khác. */
function stepSystemQuests() {
  for (const q of SYSTEM) {
    if (isReady(q.id)) {
      if (turnIn(q.id)) {
        (game.canhCho ??= []).push(q.thoai.tra);
      }
    } else if (canOffer(q) && !game.canhCho?.length) {
      if (acceptQuest(q.id)) {
        (game.canhCho ??= []).push(q.thoai.giao);
      }
    }
  }
}

/** Trả việc: ghi vào sổ đã xong trước rồi mới thưởng, nên không nhận hai lần */
export function turnIn(id: string): boolean {
  const q = questOf(id);
  if (!q || !isReady(id) || isDone(id)) {
    return false;
  }
  delete prog.nv.active[id];
  prog.nv.done.push(id);
  prog.nv.theo = prog.nv.theo.filter((x) => x != id);
  const r = q.thuong;
  gainExp(rewardExp(q));
  if (r.coin) {
    addCoin(r.coin);
  }
  for (const [k, n] of Object.entries(r.dan ?? {})) {
    addDan(k, n);
  }
  if (r.yeuCot) {
    addYeuCot(r.yeuCot);
  }
  for (const [el, n] of Object.entries(r.tinhThach ?? {})) {
    addTinhThach(el as keyof NonNullable<typeof r.tinhThach>, n);
  }
  if (r.lenh && q.vung) {
    addLenh(q.vung, r.lenh);
  }
  prog.nv.diem += r.diem ?? 0;
  if (id == mainId(1)) {
    // việc số 1 cho bình hồi sinh lực (T15)
    game.p.potions = potionCap();
    emit('loadout');
  }
  pushNews(`Hoàn thành: ${q.ten}`, QUEST_COLOR, 'i/scroll');
  playSound('level_up', 1.2, 0.4);
  const p = game.p;
  ringFx(p.x, p.y, 44, QUEST_COLOR, 0.8);
  addSparks(p.x, p.y - 14, '#ffe6a0', 26, 110, { up: 40 });
  emit('quest');
  emit('questLog');
  return true;
}

/** Tu vi thưởng thật của nhân vật đang chơi: nhân tốc độ theo số linh căn như tu vi từ quái */
export const rewardExp = (q: Quest) => Math.round(q.thuong.exp * ROOT_RATE[build.root.length]);

/** Số bình mang được. Nhân vật trắng tay chưa có bình cho tới khi xong việc số 1 (T15). */
export const potionCap = (mode = game?.mode): number =>
  mode == 'world' && !build.wp.length && !isDone('*1') ? 0 : build.org == 'tien' ? 4 : 3;

export function stepQuests(dt: number) {
  stepPickups(dt);
  stepSpots();
  stepSystemQuests();
}
