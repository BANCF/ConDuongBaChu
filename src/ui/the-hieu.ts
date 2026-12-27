// Biển danh hiệu có khung vẽ tay trong tủ ngoại trang (T108, docs/115).
import { assetUrl, hieuTep } from '../assets';
import { HIEU_KHUNG } from '../data/danh-hieu';
import { NGOAI_TRANG } from '../data/ngoai-trang';
import { esc } from './sach-mon';

/** Tranh giãn khúc giữa bằng border-image, hai đầu giữ nguyên */
export function bienHieu(id: string, cao = 44): string {
  const d = NGOAI_TRANG[id];
  const k = HIEU_KHUNG[d.ph];
  const dau = Math.round((k.dau * cao) / k.h);
  return `<span class="nt-hieu" style="color:${d.c};height:${cao}px;border-width:0 ${dau}px;border-image:url('${assetUrl(hieuTep(d.ph))}') 0 ${k.dau} fill stretch"><i>${esc(d.n)}</i></span>`;
}
