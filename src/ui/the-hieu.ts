// Danh hiệu trong tủ ngoại trang (T108): biển có khung bằng CSS, dòng sức, tổng sức đang góp.
import { hieuTep, assetUrl } from '../assets';
import { hieuLuc, hieuStat } from '../core/ngoai-trang';
import { pct1, statName } from '../core/trang-bi';
import { HIEU_CAT, HIEU_KHUNG, HIEU_LUC, type HieuStat } from '../data/danh-hieu';
import { NGOAI_TRANG } from '../data/ngoai-trang';
import { esc } from './sach-mon';

const dong = (l: [HieuStat, number][]): string => l.map(([k, v]) => `${statName(k)} +${pct1(v)}`).join(', ');

/** Biển danh hiệu: tranh giãn khúc giữa bằng border-image, cao 44 điểm */
export function bienHieu(id: string): string {
  const d = NGOAI_TRANG[id];
  const k = HIEU_KHUNG[d.ph];
  const dau = Math.round((k.dau * 44) / k.h);
  return `<span class="nt-hieu" style="color:${d.c};border-width:0 ${dau}px;border-image:url('${assetUrl(hieuTep(d.ph))}') 0 ${k.dau} fill stretch"><i>${esc(d.n)}</i></span>`;
}

/** Sức của một danh hiệu trên thẻ: lúc đeo, lúc cất */
export const sucHieu = (id: string): string => (HIEU_LUC[id] ? `<em class="nt-suc">${dong(hieuLuc(id, true))}</em>` : '');

/** Dòng chân trang: cả tủ đang góp bao nhiêu */
export function tongHieu(): string {
  const l = Object.entries(hieuStat()) as [HieuStat, number][];
  return `Đeo thì được đủ sức, cất trong tủ vẫn góp ${Math.round(HIEU_CAT * 100)}%. ${l.length ? `Đang được: ${dong(l)}.` : 'Chưa có danh hiệu nào.'}`;
}
