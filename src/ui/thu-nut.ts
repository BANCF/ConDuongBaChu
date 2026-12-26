// Nút lên xuống tọa kỵ cạnh thanh tu vi (T59, docs/87): hình con đang chọn, sáng khi đang bật cưỡi. Chưa có tọa kỵ thì không hiện. Phím X.
import { $ } from '../core/env';
import { prog } from '../core/progress';
import { game, running } from '../core/state';
import { batCuoi } from '../core/thu-cuoi';
import { keyLabel } from '../core/tuy-chon';
import { THU } from '../data/thu-cuoi';
import { hinhNet } from './hinh-net';
import { cutIcon } from './sach-ve';

/** Gọi mỗi khung */
export function drawThuButton() {
  const btn = $('#bCuoi') as HTMLButtonElement;
  if (!btn) {
    return;
  }
  const id = prog.thu.ky;
  const show = !!id && !!game && game.mode == 'world' && running && !game.over;
  btn.hidden = !show;
  if (!show) {
    return;
  }
  const img = btn.firstElementChild as HTMLImageElement;
  const src = hinhNet(THU[id].ic) || cutIcon('i/compass');
  if (img.getAttribute('src') != src) {
    img.src = src;
  }
  const label = prog.thu.cuoi ? 'Xuống lưng thú' : `Cưỡi ${THU[id].n}`;
  if (btn.dataset.nhan != label) {
    btn.dataset.nhan = label;
    btn.setAttribute('aria-label', document.body.classList.contains('touch') ? label : `${label} (${keyLabel('KeyX')})`);
  }
  btn.setAttribute('aria-pressed', prog.thu.cuoi ? 'true' : 'false');
}

export function initThuButton() {
  const btn = $('#bCuoi') as HTMLButtonElement;
  btn.addEventListener('pointerdown', (e) => e.stopPropagation());
  btn.onclick = () => {
    batCuoi();
    btn.blur();
  };
}
