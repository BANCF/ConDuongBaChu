// Đa Bảo Các của Thiên Vạn Bảo (T32, T34, docs/38): bán mọi thứ lấy linh thạch; mua vũ khí, trang bị, hàng quý, đan dược, nguyên liệu; mua lại món vừa bán.
import { playSound } from '../core/audio';
import {
  buyBack,
  buyWare,
  danWares,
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
import { banTrangBi, muaTrangBi } from '../core/gia';
import { capFit, capForRealm, capOf, gradeColor, gradeName } from '../core/pham-cap';
import { lenhCount, lenhName, prog, type GearItem } from '../core/progress';
import { buyLenh, buyPlain, buyRare, isTranQuay, lenhOnSale, plainStock, rarePrice, rareStock } from '../core/quay-quy';
import { build } from '../core/state';
import { gearCapAt, gearDef, gearLabel, gearScore, monThuong, slotsFor } from '../core/trang-bi';
import { keeperOf } from '../core/vai-tro';
import { CAP } from '../data/pham-cap';
import { GEAR, GEAR_BAG_CAP } from '../data/trang-bi';
import type { BookPage } from './sach';
import { chanDung } from './chan-dung';
import { cell, esc, gearRows, gearTip, thingTip, tien, vnd } from './sach-mon';
import { bagCell, bagTip, purse } from './trang-nhan-vat';

type Tab = 'ban' | 'mua' | 'lai';
const TABS: [Tab, string][] = [
  ['ban', 'Bán'],
  ['mua', 'Mua'],
  ['lai', 'Mua lại'],
];
/** Các quầy trong thẻ Mua (T34) */
type Shelf = 'vk' | 'tb' | 'quy' | 'dan' | 'nl';
const SHELVES: [Shelf, string][] = [
  ['vk', 'Vũ khí'],
  ['tb', 'Trang bị'],
  ['quy', 'Hàng quý'],
  ['dan', 'Đan dược'],
  ['nl', 'Nguyên liệu'],
];
let tab: Tab = 'ban';
let shelf: Shelf = 'vk';
/** Cấp đang xem trên quầy vũ khí / trang bị; mở sách thì trỏ về cấp hợp cảnh giới */
let capTab: number | null = null;
const activeCap = () => capTab ?? gearCapAt(prog.realm);
/** món đang xem: "tui:3" trang bị trong túi, "hang:tv:nanh.0" hàng xếp chồng, "lai:2" món vừa bán,
 * "so:han_nha_dao" món Hạ phẩm trên quầy, "quy:4" món ở quầy quý, "lenh:" Bí cảnh lệnh */
let picked = '';

const wareAt = (k: string): Ware | null => (k.startsWith('hang:') ? wareOf(k.slice(5)) : null);
const gearAtKey = (k: string): GearItem | undefined => (k.startsWith('tui:') ? prog.gear.bag[+k.slice(4)] : undefined);
const plainAt = (k: string): GearItem | undefined => {
  if (!k.startsWith('so:')) {
    return undefined;
  }
  const b = k.slice(3);
  const d = GEAR[b];
  return monThuong(b) ? { b, g: d.cap * 4, r: 0, af: [] } : undefined;
};
/** Món trang bị trên quầy, thường hoặc quý */
const saleGear = (k: string): GearItem | undefined => plainAt(k) ?? (k.startsWith('quy:') ? rareStock()[+k.slice(4)] : undefined);

/** Mã các món đang bày ở quầy đang mở */
function shelfKeys(): string[] {
  if (shelf == 'vk' || shelf == 'tb') {
    return plainStock(shelf == 'vk', activeCap()).map((i) => 'so:' + i.b);
  }
  if (shelf == 'quy') {
    return [...rareStock().map((_, n) => 'quy:' + n), ...(lenhOnSale() ? ['lenh:'] : [])];
  }
  return (shelf == 'dan' ? danWares(false) : stock()).map((w) => 'hang:' + w.key);
}

/** Món đang xem đã bán hết thì trỏ sang món đầu còn lại */
function current(): string {
  if (tab == 'lai') {
    return sold[+picked.slice(4)] && picked.startsWith('lai:') ? picked : sold.length ? 'lai:0' : '';
  }
  if (tab == 'mua') {
    const l = shelfKeys();
    return l.includes(picked) ? picked : (l[0] ?? '');
  }
  if (gearAtKey(picked) || (wareAt(picked)?.have ?? 0) > 0) {
    return picked;
  }
  const first = [...junkWares(), ...danWares(), ...matWares()][0];
  return first ? 'hang:' + first.key : prog.gear.bag.length ? 'tui:0' : '';
}

const btn = (act: string, arg: string | number, text: string, on: boolean, main = false) =>
  `<button type="button" class="s-nut${main ? ' son' : ''}" data-do="${act}" data-arg="${arg}"${on ? '' : ' disabled'}>${text}</button>`;

/** Món đang mặc ở đúng ô mà món này sẽ lắp vào */
const wornFor = (i: GearItem): GearItem | null =>
  slotsFor(i)
    .map((s) => prog.gear.eq[s])
    .find(Boolean) ?? null;

function gearBox(i: GearItem, price: number): string {
  return `<div class="s-de" style="--c:${gradeColor(i.g)}">${cell({ ic: gearDef(i).ic, g: i.g, n: i.r ? '+' + i.r : '', label: gearDef(i).n, cls: 'to' })}<div><b>${esc(
    gearLabel(i),
  )}</b><p class="s-pham">${gradeName(i.g)} · lực chiến ${vnd(gearScore(i))}</p><p class="s-gia1">${tien(price)}</p></div></div>${gearRows(i, wornFor(i))}`;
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

/** Mua trang bị: nút ghi luôn lý do khi chưa mua được; món trấn quầy dùng giá chung gấp rưỡi */
function gearSaleBox(k: string, i: GearItem): string {
  const tran = k.startsWith('quy:') && isTranQuay(i);
  const price = k.startsWith('quy:') ? rarePrice(i) : muaTrangBi(i);
  const full = prog.gear.bag.length >= GEAR_BAG_CAP;
  const use = slotsFor(i).length > 0;
  const over = capOf(i.g) > capForRealm(prog.realm);
  const note = !use
    ? 'Ngươi chưa dùng được món này. Ô vũ khí phụ mở ở Luyện Khí Hậu kỳ.'
    : gearDef(i).k == 'vuKhi' && slotsFor(i)[0] == 'wp2'
      ? 'Món này lắp vào ô vũ khí phụ.'
      : '';
  const overLine = over
    ? `<p class="s-ghi trai"><span class="dn">Vượt cảnh giới: hiện phát huy ${Math.round(capFit(i.g, prog.realm) * 100)}%</span></p>`
    : '';
  const tranLine = tran ? '<p class="s-ghi trai"><b>Món trấn quầy:</b> cao hơn cảnh giới một cấp, giá gấp rưỡi.</p>' : '';
  return `${gearBox(i, price)}${tranLine}${overLine}${note ? `<p class="s-ghi trai">${note}</p>` : ''}<div class="s-day giua">${btn(
    'muamon',
    k,
    full ? 'Túi trang bị đã đầy' : prog.coin < price ? 'Thiếu linh thạch' : 'Mua món này',
    !full && prog.coin >= price,
    true,
  )}</div>`;
}

function lenhBox(): string {
  const q = lenhOnSale()!;
  return `<div class="s-de" style="--c:#f4d873">${cell({ ic: 'i/seal', c: '#f4d873', n: lenhCount(q.reg) || '', label: lenhName(q.reg), cls: 'to' })}<div><b>${esc(
    lenhName(q.reg),
  )}</b><p class="s-pham">Mỗi lượt hàng một tấm</p><p class="s-gia1">${tien(q.price)}</p></div></div><p class="s-ghi trai">Đưa ở Bí Cảnh Môn để vào bí cảnh của đại lục này. Tinh anh và linh thú cũng để lại lệnh.</p><div class="s-day giua">${btn(
    'mualenh',
    '',
    prog.coin < q.price ? 'Thiếu linh thạch' : 'Mua một tấm',
    prog.coin >= q.price,
    true,
  )}</div>`;
}

function buyBox(k: string): string {
  const i = saleGear(k);
  if (i) {
    return gearSaleBox(k, i);
  }
  if (k == 'lenh:') {
    return lenhBox();
  }
  const w = wareAt(k);
  if (!w) {
    return `<p class="s-trong">Quầy này vừa hết hàng. Hạ thêm ${prog.quay.left} yêu thú rồi ghé lại.</p>`;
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

/** Lời người giữ quầy theo chỗ đang xem */
const SAY: Record<Shelf | 'ban', string> = {
  ban: 'Nanh thú, vảy yêu, mảnh giáp cũ, thứ gì ta cũng mua. Vào tay ta rồi, đồng nát cũng thành bảo vật.',
  vk: 'Binh khí treo đủ mặt tường. Cầm thử cho vừa tay, trả tiền rồi hãy vung.',
  tb: 'Áo giáp, giày mũ, ngọc bội, món nào cũng có gốc tích. Ta bán đúng giá, không bớt.',
  quy: 'Hàng quý, mỗi món chỉ có một. Yêu thú ngoài kia vơi đi thì hàng mới lại về.',
  dan: 'Đan này lò lớn luyện ra, uống vào ngấm từ từ. Đừng uống như ăn kẹo.',
  nl: 'Cốt, đá, đan của yêu thú, thợ rèn với kẻ tọa thiền đều tìm đến ta.',
};

function left(): string {
  const me = keeperOf('bao');
  const k = current();
  const tabs = `<div class="s-loc">${TABS.map(
    ([id, n]) =>
      `<button type="button" data-do="the" data-arg="${id}" class="${tab == id ? 'on' : ''}" aria-pressed="${tab == id}">${n}${
        id == 'lai' && sold.length ? ` (${sold.length})` : ''
      }</button>`,
  ).join('')}</div>`;
  const say = `<div class="s-loi"><span>${chanDung(me.id, me.art, 3)}</span><p><b>${esc(me.name)}</b> <small>${esc(me.role)}</small><br>“${SAY[tab == 'mua' ? shelf : 'ban']}”</p></div>`;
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
    const keys = shelfKeys();
    const cells = keys.map((k) => {
      const i = saleGear(k);
      const cls = now == k ? 'chon' : '';
      if (i) {
        // món chưa dùng được thì mờ đi, vẫn mua được để dành
        return cell({ ic: gearDef(i).ic, g: i.g, key: k, label: gearDef(i).n, cls: cls + (slotsFor(i).length ? '' : ' mo') });
      }
      const l = k == 'lenh:' ? lenhOnSale() : null;
      return l
        ? cell({ ic: 'i/seal', c: '#f4d873', n: lenhCount(l.reg) || '', key: k, label: lenhName(l.reg), cls })
        : wareCell(wareAt(k)!, wareAt(k)!.have || '', now == k);
    });
    const foot = {
      vk: 'Hạ phẩm, lúc nào cũng có',
      tb: 'Hạ phẩm, lúc nào cũng có',
      quy: `Hạ ${prog.quay.left} yêu thú nữa có hàng mới`,
      dan: 'Số trên ô là số ngươi đang có',
      nl: 'Số trên ô là số ngươi đang có',
    }[shelf];
    const curCap = activeCap();
    const capTabs =
      shelf == 'vk' || shelf == 'tb'
        ? `<div class="s-loc" role="group" aria-label="Cấp trang bị">${CAP.map(
            (c, idx) =>
              `<button type="button" data-do="cap" data-arg="${idx}" class="${curCap == idx ? 'on' : ''}" aria-pressed="${curCap == idx}" style="min-height:44px;font-size:max(var(--chu-nho),13px * var(--chu))">${c.n.replace(' cấp', '')}</button>`,
          ).join('')}</div>`
        : '';
    return `<h3>Hàng trong các</h3><div class="s-loc">${SHELVES.map(
      ([id, n]) =>
        `<button type="button" data-do="quay" data-arg="${id}" class="${shelf == id ? 'on' : ''}" aria-pressed="${shelf == id}">${n}</button>`,
    ).join(
      '',
    )}</div>${capTabs}<div class="s-luoi s-cuon" data-cuon="hang${shelf}${curCap}">${grid(cells, 24)}</div><div class="s-day">${purse()}<span class="s-gian"></span><span>${foot}</span></div>`;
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
    ...[...danWares(), ...matWares()].map((w) => wareCell(w, w.have, 'hang:' + w.key == now)),
    ...prog.gear.bag.map((i, k) => bagCell(i, k, { cls: now == 'tui:' + k ? 'chon' : '' })),
  ];
  return `<h3>Đồ của ngươi</h3><div class="s-luoi s-cuon" data-cuon="hang">${grid(cells, 30)}</div><div class="s-day s-gop">${btn(
    'hetvun',
    '',
    `Bán hết tạp vật${junk ? `: ${tien(junk)}` : ''}`,
    junk > 0,
    true,
  )}${btn('hetso', '', `Bán ${so.length} món Hạ phẩm${soValue ? `: ${tien(soValue)}` : ''}`, so.length > 0)}</div><div class="s-day">${purse()}<span class="s-gian"></span><span>${
    prog.gear.bag.length
  }/${GEAR_BAG_CAP} món</span></div>`;
}

export const tradePage: BookPage = {
  tab: 'Đa Bảo Các',
  title: 'Đa Bảo Các',
  sig: () => [
    tab,
    shelf,
    capTab,
    picked,
    prog.quay,
    prog.dan,
    prog.lenh,
    prog.coin,
    prog.junk,
    prog.mat,
    prog.items,
    prog.gear.bag,
    sold.length,
    build.path,
  ],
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
    const i = saleGear(k);
    if (i) {
      const worn = wornFor(i);
      return { html: gearTip(i, worn), side: worn ? gearTip(worn, null, true) : undefined };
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
    } else if (name == 'quay') {
      shelf = arg as Shelf;
      picked = '';
    } else if (name == 'cap') {
      capTab = +arg;
      picked = '';
    } else if (name == 'muamon') {
      ring(arg.startsWith('so:') ? buyPlain(arg.slice(3)) : buyRare(+arg.slice(4)));
    } else if (name == 'mualenh') {
      ring(buyLenh());
    } else if (name == 'lai') {
      ring(buyBack(+arg));
    }
  },
  open() {
    tab = 'ban';
    capTab = gearCapAt(prog.realm);
    picked = '';
  },
};
