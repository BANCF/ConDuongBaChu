// Giao diện việc Tẩy luyện dòng phụ tại Lò rèn (T83, docs/91): khóa dòng, so hai cột Đang có và Mới tẩy, độ tốt và Cực trị.
import { playSound } from '../core/audio';
import { capFit, gradeColor, gradeName } from '../core/pham-cap';
import { prog, type GearItem } from '../core/progress';
import type { GearAt } from '../core/ren';
import {
  affixQuality,
  canTay,
  chonTayLuyen,
  huyTayLuyen,
  tayCost,
  tayDraft,
  tayLuyen,
  totalTinhThach,
} from '../core/tay-luyen';
import { gearDef, gearLabel, gearScore, pct1, statName } from '../core/trang-bi';
import { TINH_THACH, YEU_COT, type GearStat } from '../data/trang-bi';
import { art, cell, esc, tien, vnd } from './sach-mon';

/** Các chỉ số dòng phụ đang khóa trên món hiện tại */
let locked: number[] = [];
/** Đánh dấu vừa gieo ra dòng cực trị để kích hiệu ứng lóe sáng */
let flashId = 0;
let lastItem: GearItem | null = null;

/** Đặt lại trạng thái khóa và hủy bản nháp chưa chọn (khi đổi món, chuyển việc hoặc đóng sách) */
export function resetTay(): void {
  locked = [];
  lastItem = null;
  huyTayLuyen();
}

/** Khóa chuỗi phục vụ chữ ký vẽ lại trang sách */
export function taySig(): unknown {
  const d = tayDraft();
  return [locked, flashId, d ? [d.locks, d.af, d.hasCuc] : null];
}

function syncItem(i: GearItem | undefined): void {
  if (i !== lastItem) {
    locked = [];
    huyTayLuyen();
    lastItem = i ?? null;
  } else if (i) {
    const maxLock = Math.max(0, i.af.length - 1);
    locked = locked.filter((idx) => idx >= 0 && idx < i.af.length).slice(0, maxLock);
  }
}

const costChip = (ic: string, name: string, have: number, need: number) =>
  `<span class="s-gia${have < need ? ' thieu' : ''}" title="${esc(name)}">${art(ic, 1)}<b>${vnd(have)}/${vnd(need)}</b></span>`;

function affixRowHtml(
  i: GearItem,
  idx: number,
  entry: [GearStat, number],
  side: 'old' | 'new',
  isLocked: boolean,
  canLockMore: boolean,
): string {
  const [s, raw] = entry;
  const val = raw * capFit(i.g, prog.realm);
  const q = affixQuality(i.b, i.g, s, raw);
  const pct = Math.round(q.ratio * 100);
  const tag = q.cuc ? '<span class="tl-cuc-the">Cực trị</span>' : `<span class="tl-pt">${pct}%</span>`;
  const lockBtn =
    side == 'old'
      ? i.af.length > 1
        ? `<button type="button" class="tl-khoa${isLocked ? ' on' : ''}" data-do="taykhoa" data-arg="${idx}" aria-pressed="${isLocked}" title="${
            isLocked ? 'Bỏ khóa dòng này' : 'Khóa dòng này (nhân đôi giá)'
          }"${!isLocked && !canLockMore ? ' disabled' : ''}>${isLocked ? '🔒' : '🔓'}</button>`
        : '<span class="tl-khoa-mo" aria-hidden="true">·</span>'
      : isLocked
        ? '<span class="tl-khoa-dau" title="Giữ nguyên do đã khóa">🔒</span>'
        : '<span class="tl-khoa-mo" aria-hidden="true">✦</span>';
  return `<li class="tl-dong q-${q.muc}${isLocked ? ' da-khoa' : ''}">${lockBtn}<span class="tl-ten">${esc(
    statName(s),
  )}</span><b class="tl-so">+${pct1(val)}</b>${tag}</li>`;
}

/** Dựng nội dung khung Tẩy luyện cho món i đang chọn */
export function tayBox(i: GearItem | undefined): string {
  syncItem(i);
  if (!i) {
    return '<p class="s-trong">Chọn một món từ Trung phẩm trở lên ở trang bên phải để tẩy luyện dòng phụ.</p>';
  }
  const d = gearDef(i);
  const head = `<div class="lr-mon-dau" style="--c:${gradeColor(i.g)}">${cell({
    ic: d.ic,
    g: i.g,
    n: i.r ? '+' + i.r : '',
    ng: i.ng,
    label: d.n,
    cls: 'vua',
  })}<div class="lr-mon-tin"><b>${esc(gearLabel(i))}</b><p class="s-pham">${gradeName(i.g)}${
    i.bm !== undefined ? ' · Bản mệnh' : ''
  }</p></div></div>`;

  if (i.af.length < 1) {
    return `${head}<p class="s-trong">Món Hạ phẩm chưa có dòng phụ. Chọn món từ Trung phẩm trở lên để tẩy luyện.</p>`;
  }

  const maxLock = i.af.length - 1;
  const canLockMore = locked.length < maxLock;
  const draft = tayDraft(i);
  const oldScore = gearScore(i);
  const newScore = draft ? gearScore({ ...i, af: draft.af }) : 0;
  const diffScore = draft ? newScore - oldScore : 0;
  const diffHtml = draft
    ? diffScore > 0
      ? ` <span class="up">▲${diffScore}</span>`
      : diffScore < 0
        ? ` <span class="dn">▼${Math.abs(diffScore)}</span>`
        : ''
    : '';

  const oldRows = i.af.map((e, idx) => affixRowHtml(i, idx, e, 'old', locked.includes(idx), canLockMore)).join('');
  const newRows = draft
    ? draft.af.map((e, idx) => affixRowHtml(i, idx, e, 'new', draft.locks.includes(idx), false)).join('')
    : '<li class="tl-cho">Bấm Tẩy luyện để gieo dòng mới. Dòng cũ chỉ đổi khi ngươi bấm Lấy dòng mới.</li>';

  const c = tayCost(i, locked)!;
  const ok = canTay(i, locked);
  const cucBanner = draft?.hasCuc ? '<p class="tl-cuc-bao" role="status">Xuất hiện dòng Cực trị!</p>' : '';

  const acts = draft
    ? `<button type="button" class="s-nut" data-do="taygiu">Giữ dòng cũ</button><button type="button" class="s-nut" data-do="tay"${
        ok ? '' : ' disabled'
      }>Tẩy tiếp</button><button type="button" class="s-nut son" data-do="taylay">Lấy dòng mới</button>`
    : `<button type="button" class="s-nut son" data-do="tay"${ok ? '' : ' disabled'}>Tẩy luyện</button>`;

  return `${head}${cucBanner}<div class="tl-so-khung"><div class="tl-cot"><header><b>Đang có</b><span class="tl-lc">Lực chiến ${vnd(
    oldScore,
  )}</span></header><ul>${oldRows}</ul></div><div class="tl-cot moi${draft?.hasCuc ? ' loe' : ''}" data-lan="${flashId}"><header><b>Mới tẩy</b><span class="tl-lc">${
    draft ? `Lực chiến ${vnd(newScore)}${diffHtml}` : 'Chưa gieo'
  }</span></header><ul>${newRows}</ul></div></div><p class="s-ghi tl-luu-y">Khóa tối đa ${maxLock} dòng (đã khóa ${
    locked.length
  }). Mỗi dòng khóa nhân đôi nguyên liệu; chọn bên nào nguyên liệu cũng đã tiêu.</p><div class="s-gias">${costChip(
    YEU_COT.ic,
    YEU_COT.n,
    prog.mat.yeuCot,
    c.yeuCot,
  )}${costChip(TINH_THACH.ic, `${TINH_THACH.n} hệ bất kỳ`, totalTinhThach(), c.tinhThach)}<span class="s-gia">${tien(
    c.coin,
    undefined,
    prog.coin < c.coin ? 'thieu' : '',
  )}</span></div><div class="s-day giua tl-nut-hang">${acts}</div>`;
}

/** Xử lý lệnh của việc Tẩy luyện; trả true nếu lệnh thuộc Tẩy luyện */
export function tayAct(name: string, arg: string, a: GearAt | null, i: GearItem | undefined): boolean {
  if (name == 'taykhoa') {
    if (!i || i.af.length < 2) {
      return true;
    }
    const idx = +arg;
    if (locked.includes(idx)) {
      locked = locked.filter((k) => k != idx);
    } else if (locked.length < i.af.length - 1) {
      locked = [...locked, idx].sort((x, y) => x - y);
    }
    return true;
  }
  if (name == 'tay') {
    if (!a) {
      return true;
    }
    const res = tayLuyen(a, locked);
    if (res.ok) {
      if (res.hasCuc) {
        flashId++;
        playSound('level_up', 1.2, 0.52);
      } else {
        playSound('magic_cast', 1.15, 0.42);
      }
    }
    return true;
  }
  if (name == 'taylay') {
    if (chonTayLuyen(true, a ?? undefined)) {
      playSound('unlock', 1.05, 0.5);
    }
    return true;
  }
  if (name == 'taygiu') {
    if (chonTayLuyen(false, a ?? undefined)) {
      playSound('parry', 0.9, 0.3);
    }
    return true;
  }
  return false;
}
