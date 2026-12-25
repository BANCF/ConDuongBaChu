// Phím E và nút Nói chuyện: có việc thì mở hộp thoại (T07), thợ rèn tặng món vũ khí đầu tiên (bảng chọn, đánh thử),
// giữa Vấn Kiếp Đài thì ngưng tụ (T03),
// người giữ chỗ hết chuyện thì mở Lò rèn, Tàng Kinh Các (T31), Đa Bảo Các (T32), đại lục nào cũng có (T24).
import { keyLabel } from '../core/tuy-chon';
import { guideText } from '../core/chi-dan';
import { playSound } from '../core/audio';
import { takenText } from '../core/char-sheet';
import { $ } from '../core/env';
import { emit, on } from '../core/events';
import { dist } from '../core/math';
import { weaponOpen } from '../core/nhiem-vu';
import { npcHere } from '../core/packs';
import { skillsOf } from '../core/rules';
import { build, game, running, setRunning } from '../core/state';
import { hasQuestTalk, talkTo } from '../core/thoai';
import { nearTran } from '../core/truyen-tong';
import { keeperOf, placeOf } from '../core/vai-tro';
import { world } from '../core/world';
import { WEAPON_ICON } from '../data/icons';
import { SKILLS } from '../data/skills';
import { NPCS, type NpcJob } from '../data/the-gioi/nguoi';
import { SEAL_INFO, WEAPONS } from '../data/weapons';
import { getNpcLivePosition } from '../render/dan-lang';
import type { Point, WeaponId } from '../types';
import { isBigMapOpen, openWorldMap } from './ban-do';
import { openConfirmDialog } from './dialog';
import { setText } from './hud';
import { makeIcon } from './icons';
import { closeBook, isBookOpen, openBook, renderBook, type PageId } from './sach';
import { canCondense, openCondense } from './thien-kiep';
import { showMon } from './trang-giang-ho';
import { hasTrack } from './viec-hud';

export interface SmithCallbacks {
  /** Nhận món này: ghi vào bản lưu */
  onTake: (w: WeaponId) => void;
  /** Ra sân luyện công cầm thử, chưa ghi gì */
  onTry: (w: WeaponId) => void;
  /** Hết đánh thử, về lại chỗ thợ rèn */
  onEndTry: () => void;
}

/** Tầm nói chuyện: người giữ chỗ đứng sau quầy nên xa hơn một chút */
const TALK_RANGE = 44;
const KEEPER_RANGE = 52;
/** Người giữ chỗ và trang sách họ mở */
const KEEPERS: Record<NpcJob, { page: PageId; label: string; then?: () => void }> = {
  ren: { page: 'ren', label: 'Lò rèn' },
  sach: { page: 'tk', label: 'Tàng Kinh Các' },
  bao: { page: 'db', label: 'Đa Bảo Các' },
  mon: { page: 'gh', label: 'Tông môn', then: showMon },
};

let callbacks: SmithCallbacks | null = null;
let picked: WeaponId | null = null;
let trying: WeaponId | null = null;
let reopen = false;
let justOpened = false;

const dlg = () => $('#smithDlg') as HTMLDialogElement;
export const isSmithOpen = (): boolean => dlg().open;

/** Đang ở thế giới và chưa có vũ khí nào */
const needsWeapon = (): boolean => !!game && game.mode === 'world' && build.wp.length === 0;

interface Near {
  id: string;
  at: Point;
  job?: NpcJob;
}

/** Người đang đứng trong tầm nói chuyện, gần nhất trước */
function nearNpc(): Near | null {
  if (!game || game.mode !== 'world' || !running || game.talk || game.travel?.fade || isBigMapOpen()) {
    return null;
  }
  let best: Near | null = null;
  for (const n of world.zone?.npcs ?? []) {
    const job = NPCS[n.id]?.viec;
    const at = getNpcLivePosition(n);
    const d = dist(game.p, at);
    if (d <= (job ? KEEPER_RANGE : TALK_RANGE) && npcHere(n) && (!best || d < dist(game.p, best.at))) {
      best = { id: n.id, at, job };
    }
  }
  return best;
}

/** Nói với người này thì chuyện gì xảy ra: nói chuyện, nhận vũ khí, hay mở chỗ họ giữ */
function doingWith(n: Near): 'noi' | 'vu-khi' | 'cho' {
  if (hasQuestTalk(n.id)) {
    return 'noi';
  }
  if (needsWeapon()) {
    return n.job == 'ren' && weaponOpen() ? 'vu-khi' : 'noi';
  }
  return n.job ? 'cho' : 'noi';
}

/** Đang đứng trong Truyền Tống Trận và rảnh tay để chọn nơi đến (T24) */
const canTravel = (): boolean =>
  !!game && game.mode === 'world' && running && !game.travel?.fade && !isBigMapOpen() && !isBookOpen() && nearTran();

/** Ô đang chọn mở thêm khí ấn, mức chịu đòn (T45) và tên các chiêu sẽ có */
const moreInfo = (w: WeaponId): string =>
  `<span class="more"><i>${SEAL_INFO[w].n}.</i> ${SEAL_INFO[w].d}</span>` +
  `<span class="more"><i>Hộ thể.</i> ${takenText(w)}.</span>` +
  `<span class="more"><i>Chiêu:</i> ${skillsOf(w)
    .map((k) => SKILLS[k].n)
    .join(', ')}.</span>`;

function renderSmith() {
  $('#smithWeps').innerHTML = Object.entries(WEAPONS)
    .map(
      ([v, o]) =>
        `<button type="button" class="op pic" id="w-${v}" data-w="${v}" aria-pressed="${picked === v}">` +
        `<img src="${makeIcon(WEAPON_ICON[v], null)}" alt=""><div><b>${o.n}</b><span>${o.t}. ${o.d}</span>` +
        `${picked === v ? moreInfo(v as WeaponId) : ''}</div></button>`,
    )
    .join('');
  ($('#bSmithTry') as HTMLButtonElement).disabled = !picked;
  ($('#bSmithTake') as HTMLButtonElement).disabled = !picked;
}

export function openSmith() {
  if (!needsWeapon() || isSmithOpen()) {
    return;
  }
  setRunning(false);
  const me = keeperOf('ren');
  $('#smithTitle').textContent = me.name;
  $('#smithRole').textContent = `${me.role}, ${placeOf(me)}`;
  renderSmith();
  dlg().showModal();
  ($(picked ? '#w-' + picked : '#smithWeps button') as HTMLElement)?.focus();
}

/** Bỏ dở việc đánh thử khi người chơi rời sang màn khác */
export function resetSmith() {
  trying = null;
  reopen = false;
  picked = null;
  dlg().close();
}

/** Phím E hoặc nút trên màn hình. Trả về true nếu có việc để làm. */
export function talkAction(): boolean {
  if (trying && game?.mode === 'train' && running) {
    reopen = true;
    callbacks?.onEndTry();
    return true;
  }
  const n = nearNpc();
  if (n) {
    const what = doingWith(n);
    if (isBookOpen()) {
      closeBook();
    } else if (what == 'vu-khi') {
      openSmith();
    } else if (what == 'cho') {
      openBook(KEEPERS[n.job!].page);
      KEEPERS[n.job!].then?.();
      renderBook(true);
    } else {
      talkTo(n.id);
    }
    return true;
  }
  if (canTravel()) {
    return openWorldMap();
  }
  if (canCondense() && !isBookOpen() && !isBigMapOpen()) {
    openCondense();
    return true;
  }
  return false;
}

/** Bấm thẳng vào người đang đứng gần */
export function tapSmith(pt: Point): boolean {
  const at = nearNpc()?.at;
  if (!at || Math.hypot(pt.x - at.x, pt.y - (at.y - 12)) > 26) {
    return false;
  }
  return talkAction();
}

/** Dòng chỉ dẫn tính lại năm lần mỗi giây là đủ, khỏi dò khu và túi đồ ở mọi khung hình */
const GUIDE_MS = 200;
let guideAt = -1e9;
let guideNeed = false;
let guide: string | null = null;

/** Gọi mỗi khung: dòng chỉ dẫn, nút nói chuyện */
export function drawSmith() {
  if (!game || game.mode === 'menu') {
    return;
  }
  if (game.mode !== 'train') {
    trying = null;
  }
  const need = needsWeapon();
  const goal = $('#goal') as HTMLElement;
  // chỉ dẫn việc kế tiếp (T30); đã có dòng theo dõi nhiệm vụ thì chỉ nói chuyện gấp
  const now = performance.now();
  if (now - guideAt > GUIDE_MS || need != guideNeed) {
    guideAt = now;
    guideNeed = need;
    guide = need ? null : guideText(document.body.classList.contains('touch'), hasTrack());
  }
  goal.hidden = !guide;
  goal.classList.toggle('guide', !!guide);
  if (guide) {
    setText(goal, guide);
  }
  const btn = $('#bTalk') as HTMLElement;
  const n = nearNpc();
  const what = n && !isBookOpen() ? doingWith(n) : null;
  const label = trying
    ? 'Về chỗ thợ rèn'
    : what
      ? what == 'cho'
        ? KEEPERS[n!.job!].label
        : what == 'vu-khi'
          ? 'Nhận vũ khí'
          : 'Nói chuyện'
      : canTravel()
        ? 'Truyền tống'
        : canCondense() && !isBookOpen()
          ? 'Ngưng tụ'
          : '';
  btn.hidden = !label;
  if (label) {
    setText(btn, document.body.classList.contains('touch') ? label : `${label} (${keyLabel('KeyE')})`);
  }
  if (reopen && need && running && !game.travel?.fade && !game.travel?.loading) {
    reopen = false;
    openSmith();
  }
}

export function initSmith(cb: SmithCallbacks) {
  callbacks = cb;
  // sang khu khác, hay tháp vừa mời chọn phúc, thì câu chỉ dẫn cũ không còn đúng: tính lại ngay
  for (const ev of ['zone', 'thap'] as const) {
    on(ev, () => (guideAt = -1e9));
  }
  // trả xong việc mở vũ khí ngay tại lò rèn thì bảng chọn hiện luôn
  on('questLog', () => {
    justOpened = needsWeapon() && weaponOpen();
  });
  on('talk', () => {
    if (!game?.talk && justOpened) {
      justOpened = false;
      if (nearNpc()?.job == 'ren') {
        openSmith();
      }
    }
  });
  const d = dlg();
  $('#smithWeps').addEventListener('click', (e) => {
    const b = e.target.closest('[data-w]');
    if (!b) {
      return;
    }
    picked = b.dataset.w;
    const top = $('#smithScroll').scrollTop;
    renderSmith();
    $('#smithScroll').scrollTop = top;
    const el = $('#' + b.id);
    el.focus({ preventScroll: true });
    el.scrollIntoView({ block: 'nearest' });
  });
  d.addEventListener('close', () => {
    if (needsWeapon()) {
      setRunning(true);
    }
  });
  $('#bSmithLater').onclick = () => d.close();
  $('#bSmithTry').onclick = () => {
    if (!picked) {
      return;
    }
    const w = picked;
    d.close();
    callbacks?.onTry(w);
    trying = w;
  };
  $('#bSmithTake').onclick = () => {
    if (!picked) {
      return;
    }
    const w = picked;
    openConfirmDialog(
      `Nhận ${WEAPONS[w].n}?`,
      'Nhận rồi thì không đổi sang món khác được. Món thứ hai sẽ mở sau.',
      'Nhận món này',
      'Xem lại',
      () => {
        callbacks?.onTake(w);
        resetSmith();
        setRunning(true);
        game.zoneBanner = {
          name: `Nhận ${WEAPONS[w].n}`,
          sub: `${document.body.classList.contains('touch') ? 'Bấm các ô' : `Phím 1 đến ${skillsOf(w).length}`} để ra chiêu`,
          t: 4,
        };
        playSound('level_up', 1, 0.5);
        emit('loadout');
      },
      () => $('#bSmithTake').focus(),
    );
  };
  $('#bTalk').addEventListener('pointerdown', (e) => e.stopPropagation());
  $('#bTalk').onclick = (e) => {
    e.currentTarget.blur();
    talkAction();
  };
}
