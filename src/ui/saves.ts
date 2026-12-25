// Màn chọn 3 ô lưu, xuất và nhập file, báo lỗi hỏng, hỏi xác nhận bằng hộp thoại của game.
import { $ } from '../core/env';
import { on } from '../core/events';
import { ORIGINS, PATHS } from '../data/builds';
import { REGIONS } from '../data/regions';
import { ZONES } from '../data/the-gioi/dai-luc';
import { WEAPONS } from '../data/weapons';
import type { Account } from '../net/auth';
import { MAX_IMPORT_BYTES, createNewSave, type SaveFile, type SlotId } from '../save/schema';
import { corruptFileName, parseImportText, type SaveStore, type SlotState } from '../save/store';
import { openConfirmDialog } from './dialog';
import { bust } from '../render/than-nhan-vat';
import { outfitOf } from '../core/ngoai-hinh';

export interface SaveUiCallbacks {
  onSelectSlot(slot: SlotId, save: SaveFile, created: boolean): void;
  onSignOut?(): void;
  onRemoveAccount?(): void;
}

export interface Notice {
  text: string;
  kind: 'info' | 'err';
}

/** Phần tài khoản của màn chọn nhân vật (O02), do ui/tai-khoan.ts dựng. Không có thì ô chỉ nằm trên máy. */
export interface SavesView {
  /** đang tải nhân vật từ tài khoản về */
  loading: boolean;
  /** ô là của tài khoản, không phải của máy này */
  cloud: boolean;
  hint: string;
  /** nhân vật chơi thử trên máy này còn chưa đưa lên */
  trial: SaveFile[];
  onTrial(save: SaveFile, send: boolean): void;
  /** nhập file vào ô trống của tài khoản: phải xin đạo hiệu trước */
  onImport(slot: SlotId, save: SaveFile): void;
}

interface FocusTarget {
  slot: SlotId;
  act?: string;
}

let storeRef: SaveStore | null = null;
let callbacksRef: SaveUiCallbacks | null = null;
let view: SavesView | null = null;
const LOCAL_HINT = 'Chọn nhân vật để chơi tiếp, hoặc tạo nhân vật mới ở ô trống. Tiến trình được tự lưu trên máy này.';
let selectedSlot: SlotId = 1;
let pendingImportSlot: SlotId | null = null;
let notice: Notice | null = null;
/** Bản hỏng đã tải về trong lần mở game này, theo ô (T17) */
const taken: Partial<Record<SlotId, string>> = {};

export function formatPlayTime(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  if (safe < 1) {
    return '0 phút';
  }
  if (safe < 60) {
    return `${safe} giây`;
  }
  const totalMin = Math.floor(safe / 60);
  if (totalMin < 60) {
    return `${totalMin} phút`;
  }
  const hours = Math.floor(totalMin / 60);
  const mins = totalMin % 60;
  return `${hours} giờ ${mins} phút`;
}

export function formatLastPlayed(ms: number): string {
  const d = new Date(ms);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy} ${hh}:${mi}`;
}

export function downloadText(content: string, fileName: string) {
  const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function setNotice(next: Notice | null) {
  notice = next;
  const el = $('#saveMsg') as HTMLElement | null;
  if (!el) {
    return;
  }
  if (!notice) {
    el.hidden = true;
    el.textContent = '';
    el.classList.remove('err');
    return;
  }
  el.hidden = false;
  el.textContent = notice.text;
  el.classList.toggle('err', notice.kind === 'err');
}

function focusTargetButton(target?: FocusTarget | null) {
  if (!target) {
    return;
  }
  const exact = target.act
    ? (document.querySelector(`#slot-${target.slot} button[data-act="${target.act}"]`) as HTMLElement | null)
    : null;
  const fallback = document.querySelector(`#slot-${target.slot} .slot-btns button`) as HTMLElement | null;
  (exact ?? fallback)?.focus();
}

/** Hộp thoại vừa đóng: trả tiêu điểm về nút đã mở nó. Trình duyệt báo đóng trễ một nhịp, người dùng đã sang nút khác thì thôi. */
function returnFocus(target: FocusTarget) {
  const at = document.activeElement;
  if (!at || at === document.body || at.closest('dialog')) {
    focusTargetButton(target);
  }
}

function currentFocusTarget(): FocusTarget | null {
  const active = document.activeElement as HTMLElement | null;
  const btn = active?.closest('#slotList button[data-act]') as HTMLElement | null;
  const card = btn?.closest('.slot-card') as HTMLElement | null;
  if (!btn || !card) {
    return null;
  }
  const slotNum = Number(card.dataset.slot);
  if (slotNum !== 1 && slotNum !== 2 && slotNum !== 3) {
    return null;
  }
  return { slot: slotNum as SlotId, act: btn.dataset.act };
}

export function describeSave(save: SaveFile): string {
  const org = ORIGINS[save.build.org].n;
  const paths = save.build.path.map((p) => PATHS[p].n).join(', ');
  const who = save.name ? `${save.name}, ` : '';
  return `${who}${org} (${paths}), đã chơi ${formatPlayTime(save.playSeconds)}`;
}

/** Chữ người chơi gõ hoặc nhập từ file, không cho lọt vào HTML */
const safeText = (t: string) => t.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

function slotCardHtml(state: SlotState, isActive: boolean): string {
  const { slot } = state;
  const badge = isActive ? 'Đang chọn' : '';
  const primaryClass = isActive ? 'big' : 'big alt';
  let body = '';
  let btns = '';

  if (state.status === 'ok') {
    const { save } = state;
    const orgName = ORIGINS[save.build.org].n;
    const pathNames = save.build.path.map((p) => PATHS[p].n).join(', ');
    const weapons = save.build.wp.map((w) => `<b>${WEAPONS[w].n}</b>`).join(', ') || '<b>Tay không</b>';
    const { wins, losses } = save.stats;
    body =
      `<div class="slot-hero"><img src="${bust(outfitOf(save.build, save.progress.gear.eq)).url}" alt=""><div><b>${save.name ? safeText(save.name) : 'Chưa đặt tên'}</b><span>${orgName}, ${pathNames}</span></div></div>` +
      `<ul class="slot-meta">` +
      `<li>Quê: <b>${REGIONS[save.build.reg].dl}</b></li>` +
      `<li>Đang ở: <b>${ZONES[save.world.zone].name}</b></li>` +
      `<li>Vũ khí: ${weapons}</li>` +
      `<li>Thời gian chơi: <b>${formatPlayTime(save.playSeconds)}</b></li>` +
      `<li>Gần nhất: <b>${formatLastPlayed(save.updatedAt)}</b></li>` +
      (wins + losses > 0 ? `<li>Thắng <b>${wins}</b> · Bại <b>${losses}</b></li>` : '') +
      `</ul>`;
    btns =
      `<button type="button" class="${primaryClass}" data-act="play">Chơi tiếp</button>` +
      `<div class="slot-sub">` +
      `<button type="button" data-act="export">Xuất file</button>` +
      (view?.cloud ? '' : `<button type="button" data-act="import">Nhập file</button>`) +
      `<button type="button" data-act="delete">Xóa</button>` +
      `</div>`;
  } else if (state.status === 'empty') {
    body = `<p class="slot-empty">Chưa có nhân vật. Tạo nhân vật mới hoặc nhập file bản lưu.</p>`;
    btns =
      `<button type="button" class="${primaryClass}" data-act="play">Tạo nhân vật mới</button>` +
      `<div class="slot-sub">` +
      `<button type="button" data-act="import">Nhập file</button>` +
      (state.hasCorruptBackup ? `<button type="button" data-act="download-corrupt">Tải bản hỏng về</button>` : '') +
      `</div>`;
  } else if (state.status === 'corrupt') {
    const desc = state.backedUp
      ? 'Bản gốc đã được giữ lại. Bạn có thể tải về để kiểm tra hoặc bỏ để chơi mới.'
      : 'Chưa sao lưu được bản hỏng vào bộ nhớ. Hãy tải bản hỏng về trước.';
    body = `<p class="slot-error"><b>Bản lưu này bị hỏng</b>${desc}</p>`;
    btns =
      `<button type="button" class="${primaryClass}" data-act="download-corrupt">Tải bản hỏng về</button>` +
      `<div class="slot-sub"><button type="button" data-act="reset-corrupt">Bỏ, chơi mới</button></div>`;
  } else {
    body = `<p class="slot-error"><b>Bản lưu thuộc phiên bản mới hơn (${state.version})</b>Game hiện tại chưa mở được. Hãy tải lại trang.</p>`;
    btns =
      `<button type="button" class="${primaryClass}" data-act="reload">Tải lại trang</button>` +
      (view?.cloud ? '' : `<div class="slot-sub"><button type="button" data-act="import">Nhập file</button></div>`);
  }

  return (
    `<article class="slot-card" id="slot-${slot}" role="listitem" data-slot="${slot}" data-active="${isActive}">` +
    `<div class="slot-head"><h2>Ô lưu ${slot}</h2><span class="slot-badge">${badge}</span></div>` +
    `<div class="slot-body">${body}</div>` +
    `<div class="slot-btns">${btns}</div>` +
    `</article>`
  );
}

/** Bảng mời đưa nhân vật chơi thử lên tài khoản: hỏi từng người, không tự làm */
function trialHtml(full: boolean): string {
  if (!view?.cloud || view.loading || !view.trial.length) {
    return '';
  }
  return (
    `<h2>Nhân vật chơi thử trên máy này</h2><p class="hint">${full ? 'Ba ô của tài khoản đã đầy, xóa bớt một nhân vật mới đưa lên được.' : 'Đưa lên tài khoản thì đổi máy vẫn còn. Bản trên máy này giữ nguyên.'}</p>` +
    view.trial
      .map(
        (s, i) =>
          `<div class="trial-row"><span><b>${s.name ? safeText(s.name) : 'Chưa đặt tên'}</b>, ${ORIGINS[s.build.org].n}, đã chơi ${formatPlayTime(s.playSeconds)}</span><button type="button" data-trial="${i}" data-send="1"${full ? ' disabled' : ''}>Đưa lên tài khoản</button><button type="button" data-trial="${i}">Bỏ qua</button></div>`,
      )
      .join('')
  );
}

/** Đổi kho đang hiện: ô trên máy, hoặc ô của tài khoản kèm phần của nó */
export function setSavesStore(store: SaveStore, next: SavesView | null) {
  if (storeRef !== store) {
    selectedSlot = store.getActiveSlot();
  }
  storeRef = store;
  view = next;
  if (!($('#saves') as HTMLElement).hidden) {
    renderSaves();
  }
}

/** Dòng trạng thái gửi, ở góc màn chọn và màn tạo nhân vật */
export function setCloudLine(text: string, bad = false) {
  for (const el of document.querySelectorAll<HTMLElement>('.cloud-line')) {
    el.hidden = !text;
    el.textContent = text;
    el.classList.toggle('bad', bad);
  }
}

export function renderSaves(focusTarget?: FocusTarget) {
  if (!storeRef) {
    return;
  }
  const restoreTarget = focusTarget ?? currentFocusTarget();
  const slots = storeRef.readAllSlots();
  const warn = $('#saveWarn') as HTMLElement | null;
  if (warn) {
    warn.hidden = !storeRef.hasWriteError();
  }
  setNotice(notice);
  ($('#savesHint') as HTMLElement).textContent = view?.hint ?? LOCAL_HINT;
  const list = $('#slotList') as HTMLElement | null;
  if (list) {
    list.innerHTML = view?.loading
      ? '<p class="slot-wait" role="status">Đang tải nhân vật từ tài khoản…</p>'
      : slots.map((s) => slotCardHtml(s, s.slot === selectedSlot)).join('');
  }
  const trial = $('#trialBox') as HTMLElement;
  trial.innerHTML = trialHtml(slots.every((s) => s.status !== 'empty'));
  trial.hidden = !trial.innerHTML;
  focusTargetButton(restoreTarget);
  if (notice) {
    // màn thấp thì nút vừa bấm nằm dưới, lời nhắc nằm trên: cuộn tới lời nhắc
    ($('#saveMsg') as HTMLElement | null)?.scrollIntoView({ block: 'nearest' });
  }
}

// tranh nhân vật tải xong sau khi màn này đã dựng thì vẽ lại ảnh ở các ô lưu
on('hinhNet', () => ($('#saves') as HTMLElement | null)?.hidden === false && renderSaves());

export function showSavesScreen(initialNotice?: Notice) {
  if (storeRef) {
    selectedSlot = storeRef.getActiveSlot();
  }
  if (initialNotice) {
    notice = initialNotice;
  }
  const make = $('#make') as HTMLElement | null;
  const gameEl = $('#game') as HTMLElement | null;
  const saves = $('#saves') as HTMLElement | null;
  if (make) {
    make.hidden = true;
  }
  if (gameEl) {
    gameEl.hidden = true;
  }
  document.body.classList.remove('play');
  if (saves) {
    saves.hidden = false;
  }
  renderSaves();
  const activeBtn = document.querySelector(`#slot-${selectedSlot} .slot-btns button`) as HTMLElement | null;
  activeBtn?.focus();
}

export function setSavesAccount(account: Account | null) {
  const bar = $('#accountBar') as HTMLElement | null;
  const name = $('#accountName') as HTMLElement | null;
  if (!bar || !name) {
    return;
  }
  if (!account) {
    bar.hidden = true;
    name.textContent = '';
    return;
  }
  bar.hidden = false;
  name.textContent = account.name;
}

/** Khóa màn chọn trong lúc chờ máy chủ, để không bấm hai lần */
export function lockSaves(on: boolean) {
  for (const b of document.querySelectorAll<HTMLButtonElement>('#saves button')) {
    b.disabled = on;
  }
}

export function hideSavesScreen() {
  const saves = $('#saves') as HTMLElement | null;
  if (saves) {
    saves.hidden = true;
  }
}

function handleAction(slot: SlotId, act: string) {
  if (!storeRef || !callbacksRef) {
    return;
  }

  const state = storeRef.readSlot(slot);
  if (act === 'play') {
    selectedSlot = slot;
    storeRef.setActiveSlot(slot);
    if (state.status === 'ok') {
      setNotice(null);
      callbacksRef.onSelectSlot(slot, state.save, false);
    } else if (state.status === 'empty') {
      setNotice(null);
      callbacksRef.onSelectSlot(slot, createNewSave(), true);
    }
    return;
  }

  if (act === 'export') {
    const out = storeRef.exportSlot(slot);
    if (!out) {
      setNotice({ text: `Ô lưu ${slot} không có dữ liệu hợp lệ để xuất.`, kind: 'err' });
      renderSaves({ slot, act: 'export' });
      return;
    }
    downloadText(out.json, out.fileName);
    setNotice({ text: `Đã xuất ${out.fileName}.`, kind: 'info' });
    renderSaves({ slot, act: 'export' });
    return;
  }

  if (act === 'import') {
    pendingImportSlot = slot;
    const input = $('#importInput') as HTMLInputElement;
    input.value = '';
    input.click();
    return;
  }

  if (act === 'delete') {
    if (state.status !== 'ok') {
      return;
    }
    openConfirmDialog(
      `Xóa ô lưu ${slot}?`,
      `Nhân vật ${describeSave(state.save)} sẽ bị xóa khỏi ${view?.cloud ? 'tài khoản, ở mọi máy' : `ô lưu ${slot}`}. Không thể hoàn tác nếu chưa xuất file.`,
      'Xóa ô lưu',
      'Giữ lại',
      () => {
        storeRef?.deleteSlot(slot);
        setNotice({ text: `Đã xóa ô lưu ${slot}.`, kind: 'info' });
        renderSaves({ slot, act: 'play' });
      },
      () => returnFocus({ slot, act: 'delete' }),
    );
    return;
  }

  if (act === 'download-corrupt') {
    const raw = storeRef.readCorruptRaw(slot);
    if (raw === null) {
      setNotice({ text: 'Không tìm thấy bản hỏng để tải về.', kind: 'err' });
      renderSaves({ slot, act: 'download-corrupt' });
      return;
    }
    const name = corruptFileName(slot);
    downloadText(raw, name);
    taken[slot] = raw;
    setNotice({ text: `Đã tải bản hỏng về: ${name}.`, kind: 'info' });
    renderSaves({ slot, act: 'download-corrupt' });
    return;
  }

  if (act === 'reset-corrupt') {
    if (state.status !== 'corrupt') {
      return;
    }
    const kept = taken[slot] === state.raw ? state.raw : undefined;
    if (!state.backedUp && !kept) {
      setNotice({
        text: 'Chưa chép được bản lưu hỏng sang bộ nhớ dự phòng. Hãy bấm "Tải bản hỏng về" trước.',
        kind: 'err',
      });
      renderSaves({ slot, act: 'reset-corrupt' });
      return;
    }
    openConfirmDialog(
      `Bỏ bản lưu hỏng ở ô ${slot}?`,
      state.backedUp
        ? `Ô lưu ${slot} sẽ trở về trống để chơi mới. Bản sao lỗi trong bộ nhớ vẫn được giữ lại nếu bạn cần tải về sau.`
        : `Máy này không cất được bản sao. Bản hỏng của ô ${slot} chỉ còn trong file bạn vừa tải về; hãy chắc file còn đó rồi mới bỏ.`,
      'Bỏ, chơi mới',
      'Giữ lại',
      () => {
        const res = storeRef?.discardCorruptSlot(slot, kept);
        if (!res || 'reason' in res) {
          setNotice({
            text:
              res && 'reason' in res && res.reason === 'remove_failed'
                ? 'Trình duyệt không cho xóa bản hỏng. Hãy thử ô lưu khác hoặc mở lại trang.'
                : 'Chưa chép được bản lưu hỏng sang bộ nhớ dự phòng. Hãy bấm "Tải bản hỏng về" trước.',
            kind: 'err',
          });
          renderSaves({ slot, act: 'reset-corrupt' });
          return;
        }
        setNotice({ text: `Ô lưu ${slot} đã sẵn sàng tạo nhân vật mới.`, kind: 'info' });
        renderSaves({ slot, act: 'play' });
      },
      () => returnFocus({ slot, act: 'reset-corrupt' }),
    );
    return;
  }

  if (act === 'reload') {
    location.reload();
  }
}

async function handleImportFile(file: File) {
  if (!storeRef || pendingImportSlot === null) {
    return;
  }
  const slot = pendingImportSlot;
  pendingImportSlot = null;

  if (file.size > MAX_IMPORT_BYTES) {
    setNotice({ text: 'File vượt quá 200 KB. Không thể nhập.', kind: 'err' });
    renderSaves({ slot, act: 'import' });
    return;
  }

  let text = '';
  try {
    text = await file.text();
  } catch {
    setNotice({ text: 'Không đọc được nội dung file đã chọn.', kind: 'err' });
    renderSaves({ slot, act: 'import' });
    return;
  }

  const parsed = parseImportText(text);
  if ('error' in parsed) {
    setNotice({ text: `Từ chối nhập file: ${parsed.error}`, kind: 'err' });
    renderSaves({ slot, act: 'import' });
    return;
  }

  const commitImport = () => {
    const res = storeRef?.importSlot(slot, text);
    if (!res || 'error' in res) {
      setNotice({ text: `Từ chối nhập file: ${res && 'error' in res ? res.error : 'Lỗi không xác định.'}`, kind: 'err' });
      renderSaves({ slot, act: 'import' });
      return;
    }
    selectedSlot = slot;
    storeRef?.setActiveSlot(slot);
    setNotice({ text: `Đã nhập nhân vật vào ô lưu ${slot}.`, kind: 'info' });
    renderSaves({ slot, act: 'play' });
  };

  if (view?.cloud) {
    view.onImport(slot, parsed.save);
    return;
  }

  const existing = storeRef.readSlot(slot);
  if (existing.status === 'empty') {
    commitImport();
    return;
  }

  const oldDesc =
    existing.status === 'ok'
      ? `Nhân vật hiện tại (${describeSave(existing.save)}) sẽ bị ghi đè.`
      : `Dữ liệu hiện có trong ô lưu ${slot} sẽ bị ghi đè.`;
  openConfirmDialog(
    `Ghi đè ô lưu ${slot}?`,
    `${oldDesc} Thay bằng nhân vật ${describeSave(parsed.save)} từ file nhập?`,
    'Ghi đè ô lưu',
    'Giữ ô cũ',
    commitImport,
    () => returnFocus({ slot, act: 'import' }),
  );
}

export function initSaves(store: SaveStore, callbacks: SaveUiCallbacks) {
  storeRef = store;
  callbacksRef = callbacks;
  selectedSlot = store.getActiveSlot();

  const list = $('#slotList') as HTMLElement;
  list.addEventListener('click', (e: MouseEvent) => {
    const target = e.target as HTMLElement | null;
    const card = target?.closest('.slot-card') as HTMLElement | null;
    if (!card) {
      return;
    }
    const slot = Number(card.dataset.slot) as SlotId;
    const btn = target?.closest('button[data-act]') as HTMLButtonElement | null;
    if (btn && btn.dataset.act) {
      handleAction(slot, btn.dataset.act);
      return;
    }
    if (selectedSlot !== slot) {
      selectedSlot = slot;
      storeRef?.setActiveSlot(slot);
      renderSaves();
    }
  });

  ($('#trialBox') as HTMLElement).addEventListener('click', (e: MouseEvent) => {
    const btn = (e.target as HTMLElement | null)?.closest('button[data-trial]') as HTMLButtonElement | null;
    const save = view?.trial[Number(btn?.dataset.trial ?? -1)];
    if (btn && save) {
      view?.onTrial(save, btn.dataset.send === '1');
    }
  });

  const input = $('#importInput') as HTMLInputElement;
  input.addEventListener('change', () => {
    const file = input.files?.[0];
    if (file) {
      void handleImportFile(file);
    }
  });
  input.addEventListener('cancel', () => {
    if (pendingImportSlot !== null) {
      focusTargetButton({ slot: pendingImportSlot, act: 'import' });
    }
  });

  const signOutBtn = $('#bSignOut') as HTMLButtonElement | null;
  if (signOutBtn) {
    signOutBtn.onclick = () => callbacks.onSignOut?.();
  }
  ($('#bXoaTk') as HTMLButtonElement).onclick = () => callbacks.onRemoveAccount?.();
}
