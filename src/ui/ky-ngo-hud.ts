// Ô báo kỳ ngộ dưới bản đồ nhỏ và chấm đỏ trên nút Phúc lợi (T41). Bấm vào thì tự đi tới. Từ T52 chỉ còn hình và đồng hồ,
// đang dự mới hiện thêm dòng làm tới đâu; tên và nơi mở nằm trong nhãn rê chuột.
import { $ } from '../core/env';
import { clockText } from '../core/gio';
import { goKyNgo, knTin, type KnTin } from '../core/ky-ngo';
import { dist } from '../core/math';
import { plAny } from '../core/phuc-loi';
import { ctAny } from '../core/cong-tich';
import { game } from '../core/state';
import { setText } from './hud';
import { bareIcon } from './icons';
import { openBook } from './sach';

let at = -9;
let tin: KnTin | null = null;

export function initKnHud(): void {
  const el = $('#kyNgo') as HTMLButtonElement;
  el.addEventListener('pointerdown', (e) => e.stopPropagation());
  el.onclick = () => {
    // chưa mở, hoặc không tự đi được thì đưa tới trang ghi lịch
    if (!tin?.mo || !goKyNgo(tin.luot)) {
      openBook('pl');
    }
    el.blur();
  };
}

/** Gọi mỗi khung, tự hạn chế còn bốn lần mỗi giây */
export function drawKnHud(): void {
  const el = $('#kyNgo') as HTMLElement;
  if (!game || game.mode != 'world') {
    el.hidden = true;
    return;
  }
  if (game.t - at < 0.25 && game.t >= at) {
    return;
  }
  at = game.t;
  const dot = plAny() || ctAny();
  $('#bQua').classList.toggle('cham', dot);
  $('#bMenu').classList.toggle('cham', dot);
  tin = knTin();
  el.hidden = !tin;
  if (!tin) {
    return;
  }
  el.style.setProperty('--c', tin.c);
  el.classList.toggle('mo', tin.mo);
  const img = $('#kyNgo img') as HTMLImageElement;
  if (img.dataset.ic != tin.ic) {
    img.dataset.ic = tin.ic;
    img.src = bareIcon(44, tin.ic);
  }
  setText($('#kyNgo b'), tin.ten);
  setText($('#kyNgo i'), clockText(tin.con));
  const d = tin.way ? Math.round(dist(game.p, tin.way) / 50) * 5 : 0;
  const chu = d > 10 ? `${tin.chu} · ${d} bước` : tin.chu;
  setText($('#kyNgo span'), tin.dang ? chu : '');
  el.classList.toggle('dang', tin.dang);
  Object.assign(el.dataset, {
    nhan: tin.mo ? tin.ten : `${tin.ten}, còn ${clockText(tin.con)} nữa mới mở`,
    phu: `${tin.dang ? chu : `Ở ${tin.chu}`}. Bấm để ${tin.mo ? 'tự đi tới' : 'xem lịch'}`,
  });
}
