// Trang Giang hồ trong sách (phím O, T38, docs/45): tin đồn theo diễn biến truyện, Hoàng Kim Bảng, các thế lực của Việt Long Tinh,
// và thẻ Tông môn (T39, trang-tong-mon.ts).
import { realmName } from '../core/char-sheet';
import { monList } from '../core/tong-mon';
import { boards, factionLater, factions, heardNews, kyNow } from '../core/giang-ho';
import { build } from '../core/state';
import { REGIONS } from '../data/regions';
import { TIN_DON } from '../data/giang-ho';
import type { RegionId } from '../types';
import type { BookPage } from './sach';
import { esc, rowsHtml } from './sach-mon';
import { monAct, monLeft, monOpen, monRight, monSig, monTip } from './trang-tong-mon';

type The = 'tin' | 'bang' | 'luc' | 'mon';
const THE: [The, string][] = [
  ['tin', 'Tin đồn'],
  ['bang', 'Hoàng Kim Bảng'],
  ['luc', 'Thế lực'],
  ['mon', 'Tông môn'],
];
const NOI: (RegionId | 'giua')[] = ['tuyet', 'truc', 'viem', 'dao', 'giua'];

let the: The = 'tin';
/** đang đọc tin số mấy, hạng mấy, thế lực nào; trống là cái đầu tiên */
let tin = -1;
let ban = 0;
let hang = 0;
let luc = '';

const place = (r: RegionId | 'giua', all: string) => (r == 'giua' ? all : REGIONS[r].dl);
const kyName = (k: number) => realmName(build.path[0], Math.floor(k / 4) + 1, (k % 4) + 1);
const row = (id: string | number, on: boolean, a: string, b: string, c = '') =>
  `<button type="button" class="g-dong${on ? ' on' : ''}" data-do="xem" data-arg="${id}" aria-pressed="${on}">${c}<b>${esc(a)}</b><small>${esc(b)}</small></button>`;

const curTin = () => {
  const l = heardNews();
  return l.find(([i]) => i == tin) ?? l[0];
};
const curBan = () => boards()[ban] ?? boards()[0];
const curHang = () => curBan()?.ds.find((h) => h.hang == hang) ?? curBan()?.ds[0];
const curLuc = () => factions().find((f) => f.id == luc) ?? factions()[0];

function left(): string {
  const tabs = `<div class="d-the">${THE.map(
    ([id, n]) =>
      `<button type="button" class="s-nut${id == the ? ' son' : ''}" data-do="the" data-arg="${id}" aria-pressed="${id == the}">${n}</button>`,
  ).join('')}</div>`;
  if (the == 'mon') {
    return tabs + monLeft();
  }
  let list = '';
  let foot = '';
  if (the == 'tin') {
    const l = heardNews();
    const now = curTin()[0];
    list = l.map(([i, t]) => row(i, i == now, t.ten, `${place(t.noi, 'Khắp tinh cầu')}, nghe lúc ${kyName(i)}`)).join('');
    foot =
      l.length < TIN_DON.length
        ? `Đã nghe ${l.length}/${TIN_DON.length} chuyện. Lên kỳ sau sẽ nghe thêm`
        : `Đã nghe đủ ${l.length} chuyện`;
  } else if (the == 'bang') {
    const bs = boards();
    const b = curBan();
    if (!b) {
      return `${tabs}<p class="s-trong">Chưa ai đưa bảng vàng tới tay bạn. Lên ${kyName(3)} rồi hỏi lại.</p>`;
    }
    const two =
      bs.length > 1
        ? `<div class="d-the g-hai">${bs
            .map(
              (x, i) =>
                `<button type="button" class="s-nut" data-do="ban" data-arg="${i}" aria-pressed="${x == b}">${x == b ? '● ' : ''}${x.ten}</button>`,
            )
            .join('')}</div>`
        : '';
    const cur = curHang();
    list =
      two +
      b.ds
        .map((h) => row(h.hang, h == cur, h.ten, h.hieu ?? h.goc, `<i class="${h.hang < 4 ? 'dau' : ''}">${h.hang}</i>`))
        .join('');
    foot = 'Chỉ ghi những hạng người trong giang hồ còn nhắc tới';
  } else {
    const cur = curLuc();
    list = NOI.map((r) => {
      const fs = factions().filter((f) => f.noi == r);
      return `<h4 class="g-vung">${place(r, 'Khắp Việt Long Tinh')}</h4>${fs.map((f) => row(f.id, f == cur, f.n, f.cap)).join('')}`;
    }).join('');
    foot = `${factions().length} thế lực đã nghe tên`;
  }
  return `${tabs}<div class="s-cuon d-cuon" data-cuon="gh-${the}">${list}</div><div class="s-day"><span>${foot}</span></div>`;
}

function right(): string {
  if (the == 'mon') {
    return monRight();
  }
  if (the == 'tin') {
    const [i, t] = curTin();
    return `<h3>${esc(t.ten)}<small>${place(t.noi, 'Khắp tinh cầu')}</small></h3><div class="s-cuon d-chi" data-cuon="ghChi"><p class="g-chu">${esc(t.chu)}</p>${
      i == kyNow() ? '<p class="g-moi">Chuyện mới nhất, quán trà nào cũng đang kể.</p>' : ''
    }</div>`;
  }
  if (the == 'bang') {
    const b = curBan();
    const h = curHang();
    if (!b || !h) {
      return '<p class="s-trong">Trang này còn trống.</p>';
    }
    const rows: [string, string][] = [
      ['Hạng', String(h.hang)],
      ...(h.hieu ? [['Danh hiệu', h.hieu] as [string, string]] : []),
      ['Xuất thân', h.goc],
      ['Tu vi lúc lên bảng', h.tu],
    ];
    return `<h3>${esc(h.ten)}<small>${b.ten}</small></h3><div class="s-cuon d-chi" data-cuon="ghChi">${rowsHtml(rows)}<p class="g-chu">${esc(b.ghi)}</p></div>`;
  }
  const f = curLuc();
  const more = factionLater(f)
    .map((s) => `<li>${esc(s)}</li>`)
    .join('');
  return `<h3>${esc(f.n)}<small>${esc(f.cap)}</small></h3><div class="s-cuon d-chi" data-cuon="ghChi"><p class="g-chu">${esc(f.chu)}</p>${
    more ? `<h4 class="g-vung">Chuyện về sau</h4><ul class="d-ghi">${more}</ul>` : ''
  }</div>${
    monList().some((m) => m.id == f.id)
      ? `<div class="s-day giua"><button type="button" class="s-nut son" data-do="hoi" data-arg="${f.id}">Hỏi chuyện gia nhập</button></div>`
      : ''
  }`;
}

export const talesPage: BookPage = {
  tab: 'Giang hồ',
  title: 'Chuyện giang hồ',
  key: 'O',
  sig: () => [the, tin, ban, hang, luc, kyNow(), the == 'mon' ? monSig() : 0],
  left,
  right,
  tip: (k) => (the == 'mon' ? monTip(k) : null),
  act(name, arg) {
    if (name == 'the') {
      the = arg as The;
      if (the == 'mon') {
        monOpen();
      }
    } else if (name == 'hoi') {
      the = 'mon';
      monOpen(arg);
    } else if (the == 'mon') {
      monAct(name, arg);
    } else if (name == 'ban') {
      ban = +arg;
      hang = 0;
    } else if (name == 'xem') {
      if (the == 'tin') tin = +arg;
      else if (the == 'bang') hang = +arg;
      else luc = arg;
    }
  },
  open() {
    the = 'tin';
    tin = -1;
    ban = 0;
    hang = 0;
    luc = '';
  },
};

/** Nói chuyện với người tiếp dẫn: mở thẳng thẻ Tông môn. Gọi sau khi trang đã mở. */
export function showMon() {
  the = 'mon';
  monOpen();
}
