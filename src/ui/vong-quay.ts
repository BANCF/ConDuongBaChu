// Giao diện Vòng quay cơ duyên trong trang Phúc lợi (T57, docs/64): đĩa đồng sáu ô, kim quay 2,6 giây, thẻ món và thẻ nhận thưởng.
import { playSound } from '../core/audio';
import { $, reducedMotion } from '../core/env';
import { clockText, dayText, now } from '../core/gio';
import { shortNum } from '../core/math';
import { phamOf } from '../core/pham-cap';
import { quaList } from '../core/phuc-loi';
import { prog, type GearItem } from '../core/progress';
import { isCommon } from '../core/rules';
import { build } from '../core/state';
import { slotsFor } from '../core/trang-bi';
import {
  syncVq,
  vqDaBiet,
  vqDaLay,
  vqDeny,
  vqGia,
  vqKy,
  vqMienCo,
  vqMonMau,
  vqMonTen,
  vqQuay,
  vqTiLeTuTrongSo,
  vqTrongSo,
  type VqKetQua,
  type VqKyInfo,
  type VqO,
} from '../core/vong-quay';
import { ARTS } from '../data/cong-phap';
import { DUYEN_NGOC } from '../data/ngoai-trang';
import { GEAR } from '../data/trang-bi';
import { VQ_BU_NGOC, VQ_KY, VQ_MIEN_MAX, VQ_MOC, type VqMon } from '../data/vong-quay';
import type { WeaponId } from '../types';
import { renderBook } from './sach';
import { art, artCover, artTip, esc, gearTip, skillCover, skillTip, thingTip, vnd, type Tip } from './sach-mon';

const SPIN_MS = 2600;
const SECTOR_DEG = 60;
const DEG = Math.PI / 180;

interface SpinState {
  from: number;
  to: number;
  angle: number;
  start: number;
  lastSector: number;
  kq: VqKetQua;
  raf: number;
}

let spin: SpinState | null = null;
let shown: VqKetQua | null = null;
let restAngle = 0;

const isReduced = (): boolean =>
  reducedMotion || (typeof matchMedia == 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches);

export const vqSpinning = (): boolean => spin !== null;
export const vqUiSig = () => [spin ? 1 : 0, shown ? `${shown.idx}:${shown.buNgoc}` : '', Math.round(restAngle)];

/** Hủy hoạt ảnh khi rời trang hoặc đổi mục (kết quả đã lưu vào tiến độ ngay lúc bấm) */
export function vqResetUi(): void {
  if (spin) {
    cancelAnimationFrame(spin.raf);
    restAngle = spin.kq.idx * SECTOR_DEG;
    spin = null;
  }
  shown = null;
}

/** Dòng phụ bên danh sách trái của trang Phúc lợi */
export function vqSub(): string {
  const k = vqKy();
  if (!k) {
    return `Mở từ ${dayText(VQ_MOC)}`;
  }
  const lay = vqDaLay().length;
  if (lay >= 6) {
    return `Đã đủ 6/6, chờ kỳ sau`;
  }
  const mien = vqMienCo();
  return mien > 0 ? `Còn ${mien} lượt miễn phí` : `${k.ten}, còn ${clockText(k.dong - now())}`;
}

/** Biểu tượng của một món hiếm */
function monIcon(m: VqMon): string {
  if (m.loai == 'gear') {
    return GEAR[m.id]?.ic ?? 'i/qua';
  }
  if (m.loai == 'art') {
    return artCover(m.id);
  }
  return skillCover(m.id);
}

/** Hình và số lượng ngắn gọn cho một ô trên đĩa */
function cellVisual(o: VqO): { ic: string; so: string; c: string } {
  if (o.mon) {
    return {
      ic: monIcon(o.mon),
      so: vqDaBiet(o.mon) ? `${VQ_BU_NGOC}` : '×1',
      c: vqMonMau(o.mon),
    };
  }
  const list = quaList(o.qua!);
  const first = list[0];
  const so =
    o.qua!.coin && list.length == 1
      ? shortNum(o.qua!.coin * 2 ** (prog.realm - 1))
      : list.length > 1
        ? list.map((m) => m.so.split(' ')[0]).join('+')
        : first.so.split(' ')[0];
  return { ic: first.ic, so, c: first.c };
}

/** Tỉ lệ dạng một chữ số lẻ tiếng Việt: "22,7%" */
const pctText = (p: number): string => (p * 100).toFixed(1).replace('.', ',') + '%';

/** Đường vẽ một quạt 60° trên SVG 300x300 (tâm 150, 150) */
function wedgePath(idx: number, rOut: number, rIn: number): string {
  const a0 = (idx * SECTOR_DEG - 120) * DEG;
  const a1 = (idx * SECTOR_DEG - 60) * DEG;
  const x0 = (150 + rOut * Math.cos(a0)).toFixed(2);
  const y0 = (150 + rOut * Math.sin(a0)).toFixed(2);
  const x1 = (150 + rOut * Math.cos(a1)).toFixed(2);
  const y1 = (150 + rOut * Math.sin(a1)).toFixed(2);
  const x2 = (150 + rIn * Math.cos(a1)).toFixed(2);
  const y2 = (150 + rIn * Math.sin(a1)).toFixed(2);
  const x3 = (150 + rIn * Math.cos(a0)).toFixed(2);
  const y3 = (150 + rIn * Math.sin(a0)).toFixed(2);
  return `M${x0},${y0} A${rOut},${rOut} 0 0,1 ${x1},${y1} L${x2},${y2} A${rIn},${rIn} 0 0,0 ${x3},${y3} Z`;
}

/** Vẽ nền đĩa đồng cổ và sáu quạt bằng SVG thuần */
function wheelSvg(k: VqKyInfo, daLay: readonly number[]): string {
  const wedges = k.o
    .map((o) => {
      const taken = daLay.includes(o.idx);
      const fill = taken ? '#18131a' : o.hiem ? 'url(#vqHiemGrad)' : o.idx % 2 ? '#261d2b' : '#1e1624';
      const stroke = taken ? '#473626' : o.hiem ? '#f3cb6c' : '#8b683b';
      const sw = o.hiem && !taken ? '2.4' : '1.4';
      return `<path d="${wedgePath(o.idx, 134, 34)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
    })
    .join('');

  const studs = Array.from({ length: 12 }, (_, i) => {
    const a = (i * 30 - 90) * DEG;
    const cx = (150 + 141.5 * Math.cos(a)).toFixed(1);
    const cy = (150 + 141.5 * Math.sin(a)).toFixed(1);
    const r = i % 2 == 0 ? 3.2 : 2;
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${i % 2 == 0 ? '#f6d88b' : '#c69952'}" stroke="#3b2312" stroke-width="1"/>`;
  }).join('');

  const rays = Array.from({ length: 6 }, (_, i) => {
    const a = (i * 60 - 120) * DEG;
    const x1 = (150 + 34 * Math.cos(a)).toFixed(1);
    const y1 = (150 + 34 * Math.sin(a)).toFixed(1);
    const x2 = (150 + 134 * Math.cos(a)).toFixed(1);
    const y2 = (150 + 134 * Math.sin(a)).toFixed(1);
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#b98f4d" stroke-width="1.6"/>`;
  }).join('');

  return `<svg class="vq-nen" viewBox="0 0 300 300" aria-hidden="true">
    <defs>
      <linearGradient id="vqDongGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#8b6230"/>
        <stop offset="28%" stop-color="#e5c176"/>
        <stop offset="52%" stop-color="#764e24"/>
        <stop offset="78%" stop-color="#efd18b"/>
        <stop offset="100%" stop-color="#5d3c1a"/>
      </linearGradient>
      <radialGradient id="vqHiemGrad" cx="50%" cy="50%" r="55%">
        <stop offset="0%" stop-color="#8c3419"/>
        <stop offset="60%" stop-color="#5b1e14"/>
        <stop offset="100%" stop-color="#351212"/>
      </radialGradient>
    </defs>
    <circle cx="150" cy="150" r="148" fill="#23140c"/>
    <circle cx="150" cy="150" r="146" fill="url(#vqDongGrad)" stroke="#23140c" stroke-width="2"/>
    <circle cx="150" cy="150" r="136" fill="#17111a" stroke="#3a2313" stroke-width="2"/>
    ${wedges}
    ${rays}
    <circle cx="150" cy="150" r="134" fill="none" stroke="#e4bf74" stroke-width="1.8"/>
    <circle cx="150" cy="150" r="35" fill="#1d141c" stroke="#d9ae62" stroke-width="2.2"/>
    ${studs}
  </svg>`;
}

/** Kim la bàn vàng đồng ở tâm đĩa, mũi hướng lên 12 giờ khi góc = 0 */
function pointerSvg(angle: number): string {
  return `<div class="vq-kim" style="transform:rotate(${angle.toFixed(2)}deg)" aria-hidden="true">
    <svg viewBox="0 0 120 120">
      <defs>
        <linearGradient id="vqKimGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#a8742b"/>
          <stop offset="50%" stop-color="#fff0bc"/>
          <stop offset="100%" stop-color="#9e6b24"/>
        </linearGradient>
      </defs>
      <polygon points="60,8 69,56 60,48 51,56" fill="url(#vqKimGrad)" stroke="#24130b" stroke-width="2.2" stroke-linejoin="round"/>
      <polygon points="60,14 64,49 60,45" fill="#fff8dc" opacity="0.6"/>
      <circle cx="60" cy="60" r="17" fill="#3a2212" stroke="#f0cd7e" stroke-width="2.5"/>
      <circle cx="60" cy="60" r="11" fill="#8b2517" stroke="#e6bc69" stroke-width="1.5"/>
      <circle cx="60" cy="60" r="4" fill="#ffe7a6"/>
    </svg>
  </div>`;
}

/** Thẻ "Nhận được" hiện ngay trên đĩa sau khi kim dừng */
function resultCard(kq: VqKetQua): string {
  const vis = cellVisual(kq.o);
  const sub = kq.buNgoc
    ? `Đã biết món này, đổi thành ${VQ_BU_NGOC} ${DUYEN_NGOC.n}.`
    : kq.o.qua
      ? quaList(kq.o.qua)
          .map((m) => `${m.so} ${m.n.toLowerCase()}`)
          .join(', ')
      : 'Đã cất vào hành trang của ký chủ.';
  return `<div class="vq-nhan${kq.o.hiem ? ' hiem' : ''}" role="dialog" aria-label="Kết quả vòng quay">
    <small>Nhận được</small>
    <div class="vq-nhan-mon">${art(kq.buNgoc ? DUYEN_NGOC.ic : vis.ic, 1)}<b>${esc(kq.o.ten)}</b></div>
    <p>${esc(sub)}</p>
    <button type="button" class="s-nut son vq-dong" data-do="vq-dong">Đóng</button>
  </div>`;
}

/** Nội dung trang bên phải của mục Vòng quay */
export function vqHtml(): string {
  const k = vqKy();
  if (!k) {
    const dau = VQ_KY[0];
    return `<h3>Vòng quay cơ duyên<small>mở từ ${dayText(VQ_MOC)}</small></h3><div class="s-cuon d-chi vq-than" data-cuon="plChi"><p class="q-noi">Vòng quay cơ duyên chưa mở<b>Mở từ ${dayText(VQ_MOC)}</b></p><p class="vq-sau"><b>${esc(dau.ten)}:</b> ${esc(vqMonTen(dau.hiem[0]))}, ${esc(vqMonTen(dau.hiem[1]))}.</p><p class="vq-luat">Trúng ô nào thì ô đó mất. Quay hết sáu lượt là chắc chắn có đủ sáu món.</p></div>`;
  }
  // Khi kim đang chạy 2,6 giây thì vẫn giữ hình ô vừa trúng chưa tối đi để không lộ kết quả sớm
  const realLay = vqDaLay();
  const shownLay = spin ? realLay.filter((x) => x != spin!.kq.idx) : realLay;
  const tiLe = vqTiLeTuTrongSo(vqTrongSo(k, shownLay));
  const gia = vqGia();
  const mien = vqMienCo();
  const denyNgoc = spin ? null : vqDeny(false);
  const denyMien = spin ? null : vqDeny(true);
  const hetO = !spin && realLay.length >= 6;
  const angle = spin ? spin.angle : restAngle;

  const cells = k.o
    .map((o, i) => {
      const taken = shownLay.includes(i);
      const vis = cellVisual(o);
      const a = (i * SECTOR_DEG - 90) * DEG;
      const x = (50 + 32.5 * Math.cos(a)).toFixed(2);
      const y = (50 + 32.5 * Math.sin(a)).toFixed(2);
      const aria = taken
        ? `${o.ten}, đã lấy`
        : `${o.ten}, tỉ lệ ${pctText(tiLe[i])}${o.mon && vqDaBiet(o.mon) ? `, đã biết, đổi ${VQ_BU_NGOC} ${DUYEN_NGOC.n}` : ''}`;
      return `<button type="button" class="vq-o${o.hiem ? ' hiem' : ''}${taken ? ' roi' : ''}" data-tip="vq:${i}" data-o="${i}" style="left:${x}%;top:${y}%;--c:${vis.c}" aria-label="${esc(aria)}"><span class="vq-hinh">${art(vis.ic, 1)}<em class="vq-so">${esc(vis.so)}</em></span>${taken ? '<b class="vq-ok">✓</b>' : `<b class="vq-tl">${pctText(tiLe[i])}</b>`}</button>`;
    })
    .join('');

  const hiemList = k.hiem
    .map((m, j) => {
      const idx = j == 0 ? 0 : 3;
      const taken = shownLay.includes(idx);
      const daBiet = !taken && vqDaBiet(m);
      return `<div class="vq-hiem-the${taken ? ' roi' : ''}" style="--c:${vqMonMau(m)}">${art(monIcon(m), 1)}<span><b>${esc(vqMonTen(m))}</b>${daBiet ? `<small>Đã biết, đổi ${VQ_BU_NGOC} ${DUYEN_NGOC.n}</small>` : taken ? '<small>Đã lấy ✓</small>' : ''}</span></div>`;
    })
    .join('');

  const reason = !spin && !hetO && denyNgoc && denyMien ? denyNgoc : '';
  const quayLabel = spin
    ? 'Dừng ngay'
    : hetO
      ? 'Đã lấy hết, chờ kỳ sau'
      : `Quay · <span class="q-gia">${art(DUYEN_NGOC.ic, 1)}${gia}</span>`;

  return `<h3>Vòng quay cơ duyên<small>${esc(k.ten)} · ${realLay.length}/6</small></h3>
  <div class="s-cuon d-chi vq-than" data-cuon="plChi">
    <div class="vq-hiem-hang">${hiemList}</div>
    <div class="vq-san">
      <div class="vq-dia${spin ? ' dang-quay' : ''}"${spin ? ' data-do="vq-dung"' : ''}>
        ${wheelSvg(k, shownLay)}
        ${cells}
        ${pointerSvg(angle)}
        ${shown ? resultCard(shown) : ''}
      </div>
    </div>
    <div class="vq-thong">
      <span class="q-ngoc">${art(DUYEN_NGOC.ic, 1)}<b>${vnd(prog.pl.ngoc)}</b> ${DUYEN_NGOC.n}</span>
      <span class="vq-gio">Vòng này còn ${clockText(k.dong - now())}</span>
    </div>
    ${reason ? `<p class="vq-canh">${esc(reason)}</p>` : ''}
    <p class="vq-sau"><b>Kỳ sau:</b> ${esc(vqMonTen(k.sau.hiem[0]))}, ${esc(vqMonTen(k.sau.hiem[1]))} (mở ${dayText(k.sau.moNgay)})</p>
    <p class="vq-luat">Trúng ô nào thì ô đó mất. Quay hết sáu lượt là chắc chắn có đủ sáu món.</p>
  </div>
  <div class="s-day giua vq-day">
    <button type="button" class="s-nut son vq-nut-quay" data-do="vq-quay"${!spin && (hetO || denyNgoc) ? ' disabled' : ''}>${quayLabel}</button>
    <button type="button" class="s-nut vq-nut-mien" data-do="vq-mien"${spin || hetO || denyMien ? ' disabled' : ''}>Lượt miễn phí (${mien}/${VQ_MIEN_MAX})</button>
  </div>`;
}

/** Kết thúc hoạt ảnh kim quay ngay lập tức */
function finishSpin(): void {
  if (!spin) {
    return;
  }
  cancelAnimationFrame(spin.raf);
  const kq = spin.kq;
  restAngle = kq.idx * SECTOR_DEG;
  spin = null;
  shown = kq;
  playSound(kq.o.hiem ? 'level_up' : 'unlock', kq.o.hiem ? 1.1 : 1.25, kq.o.hiem ? 0.5 : 0.35);
  renderBook(true);
}

/** Bắt đầu một lượt quay từ nút bấm */
function startSpin(mienPhi: boolean): void {
  if (spin) {
    finishSpin();
    return;
  }
  shown = null;
  syncVq();
  const kq = vqQuay(mienPhi);
  if (!kq) {
    return;
  }
  const target = kq.idx * SECTOR_DEG;
  if (isReduced()) {
    restAngle = target;
    shown = kq;
    playSound(kq.o.hiem ? 'level_up' : 'unlock', kq.o.hiem ? 1.1 : 1.25, kq.o.hiem ? 0.5 : 0.35);
    return;
  }
  const base = ((restAngle % 360) + 360) % 360;
  const delta = ((target - base + 360) % 360) + 360 * 5;
  const from = restAngle;
  const to = from + delta;
  const s: SpinState = {
    from,
    to,
    angle: from,
    start: performance.now(),
    lastSector: Math.floor((from + 30) / SECTOR_DEG),
    kq,
    raf: 0,
  };
  spin = s;
  const tick = (t: number) => {
    if (spin !== s) {
      return;
    }
    const p = Math.min(1, (t - s.start) / SPIN_MS);
    const cur = s.from + (s.to - s.from) * (1 - (1 - p) ** 4);
    s.angle = cur;
    const kim = $('#sachPhai .vq-kim') as HTMLElement | null;
    if (kim) {
      kim.style.transform = `rotate(${cur.toFixed(2)}deg)`;
    }
    const sec = Math.floor((cur + 30) / SECTOR_DEG);
    if (sec != s.lastSector) {
      s.lastSector = sec;
      playSound('chop', 1.85, 0.14);
    }
    if (p >= 1) {
      finishSpin();
    } else {
      s.raf = requestAnimationFrame(tick);
    }
  };
  s.raf = requestAnimationFrame(tick);
}

/** Xử lý nút bấm thuộc mục Vòng quay */
export function vqAct(name: string): void {
  if (name == 'vq-quay') {
    startSpin(false);
  } else if (name == 'vq-mien') {
    startSpin(true);
  } else if (name == 'vq-dung') {
    finishSpin();
  } else if (name == 'vq-dong') {
    shown = null;
  }
}

/** Thẻ mô tả khi bấm hoặc rê chuột vào một ô trên đĩa */
export function vqTip(k: string): Tip | null {
  if (!k.startsWith('vq:')) {
    return null;
  }
  const ky = vqKy();
  const idx = +k.slice(3);
  const o = ky?.o[idx];
  if (!ky || !o) {
    return null;
  }
  if (o.mon) {
    const m = o.mon;
    if (m.loai == 'gear') {
      const d = GEAR[m.id];
      if (!d) {
        return null;
      }
      const sample: GearItem = { b: m.id, g: d.cap * 4 + phamOf(m.g ?? 3), r: 0, af: [] };
      const slot = slotsFor(sample)[0];
      const old = slot ? prog.gear.eq[slot] : undefined;
      const html = gearTip(sample, old, true, 'Món hiếm').replace(
        /<\/div>$/,
        '<section class="mo">Khi nhận sẽ gieo thêm dòng phụ của phẩm này.</section></div>',
      );
      return { html, side: old ? gearTip(old, undefined, true) : undefined };
    }
    if (m.loai == 'art') {
      const note = vqDaBiet(m)
        ? `<section class="vang">Đã biết ${esc(ARTS[m.id].n)}: quay trúng sẽ đổi thành ${VQ_BU_NGOC} ${DUYEN_NGOC.n}.</section>`
        : '';
      return { html: artTip(m.id, note) };
    }
    const w = isCommon(m.id) ? (build.wp[0] ?? 'kiem') : (m.id.split('_')[0] as WeaponId);
    const note = vqDaBiet(m)
      ? `<section class="vang">Đã biết vũ kỹ này: quay trúng sẽ đổi thành ${VQ_BU_NGOC} ${DUYEN_NGOC.n}.</section>`
      : '';
    return { html: skillTip(m.id, w).replace(/<\/div>$/, `${note}</div>`) };
  }
  const list = quaList(o.qua!);
  const first = list[0];
  const body = list.map((m) => `${m.so} ${m.n.toLowerCase()}`).join(', ');
  return {
    html: thingTip(o.ten, first.c, first.ic, 'Quà vòng quay cơ duyên', `Gồm ${body}. Số lượng tính theo cảnh giới lúc quay.`),
  };
}
