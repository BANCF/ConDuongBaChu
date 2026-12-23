// Bảng tạm dừng, kết quả, chuyển màn.
import { wakeAudio } from '../core/audio';
import { $ } from '../core/env';
import { build, game, running, setRunning, startMode } from '../core/state';
import { currentRegion } from '../core/world';
import { REGIONS } from '../data/regions';
import { WEAPONS } from '../data/weapons';
import {
  cam,
  getZoomLevel,
  getZoomOptions,
  resize,
  setZoomLevel,
  showRegion,
  toPxX,
  toPxY,
  type ZoomLevel,
} from '../render/view';
import { closeBigMap } from './ban-do';
import { buildPads } from './hud';
import { openStage, renderMenu } from './menu';

export interface ScreenHooks {
  onBeforeLeavePlay?: () => void;
  onPause?: () => void;
  onEnterWorld?: () => void;
  hasSaveError?: () => boolean;
}

let screenHooks: ScreenHooks = {};

export function setScreenHooks(hooks: ScreenHooks) {
  screenHooks = hooks;
}

export function showPanel(h: string, p: string, bt: [string, () => void][], keys?: string[][], extraHtml = '') {
  setRunning(false);
  const o = $('#ov');
  o.hidden = false;
  o.firstElementChild.innerHTML = `<h2>${h}</h2><p>${p}</p>${extraHtml}${keys ? `<dl id="keys">${keys.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>` : ''}<div class="btns">${bt.map((q, i) => `<button class="big${i ? ' alt' : ''}" data-i="${i}">${q[0]}</button>`).join('')}</div>`;
  o.querySelectorAll('[data-i]').forEach((e) => (e.onclick = () => bt[e.dataset.i][1]()));
}

export const resumeGame = () => {
  $('#ov').hidden = true;
  setRunning(true);
};

export const backToMenu = () => {
  closeBigMap();
  screenHooks.onBeforeLeavePlay?.();
  $('#game').hidden = true;
  $('#make').hidden = false;
  document.body.classList.remove('play');
  openStage();
  renderMenu();
};

export function enterGame() {
  document.body.classList.add('play');
  $('#make').hidden = true;
  $('#game').hidden = false;
  $('#ov').hidden = true;
  $('#boss').hidden = true;
  $('#boss b').textContent = REGIONS[currentRegion()].boss[1];
  showRegion();
  resize();
  cam.x = toPxX(game.p.x);
  cam.y = toPxY(game.p.y);
  buildPads();
  wakeAudio();
}

export const togglePause = () => {
  if (!game || game.over || game.mode == 'menu') {
    return;
  }
  if (!running) {
    return resumeGame();
  }
  closeBigMap();
  screenHooks.onPause?.();
  const zoomOpts = getZoomOptions();
  const activeZoom = getZoomLevel();
  const zoomHtml = `<div id="zoomRow"><span class="zoom-label">Khung hình</span><div class="zoom-btns" role="group" aria-label="Mức khung hình">${zoomOpts
    .map(
      (o) =>
        `<button type="button" class="zoom-btn" data-zoom="${o.level}" aria-pressed="${o.level === activeZoom}">${o.label}</button>`,
    )
    .join('')}</div></div>`;
  showPanel(
    'Tạm dừng',
    WEAPONS[build.wp[0]].n + ' và ' + WEAPONS[build.wp[1]].n + '.',
    [
      ['Chơi tiếp', resumeGame],
      ['Đổi build', backToMenu],
      [
        game.mode == 'train' ? (build.reg === 'tuyet' ? 'Bước vào thế giới' : 'Vào trận') : 'Ra sân luyện công',
        () => {
          if (game.mode == 'train') {
            if (build.reg === 'tuyet' && screenHooks.onEnterWorld) {
              screenHooks.onEnterWorld();
            } else {
              startMode(build.reg === 'tuyet' ? 'world' : 'fight');
            }
          } else {
            screenHooks.onBeforeLeavePlay?.();
            startMode('train');
          }
        },
      ],
    ],
    [
      ['WASD', 'Di chuyển'],
      ['J, chuột trái', 'Đánh, giữ để ra hết chuỗi đòn'],
      ['K, chuột phải', 'Trọng kích: giữ để tụ, thả để đánh'],
      ['Lướt rồi J', 'Đòn sau lướt'],
      ['1 đến 6', 'Chiêu: khởi, nối, hợp, xuất thân'],
      ['Phím cách', 'Lướt né'],
      ['Q', 'Đổi vũ khí, khí ấn cũ bắn ra'],
      ['H', 'Hồi sinh lực'],
      ['M', 'Bản đồ lớn'],
      ['- / =', 'Thu xa hoặc phóng gần khung hình'],
      ['Esc', 'Đóng bảng hoặc tạm dừng'],
    ],
    zoomHtml,
  );
  const o = $('#ov');
  const syncZoomBtns = () => {
    const cur = getZoomLevel();
    o.querySelectorAll('[data-zoom]').forEach((btn: HTMLButtonElement) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.zoom === cur));
    });
  };
  o.querySelectorAll('[data-zoom]').forEach((btn: HTMLButtonElement) => {
    btn.onclick = () => {
      const lv = btn.dataset.zoom as ZoomLevel | undefined;
      if (lv) {
        setZoomLevel(lv);
        syncZoomBtns();
      }
    };
  });
};

export function showResult() {
  const w = game.over.win;
  const saveNote = screenHooks.hasSaveError?.() ? ' Máy không cho lưu. Hãy về màn chọn ô để xuất file giữ nhân vật.' : '';
  showPanel(
    w ? 'Vượt ải' : 'Bại trận',
    (w
      ? `Hạ ${game.kills} quái trong ${Math.round(game.t)} giây, kích ${game.reactions || 0} phản ứng thuộc tính.`
      : `Dừng ở đợt ${game.wave + 1}, hạ ${game.kills} quái. Vùng đỏ trên đất là nơi sắp bị đánh, lướt ra trước khi nó đầy.`) +
      saveNote,
    [
      ['Đánh lại', () => startMode('fight')],
      ['Đổi build', backToMenu],
      ['Ra sân luyện công', () => startMode('train')],
    ],
  );
}
