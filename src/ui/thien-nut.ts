// Nút Thiền cạnh cụm chiêu và phím V (docs/11). Chỉ hiện khi ngồi được hoặc đang thiền.
import { $ } from '../core/env';
import { canRefine, danDienCap, prog } from '../core/progress';
import { game, build, running } from '../core/state';
import { canMeditate, isMeditating, toggleThien } from '../core/thien';
import { setText } from './hud';

const touch = () => document.body.classList.contains('touch');

const anyRefinable = () => build.path.some((q) => canRefine(q, build.path));

/** Gọi mỗi khung */
export function drawThienButton() {
  const btn = $('#bThien') as HTMLButtonElement;
  if (!btn) {
    return;
  }
  const on = isMeditating();
  const inWorld = !!game && game.mode == 'world' && running && !game.over;
  // máy tính có phím V nên chỉ hiện khi đan điền đã quá nửa; cảm ứng hiện khi có gì để luyện
  const worth = touch() ? prog.linhKhi >= 1 || anyRefinable() : prog.linhKhi >= danDienCap() * 0.5 || anyRefinable();
  const show = inWorld && (on || (worth && canMeditate()));
  btn.hidden = !show;
  if (!show) {
    return;
  }
  const label = on ? 'Ngừng thiền' : 'Ngồi thiền';
  setText(btn, touch() ? label : `${label} (V)`);
  btn.setAttribute('aria-pressed', on ? 'true' : 'false');
}

export function initThienButton() {
  const btn = $('#bThien') as HTMLButtonElement;
  btn.addEventListener('pointerdown', (e) => e.stopPropagation());
  btn.onclick = () => {
    toggleThien();
    btn.blur();
  };
}
