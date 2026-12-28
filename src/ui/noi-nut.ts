// Gợi ý liên chiêu trên nút chiêu (T107, docs/114): vòng mờ là đang chờ đủ nhịp, vòng sáng là bấm được, vòng cạn dần theo cửa sổ.
import { lcGoi } from '../core/lien-chieu';
import { castSlots } from '../core/rules';
import { game } from '../core/state';

interface Nut {
  id: string;
  el: HTMLElement;
}
let nghi = 0;
let cu = '';

/** Gọi mỗi khung hình từ HUD; cứ 60 phần nghìn giây mới hỏi lõi một lần */
export function capNoi(nut: readonly Nut[]): void {
  if (game.t < nghi && nghi - game.t < 0.1) {
    return;
  }
  nghi = game.t + 0.06;
  const g = lcGoi();
  const id = g ? (g.doi ? 'swap' : 's' + castSlots().indexOf(g.ke)) : '';
  const phan = g ? Math.round(g.phan * 40) / 40 : 0;
  const ma = `${id}|${g?.san ? 1 : 0}|${phan}`;
  if (ma === cu) {
    return;
  }
  cu = ma;
  for (const b of nut) {
    const la = b.id === id;
    b.el.classList.toggle('noi', la);
    b.el.classList.toggle('noi-san', la && !!g && (g.san || g.doi));
    if (la) {
      b.el.style.setProperty('--noi', String(phan));
    }
  }
}
/** Dựng lại hàng nút thì vẽ lại từ đầu */
export const quenNoi = (): void => {
  cu = '';
  nghi = 0;
};
