// Bảng Bồi dưỡng trong trang Thú (T84, docs/113): cho ăn lên cấp, lên sao, học và khóa yêu kỹ của linh thú đang xem.
import { prog } from '../core/progress';
import {
  anCo,
  capTran,
  choAn,
  heSoCua,
  hocGia,
  hocKhoa,
  hocKy,
  khoaKy,
  kyO,
  lenSao,
  linhStat,
  muaPhien,
  muaPhienDuoc,
  nuoiCua,
  saoKhoa,
  saoTiLe,
  anDuoc,
  capCan,
} from '../core/than-thu';
import { totalTinhThach } from '../core/tay-luyen';
import { mauThu } from '../core/thu-cuoi';
import { pct1 } from '../core/trang-bi';
import { ART_STAT_NAME } from '../data/cong-phap';
import { LINH_THACH } from '../data/gia';
import { DUYEN_NGOC } from '../data/ngoai-trang';
import { TAP_VAT_PHAM } from '../data/tap-vat';
import { KY_BAC, KY_O_SAO, LINH_LUC, PHIEN, THU_SAO, YEU_KY, type ThuStat } from '../data/than-thu';
import { THU, type LinhId } from '../data/thu-cuoi';
import { art, bar, esc, tien, vnd } from './sach-mon';

/** Tin của lần bấm vừa rồi: lên sao hay xịt, ô yêu kỹ vừa đổi */
let vua: { id: LinhId; sao?: 'len' | 'xit'; o?: number } | null = null;
export const vuaNuoi = () => vua;
export const quenVua = (): void => {
  vua = null;
};

const SAO =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8l3 6.9 7.4.7-5.6 4.9 1.7 7.3L12 17.8l-6.5 3.8 1.7-7.3L1.6 9.4 9 8.7z"/></svg>';
const O_KHOA =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V7a5 5 0 0 1 10 0v3h1.5v11h-13V10zm2.2 0h5.6V7a2.8 2.8 0 0 0-5.6 0z"/></svg>';
const O_MO =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V6.5a5 5 0 0 1 9.7-1.6l-2.1.7A2.8 2.8 0 0 0 9.2 6.5V10h9.3v11h-13V10z"/></svg>';

/** Câu tả chiêu với số đang có */
export function chieuThu(id: LinhId): string {
  const { ch } = LINH_LUC[id];
  const h = heSoCua(id);
  return ch.d.replace('{v}', pct1(ch.co * h)).replace('{k}', pct1((ch.khien ?? 0) * h));
}

function anHtml(id: LinhId): string {
  const day = nuoiCua(id).cap >= capTran();
  return `<div class="nu-an">${TAP_VAT_PHAM.map((ten, ph) => {
    const n = anCo(ph);
    return `<button type="button" class="s-nut" style="--c:${LINH_THACH.pham[ph].c}" data-do="an" data-arg="${ph}"${n && !day ? '' : ' disabled'} aria-label="Cho ăn tạp vật ${ten.toLowerCase()}, đang có ${n}"><b>${ten}</b><span>${vnd(n)} món, mỗi món ${anDuoc(ph)}</span></button>`;
  }).join('')}</div>`;
}

function saoHtml(id: LinhId): string {
  const g = nuoiCua(id);
  const q = THU_SAO[g.sao];
  const tin = vua?.id === id ? vua.sao : undefined;
  const hang = `<div class="nu-sao${tin ? ' ' + tin : ''}" role="img" aria-label="${g.sao} trên ${THU_SAO.length} sao">${THU_SAO.map(
    (_, i) => `<i class="${i < g.sao ? 'co' : ''}${tin === 'len' && i === g.sao - 1 ? ' moi' : ''}">${SAO}</i>`,
  ).join('')}</div>`;
  if (!q) {
    return hang + '<p class="nu-chu">Đã đủ sáu sao.</p>';
  }
  const k = saoKhoa(id);
  return `${hang}<div class="nu-gia"><span class="${totalTinhThach() < q.da ? 'xau' : ''}">${vnd(totalTinhThach())}/${q.da} tinh thạch</span>${tien(q.coin)}<span>Thành <b>${pct1(saoTiLe(id))}</b></span></div>
<button type="button" class="s-nut nu-to${k ? '' : ' son'}" data-do="sao"${k ? ' disabled' : ''}>${k ? esc(k) : `Lên ${g.sao + 1} sao`}</button>${
    tin === 'xit' ? '<p class="nu-chu xau">Chưa thành, lần sau dễ hơn 5%.</p>' : ''
  }`;
}

function kyHtml(id: LinhId): string {
  const g = nuoiCua(id);
  const mo = kyO(id);
  return `<ul class="nu-ky">${KY_O_SAO.map((s, i) => {
    const k = g.ky[i];
    if (i >= mo) {
      return `<li class="dong"><span>Mở ở ${s} sao</span></li>`;
    }
    if (!k) {
      return '<li class="trong"><span>Ô trống</span></li>';
    }
    const d = YEU_KY[k[0]];
    const b = KY_BAC[k[1]];
    return `<li style="--c:${b.c}" class="${k[2] ? 'khoa' : ''}${vua?.id === id && vua.o === i ? ' moi' : ''}"><div><b>${d.n}</b><small>${b.n}</small><span>${d.d.replace('{v}', pct1(d.v * b.k))}</span></div><button type="button" data-do="khoa" data-arg="${i}" aria-pressed="${!!k[2]}" aria-label="${k[2] ? 'Mở khóa' : 'Khóa'} ${d.n}">${k[2] ? O_KHOA : O_MO}</button></li>`;
  }).join('')}</ul>`;
}

export function nuoiHtml(id: LinhId): string {
  const g = nuoiCua(id);
  const tran = capTran();
  const day = g.cap >= tran;
  const st = Object.entries(linhStat(id)) as [ThuStat, number][];
  const k = hocKhoa(id);
  const { ch } = LINH_LUC[id];
  return `<div class="nu-dau"><h3>${esc(THU[id].n)}<small>Cấp ${g.cap}/${tran}</small></h3><button type="button" class="s-nut" data-do="khe">Khế ước</button></div><div class="s-cuon d-chi nu" data-cuon="thuN">
${bar(day ? 1 : g.exp / capCan(g.cap), mauThu(id), day ? (tran < 60 ? 'Đã kịp cảnh giới của chủ' : 'Đã tới cấp cao nhất') : `${vnd(g.exp)}/${vnd(capCan(g.cap))}`)}
<div class="nu-so">${st.map(([q, v]) => `<span>${ART_STAT_NAME[q]} <b>+${pct1(v)}</b></span>`).join('')}</div>
<p class="nu-chieu"><b>${esc(ch.n)}</b> ${esc(chieuThu(id))}</p>
<h4 class="g-vung">Cho ăn tạp vật</h4>${anHtml(id)}
<h4 class="g-vung">Lên sao</h4>${saoHtml(id)}
<h4 class="g-vung">Yêu kỹ</h4>${kyHtml(id)}
<div class="nu-hoc"><button type="button" class="s-nut${k ? '' : ' son'}" data-do="hoc"${k ? ' disabled' : ''}>${art(PHIEN.ic, 1)}<span>Học ${vnd(prog.thu.phien)}/${hocGia(id)}</span></button><button type="button" class="s-nut" data-do="phien"${
    muaPhienDuoc() ? '' : ' disabled'
  } aria-label="Đổi ${PHIEN.gia} ${DUYEN_NGOC.n} lấy 1 ${PHIEN.n}">${art(DUYEN_NGOC.ic, 1)}<span>${PHIEN.gia} đổi 1 phiến</span></button></div>
<p class="nu-chu">${k && prog.thu.co.includes(id) ? esc(k) + '. ' : ''}Tinh anh và trùm để lại ${PHIEN.n}. Hết ô trống thì kỹ mới đè lên một ô chưa khóa.</p></div>`;
}

/** Việc bấm trong bảng; trả về false nếu không phải của bảng này */
export function nuoiAct(id: LinhId, name: string, arg: string): boolean {
  if (name === 'an') {
    choAn(id, +arg);
    vua = null;
  } else if (name === 'sao') {
    const r = lenSao(id);
    vua = r === 'khong' ? null : { id, sao: r };
  } else if (name === 'hoc') {
    const o = hocKy(id);
    vua = o < 0 ? null : { id, o };
  } else if (name === 'khoa') {
    khoaKy(id, +arg);
    vua = null;
  } else if (name === 'phien') {
    muaPhien();
  } else {
    return false;
  }
  return true;
}
