// Thẻ chọn trong Vấn Tâm Tháp (T43): ba phúc sau mỗi tầng, hoặc hai đường lúc vào tháp. Bấm thẻ hay đứng lên bia trong sân đều được.
import { $ } from '../core/env';
import { on } from '../core/events';
import { game } from '../core/state';
import { chonBia, thapRun } from '../core/thap';
import { thapPhuc } from '../core/thap-phuc';
import { art, esc } from './sach-mon';

/** Thẻ vừa hiện thì chờ bấy lâu mới nhận bấm, kẻo đang đánh lại trúng thẻ */
const CHO = 0.6;
let hien = 0;
let khoa = '';

function draw(): void {
  const el = $('#thapThe') as HTMLElement;
  const r = thapRun();
  const co = !!game && game.mode == 'world' && !!r?.bia.length;
  el.hidden = !co;
  if (!co) {
    khoa = '';
    return;
  }
  const k = r!.phase + r!.tang + r!.bia.map((b) => b.id).join();
  if (k != khoa) {
    khoa = k;
    hien = game.t;
    const mang = thapPhuc();
    el.innerHTML = r!.bia
      .map(
        (b, i) =>
          `<button type="button" data-i="${i}" style="--c:${b.c}" aria-label="${esc(`${b.n}: ${b.d}`)}"><span>${art(b.ic, 1)}<b>${esc(b.n)}</b>${mang[b.id] ? `<i>đã ${mang[b.id]}</i>` : ''}</span><small>${esc(b.d)}</small></button>`,
      )
      .join('');
  }
  el.querySelectorAll('button').forEach((b, i) => b.classList.toggle('on', i == r!.tren));
}

export function initThap(): void {
  const el = $('#thapThe') as HTMLElement;
  el.addEventListener('pointerdown', (e) => e.stopPropagation());
  el.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button');
    if (b && game.t - hien >= CHO) {
      b.blur();
      chonBia(+b.dataset.i!);
    }
  });
  on('thap', draw);
  on('zone', draw);
  on('mode', draw);
}
