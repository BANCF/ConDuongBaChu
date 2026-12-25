// Lò rèn của Thạch Đại Ngưu (T31): chọn món bên phải, bên trái xem trước và làm. Năm việc: cường hóa, tương hợp, bản mệnh (T10), tinh luyện, phân giải.
import { playSound } from '../core/audio';
import { bindCost, bindDeny, bindWeapon, bmItem, bmStep, trongName } from '../core/ban-menh';
import { gradeColor, gradeName, phamOf } from '../core/pham-cap';
import { prog, type GearItem } from '../core/progress';
import {
  canEnhance,
  canHop,
  enhance,
  enhanceCost,
  gearAt,
  hopCost,
  hopOpen,
  openHop,
  refineReady,
  refineUp,
  salvage,
  salvageGain,
  type GearAt,
} from '../core/ren';
import { build } from '../core/state';
import { bmLevel, gearDef, gearElBonus, gearLabel, gearMain, gearScore, pct1, statName } from '../core/trang-bi';
import { MOC, TRONG } from '../data/ban-menh';
import { ELEMENTS } from '../data/elements';
import { PHAM } from '../data/pham-cap';
import { keeperOf } from '../core/vai-tro';
import { GEAR_SLOTS, REN, TINH_THACH, YEU_COT, type GearSlot } from '../data/trang-bi';
import type { ElementId } from '../types';
import type { BookPage } from './sach';
import { chanDung } from './chan-dung';
import { art, cell, esc, gearTip, rowsHtml, tien, vnd } from './sach-mon';
import { bagCell, bagTip, purse, wornTip } from './trang-nhan-vat';

type Job = 'cuong' | 'hop' | 'menh' | 'luyen' | 'giai';
const JOBS: [Job, string][] = [
  ['cuong', 'Cường hóa'],
  ['hop', 'Tương hợp'],
  ['menh', 'Bản mệnh'],
  ['luyen', 'Tinh luyện'],
  ['giai', 'Phân giải'],
];
let job: Job = 'cuong';
/** món đang đặt trên đe, dạng "mac:wp" hoặc "tui:3" */
let one = '';
/** các món đã chọn để tinh luyện hoặc phân giải, chỉ số trong túi */
let many: number[] = [];

const at = (k: string): GearAt | null => {
  const [a, b] = k.split(':');
  return a == 'mac' ? { slot: b as GearSlot } : a == 'tui' ? { bag: +b } : null;
};
const oneItem = (): GearItem | undefined => {
  const a = at(one);
  return a ? gearAt(a) : undefined;
};
const multi = () => job == 'luyen' || job == 'giai';

const cost = (ic: string, name: string, have: number, need: number, tone?: string) =>
  `<span class="s-gia${have < need ? ' thieu' : ''}" title="${esc(name)}">${art(ic, 1, tone)}<b>${vnd(have)}/${vnd(need)}</b></span>`;

/** Giá linh thạch, đỏ lên khi túi không đủ */
const coinCost = (need: number) => `<span class="s-gia">${tien(need, undefined, prog.coin < need ? 'thieu' : '')}</span>`;

function anvil(i: GearItem): string {
  const d = gearDef(i);
  return `<div class="s-de" style="--c:${gradeColor(i.g)}">${cell({ ic: d.ic, g: i.g, n: i.r ? '+' + i.r : '', label: d.n, cls: 'to' })}<div><b>${esc(gearLabel(i))}</b><p class="s-pham">${gradeName(
    i.g,
  )} · lực chiến ${vnd(gearScore(i))}</p></div></div>`;
}

function enhanceBox(i: GearItem): string {
  const c = enhanceCost(i);
  const [s, v] = gearMain(i);
  if (!c) {
    return `<p class="s-trong">Món này đã cường hóa tới bậc cao nhất.</p>`;
  }
  const next = gearMain({ ...i, r: i.r + 1 })[1];
  return `<div class="s-truocSau"><div><small>Đang có +${i.r}</small><b>${statName(s)} +${pct1(v)}</b></div><i>➜</i><div class="sau"><small>Lên +${i.r + 1}</small><b>${statName(
    s,
  )} +${pct1(next)}</b></div></div><p class="s-ghi">Mỗi bậc thêm ${Math.round(REN.step * 100)}% chỉ số chính, luôn thành công</p><div class="s-gias">${cost(
    YEU_COT.ic,
    YEU_COT.n,
    prog.mat.yeuCot,
    c.yeuCot ?? 0,
  )}${coinCost(c.coin)}</div><div class="s-day giua"><button type="button" class="s-nut son" data-do="cuong"${
    canEnhance(i) ? '' : ' disabled'
  }>Cường hóa</button></div>`;
}

function hopBox(i: GearItem): string {
  if (!hopOpen(i)) {
    return `<p class="s-trong">Khai tương hợp cần món từ ${PHAM[REN.hop.pham].n} trở lên.</p>`;
  }
  const c = hopCost(i);
  const d = gearDef(i);
  const els = [...new Set<ElementId>([...build.root, ...(Object.keys(prog.mat.tinhThach) as ElementId[])])];
  return `<p class="s-ghi">Đòn đúng hệ thêm ${pct1(gearElBonus(i))} sát thương, nội tại mạnh thêm 30%. Chỉ chạy khi ngươi có linh căn đó.${
    i.el ? ` Đang tương hợp hệ ${ELEMENTS[i.el].n}.` : ''
  }</p><ul class="s-hes">${els
    .map((e) => {
      const have = prog.mat.tinhThach[e] ?? 0;
      const mine = build.root.includes(e);
      return `<li style="--c:${ELEMENTS[e].c}">${art(TINH_THACH.ic, 1, ELEMENTS[e].c)}<div><b>Hệ ${ELEMENTS[e].n}</b><small>${
        mine ? 'Đúng linh căn' : 'Không phải linh căn của ngươi'
      }${d.el == e ? ' · món này ưa hệ này' : ''}</small></div><span class="${have < REN.hop.tinhThach ? 'thieu' : ''}">${have}/${REN.hop.tinhThach}</span><button type="button" class="s-nut" data-do="hop" data-arg="${e}"${
        canHop(i, e) ? '' : ' disabled'
      }>${i.el == e ? 'Đang có' : 'Khai'}</button></li>`;
    })
    .join('')}</ul><div class="s-gias">${coinCost(c.coin)}</div>`;
}

/** đã bấm đổi bản mệnh một lần, chờ bấm lần nữa cho chắc */
let sure = false;

/** Thanh linh tính và năm mốc của vũ khí bản mệnh */
function fateRoad(i: GearItem): string {
  const lv = bmLevel(i);
  const s = bmStep(i);
  return `<div class="s-linhTinh"><div><b>Linh tính ${trongName(lv)}</b><span>${
    s ? `${vnd(Math.floor(s[0]))}/${vnd(s[1])}` : 'viên mãn'
  }</span></div><i><u style="width:${s ? Math.round((s[0] / s[1]) * 100) : 100}%"></u></i></div>${milestones(lv)}`;
}

const milestones = (lv: number) =>
  `<ul class="s-mocs">${MOC.map(
    ([n, t, d]) => `<li class="${lv >= n ? 'co' : ''}"><em>${TRONG[n - 1]}</em><div><b>${t}</b><small>${d}</small></div></li>`,
  ).join('')}</ul>`;

function fateBox(i: GearItem | undefined): string {
  if (i?.bm !== undefined) {
    return `${anvil(i)}${fateRoad(i)}<p class="s-ghi">Hạ yêu thú thì vũ khí nhận thêm 20% tu vi, không trừ của ngươi. Ngươi độ kiếp thì nó lên cấp cùng.</p>`;
  }
  const old = bmItem();
  const why = bindDeny(i);
  const weapon = i && gearDef(i).k == 'vuKhi';
  const c = weapon ? bindCost(i) : null;
  const warn = old
    ? `<p class="s-ghi">Bản mệnh đang là <b>${esc(gearDef(old).n)}</b>, ${trongName(bmLevel(old))}. Đổi sang món khác thì nó thành vũ khí thường, món mới chỉ nhận lại nửa tu vi.</p>`
    : '<p class="s-ghi">Nhỏ máu nhận chủ một vũ khí: nó theo ngươi suốt đường tu, càng đánh càng có linh tính, không sợ lỗi thời.</p>';
  return `${weapon ? anvil(i) : ''}${warn}${
    c ? `<div class="s-gias">${cost(YEU_COT.ic, YEU_COT.n, prog.mat.yeuCot, c.yeuCot ?? 0)}${coinCost(c.coin)}</div>` : ''
  }<div class="s-day giua"><button type="button" class="s-nut son" data-do="menh"${why ? ' disabled' : ''}>${
    why && !weapon
      ? 'Nhận chủ'
      : why
        ? esc(why.replace(/\.$/, ''))
        : old
          ? sure
            ? 'Bấm lần nữa để đổi'
            : 'Đổi bản mệnh'
          : 'Nhỏ máu nhận chủ'
  }</button></div>${why && !weapon ? `<p class="s-trong">${why}</p>` : ''}${milestones(0)}`;
}

function refineBox(): string {
  const r = refineReady(many);
  const list = many.map((k) => prog.gear.bag[k]).filter(Boolean);
  const g = list[0]?.g ?? 0;
  const slots = Array.from({ length: REN.luyen.n }, (_, k) =>
    list[k]
      ? cell({ ic: gearDef(list[k]).ic, g: list[k].g, key: 'chon:' + many[k], label: gearDef(list[k]).n })
      : '<div class="o" aria-hidden="true"></div>',
  ).join('');
  return `<p class="s-ghi">Gộp ${REN.luyen.n} món cùng phẩm trong túi thành 1 món phẩm trên, cùng loại với món chọn đầu tiên. Bậc cường hóa cao nhất được giữ lại.</p><div class="s-nam">${slots}</div>${
    list.length && phamOf(g) < 3 ? `<p class="s-kq">Ra 1 món <b style="color:${gradeInk(g + 1)}">${gradeName(g + 1)}</b></p>` : ''
  }<div class="s-gias">${r.coin ? coinCost(r.coin) : ''}</div><div class="s-day giua"><button type="button" class="s-nut" data-do="tuchon">Tự chọn</button><button type="button" class="s-nut son" data-do="luyen"${
    r.ok ? '' : ' disabled'
  }>${r.ok ? 'Tinh luyện' : esc(r.why)}</button></div>`;
}

/** Màu phẩm đậm hơn để đọc được trên giấy */
const gradeInk = (g: number) => ['#5d584c', '#2f6b2a', '#1f5590', '#6b3aa8'][phamOf(g)];

function salvageBox(): string {
  const list = many.map((k) => prog.gear.bag[k]).filter(Boolean);
  const got = list.reduce((a, i) => a + salvageGain(i), 0);
  return `<p class="s-ghi">Phân giải món không dùng thành yêu cốt để cường hóa. Món đã phân giải không lấy lại được.</p>${rowsHtml(
    [
      ['Đang chọn', `${list.length} món`],
      ['Nhận về', `${got} yêu cốt`],
    ],
  )}<div class="s-day giua"><button type="button" class="s-nut" data-do="chonso">Chọn hết Hạ phẩm</button><button type="button" class="s-nut son" data-do="giai"${
    list.length ? '' : ' disabled'
  }>Phân giải</button></div>`;
}

function left(): string {
  const me = keeperOf('ren');
  const i = oneItem();
  const tabs = `<div class="s-loc">${JOBS.map(
    ([id, n]) =>
      `<button type="button" data-do="viec" data-arg="${id}" class="${job == id ? 'on' : ''}" aria-pressed="${job == id}">${n}</button>`,
  ).join('')}</div>`;
  const say = `<div class="s-loi"><span>${chanDung(me.id, me.art, 3)}</span><p><b>${esc(me.name)}</b> <small>${esc(me.role)}</small><br>“Mang yêu cốt tới đây, lửa lò của ta còn đỏ. Đồ tốt là đồ chịu được nhiều nhát búa.”</p></div>`;
  const body =
    job == 'luyen'
      ? refineBox()
      : job == 'giai'
        ? salvageBox()
        : job == 'menh'
          ? fateBox(i)
          : i
            ? anvil(i) + (job == 'cuong' ? enhanceBox(i) : hopBox(i))
            : '<p class="s-trong">Chọn một món ở trang bên phải để đặt lên đe.</p>';
  return `${say}${tabs}<div class="s-cuon s-than" data-cuon="ren">${body}</div>`;
}

function right(): string {
  const mark = (k: string, n: number) => (multi() ? (many.includes(n) ? ' chon' : '') : one == k ? ' chon' : '');
  const worn = multi()
    ? ''
    : `<h3>Đang mặc</h3><div class="s-luoi">${GEAR_SLOTS.filter((s) => prog.gear.eq[s.id])
        .map((s) => {
          const i = prog.gear.eq[s.id]!;
          return cell({
            ic: gearDef(i).ic,
            g: i.g,
            n: i.r ? '+' + i.r : '',
            key: 'mac:' + s.id,
            label: gearDef(i).n,
            cls: mark('mac:' + s.id, -1),
          });
        })
        .join('')}</div>`;
  const cells = prog.gear.bag.map((i, k) => bagCell(i, k, { cls: mark('tui:' + k, k) }));
  const total = Math.max(multi() ? 30 : 18, Math.ceil(cells.length / 6) * 6);
  while (cells.length < total) {
    cells.push('<div class="o" aria-hidden="true"></div>');
  }
  return `${worn}<h3>Trong túi</h3><div class="s-luoi s-cuon" data-cuon="rentui">${cells.join('')}</div><div class="s-day">${purse()}<span class="s-tien" title="${YEU_COT.n}">${art(
    YEU_COT.ic,
    1,
  )}<b>${vnd(prog.mat.yeuCot)}</b></span><span class="s-gian"></span><span>${prog.gear.bag.length} món trong túi</span></div>`;
}

function toggle(n: number) {
  many = many.includes(n) ? many.filter((k) => k != n) : job == 'luyen' && many.length >= REN.luyen.n ? many : [...many, n];
}

/** Lấy sẵn 5 món cùng phẩm, phẩm thấp trước, món yếu trước, bỏ món đã khai tương hợp */
function autoPick() {
  const bag = prog.gear.bag.map((i, k) => ({ i, k })).filter((q) => !q.i.el && q.i.bm === undefined && phamOf(q.i.g) < 3);
  for (const g of [...new Set(bag.map((q) => q.i.g))].sort((a, b) => a - b)) {
    const same = bag.filter((q) => q.i.g == g).sort((a, b) => gearScore(a.i) - gearScore(b.i));
    if (same.length >= REN.luyen.n) {
      many = same.slice(0, REN.luyen.n).map((q) => q.k);
      return;
    }
  }
  many = [];
}

export const forgePage: BookPage = {
  tab: 'Lò rèn',
  title: 'Lò rèn',
  sig: () => [job, one, many, sure, prog.gear, prog.mat, prog.coin, build.root],
  left,
  right,
  tip(k) {
    const [a, b] = k.split(':');
    if (a == 'mac') {
      return { html: wornTip(b as GearSlot)?.html ?? '' };
    }
    const i = prog.gear.bag[+b];
    return a == 'chon' ? (i ? { html: gearTip(i) } : null) : bagTip(+b, []);
  },
  pick(k) {
    const [a, b] = k.split(':');
    if (a == 'chon') {
      toggle(+b);
    } else if (multi()) {
      if (a == 'tui') {
        toggle(+b);
      }
    } else {
      one = k;
      sure = false;
    }
    return true;
  },
  act(name, arg) {
    const a = at(one);
    const good = (ok: unknown) => ok && playSound('unlock', 0.9, 0.5);
    if (name == 'viec') {
      job = arg as Job;
      many = [];
      sure = false;
    } else if (name == 'cuong' && a) {
      good(enhance(a));
    } else if (name == 'hop' && a) {
      good(openHop(a, arg as ElementId));
    } else if (name == 'menh' && a) {
      if (bmItem() && !sure) {
        sure = true;
      } else if (bindWeapon(a)) {
        sure = false;
        playSound('level_up', 0.8, 0.6);
      }
    } else if (name == 'luyen') {
      const made = refineUp(many);
      if (made) {
        many = [];
        one = 'tui:0';
        playSound('level_up', 1.1, 0.5);
      }
    } else if (name == 'giai') {
      good(salvage(many));
      many = [];
      one = '';
    } else if (name == 'tuchon') {
      autoPick();
    } else if (name == 'chonso') {
      many = prog.gear.bag
        .map((_, k) => k)
        .filter((k) => phamOf(prog.gear.bag[k].g) == 0 && !prog.gear.bag[k].el && prog.gear.bag[k].bm === undefined);
    }
  },
  open() {
    many = [];
    sure = false;
    one = prog.gear.eq.wp ? 'mac:wp' : '';
  },
};
