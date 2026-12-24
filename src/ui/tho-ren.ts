// Nói chuyện với người trong thôn: thợ rèn tặng món vũ khí đầu tiên (chỉ đường, bảng chọn, đánh thử),
// có vũ khí rồi thì mở Lò rèn; người giữ sách mở Tàng Kinh Các (T31), người giữ kho mở Đa Bảo Các (T32), đại lục nào cũng có (T24).
import { guideText } from '../core/chi-dan';
import { playSound } from '../core/audio';
import { $ } from '../core/env';
import { emit } from '../core/events';
import { dist } from '../core/math';
import { skillsOf } from '../core/rules';
import { build, game, running, setRunning } from '../core/state';
import { nearTran } from '../core/truyen-tong';
import { homeName, keeperOf } from '../core/vai-tro';
import { world } from '../core/world';
import { WEAPON_ICON } from '../data/icons';
import { SKILLS } from '../data/skills';
import type { NpcJob } from '../data/the-gioi/nguoi';
import { SEAL_INFO, WEAPONS } from '../data/weapons';
import { getNpcLivePosition } from '../render/dan-lang';
import type { MinimapMarker, Point, WeaponId } from '../types';
import { isBigMapOpen, openWorldMap } from './ban-do';
import { openConfirmDialog } from './dialog';
import { setText } from './hud';
import { makeIcon } from './icons';
import { closeBook, isBookOpen, openBook, type PageId } from './sach';

export interface SmithCallbacks {
  /** Nhận món này: ghi vào bản lưu */
  onTake: (w: WeaponId) => void;
  /** Ra sân luyện công cầm thử, chưa ghi gì */
  onTry: (w: WeaponId) => void;
  /** Hết đánh thử, về lại chỗ thợ rèn */
  onEndTry: () => void;
}

const TALK_RANGE = 52;
/** Người giữ chỗ và trang sách họ mở */
const KEEPERS: Record<NpcJob, { page: PageId; label: string }> = {
  ren: { page: 'ren', label: 'Lò rèn' },
  sach: { page: 'tk', label: 'Tàng Kinh Các' },
  bao: { page: 'db', label: 'Đa Bảo Các' },
};

let callbacks: SmithCallbacks | null = null;
let picked: WeaponId | null = null;
let trying: WeaponId | null = null;
let reopen = false;
let marker: MinimapMarker | null = null;

const dlg = () => $('#smithDlg') as HTMLDialogElement;
export const isSmithOpen = (): boolean => dlg().open;

/** Đang ở thế giới và chưa có vũ khí nào */
const needsWeapon = (): boolean => !!game && game.mode === 'world' && build.wp.length === 0;

function spotOf(id: string): Point | null {
  const npc = world.zone?.npcs?.find((n) => n.id === id);
  return npc ? getNpcLivePosition(npc) : null;
}
const smithSpot = () => spotOf(keeperOf('ren').id);

/** Người giữ chỗ đang đứng trong tầm nói chuyện, gần nhất trước */
function nearKeeper(): { job: NpcJob; at: Point } | null {
  if (!game || game.mode !== 'world' || !build.wp.length || !running || game.travel?.fade || isBigMapOpen()) {
    return null;
  }
  let best: { job: NpcJob; at: Point } | null = null;
  for (const job of Object.keys(KEEPERS) as NpcJob[]) {
    const at = spotOf(keeperOf(job).id);
    if (at && dist(game.p, at) <= TALK_RANGE && (!best || dist(game.p, at) < dist(game.p, best.at))) {
      best = { job, at };
    }
  }
  return best;
}

/** Đang đứng trong Truyền Tống Trận và rảnh tay để chọn nơi đến (T24) */
const canTravel = (): boolean =>
  !!game && game.mode === 'world' && running && !game.travel?.fade && !isBigMapOpen() && !isBookOpen() && nearTran();

function canTalk(): boolean {
  const at = needsWeapon() && running && !game.travel?.fade && !isBigMapOpen() ? smithSpot() : null;
  return !!at && dist(game.p, at) <= TALK_RANGE;
}

/** Ô đang chọn mở thêm khí ấn và tên các chiêu sẽ có */
const moreInfo = (w: WeaponId): string =>
  `<span class="more"><i>${SEAL_INFO[w].n}.</i> ${SEAL_INFO[w].d}</span>` +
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
  $('#smithRole').textContent = `${me.role}, ${homeName()}`;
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
  if (canTalk()) {
    openSmith();
    return true;
  }
  const k = nearKeeper();
  if (k) {
    if (isBookOpen()) {
      closeBook();
    } else {
      openBook(KEEPERS[k.job].page);
    }
    return true;
  }
  if (canTravel()) {
    return openWorldMap();
  }
  return false;
}

/** Bấm thẳng vào thợ rèn hoặc người giữ sách khi đang đứng gần */
export function tapSmith(pt: Point): boolean {
  const k = nearKeeper();
  const at = canTalk() ? smithSpot() : (k?.at ?? null);
  if (!at || Math.hypot(pt.x - at.x, pt.y - (at.y - 12)) > 26) {
    return false;
  }
  return talkAction();
}

function syncMarker() {
  const at = needsWeapon() ? smithSpot() : null;
  const list = game.markers ?? [];
  if (at) {
    if (!marker || !list.includes(marker)) {
      marker = { x: at.x, y: at.y, kind: 'quest' };
      game.markers = [...list, marker];
    }
  } else if (marker) {
    game.markers = list.filter((m) => m !== marker);
    marker = null;
  }
}

/** Gọi mỗi khung: dòng chỉ việc, dấu chấm than, nút nói chuyện */
export function drawSmith() {
  if (!game || game.mode === 'menu') {
    return;
  }
  if (game.mode !== 'train') {
    trying = null;
  }
  syncMarker();
  const need = needsWeapon();
  const goal = $('#goal') as HTMLElement;
  // có vũ khí rồi thì dòng này thành chỉ dẫn việc kế tiếp (T30)
  const guide = need ? null : guideText(document.body.classList.contains('touch'));
  goal.hidden = !need && !guide;
  goal.classList.toggle('guide', !!guide);
  if (guide) {
    setText(goal, guide);
  }
  if (need) {
    const { name } = keeperOf('ren');
    setText(
      goal,
      smithSpot()
        ? `Tìm thợ rèn ${name} (dấu ! trên bản đồ) để nhận vũ khí`
        : `Về ${homeName()} tìm thợ rèn ${name} để nhận vũ khí`,
    );
  }
  const btn = $('#bTalk') as HTMLElement;
  const keeper = nearKeeper();
  const label = trying
    ? 'Về chỗ thợ rèn'
    : canTalk()
      ? 'Nói chuyện'
      : keeper && !isBookOpen()
        ? KEEPERS[keeper.job].label
        : canTravel()
          ? 'Truyền tống'
          : '';
  btn.hidden = !label;
  if (label) {
    setText(btn, document.body.classList.contains('touch') ? label : `${label} (E)`);
  }
  if (reopen && need && running && !game.travel?.fade && !game.travel?.loading) {
    reopen = false;
    openSmith();
  }
}

export function initSmith(cb: SmithCallbacks) {
  callbacks = cb;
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
