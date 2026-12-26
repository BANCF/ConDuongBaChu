// Lò rèn của Thạch Đại Ngưu (T31, T82): chọn món bên phải, bên trái xem trước và làm.
// Năm việc: cường hóa tới +15 (tụt bậc, vỡ đồ, Hộ Khí Phù, hoạt cảnh đập), tương hợp, bản mệnh (T10), tinh luyện, phân giải.
import { playSound } from '../core/audio';
import { bindCost, bindDeny, bindWeapon, bmItem, bmStep, trongName } from '../core/ban-menh';
import { gradeColor, gradeName, phamOf } from '../core/pham-cap';
import { prog, type GearItem } from '../core/progress';
import { canHop, gearAt, hopCost, hopOpen, openHop, refineReady, refineUp, salvage, salvageGain, type GearAt } from '../core/ren';
import { build } from '../core/state';
import { bmLevel, gearDef, gearElBonus, gearLabel, gearMain, gearScore, pct1, statName } from '../core/trang-bi';
import { keeperOf } from '../core/vai-tro';
import { MOC, TRONG } from '../data/ban-menh';
import { ELEMENTS } from '../data/elements';
import { PHAM } from '../data/pham-cap';
import { GEAR_SLOTS, HO_KHI_PHU, REN, TINH_THACH, YEU_COT, type GearSlot } from '../data/trang-bi';
import type { ElementId } from '../types';
import { chanDung } from './chan-dung';
import { cuongAct, cuongBox, cuongNghi, cuongSig, dangVo } from './lo-ren-cuong';
import { ngocAct, ngocBox, ngocSig, resetNgocUi } from './lo-ren-ngoc';
import { resetTay, tayAct, tayBox, taySig } from './lo-ren-tay';
import type { BookPage } from './sach';
import { art, cell, esc, gearTip, rowsHtml, tien, vnd } from './sach-mon';
import { bagCell, bagTip, purse, wornTip } from './trang-nhan-vat';

type Job = 'cuong' | 'tay' | 'ngoc' | 'hop' | 'menh' | 'luyen' | 'giai';
const JOBS: [Job, string][] = [
  ['cuong', 'Cường hóa'],
  ['tay', 'Tẩy luyện'],
  ['ngoc', 'Khảm ngọc'],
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
/** đã bấm đổi bản mệnh một lần, chờ bấm lần nữa cho chắc */
let sure = false;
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
  const bmTag = i.bm !== undefined ? '<span class="ch-bm-the">Vũ khí bản mệnh</span>' : '';
  return `<div class="ch-de-khung" style="--c:${gradeColor(i.g)}"><div class="ch-de-o">${cell({
    ic: d.ic,
    g: i.g,
    n: i.r ? '+' + i.r : '',
    label: d.n,
    cls: 'to',
  })}</div><div class="ch-de-tin"><b>${esc(gearLabel(i))}</b><p class="s-pham">${gradeName(
    i.g,
  )} · lực chiến ${vnd(gearScore(i))}</p>${bmTag}</div></div>`;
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
    return `${anvil(i)}${fateRoad(i)}<p class="s-ghi">Hạ yêu thú thì vũ khí nhận thêm 20% tu vi, không trừ của ngươi. Ngươi độ kiếp thì nó lên cấp cùng. Cường hóa xịt từ +8 chỉ rơi về +7, không vỡ.</p>`;
  }
  const old = bmItem();
  const why = bindDeny(i);
  const weapon = i && gearDef(i).k == 'vuKhi';
  const c = weapon ? bindCost(i) : null;
  const warn = old
    ? `<p class="s-ghi">Bản mệnh đang là <b>${esc(gearDef(old).n)}</b>, ${trongName(bmLevel(old))}. Đổi sang món khác thì nó thành vũ khí thường, món mới chỉ nhận lại nửa tu vi.</p>`
    : '<p class="s-ghi">Nhỏ máu nhận chủ một vũ khí: nó theo ngươi suốt đường tu, càng đánh càng có linh tính, cường hóa xịt từ +8 không vỡ.</p>';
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
      ? cell({
          ic: gearDef(list[k]).ic,
          g: list[k].g,
          n: list[k].r ? '+' + list[k].r : '',
          ng: list[k].ng,
          key: 'chon:' + many[k],
          label: gearDef(list[k]).n,
        })
      : '<div class="o" aria-hidden="true"></div>',
  ).join('');
  return `<p class="s-ghi">Gộp ${REN.luyen.n} món cùng phẩm trong túi thành 1 món phẩm trên, cùng loại với món chọn đầu tiên. Bậc cường hóa cao nhất được giữ lại. Tự chọn bỏ qua món từ +${REN.khoaNhanh}.</p><div class="s-nam">${slots}</div>${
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
  return `<p class="s-ghi">Phân giải món không dùng thành yêu cốt để cường hóa. Món đã phân giải không lấy lại được. Chọn nhanh bỏ qua món từ +${REN.khoaNhanh}.</p>${rowsHtml(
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
  const tabs = `<div class="lr-viec">${JOBS.map(
    ([id, n]) =>
      `<button type="button" data-do="viec" data-arg="${id}" class="${job == id ? 'on' : ''}" aria-pressed="${job == id}">${n}</button>`,
  ).join('')}</div>`;
  const say = `<div class="s-loi"><span>${chanDung(me.id, me.art, 3)}</span><p><b>${esc(me.name)}</b> <small>${esc(me.role)}</small><br>“Lửa lò đã đỏ rực. Lên +5 thì chắc tay, quá +7 mà không có Hộ Khí Phù là một ăn cả, ngã vỡ tan.”</p></div>`;
  const body =
    job == 'luyen'
      ? refineBox()
      : job == 'giai'
        ? salvageBox()
        : job == 'menh'
          ? fateBox(i)
          : job == 'tay'
            ? tayBox(i)
            : job == 'ngoc'
              ? ngocBox(i)
              : job == 'cuong' && (i || dangVo())
                ? cuongBox(i)
                : i
                  ? anvil(i) + hopBox(i)
                  : '<p class="s-trong">Chọn một món ở trang bên phải để đặt lên đe.</p>';
  return `${job == 'cuong' || job == 'tay' || job == 'ngoc' ? '' : say}${tabs}<div class="s-cuon s-than" data-cuon="ren">${body}</div>`;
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
            ng: i.ng,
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
  )}<b>${vnd(prog.mat.yeuCot)}</b></span><span class="s-tien" title="${HO_KHI_PHU.n}">${art(HO_KHI_PHU.ic, 1)}<b>${vnd(
    prog.mat.hoPhu,
  )}</b></span><span class="s-gian"></span><span>${prog.gear.bag.length} món</span></div>`;
}

function toggle(n: number) {
  many = many.includes(n) ? many.filter((k) => k != n) : job == 'luyen' && many.length >= REN.luyen.n ? many : [...many, n];
}

/** Lấy sẵn 5 món cùng phẩm, phẩm thấp trước, món yếu trước, bỏ món tương hợp, bản mệnh và món từ +10 */
function autoPick() {
  const bag = prog.gear.bag
    .map((i, k) => ({ i, k }))
    .filter((q) => !q.i.el && q.i.bm === undefined && q.i.r < REN.khoaNhanh && phamOf(q.i.g) < 3);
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
  sig: () => [job, one, many, sure, cuongSig(), prog.gear, prog.mat, prog.coin, prog.pl.ngoc, build.root, taySig(), ngocSig()],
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
      cuongNghi();
      resetTay();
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
      cuongNghi();
      resetTay();
    } else if (cuongAct(name, a, () => (one = '')) || tayAct(name, arg, a, oneItem()) || ngocAct(name, arg, a)) {
      return;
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
        .filter(
          (k) =>
            phamOf(prog.gear.bag[k].g) == 0 &&
            !prog.gear.bag[k].el &&
            prog.gear.bag[k].bm === undefined &&
            prog.gear.bag[k].r < REN.khoaNhanh,
        );
    }
  },
  open() {
    many = [];
    sure = false;
    cuongNghi();
    resetTay();
    resetNgocUi();
    one = prog.gear.eq.wp ? 'mac:wp' : prog.gear.eq.wp2 ? 'mac:wp2' : prog.gear.bag.length ? 'tui:0' : '';
  },
  close() {
    resetTay();
    resetNgocUi();
  },
};
