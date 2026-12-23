// Bảng Tu luyện (T29, docs/35), phím P: thẻ Vũ kỹ (thuần thục vũ khí, cảnh giới từng chiêu) và thẻ Công pháp (chủ tu, phụ tu, bộ sưu tập).
import { ARTS, ART_GRADES, ART_SIDE_OPEN, MASTERY_TIERS } from '../data/cong-phap';
import { ELEMENTS } from '../data/elements';
import { WEAPON_ICON } from '../data/icons';
import { SKILLS } from '../data/skills';
import { WEAPONS } from '../data/weapons';
import type { WeaponId } from '../types';
import { realmName } from '../core/char-sheet';
import {
  artFitsRoot,
  artLines,
  artMaxTier,
  artNeed,
  artSlotOf,
  equipArt,
  sideOpen,
  unequipArt,
  type ArtSlot,
} from '../core/cong-phap';
import { $ } from '../core/env';
import { prog } from '../core/progress';
import { heldWeapon, skillElement, skillsOf } from '../core/rules';
import { build, game } from '../core/state';
import { masteryInfo, skillNeedTier, skillOpen, skillRankInfo } from '../core/vu-ky';
import { world } from '../core/world';
import { SKILL_RANKS } from '../data/cong-phap';
import { closeBag } from './hanh-trang';
import { makeIcon, skillIcon } from './icons';

let open = false;
let tab: 'vk' | 'cp' = 'vk';
/** vũ khí đang xem ở thẻ Vũ kỹ */
let selWp: WeaponId | null = null;
let lastSig = '';
let refreshClock = 0;

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const num = (v: number) => (Math.round(v * 10) / 10).toString().replace('.', ',');
const bar = (v: number, c = '') =>
  `<div class="tl-bar"${c ? ` style="--c:${c}"` : ''}><i style="width:${Math.round(Math.max(0, Math.min(1, v)) * 100)}%"></i></div>`;

function weaponRow(w: WeaponId): string {
  const m = masteryInfo(w);
  const nextOpen = skillsOf(w).filter((k) => skillNeedTier(k) == m.tier + 1);
  const foot =
    m.to === null
      ? 'Đã tới tầng cao nhất'
      : `${num(m.pts)} / ${m.to} điểm thuần thục${nextOpen.length ? ` · tầng sau mở: ${nextOpen.map((k) => SKILLS[k].n).join(', ')}` : MASTERY_TIERS[m.tier].bonus ? ` · tầng sau: đòn thường +${Math.round(MASTERY_TIERS[m.tier].bonus * 100)}%` : ''}`;
  const v = m.to === null ? 1 : (m.pts - m.from) / (m.to - m.from);
  const held = heldWeapon() == w;
  return `<button type="button" class="tl-wp${selWp == w ? ' on' : ''}" data-wp="${w}" aria-pressed="${selWp == w}"><img alt="" src="${makeIcon(WEAPON_ICON[w], build.root[0])}"><span class="tl-wpMain"><b>${esc(WEAPONS[w].t)} · ${m.name}</b> <small>tầng ${m.tier}/${MASTERY_TIERS.length}${held ? ' · đang cầm' : ''}</small>${bar(v, '#ffd36a')}<small>${esc(foot)}</small></span></button>`;
}

function skillRow(k: string, i: number, w: WeaponId): string {
  const D = SKILLS[k];
  const on = skillOpen(k, w);
  const r = skillRankInfo(k);
  const R = SKILL_RANKS[r.rank];
  const p = game.p;
  const cd = D.cd * (1 - p.cooldownCut) * R.cd;
  const mp = D.mp * R.mp;
  const need = skillNeedTier(k);
  const lockText =
    need == 3 && !k.startsWith(w + '_')
      ? 'Mở khi một vũ khí tới Tiểu thành'
      : `Mở ở thuần thục ${MASTERY_TIERS[need - 1].n} (tầng ${need})`;
  const prog2 = r.to === null ? 'Đã Viên mãn' : `${r.xp} / ${r.to} lần dùng tới ${SKILL_RANKS[r.rank + 1].n}`;
  const v = r.to === null ? 1 : (r.xp - r.from) / (r.to - r.from);
  return `<li class="tl-sk${on ? '' : ' lock'}"><span class="tl-ic"><img alt="" src="${skillIcon(k, skillElement(k))}"><kbd>${i + 1}</kbd></span><div class="tl-skMain"><b>${esc(D.n)}</b> ${
    on ? `<em>${R.n}</em>` : '<em class="lk">Chưa lĩnh ngộ</em>'
  }${on ? bar(v, '#9fd8ff') + `<small>${prog2}</small>` : `<small>${esc(lockText)}</small>`}<p>${esc(D.d)}</p><small class="tl-num">Hồi ${num(cd)} giây · ${num(mp)} linh lực${R.dmg ? ` · sát thương +${Math.round(R.dmg * 100)}%` : ''}</small></div></li>`;
}

function vuKyHtml(): string {
  if (!build.wp.length) {
    return '<p class="tl-empty">Chưa có vũ khí. Tìm thợ rèn ở Tuyết Khê Thôn để nhận món đầu tiên, rồi hạ yêu thú để thuần thục và lĩnh ngộ chiêu.</p>';
  }
  if (!selWp || !build.wp.includes(selWp)) {
    const h = heldWeapon();
    selWp = h == 'tay' ? build.wp[0] : h;
  }
  const w = selWp;
  const list = skillsOf(w);
  return `<div class="tl-wps">${build.wp.map(weaponRow).join('')}</div><p class="tl-hint">Hạ yêu thú khi cầm vũ khí này để thuần thục. Ra chiêu khi có quái gần để chiêu lên cảnh giới.</p><ul class="tl-sks">${list
    .map((k, i) => skillRow(k, i, w))
    .join('')}</ul>`;
}

const SLOT_NAMES: [ArtSlot, string][] = [
  ['chu', 'Chủ tu'],
  [0, 'Phụ tu 1'],
  [1, 'Phụ tu 2'],
];

function slotBox([slot, name]: [ArtSlot, string]): string {
  const id = slot == 'chu' ? prog.arts.chu : prog.arts.phu[slot];
  const opened = slot == 'chu' || sideOpen(slot);
  if (!opened) {
    const [r, s] = ART_SIDE_OPEN[slot as 0 | 1];
    return `<div class="tl-slot lock"><small>${name}</small><b>Mở ở ${esc(realmName(build.path[0], r, s))}</b></div>`;
  }
  if (!id) {
    return `<div class="tl-slot"><small>${name}</small><b class="dim">Trống</b></div>`;
  }
  const d = ARTS[id];
  return `<div class="tl-slot full" style="--c:${ART_GRADES[d.g].c}"><small>${name}</small><b>${esc(d.n)}</b><small>tầng ${prog.arts.known[id].t}/${artMaxTier(id)}</small></div>`;
}

function artRow(id: string, locked: boolean): string {
  const d = ARTS[id];
  const g = ART_GRADES[d.g];
  const k = prog.arts.known[id];
  const tag = `${g.n}${d.el ? ' · ' + ELEMENTS[d.el].n : ''}`;
  if (!k) {
    return `<li class="tl-art unk"><b>${esc(d.n)}</b> <span class="tl-tag">${esc(tag)}</span><small>Chưa có. Lấy ở: ${esc(d.src)}</small></li>`;
  }
  const slot = artSlotOf(id);
  const max = artMaxTier(id);
  const v = k.t >= max ? 1 : k.x / artNeed(id, k.t);
  const lines = artLines(id, slot);
  const btn = (s: ArtSlot, label: string) => {
    const ok = !locked && (s == 'chu' || sideOpen(s)) && slot !== s;
    return `<button type="button" data-art="${id}" data-eq="${s}"${ok ? '' : ' disabled'}>${label}</button>`;
  };
  return `<li class="tl-art${slot !== null ? ' on' : ''}" style="--c:${g.c}"><b>${esc(d.n)}</b> <span class="tl-tag">${esc(tag)}</span>${
    artFitsRoot(id) ? ' <span class="tl-fit">Hợp linh căn</span>' : ''
  }${slot !== null ? ` <span class="tl-at">${SLOT_NAMES.find((q) => q[0] === slot)![1]}</span>` : ''}<div class="tl-tier">Tầng ${k.t}/${max}${bar(v, g.c)}<small>${
    k.t >= max ? 'Đã luyện tới tầng cao nhất' : `${Math.floor(k.x)} / ${artNeed(id, k.t)} tu vi`
  }</small></div><p class="tl-fx">${esc(lines.join(' · '))}${slot === null ? ' <small>(khi làm chủ tu)</small>' : ''}</p><p class="tl-d">${esc(d.d)}</p><div class="tl-btns">${btn('chu', 'Chủ tu')}${btn(0, 'Phụ tu 1')}${btn(1, 'Phụ tu 2')}${
    slot !== null && !locked ? `<button type="button" data-art="${id}" data-un="${slot}">Gỡ</button>` : ''
  }</div></li>`;
}

function congPhapHtml(): string {
  const locked = !!world.zone?.instance;
  const ids = Object.keys(ARTS);
  const known = ids.filter((id) => prog.arts.known[id]).sort((a, b) => ARTS[b].g - ARTS[a].g);
  const unknown = ids.filter((id) => !prog.arts.known[id]);
  return `<div class="tl-slots">${SLOT_NAMES.map(slotBox).join('')}</div><p class="tl-hint">${
    locked
      ? 'Đang trong bí cảnh: chưa đổi công pháp được.'
      : 'Tu vi nhận được nuôi công pháp đang vận: chủ tu đủ phần, phụ tu nửa phần. Công pháp hợp linh căn luyện nhanh và mạnh hơn.'
  } Đã có ${known.length}/${ids.length}.</p><ul class="tl-arts">${known.map((id) => artRow(id, locked)).join('')}${unknown
    .map((id) => artRow(id, locked))
    .join('')}</ul>`;
}

function render(force = false) {
  if (!game) {
    return;
  }
  const sig = JSON.stringify([
    tab,
    selWp,
    prog.mastery,
    prog.skillXp,
    prog.arts,
    prog.realm,
    prog.stage,
    build.wp,
    game.p.weaponIdx,
    world.zone?.id,
  ]);
  if (!force && sig == lastSig) {
    return;
  }
  lastSig = sig;
  const body = $('#artBody') as HTMLElement;
  const top = body.scrollTop;
  body.innerHTML = tab == 'vk' ? vuKyHtml() : congPhapHtml();
  body.scrollTop = top;
  for (const [id, t] of [
    ['tlTabVk', 'vk'],
    ['tlTabCp', 'cp'],
  ] as const) {
    const b = $('#' + id) as HTMLElement;
    b.classList.toggle('on', tab == t);
    b.setAttribute('aria-selected', String(tab == t));
  }
}

export const isArtsOpen = () => open;

export function openArts(which?: 'vk' | 'cp') {
  if (!game || game.mode == 'menu') {
    return;
  }
  if (which) {
    tab = which;
  }
  closeBag();
  open = true;
  $('#artPanel').hidden = false;
  $('#bArts')?.setAttribute('aria-expanded', 'true');
  render(true);
  ($('#bArtClose') as HTMLButtonElement).focus({ preventScroll: true });
}

export function closeArts() {
  if (!open) {
    return;
  }
  open = false;
  $('#artPanel').hidden = true;
  $('#bArts')?.setAttribute('aria-expanded', 'false');
}

export function toggleArts() {
  if (open) {
    closeArts();
  } else {
    openArts();
  }
}

/** Gọi mỗi khung: số đổi khi đang mở thì vẽ lại, 4 lần mỗi giây */
export function drawArts(dt: number) {
  if (!open) {
    return;
  }
  refreshClock -= dt;
  if (refreshClock > 0) {
    return;
  }
  refreshClock = 0.25;
  render();
}

export function initArts() {
  const panel = $('#artPanel');
  panel.addEventListener('pointerdown', (e: Event) => e.stopPropagation());
  ($('#bArtClose') as HTMLButtonElement).onclick = () => closeArts();
  ($('#tlTabVk') as HTMLButtonElement).onclick = () => {
    tab = 'vk';
    render(true);
  };
  ($('#tlTabCp') as HTMLButtonElement).onclick = () => {
    tab = 'cp';
    render(true);
  };
  $('#artBody').addEventListener('click', (e: Event) => {
    const t = e.target as HTMLElement;
    const wp = t.closest('[data-wp]') as HTMLElement | null;
    if (wp) {
      selWp = wp.dataset.wp as WeaponId;
      render(true);
      return;
    }
    const b = t.closest('button[data-art]') as HTMLButtonElement | null;
    if (!b || b.disabled) {
      return;
    }
    const id = b.dataset.art!;
    const s = (v: string): ArtSlot => (v == 'chu' ? 'chu' : (+v as 0 | 1));
    if (b.dataset.eq !== undefined) {
      equipArt(id, s(b.dataset.eq));
    } else if (b.dataset.un !== undefined) {
      unequipArt(s(b.dataset.un));
    }
    render(true);
  });
}
