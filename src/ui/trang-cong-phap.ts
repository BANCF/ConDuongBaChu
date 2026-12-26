// Trang Công pháp (T31): bên trái là người đang vận công với ba ô sách, bên phải là kệ sách.
import { homeName } from '../core/vai-tro';
import { realmName } from '../core/char-sheet';
import { artBonus, artMaxTier, artSlotOf, equipArt, sideOpen, unequipArt, type ArtSlot } from '../core/cong-phap';
import { diRun } from '../core/di-vat';
import { thieuKy } from '../core/linh-luc';
import { prog } from '../core/progress';
import { build } from '../core/state';
import { pct1 } from '../core/trang-bi';
import { world } from '../core/world';
import { ARTS, ART_GRADES, ART_SIDE_OPEN, ART_STAT_NAME, type ArtStat } from '../data/cong-phap';
import { ELEMENTS } from '../data/elements';
import type { ElementId } from '../types';
import type { BookPage } from './sach';
import { art, artCover, artTip, bookOn, esc, rowsHtml, shelfRows } from './sach-mon';
import { diAct, diList, diSlot, diTip } from './the-di-vat';
import { mountainUrl } from './sach-ve';
import { heroFigure } from './trang-nhan-vat';
import { gradeColor, gradeName } from '../core/pham-cap';

const SLOTS: [ArtSlot, string, string][] = [
  ['chu', 'Chủ tu', 'chu'],
  [0, 'Phụ tu 1', 'phu0'],
  [1, 'Phụ tu 2', 'phu1'],
];
let filter: 'co' | 'all' | 'di' = 'co';

const locked = () => !!world.zone?.instance;

function slotBox([slot, name, cls]: (typeof SLOTS)[number]): string {
  const id = slot == 'chu' ? prog.arts.chu : prog.arts.phu[slot];
  const open = slot == 'chu' || sideOpen(slot);
  const [r, s] = slot == 'chu' ? [1, 1] : ART_SIDE_OPEN[slot];
  const note = !open ? `Mở ở ${realmName(build.path[0], r, s)}` : id ? ARTS[id].n : 'Trống';
  const ep = !!id && open && thieuKy(ARTS[id].g) > 0;
  const inner =
    id && open
      ? `<div class="s-bia" role="button" tabindex="0" data-tip="cp:${id}" draggable="true" data-drag="cp:${id}" aria-label="${esc(`${name}: ${ARTS[id].n}`)}" style="--c:${gradeColor(ARTS[id].g)}">${art(artCover(id), 2)}</div>`
      : `<div class="s-bia trong"></div>`;
  return `<div class="s-van ${cls}${open ? '' : ' khoa'}${ep ? ' ep' : ''}"${open ? ` data-drop="van:${slot}"` : ''}><small>${name}</small>${inner}<p>${esc(note)}</p>${ep ? '<em>Cưỡng vận</em>' : ''}</div>`;
}

function left(): string {
  const b = artBonus();
  const rows: [string, string][] = (Object.entries(b.stat) as [ArtStat, number][])
    .filter(([, v]) => v > 0)
    .map(([k, v]) => [ART_STAT_NAME[k], '+' + pct1(v)]);
  for (const [e, v] of Object.entries(b.el) as [ElementId, number][]) {
    rows.push([`Sát thương ${ELEMENTS[e].n}`, '+' + pct1(v)]);
  }
  return `<h3>Vận công</h3><div class="s-dien" style="background-image:url(${mountainUrl()})">${heroFigure(5)}${SLOTS.map(slotBox).join('')}${diSlot()}</div>
<h3>Đang được cộng</h3><div class="s-cuon" data-cuon="cong">${rows.length ? rowsHtml(rows) : '<p class="s-trong">Chưa vận công pháp nào.</p>'}</div>`;
}

function right(): string {
  const ids = Object.keys(ARTS);
  const known = ids.filter((id) => prog.arts.known[id]).sort((a, b) => ARTS[b].g - ARTS[a].g);
  const list = filter == 'co' ? known : [...known, ...ids.filter((id) => !prog.arts.known[id])];
  const tab = (id: string, t: string) =>
    `<button type="button" data-do="loc" data-arg="${id}" class="${filter == id ? 'on' : ''}" aria-pressed="${filter == id}">${t}</button>`;
  const loc = `<div class="s-loc">${tab('co', `Đã học ${known.length}`)}${tab('all', `Tất cả ${ids.length}`)}${tab('di', 'Dị vật')}</div>`;
  if (filter == 'di') {
    return `<h3>Dị vật thiên địa</h3>${loc}${diList(locked())}`;
  }
  return `<h3>Kệ công pháp</h3>${loc}<div class="s-ke b4 s-cuon" data-cuon="kecp">${shelfRows(
    list.map((id) => {
      const k = prog.arts.known[id];
      const slot = artSlotOf(id);
      return bookOn({
        cover: artCover(id),
        g: ARTS[id].g,
        name: ARTS[id].n,
        key: 'cp:' + id,
        dim: !k,
        drag: k && !locked() ? 'cp:' + id : undefined,
        mark: slot === null ? undefined : slot == 'chu' ? 'Chủ tu' : 'Phụ tu',
        sub: k ? `Tầng ${k.t}/${artMaxTier(id)}` : gradeName(ARTS[id].g),
      });
    }),
    4,
    3,
  )}</div><div class="s-day"><span>${
    locked() ? 'Đang trong bí cảnh: chưa đổi công pháp được' : `Chép thêm sách ở Tàng Kinh Các, ${homeName()}`
  }</span></div>`;
}

export const artPage: BookPage = {
  tab: 'Công pháp',
  title: 'Công pháp',
  key: 'P',
  sig: () => [
    prog.arts,
    prog.di,
    prog.mat.tinhThach,
    !!diRun()?.vua,
    diRun()?.id,
    prog.realm,
    prog.stage,
    world.zone?.id,
    filter,
    build.root,
  ],
  left,
  right,
  tip(k) {
    if (k.startsWith('dv:')) {
      return diTip(k.slice(3), locked());
    }
    const id = k.slice(3);
    if (!ARTS[id]) {
      return null;
    }
    const now = artSlotOf(id);
    const acts: [string, () => void][] = [];
    if (prog.arts.known[id] && !locked()) {
      for (const [s, name] of SLOTS) {
        if (now !== s && (s == 'chu' || sideOpen(s))) {
          acts.push([`Đặt ${name.toLowerCase()}`, () => equipArt(id, s)]);
        }
      }
      if (now !== null) {
        acts.push(['Gỡ ra', () => unequipArt(now)]);
      }
    }
    return { html: artTip(id), acts };
  },
  act(name, arg) {
    if (name == 'loc') {
      filter = arg as 'co';
    } else {
      diAct(name, arg);
    }
  },
  drop(from, to) {
    if (from.startsWith('cp:') && to.startsWith('van:') && !locked()) {
      const s = to.slice(4);
      equipArt(from.slice(3), s == 'chu' ? 'chu' : (+s as 0 | 1));
    }
  },
};
