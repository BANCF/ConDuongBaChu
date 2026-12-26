// Trang Phúc lợi (phím N, T41, docs/47): điểm danh, nhật khóa, kỳ ngộ theo giờ, lễ theo mùa, quà lên cảnh giới.
import { $ } from '../core/env';
import { DAY, clockText, dayOf, dayStart, dayText, hourText, monthOf, nextWeek, now } from '../core/gio';
import { goKyNgo, knDeny, knPlaceName } from '../core/ky-ngo';
import { isOpen, isTaken, luotList } from '../core/ky-ngo-lich';
import { canTrade, doiLeft, leNext, leNow, mocState, takeMoc, tradeLe } from '../core/le-hoi';
import { hasNt } from '../core/ngoai-trang';
import { dayAt, dayDone, syncDay } from '../core/nhat-khoa';
import {
  canCheckIn,
  checkCount,
  checkIn,
  dayChest,
  dayPoints,
  kyGift,
  kyGiftName,
  kyWaiting,
  monthChest,
  openDayChest,
  openMonthChest,
  plWaiting,
  quaList,
  takeKyGift,
  type PlMuc,
  type RuongTrang,
} from '../core/phuc-loi';
import { prog } from '../core/progress';
import { syncThap } from '../core/thap';
import { demPhuc, phucDef } from '../core/thap-phuc';
import { tangOf } from '../core/thap-tang';
import { walkDeny, walkToGate } from '../core/tu-di';
import { syncVq, vqBaoKy } from '../core/vong-quay';
import { continentOf, landRegion, world } from '../core/world';
import { KN_NGOC, KN_QUA, KY_NGO } from '../data/ky-ngo';
import { LE_DOI, LE_MOC } from '../data/le-hoi';
import { DUYEN_NGOC, NGOAI_TRANG } from '../data/ngoai-trang';
import {
  BAY_NGAY,
  DIEM_DANH,
  DIEM_DANH_RUONG,
  DIEM_DANH_SO,
  NHAT_KHOA,
  NHAT_KHOA_RUONG,
  type NgayId,
  type Qua,
} from '../data/phuc-loi';
import { QUAI } from '../data/quai';
import { AI, THAP_DINH, THAP_MOC, THAP_NT, THAP_QUA } from '../data/van-tam-thap';
import { art, bar, esc, vnd } from './sach-mon';
import { closeBook, openBook, type BookPage } from './sach';
import { vqAct, vqHtml, vqResetUi, vqSpinning, vqSub, vqTip, vqUiSig } from './vong-quay';

let muc: PlMuc = 'dd';

/** Gói quà bày thành từng món nhỏ */
const chips = (q: Qua, cls = '') =>
  `<span class="q-goi ${cls}">${quaList(q)
    .map(
      (m) =>
        `<span class="q-mon" style="--c:${m.c}" title="${esc(m.so ? `${m.so} ${m.n}` : m.n)}">${art(m.ic, 1)}<b>${esc(m.so || m.n)}</b></span>`,
    )
    .join('')}</span>`;
const names = (q: Qua) =>
  quaList(q)
    .map((m) => (m.so ? `${m.so} ${m.n.toLowerCase()}` : m.n))
    .join(', ');

const chestBtn = (st: RuongTrang, act: string, i: number, ten: string, q: Qua) =>
  `<button type="button" class="q-ruong ${st}" data-do="${act}" data-arg="${i}"${st == 'mo' ? '' : ' disabled'} title="${esc(names(q))}" aria-label="${esc(`${ten}: ${names(q)}`)}">${art('p/vchest', 1)}<b>${ten}</b><small>${st == 'roi' ? 'Đã mở' : st == 'mo' ? 'Mở' : 'Chưa đủ'}</small></button>`;

const ngocNow = () => `<span class="q-ngoc">${art(DUYEN_NGOC.ic, 1)}<b>${vnd(prog.pl.ngoc)}</b> ${DUYEN_NGOC.n}</span>`;

// ===== Danh sách bên trái =====

const MUC: [PlMuc, string, string, () => string][] = [
  ['dd', 'Điểm danh', 'i/scroll', () => (canCheckIn() ? 'Hôm nay chưa điểm danh' : `Đã ${checkCount()} lần trong tháng`)],
  ['vq', 'Vòng quay', 'i/bagua', vqSub],
  ['khoa', 'Nhật khóa', 'i/jade', () => `${dayPoints()} điểm hôm nay`],
  [
    'kn',
    'Kỳ ngộ',
    'i/compass',
    () => {
      const l = luotList(1)[0];
      return isOpen(l)
        ? `${KY_NGO[l.id].n} ${isTaken(l) ? 'đã dự' : `còn ${clockText(l.den - now())}`}`
        : `${KY_NGO[l.id].n} sau ${clockText(l.tu - now())}`;
    },
  ],
  [
    'le',
    'Lễ hội',
    'i/lotuslamp',
    () => {
      const l = leNow();
      const n = leNext();
      return l ? `${l.def.n}, còn ${clockText(l.dong - now())}` : n ? `${n.def.n} từ ${dayText(n.tu)}` : 'Chưa có lễ';
    },
  ],
  [
    'thap',
    'Vấn Tâm Tháp',
    'i/guong',
    () =>
      prog.realm < 2 ? 'Mở từ Trúc Cơ' : prog.thap.tang ? `Tuần này đã ghi mốc tầng ${prog.thap.tang}` : 'Tuần này chưa leo',
  ],
  ['ky', 'Quà tiến cảnh', 'i/pagoda', () => (kyWaiting() ? `${kyWaiting()} phần đang chờ` : 'Lên kỳ là có quà')],
];

function left(): string {
  const rows = MUC.map(
    ([id, ten, ic, sub]) =>
      `<button type="button" class="q-muc${id == muc ? ' on' : ''}${plWaiting(id) ? ' cham' : ''}" data-do="muc" data-arg="${id}" aria-pressed="${id == muc}">${art(id == 'le' ? (leNow()?.def.vat.ic ?? ic) : ic, 1)}<span><b>${ten}</b><small>${esc(sub())}</small></span></button>`,
  ).join('');
  return `<div class="q-dau">${ngocNow()}<button type="button" class="s-nut" data-do="tu">Ngoại trang</button></div><div class="s-cuon d-cuon" data-cuon="pl">${rows}</div><div class="s-day"><span>${DUYEN_NGOC.n} chỉ có được khi chơi, không bán bằng tiền.</span></div>`;
}

// ===== Từng mục bên phải =====

function checkInHtml(): string {
  const n = checkCount();
  const ready = canCheckIn();
  const cells = DIEM_DANH.map((q, i) => {
    const m = quaList(q)[0];
    const st = i < n ? 'roi' : i == n && ready ? 'nay' : '';
    return `<li class="q-o ${st}" style="--c:${m.c}" title="${esc(names(q))}"><em>${i + 1}</em>${art(m.ic, 1)}<b>${st == 'roi' ? '✓' : esc(m.so.split(' ').slice(0, 2).join(' '))}</b></li>`;
  }).join('');
  const bay = prog.pl.bay;
  const first =
    bay < BAY_NGAY.length
      ? `<h4 class="g-vung">Quà nhập giới, ngày ${bay + 1} trên ${BAY_NGAY.length} (nhận cùng lúc điểm danh)</h4>${chips(BAY_NGAY[bay], 'to')}`
      : '';
  return `<h3>Điểm danh tháng ${monthOf(dayOf()) % 100}<small>${n}/${DIEM_DANH_SO} lần</small></h3><div class="s-cuon d-chi" data-cuon="plChi">${first}<ul class="q-lich">${cells}</ul><div class="q-hang">${DIEM_DANH_RUONG.map(
    (r, i) => chestBtn(monthChest(i), 'ruong', i, `${r.n} lần`, r.qua),
  ).join(
    '',
  )}</div><p class="s-ghi trai">Tính theo số lần trong tháng, nghỉ một hôm không mất gì.</p></div><div class="s-day giua"><button type="button" class="s-nut son" data-do="diem"${ready ? '' : ' disabled'}>${
    ready ? 'Điểm danh hôm nay' : `Lần sau: ${clockText(dayStart(dayOf()) + DAY - now())} nữa`
  }</button></div>`;
}

function dayHtml(): string {
  const p = dayPoints();
  const top = NHAT_KHOA_RUONG[NHAT_KHOA_RUONG.length - 1].n;
  const rows = (Object.keys(NHAT_KHOA) as NgayId[])
    .map((k) => {
      const d = NHAT_KHOA[k];
      return `<li class="q-viec${dayDone(k) ? ' ok' : ''}"><span><b>${esc(d.n)}</b>${bar(dayAt(k) / d.so, dayDone(k) ? '#4f8a3a' : '#c9862c', `${dayAt(k)}/${d.so}`)}</span><em>${d.diem} điểm</em></li>`;
    })
    .join('');
  return `<h3>Nhật khóa<small>${dayText(dayOf())}</small></h3><div class="s-cuon d-chi" data-cuon="plChi">${bar(p / top, '#a52c1c', `${p} điểm`)}<div class="q-hang ba">${NHAT_KHOA_RUONG.map(
    (r, i) => chestBtn(dayChest(i), 'hop', i, `${r.n} điểm`, r.qua),
  ).join(
    '',
  )}</div><ul class="m-ds q-ds">${rows}</ul></div><div class="s-day"><span>Làm việc nào cũng được, đủ điểm là mở rương. Sổ mới sau ${clockText(dayStart(dayOf()) + DAY - now())}.</span></div>`;
}

function eventHtml(): string {
  const list = luotList(6);
  const l = list[0];
  const K = KY_NGO[l.id];
  const mo = isOpen(l);
  const xong = isTaken(l);
  const why = mo && !xong ? knDeny(l) : null;
  const rows = list
    .slice(1)
    .map(
      (x) =>
        `<li class="q-gio" style="--c:${KY_NGO[x.id].c}"><b>${hourText(x.tu)}</b><span>${KY_NGO[x.id].n}<small>${esc(knPlaceName(x))}</small></span><em>sau ${clockText(x.tu - now())}</em></li>`,
    )
    .join('');
  const ngoc = prog.pl.knNgay < KN_NGOC.lan ? KN_NGOC.n : 0;
  const qua = { ...KN_QUA, ngoc, ...(l.id == 'vuong' ? { hoPhu: 1 } : {}) };
  return `<h3>${K.n}<small>${hourText(l.tu)} tới ${hourText(l.den)}</small></h3><div class="s-cuon d-chi" data-cuon="plChi"><p class="q-noi">${esc(knPlaceName(l))}<b>${
    xong ? 'Đã dự' : mo ? `Đang mở, còn ${clockText(l.den - now())}` : `Mở sau ${clockText(l.tu - now())}`
  }</b></p><p class="g-chu">${esc(K.chu)}</p>${chips(qua, 'to')}<p class="s-ghi trai">${
    ngoc
      ? `Còn ${KN_NGOC.lan - prog.pl.knNgay} lần có ${DUYEN_NGOC.n} hôm nay.`
      : `Hôm nay đã nhận đủ ${DUYEN_NGOC.n}, các phần khác vẫn có.`
  } Đã dự ${prog.pl.knTong} lần, hạ ${prog.pl.vuong} Thú Vương.</p><h4 class="g-vung">Lượt sau ở đại lục này</h4><ul class="q-lichgio">${rows}</ul></div><div class="s-day giua">${
    why ? `<span>${esc(why)}</span>` : ''
  }<button type="button" class="s-nut son" data-do="toi"${mo && !xong && !why ? '' : ' disabled'}>Đi tới</button></div>`;
}

function feastHtml(): string {
  const l = leNow();
  if (!l) {
    const n = leNext();
    return n
      ? `<h3>${n.def.n}<small>${dayText(n.tu)} tới ${dayText(n.den)}</small></h3><div class="s-cuon d-chi" data-cuon="plChi"><p class="g-chu">${esc(n.def.chu)}</p><p class="q-noi">Chưa mở<b>Còn ${clockText(n.mo - now())}</b></p></div>`
      : '<p class="s-trong">Chưa có lễ nào sắp tới.</p>';
  }
  const v = l.def.vat;
  const s = prog.pl.le ?? { co: 0, tong: 0, moc: 0, doi: {} };
  const cost = (n: number) => `<span class="q-gia">${art(v.ic, 1)}${n}</span>`;
  const row = (id: string, body: string, gia: number, more: string) =>
    `<li class="q-doi"><div>${body}<small>${more}</small></div><button type="button" class="s-nut${canTrade(id) ? ' son' : ''}" data-do="doi" data-arg="${id}"${canTrade(id) ? '' : ' disabled'} aria-label="Đổi lấy bằng ${gia} ${v.n}">${cost(gia)}</button></li>`;
  const own = l.def.rieng
    .map(([id, gia]) =>
      row(id, `<b>${esc(NGOAI_TRANG[id].n)}</b>`, gia, hasNt(id) ? 'Đã có trong tủ' : `Ngoại trang. ${esc(NGOAI_TRANG[id].d)}`),
    )
    .join('');
  const rest = LE_DOI.map((d) => row(d.id, chips(d.qua), d.gia, `Còn ${doiLeft(d.id)} lần`)).join('');
  return `<h3>${l.def.n}<small>còn ${clockText(l.dong - now())}</small></h3><div class="s-cuon d-chi" data-cuon="plChi"><p class="g-chu">${esc(l.def.chu)}</p><p class="q-noi"><span class="q-gia">${art(v.ic, 1)}Đang có ${vnd(s.co)} ${v.n}</span><b>Đã gom ${vnd(s.tong)}</b></p><div class="q-hang nam">${LE_MOC.map(
    (m, i) => chestBtn(mocState(i), 'moc', i, String(m.n), { ...m.qua, ...(i == LE_MOC.length - 1 ? { nt: l.def.hieu } : {}) }),
  ).join(
    '',
  )}</div><h4 class="g-vung">Quầy đổi</h4><ul class="m-ds">${own}${rest}</ul><p class="s-ghi trai">Yêu thú, tinh anh, trùm, kỳ ngộ và rương nhật khóa đều có ${v.n}. Hết lễ, phần dư tự đổi thành ${DUYEN_NGOC.n}, và ngoại trang của lễ sẽ bày ở Vân Cẩm Các.</p></div>`;
}

function giftHtml(): string {
  const w = kyWaiting();
  const next = prog.pl.ky + 1;
  const rows = [0, 1, 2, 3, 4]
    .map((i) => next + i)
    .filter((k) => k <= 31)
    .map(
      (k, i) =>
        `<li class="q-ky${i < w ? ' ok' : ''}"><b>${esc(kyGiftName(k))}</b>${chips(kyGift(k))}<em>${i < w ? 'Nhận được' : 'Chưa tới'}</em></li>`,
    )
    .join('');
  return `<h3>Quà tiến cảnh<small>${w ? `${w} phần chờ nhận` : 'mỗi kỳ một phần'}</small></h3><div class="s-cuon d-chi" data-cuon="plChi"><p class="g-chu">Mỗi lần lên một kỳ có một phần quà, bước vào cảnh giới lớn mới thì phần quà to hơn. Không có hạn, lúc nào nhận cũng được.</p><ul class="m-ds">${rows}</ul></div><div class="s-day giua"><button type="button" class="s-nut son" data-do="ky"${w ? '' : ' disabled'}>${w ? `Nhận quà ${esc(kyGiftName(next))}` : 'Lên kỳ để nhận'}</button></div>`;
}

const cityHere = () => continentOf(landRegion()).city;

function towerHtml(): string {
  const s = prog.thap;
  const moc = THAP_QUA.map((q, i) => {
    const roi = !!(s.ruong & (1 << i));
    const nt = THAP_NT[q.tang];
    return `<li class="${roi ? 'ok' : ''}"><b>Tầng ${q.tang}</b>${chips({ ...q.qua, ...(nt && !hasNt(nt) ? { nt } : {}) })}<em>${roi ? 'Đã nhận' : s.tang >= q.tang ? 'Đã qua' : 'Chưa tới'}</em></li>`;
  }).join('');
  const tang = Array.from({ length: THAP_MOC }, (_, i) => tangOf(s.tuan, s.tang + 1 + i))
    .map(
      (t) =>
        `<li style="--c:${AI[t.ai].c}" title="${esc(AI[t.ai].chu)}">${t.so}. ${esc(t.chua ? QUAI[t.chua].name : AI[t.ai].n)}</li>`,
    )
    .join('');
  const phuc = Object.entries(s.phuc)
    .map(([id, n]) => `${phucDef(id)!.n}${n > 1 ? ` ×${n}` : ''}`)
    .join(', ');
  const city = cityHere();
  const why = prog.realm < 2 ? 'Tháp mở cho người từ Trúc Cơ' : !city ? 'Đại lục này không có tháp' : walkDeny(city);
  return `<h3>Vấn Tâm Tháp<small>${now() ? `đổi tầng sau ${clockText(nextWeek() - now())}` : ''}</small></h3><div class="s-cuon d-chi" data-cuon="plChi"><p class="g-chu">Bóng trong tháp do lòng người leo dựng nên, mạnh đúng bằng người ấy. Qua mỗi tầng chọn một phúc, năm tầng ghi một mốc. Sang tuần thì tầng, phúc và quà làm mới.</p>${bar(Math.min(1, s.tang / THAP_DINH), '#6a58a8', `Mốc tuần này: tầng ${s.tang}`)}<p class="s-ghi trai">Cao nhất từ trước tới nay: tầng ${s.cao}.${phuc ? ` Đang giữ ${demPhuc(s.phuc)} phúc: ${esc(phuc)}.` : ''}</p><h4 class="g-vung">Năm tầng kế tiếp</h4><ul class="t-ai">${tang}</ul><h4 class="g-vung">Quà lần đầu qua mốc trong tuần</h4><ul class="t-moc">${moc}</ul></div><div class="s-day giua">${why ? `<span>${esc(why)}</span>` : ''}<button type="button" class="s-nut son" data-do="thap"${why ? ' disabled' : ''}>Đi tới tháp</button></div>`;
}

const RIGHT: Record<PlMuc, () => string> = {
  dd: checkInHtml,
  vq: vqHtml,
  khoa: dayHtml,
  kn: eventHtml,
  le: feastHtml,
  ky: giftHtml,
  thap: towerHtml,
};

export const giftPage: BookPage = {
  tab: 'Phúc lợi',
  title: 'Phúc lợi',
  key: 'N',
  // có đồng hồ đếm ngược nên mỗi giây vẽ lại một lần; riêng khi kim vòng quay đang xoay thì giữ yên khung
  sig: () =>
    vqSpinning()
      ? ['vq-quay']
      : [
          muc,
          Math.floor(now() / 1000),
          prog.pl,
          prog.vq,
          vqUiSig(),
          prog.thap,
          prog.nt.co.length,
          prog.realm,
          prog.stage,
          world.zone?.id,
        ],
  left,
  right: () => RIGHT[muc](),
  tip: (k) => vqTip(k),
  act(name, arg) {
    if (name == 'muc') {
      vqResetUi();
      muc = arg as PlMuc;
      if (muc == 'vq') {
        syncVq();
      }
      // điện thoại dọc xếp hai trang chồng nhau: chọn mục xong thì đưa phần nội dung vào tầm mắt
      if (matchMedia('(max-width: 860px) and (orientation: portrait)').matches) {
        requestAnimationFrame(() => $('#sachPhai').scrollIntoView({ block: 'start', behavior: 'smooth' }));
      }
    } else if (name.startsWith('vq-')) {
      vqAct(name);
    } else if (name == 'diem') {
      checkIn();
    } else if (name == 'ruong') {
      openMonthChest(+arg);
    } else if (name == 'hop') {
      openDayChest(+arg);
    } else if (name == 'moc') {
      takeMoc(+arg);
    } else if (name == 'doi') {
      tradeLe(arg);
    } else if (name == 'ky') {
      takeKyGift();
    } else if (name == 'toi') {
      if (goKyNgo(luotList(1)[0])) {
        closeBook();
      }
    } else if (name == 'tu') {
      openBook('nt');
    } else if (name == 'thap') {
      const city = cityHere();
      if (city && walkToGate(city, 'van_tam', 'Vấn Tâm Tháp')) {
        closeBook();
      }
    }
  },
  open() {
    syncDay();
    syncThap();
    syncVq();
    vqBaoKy();
    vqResetUi();
    // mở đúng chỗ đang có quà; không có thì vào kỳ ngộ nếu đang mở
    muc = (['dd', 'vq', 'khoa', 'ky', 'le'] as PlMuc[]).find(plWaiting) ?? (isOpen(luotList(1)[0]) ? 'kn' : 'dd');
  },
};
