// Giao diện với người chơi khác trong khu (O07A, docs/55): bảng câu nói có sẵn, thẻ xem người đó là ai, dòng đếm người.
// Thẻ cũng là chỗ mời vào tổ, tới chỗ đồng đội, rời tổ (O07B, docs/58).
import { anDongDao, dongDao, hieuCua, timDongDao, type DongDao } from '../core/dong-dao';
import { $ } from '../core/env';
import { on } from '../core/events';
import { realmName } from '../core/char-sheet';
import { heroOutfit } from '../core/ngoai-hinh';
import { game, trongVan } from '../core/state';
import { choMoi, nguoiTo, timNguoiTo, type NguoiTo } from '../core/to-doi';
import { walkDeny, walkToPoint, walkToZone } from '../core/tu-di';
import { opts } from '../core/tuy-chon';
import { world } from '../core/world';
import { ORIGINS, PATHS } from '../data/builds';
import { ELEMENTS } from '../data/elements';
import { LOI_NOI } from '../data/loi-noi';
import { BEASTS } from '../data/ngoai-hinh';
import { THE_LUC } from '../data/the-luc';
import { GEAR, GEAR_SLOTS } from '../data/trang-bi';
import { dangNoi, noiCau } from '../net/noi-khu';
import { denyMoi, moiVaoTo, roiTo } from '../net/noi-to';
import { datLoiMinh } from '../render/text';
import { standing } from '../render/than-nhan-vat';
import type { Point } from '../types';
import { isBigMapOpen } from './ban-do';
import { hinhNho } from './hinh-nho';
import { isBookOpen } from './sach';
import { esc } from './sach-mon';
import { isSmithOpen } from './tho-ren';
import { canhGioi, hinhMat, initToDoi, tenKhu } from './to-doi';

const bang = () => $('#noiNhanh') as HTMLElement;
const the = () => $('#theDao') as HTMLElement;
const nut = () => $('#bNoi') as HTMLButtonElement;

/** Đang xem thẻ của ai: mã phiên. Đồng đội thì nhớ mã trong tổ, vì mã phiên đổi khi họ sang khu khác. */
let xem: string | null = null;
let xemTo: string | null = null;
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
  xemTo = null;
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

function theHtml(o: DongDao | undefined, n: NguoiTo | undefined): string {
  const nut = n
    ? '<button type="button" data-v="toi" class="chinh">Tới chỗ</button><button type="button" data-v="roi">Rời tổ</button>'
    : '<button type="button" data-v="moi" class="chinh">Mời vào tổ</button><button type="button" data-v="an">Ẩn người này</button>';
  const cuoi = `<p class="dd-ly" hidden></p><div class="dd-nut">${nut}<button type="button" data-v="dong">Đóng</button></div>`;
  const bang = (doc: string[][]) => `<dl>${doc.map(([a, v]) => `<div><dt>${a}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
  if (!o) {
    // đồng đội ở khu khác: chỉ biết những gì họ báo cho tổ
    return `<div class="dd-tren">${hinhMat(n!)}<div><h3>${esc(n!.ten)}</h3>${bang([
      ['Cảnh giới', canhGioi(n!)],
      ['Đang ở', tenKhu(n!)],
    ])}</div></div>${cuoi}`;
  }
  const b = o.gt.build;
  const hinh = trongVan(o.van, () => standing(heroOutfit(), o.van.game.p.weaponIdx + (b.wp.length ? 1 : 0)));
  const mon = THE_LUC.find((m) => m.id === o.gt.mon);
  const hieu = hieuCua(o);
  const mac = GEAR_SLOTS.map((s) => o.gt.eq[s.id])
    .filter((id): id is string => !!id)
    .map((id) => GEAR[id].n);
  return `<div class="dd-tren"><img src="${hinh.url}" width="${hinh.w * 2}" height="${hinh.h * 2}" alt=""><div><h3>${esc(o.gt.ten)}</h3>${
    hieu ? `<p class="dd-hieu" style="color:${hieu.c}">${esc(hieu.n)}</p>` : ''
  }${bang([
    ['Cảnh giới', realmName(b.path[0], o.gt.realm, o.gt.stage)],
    ['Xuất thân', ORIGINS[b.org].n + (b.beast ? `, ${BEASTS[b.beast].n}` : '')],
    ['Đại đạo', b.path.map((p) => PATHS[p].n).join(', ')],
    ['Linh căn', b.root.map((r) => ELEMENTS[r].n).join(', ')],
    ['Tông môn', mon ? mon.n : 'Tán tu'],
  ])}</div></div>${mac.length ? `<p class="dd-mac"><b>Đang mặc</b> ${esc(mac.join(', '))}</p>` : ''}${cuoi}`;
}

/** Vì sao chưa tới chỗ đồng đội được; null là đi được */
const denyToi = (n: NguoiTo): string | null =>
  n.khu === world.zone?.id ? null : n.khu ? walkDeny(n.khu) : 'Người này đang ở chỗ riêng';

function toiCho(n: NguoiTo): void {
  const o = timDongDao(n.phien);
  if (n.khu === world.zone?.id) {
    walkToPoint(o ? choMoi(o) : n, n.ten, 24);
  } else {
    walkToZone(n.khu);
  }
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
  xemTo = nguoiTo().find((n) => n.phien === o.id)?.id ?? null;
  drawThe();
  return true;
}

/** Mở thẻ của một đồng đội, ở khu nào cũng được */
export function xemDoi(id: string): void {
  if (!vaoDuoc()) {
    return;
  }
  if (isTheDaoOpen() && xemTo === id) {
    closeTheDao();
    return;
  }
  closeNoi();
  xem = null;
  xemTo = id;
  drawThe();
}

/** Vẽ lại thẻ đang mở; người đó đi rồi thì đóng */
function drawThe(): void {
  if (!xem && !xemTo) {
    return;
  }
  const n = xemTo ? timNguoiTo(xemTo) : nguoiTo().find((q) => q.phien === xem);
  const o = timDongDao(n?.phien || xem || '');
  // người lạ vừa nhận lời thì thẻ đang mở thành thẻ đồng đội
  xemTo = n?.id ?? null;
  if (!vaoDuoc() || (!n && (!o || o.roi))) {
    closeTheDao();
    return;
  }
  const co = o && !o.roi ? o : undefined;
  const k = `${n?.id}|${n?.khu}|${n?.realm}|${n?.stage}|${co?.id}|${JSON.stringify(co?.gt)}`;
  const el = the();
  if (k !== theKhoa) {
    theKhoa = k;
    el.innerHTML = theHtml(co, n);
  }
  el.hidden = false;
  // nút chính mờ khi chưa làm được, kèm lý do; dòng này có số giây nên cập nhật riêng, không dựng lại cả thẻ
  const ly = n ? denyToi(n) : denyMoi(o!.id);
  const nut = el.querySelector('.chinh') as HTMLButtonElement;
  const dong = el.querySelector('.dd-ly') as HTMLElement;
  nut.disabled = !!ly;
  if (dong.textContent != (ly ?? '')) {
    dong.textContent = ly ?? '';
    dong.hidden = !ly;
  }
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
  drawThe();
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
    const v = b.dataset.v;
    const n = xemTo ? timNguoiTo(xemTo) : undefined;
    if (v == 'an' && xem) {
      anDongDao(xem);
    } else if (v == 'moi' && xem) {
      moiVaoTo(xem);
    } else if (v == 'toi' && n) {
      toiCho(n);
    } else if (v == 'roi') {
      roiTo();
    }
    closeTheDao();
  });
  initToDoi(xemDoi);
  on('mode', () => {
    closeNoi();
    closeTheDao();
  });
  on('zone', () => {
    // thẻ của đồng đội thì cứ để: họ vẫn trong tổ
    if (!xemTo) {
      closeTheDao();
    }
  });
}
