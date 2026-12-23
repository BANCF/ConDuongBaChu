// Hành trang T09 phần A (docs/34): nhân vật giữa, ô trang bị quanh, túi lưới bên dưới. Không dừng game.
// Phần A chỉ xem: hai vũ khí đang có, bình hồi sinh lực ở ô Z, món T02 trong túi. Chưa mặc tháo, chưa kéo thả.
import { bagCount, bagEntries, searchBag, type BagEntry } from '../core/bag';
import { $ } from '../core/env';
import { prog } from '../core/progress';
import { build, game } from '../core/state';
import { BAG_CAP, BAG_COLS, BAG_ROWS, EQUIP_SLOTS, type EquipSlotId } from '../data/hanh-trang';
import { WEAPON_ICON } from '../data/icons';
import { WEAPONS } from '../data/weapons';
import type { WeaponId } from '../types';
import { cropArt, makeIcon } from './icons';
import { closeArts } from './tu-luyen';

let open = false;
let query = '';
let picked = '';
let lastSig = '';
let refreshClock = 0;

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

/** Món trong ô trang bị lúc này: tên và biểu tượng, hoặc null nếu trống */
function slotItem(id: EquipSlotId): { name: string; img: string; n?: number } | null {
  const p = game?.p;
  const held = p ? p.weaponIdx : 0;
  if (id == 'wp' || id == 'wp2') {
    const w = build.wp[id == 'wp' ? held : 1 - held] as WeaponId | undefined;
    return w ? { name: WEAPONS[w].n, img: makeIcon(WEAPON_ICON[w], build.root[0]) } : null;
  }
  if (id == 'z' && p) {
    return { name: 'Bình hồi sinh lực (phím H)', img: makeIcon('i/potion', 'moc'), n: p.potions };
  }
  return null;
}

function slotHtml([id, name, ic, , big]: (typeof EQUIP_SLOTS)[number]): string {
  const it = slotItem(id);
  const label = it ? `${name}: ${it.name}` : `${name}: trống`;
  const img = it ? it.img : makeIcon(ic, null);
  return `<button type="button" class="ht-slot${big ? ' big' : ''}${it ? '' : ' empty'}" data-slot="${id}" title="${esc(label)}" aria-label="${esc(
    label,
  )}"><img alt="" src="${img}">${it?.n !== undefined ? `<i>${it.n}</i>` : ''}</button>`;
}

const column = (c: string) =>
  `<div class="ht-col ${c}">${EQUIP_SLOTS.filter((s) => s[3] == c)
    .map(slotHtml)
    .join('')}</div>`;

function heroArt(): string {
  const w = build.wp[game?.p.weaponIdx ?? 0] ?? 'quyen';
  return cropArt(108, 150, (_g, draw) => draw(`h/${w}/${build.org}/0/0`, 54, 142, 3));
}

function cellHtml(e: BagEntry | undefined, i: number): string {
  if (!e) {
    return `<span class="ht-cell" aria-hidden="true"></span>`;
  }
  const label = `${e.name} ×${e.n}. ${e.use}. Luyện hóa khi ngồi thiền`;
  return `<button type="button" class="ht-cell full${picked == e.key ? ' on' : ''}" data-item="${e.key}" data-i="${i}" title="${esc(
    label,
  )}" aria-label="${esc(label)}" style="--c:${e.color}"><img alt="" src="${makeIcon(e.ic, e.el)}"><i>${e.n}</i></button>`;
}

function infoHtml(list: BagEntry[]): string {
  const e = list.find((q) => q.key == picked);
  return e
    ? `<b style="color:${e.color}">${esc(e.name)}</b> ×${e.n}: ${esc(e.use)}. Luyện hóa khi ngồi thiền (V).`
    : 'Chạm hay rê chuột lên món để xem công dụng.';
}

function render(force = false) {
  if (!game) {
    return;
  }
  const sig = JSON.stringify([prog.items, build.wp, build.root, game.p.weaponIdx, game.p.potions, query, picked]);
  if (!force && sig == lastSig) {
    return;
  }
  lastSig = sig;
  $('#htEquip').innerHTML =
    `${column('ngoaiTrai')}${column('trai')}<div class="ht-hero"><img alt="" src="${heroArt()}"></div>${column(
      'phai',
    )}${column('ngoaiPhai')}`;
  const all = bagEntries(prog.items);
  const list = searchBag(all, query);
  const cells = Math.max(BAG_COLS * BAG_ROWS, Math.ceil(list.length / BAG_COLS) * BAG_COLS);
  $('#htGrid').innerHTML = Array.from({ length: cells }, (_, i) => cellHtml(list[i], i)).join('');
  $('#htInfo').innerHTML = infoHtml(list);
  $('#htCount').textContent = `${bagCount(all)}/${BAG_CAP}`;
  const coin = $('#htCoin img') as HTMLImageElement;
  if (!coin.src) {
    coin.src = makeIcon('i/crystal', 'kim');
  }
}

export const isBagOpen = () => open;

export function openBag() {
  if (!game || game.mode == 'menu') {
    return;
  }
  closeArts();
  open = true;
  $('#bagPanel').hidden = false;
  $('#bBag')?.setAttribute('aria-expanded', 'true');
  render(true);
  ($('#bBagClose') as HTMLButtonElement).focus({ preventScroll: true });
}

export function closeBag() {
  if (!open) {
    return;
  }
  open = false;
  $('#bagPanel').hidden = true;
  $('#bBag')?.setAttribute('aria-expanded', 'false');
}

export function toggleBag() {
  if (open) {
    closeBag();
  } else {
    openBag();
  }
}

/** Gọi mỗi khung: món rơi thêm khi đang mở thì túi cập nhật, 4 lần mỗi giây */
export function drawBag(dt: number) {
  if (!open) {
    return;
  }
  refreshClock -= dt;
  if (refreshClock > 0) {
    return;
  }
  refreshClock = 0.25;
  render();
}

export function initBag() {
  const panel = $('#bagPanel');
  panel.addEventListener('pointerdown', (e: Event) => e.stopPropagation());
  ($('#bBagClose') as HTMLButtonElement).onclick = () => closeBag();
  const search = $('#htSearch') as HTMLInputElement;
  search.oninput = () => {
    query = search.value;
    render();
  };
  ($('#htSort') as HTMLButtonElement).onclick = () => {
    // xếp theo loại rồi theo hệ, bỏ chữ tìm để thấy đủ túi
    query = '';
    search.value = '';
    picked = '';
    render(true);
  };
  $('#htGrid').addEventListener('click', (e: Event) => {
    const b = (e.target as HTMLElement).closest('[data-item]') as HTMLElement | null;
    if (b) {
      picked = picked == b.dataset.item ? '' : b.dataset.item!;
      render();
    }
  });
  $('#htGrid').addEventListener('pointerover', (e: Event) => {
    const b = (e.target as HTMLElement).closest('[data-item]') as HTMLElement | null;
    if (b && (e as PointerEvent).pointerType == 'mouse' && picked != b.dataset.item) {
      picked = b.dataset.item!;
      render();
    }
  });
}
