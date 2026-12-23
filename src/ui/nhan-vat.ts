// Bảng nhân vật (docs/31): mở bằng C, ô đạo hiệu, nút Nhân vật. Không dừng game; bị đánh thì tự đóng.
import { $ } from '../core/env';
import { charSheet, realmName, type CharSheet, type SheetRecord } from '../core/char-sheet';
import { build, game, heroName } from '../core/state';

let getRecord: () => SheetRecord = () => ({ kills: game?.kills ?? 0, bossKills: game?.bossKills ?? 0, playSeconds: 0 });
let open = false;
let lastHtml = '';
let refreshClock = 0;

/** main.ts cho biết thành tích đã lưu cộng phần đang chơi */
export function setCharRecordSource(fn: () => SheetRecord) {
  getRecord = fn;
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

const rows = (list: [string, string][]) =>
  `<dl class="ch-stats">${list.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl>`;

export function sheetHtml(s: CharSheet): string {
  const paths = s.pathRows
    .map(
      (r) =>
        `<li class="ch-path${r.on ? '' : ' off'}" data-path="${r.id}"><b>${esc(r.name)}</b><span class="ch-share">${
          r.on ? `Nhận ${Math.round(r.share * 100)}% sức mạnh mạch` : 'Chưa chọn'
        }</span><small>${esc(r.effects.join(', '))}</small><small class="ch-soon">Điểm đạo: có từ khi tu vi (T02)</small></li>`,
    )
    .join('');
  const wp = s.weapon;
  const weapon = wp.bare
    ? `<p>Tay không. Tới thợ rèn Thạch Đại Ngưu ở Tuyết Khê Thôn để nhận vũ khí.</p>`
    : `<p><b>${esc(wp.held)}</b>${wp.spare ? `<br><span class="ch-dim">Dự phòng: ${esc(wp.spare)}</span>` : ''}</p>${
        wp.skills.length ? `<p class="ch-dim">Chiêu: ${esc(wp.skills.join(', '))}</p>` : ''
      }`;
  // thứ tự đọc trên điện thoại một cột: đầu, chỉ số, ba mạch, vũ khí, thành tích; màn rộng xếp lại bằng vùng lưới
  return `<section class="ch-sec ch-head">${rows([
    ['Đại lục', s.region],
    ['Xuất thân', s.origin],
    ['Đại đạo', s.paths],
    ['Linh căn', s.roots],
  ])}</section><section class="ch-sec ch-num"><h3>Chỉ số</h3>${rows(s.stats)}</section><section class="ch-sec ch-mach"><h3>Ba mạch</h3><ul class="ch-paths">${paths}</ul></section><section class="ch-sec ch-wp"><h3>Vũ khí</h3>${weapon}</section><section class="ch-sec ch-rec"><h3>Thành tích</h3>${rows(s.record)}</section>`;
}

function render(force = false) {
  if (!game) {
    return;
  }
  const s = charSheet(game.p, getRecord());
  $('#charName').textContent = s.name;
  $('#charRealm').textContent = s.realm;
  const html = sheetHtml(s);
  if (force || html !== lastHtml) {
    lastHtml = html;
    $('#charBody').innerHTML = html;
  }
}

export const isCharPanelOpen = () => open;

export function openCharPanel() {
  if (!game || game.mode == 'menu') {
    return;
  }
  open = true;
  $('#charPanel').hidden = false;
  $('#bChar')?.setAttribute('aria-expanded', 'true');
  render(true);
  ($('#bCharClose') as HTMLButtonElement).focus({ preventScroll: true });
}

export function closeCharPanel() {
  if (!open) {
    return;
  }
  open = false;
  $('#charPanel').hidden = true;
  $('#bChar')?.setAttribute('aria-expanded', 'false');
}

export function toggleCharPanel() {
  if (open) {
    closeCharPanel();
  } else {
    openCharPanel();
  }
}

/** Gọi mỗi khung: cập nhật số khi bảng đang mở, 4 lần mỗi giây */
export function drawCharPanel(dt: number) {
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

/** Ô đạo hiệu góc trái trên */
export function syncWho() {
  const n = $('#whoName');
  const r = $('#whoRealm');
  if (n) {
    n.textContent = heroName || 'Vô danh';
  }
  if (r) {
    r.textContent = realmName(build.path[0]);
  }
}

export function initCharPanel() {
  ($('#bCharClose') as HTMLButtonElement).onclick = () => closeCharPanel();
  const who = $('#bWho') as HTMLButtonElement;
  who.addEventListener('pointerdown', (e) => e.stopPropagation());
  who.onclick = () => {
    toggleCharPanel();
    who.blur();
  };
  $('#charPanel').addEventListener('pointerdown', (e: Event) => e.stopPropagation());
}
