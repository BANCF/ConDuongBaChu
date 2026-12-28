// Bảng chọn ý cảnh của một vũ kỹ (T105, docs/111): hai hướng, một thiên đánh, một thiên giữ mình. Nằm bên trái trang Vũ kỹ.
import { prog } from '../core/progress';
import { giaYc, ycDoi, ycMo } from '../core/y-canh';
import { skillGrade, skillRankInfo } from '../core/vu-ky';
import { SKILL_RANKS } from '../data/cong-phap';
import { gradeName } from '../core/pham-cap';
import { SKILLS } from '../data/skills';
import { Y_CANH } from '../data/y-canh';
import { cell, esc, skillSrc, tien } from './sach-mon';

const KIEU = {
  danh: ['Thiên đánh', '<path d="M4 20l3.2-.8L19.5 6.9 21 3l-3.9 1.5L4.8 16.8zM6.5 14l3.5 3.5"/>'],
  giu: ['Giữ mình', '<path d="M12 3l7.5 2.5v6c0 4.5-3 7.8-7.5 9.5-4.5-1.7-7.5-5-7.5-9.5v-6zM12 7v9.5M8 11h8"/>'],
} as const;

function the(k: string, ma: string): string {
  const d = Y_CANH[ma];
  const [kieu, net] = KIEU[d.huong];
  const dang = prog.yc[k] === ma;
  const gia = giaYc(k);
  const thieu = prog.coin < gia;
  const vm = skillRankInfo(k).rank >= 3;
  const nut = dang
    ? '<span class="yc-dang">Đang vận</span>'
    : `<button type="button" class="s-nut${thieu ? '' : ' son'}" data-do="yc" data-arg="${ma}"${thieu ? ' disabled' : ''}>${gia ? `Đổi ${tien(gia)}` : 'Chọn'}</button>`;
  return `<li class="${d.huong}${dang ? ' on' : ''}"><svg viewBox="0 0 24 24" aria-hidden="true">${net}</svg><div><small>${kieu}</small><b>${esc(d.n)}</b></div>${nut}<p>${esc(d.d)}</p><p class="${vm ? '' : 'mo'}"><i>Viên mãn</i>${esc(d.vm)}</p></li>`;
}

export function ycHtml(k: string): string {
  const doi = ycDoi(k)!;
  const r = skillRankInfo(k);
  const chon = prog.yc[k];
  return `<div class="yc-dau">${cell({ src: skillSrc(k), g: skillGrade(k), label: SKILLS[k].n, cls: 'vua' })}<div><b>${esc(SKILLS[k].n)}</b><small>${gradeName(skillGrade(k))} · ${r.name}</small></div><button type="button" class="s-nut" data-do="ycdong">Quay lại</button></div>
<h3>Ý cảnh</h3><div class="s-cuon" data-cuon="yc"><ul class="yc-hai">${doi.map((ma) => the(k, ma)).join('')}</ul><p class="s-ghi">${
    chon ? 'Đổi sang hướng kia thì tốn linh thạch.' : 'Lần chọn đầu không mất gì.'
  } Mỗi vũ kỹ chỉ vận một ý cảnh, ra chiêu thì tự theo sau.</p></div>`;
}

/** Tên ý cảnh ghi dưới sách trên kệ; chưa mở thì trống */
export const ycNhan = (k: string): string =>
  !ycMo(k) ? '' : prog.yc[k] && Y_CANH[prog.yc[k]] ? ` · ${Y_CANH[prog.yc[k]].n}` : ' · <b class="yc-cho">chờ chọn ý cảnh</b>';

/** Mục ý cảnh trong tờ mô tả chiêu */
export function ycTip(k: string): string {
  if (!ycDoi(k)) {
    return '';
  }
  const d = ycMo(k) ? Y_CANH[prog.yc[k]] : undefined;
  if (!d) {
    return `<section class="mo">${ycMo(k) ? 'Chưa chọn ý cảnh' : `Ý cảnh mở khi chiêu tới ${SKILL_RANKS[2].n}`}</section>`;
  }
  return `<section>Ý cảnh: <b class="vang">${esc(d.n)}</b><br>${esc(d.d)}${skillRankInfo(k).rank >= 3 ? ` ${esc(d.vm)}` : ''}</section>`;
}
