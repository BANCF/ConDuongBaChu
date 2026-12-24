// Bảng tạm dừng, kết quả, chuyển màn.
import { wakeAudio } from '../core/audio';
import { $ } from '../core/env';
import { build, game, heroName, running, setRunning, startMode } from '../core/state';
import { currentRegion } from '../core/world';
import { REGIONS } from '../data/regions';
import { WEAPONS } from '../data/weapons';
import { cam, resize, showRegion, toPxX, toPxY } from '../render/view';
import { closeBigMap } from './ban-do';
import { hasNewVersion, reloadPage } from './ban-thu';
import { closeSettings, openSettings } from './cai-dat';
import { buildPads } from './hud';
import { closeBook } from './sach';
import { syncWho } from './trang-nhan-vat';

export interface ScreenHooks {
  onBeforeLeavePlay?: () => void;
  onPause?: () => void;
  onEnterWorld?: () => void;
  onSwitchCharacter?: () => void;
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
  closeSettings();
  $('#ov').hidden = true;
  setRunning(true);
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
  syncWho();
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
  closeBook();
  screenHooks.onPause?.();
  const armed = build.wp.length > 0;
  const holding = armed ? build.wp.map((w) => WEAPONS[w].n).join(' và ') : 'Tay không';
  const saveNote = screenHooks.hasSaveError?.() ? ' Máy không cho lưu. Hãy về chọn nhân vật để xuất file.' : '';
  const extra: [string, () => void][] = [];
  if (game.mode != 'world') {
    extra.push(['Về thế giới', () => screenHooks.onEnterWorld?.()]);
  } else if (armed) {
    extra.push([
      'Ra sân luyện công',
      () => {
        screenHooks.onBeforeLeavePlay?.();
        startMode('train');
      },
    ]);
  }
  if (hasNewVersion()) {
    extra.push(['Tải lại để lên bản mới', () => void reloadPage()]);
  }
  openSettings({
    line: `${heroName ? heroName + '. ' : ''}${holding}.${saveNote}${hasNewVersion() ? ' Có bản mới, tải lại ở thẻ Khác.' : ''}`,
    extra,
    onResume: resumeGame,
    onSwitchCharacter: () => screenHooks.onSwitchCharacter?.(),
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
      ['Về thế giới', () => screenHooks.onEnterWorld?.()],
      ['Về chọn nhân vật', () => screenHooks.onSwitchCharacter?.()],
    ],
  );
}
