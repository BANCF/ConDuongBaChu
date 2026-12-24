// Đa Bảo Các của Thiên Vạn Bảo (T32, docs/38): bán tạp vật, nguyên liệu, trang bị lấy linh thạch; mua nguyên liệu; mua lại món vừa bán.
import { playSound } from '../core/audio';
import {
  buyBack,
  buyWare,
  junkValue,
  junkWares,
  matWares,
  plainGear,
  sellAllJunk,
  sellGear,
  sellWare,
  sold,
  stock,
  wareOf,
  type Ware,
} from '../core/da-bao';
import { banTrangBi } from '../core/gia';
import { gradeColor, gradeName } from '../core/pham-cap';
import { prog, type GearItem } from '../core/progress';
import { build } from '../core/state';
import { gearDef, gearLabel, gearScore } from '../core/trang-bi';
import { NPCS } from '../data/the-gioi/nguoi';
import { GEAR_BAG_CAP } from '../data/trang-bi';
import type { BookPage } from './sach';
import { art, cell, esc, gearTip, thingTip, tien, vnd } from './sach-mon';
import { bagCell, bagTip, purse } from './trang-nhan-vat';

type Tab = 'ban' | 'mua' | 'lai';
const TABS: [Tab, string][] = [
  ['ban', 'Bán'],
  ['mua', 'Mua'],
  ['lai', 'Mua lại'],
];
let tab: Tab = 'ban';
/** món đang xem: "tui:3" trang bị trong túi, "hang:tv:nanh.0" hàng xếp chồng, "lai:2" món vừa bán */
let picked = '';

const wareAt = (k: string): Ware | null => (k.startsWith('hang:') ? wareOf(k.slice(5)) : null);
const gearAtKey = (k: string): GearItem | undefined => (k.startsWith('tui:') ? prog.gear.bag[+k.slice(4)] : undefined);

/** Món đang xem đã bán hết thì trỏ sang món đầu còn lại */
function current(): string {
  if (tab == 'lai') {
    return sold[+picked.slice(4)] && picked.startsWith('lai:') ? picked : sold.length ? 'lai:0' : '';
  }
  if (tab == 'mua') {
    const l = stock();
    return l.some((w) => 'hang:' + w.key == picked) ? picked : 'hang:' + l[0].key;
  }
  if (gearAtKey(picked) || (wareAt(picked)?.have ?? 0) > 0) {
    return picked;
  }
  const first = [...junkWares(), ...matWares()][0];
  return first ? 'hang:' + first.key : prog.gear.bag.length ? 'tui:0' : '';
}

const btn = (act: string, arg: string | number, text: string, on: boolean, main = false) =>
  `<button type="button" class="s-nut${main ? ' son' : ''}" data-do="${act}" data-arg="${arg}"${on ? '' : ' disabled'}>${text}</button>`;

function gearBox(i: GearItem, price: number): string {
  return `<div class="s-de" style="--c:${gradeColor(i.g)}">${cell({ ic: gearDef(i).ic, g: i.g, n: i.r ? '+' + i.r : '', label: gearDef(i).n, cls: 'to' })}<div><b>${esc(
    gearLabel(i),
  )}</b><p class="s-pham">${gradeName(i.g)} · lực chiến ${vnd(gearScore(i))}</p><p class="s-gia1">${tien(price)}</p></div></div>`;
}
const wareBox = (w: Ware, price: number) =>
  `<div class="s-de" style="--c:${w.c}">${cell({ ic: w.ic, tone: w.tone, c: w.c, n: w.have || '', label: w.name, cls: 'to' })}<div><b>${esc(
    w.name,
  )}</b><p class="s-pham">${esc(w.sub)}</p><p class="s-gia1">${tien(price)} <small>một món</small></p></div></div><p class="s-ghi trai">${esc(w.text)}</p>`;

function sellBox(k: string): string {
  const i = gearAtKey(k);
  if (i) {
    return `${gearBox(i, banTrangBi(i))}<p class="s-ghi trai">Bán nhầm thì qua thẻ Mua lại, giá đúng bằng giá đã bán.</p><div class="s-day giua">${btn(
      'banmon',
      k.slice(4),
      'Bán món này',
      true,
      true,
    )}</div>`;
  }
  const w = wareAt(k);
  if (!w) {
    return '<p class="s-trong">Túi trống trơn. Ra ngoài thôn hạ vài con yêu thú rồi quay lại.</p>';
  }
  return `${wareBox(w, w.sell)}<div class="s-day giua">${btn('ban', 1, 'Bán 1', true)}${
    w.have > 1 ? btn('ban', w.have, `Bán cả ${w.have}: ${tien(w.sell * w.have)}`, true, true) : ''
  }</div>`;
}

function buyBox(k: string): string {
  const w = wareAt(k);
  if (!w) {
    return '';
  }
  return `${wareBox(w, w.buy)}<div class="s-day giua">${[1, 5]
    .map((n) => btn('mua', n, `Mua ${n}: ${tien(w.buy * n)}`, prog.coin >= w.buy * n, n == 1))
    .join('')}</div>`;
}

function backBox(k: string): string {
  const q = sold[+k.slice(4)];
  if (!q) {
    return '<p class="s-trong">Chưa bán món trang bị nào. Rời game thì kệ này dọn sạch.</p>';
  }
  const full = prog.gear.bag.length >= GEAR_BAG_CAP;
  return `${gearBox(q.i, q.price)}<div class="s-day giua">${btn(
    'lai',
    k.slice(4),
    full ? 'Túi trang bị đã đầy' : prog.coin < q.price ? 'Thiếu linh thạch' : 'Mua lại',
    !full && prog.coin >= q.price,
    true,
  )}</div>`;
}

function left(): string {
  const me = NPCS.thienvanbao;
  const k = current();
  const tabs = `<div class="s-loc">${TABS.map(
    ([id, n]) =>
      `<button type="button" data-do="the" data-arg="${id}" class="${tab == id ? 'on' : ''}" aria-pressed="${tab == id}">${n}${
        id == 'lai' && sold.length ? ` (${sold.length})` : ''
      }</button>`,
  ).join('')}</div>`;
  const say = `<div class="s-loi"><span>${art(me.art, 3)}</span><p><b>${esc(me.name)}</b> <small>${esc(me.role)}</small><br>“Nanh thú, vảy yêu, mảnh giáp cũ, thứ gì ta cũng mua. Vào tay ta rồi, đồng nát cũng thành bảo vật.”</p></div>`;
  return `${say}${tabs}<div class="s-cuon s-than" data-cuon="dabao">${tab == 'ban' ? sellBox(k) : tab == 'mua' ? buyBox(k) : backBox(k)}</div>`;
}

const wareCell = (w: Ware, n: number | '', on: boolean) =>
  cell({ ic: w.ic, tone: w.tone, c: w.c, n, key: 'hang:' + w.key, label: w.name + (n ? `, ${n}` : ''), cls: on ? 'chon' : '' });

function grid(cells: string[], min: number): string {
  const total = Math.max(min, Math.ceil(cells.length / 6) * 6);
  while (cells.length < total) {
    cells.push('<div class="o" aria-hidden="true"></div>');
  }
  return cells.join('');
}

function right(): string {
  const now = current();
  if (tab == 'mua') {
    return `<h3>Hàng trong các</h3><div class="s-luoi s-cuon" data-cuon="hang">${grid(
      stock().map((w) => wareCell(w, w.have || '', 'hang:' + w.key == now)),
      30,
    )}</div><div class="s-day">${purse()}<span class="s-gian"></span><span>Số trên ô là số ngươi đang có</span></div>`;
  }
  if (tab == 'lai') {
    return `<h3>Món vừa bán</h3><div class="s-luoi s-cuon" data-cuon="hang">${grid(
      sold.map((q, n) =>
        cell({
          ic: gearDef(q.i).ic,
          g: q.i.g,
          n: q.i.r ? '+' + q.i.r : '',
          key: 'lai:' + n,
          label: gearDef(q.i).n,
          cls: now == 'lai:' + n ? 'chon' : '',
        }),
      ),
      30,
    )}</div><div class="s-day">${purse()}<span class="s-gian"></span><span>${prog.gear.bag.length}/${GEAR_BAG_CAP} món</span></div>`;
  }
  const junk = junkValue();
  const so = plainGear();
  const soValue = so.reduce((a, k) => a + banTrangBi(prog.gear.bag[k]), 0);
  const cells = [
    ...junkWares().map((w) => wareCell(w, w.have, 'hang:' + w.key == now)),
    ...matWares().map((w) => wareCell(w, w.have, 'hang:' + w.key == now)),
    ...prog.gear.bag.map((i, k) => bagCell(i, k, { cls: now == 'tui:' + k ? 'chon' : '' })),
  ];
  return `<h3>Đồ của ngươi</h3><div class="s-luoi s-cuon" data-cuon="hang">${grid(cells, 30)}</div><div class="s-day s-gop">${btn(
    'hetvun',
    '',
    `Bán hết tạp vật${junk ? `: ${tien(junk)}` : ''}`,
    junk > 0,
    true,
  )}${btn('hetso', '', `Bán ${so.length} món Sơ phẩm${soValue ? `: ${tien(soValue)}` : ''}`, so.length > 0)}</div><div class="s-day">${purse()}<span class="s-gian"></span><span>${
    prog.gear.bag.length
  }/${GEAR_BAG_CAP} món</span></div>`;
}

export const tradePage: BookPage = {
  tab: 'Đa Bảo Các',
  title: 'Đa Bảo Các',
  sig: () => [tab, picked, prog.coin, prog.junk, prog.mat, prog.items, prog.gear.bag, sold.length, build.path],
  left,
  right,
  tip(k) {
    if (k.startsWith('tui:')) {
      return bagTip(+k.slice(4), []);
    }
    if (k.startsWith('lai:')) {
      const q = sold[+k.slice(4)];
      return q ? { html: gearTip(q.i) } : null;
    }
    const w = wareAt(k);
    return w ? { html: thingTip(w.name, w.c, w.ic, w.sub, w.text, w.have, w.tone, w.sell) } : null;
  },
  pick(k) {
    picked = k;
    return true;
  },
  act(name, arg) {
    const k = current();
    const ring = (ok: unknown) => ok && playSound('unlock', 1.4, 0.4);
    if (name == 'the') {
      tab = arg as Tab;
      picked = '';
    } else if (name == 'ban') {
      ring(sellWare(k.slice(5), +arg));
    } else if (name == 'banmon') {
      ring(sellGear([+arg]));
    } else if (name == 'hetvun') {
      ring(sellAllJunk());
    } else if (name == 'hetso') {
      ring(sellGear(plainGear()));
    } else if (name == 'mua') {
      ring(buyWare(k.slice(5), +arg));
    } else if (name == 'lai') {
      ring(buyBack(+arg));
    }
  },
  open() {
    tab = 'ban';
    picked = '';
  },
};
