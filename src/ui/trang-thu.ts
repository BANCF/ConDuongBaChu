// Trang Thú (phím I, T59, docs/87): tọa kỵ và linh thú, con nào cũng có hai đường: gom đủ duyên rồi ký khế ước, hoặc đổi Duyên Ngọc.
import { chonThu, coThu, doiDuoc, doiThu, duyenThu, kyDuoc, kyThu, mauThu } from '../core/thu-cuoi';
import { prog } from '../core/progress';
import { laLinh, nuoiCua } from '../core/than-thu';
import { build } from '../core/state';
import { pct1 } from '../core/trang-bi';
import { DUYEN_NGOC, NT_PHAM } from '../data/ngoai-trang';
import { REGIONS } from '../data/regions';
import { THU, THU_DUYEN, THU_KY_IDS, THU_LINH_IDS, THU_PHUC, type LinhId, type ThuId } from '../data/thu-cuoi';
import type { BookPage } from './sach';
import { openBook } from './sach';
import { art, bar, esc, tien, vnd } from './sach-mon';
import { chieuThu, nuoiAct, nuoiHtml, quenVua, vuaNuoi } from './the-nuoi-thu';
import { dongBoThu } from './thu-ve-the';

let xem: ThuId = 'o_van';
let huong = 1;
let chay = true;
/** đang mở bảng bồi dưỡng thay cho danh sách khế ước */
let nuoi = false;

const datTen = (id: ThuId): string => (THU[id].dat ? REGIONS[THU[id].dat!].dl : 'mọi đại lục');

/** Công năng viết thành câu */
function nang(id: ThuId): string {
  const d = THU[id];
  if (d.phuc) {
    return THU_PHUC[d.phuc[0]].replace('{v}', pct1(d.phuc[1]).replace('%', ''));
  }
  return `Cưỡi thì chạy nhanh hơn ${pct1(d.toc ?? 0)}. Vào trận thì tự xuống, yên rồi tự lên.`;
}

function nutChinh(id: ThuId): string {
  const d = THU[id];
  const dung = prog.thu.ky === id || prog.thu.linh === id;
  if (coThu(id)) {
    return `<button type="button" class="s-nut${dung ? '' : ' son'}" data-do="chon" data-arg="${id}">${
      dung ? 'Cho nghỉ' : d.loai == 'ky' ? 'Cưỡi' : 'Cho theo'
    }</button>${laLinh(id) && !nuoi ? '<button type="button" class="s-nut" data-do="nuoi">Bồi dưỡng</button>' : ''}`;
  }
  if (d.nap) {
    return '<div class="thu-duong"><small>Độc quyền nạp</small><button type="button" class="s-nut" disabled>Cửa nạp chưa mở</button></div>';
  }
  const n = duyenThu(id);
  const du = n >= d.can;
  return `<div class="thu-duong"><small>Hạ yêu thú ở ${esc(datTen(id))} để gom duyên</small>${bar(n / d.can, mauThu(id), `Duyên ${vnd(n)}/${vnd(d.can)}`)}<button type="button" class="s-nut${
    kyDuoc(id) ? ' son' : ''
  }" data-do="ky" data-arg="${id}"${kyDuoc(id) ? '' : ' disabled'}>Ký khế ước ${tien(d.le)}</button>${
    du && !kyDuoc(id) ? '<small class="xau">Chưa đủ linh thạch làm lễ</small>' : ''
  }</div><div class="thu-duong"><small>Hoặc đổi ngay bằng ${DUYEN_NGOC.n}</small><button type="button" class="s-nut${doiDuoc(id) ? ' son' : ''}" data-do="doi" data-arg="${id}"${
    doiDuoc(id) ? '' : ' disabled'
  } aria-label="Đổi bằng ${DUYEN_NGOC.n}: ${d.gia}"><span class="q-gia">${art(DUYEN_NGOC.ic, 1)}${vnd(d.gia)}</span></button></div>`;
}

function left(): string {
  const d = THU[xem];
  const ph = NT_PHAM[d.ph];
  dongBoThu({ id: xem, huong, chay });
  return `<div class="q-dau"><span class="q-ngoc">${art(DUYEN_NGOC.ic, 1)}<b>${vnd(prog.pl.ngoc)}</b> ${DUYEN_NGOC.n}</span><button type="button" class="s-nut" data-do="pl">Phúc lợi</button></div>
<div class="nt-san nt-san-dem"><canvas class="nt-cv thu-san" width="640" height="500"></canvas><div class="nt-ten"><small style="color:${ph.c}">${ph.n}</small><b>${esc(d.n)}</b></div><div class="nt-nut-san"><button type="button" class="s-nut nt-chay${
    chay ? ' on' : ''
  }" data-do="chay" aria-pressed="${chay}">${chay ? 'Đứng lại' : 'Chạy'}</button><button type="button" class="s-nut nt-xoay" data-do="xoay">Xoay</button></div></div>
<div class="thu-ke s-cuon" data-cuon="thuK"><p>${esc(d.d)}</p><p class="thu-nang">${esc(nang(xem))}</p>${
    laLinh(xem) && !nuoi ? `<p>${esc(chieuThu(xem))}</p>` : ''
  }${nutChinh(xem)}</div>`;
}

function the(id: ThuId): string {
  const d = THU[id];
  const co = coThu(id);
  const dung = prog.thu.ky === id || prog.thu.linh === id;
  const ph = NT_PHAM[d.ph];
  const n = duyenThu(id);
  const chu = dung
    ? d.loai == 'ky'
      ? 'Đang cưỡi'
      : `Đang theo, cấp ${nuoiCua(id as LinhId).cap}`
    : co
      ? 'Đã ký khế ước'
      : d.nap
        ? 'Độc quyền nạp'
        : n >= d.can
          ? 'Chờ ký khế ước'
          : `Duyên ${vnd(n)}/${vnd(d.can)}`;
  return `<li class="nt-the thu-the${d.ph >= 4 ? ' bac4' : d.ph === 3 ? ' bac3' : ''}${dung ? ' on' : ''}${xem === id ? ' thu' : ''}${co ? '' : ' chuaco'}" style="--c:${ph.c}"><button type="button" class="nt-xem" data-do="xem" data-arg="${id}" aria-pressed="${xem === id}"><span class="nt-anh"><canvas class="nt-o-cv thu-cv" width="248" height="208" data-thu="${id}"></canvas><i class="nt-bac">${ph.n}</i></span><b>${esc(d.n)}</b><span class="thu-tt">${chu}</span></button></li>`;
}

function right(): string {
  if (nuoi && laLinh(xem) && coThu(xem)) {
    return nuoiHtml(xem);
  }
  const n = prog.thu.co.length;
  return `<h3>Khế ước<small>${n}/${THU_KY_IDS.length + THU_LINH_IDS.length} con</small></h3><div class="s-cuon d-chi" data-cuon="thuL"><h4 class="g-vung">Tọa kỵ</h4><ul class="nt-luoi thu-luoi">${THU_KY_IDS.map(the).join('')}</ul><h4 class="g-vung">Linh thú theo người</h4><ul class="nt-luoi thu-luoi">${THU_LINH_IDS.map(the).join('')}</ul></div><div class="s-day"><span>Hạ một con được ${THU_DUYEN.diem.thuong} duyên, tinh anh ${THU_DUYEN.diem.tinhAnh}, trùm ${THU_DUYEN.diem.trum}. Linh thú theo ai thì đánh cùng người đó.</span></div>`;
}

export const thuPage: BookPage = {
  tab: 'Thú',
  title: 'Tọa kỵ, linh thú',
  key: 'I',
  sig: () => [
    xem,
    huong,
    chay,
    nuoi,
    vuaNuoi(),
    prog.thu,
    prog.junk,
    prog.mat.tinhThach,
    prog.realm,
    prog.stage,
    prog.pl.ngoc,
    prog.coin,
    build.look,
  ],
  left,
  right,
  tip: () => null,
  act(name, arg) {
    const id = arg as ThuId;
    if (name === 'xem') {
      xem = id;
      quenVua();
    } else if (name === 'nuoi' || name === 'khe') {
      nuoi = name === 'nuoi';
      quenVua();
    } else if (laLinh(xem) && nuoiAct(xem, name, arg)) {
      return;
    } else if (name === 'chon') {
      chonThu(id);
    } else if (name === 'ky') {
      kyThu(id);
    } else if (name === 'doi') {
      doiThu(id);
    } else if (name === 'xoay') {
      huong = (huong + 1) % 3;
    } else if (name === 'chay') {
      chay = !chay;
    } else if (name === 'pl') {
      openBook('pl');
    }
  },
  open() {
    xem = prog.thu.ky ?? prog.thu.linh ?? 'o_van';
    huong = 1;
    chay = true;
    nuoi = false;
    quenVua();
  },
};
