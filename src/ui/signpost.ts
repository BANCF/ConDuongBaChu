// Bảng biển chỉ đường (p/vsign): bấm vào biển để xem tên khu mà mỗi cổng dẫn tới.
import { $ } from '../core/env';
import { gateDeny } from '../core/packs';
import { getZone } from '../core/world';
import type { Point, Zone } from '../types';

const GATE_DIR_LABEL: Record<string, string> = {
  dong: 'Cổng Đông',
  tay: 'Cổng Tây',
  nam: 'Cổng Nam',
  bac: 'Cổng Bắc',
  kiep: 'Đường lên núi',
  lam: 'Đường vào rừng',
};

let boxEl: HTMLElement | null = null;
let titleEl: HTMLElement | null = null;
let listEl: HTMLElement | null = null;
let closeBtn: HTMLButtonElement | null = null;

/** Tìm biển chỉ đường (p/vsign) tại tọa độ logic vừa bấm. */
export function findSignpostAt(zone: Zone, pt: Point): Point | null {
  for (const pr of zone.props) {
    if (pr.f !== 'p/vsign') {
      continue;
    }
    if (Math.hypot(pt.x - pr.x, pt.y - (pr.y - 10)) <= 38) {
      return { x: pr.x, y: pr.y };
    }
  }
  return null;
}

export function isSignpostOpen(): boolean {
  return !!boxEl && !boxEl.hidden;
}

export function closeSignpost(): void {
  if (boxEl) {
    boxEl.hidden = true;
  }
}

export function openSignpost(zone: Zone): void {
  if (!boxEl || !titleEl || !listEl) {
    return;
  }
  titleEl.textContent = `Biển chỉ đường · ${zone.name}`;
  listEl.innerHTML = '';
  for (const g of zone.gates) {
    const dest = getZone(g.to);
    const dir = GATE_DIR_LABEL[g.id] ?? 'Cổng';
    const destName = dest ? dest.name : g.to;
    const needMsg = gateDeny(g);
    const li = document.createElement('li');
    const dirEl = document.createElement('b');
    dirEl.textContent = `${dir}: `;
    li.appendChild(dirEl);
    li.appendChild(document.createTextNode(destName));
    if (needMsg) {
      const note = document.createElement('small');
      note.textContent = ` (${needMsg})`;
      li.appendChild(note);
    }
    listEl.appendChild(li);
  }
  boxEl.hidden = false;
  closeBtn?.focus();
}

export function initSignpost(): void {
  boxEl = $('#signBox') as HTMLElement | null;
  titleEl = $('#signTitle') as HTMLElement | null;
  listEl = $('#signList') as HTMLElement | null;
  closeBtn = $('#bSignClose') as HTMLButtonElement | null;
  if (closeBtn) {
    closeBtn.onclick = () => closeSignpost();
  }
}
