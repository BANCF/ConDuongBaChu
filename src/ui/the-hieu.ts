// Biển danh hiệu có khung vẽ tay trong tủ ngoại trang (T108, docs/115).
import { assetUrl, hieuTep } from '../assets';
import { HIEU_KHUNG } from '../data/danh-hieu';
import { NGOAI_TRANG } from '../data/ngoai-trang';
import { esc } from './sach-mon';

/** Tranh giãn khúc giữa bằng border-image, hai đầu giữ nguyên; `day` là bề dày thân biển */
export function bienHieu(id: string, day = 24): string {
  const d = NGOAI_TRANG[id];
  const k = HIEU_KHUNG[d.ph];
  const s = day / k.than;
  const dau = Math.round(k.dau * s);
  return `<span class="nt-hieu" style="color:${d.c};height:${Math.round(k.h * s)}px;padding-bottom:${Math.max(0, Math.round((k.h - k.tim * 2) * s))}px;padding-top:${Math.max(0, Math.round((k.tim * 2 - k.h) * s))}px;border-width:0 ${dau}px;border-image:url('${assetUrl(hieuTep(d.ph))}') 0 ${k.dau} fill stretch"><i>${esc(d.n)}</i></span>`;
}
