// Giao diện việc Khảm ngọc và Ghép ngọc tại Lò rèn (T83, docs/91): bàn hoa quanh món, kho ngọc xếp theo loại, ghép chắc chắn và may rủi.
import { playSound } from '../core/audio';
import { giaThaoNgoc } from '../core/gia';
import {
  canGhepNgoc,
  canKham,
  canThaoNgoc,
  ghepHetNgoc,
  ghepNgoc,
  ghepRate,
  kham,
  ngocCapTran,
  ngocCount,
  ngocEffBac,
  ngocSlots,
  ngocVal,
  thaoNgoc,
} from '../core/ngoc-kham';
import { gradeColor, gradeName } from '../core/pham-cap';
import { prog, type GearItem } from '../core/progress';
import type { GearAt } from '../core/ren';
import { gearDef, gearLabel, pct1, statName } from '../core/trang-bi';
import { NGOC_GHEP_AN_TOAN, NGOC_GHEP_CAN, NGOC_IDS, NGOC_KHAM, NGOC_MAX, type NgocId } from '../data/ngoc-kham';
import { art, cell, esc, tien, vnd } from './sach-mon';

type NgocMode = 'kham' | 'ghep';

let mode: NgocMode = 'kham';
let ghepLoai: NgocId = 'cong';
let ghepBac = 1;
let ghepMsg: { ok: boolean; text: string } | null = null;

export function resetNgocUi(): void {
  mode = 'kham';
  ghepMsg = null;
}

export function ngocSig(): unknown {
  return [mode, ghepLoai, ghepBac, ghepMsg, prog.ngoc, prog.realm];
}

/** Dòng cảnh báo dành cho trang Cường hóa khi món đang khảm ngọc (Claude sẽ tự nối vào enhanceBox) */
export function canhBaoNgoc(i: GearItem): string {
  const n = i.ng?.length ?? 0;
  if (!n) {
    return '';
  }
  return `<p class="ng-canh-bao">Đang khảm ${n} viên ngọc, vỡ là mất cả ngọc</p>`;
}

/** Kiểm tra kho có ít nhất một bộ 3 viên bậc 1..4 để ghép hết không */
function hasSafeMerge(): boolean {
  for (const id of NGOC_IDS) {
    for (let b = 1; b < NGOC_GHEP_AN_TOAN; b++) {
      if (ngocCount(id, b) >= NGOC_GHEP_CAN) {
        return true;
      }
    }
  }
  return false;
}

/** Bàn hoa khảm ngọc: món ở giữa, 1..3 lỗ ngọc xoay quanh thành hoa */
function flowerHtml(i: GearItem): string {
  const d = gearDef(i);
  const slots = ngocSlots(i);
  const cur = i.ng ?? [];
  const tran = ngocCapTran();
  const removeCost = giaThaoNgoc(i);

  const petals = Array.from({ length: slots }, (_, idx) => {
    const gem = cur[idx];
    if (!gem) {
      return `<div class="ng-lo trong p${idx}" title="Lỗ trống, bấm viên ngọc ở kho bên dưới để khảm"><span class="ng-lo-nhan">Trống</span></div>`;
    }
    const [id, bac] = gem;
    const gd = NGOC_KHAM[id];
    const capped = bac > tran;
    const eff = ngocEffBac(bac);
    const val = ngocVal(id, bac);
    const canRm = canThaoNgoc(i, idx);
    return `<button type="button" class="ng-lo co p${idx}${capped ? ' tran' : ''}" style="--gc:${gd.c}" data-do="ngocthao" data-arg="${idx}" title="Tháo ${esc(
      gd.n,
    )} bậc ${bac} (tốn ${vnd(removeCost)} linh thạch)"${canRm ? '' : ' disabled'}>${art(gd.ic, 1)}<em class="ng-bac">B${bac}</em><span class="ng-chip-val">+${pct1(
      val,
    )}${capped ? ` (B${eff})` : ''}</span></button>`;
  }).join('');

  const installedList = cur.length
    ? `<ul class="ng-da-kham">${cur
        .map(([id, bac], idx) => {
          const gd = NGOC_KHAM[id];
          const capped = bac > tran;
          const eff = ngocEffBac(bac);
          const val = ngocVal(id, bac);
          const canRm = canThaoNgoc(i, idx);
          return `<li style="--gc:${gd.c}">${art(gd.ic, 1)}<div class="ng-dk-tin"><b>${esc(gd.n)} bậc ${bac}</b><small>${esc(
            statName(gd.s),
          )} +${pct1(val)}${capped ? ` · trần cảnh giới chỉ tính bậc ${eff}` : ''}</small></div><button type="button" class="s-nut ng-thao-nut" data-do="ngocthao" data-arg="${idx}"${
            canRm ? '' : ' disabled'
          }>Tháo ${tien(removeCost)}</button></li>`;
        })
        .join('')}</ul>`
    : '';

  if (slots == 0) {
    return `<div class="lr-mon-dau" style="--c:${gradeColor(i.g)}">${cell({
      ic: d.ic,
      g: i.g,
      n: i.r ? '+' + i.r : '',
      label: d.n,
      cls: 'vua',
    })}<div class="lr-mon-tin"><b>${esc(gearLabel(i))}</b><p class="s-pham">${gradeName(i.g)}</p></div></div><p class="s-trong">Hạ phẩm chưa có lỗ ngọc. Cần món từ Trung phẩm trở lên (Trung 1, Thượng 2, Cực 3 lỗ).</p>`;
  }

  return `<div class="ng-hoa-khung n${slots}" style="--c:${gradeColor(i.g)}"><div class="ng-hoa-dau"><b>${esc(
    gearLabel(i),
  )}</b><small>Lỗ ${cur.length}/${slots} · Trần cảnh giới bậc ${tran}</small></div><div class="ng-hoa-san"><div class="ng-vong" aria-hidden="true"></div><div class="ng-tam">${cell(
    {
      ic: d.ic,
      g: i.g,
      n: i.r ? '+' + i.r : '',
      ng: i.ng,
      label: d.n,
      cls: 'vua',
    },
  )}</div>${petals}</div></div>${installedList}`;
}

/** Kho ngọc xếp theo 6 loại: bấm viên là khảm ngay vào lỗ trống của món đang chọn */
function stockHtml(i: GearItem | undefined): string {
  const tran = ngocCapTran();
  const groups = NGOC_IDS.map((id) => {
    const gd = NGOC_KHAM[id];
    const chips: string[] = [];
    for (let bac = 1; bac <= NGOC_MAX; bac++) {
      const n = ngocCount(id, bac);
      if (n <= 0) {
        continue;
      }
      const chk = i ? canKham(i, id, bac) : { ok: false, why: 'Chọn món trước' };
      const capped = bac > tran;
      chips.push(
        `<button type="button" class="ng-vien${capped ? ' vuot' : ''}" style="--gc:${gd.c}" data-do="ngockham" data-arg="${id}.${bac}" title="${esc(
          `${gd.n} bậc ${bac}: ${statName(gd.s)} +${pct1(ngocVal(id, bac))}${capped ? ` (phát huy bậc ${tran})` : ''}${
            chk.ok ? '' : ` · ${chk.why}`
          }`,
        )}"${chk.ok ? '' : ' disabled'}>${art(gd.ic, 1)}<b>B${bac}</b><em>×${vnd(n)}</em></button>`,
      );
    }
    return `<div class="ng-hang" style="--gc:${gd.c}"><div class="ng-loai-ten">${art(gd.ic, 1)}<div><b>${esc(
      gd.n,
    )}</b><small>${esc(statName(gd.s))}</small></div></div><div class="ng-viens">${
      chips.length ? chips.join('') : '<span class="ng-het">Chưa có</span>'
    }</div></div>`;
  }).join('');

  return `<div class="ng-kho-dau"><b>Kho ngọc</b><div class="ng-kho-nut"><button type="button" class="s-nut ng-nut-nho" data-do="ngocghephet"${
    hasSafeMerge() ? '' : ' disabled'
  } title="Tự ghép hết 3 thành 1 tới bậc 5 (an toàn 100%)">Ghép hết</button><button type="button" class="s-nut ng-nut-nho" data-do="ngocchedo" data-arg="ghep">Ghép ngọc</button></div></div><div class="ng-kho-ds">${groups}</div>`;
}

/** Giao diện ghép ngọc: chọn loại, chọn bậc 1..7, xem tỉ lệ và rủi ro hỏng mất 1 viên */
function mergeHtml(): string {
  const gd = NGOC_KHAM[ghepLoai];
  const have = ngocCount(ghepLoai, ghepBac);
  const rate = ghepRate(ghepBac);
  const next = ghepBac + 1;
  const ok = canGhepNgoc(ghepLoai, ghepBac);
  const risky = rate < 100;

  const kinds = NGOC_IDS.map((id) => {
    const d = NGOC_KHAM[id];
    let sum = 0;
    for (let b = 1; b <= NGOC_MAX; b++) {
      sum += ngocCount(id, b);
    }
    return `<button type="button" class="ng-chon-loai${ghepLoai == id ? ' on' : ''}" style="--gc:${d.c}" data-do="ngocloai" data-arg="${id}" aria-pressed="${
      ghepLoai == id
    }" title="${esc(d.n)} (${esc(statName(d.s))})">${art(d.ic, 1)}<span>${vnd(sum)}</span></button>`;
  }).join('');

  const tiers = Array.from({ length: NGOC_MAX - 1 }, (_, k) => {
    const b = k + 1;
    const n = ngocCount(ghepLoai, b);
    return `<button type="button" class="ng-chon-bac${ghepBac == b ? ' on' : ''}${n >= NGOC_GHEP_CAN ? ' du' : ''}" data-do="ngocbac" data-arg="${b}" aria-pressed="${
      ghepBac == b
    }"><b>B${b}→${b + 1}</b><small>×${vnd(n)}</small></button>`;
  }).join('');

  const msg = ghepMsg ? `<p class="ng-ghep-kq ${ghepMsg.ok ? 'len' : 'hong'}" role="status">${esc(ghepMsg.text)}</p>` : '';

  return `<div class="ng-kho-dau"><b>Ghép ngọc · ${esc(gd.n)}</b><div class="ng-kho-nut"><button type="button" class="s-nut ng-nut-nho" data-do="ngocchedo" data-arg="kham">Về khảm</button></div></div><div class="ng-loai-hang">${kinds}</div><div class="ng-bac-hang">${tiers}</div>${msg}<div class="ng-ghep-hop" style="--gc:${gd.c}"><div class="ng-ghep-truoc">${art(
    gd.ic,
    1,
  )}<div><b>3 × Bậc ${ghepBac}</b><small>Đang có ${vnd(have)} viên</small></div></div><i class="ng-mui">➜</i><div class="ng-ghep-sau">${art(
    gd.ic,
    1,
  )}<div><b>1 × Bậc ${next}</b><small>${esc(statName(gd.s))} +${pct1((gd.v8 * next) / NGOC_MAX)}</small></div></div></div><div class="ng-ghep-tile${
    risky ? ' nguy' : ''
  }"><b>${rate}%</b><p>${
    risky ? `Tỉ lệ lên bậc ${next}. Nếu hỏng mất 1 viên bậc ${ghepBac}, giữ lại 2 viên.` : `Lên bậc ${next} chắc chắn thành công.`
  }</p></div><div class="s-day giua tl-nut-hang"><button type="button" class="s-nut" data-do="ngocghephet"${
    hasSafeMerge() ? '' : ' disabled'
  }>Ghép hết (tới B5)</button><button type="button" class="s-nut son" data-do="ngocghep"${ok ? '' : ' disabled'}>Ghép lên B${next}</button></div>`;
}

/** Dựng toàn bộ khung Khảm ngọc / Ghép ngọc */
export function ngocBox(i: GearItem | undefined): string {
  if (mode == 'ghep') {
    return mergeHtml();
  }
  const top = i ? flowerHtml(i) : '<p class="s-trong">Chọn một món ở trang bên phải để khảm hoặc tháo ngọc.</p>';
  return `${top}${stockHtml(i)}`;
}

/** Xử lý lệnh của việc Khảm ngọc và Ghép ngọc; trả true nếu lệnh thuộc phần này */
export function ngocAct(name: string, arg: string, a: GearAt | null): boolean {
  if (name == 'ngocchedo') {
    mode = arg == 'ghep' ? 'ghep' : 'kham';
    ghepMsg = null;
    return true;
  }
  if (name == 'ngocloai') {
    if (Object.hasOwn(NGOC_KHAM, arg)) {
      ghepLoai = arg as NgocId;
      ghepMsg = null;
    }
    return true;
  }
  if (name == 'ngocbac') {
    const b = +arg;
    if (b >= 1 && b < NGOC_MAX) {
      ghepBac = b;
      ghepMsg = null;
    }
    return true;
  }
  if (name == 'ngockham') {
    if (!a) {
      return true;
    }
    const [id, bStr] = arg.split('.');
    if (kham(a, id as NgocId, +bStr)) {
      playSound('unlock', 1.15, 0.5);
    }
    return true;
  }
  if (name == 'ngocthao') {
    if (!a) {
      return true;
    }
    if (thaoNgoc(a, +arg)) {
      playSound('parry', 1.05, 0.35);
    }
    return true;
  }
  if (name == 'ngocghep') {
    const res = ghepNgoc(ghepLoai, ghepBac);
    if (res.ok) {
      const d = NGOC_KHAM[ghepLoai];
      if (res.thang) {
        ghepMsg = { ok: true, text: `Ghép thành công 1 viên ${d.n} bậc ${res.to}!` };
        playSound(res.to >= 6 ? 'level_up' : 'unlock', 1.15, 0.5);
      } else {
        ghepMsg = { ok: false, text: `Ghép hỏng! Mất 1 viên ${d.n} bậc ${res.from}, còn giữ lại 2 viên.` };
        playSound('break_pot', 0.9, 0.45);
      }
    }
    return true;
  }
  if (name == 'ngocghephet') {
    const made = ghepHetNgoc();
    if (made > 0) {
      ghepMsg = { ok: true, text: `Đã ghép nhanh thành công ${made} viên ngọc (tới bậc ${NGOC_GHEP_AN_TOAN}).` };
      playSound('level_up', 1.1, 0.45);
    }
    return true;
  }
  return false;
}
