// Nút thiền: ô hoa sen nhỏ cuối thanh tu vi (T32) và phím V (docs/11). Chỉ hiện khi ngồi được hoặc đang thiền.
import { $ } from '../core/env';
import { canRefine, danDienCap, prog } from '../core/progress';
import { game, build, running } from '../core/state';
import { canMeditate, isMeditating, toggleThien } from '../core/thien';
import { keyLabel } from '../core/tuy-chon';
import { bareIcon } from './icons';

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
  const img = btn.firstElementChild as HTMLImageElement;
  if (!img.src) {
    img.src = bareIcon(44, 'i/lotuslamp');
  }
  const label = on ? 'Ngừng thiền' : 'Ngồi thiền';
  if (btn.dataset.nhan != label) {
    btn.dataset.nhan = label;
    btn.setAttribute('aria-label', touch() ? label : `${label} (${keyLabel('KeyV')})`);
  }
  btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  btn.classList.toggle('day', !on && prog.linhKhi >= danDienCap());
}

export function initThienButton() {
  const btn = $('#bThien') as HTMLButtonElement;
  btn.addEventListener('pointerdown', (e) => e.stopPropagation());
  btn.onclick = () => {
    toggleThien();
    btn.blur();
  };
}
