// Thẻ Thế giới trên bản đồ lớn (T24, docs/40): tranh bốn đại lục, chấm từng khu, xem khu có gì, và chọn nơi dịch chuyển khi đứng trong Truyền Tống Trận.
import { assetUrl } from '../assets';
import { $ } from '../core/env';
import { realmName } from '../core/char-sheet';
import { chuLinhThach } from '../core/gia';
import { prog } from '../core/progress';
import { build, game } from '../core/state';
import { isCross, nearTran, tranKnown, travelCost, travelDeny, travelTo } from '../core/truyen-tong';
import { walkDeny, walkToZone } from '../core/tu-di';
import { getZone, world } from '../core/world';
import { REGIONS } from '../data/regions';
import { LAND_SPOTS, WORLD_ART, WORLD_SPOTS } from '../data/the-gioi/ban-do';
import { CONTINENTS } from '../data/the-gioi/dai-luc';
import { NPCS, type NpcJob } from '../data/the-gioi/nguoi';
import { QUAI } from '../data/quai';
import type { RegionId, TerrainTrap, Zone, ZoneId } from '../types';

const JOBS: Record<NpcJob, string> = { ren: 'Lò rèn', sach: 'Tàng Kinh Các', bao: 'Đa Bảo Các' };
const TRAPS: Record<TerrainTrap['k'], string> = {
  doc: 'vũng độc',
  lun: 'cát lún',
  loc: 'lốc cát',
  lua: 'đất cháy',
  ho: 'hố cát',
  trieu: 'nước dâng',
};

let picked: ZoneId | null = null;
let lastKey = '';
let onTravel: () => void = () => {};

const pct = ([x, y]: readonly [number, number]) =>
  `left:${((x / WORLD_ART.w) * 100).toFixed(2)}%;top:${((y / WORLD_ART.h) * 100).toFixed(2)}%`;

const sideOf = (id: ZoneId) => CONTINENTS.some((c) => c.side.some((s) => s.id === id));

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

function node(id: ZoneId): string {
  const z = getZone(id)!;
  const here = world.zone?.id === id;
  const cls = [
    'tg-khu',
    sideOf(id) ? 'phu' : '',
    z.packs.some((p) => p.k === 'boss') ? 'trum' : '',
    z.tran ? (prog.tran.includes(id) ? 'tran mo' : 'tran') : '',
    here ? 'day' : '',
    picked === id ? 'chon' : '',
  ];
  return (
    `<button type="button" class="${cls.filter(Boolean).join(' ')}" data-khu="${id}" style="${pct(WORLD_SPOTS[id])}" aria-pressed="${picked === id}">` +
    `<i></i><span>${z.name}</span></button>`
  );
}

function detail(id: ZoneId): string {
  const z = getZone(id)!;
  const c = CONTINENTS.find((q) => q.region === z.region)!;
  const from = c.side.find((s) => s.id === id)?.from;
  const jobs = z.npcs.map((n) => NPCS[n.id]?.viec).filter((v): v is NpcJob => !!v);
  const traps = [...new Set((z.bay ?? []).map((b) => TRAPS[b.k]))];
  const rows: [string, string][] = [
    ['Cảnh giới', zoneBand(z)],
    ['Yêu thú', zoneFoes(z).join(', ') || 'Không có'],
  ];
  if (jobs.length) rows.push(['Có', jobs.map((v) => JOBS[v]).join(', ')]);
  if (traps.length) rows.push(['Coi chừng', traps.join(', ')]);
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
  picked ??= here;
  const key = [here, picked, prog.tran.join(), nearTran(), prog.coin, prog.realm, prog.stage, travelDeny(picked)].join('|');
  if (key === lastKey && !force) {
    return;
  }
  lastKey = key;
  const art = $('#tgTranh') as HTMLElement;
  const names = (Object.keys(LAND_SPOTS) as RegionId[]).map((r) => {
    const open = CONTINENTS.some((c) => c.region === r);
    return `<b class="tg-ten${open ? '' : ' khoa'}" style="${pct(LAND_SPOTS[r])}">${REGIONS[r].dl.replace(' Đại Lục', '')}${open ? '' : '<em>Sắp mở</em>'}</b>`;
  });
  art.innerHTML =
    `<img src="${assetUrl('hinh/the-gioi.png')}" alt="">` +
    names.join('') +
    CONTINENTS.flatMap((c) => [...c.main, ...c.side.map((s) => s.id)])
      .map(node)
      .join('');
  ($('#tgTin') as HTMLElement).innerHTML = detail(picked);
}

/** Mở thẻ này thì chọn sẵn khu đang đứng */
export function resetWorldPick(): void {
  picked = null;
  lastKey = '';
}

export function initWorldMap(cb: () => void): void {
  onTravel = cb;
  $('#worldMap').addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const k = t.closest('[data-khu]') as HTMLElement | null;
    if (k) {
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
