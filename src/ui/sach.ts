// Cuốn sách của người chơi (T31, docs/37): Nhân vật (C), Túi đồ (B), Vũ kỹ (L), Công pháp (P), Nhiệm vụ (T), và ba chỗ có người giữ:
// Tàng Kinh Các, Lò rèn, Đa Bảo Các. Không dừng game; bị đánh thì sách tự đóng. Mỗi trang chỉ lo dựng chữ và việc của nó.
import { keyLabel } from '../core/tuy-chon';
import { playSound } from '../core/audio';
import { $ } from '../core/env';
import { game } from '../core/state';
import type { Tip } from './sach-mon';
import { hideTip, reanchor, showTip, tipKey, tipPinned } from './sach-tip';
import { hinhNet } from './hinh-net';
import { cutIcon, installBookArt } from './sach-ve';
import { bagPage, heroPage } from './trang-nhan-vat';
import { skillPage } from './trang-vu-ky';
import { artPage } from './trang-cong-phap';
import { libraryPage } from './trang-tang-kinh';
import { forgePage } from './trang-lo-ren';
import { tradePage } from './trang-da-bao';
import { questPage } from './trang-nhiem-vu';
import { beastPage } from './trang-do-giam';
import { talesPage } from './trang-giang-ho';
import { giftPage } from './trang-phuc-loi';
import { wardrobePage } from './trang-ngoai-trang';
import { thuPage } from './trang-thu';
import { ctPage } from './trang-cong-tich';
import { kinhMachPage } from './trang-kinh-mach';
import { conKhieu } from '../core/kinh-mach';
import { ctAny } from '../core/cong-tich';
import { plAny } from '../core/phuc-loi';

export interface BookPage {
  /** tên trên thẻ và trên biển son */
  tab: string;
  title: string;
  key?: string;
  /** đổi thì vẽ lại */
  sig(): unknown;
  left(): string;
  right(): string;
  tip(key: string): Tip | null;
  /** bấm vào món; trả true thì trang tự lo, không ghim bảng */
  pick?(key: string): boolean;
  /** nút data-do */
  act?(name: string, arg: string): void;
  drop?(from: string, to: string): void;
  /** gọi mỗi lần mở trang */
  open?(): void;
  /** gọi khi đóng sách hoặc chuyển sang trang khác */
  close?(): void;
}

export type PageId =
  'nv' | 'tui' | 'vk' | 'cp' | 'viec' | 'giam' | 'gh' | 'pl' | 'nt' | 'thu' | 'ct' | 'km' | 'tk' | 'ren' | 'db';

let bang: Record<PageId, BookPage> | null = null;
// Dựng lúc mở sách lần đầu: trang con cũng nhập sách này, dựng ngay lúc nạp thì có trang chưa kịp có giá trị.
const trang = (id: PageId): BookPage =>
  (bang ??= {
    nv: heroPage,
    tui: bagPage,
    vk: skillPage,
    cp: artPage,
    viec: questPage,
    giam: beastPage,
    gh: talesPage,
    pl: giftPage,
    nt: wardrobePage,
    thu: thuPage,
    ct: ctPage,
    km: kinhMachPage,
    tk: libraryPage,
    ren: forgePage,
    db: tradePage,
  })[id];
/** Ba trang này chỉ mở khi nói chuyện với người giữ */
const SHOPS: PageId[] = ['tk', 'ren', 'db'];
/** Kinh mạch đồ là trang con của Nhân vật: không thêm thẻ thứ mười hai, thẻ Nhân vật sáng thay */
const theCua = (id: PageId): PageId => (id == 'km' ? 'nv' : id);
const OWN: PageId[] = ['nv', 'tui', 'vk', 'cp', 'viec', 'giam', 'gh', 'pl', 'nt', 'thu', 'ct'];
const BUTTON: Partial<Record<PageId, string>> = {
  nv: 'bChar',
  km: 'bChar',
  tui: 'bBag',
  vk: 'bArts',
  cp: 'bArts',
  viec: 'bQuest',
  pl: 'bQua',
  nt: 'bQua',
  thu: 'bQua',
  ct: 'bQua',
};

let open: PageId | null = null;
let lastSig = '';
let drawnAt = 0;
let dragging = '';
/** đang giữ chuột hoặc ngón tay trong sách */
let held = false;
let lastClick = { key: '', t: 0 };

const root = () => $('#book') as HTMLElement;

/** Hình trên thẻ trang (T65): tranh nét cao, chưa có thì hình trong atlas */
const HINH_THE: Record<PageId, [string, string]> = {
  nv: ['m/nhan_vat', 'i/mask'],
  tui: ['m/tui', 'i/gourd'],
  vk: ['m/vu_ky', 'i/sword'],
  cp: ['m/cong_phap', 'bk/khong/2'],
  viec: ['m/nhiem_vu', 'i/scroll'],
  giam: ['m/thu_ngan_ho', 'i/trophies3'],
  gh: ['m/giang_ho', 'i/compass'],
  pl: ['m/phuc_loi', 'i/qua'],
  nt: ['m/ngoai_trang', 'i/ao_van'],
  thu: ['m/thu_o_van', 'i/trophies3'],
  ct: ['i/seal', 'i/seal'],
  km: ['i/lotuslamp', 'i/lotuslamp'],
  tk: ['m/cong_phap', 'i/scroll'],
  ren: ['m/vu_ky', 'i/dao'],
  db: ['m/cua_hang', 'i/pearl'],
};
const iconThe = (id: PageId) => hinhNet(HINH_THE[id][0]) || cutIcon(HINH_THE[id][1]);

export const isBookOpen = () => open !== null;
export const bookPage = () => open;

const tabCham = (id: PageId) => (id == 'ct' && ctAny()) || (id == 'pl' && plAny()) || (id == 'nv' && conKhieu());

function drawTabs() {
  const list = SHOPS.includes(open!) ? [open!] : OWN;
  $('#sachThe').innerHTML = list
    .map((id) => {
      const p = trang(id);
      const on = id == theCua(open!);
      const cls = `${on ? 'on' : ''}${tabCham(id) ? ' cham' : ''}`.trim();
      return `<button type="button" role="tab" data-page="${id}" class="${cls}" aria-selected="${on}"${
        p.key ? ` title="${p.tab} (${keyLabel('Key' + p.key)})"` : ''
      }><img alt="" src="${iconThe(id)}"><span>${p.tab}</span></button>`;
    })
    .join('');
  // điện thoại dọc không đủ chỗ cho mười một thẻ, hàng thẻ kéo ngang được: đưa thẻ đang mở vào tầm mắt
  $('#sachThe .on')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

function syncTabDots() {
  const tabs = $('#sachThe') as HTMLElement | null;
  for (const id of ['pl', 'ct', 'nv'] as PageId[]) {
    const b = tabs?.querySelector(`[data-page="${id}"]`);
    if (b) {
      b.classList.toggle('cham', tabCham(id));
    }
  }
}

/** Vẽ lại hai trang, giữ chỗ cuộn và chỗ đang chọn */
export function renderBook(force = false) {
  if (!open || !game || ((dragging || held) && !force)) {
    return;
  }
  const p = trang(open);
  const sig = open + JSON.stringify(p.sig());
  if (!force && sig == lastSig) {
    return;
  }
  lastSig = sig;
  const r = root();
  const tops = [...r.querySelectorAll<HTMLElement>('[data-cuon]')].map((e) => [e.dataset.cuon!, e.scrollTop] as const);
  const act = document.activeElement as HTMLElement | null;
  const at =
    act && r.contains(act) ? (act.dataset.tip ? ['tip', act.dataset.tip] : act.dataset.do ? ['do', act.dataset.do] : null) : null;
  $('#sachTen').textContent = p.title;
  $('#sachTrai').innerHTML = p.left();
  $('#sachPhai').innerHTML = p.right();
  for (const [k, y] of tops) {
    const e = r.querySelector<HTMLElement>(`[data-cuon="${k}"]`);
    if (e) {
      e.scrollTop = y;
    }
  }
  if (at) {
    r.querySelector<HTMLElement>(`[data-${at[0]}="${CSS.escape(at[1])}"]`)?.focus({ preventScroll: true });
  }
  reanchor(r, (k) => p.tip(k));
  syncTabDots();
}

export function openBook(id: PageId) {
  if (!game || game.mode == 'menu') {
    return;
  }
  installBookArt();
  const fresh = open === null;
  if (fresh) {
    playSound('unlock', 1.5, 0.2);
  } else if (open != id) {
    trang(open).close?.();
  }
  open = id;
  hideTip();
  trang(id).open?.();
  root().hidden = false;
  $('#sachNen').hidden = false;
  // một nút mở nhiều trang: nút sáng khi trang đang mở thuộc về nó
  for (const b of new Set(Object.values(BUTTON))) {
    $('#' + b)?.setAttribute('aria-expanded', String(BUTTON[id] == b));
  }
  drawTabs();
  renderBook(true);
  if (fresh) {
    ($('#bSachDong') as HTMLButtonElement).focus({ preventScroll: true });
  }
}

export function closeBook() {
  if (!open) {
    return;
  }
  trang(open).close?.();
  open = null;
  dragging = '';
  hideTip();
  root().hidden = true;
  $('#sachNen').hidden = true;
  for (const b of new Set(Object.values(BUTTON))) {
    $('#' + b)?.setAttribute('aria-expanded', 'false');
  }
}

export function toggleBook(id: PageId) {
  if (open == id) {
    closeBook();
  } else {
    openBook(id);
  }
}

/** Gọi mỗi khung: số đổi thì vẽ lại, tối đa 5 lần mỗi giây theo giờ thật để máy yếu không bị trễ */
export function drawBook() {
  const now = performance.now();
  if (open && now - drawnAt > 200) {
    drawnAt = now;
    renderBook();
  }
}

const near = (e: Event, sel: string) => (e.target as HTMLElement).closest?.(sel) as HTMLElement | null;

export function initBook() {
  const r = root();
  const page = () => trang(open!);
  const tipAt = (el: HTMLElement, pin: boolean) => {
    const t = page().tip(el.dataset.tip!);
    if (t) {
      showTip(el.dataset.tip!, t, el, pin);
    }
  };
  const first = (k: string) => {
    const a = page().tip(k)?.acts?.[0];
    if (a) {
      hideTip();
      a[1]();
      renderBook(true);
    }
  };
  for (const id of ['#book', '#sachNen', '#tips']) {
    $(id).addEventListener('pointerdown', (e: Event) => e.stopPropagation());
    $(id).addEventListener('contextmenu', (e: Event) => e.preventDefault());
  }
  $('#sachNen').onclick = () => closeBook();
  $('#bSachDong').onclick = () => closeBook();
  $('#sachThe').addEventListener('click', (e: Event) => {
    const b = near(e, '[data-page]');
    if (b) {
      openBook(b.dataset.page as PageId);
    }
  });
  $('#tips').addEventListener('click', () => renderBook(true));
  r.addEventListener('pointerover', (e: PointerEvent) => {
    const el = near(e, '[data-tip]');
    if (e.pointerType != 'mouse' || dragging || tipPinned()) {
      return;
    }
    if (!el) {
      hideTip();
    } else if (tipKey() != el.dataset.tip) {
      tipAt(el, false);
    }
  });
  r.addEventListener('pointerleave', (e: PointerEvent) => {
    if (e.pointerType == 'mouse' && !tipPinned()) {
      hideTip();
    }
  });
  r.addEventListener('focusin', (e: Event) => {
    const el = near(e, '[data-tip]');
    if (el && el.matches(':focus-visible') && !tipPinned()) {
      tipAt(el, false);
    }
  });
  r.addEventListener('click', (e: MouseEvent) => {
    const b = near(e, '[data-do]') as HTMLButtonElement | null;
    if (b) {
      if (!b.disabled) {
        hideTip();
        page().act?.(b.dataset.do!, b.dataset.arg ?? '');
        renderBook(true);
      }
      return;
    }
    const el = near(e, '[data-tip]');
    if (!el) {
      hideTip();
      return;
    }
    const k = el.dataset.tip!;
    if (page().pick?.(k)) {
      renderBook(true);
      return;
    }
    const now = performance.now();
    // trang vẽ lại giữa hai lần bấm thì sự kiện dblclick không tới được, nên tự đếm
    if (lastClick.key == k && now - lastClick.t < 380) {
      lastClick = { key: '', t: 0 };
      first(k);
      return;
    }
    lastClick = { key: k, t: now };
    tipAt(el, true);
  });
  r.addEventListener('contextmenu', (e: Event) => {
    const el = near(e, '[data-tip]');
    if (el) {
      first(el.dataset.tip!);
    }
  });
  r.addEventListener('keydown', (e: KeyboardEvent) => {
    const el = near(e, '[data-tip]');
    if (el && (e.code == 'Enter' || e.code == 'Space')) {
      e.preventDefault();
      e.stopPropagation();
      if (!page().pick?.(el.dataset.tip!)) {
        tipAt(el, true);
        ($('#tips button') as HTMLElement | null)?.focus();
      } else {
        renderBook(true);
      }
    }
  });
  // đang giữ chuột thì chưa vẽ lại trang: thay mất món dưới con trỏ thì cú bấm hay cú kéo đó hụt
  r.addEventListener('pointerdown', () => (held = true), true);
  for (const k of ['pointerup', 'pointercancel', 'dragend']) {
    window.addEventListener(k, () => (held = false), true);
  }
  // không bắt ở pha đi xuống: nút trong sách mất tiêu điểm cũng gọi blur
  window.addEventListener('blur', () => (held = false));
  r.addEventListener('dragstart', (e: DragEvent) => {
    const el = near(e, '[data-drag]');
    if (!el || !e.dataTransfer) {
      return;
    }
    dragging = el.dataset.drag!;
    hideTip();
    e.dataTransfer.setData('text/plain', dragging);
    e.dataTransfer.effectAllowed = 'move';
    const img = el.querySelector('img');
    if (img) {
      e.dataTransfer.setDragImage(img, img.clientWidth / 2, img.clientHeight / 2);
    }
    r.classList.add('dang-keo');
  });
  r.addEventListener('dragover', (e: DragEvent) => {
    if (dragging && near(e, '[data-drop]')) {
      e.preventDefault();
    }
  });
  r.addEventListener('drop', (e: DragEvent) => {
    const el = near(e, '[data-drop]');
    if (el && dragging) {
      e.preventDefault();
      page().drop?.(dragging, el.dataset.drop!);
    }
  });
  r.addEventListener('dragend', () => {
    dragging = '';
    r.classList.remove('dang-keo');
    renderBook(true);
  });
  r.addEventListener('input', (e: Event) => {
    const i = near(e, 'input[data-do]') as HTMLInputElement | null;
    if (i) {
      // chỉ thay lưới, giữ nguyên ô chữ để bộ gõ tiếng Việt không bị ngắt giữa chừng
      page().act?.(i.dataset.do!, i.value);
      const t = document.createElement('template');
      t.innerHTML = page().right();
      const now = r.querySelector('.s-luoi');
      const next = t.content.querySelector('.s-luoi');
      if (now && next) {
        now.innerHTML = next.innerHTML;
      }
      lastSig = open + JSON.stringify(page().sig());
    }
  });
}
