// Bảng nhân vật (docs/31): mở bằng C, ô đạo hiệu, nút Nhân vật. Nằm sát cạnh trái, không dừng game.
// Trên máy cảm ứng bảng che cần di chuyển nên bị đánh thì tự đóng; máy tính thì để mở.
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

const group = (title: string, list: [string, string][]) =>
  `<section class="ch-sec"><h3>${esc(title)}</h3>${rows(list)}</section>`;

/** Bảng dọc sát cạnh trái: đầu, tu vi, ba mạch, linh căn, chỉ số theo nhóm, vũ khí, thành tích */
export function sheetHtml(s: CharSheet): string {
  const share = (r: CharSheet['pathRows'][number]) => (r.on ? `${Math.round(r.share * 100)}%` : 'Chưa chọn');
  const paths = s.pathRows
    .map(
      (r) =>
        `<li class="ch-path${r.on ? '' : ' off'}" data-path="${r.id}" title="${esc(r.effects.join(', '))}"><span class="ch-k">${esc(
          r.name,
        )}</span><b>${share(r)}</b><button type="button" class="ch-plus" disabled aria-label="Cộng điểm đạo vào ${esc(
          r.name,
        )}: sắp có">+</button></li>`,
    )
    .join('');
  const effects = s.pathRows
    .filter((r) => r.on)
    .map((r) => `<li><b>${esc(r.name)}</b>: ${esc(r.effects.join(', '))}</li>`)
    .join('');
  const roots = s.rootChips
    .map((r, i) => `<li style="--el:${r.color}"><span class="ch-k">Linh căn ${i + 1}</span><b>${esc(r.name)}</b></li>`)
    .join('');
  const wp = s.weapon;
  const weapon = wp.bare
    ? `<p>Tay không. Tới thợ rèn Thạch Đại Ngưu ở Tuyết Khê Thôn để nhận vũ khí.</p>`
    : `${rows([
        ['Đang cầm', wp.held],
        ...(wp.spare ? [['Dự phòng', wp.spare] as [string, string]] : []),
      ])}${wp.skills.length ? `<p class="ch-dim">Chiêu: ${esc(wp.skills.join(', '))}</p>` : ''}`;
  return `<div class="ch-top"><p class="ch-name">${esc(s.name)}</p><p class="ch-realm">${esc(s.realm)}</p><p class="ch-dim">${esc(
    `${s.origin} · ${s.paths} · ${s.region}`,
  )}</p></div><div class="ch-bar" aria-hidden="true"><i></i><span>Tu vi: sắp có</span></div><p class="ch-note">Tu luyện, lên kỳ và đột phá: sắp có</p><ul class="ch-paths">${paths}</ul><p class="ch-pts">Điểm đạo: 0</p><ul class="ch-fx">${effects}</ul><ul class="ch-roots">${roots}</ul>${s.groups
    .map((g) => group(g.title, g.rows))
    .join('')}<section class="ch-sec"><h3>Vũ khí</h3>${weapon}</section>${group('Thành tích', s.record)}`;
}

function render(force = false) {
  if (!game) {
    return;
  }
  const s = charSheet(game.p, getRecord());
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
