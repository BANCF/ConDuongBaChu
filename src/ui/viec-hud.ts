// Dòng theo dõi nhiệm vụ dưới thanh máu (T08): mũi tên chỉ hướng, bước đang làm, khoảng cách. Tên việc và nơi phải tới
// nằm trong nhãn rê chuột (T52), trình đọc màn hình vẫn đọc được.
import { trackLines, type TrackLine } from '../core/chi-duong';
import { $ } from '../core/env';
import { dist } from '../core/math';
import { isActive, questOf } from '../core/nhiem-vu';
import { game } from '../core/state';
import { getZone, world } from '../core/world';
import { esc } from './sach-mon';
import { tapTrack } from './tu-di-nut';

let lines: TrackLine[] = [];
let sig = '';
let at = -9;

/** Đứng gần hơn chừng này thì không cần mũi tên nữa */
const NEAR = 60;

/** Đang theo dõi việc đã nhận: có thì dòng chỉ dẫn chỉ nói chuyện gấp */
export const hasTrack = () => lines.some((l) => isActive(l.id));

export function initTrack() {
  const el = $('#viec') as HTMLElement;
  el.addEventListener('pointerdown', (e) => e.stopPropagation());
  el.addEventListener('click', (e) => {
    const row = (e.target as HTMLElement).closest('[data-di]') as HTMLElement | null;
    if (row) {
      tapTrack(row.dataset.di!);
    }
  });
}

export function drawTrack() {
  const el = $('#viec') as HTMLElement;
  if (!game || game.mode != 'world') {
    lines = [];
    el.hidden = true;
    sig = '';
    return;
  }
  let fresh = false;
  if (game.t - at > 0.2 || game.t < at) {
    at = game.t;
    lines = trackLines();
    fresh = true;
  }
  el.hidden = !lines.length || !!world.zone?.instance;
  const now = lines.map((l) => `${l.id}|${l.ten}|${l.chu}|${l.xong}|${l.way?.zone ?? ''}|${l.way?.tran ?? ''}`).join('/');
  if (now != sig) {
    sig = now;
    el.innerHTML = lines
      .map((l) => {
        const far =
          l.way && l.way.zone != world.zone?.id
            ? `ở ${esc(getZone(l.way.zone)!.name)}${l.way.tran ? ', qua Truyền Tống Trận' : ''}`
            : '';
        const lop = [l.xong ? 'xong' : '', questOf(l.id)?.loai == 'chinh' || !l.id ? 'chinh' : ''].join(' ').trim();
        return `<div class="${lop}" role="button" data-di="${l.id}" data-nhan="${esc(l.ten)}" data-phu="${[far && far[0].toUpperCase() + far.slice(1), 'Bấm để tự đi tới'].filter(Boolean).join('. ')}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1l6 15-6-4-6 4z"/></svg><p><b class="an-mat">${esc(l.ten)}.</b> ${esc(l.chu)}<small class="an-mat"> · ${far}</small></p><i></i></div>`;
      })
      .join('');
  }
  if (fresh) {
    // bảng tin và tên khu nằm ngay dưới khối này, dài ngắn gì cũng không đè lên nhau
    document.body.style.setProperty('--duoi', `${Math.round($('#bars').getBoundingClientRect().bottom) + 10}px`);
  }
  const p = game.p;
  lines.forEach((l, i) => {
    const row = el.children[i] as HTMLElement;
    const arrow = row.firstElementChild as SVGElement;
    const d = l.way ? dist(p, l.way) : 0;
    const show = !!l.way && d > NEAR;
    // mũi tên quay từng nấc 6 độ, số bước làm tròn 5 để không nhấp nháy
    const deg = show ? Math.round(((Math.atan2(l.way!.y - p.y, l.way!.x - p.x) * 180) / Math.PI + 90) / 6) * 6 : 0;
    const tr = `rotate(${deg}deg)`;
    if (arrow.style.transform != tr) {
      arrow.style.transform = tr;
    }
    arrow.classList.toggle('an', !show);
    const s = show ? `${Math.max(5, Math.round(d / 50) * 5)} bước` : '';
    const num = row.lastElementChild as HTMLElement;
    if (num.textContent != s) {
      num.textContent = s;
    }
  });
}
