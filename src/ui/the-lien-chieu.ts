// Liên chiêu trong trang Vũ kỹ (T107, docs/114): danh sách thế nối của một vũ khí và mục trong tờ mô tả chiêu.
import { boTen } from '../core/bo-binh';
import { lcCua, lcMo } from '../core/lien-chieu';
import { LIEN_CHIEU, NHIP_TEN, type LienChieuDef } from '../data/lien-chieu';
import { CAP } from '../data/pham-cap';
import { SKILLS } from '../data/skills';
import type { BoId } from '../types';
import { skillGrade, skillOpen } from '../core/vu-ky';
import { cell, esc, skillSrc } from './sach-mon';

/** Vũ khí cầm lúc ra chiêu thứ i */
const vkCua = (d: LienChieuDef, i: number): BoId => d.vk[Math.min(i, d.vk.length - 1)];

function the(d: LienChieuDef): string {
  const mo = lcMo(d.ma);
  const o = d.chuoi
    .map((k, i) => {
      const co = skillOpen(k, vkCua(d, i));
      return `${i ? `<i class="lc-nhip">${esc(NHIP_TEN[d.nhip])}</i>` : ''}<span class="lc-o">${cell({
        src: skillSrc(k),
        g: skillGrade(k),
        key: 'chieu:' + k,
        label: SKILLS[k].n,
        cls: co ? '' : 'khoa',
      })}<small>${esc(SKILLS[k].n)}</small></span>`;
    })
    .join('');
  return `<li class="${mo ? 'mo' : ''}"><div class="lc-ten"><b>${esc(d.n)}</b><small>${CAP[d.bac].n}${
    d.vk.length > 1 ? ` · ${d.vk.map((w) => boTen(w)).join(' sang ')}` : ''
  } · nghỉ ${d.nghi} giây</small></div><div class="lc-chuoi">${o}</div><p>${esc(d.d)}</p></li>`;
}

export function lcHtml(w: BoId): string {
  const ds = LIEN_CHIEU.filter((d) => (d.vk as readonly BoId[]).includes(w)).sort(
    (a, b) => +lcMo(b.ma) - +lcMo(a.ma) || a.bac - b.bac,
  );
  const co = ds.filter((d) => lcMo(d.ma)).length;
  return `<div class="yc-dau"><div></div><div><b>Liên chiêu ${boTen(w).toLowerCase()}</b><small>nối được ${co}/${ds.length}</small></div><button type="button" class="s-nut" data-do="lcdong">Quay lại</button></div>
<p class="s-ghi">Ra chiêu đầu, làm đúng nhịp ở giữa, rồi ra chiêu sau khi ô chiêu sáng vòng vàng. Bấm vội quá hay chậm quá thì đứt.</p>
<div class="s-cuon d-chi" data-cuon="lc"><ul class="lc-ds">${ds.map(the).join('')}</ul></div>`;
}

/** Mục liên chiêu trong tờ mô tả chiêu */
export function lcTip(k: string): string {
  const ds = lcCua(k);
  if (!ds.length) {
    return '';
  }
  return `<section>${ds
    .map(
      (d) =>
        `<span class="${lcMo(d.ma) ? '' : 'mo'}">Liên chiêu <b class="vang">${esc(d.n)}</b>: ${d.chuoi.map((q) => esc(SKILLS[q].n)).join(' → ')}</span>`,
    )
    .join('<br>')}</section>`;
}
