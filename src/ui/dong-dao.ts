// Giao diện với người chơi khác trong khu (O07A, docs/55): bảng câu nói có sẵn, thẻ xem người đó là ai, dòng đếm người.
import { anDongDao, dongDao, hieuCua, timDongDao, type DongDao } from '../core/dong-dao';
import { $ } from '../core/env';
import { on } from '../core/events';
import { realmName } from '../core/char-sheet';
import { heroOutfit } from '../core/ngoai-hinh';
import { game, trongVan } from '../core/state';
import { opts } from '../core/tuy-chon';
import { ORIGINS, PATHS } from '../data/builds';
import { ELEMENTS } from '../data/elements';
import { LOI_NOI } from '../data/loi-noi';
import { BEASTS } from '../data/ngoai-hinh';
import { THE_LUC } from '../data/the-luc';
import { GEAR, GEAR_SLOTS } from '../data/trang-bi';
import { dangNoi, noiCau } from '../net/noi-khu';
import { datLoiMinh } from '../render/text';
import { standing } from '../render/than-nhan-vat';
import type { Point } from '../types';
import { isBigMapOpen } from './ban-do';
import { hinhNho } from './hinh-nho';
import { isBookOpen } from './sach';
import { esc } from './sach-mon';
import { isSmithOpen } from './tho-ren';

const bang = () => $('#noiNhanh') as HTMLElement;
const the = () => $('#theDao') as HTMLElement;
const nut = () => $('#bNoi') as HTMLButtonElement;

/** Đang xem thẻ của ai */
let xem: string | null = null;
let theKhoa = '';

export const isNoiOpen = (): boolean => !bang().hidden;
export const isTheDaoOpen = (): boolean => !the().hidden;

const vaoDuoc = (): boolean =>
  !!game && game.mode === 'world' && !game.talk && !game.over && !isBookOpen() && !isSmithOpen() && !isBigMapOpen();

export function closeNoi(): void {
  bang().hidden = true;
  nut().setAttribute('aria-expanded', 'false');
}
export function closeTheDao(): void {
  xem = null;
  theKhoa = '';
  the().hidden = true;
}

/** Mở hoặc đóng bảng câu nói */
export function toggleNoi(): void {
  if (isNoiOpen()) {
    closeNoi();
    return;
  }
  if (!vaoDuoc() || opts.nguoi == 'tat') {
    return;
  }
  const n = dongDao().length;
  const el = bang();
  el.innerHTML = `<p>${n ? `Nói với ${n} đạo hữu trong khu` : dangNoi() ? 'Khu này đang vắng, chưa có ai nghe' : 'Chưa nối được với người chơi khác'}</p><div>${LOI_NOI.map(
    (c, i) => `<button type="button" data-cau="${i}"><kbd aria-hidden="true">${i + 1}</kbd>${esc(c)}</button>`,
  ).join('')}</div>`;
  el.hidden = false;
  nut().setAttribute('aria-expanded', 'true');
}

function noi(i: number): void {
  const cau = noiCau(i);
  if (cau) {
    datLoiMinh(cau);
  }
  closeNoi();
}

/** Bảng câu nói đang mở thì nó giữ các phím số. Trả về true nếu đã dùng phím này. */
export function noiKey(code: string): boolean {
  if (!isNoiOpen()) {
    return false;
  }
  if (code == 'Escape') {
    closeNoi();
    return true;
  }
  const m = /^(?:Digit|Numpad)([1-9])$/.exec(code);
  if (m) {
    if (+m[1] <= LOI_NOI.length) {
      noi(+m[1] - 1);
    }
    return true;
  }
  return false;
}

function theHtml(o: DongDao): string {
  const b = o.gt.build;
  const hinh = trongVan(o.van, () => standing(heroOutfit(), o.van.game.p.weaponIdx + (b.wp.length ? 1 : 0)));
  const mon = THE_LUC.find((m) => m.id === o.gt.mon);
  const hieu = hieuCua(o);
  const doc = [
    ['Cảnh giới', realmName(b.path[0], o.gt.realm, o.gt.stage)],
    ['Xuất thân', ORIGINS[b.org].n + (b.beast ? `, ${BEASTS[b.beast].n}` : '')],
    ['Đại đạo', b.path.map((p) => PATHS[p].n).join(', ')],
    ['Linh căn', b.root.map((r) => ELEMENTS[r].n).join(', ')],
    ['Tông môn', mon ? mon.n : 'Tán tu'],
  ];
  const mac = GEAR_SLOTS.map((s) => o.gt.eq[s.id])
    .filter((id): id is string => !!id)
    .map((id) => GEAR[id].n);
  return `<div class="dd-tren"><img src="${hinh.url}" width="${hinh.w * 2}" height="${hinh.h * 2}" alt=""><div><h3>${esc(o.gt.ten)}</h3>${
    hieu ? `<p class="dd-hieu" style="color:${hieu.c}">${esc(hieu.n)}</p>` : ''
  }<dl>${doc.map(([a, v]) => `<div><dt>${a}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></div></div>${
    mac.length ? `<p class="dd-mac"><b>Đang mặc</b> ${esc(mac.join(', '))}</p>` : ''
  }<div class="dd-nut"><button type="button" data-v="an">Ẩn người này</button><button type="button" data-v="dong" class="chinh">Đóng</button></div>`;
}

/** Bấm vào người chơi khác thì xem họ là ai. Đang đánh nhau thì thôi, để cú bấm là cú đánh. */
export function tapDongDao(pt: Point): boolean {
  if (!vaoDuoc() || game.foes.some((e) => !e.dead && e.aggro && !e.retreat)) {
    return false;
  }
  const o = dongDao().find(
    (d) =>
      d.gan && d.hien > 0.5 && Math.abs(d.van.game.p.x - pt.x) < 13 && pt.y < d.van.game.p.y + 6 && pt.y > d.van.game.p.y - 34,
  );
  if (!o) {
    return false;
  }
  xem = o.id;
  veThe(o);
  return true;
}

function veThe(o: DongDao): void {
  const k = `${o.id}|${JSON.stringify(o.gt)}`;
  if (k !== theKhoa) {
    theKhoa = k;
    the().innerHTML = theHtml(o);
  }
  the().hidden = false;
}

/** Gọi mỗi khung */
export function drawDongDaoHud(): void {
  const n = game?.mode === 'world' ? dongDao().length : 0;
  const el = $('#soDao') as HTMLElement;
  // hình người kèm con số; câu đủ nằm trong nhãn rê chuột (T52)
  const chu = n ? `${n} đạo hữu trong khu` : '';
  if (el.textContent !== chu) {
    el.lastElementChild!.textContent = chu;
    Object.assign(el.dataset, { so: n, nhan: chu });
    el.hidden = !chu;
  }
  const b = nut();
  const hien = n > 0 && vaoDuoc();
  if (b.hidden === hien) {
    b.hidden = !hien;
  }
  if (isNoiOpen() && !vaoDuoc()) {
    closeNoi();
  }
  if (xem) {
    const o = timDongDao(xem);
    if (!o || o.roi || !vaoDuoc()) {
      closeTheDao();
    } else {
      veThe(o);
    }
  }
}

export function initDongDao(): void {
  for (const el of [bang(), the(), nut()]) {
    el.addEventListener('pointerdown', (e) => e.stopPropagation());
  }
  (nut().firstElementChild as HTMLImageElement).src = hinhNho('noi');
  ($('#soDao img') as HTMLImageElement).src = hinhNho('nguoi');
  nut().onclick = () => {
    toggleNoi();
    nut().blur();
  };
  bang().addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button');
    if (b) {
      b.blur();
      noi(+b.dataset.cau!);
    }
  });
  the().addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button');
    if (!b) {
      return;
    }
    b.blur();
    if (b.dataset.v == 'an' && xem) {
      anDongDao(xem);
    }
    closeTheDao();
  });
  on('mode', () => {
    closeNoi();
    closeTheDao();
  });
  on('zone', closeTheDao);
}
