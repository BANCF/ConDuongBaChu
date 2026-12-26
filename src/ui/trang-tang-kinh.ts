// Tàng Kinh Các (T31): Tô Mặc Thư giữ kệ. Bên trái là quyển đang xem và nút chép, bên phải là kệ sách.
import { artFitsRoot } from '../core/cong-phap';
import { artShelf, bookShelf, buy, canBuy, type ShopItem } from '../core/cua-hang';
import { tuViCan } from '../core/linh-luc';
import { prog } from '../core/progress';
import { capOf, gradeColor, gradeName, phamOf } from '../core/pham-cap';
import { build } from '../core/state';
import { world } from '../core/world';
import { pct1, statName } from '../core/trang-bi';
import { offPath, skillGrade, skillNeedTier } from '../core/vu-ky';
import { isCommon } from '../core/rules';
import { playSound } from '../core/audio';
import { ARTS, MASTERY_TIERS } from '../data/cong-phap';
import { ELEMENTS } from '../data/elements';
import { CAP } from '../data/pham-cap';
import { REGIONS } from '../data/regions';
import { SKILLS } from '../data/skills';
import { keeperOf } from '../core/vai-tro';
import { SACH_REALM, TRAI_DAO_MUL, type GearStat } from '../data/trang-bi';
import { WEAPONS } from '../data/weapons';
import type { RegionId, WeaponId } from '../types';
import type { BookPage } from './sach';
import { chanDung } from './chan-dung';
import {
  art,
  artCover,
  artTip,
  bookOn,
  esc,
  powerHtml,
  rowsHtml,
  shelfRows,
  skillCover,
  skillSrc,
  linhLucChieu,
  skillTip,
  tien,
} from './sach-mon';
import { purse } from './trang-nhan-vat';

let tab: 'art' | 'book' = 'art';
let picked = '';
/** Cấp đang xem trên kệ; -1 là tự theo cảnh giới (T56) */
let capXem = -1;

const keDu = (): ShopItem[] => (tab == 'art' ? artShelf() : bookShelf());
/** Những cấp có sách trên kệ */
const capCo = (l: ShopItem[]) => [...new Set(l.map((i) => capOf(gOf(i))))].sort((a, b) => a - b);
const capNay = (l: ShopItem[]): number => {
  const co = capCo(l);
  if (co.includes(capXem)) {
    return capXem;
  }
  // mặc định mở cấp cao nhất đã chép được
  return co.filter((c) => prog.realm >= SACH_REALM[c]).pop() ?? co[0] ?? 0;
};
const shelfNow = (): ShopItem[] => {
  const l = keDu();
  const c = capNay(l);
  return l.filter((i) => capOf(gOf(i)) == c);
};
const cur = (): ShopItem | undefined => {
  const l = shelfNow();
  const open = l.filter((q) => !q.owned && q.price !== null);
  return l.find((q) => q.id == picked) ?? open.find((q) => q.type == 'art' && artFitsRoot(q.id)) ?? open[0] ?? l[0];
};
/** Sách Hoàng cấp trả bằng linh thạch cùng phẩm; Huyền cấp trở lên thì tách ra bốn phẩm cho gọn số */
const coinOf = (g: number) => (capOf(g) ? undefined : phamOf(g));
/** Tên gọn của đại lục: Băng Thiên, U Nguyên, Hoàng Sa, Hải Châu */
const landName = (r: RegionId) => REGIONS[r].dl.replace(/ (Đại Lục|Đại lục)$/, '');
const nameOf = (i: ShopItem) => (i.type == 'art' ? ARTS[i.id].n : SKILLS[i.id].n);
const gOf = (i: ShopItem) => (i.type == 'art' ? ARTS[i.id].g : skillGrade(i.id));
const coverOf = (i: ShopItem) => (i.type == 'art' ? artCover(i.id) : skillCover(i.id));

function left(): string {
  const i = cur();
  const me = keeperOf('sach');
  const say = `<div class="s-loi"><span>${chanDung(me.id, me.art, 3)}</span><p><b>${esc(me.name)}</b> <small>${esc(me.role)}</small><br>“Quyển nào cũng có thần thông riêng, vận vào là thấy. Chọn quyển hợp linh căn mà học, đừng tham.”</p></div>`;
  if (!i) {
    return `${say}<p class="s-trong">${build.wp.length ? 'Kệ này không còn gì để học.' : 'Có vũ khí rồi hãy quay lại xem sách chiêu.'}</p>`;
  }
  const isArt = i.type == 'art';
  const g = gOf(i);
  const d = isArt ? ARTS[i.id] : null;
  const w = i.id.split('_')[0] as WeaponId;
  const rows: [string, string][] = d
    ? [
        ...(Object.entries(d.fx) as [GearStat, number][]).map(([s, v]): [string, string] => [
          (s as string) == 'el' && d.el ? `Sát thương ${ELEMENTS[d.el].n}` : statName(s),
          '+' + pct1(v),
        ]),
        ['Tu vi cần', tuViCan(g)],
      ]
    : [
        ['Vũ khí', isCommon(i.id) ? 'Món nào cũng được' : WEAPONS[w].t],
        ['Hồi chiêu', `${String(SKILLS[i.id].cd).replace('.', ',')} giây`],
        ['Linh lực', linhLucChieu(i.id)],
        ['Tu vi cần', tuViCan(g)],
        ['Cần thuần thục', MASTERY_TIERS[skillNeedTier(i.id) - 1].n],
        ...(offPath(i.id) ? ([['Trái đại đạo', `còn ${Math.round(TRAI_DAO_MUL * 100)}% lực`]] as [string, string][]) : []),
      ];
  const fit = d?.el
    ? artFitsRoot(i.id)
      ? 'Hợp linh căn của ngươi: mạnh thêm 25%.'
      : 'Không hợp linh căn: học vẫn được, chỉ không có phần cộng thêm.'
    : d
      ? 'Không phân hệ, ai cũng học được.'
      : 'Học xong thì mở trang Vũ kỹ (phím L) đặt vào ô nối.';
  const btn = i.owned
    ? 'Đã học'
    : i.price === null
      ? 'Không bán'
      : i.xa
        ? `Bán ở ${landName(i.xa)}`
        : i.cao
          ? `Cần tới ${tuViCan(g)}`
          : prog.coin < i.price
            ? `Còn thiếu ${tien(i.price - prog.coin)}`
            : `Chép với ${tien(i.price, coinOf(g))}`;
  return `${say}<div class="s-xem" style="--c:${gradeColor(g)}"><div class="s-bia">${art(coverOf(i), 4)}${isArt ? '' : `<img class="s-hinhChieu" alt="" src="${skillSrc(i.id)}" width="80" height="80">`}</div><b>${esc(nameOf(i))}</b><p class="s-pham">${gradeName(g)}${
    d?.el ? ` · hệ ${ELEMENTS[d.el].n}` : ''
  }</p><p>${esc(d ? d.d : SKILLS[i.id].d)}</p>${isArt ? powerHtml(i.id) : ''}${rowsHtml(rows)}<p class="s-ghi">${esc(!i.owned && i.price === null && d ? `Lấy ở: ${d.src}` : fit)}</p></div><div class="s-day giua"><button type="button" class="s-nut son" data-do="chep" data-arg="${i.id}"${
    canBuy(i) ? '' : ' disabled'
  }>${btn}</button></div>`;
}

function right(): string {
  const list = shelfNow();
  const now = cur();
  const du = keDu();
  const cap = capNay(du);
  const t = (id: string, n: string) =>
    `<button type="button" data-do="ke" data-arg="${id}" class="${tab == id ? 'on' : ''}" aria-pressed="${tab == id}">${n}</button>`;
  const caps = `<div class="s-loc" role="group" aria-label="Cấp của sách">${capCo(du)
    .map(
      (c) =>
        `<button type="button" data-do="cap" data-arg="${c}" class="${cap == c ? 'on' : ''}" aria-pressed="${cap == c}">${CAP[c].n.replace(' cấp', '')}</button>`,
    )
    .join('')}</div>`;
  return `<h3>Kệ sách</h3><div class="s-loc">${t('art', 'Công pháp')}${t('book', 'Vũ kỹ')}</div>${caps}<div class="s-ke ${tab == 'art' ? 'b4' : 'b3'} s-cuon" data-cuon="ketk${tab}${cap}">${shelfRows(
    list.map((i) =>
      bookOn({
        cover: coverOf(i),
        g: gOf(i),
        name: nameOf(i),
        key: (i.type == 'art' ? 'cp:' : 'sk:') + i.id,
        on: i.id == now?.id,
        mark: i.owned ? 'Đã học' : undefined,
        dim: (i.price === null || !!i.xa) && !i.owned,
        sub: i.owned
          ? 'Đã có'
          : i.price === null
            ? 'Không bán'
            : i.xa
              ? `Ở ${landName(i.xa)}`
              : tien(i.price, coinOf(gOf(i)), prog.coin < i.price ? 'thieu' : ''),
      }),
    ),
    tab == 'art' ? 4 : 3,
  )}</div><div class="s-day">${purse()}<span class="s-gian"></span><span>Quyển mờ bán ở đại lục khác hoặc chỉ rơi từ trùm, rương</span></div>`;
}

export const libraryPage: BookPage = {
  tab: 'Kệ sách',
  title: 'Tàng Kinh Các',
  sig: () => [tab, capXem, picked, prog.coin, prog.arts.known, prog.books, build.wp, prog.realm, world.zone?.id],
  left,
  right,
  tip(k) {
    const id = k.slice(3);
    return k.startsWith('cp:')
      ? { html: artTip(id) }
      : { html: skillTip(id, isCommon(id) ? build.wp[0] : (id.split('_')[0] as WeaponId)) };
  },
  pick(k) {
    picked = k.slice(3);
    return true;
  },
  act(name, arg) {
    if (name == 'ke') {
      tab = arg as 'art';
      picked = '';
    } else if (name == 'cap') {
      capXem = Number(arg);
      picked = '';
    } else if (name == 'chep') {
      const i = shelfNow().find((q) => q.id == arg);
      if (i && buy(i)) {
        playSound('level_up', 1.2, 0.4);
      }
    }
  },
};
