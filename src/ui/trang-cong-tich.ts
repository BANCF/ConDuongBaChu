// Trang Công tích trong sách (T79, docs/88): tổng điểm, sáu bậc danh hiệu, ba mốc sắp đạt, sáu nhóm thành tựu, nhận từng cái và nhận hết.
// Không tính lại mỗi khung hình: sig() chỉ đọc phiên bản sự kiện tiến độ, open() mới ép tính lại.
import { $ } from '../core/env';
import {
  ctCoin,
  ctLamMoi,
  ctTongHop,
  ctVer,
  nhanBacCt,
  nhanCongTich,
  nhanHetCt,
  type CtTongHop,
  type CtTrang,
} from '../core/cong-tich';
import { prog } from '../core/progress';
import { CT_BAC, CT_NHOM, CT_NHOM_IDS, type CtNhomId } from '../data/cong-tich';
import { DUYEN_NGOC, NGOAI_TRANG, NT_PHAM } from '../data/ngoai-trang';
import { openBook, type BookPage } from './sach';
import { art, bar, esc, tien, vnd } from './sach-mon';

let nhom: CtNhomId = 'tu_hanh';

const moTa = (t: CtTrang): string => t.def.d.replace('{n}', vnd(t.moc.can));
const phamMau = (bacIdx: number, tongBac: number): string => {
  const ph = tongBac <= 1 ? 2 : Math.min(4, Math.floor((bacIdx * 3) / Math.max(1, tongBac - 1)) + (tongBac >= 4 ? 0 : 1));
  return NT_PHAM[ph].c;
};

function pips(dat: number, nhan: number, tong: number): string {
  let out = '';
  for (let i = 0; i < tong; i++) {
    const cls = i < nhan ? 'nhan' : i < dat ? 'mo' : '';
    out += `<i class="${cls}"></i>`;
  }
  return `<span class="ct-hat" aria-hidden="true">${out}</span>`;
}

function bacCard(t: CtTongHop): string {
  const hien = t.bacHien;
  const sau = t.bacSau;
  const ph = hien ? NT_PHAM[hien.ph] : NT_PHAM[0];
  const ten = hien ? hien.n : 'Chưa lập danh';
  const ic = hien ? hien.ic : 'i/seal';
  const tu = hien ? hien.diem : 0;
  const den = sau ? sau.diem : CT_BAC[CT_BAC.length - 1].diem;
  const tiLe = sau ? (t.diem - tu) / Math.max(1, den - tu) : 1;
  const nhanBar = sau ? `${vnd(t.diem)} / ${vnd(den)} điểm tới ${sau.n}` : `${vnd(t.diem)} điểm · Đã đạt đỉnh công tích`;
  const hieuShow = t.bacCho ? NGOAI_TRANG[t.bacCho.hieu] : sau ? NGOAI_TRANG[sau.hieu] : hien ? NGOAI_TRANG[hien.hieu] : null;
  const bacChu = hien ? `Bậc ${hien.so}/${CT_BAC.length}` : `Bậc 0/${CT_BAC.length}`;

  let hanh = '';
  if (t.bacCho) {
    const b = t.bacCho;
    const h = NGOAI_TRANG[b.hieu];
    hanh = `<div class="ct-bac-nhan"><div class="ct-bac-qua"><span class="ct-chip ngoc">${art(DUYEN_NGOC.ic, 1)}<b>+${b.ngoc}</b></span><span class="ct-chip">${tien(ctCoin(b.coin))}</span>${
      h ? `<span class="ct-hieu-nhan" style="--hc:${h.c}">${esc(h.n)}</span>` : ''
    }</div><button type="button" class="s-nut son" data-do="bac">Nhận bậc ${b.so}</button></div>`;
  } else if (sau && hieuShow) {
    hanh = `<p class="ct-bac-sau">Bậc sau mở danh hiệu <b style="color:${hieuShow.c}">${esc(hieuShow.n)}</b> (+${sau.ngoc} ${DUYEN_NGOC.n})</p>`;
  } else if (hieuShow) {
    hanh = `<p class="ct-bac-sau">Đã nhận trọn sáu bậc công tích và danh hiệu <b style="color:${hieuShow.c}">${esc(hieuShow.n)}</b>.</p>`;
  }

  return `<section class="ct-bac-box" style="--c:${ph.c}"><div class="ct-bac-dau"><div class="ct-bac-ic">${art(ic, 2)}</div><div class="ct-bac-ten"><small>${bacChu} · ${t.datMoc}/${t.tongMoc} mốc</small><b>${esc(ten)}</b></div><div class="ct-diem"><b>${vnd(t.diem)}</b><small>điểm</small></div></div>${bar(tiLe, ph.c, esc(nhanBar))}${hanh}</section>`;
}

function sapCard(t: CtTrang): string {
  const m = t.def.moc[t.dat];
  const gr = CT_NHOM[t.def.nhom];
  const pct = Math.floor(t.tiLe * 100);
  const soChu = `${vnd(Math.min(t.hien, m.can))}/${vnd(m.can)}${t.def.dv ? ' ' + t.def.dv : ''}`;
  return `<li class="ct-sap" style="--c:${gr.c}"><button type="button" class="ct-sap-nut" data-do="nhay" data-arg="${t.def.nhom}"><span class="ct-sap-ic">${art(t.def.ic, 1)}</span><span class="ct-sap-than"><b>${esc(t.def.n)}<em>Bậc ${t.dat + 1}/${t.def.moc.length}</em></b>${bar(t.tiLe, gr.c, `${soChu} (${pct}%)`)}</span></button></li>`;
}

function left(): string {
  const t = ctTongHop();
  const sap = t.sapDat.length
    ? `<ul class="ct-sap-ds">${t.sapDat.map(sapCard).join('')}</ul>`
    : '<p class="s-trong">Đạo hữu đã hoàn thành toàn bộ các mốc trong sổ công tích.</p>';
  return `<div class="q-dau"><span class="q-ngoc">${art(DUYEN_NGOC.ic, 1)}<b>${vnd(prog.pl.ngoc)}</b> ${DUYEN_NGOC.n}</span><button type="button" class="s-nut" data-do="tu">Ngoại trang</button></div><div class="s-cuon ct-trai-cuon" data-cuon="ctTrai">${bacCard(t)}<h4 class="g-vung">Sắp đạt</h4>${sap}</div><div class="s-day ct-day-trai"><button type="button" class="s-nut${t.choNhan ? ' son' : ''}" data-do="het"${t.choNhan ? '' : ' disabled'}>${t.choNhan ? `Nhận hết (${t.choNhan})` : 'Nhận hết'}</button><span>Công tích đạt rồi không bao giờ mất.</span></div>`;
}

function ctCard(t: CtTrang): string {
  const m = t.moc;
  const coNhan = t.cho > 0;
  const daXong = t.nhan >= t.def.moc.length;
  const c = phamMau(t.mocIdx, t.def.moc.length);
  const curShow = coNhan || daXong ? m.can : Math.min(t.hien, m.can);
  const barVal = coNhan || daXong ? 1 : t.hien / Math.max(1, m.can);
  const barText = `${vnd(curShow)} / ${vnd(m.can)}${t.def.dv ? ' ' + t.def.dv : ''}`;
  const hieu = m.hieu ? NGOAI_TRANG[m.hieu] : null;
  const bacNhan = daXong ? 'Hoàn thành' : `Bậc ${t.mocIdx + 1}/${t.def.moc.length}`;

  const qua = `<div class="ct-thuong"><span class="ct-chip ngoc" title="${m.ngoc} ${DUYEN_NGOC.n}">${art(DUYEN_NGOC.ic, 1)}<b>+${m.ngoc}</b></span><span class="ct-chip">${tien(ctCoin(m.coin))}</span>${
    hieu ? `<span class="ct-hieu-nhan" style="--hc:${hieu.c}">${esc(hieu.n)}</span>` : ''
  }</div>`;

  const hanh = coNhan
    ? `<button type="button" class="s-nut son ct-nhan" data-do="nhan" data-arg="${t.def.id}">Nhận${t.cho > 1 ? ` (${t.cho})` : ''}</button>`
    : daXong
      ? '<span class="ct-trang ok">Đã nhận</span>'
      : '<span class="ct-trang">Chưa đạt</span>';

  return `<li class="ct-the${coNhan ? ' cho' : daXong ? ' xong' : ''}" style="--c:${c}" data-ct="${t.def.id}"><div class="ct-ic-cot"><span class="ct-ic">${art(t.def.ic, 1)}</span>${pips(t.dat, t.nhan, t.def.moc.length)}</div><div class="ct-than"><div class="ct-tieu"><b>${esc(t.def.n)}</b><span class="ct-phu">${bacNhan} · +${m.diem} điểm</span></div><p class="ct-mo">${esc(moTa(t))}</p>${bar(barVal, coNhan ? '#ffcf70' : daXong ? '#6ec468' : c, barText)}${qua}</div><div class="ct-hanh">${hanh}</div></li>`;
}

function right(): string {
  const t = ctTongHop();
  const g = t.nhom[nhom];
  const gDef = CT_NHOM[nhom];
  const tabs = CT_NHOM_IDS.map((id) => {
    const d = CT_NHOM[id];
    const s = t.nhom[id];
    return `<button type="button" class="s-nut ct-tab${id === nhom ? ' on' : ''}${s.choNhan ? ' cham' : ''}" data-do="nhom" data-arg="${id}" aria-pressed="${id === nhom}"><span>${esc(d.ngan)}</span><small>${s.datMoc}/${s.tongMoc}</small></button>`;
  }).join('');

  // sắp xếp: chờ nhận lên đầu, đang làm ở giữa, đã nhận xong hết xuống dưới
  const sorted = [...g.ds].sort((a, b) => {
    const ra = a.cho > 0 ? 0 : a.nhan >= a.def.moc.length ? 2 : 1;
    const rb = b.cho > 0 ? 0 : b.nhan >= b.def.moc.length ? 2 : 1;
    return ra - rb || b.tiLe - a.tiLe;
  });

  return `<h3>${esc(gDef.n)}<small>${g.datMoc}/${g.tongMoc} mốc · ${vnd(g.diem)} điểm</small></h3><div class="ct-nhom-hang">${tabs}</div><div class="s-cuon d-chi ct-ds-cuon" data-cuon="ctPhai"><ul class="ct-ds">${sorted.map(ctCard).join('')}</ul></div><div class="s-day ct-day-phai"><span>Thưởng Duyên Ngọc, linh thạch theo cảnh giới và danh hiệu; không tăng sức đánh.</span></div>`;
}

export const ctPage: BookPage = {
  tab: 'Công tích',
  title: 'Sổ công tích',
  sig: () => [nhom, ctVer()],
  left,
  right,
  tip: () => null,
  act(name, arg) {
    if (name === 'nhom' || name === 'nhay') {
      nhom = arg as CtNhomId;
      if (matchMedia('(max-width: 860px) and (orientation: portrait)').matches) {
        requestAnimationFrame(() => $('#sachPhai').scrollIntoView({ block: 'start', behavior: 'smooth' }));
      }
    } else if (name === 'nhan') {
      nhanCongTich(arg);
    } else if (name === 'bac') {
      nhanBacCt();
    } else if (name === 'het') {
      nhanHetCt();
    } else if (name === 'tu') {
      openBook('nt');
    }
  },
  open() {
    ctLamMoi();
    const t = ctTongHop(true);
    // mở thẳng nhóm đang có thưởng chờ nhận nếu nhóm hiện tại không có
    if (t.nhom[nhom].choNhan === 0) {
      nhom = CT_NHOM_IDS.find((id) => t.nhom[id].choNhan > 0) ?? nhom;
    }
  },
};
