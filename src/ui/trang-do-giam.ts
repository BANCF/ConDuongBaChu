// Trang Đồ giám trong sách (phím U, T25): bên trái là các loài đã gặp theo đại lục, bên phải là loài đang xem.
import { realmName } from '../core/char-sheet';
import { beastKills, beastMet, beastOf, beastRank, beastSteps, beasts, type Beast } from '../core/do-giam';
import { build } from '../core/state';
import { currentRegion } from '../core/world';
import { prog } from '../core/progress';
import { BEAST_NOTES } from '../data/do-giam';
import { ELEMENTS } from '../data/elements';
import { REGIONS } from '../data/regions';
import { TAP_VAT } from '../data/tap-vat';
import { HO_KHI_PHU } from '../data/trang-bi';
import { LANDS } from '../data/the-gioi/dai-luc';
import { lamNetDuoc } from '../render/lam-net';
import type { RegionId } from '../types';
import type { BookPage } from './sach';
import { art, bar, esc, rowsHtml } from './sach-mon';
import { iconSize } from './sach-ve';

let land: RegionId | '' = '';
let picked = '';

const here = (): RegionId => land || currentRegion();
const listOf = (r: RegionId) => beasts().filter((b) => b.region === r && BEAST_NOTES[b.id]);
const short = (r: RegionId) => REGIONS[r].dl.replace(' Đại Lục', '').replace(' Tứ Lục', '').replace(' Cổ Chiến Trường', '');

/** Hình phóng vừa khung cao chừng này: máy vẽ nét thì vừa khít, không thì số nguyên lần để không nhòe */
function face(b: Beast, max: number, cls = ''): string {
  const [w, h] = iconSize(b.frame);
  if (lamNetDuoc()) {
    return art(b.frame, Math.min((max * 1.3) / w, (max * 1.15) / h), b.tint, cls);
  }
  const k = Math.max(1, Math.floor(max / Math.max(w, h)));
  return art(b.frame, k * Math.max(w, h) > max ? max / Math.max(w, h) : k, b.tint, cls);
}

function cur(): Beast | undefined {
  const l = listOf(here());
  return l.find((b) => b.id === picked) ?? l.find((b) => beastMet(b.id)) ?? l[0];
}

function left(): string {
  const now = cur();
  const l = listOf(here());
  const met = l.filter((b) => beastMet(b.id)).length;
  const tabs = LANDS.map(
    (c) =>
      `<button type="button" class="s-nut${c.region === here() ? ' son' : ''}" data-do="land" data-arg="${c.region}" aria-pressed="${c.region === here()}">${short(c.region)}</button>`,
  ).join('');
  const cells = l
    .map((b) => {
      const ok = beastMet(b.id);
      const n = beastRank(b.id);
      return `<button type="button" class="d-o${b.id === now?.id ? ' on' : ''}${ok ? '' : ' la'}" data-do="xem" data-arg="${b.id}" aria-pressed="${b.id === now?.id}" aria-label="${ok ? esc(b.name) : 'Chưa gặp'}"><span>${face(b, 60)}</span><i>${'●'.repeat(n)}${'○'.repeat(3 - n)}</i></button>`;
    })
    .join('');
  return `<div class="d-the">${tabs}</div><div class="s-cuon d-cuon" data-cuon="giam"><div class="d-luoi">${cells}</div></div><div class="s-day"><span>Đã gặp ${met}/${l.length} loài ở ${short(here())}</span></div>`;
}

function right(): string {
  const b = cur();
  if (!b) {
    return '<p class="s-trong">Chưa có trang nào.</p>';
  }
  if (!beastMet(b.id)) {
    return `<div class="d-hinh la">${face(b, 150)}</div><p class="s-trong">Chưa gặp loài này. Văn Tử Kính để trống trang, chỉ phác một cái bóng.</p>`;
  }
  const kills = beastKills(b.id);
  const steps = beastSteps(b.id);
  const next = steps.find((n) => kills < n);
  const name = (k: number) => realmName(build.path[0], Math.floor(k / 4) + 1, (k % 4) + 1);
  const notes = BEAST_NOTES[b.id]
    .map((s, i) =>
      kills >= steps[i]
        ? `<li><b>${['Tập tính', 'Cách đánh', 'Chuyện bên lề'][i]}</b>${esc(s)}</li>`
        : `<li class="kin"><b>${['Tập tính', 'Cách đánh', 'Chuyện bên lề'][i]}</b>Hạ đủ ${steps[i]} con thì chép tiếp dòng này.</li>`,
    )
    .join('');
  return `<h3>${esc(b.name)}<small>${b.boss ? 'Trùm' : `Hệ ${ELEMENTS[b.el].n}`}</small></h3><div class="s-cuon d-chi" data-cuon="giamChi"><div class="d-hinh">${face(b, 150)}</div>${rowsHtml(
    [
      ['Cảnh giới', b.band[0] === b.band[1] ? name(b.band[0]) : `${name(b.band[0])} tới ${name(b.band[1])}`],
      ['Thường ở', b.places.join(', ')],
      ['Để lại', [...b.drops.map((k) => TAP_VAT[k].n), ...(b.boss ? [`${HO_KHI_PHU.n} (8%)`] : [])].join(', ') || 'Không có gì'],
    ],
  )}${bar(next ? kills / next : 1, next ? '#c9862c' : '#4f8a3a', next ? `Đã hạ ${kills}/${next}` : `Đã hạ ${kills}, chép đủ`)}<ul class="d-ghi">${notes}</ul></div>`;
}

export const beastPage: BookPage = {
  tab: 'Đồ giám',
  title: 'Đồ giám yêu thú',
  key: 'U',
  sig: () => [here(), cur()?.id, prog.quai],
  left,
  right,
  tip: () => null,
  act(name, arg) {
    if (name == 'land') {
      land = arg as RegionId;
      picked = '';
    } else if (name == 'xem' && beastOf(arg)) {
      picked = arg;
    }
  },
  open() {
    land = '';
    picked = '';
  },
};
