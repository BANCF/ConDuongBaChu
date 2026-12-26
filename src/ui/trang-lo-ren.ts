// Lò rèn của Thạch Đại Ngưu (T31, T82): chọn món bên phải, bên trái xem trước và làm.
// Năm việc: cường hóa tới +15 (tụt bậc, vỡ đồ, Hộ Khí Phù, hoạt cảnh đập), tương hợp, bản mệnh (T10), tinh luyện, phân giải.
import { playSound } from '../core/audio';
import { bindCost, bindDeny, bindWeapon, bmItem, bmStep, trongName } from '../core/ban-menh';
import { reducedMotion } from '../core/env';
import { gradeColor, gradeName, phamOf } from '../core/pham-cap';
import { prog, type GearItem } from '../core/progress';
import {
  buyHoPhu,
  canBuyHoPhu,
  canEnhance,
  canHop,
  cuongHoa,
  enhanceCost,
  enhanceRate,
  enhanceRisk,
  gearAt,
  hopCost,
  hopOpen,
  openHop,
  refineReady,
  refineUp,
  salvage,
  salvageGain,
  type EnhanceResult,
  type GearAt,
} from '../core/ren';
import { build } from '../core/state';
import { bmLevel, gearDef, gearElBonus, gearLabel, gearMain, gearScore, pct1, renBonus, statName } from '../core/trang-bi';
import { keeperOf } from '../core/vai-tro';
import { MOC, TRONG } from '../data/ban-menh';
import { ELEMENTS } from '../data/elements';
import { DUYEN_NGOC } from '../data/ngoai-trang';
import { PHAM } from '../data/pham-cap';
import { GEAR_SLOTS, HO_KHI_PHU, REN, TINH_THACH, YEU_COT, type GearSlot } from '../data/trang-bi';
import type { ElementId } from '../types';
import { chanDung } from './chan-dung';
import { bookPage, renderBook, type BookPage } from './sach';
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
/** đã bấm đổi bản mệnh một lần, chờ bấm lần nữa cho chắc */
let sure = false;
/** công tắc bật Hộ Khí Phù ở trang cường hóa */
let usePhu = false;
/** đã bấm một lần khi món có thể vỡ (chưa bật phù), bấm lần hai mới đập */
let confirmBreak = false;

/** Trạng thái hoạt cảnh đập cường hóa: kết quả đã tính trước trong lõi, ở đây chỉ diễn lại */
interface ForgeAnim {
  id: number;
  res: EnhanceResult;
  phase: 'bua' | 'kq';
  quick: boolean;
}
let anim: ForgeAnim | null = null;
let animSeq = 0;
let animTimers: ReturnType<typeof setTimeout>[] = [];
let lastHitAt = 0;

function clearAnim(keepBroken = false) {
  for (const t of animTimers) {
    clearTimeout(t);
  }
  animTimers = [];
  if (!keepBroken || anim?.res.status != 'vo') {
    anim = null;
  }
}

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

/** Chạy hoạt cảnh phát lại kết quả vừa tính trong lõi */
function playEnhanceAnim(res: EnhanceResult, quick: boolean) {
  clearAnim();
  const id = ++animSeq;
  const playRevealSound = () => {
    if (bookPage() != 'ren') {
      return;
    }
    if (res.status == 'len') {
      playSound(res.to >= 10 ? 'level_up' : 'unlock', res.to >= 13 ? 1.15 : 0.95, 0.55);
    } else if (res.status == 'vo') {
      playSound('break_pot', 0.72, 0.6);
      playSound('explosion', 0.92, 0.4);
    } else if (res.status == 'giu') {
      playSound('magic_cast', 1.12, 0.45);
    } else {
      playSound('break_pot', 0.96, 0.45);
    }
  };
  if (reducedMotion) {
    anim = { id, res, phase: 'kq', quick: true };
    playRevealSound();
    if (res.status != 'vo') {
      animTimers.push(
        setTimeout(() => {
          if (anim?.id == id) {
            anim = null;
            if (bookPage() == 'ren') {
              renderBook(true);
            }
          }
        }, 900),
      );
    }
    return;
  }

  anim = { id, res, phase: 'bua', quick };
  playSound('parry', 0.95, 0.35);
  const revealMs = quick ? 210 : 700;
  const endMs = quick ? 620 : 1450;

  if (!quick) {
    animTimers.push(
      setTimeout(() => {
        if (anim?.id == id && bookPage() == 'ren') {
          playSound('parry', 1.08, 0.38);
        }
      }, 240),
      setTimeout(() => {
        if (anim?.id == id && bookPage() == 'ren') {
          playSound('hit_heavy', 1.14, 0.45);
        }
      }, 480),
    );
  }
  animTimers.push(
    setTimeout(() => {
      if (anim?.id != id) {
        return;
      }
      anim = { id, res, phase: 'kq', quick };
      playRevealSound();
      if (bookPage() == 'ren') {
        renderBook(true);
      }
    }, revealMs),
  );
  if (res.status != 'vo') {
    animTimers.push(
      setTimeout(() => {
        if (anim?.id == id) {
          anim = null;
          if (bookPage() == 'ren') {
            renderBook(true);
          }
        }
      }, endMs),
    );
  }
}

function anvil(i: GearItem): string {
  const d = gearDef(i);
  const strike = job == 'cuong' && anim && anim.phase == 'bua';
  const reveal = job == 'cuong' && anim && anim.phase == 'kq';
  const q = anim?.quick ? ' nhanh' : '';
  const fx = strike
    ? `<span class="ch-bua${q}" aria-hidden="true"></span><span class="ch-tias${q}" aria-hidden="true">${'<i class="ch-tia"></i>'.repeat(6)}</span>`
    : reveal && anim!.res.status == 'len'
      ? '<span class="ch-loe" aria-hidden="true"></span>'
      : reveal && anim!.res.status == 'giu'
        ? '<span class="ch-loe phu" aria-hidden="true"></span>'
        : '';
  const rung = reveal && (anim!.res.status == 'tut' || anim!.res.status == 'bm7') ? ' rung' : '';
  const bmTag = i.bm !== undefined ? '<span class="ch-bm-the">Vũ khí bản mệnh</span>' : '';
  return `<div class="ch-de-khung" style="--c:${gradeColor(i.g)}"><div class="ch-de-o${rung}">${cell({
    ic: d.ic,
    g: i.g,
    n: i.r ? '+' + i.r : '',
    label: d.n,
    cls: 'to',
  })}${fx}</div><div class="ch-de-tin"><b>${esc(gearLabel(i))}</b><p class="s-pham">${gradeName(
    i.g,
  )} · lực chiến ${vnd(gearScore(i))}</p>${bmTag}</div></div>`;
}

/** Khung đe khi món vừa vỡ tan: cho người chơi thấy mảnh văng ra và lời báo */
function brokenAnvil(a: ForgeAnim): string {
  const r = a.res;
  const striking = a.phase == 'bua';
  const stage = striking
    ? `<div class="ch-de-o">${cell({ ic: r.ic, g: r.grade, n: '+' + r.from, label: r.itemName, cls: 'to' })}<span class="ch-bua" aria-hidden="true"></span><span class="ch-tias" aria-hidden="true">${'<i class="ch-tia"></i>'.repeat(6)}</span></div>`
    : `<div class="ch-de-o"><div class="ch-vo-o">${art(r.ic, 2)}${'<span class="ch-manh" aria-hidden="true"></span>'.repeat(6)}</div></div>`;
  const title = striking ? `${r.itemName} +${r.from}` : `${r.itemName} +${r.from} đã vỡ`;
  const sub = striking ? 'Đang nện búa trên đe...' : 'Món đồ đã vỡ tan, mất hẳn khỏi hành trang.';
  const banner = striking ? '' : `<p class="ch-kq-dai vo" role="status">Vỡ tan! ${esc(r.itemName)} +${r.from} đã mất hẳn</p>`;
  return `<div class="ch-de-khung" style="--c:#cf4436">${stage}<div class="ch-de-tin"><b>${esc(title)}</b><p class="s-pham">${esc(
    sub,
  )}</p></div></div>${banner}<p class="s-trong">Chọn một món khác ở trang bên phải để tiếp tục rèn.</p>`;
}

/** Dải thông báo ngắn kết quả lần đập vừa xong */
function animBanner(): string {
  if (!anim || anim.phase != 'kq') {
    return '';
  }
  const r = anim.res;
  if (r.status == 'len') {
    return `<p class="ch-kq-dai len" role="status">Thành công! ${esc(r.itemName)} lên +${r.to}</p>`;
  }
  if (r.status == 'giu') {
    return `<p class="ch-kq-dai giu" role="status">Xịt! ${HO_KHI_PHU.n} đã giữ nguyên +${r.to}</p>`;
  }
  if (r.status == 'bm7') {
    return `<p class="ch-kq-dai tut" role="status">Xịt! Vũ khí bản mệnh rơi về +${REN.tutBac}</p>`;
  }
  if (r.status == 'tut') {
    return `<p class="ch-kq-dai tut" role="status">Xịt! Tụt xuống +${r.to}</p>`;
  }
  return '';
}

/** Thanh 15 nấc chia ba đoạn màu: 1-5 an toàn, 6-7 tụt bậc, 8-15 vỡ đồ */
function ladderHtml(cur: number): string {
  const steps = Array.from({ length: REN.max }, (_, idx) => {
    const n = idx + 1;
    const zone = n <= REN.anToan ? 'an' : n <= REN.tutBac ? 'tut' : 'vo';
    const co = n <= cur ? ' co' : '';
    const toi = n == cur + 1 ? ' toi' : '';
    return `<i class="ch-nac ${zone}${co}${toi}" title="+${n}"></i>`;
  }).join('');
  return `<div class="ch-thang-hop"><div class="ch-thang" aria-label="Cường hóa ${cur} trên ${REN.max}">${steps}</div><div class="ch-chu-thang"><span><i class="ch-cham an"></i>1-5 An toàn</span><span><i class="ch-cham tut"></i>6-7 Tụt bậc</span><span><i class="ch-cham vo"></i>8-15 Vỡ đồ</span></div></div>`;
}

function enhanceBox(i: GearItem): string {
  const c = enhanceCost(i);
  const [s, v] = gearMain(i);
  const ladder = ladderHtml(i.r);
  const banner = animBanner();
  if (!c) {
    return `${banner}${ladder}<p class="s-trong">Món này đã cường hóa tới bậc tối đa +${REN.max}.</p>`;
  }
  const next = i.r + 1;
  const nextVal = gearMain({ ...i, r: next })[1];
  const rate = enhanceRate(i);
  const risk = enhanceRisk(i);
  const needPhu = next > REN.anToan;
  const phuActive = needPhu && usePhu && prog.mat.hoPhu > 0;
  const mayBreak = risk == 'vo' && !phuActive;

  const rateCls = rate >= 100 ? 'cao' : rate <= 40 ? 'thap' : '';
  let riskText = 'An toàn, luôn thành công.';
  let riskCls = 'an';
  if (phuActive) {
    riskText = `Đã bật ${HO_KHI_PHU.n}: xịt thì giữ nguyên đồ và bậc, chỉ mất 1 lá phù.`;
    riskCls = 'phu-on';
  } else if (risk == 'tut') {
    riskText = 'Xịt thì tụt một bậc, mất yêu cốt và linh thạch.';
    riskCls = 'tut';
  } else if (risk == 'bm7') {
    riskText = `Vũ khí bản mệnh không vỡ, xịt thì rơi về +${REN.tutBac}.`;
    riskCls = 'tut';
  } else if (risk == 'vo') {
    riskText = 'Xịt thì vỡ, mất hẳn món này';
    riskCls = 'nguy';
  }

  const addNow = Math.round(renBonus(i.r) * 100);
  const addNext = Math.round(renBonus(next) * 100);
  const addStep = addNext - addNow;

  const swingingRisky = anim?.phase == 'bua' && !anim.quick && anim.res.from >= REN.anToan;
  const canDo = canEnhance(i, phuActive) && !swingingRisky;
  const btnCls = confirmBreak && mayBreak ? 's-nut ch-nguy-nut' : 's-nut son';
  const btnText = swingingRisky ? 'Đang rèn...' : confirmBreak && mayBreak ? 'Đập, chấp nhận vỡ' : `Cường hóa +${next}`;

  const phuToggleDisabled = !needPhu || prog.mat.hoPhu < 1;
  const phuToggleText = !needPhu ? 'Chưa cần' : prog.mat.hoPhu < 1 ? 'Hết phù' : phuActive ? 'Đang bật' : 'Bật dùng';

  return `${banner}${ladder}<div class="s-truocSau"><div><small>Đang có +${i.r} (+${addNow}%)</small><b>${statName(
    s,
  )} +${pct1(v)}</b></div><i>➜</i><div class="sau"><small>Lên +${next} (+${addNext}%, thêm +${addStep}%)</small><b>${statName(
    s,
  )} +${pct1(nextVal)}</b></div></div><div class="ch-ti-le-hop${mayBreak ? ' nguy' : ''}"><div class="ch-ti-le-so ${rateCls}"><b>${rate}%</b><small>Thành công</small></div><p class="ch-hau-qua ${riskCls}">${esc(
    riskText,
  )}</p></div><div class="ch-phu-hang${phuActive ? ' bat' : ''}"><div class="ch-phu-ten">${art(
    HO_KHI_PHU.ic,
    1,
  )}<div><b>${HO_KHI_PHU.n}</b><small>Đang có ${vnd(prog.mat.hoPhu)} lá · chỉ mất khi xịt</small></div></div><button type="button" class="s-nut ch-phu-nut" role="switch" aria-checked="${phuActive}" data-do="phu"${
    phuToggleDisabled ? ' disabled' : ''
  }>${phuToggleText}</button><button type="button" class="s-nut ch-phu-mua" data-do="muaphu"${
    canBuyHoPhu(1) ? '' : ' disabled'
  } title="Đang có ${vnd(prog.pl.ngoc)} ${DUYEN_NGOC.n}">Mua 1 (${HO_KHI_PHU.giaNgoc}${art(
    DUYEN_NGOC.ic,
    1,
  )})</button></div><div class="s-gias">${cost(YEU_COT.ic, YEU_COT.n, prog.mat.yeuCot, c.yeuCot ?? 0)}${coinCost(
    c.coin,
  )}</div><div class="s-day giua"><button type="button" class="${btnCls}" data-do="cuong"${
    canDo ? '' : ' disabled'
  }>${btnText}</button></div>`;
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
  const tabs = `<div class="s-loc">${JOBS.map(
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
          : job == 'cuong' && !i && anim?.res.status == 'vo'
            ? brokenAnvil(anim)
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
  sig: () => [
    job,
    one,
    many,
    sure,
    usePhu,
    confirmBreak,
    anim ? [anim.id, anim.phase] : null,
    prog.gear,
    prog.mat,
    prog.coin,
    prog.pl.ngoc,
    build.root,
  ],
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
      confirmBreak = false;
      clearAnim();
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
      confirmBreak = false;
      clearAnim();
    } else if (name == 'phu') {
      usePhu = !usePhu;
      confirmBreak = false;
    } else if (name == 'muaphu') {
      if (buyHoPhu(1)) {
        playSound('unlock', 1.25, 0.45);
      }
    } else if (name == 'cuong' && a) {
      const cur = gearAt(a);
      if (!cur) {
        return;
      }
      const needPhu = cur.r + 1 > REN.anToan;
      const phuActive = needPhu && usePhu && prog.mat.hoPhu > 0;
      const mayBreak = enhanceRisk(cur) == 'vo' && !phuActive;
      if (mayBreak && !confirmBreak) {
        confirmBreak = true;
        playSound('parry', 0.72, 0.3);
        return;
      }
      confirmBreak = false;
      const nowMs = performance.now();
      const quick = cur.r < REN.anToan && (anim !== null || nowMs - lastHitAt < 1400);
      lastHitAt = nowMs;
      const res = cuongHoa(a, phuActive);
      if (!res.ok) {
        return;
      }
      if (res.status == 'vo') {
        one = '';
      }
      if (prog.mat.hoPhu < 1) {
        usePhu = false;
      }
      playEnhanceAnim(res, quick);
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
    confirmBreak = false;
    clearAnim();
    one = prog.gear.eq.wp ? 'mac:wp' : prog.gear.eq.wp2 ? 'mac:wp2' : prog.gear.bag.length ? 'tui:0' : '';
  },
};
