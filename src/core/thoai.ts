// Phiên nói chuyện (T07, docs/25): nói với ai thì trả việc, báo việc, giao việc hay chào; chạy từng câu; thay chữ gọi người chơi.
import { SPEAKERS } from '../data/nhiem-vu';
import { NPCS } from '../data/the-gioi/nguoi';
import type { Cau, TalkState } from '../types';
import { playSound } from './audio';
import { emit } from './events';
import {
  acceptQuest,
  activeQuests,
  bumpGoal,
  chapterDone,
  goalCount,
  goalsOf,
  isReady,
  openQuests,
  questOf,
  questStep,
  turnIn,
  turnInNpc,
  weaponOpen,
} from './nhiem-vu';
import { build, game, heroName } from './state';
import { isHoiSinhChan } from './hoi-sinh';
import { stopThien } from './thien';
import { getZone } from './world';

/** Vừa nói xong thì bấy nhiêu giây sau mới mở lại được, để bấm nhanh không mở lần hai */
export const TALK_GAP = 0.5;

export type Gender = 'nam' | 'nu';
export const heroGender = (): Gender => build.look.sex;

/** Người này gọi người chơi là gì. "anh/chị": chữ trước cho nam, chữ sau cho nữ. */
export function callName(npc: string, g: Gender = heroGender()): string {
  const [nam, nu] = (NPCS[npc]?.call ?? 'đạo hữu').split('/');
  return g == 'nu' ? (nu ?? nam) : nam;
}

const upper = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Thay {goi}, {Goi}, {ten}. Câu của người chơi và lời kể thì theo cách xưng hô với người đang nói chuyện cùng. */
export function fillText([who, s]: Cau, npc: string | null, g: Gender = heroGender()): string {
  const call = callName(NPCS[who] ? who : (npc ?? ''), g);
  return s
    .replaceAll('{goi}', call)
    .replaceAll('{Goi}', upper(call))
    .replaceAll('{ten}', heroName || 'đạo hữu')
    .replaceAll('{Ten}', heroName || 'Đạo hữu');
}

export const speakerName = (who: string): string =>
  who == 'toi' ? heroName || 'Ta' : (SPEAKERS[who]?.name ?? NPCS[who]?.name ?? who);

/** Khung hình làm mặt người nói; Hệ Thống và lời kể không có mặt */
export const speakerArt = (who: string): string | null => SPEAKERS[who]?.art ?? NPCS[who]?.art ?? null;

export const isTalking = () => !!game?.talk;

/** Vừa nói xong hoặc đang chuyển khu thì chưa mở được */
export const canOpenTalk = () =>
  game?.mode == 'world' &&
  !game.talk &&
  !game.over &&
  !game.guc &&
  !isHoiSinhChan() &&
  !game.travel?.fade &&
  game.t - (game.talkEnd ?? -9) >= TALK_GAP;

const ACCEPT: TalkState['choices'] = [
  { chu: 'Nhận việc', ma: 'nhan' },
  { chu: 'Để sau', ma: 'thoi' },
];

function start(t: TalkState): boolean {
  if (!t.lines.length) {
    return false;
  }
  stopThien();
  const p = game.p;
  p.vx = p.vy = 0;
  p.swing = null;
  p.charging = null;
  p.dash = null;
  p.buf = 0;
  game.talk = t;
  emit('talk');
  return true;
}

/** Việc quan trọng nhất người này có thể nói lúc này: trả việc, mục tiêu nói chuyện, việc mới */
function questTalk(npc: string): TalkState | null {
  const act = activeQuests();
  const done = act.find((q) => isReady(q.id) && turnInNpc(q) == npc);
  if (done) {
    return { npc, lines: done.thoai.tra, i: 0, choices: [], sau: { k: 'tra', quest: done.id } };
  }
  for (const q of act) {
    const gs = goalsOf(q);
    const step = questStep(q.id);
    const i = gs.findIndex((g, k) => g.t == 'talk' && g.npc == npc && (q.lanLuot ? k == step : !goalCount(q.id, k)));
    const g = gs[i];
    if (g?.t == 'talk') {
      return { npc, lines: g.thoai, i: 0, choices: [], sau: { k: 'moc', quest: q.id, goal: i } };
    }
  }
  const fresh = openQuests().find((q) => q.giao == npc);
  if (fresh) {
    return { npc, lines: fresh.thoai.giao, i: 0, choices: ACCEPT, sau: { k: 'giao', quest: fresh.id } };
  }
  return null;
}

export const hasQuestTalk = (npc: string): boolean => !!questTalk(npc);

/** Câu nói thường: nhắc việc đang làm, hoặc câu chào. Thợ rèn chưa tới lúc đưa vũ khí thì nói riêng. */
function smallTalk(npc: string): Cau[] {
  const d = NPCS[npc];
  if (!d) {
    return [];
  }
  const doing = activeQuests().find((q) => (q.giao == npc || turnInNpc(q) == npc) && !isReady(q.id));
  if (doing) {
    return doing.thoai.dang;
  }
  if (d.viec == 'ren' && !build.wp.length && !weaponOpen()) {
    return [[npc, d.tay ?? d.hello]];
  }
  const land = getZone(d.zone)?.region;
  return [[npc, d.xong && land && chapterDone(land) ? d.xong : d.hello]];
}

/** Bắt đầu nói chuyện. quest: chỉ mở khi người này có việc để nói (dùng cho người giữ cửa hàng). */
export function talkTo(npc: string, quest = false): boolean {
  if (!canOpenTalk()) {
    return false;
  }
  const t = questTalk(npc);
  if (t) {
    return start(t);
  }
  return !quest && start({ npc, lines: smallTalk(npc), i: 0, choices: [], sau: { k: 'het' } });
}

/** Một cảnh không gắn với ai: lời kể, Hệ Thống */
export const playScene = (lines: Cau[], npc: string | null = null): boolean =>
  start({ npc, lines, i: 0, choices: [], sau: { k: 'het' } });

export const lastLine = () => !!game.talk && game.talk.i >= game.talk.lines.length - 1;

/** Sang câu sau. Ở câu cuối mà có lựa chọn thì chờ người chơi chọn. */
export function talkNext() {
  const t = game?.talk;
  if (!t) {
    return;
  }
  if (!lastLine()) {
    t.i++;
    playSound('unlock', 1.8, 0.12);
    emit('talk');
    return;
  }
  if (!t.choices.length) {
    finish();
  }
}

/** Bỏ qua: tới câu cuối. Có lựa chọn thì dừng ở đó, không tự nhận việc thay người chơi. */
export function talkSkip() {
  const t = game?.talk;
  if (!t) {
    return;
  }
  if (t.choices.length && !lastLine()) {
    t.i = t.lines.length - 1;
    emit('talk');
    return;
  }
  finish(t.choices.length > 0);
}

export function talkChoose(ma: string) {
  const t = game?.talk;
  if (t && lastLine() && t.choices.some((c) => c.ma == ma)) {
    finish(ma == 'thoi');
  }
}

/** Hết câu: làm việc của phiên này, rồi nói tiếp nếu người đó còn việc khác */
function finish(refuse = false) {
  const t = game.talk!;
  const { k, quest = '', goal = 0 } = t.sau;
  game.talk = null;
  game.talkEnd = game.t;
  let more = false;
  if (!refuse) {
    if (k == 'tra') {
      more = turnIn(quest);
    } else if (k == 'moc') {
      more = bumpGoal(quest, goal);
    } else if (k == 'giao') {
      acceptQuest(quest);
      // việc không có mục tiêu nào thì nhận xong là đi trả được ngay, kể cả với chính người này
      more = isReady(quest) && turnInNpc(questOf(quest)!) == t.npc;
    }
  }
  const next = more && t.npc ? questTalk(t.npc) : null;
  if (next) {
    start(next);
    return;
  }
  emit('talk');
}

/** Mở cảnh đang chờ khi đã hết giao chiến */
export function stepTalk() {
  const q = game.canhCho;
  if (!q?.length || game.banTay || !canOpenTalk() || game.foes.some((e) => !e.dead && e.aggro && !e.retreat)) {
    return;
  }
  playScene(q.shift()!);
}
