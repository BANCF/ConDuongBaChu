// Thẻ Thế giới trên bản đồ lớn (T24, T35, docs/40, docs/42) có hai mức: cả Việt Long Tinh, và từng đại lục với chấm từng khu,
// xem khu có gì, chọn nơi dịch chuyển khi đứng trong Truyền Tống Trận.
import { assetUrl } from '../assets';
import { $ } from '../core/env';
import { realmName } from '../core/char-sheet';
import { chuLinhThach } from '../core/gia';
import { prog } from '../core/progress';
import { build, game } from '../core/state';
import { isCross, nearTran, tranKnown, travelCost, travelDeny, travelTo } from '../core/truyen-tong';
import { SKY_REALM, STAR_REALM, wildName } from '../core/giang-ho';
import { nguoiTo } from '../core/to-doi';
import { firstLine, walkDeny, walkToZone } from '../core/tu-di';
import { khiKhuLine } from '../core/linh-khi';
import { currentRegion, getZone, world, zonesOfLand } from '../core/world';
import { REGIONS } from '../data/regions';
import {
  HIEM_DIA,
  LAND_ART,
  LAND_CORNER,
  LAND_SPOTS,
  LAND_ZOOM,
  PHU_CHAU,
  TINH_KHONG,
  WORLD_ART,
  WORLD_SPOTS,
} from '../data/the-gioi/ban-do';
import { LANDS } from '../data/the-gioi/dai-luc';
import { TEN_DAT } from '../data/the-luc';
import { NPCS, type NpcJob } from '../data/the-gioi/nguoi';
import { QUAI } from '../data/quai';
import type { HomeRegion, RegionId, TerrainTrap, Zone, ZoneId } from '../types';
import { esc } from './sach-mon';

const JOBS: Record<NpcJob, string> = { ren: 'Lò rèn', sach: 'Tàng Kinh Các', bao: 'Đa Bảo Các', mon: 'Tiếp dẫn tông môn' };
const TRAPS: Record<TerrainTrap['k'], string> = {
  doc: 'vũng độc',
  lun: 'cát lún',
  loc: 'lốc cát',
  lua: 'đất cháy',
  ho: 'hố cát',
  trieu: 'nước dâng',
  to: 'tơ nhện',
};

let picked: ZoneId | null = null;
/** đại lục đang xem gần; null là đang xem cả Việt Long Tinh */
let land: RegionId | null = null;
let lastKey = '';
let onTravel: () => void = () => {};

const pct = ([x, y]: readonly [number, number], art: { w: number; h: number }) =>
  `left:${((x / art.w) * 100).toFixed(2)}%;top:${((y / art.h) * 100).toFixed(2)}%`;

/** Vị trí một khu trên tranh riêng của đại lục */
const inLand = (id: ZoneId, r: RegionId): [number, number] => {
  const [x, y] = WORLD_SPOTS[id];
  const [cx, cy] = LAND_CORNER[r];
  return [(x - cx) * LAND_ZOOM, (y - cy) * LAND_ZOOM];
};
const shortName = (r: RegionId) => REGIONS[r].dl.replace(' Đại Lục', '');

const sideOf = (id: ZoneId) => LANDS.some((c) => c.side.some((s) => s.id === id));

/** Dải cảnh giới của khu, theo bãi quái */
export function zoneBand(z: Zone): string {
  if (!z.packs.length) {
    return 'Không có yêu thú';
  }
  const ky = z.packs.map((p) => (p.realm - 1) * 4 + p.stage - 1);
  const name = (k: number) => realmName(build.path[0], Math.floor(k / 4) + 1, (k % 4) + 1);
  const [a, b] = [Math.min(...ky), Math.max(...ky)];
  return a === b ? name(a) : `${name(a)} tới ${name(b)}`;
}

/** Yêu thú trong khu, mỗi loại một tên */
export function zoneFoes(z: Zone): string[] {
  const reg = REGIONS[z.region];
  return [
    ...new Set(
      z.packs.map((p) => (p.loai ? QUAI[p.loai].name : p.k === 'boss' ? reg.boss[1] : reg.foe[p.k as 'truc' | 'den' | 'da'][1])),
    ),
  ];
}

function node(id: ZoneId, r: RegionId): string {
  const z = getZone(id)!;
  const here = world.zone?.id === id;
  const cls = [
    'tg-khu',
    sideOf(id) ? 'phu' : '',
    z.city ? 'thanh' : '',
    z.hiem ? 'hiem' : '',
    z.packs.some((p) => p.k === 'boss') ? 'trum' : '',
    z.tran ? (prog.tran.includes(id) ? 'tran mo' : 'tran') : '',
    here ? 'day' : '',
    nguoiTo().some((n) => n.khu === id) ? 'doi' : '',
    picked === id ? 'chon' : '',
  ];
  return (
    `<button type="button" class="${cls.filter(Boolean).join(' ')}" data-khu="${id}" style="${pct(inLand(id, r), LAND_ART)}" aria-pressed="${picked === id}">` +
    `<i></i><span>${z.name}</span></button>`
  );
}

/** Bảng bên phải khi xem cả Việt Long Tinh: từng đại lục có gì */
function landRows(): string {
  const now = currentRegion();
  return LANDS.map((c) => {
    const ids = zonesOfLand(c);
    const bands = ids.map((id) => getZone(id)!).filter((z) => z.packs.length);
    const top = Math.max(...bands.flatMap((z) => z.packs.map((p) => p.realm)));
    const tran = ids.filter((id) => prog.tran.includes(id)).length;
    const all = ids.filter((id) => getZone(id)!.tran).length;
    return (
      `<button type="button" class="tg-luc-nut${c.region === now ? ' day' : ''}" data-luc="${c.region}"><b>${shortName(c.region)}</b>` +
      `<span>${ids.length} khu, tới ${realmName(build.path[0], top, 4)}</span><span>Trận đã mở ${tran}/${all}</span>` +
      `<span>${c.beast ? `Linh thú: ${c.beast}` : 'Đất hoang, không linh thú canh giữ'}</span></button>`
    );
  }).join('');
}

function detail(id: ZoneId): string {
  const z = getZone(id)!;
  const c = LANDS.find((q) => q.region === z.region)!;
  const from = c.side.find((s) => s.id === id)?.from;
  const jobs = z.npcs.map((n) => NPCS[n.id]?.viec).filter((v): v is NpcJob => !!v);
  const traps = [...new Set((z.bay ?? []).map((b) => TRAPS[b.k]))];
  const rows: [string, string][] = [
    ...(z.city ? [['Loại', 'Thành lớn, không có yêu thú'] as [string, string]] : []),
    ...(z.hiem ? [['Loại', 'Khu hiểm: yêu thú hung hơn, tu vi nhiều hơn'] as [string, string]] : []),
    ['Cảnh giới', zoneBand(z)],
    ['Yêu thú', zoneFoes(z).join(', ') || 'Không có'],
  ];
  const doi = nguoiTo().filter((n) => n.khu === id);
  if (doi.length) rows.push(['Đồng đội', esc(doi.map((n) => n.ten).join(', '))]);
  if (jobs.length) rows.push(['Có', jobs.map((v) => JOBS[v]).join(', ')]);
  if (traps.length) rows.push(['Coi chừng', traps.join(', ')]);
  if (z.gio) rows.push(['Lối tắt', `${z.gio.length} cột gió, bước vào là bay sang đảo bên kia`]);
  rows.push(['Linh khí', khiKhuLine(z) + (z.mong ? '. Yêu thú cho nhiều tu vi hơn' : '')]);
  if (z.fog) rows.push(['Tầm nhìn', 'Sương dày, chỉ thấy quanh mình']);
  if (z.tran)
    rows.push(['Trận', prog.tran.includes(id) ? 'Đã kích hoạt' : tranKnown(id) ? 'Tới được, chưa kích hoạt' : 'Chưa kích hoạt']);
  const here = world.zone?.id === id;
  const why = travelDeny(id);
  const cost = travelCost(id);
  const btn = z.tran && !here;
  return (
    `<h3>${z.name}</h3><p class="tg-luc">${REGIONS[z.region].dl}${from ? `, khu phụ của ${getZone(from)!.name}` : ''}</p>` +
    `<dl>${rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>` +
    (here
      ? '<p class="tg-loi day">Bạn đang ở đây.</p>'
      : btn
        ? `<button type="button" id="bTruyenTong"${why ? ' disabled' : ''}>Dịch chuyển${isCross(id) ? `, ${chuLinhThach(cost)} linh thạch` : ', miễn phí'}</button>` +
          (why ? `<p class="tg-loi">${why}</p>` : '')
        : '<p class="tg-loi">Khu này không có Truyền Tống Trận, đi bộ qua cổng.</p>') +
    (here || walkDeny(id) ? '' : '<button type="button" id="bDiBo">Tự đi bộ tới đây</button>')
  );
}

export function renderWorldMap(force = false): void {
  const here = world.zone?.instance ? world.zone.gates[0].to : world.zone?.id;
  if (!here || !game) {
    return;
  }
  if (!picked) {
    // đứng trong trận mà việc đang theo dõi ở đại lục khác thì chọn sẵn nơi đó (T44)
    picked = (nearTran() && firstLine()?.way?.tran) || here;
    land = getZone(picked)!.region;
  }
  const doi = nguoiTo().map((n) => n.khu);
  const key = [here, picked, land, prog.tran.join(), nearTran(), prog.coin, prog.realm, prog.stage, travelDeny(picked), doi].join(
    '|',
  );
  if (key === lastKey && !force) {
    return;
  }
  lastKey = key;
  const art = $('#tgTranh') as HTMLElement;
  const info = $('#tgTin') as HTMLElement;
  if (!land) {
    const names = (Object.keys(LAND_SPOTS) as HomeRegion[]).map((r) => {
      const at = getZone(here)!.region === r;
      const co = doi.some((k) => getZone(k)?.region === r);
      return `<button type="button" class="tg-ten${at ? ' day' : ''}${co ? ' doi' : ''}" data-luc="${r}" style="${pct(LAND_SPOTS[r], WORLD_ART)}">${shortName(r)}<em>${at ? 'Bạn đang ở đây' : 'Bấm để xem gần'}</em></button>`;
    });
    const [n, now] = wildName();
    const inWild = getZone(here)!.region === 'giua';
    const wild = `<button type="button" class="tg-ten hoang${inWild ? ' day' : ''}" data-luc="giua" style="${pct(HIEM_DIA, WORLD_ART)}">${n}<em>${inWild ? 'Bạn đang ở đây' : now || 'Bấm để xem gần'}</em></button>`;
    const inSky = getZone(here)!.region === 'troi';
    const skyNow = inSky ? 'Bạn đang ở đây' : prog.realm < SKY_REALM ? 'Nguyên Anh mới lên được' : 'Bấm để xem gần';
    const sky = `<button type="button" class="tg-ten may${inSky ? ' day' : ''}" data-luc="troi" style="${pct(PHU_CHAU, WORLD_ART)}">${REGIONS.troi.dl.replace(' Phù', '<br>Phù')}<em>${skyNow}</em></button>`;
    const inStar = getZone(here)!.region === 'sao';
    const starNow = inStar ? 'Bạn đang ở đây' : prog.realm < STAR_REALM ? 'Hóa Thần mới lên được' : 'Bấm để xem gần';
    const star = `<button type="button" class="tg-ten may${inStar ? ' day' : ''}" data-luc="sao" style="${pct(TINH_KHONG, WORLD_ART)}">${REGIONS.sao.dl.replace(' Cổ', '<br>Cổ')}<em>${starNow}</em></button>`;
    const marks = TEN_DAT.map((d) => `<span class="tg-dat" style="${pct(d.at, WORLD_ART)}">${d.n}</span>`);
    art.innerHTML = `<img src="${assetUrl('hinh/the-gioi.webp')}" alt="">${marks.join('')}${names.join('')}${wild}${sky}${star}`;
    info.innerHTML = `<h3>Việt Long Tinh</h3><p class="tg-luc">Bốn đại lục quanh Hiểm Địa Tứ Lục, trên cao là Thượng Không Phù Châu và Tinh Không Cổ Chiến Trường</p>${landRows()}`;
    return;
  }
  const c = LANDS.find((q) => q.region === land)!;
  art.innerHTML =
    `<img src="${assetUrl(`hinh/the-gioi-${land}.webp`)}" alt="">` +
    `<button type="button" class="tg-ve" data-luc="">‹ Cả Việt Long Tinh</button><b class="tg-tua">${REGIONS[land].dl}</b>` +
    zonesOfLand(c)
      .map((id) => node(id, c.region))
      .join('');
  info.innerHTML = detail(picked);
}

/** Mở thẻ này thì chọn sẵn khu đang đứng */
export function resetWorldPick(): void {
  picked = null;
  land = null;
  lastKey = '';
}

export function initWorldMap(cb: () => void): void {
  onTravel = cb;
  $('#worldMap').addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const k = t.closest('[data-khu]') as HTMLElement | null;
    const l = t.closest('[data-luc]') as HTMLElement | null;
    if (l) {
      land = (l.dataset.luc || null) as RegionId | null;
      if (land && getZone(picked!)!.region !== land) {
        picked = LANDS.find((c) => c.region === land)!.home;
      }
      renderWorldMap(true);
      ($('#tgTranh button') as HTMLElement | null)?.focus({ preventScroll: true });
    } else if (k) {
      picked = k.dataset.khu!;
      renderWorldMap(true);
      ($(`#tgTranh [data-khu="${picked}"]`) as HTMLElement | null)?.focus({ preventScroll: true });
    } else if (t.closest('#bTruyenTong') && picked && travelTo(picked)) {
      onTravel();
    } else if (t.closest('#bDiBo') && picked && walkToZone(picked)) {
      onTravel();
    }
  });
}
