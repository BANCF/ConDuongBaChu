// Trang Nhiệm vụ trong sách (phím T, T08): việc đang làm, việc có thể nhận, việc đã xong, điểm Hệ Thống.
import { foeNameOf, questWay } from '../core/chi-duong';
import {
  activeQuests,
  goalCount,
  goalNeed,
  goalText,
  goalsOf,
  isActive,
  isDone,
  isReady,
  openQuests,
  questOf,
  questStep,
  rewardExp,
  setTracked,
  turnInNpc,
  weaponOpen,
} from '../core/nhiem-vu';
import { lenhName, prog } from '../core/progress';
import { build } from '../core/state';
import { fillText } from '../core/thoai';
import { walkToQuest } from '../core/tu-di';
import { getZone, world } from '../core/world';
import { DAN } from '../data/dan-duoc';
import { ELEMENTS } from '../data/elements';
import { QUEST_LIST } from '../data/nhiem-vu';
import { REGIONS } from '../data/regions';
import { NPCS } from '../data/the-gioi/nguoi';
import { TINH_THACH, YEU_COT } from '../data/trang-bi';
import type { ElementId, Quest } from '../types';
import { closeBook, type BookPage } from './sach';
import { chanDung } from './chan-dung';
import { bar, esc, tien } from './sach-mon';

let picked = '';

const KIND: Record<Quest['loai'], string> = { chinh: 'Chính', phu: 'Phụ', he_thong: 'Hệ Thống' };

/** Thưởng của một việc, viết thành một dòng */
export function rewardHtml(q: Quest): string {
  const r = q.thuong;
  const low = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
  return [
    `${rewardExp(q)} tu vi`,
    r.coin ? tien(r.coin) : '',
    ...Object.entries(r.dan ?? {}).map(([k, n]) => `${n} ${DAN[k].n}`),
    r.yeuCot ? `${r.yeuCot} ${low(YEU_COT.n)}` : '',
    ...Object.entries(r.tinhThach ?? {}).map(([e, n]) => `${n} ${low(TINH_THACH.n)} ${ELEMENTS[e as ElementId].n}`),
    r.lenh && q.vung ? `${r.lenh} ${lenhName(q.vung)}` : '',
    r.diem ? `${r.diem} điểm Hệ Thống` : '',
  ]
    .filter(Boolean)
    .map((s) => `<span>${s}</span>`)
    .join('');
}

const doneList = () => QUEST_LIST.filter((q) => prog.nv.done.includes(q.id)).reverse();

function current(): Quest | undefined {
  const known = picked && (isActive(picked) || isDone(picked) || openQuests().some((q) => q.id == picked));
  return known ? questOf(picked) : (questOf(prog.nv.theo[0] ?? '') ?? activeQuests()[0] ?? openQuests()[0] ?? doneList()[0]);
}

const placeOf = (npc: string) => {
  const here = world.zone?.npcs.some((n) => n.id == npc) ? world.zone : null;
  return (here ?? getZone(NPCS[npc]?.zone))?.name ?? '';
};

function row(q: Quest, now: Quest | undefined, sub: string, cls = ''): string {
  const theo = prog.nv.theo.includes(q.id);
  return `<li><button type="button" class="v-dong ${cls}${q.id == now?.id ? ' on' : ''}" data-do="xem" data-arg="${q.id}" aria-pressed="${q.id == now?.id}"><em class="v-${q.loai}">${KIND[q.loai]}</em><b>${esc(q.ten)}</b><small>${sub}</small>${theo ? '<i title="Đang theo dõi" aria-label="Đang theo dõi">◆</i>' : ''}</button></li>`;
}

function left(): string {
  const now = current();
  const act = activeQuests();
  const fresh = openQuests();
  const done = doneList();
  const doing = act.map((q) => {
    const s = questStep(q.id);
    const ready = isReady(q.id);
    const g = goalsOf(q)[s];
    const n = g ? goalNeed(g) : 1;
    const sub = ready
      ? `Về gặp ${esc(NPCS[turnInNpc(q) ?? '']?.name ?? '')}`
      : esc(goalText(q, g, foeNameOf)) + (n > 1 ? ` ${goalCount(q.id, s)}/${n}` : '');
    return row(q, now, sub, ready ? 'xong' : '');
  });
  const part = (h: string, rows: string[]) => (rows.length ? `<h3>${h}</h3><ul class="v-ds">${rows.join('')}</ul>` : '');
  const body =
    part('Đang làm', doing) +
    part(
      'Có thể nhận',
      fresh.map((q) => row(q, now, `Gặp ${esc(NPCS[q.giao!].name)}, ${esc(placeOf(q.giao!))}`)),
    ) +
    part(
      'Đã xong',
      done.map((q) => row(q, now, q.vung ? REGIONS[q.vung].dl : 'Hệ Thống', 'cu')),
    );
  const diem = weaponOpen() ? `<b class="v-diem">Điểm Hệ Thống: ${prog.nv.diem}</b>` : '';
  return `<div class="s-cuon v-cuon" data-cuon="viec">${body || '<p class="s-trong">Chưa có việc nào.</p>'}</div><div class="s-day">${diem}<span class="s-gian"></span><span>◆ đang hiện trên màn hình</span></div>`;
}

function right(): string {
  const q = current();
  if (!q) {
    return '<p class="s-trong">Đi quanh thôn, ai có dấu ! trên đầu là đang cần người giúp.</p>';
  }
  const act = isActive(q.id);
  const over = isDone(q.id);
  const who = q.giao ? NPCS[q.giao] : null;
  const back = NPCS[turnInNpc(q) ?? ''];
  const goals = goalsOf(q)
    .map((g, i) => {
      const n = goalNeed(g);
      const k = over ? n : goalCount(q.id, i);
      const ok = k >= n;
      const wait = act && q.lanLuot && i > questStep(q.id);
      const text = wait && g.t == 'talk' ? '' : esc(goalText(q, g, foeNameOf));
      // bước sau của việc làm lần lượt thì chưa nói trước, để không lộ chuyện
      return text
        ? `<li class="${ok ? 'ok' : ''}"><span>${ok ? '✓' : '·'} ${text}</span>${n > 1 ? bar(k / n, ok ? '#4f8a3a' : '#c9862c', `${k}/${n}`) : ''}</li>`
        : '';
    })
    .join('');
  const say = who
    ? `<div class="s-loi"><span>${chanDung(who.id, who.art, 3)}</span><p><b>${esc(who.name)}</b> <small>${esc(who.role)}</small><br>${esc(q.tom)}</p></div>`
    : `<p class="v-tom">${esc(q.tom)}</p>`;
  const tra =
    back && (act || (!over && back != who))
      ? `<li class="${isReady(q.id) ? 'nay' : ''}"><span>· Trả việc cho ${esc(back.name)}${placeOf(back.id) ? `, ${esc(placeOf(back.id))}` : ''}</span></li>`
      : '';
  const on = prog.nv.theo.includes(q.id);
  const dang =
    act && !isReady(q.id) && q.thoai.dang[0] ? `<p class="v-nhac">“${esc(fillText(q.thoai.dang[0], q.giao ?? null))}”</p>` : '';
  const btn = act
    ? `<button type="button" class="s-nut son" data-do="di" data-arg="${q.id}">Tự đi tới</button><button type="button" class="s-nut" data-do="theo" data-arg="${q.id}">${on ? 'Bỏ theo dõi' : 'Theo dõi'}</button>`
    : over
      ? ''
      : `<span>Tới gặp ${esc(who?.name ?? '')} để nhận việc</span><button type="button" class="s-nut son" data-do="di" data-arg="${q.id}">Tự đi tới</button>`;
  return `<h3>${esc(q.ten)}<small>${KIND[q.loai]}${q.vung ? ` · ${REGIONS[q.vung].dl}` : ''}</small></h3>${say}<div class="s-cuon v-chi" data-cuon="viecChi"><h3>Phải làm</h3><ul class="v-muc">${goals || (tra ? '' : '<li>· Không có gì khó</li>')}${tra}</ul>${dang}<h3>Thưởng</h3><p class="v-thuong">${rewardHtml(q)}</p>${over ? `<h3>Chuyện đã xảy ra</h3><p>${esc(q.ket)}</p>` : ''}</div><div class="s-day giua">${btn}</div>`;
}

export const questPage: BookPage = {
  tab: 'Nhiệm vụ',
  title: 'Nhiệm vụ',
  key: 'T',
  sig: () => [picked, prog.nv, build.reg, world.zone?.id, current()?.id, questWay(current()?.id ?? '')?.zone],
  left,
  right,
  tip: () => null,
  act(name, arg) {
    if (name == 'xem') {
      picked = arg;
    } else if (name == 'theo') {
      setTracked(arg, !prog.nv.theo.includes(arg));
    } else if (name == 'di' && walkToQuest(arg)) {
      closeBook();
    }
  },
  open() {
    picked = '';
  },
};
