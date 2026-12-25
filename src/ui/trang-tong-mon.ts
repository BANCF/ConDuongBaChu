// Thẻ Tông môn trong trang Giang hồ (T39, docs/46): chưa vào đâu thì xem điều kiện và xin vào; vào rồi thì nhận việc, trả việc, đổi đồ.
import {
  canJoin,
  canWash,
  curMon,
  fillJobs,
  jobAt,
  jobDone,
  jobPay,
  jobText,
  joinMon,
  khoList,
  leaveMon,
  monBac,
  monBacName,
  monChecks,
  monFxLines,
  monList,
  monLoaiName,
  monName,
  monNext,
  monWelcome,
  swapJob,
  takeKho,
  turnInJob,
  washHands,
  washPrice,
} from '../core/tong-mon';
import { chuLinhThach } from '../core/gia';
import { gradeColor } from '../core/pham-cap';
import { prog, type GearItem } from '../core/progress';
import { build, game } from '../core/state';
import { binhTran, vuTran } from '../core/truyen-thua';
import { currentRegion, world } from '../core/world';
import { ART_GRADES, ARTS } from '../data/cong-phap';
import { REGIONS } from '../data/regions';
import { SKILLS } from '../data/skills';
import { THE_LUC } from '../data/the-luc';
import { MON_BAC, MON_DOI_VIEC, MON_LOAI, type KhoId, type MonPhai } from '../data/tong-mon';
import { POWERS } from '../data/than-thong';
import { TRUYEN_THUA } from '../data/tran-phai';
import { GEAR, PASSIVES } from '../data/trang-bi';
import { WEAPONS } from '../data/weapons';
import type { WeaponId } from '../types';
import { pct1 } from '../core/trang-bi';
import { art, artCover, artTip, bar, esc, gearTip, skillSrc, skillTip, vnd, type Tip } from './sach-mon';

/** nơi đang đọc; trống là nơi đầu tiên hợp với mình */
let xem = '';
/** đã vào một nơi: đang ở trang nhà hay đang ngó nơi khác */
let nha = true;
/** đã bấm Rời đi một lần, chờ bấm lần nữa */
let roi = false;

const NHOM: [string, (m: MonPhai) => boolean][] = [
  ...(['tuyet', 'truc', 'viem', 'dao'] as const).map((r): [string, (m: MonPhai) => boolean] => [
    REGIONS[r].dl,
    (m) => m.noi == r,
  ]),
  ['Thành lớn nào cũng gặp', (m) => m.noi == 'moi'],
  ['Phe phản diện', (m) => m.noi == 'an'],
];

const lacks = (m: MonPhai) => monChecks(m).filter((c) => !c.ok).length;
/** Nơi đang đọc: đã bấm thì theo ý người đọc, không thì nơi ở đại lục này còn thiếu ít điều nhất */
function cur(): MonPhai {
  const l = monList();
  const near = l.filter((m) => m.noi == currentRegion());
  return l.find((m) => m.id == xem) ?? [...near].sort((a, b) => lacks(a) - lacks(b))[0] ?? l[0];
}
const chu = (m: MonPhai) => THE_LUC.find((t) => t.id == m.id)!;
const atHome = () => nha && !!curMon();

// ===== Chưa vào đâu, hoặc ngó nơi khác =====

function listHtml(): string {
  const now = cur();
  const mine = curMon();
  return NHOM.map(([ten, f]) => {
    const l = monList().filter(f);
    return l.length
      ? `<h4 class="g-vung">${ten}</h4>${l
          .map((m) => {
            const n = lacks(m);
            const t = m == mine ? 'Đang theo' : n ? `Còn thiếu ${n} điều` : 'Đủ điều kiện';
            return `<button type="button" class="g-dong m-noi${m == now ? ' on' : ''}${n ? '' : ' du'}" data-do="noi" data-arg="${m.id}" aria-pressed="${m == now}"><b>${esc(monName(m))}</b><small>${monLoaiName(m)}. ${t}</small></button>`;
          })
          .join('')}`
      : '';
  }).join('');
}

function artHtml(m: MonPhai): string {
  const A = ARTS[m.art];
  return `<button type="button" class="m-phap" data-tip="cp:${m.art}" style="--c:${gradeColor(A.g)}">${art(artCover(m.art), 1.4)}<span><b>${esc(A.n)}</b><small>${ART_GRADES[A.g].n}. Thần thông ${esc(POWERS[m.art].n)}</small></span></button>`;
}

/** Binh khí và vũ kỹ riêng của một nơi (T47) */
function tranHtml(m: MonPhai): string {
  const [b, k] = [binhTran(m.id), vuTran(m.id)];
  const [d, sk] = [GEAR[b], SKILLS[k]];
  const g = d.cap * 4 + 3;
  return `<button type="button" class="m-phap" data-tip="bi:${b}:3" style="--c:${gradeColor(g)}"><i>${art(d.ic, 2)}</i><span><b>${esc(d.n)}</b><small>${WEAPONS[d.w!].t}. Nội tại ${esc(PASSIVES[d.p].n)}</small></span></button>
<button type="button" class="m-phap" data-tip="vu:${k}" style="--c:${gradeColor(sk.g!)}"><i><img alt="" src="${skillSrc(k)}" width="36" height="36"></i><span><b>${esc(sk.n)}</b><small>Vũ kỹ ${WEAPONS[d.w!].t.toLowerCase()}. ${esc(sk.d)}</small></span></button>`;
}

const fxHtml = (m: MonPhai, bac: number) => {
  const { tot, gia } = monFxLines(m, bac);
  return `<ul class="m-fx">${tot.map((s) => `<li>${esc(s)}</li>`).join('')}${gia.map((s) => `<li class="xau">${esc(s)}</li>`).join('')}</ul>`;
};

function placeHtml(): string {
  const m = cur();
  const mine = curMon();
  const t = chu(m);
  const can = monChecks(m);
  const ta = m.loai == 'ta';
  const btn =
    m == mine
      ? '<span>Bạn đang theo nơi này</span>'
      : mine
        ? `<span>Đang theo ${esc(monName(mine))}, muốn vào đây phải rời đi trước</span>`
        : `<button type="button" class="s-nut son" data-do="vao" data-arg="${m.id}"${canJoin(m) ? '' : ' disabled'}>Xin gia nhập</button>`;
  return `<h3>${esc(t.n)}<small>${esc(t.cap)}</small></h3><div class="s-cuon d-chi" data-cuon="monChi"><p class="g-chu">${esc(t.chu)}</p>
<h4 class="g-vung">Điều kiện</h4><ul class="v-muc m-dk">${can.map((c) => `<li class="${c.ok ? 'ok' : ''}"><span>${c.ok ? '✓' : '✗'} ${esc(c.chu)}</span></li>`).join('')}</ul>
<h4 class="g-vung">${MON_LOAI[m.loai].bac[0]} được gì, mất gì</h4>${fxHtml(m, 0)}<p class="s-ghi trai">Lên tới ${MON_LOAI[m.loai].bac[3]} thì phần được nhân ${String(MON_BAC[3].x).replace('.', ',')}.${
    ta ? ' Đã theo thì mang tiếng tà: danh môn không nhận nữa cho tới khi rửa tay gác kiếm.' : ''
  }</p>
<h4 class="g-vung">Công pháp trấn phái</h4>${artHtml(m)}
<h4 class="g-vung">Binh khí và vũ kỹ trấn phái</h4>${tranHtml(m)}<p class="s-ghi trai">Đổi bằng công ở kho. Dùng cùng công pháp trấn phái thì vũ kỹ mạnh thêm tới ${pct1(TRUYEN_THUA.binh + TRUYEN_THUA.art)}.</p></div><div class="s-day giua">${btn}</div>`;
}

const washHtml = () =>
  prog.mon.ta && !curMon()
    ? `<div class="m-ta"><span>Bạn đang mang tiếng tà. Danh môn chính phái không chịu tiếp.</span><button type="button" class="s-nut" data-do="rua"${canWash() ? '' : ' disabled'}>Rửa tay: ${chuLinhThach(washPrice())} linh thạch</button></div>`
    : '';

// ===== Đã vào =====

function homeLeft(m: MonPhai): string {
  const b = monBac();
  const next = monNext();
  const t = prog.mon.tong;
  const from = MON_BAC[b].cong;
  const up = next
    ? `${bar((t - from) / (next.cong - from), '#c9862c', `${vnd(t)} / ${vnd(next.cong)} công`)}<p class="s-ghi trai">Lên ${esc(next.ten)}${next.ky ? `, cần cả ${esc(next.ky)}` : ''}</p>`
    : `<p class="s-ghi trai">Đã ở bậc cao nhất, tổng ${vnd(t)} công</p>`;
  const jobs = prog.mon.viec
    .map((v, i) => {
      const { ten, o } = jobText(v);
      const ok = jobDone(v);
      const p = jobPay(v);
      return `<li class="m-viec${ok ? ' ok' : ''}"><b>${esc(ten)}</b><small>${esc(o)}</small>${bar(jobAt(v) / v.n, ok ? '#4f8a3a' : '#c9862c', `${jobAt(v)}/${v.n}`)}<div><span>${p.cong} công, ${chuLinhThach(p.coin)} linh thạch</span>${
        ok
          ? `<button type="button" class="s-nut son" data-do="tra" data-arg="${i}">Nhận công</button>`
          : `<button type="button" class="s-nut" data-do="doi" data-arg="${i}" title="Đổi mất ${MON_DOI_VIEC} công">Việc khác</button>`
      }</div></li>`;
    })
    .join('');
  return `<div class="m-nha"><b>${esc(monName(m))}</b><span>${esc(monBacName(m))}</span></div>${up}${fxHtml(m, b)}<h4 class="g-vung">${MON_LOAI[m.loai].viec}</h4><ul class="m-ds">${jobs}</ul>`;
}

function homeRight(m: MonPhai): string {
  const khoTip: Partial<Record<KhoId, string>> = {
    art: `cp:${m.art}`,
    vu: `vu:${vuTran(m.id)}`,
    binh: `bi:${binhTran(m.id)}:2`,
    binh_cuc: `bi:${binhTran(m.id)}:3`,
  };
  const rows = khoList()
    .map(
      (k) =>
        `<li class="m-kho"${khoTip[k.id] ? ` data-tip="${khoTip[k.id]}"` : ''}><i>${art(k.ic, 1, k.tone)}</i><span><b style="color:${k.c}">${esc(k.n)}</b><small>${esc(k.why || k.sub)}</small></span><button type="button" class="s-nut${k.why ? '' : ' son'}" data-do="lay" data-arg="${k.id}"${k.why ? ' disabled' : ''} aria-label="Đổi ${esc(k.n)}, ${k.cong} công">${k.cong} công</button></li>`,
    )
    .join('');
  return `<h3>Kho đổi đồ<small>Còn ${vnd(prog.mon.cong)} công</small></h3><div class="s-cuon d-chi" data-cuon="kho"><p class="m-loi">“${esc(monWelcome(m))}”</p><ul class="m-ds">${rows}</ul></div><div class="s-day giua">${
    roi
      ? '<span>Mất hết công và bậc, giữ mọi thứ đã học, đã đổi.</span><button type="button" class="s-nut son" data-do="roi" data-arg="1">Rời thật</button><button type="button" class="s-nut" data-do="roi" data-arg="0">Ở lại</button>'
      : `<button type="button" class="s-nut" data-do="roi" data-arg="hoi">Rời ${esc(monName(m))}</button>`
  }</div>`;
}

// ===== Gọi từ trang Giang hồ =====

export function monLeft(): string {
  const m = curMon();
  const two = m
    ? `<div class="d-the g-hai">${[
        ['1', monName(m)],
        ['0', 'Nơi khác'],
      ]
        .map(
          ([a, n]) =>
            `<button type="button" class="s-nut" data-do="nha" data-arg="${a}" aria-pressed="${nha == (a == '1')}">${nha == (a == '1') ? '● ' : ''}${esc(n)}</button>`,
        )
        .join('')}</div>`
    : washHtml();
  const foot = m ? `Còn ${vnd(prog.mon.cong)} công` : `${monList().filter(canJoin).length} nơi vào được ngay lúc này`;
  return `<div class="s-cuon d-cuon" data-cuon="gh-mon">${two}${atHome() ? homeLeft(m!) : listHtml()}</div><div class="s-day"><span>${foot}</span></div>`;
}

export const monRight = (): string => (atHome() ? homeRight(curMon()!) : placeHtml());

export const monSig = () => [
  xem,
  nha,
  roi,
  prog.mon,
  prog.coin,
  prog.junk,
  prog.realm,
  prog.stage,
  prog.arts.known[curMon()?.art ?? '']?.t,
  world.zone?.id,
  build.wp,
  Object.keys(prog.secrets).length,
  curMon() ? 0 : Object.values(prog.quai).reduce((a, n) => a + n, 0),
];

export function monTip(key: string): Tip | null {
  const [a, id, pham] = key.split(':');
  if (a == 'vu' && SKILLS[id]) {
    return { html: skillTip(id, id.split('_')[0] as WeaponId) };
  }
  if (a == 'bi' && GEAR[id]) {
    const i: GearItem = { b: id, g: GEAR[id].cap * 4 + +pham, r: 0, af: [] };
    return { html: gearTip(i, prog.gear.eq[game?.p.weaponIdx == 1 ? 'wp2' : 'wp'], true, 'Trấn phái') };
  }
  return ARTS[id] ? { html: artTip(id) } : null;
}

export function monAct(name: string, arg: string) {
  if (name != 'roi') {
    roi = false;
  }
  if (name == 'noi') {
    xem = arg;
  } else if (name == 'nha') {
    nha = arg == '1';
  } else if (name == 'vao' && joinMon(arg)) {
    nha = true;
  } else if (name == 'rua') {
    washHands();
  } else if (name == 'tra') {
    turnInJob(+arg);
  } else if (name == 'doi') {
    swapJob(+arg);
  } else if (name == 'lay') {
    takeKho(arg as KhoId);
  } else if (name == 'roi') {
    roi = arg == 'hoi';
    if (arg == '1') {
      leaveMon();
    }
  }
}

/** Mở trang: treo đủ việc, đọc từ trang nhà */
export function monOpen(id = '') {
  xem = id;
  nha = !id || curMon()?.id == id;
  roi = false;
  if (curMon()) {
    fillJobs();
  }
}
