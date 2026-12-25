// Dòng chỉ dẫn việc kế tiếp (T30). Từ T52: câu mới hiện vài giây rồi thu vào ngọn đèn nhỏ, rê chuột hoặc chạm thì đọc lại.
import { guideText } from '../core/chi-dan';
import { $ } from '../core/env';
import { on } from '../core/events';
import { game } from '../core/state';
import { setText } from './hud';
import { cutIcon } from './sach-ve';
import { hasTrack } from './viec-hud';

/** Tính lại năm lần mỗi giây là đủ, khỏi dò khu và túi đồ ở mọi khung hình */
const NHIP_MS = 200;
/** Câu mới nằm trên màn chừng này giây của game */
const DOC = 7;

let luc = -1e9;
let cau: string | null = null;
/** Câu bỏ hết số: "tu vi 45%" sang "46%" thì vẫn là câu cũ */
let khoa = '';
let tu = 0;

/** Gọi mỗi khung */
export function drawGuide(): void {
  if (!game || game.mode === 'menu') {
    return;
  }
  const el = $('#goal') as HTMLElement;
  const nay = performance.now();
  // đã có dòng theo dõi nhiệm vụ thì chỉ nói chuyện gấp
  if (nay - luc > NHIP_MS) {
    luc = nay;
    cau = guideText(document.body.classList.contains('touch'), hasTrack());
  }
  el.hidden = !cau;
  if (!cau) {
    khoa = '';
    return;
  }
  const k = cau.replace(/[\d.,]+/g, '');
  if (k != khoa) {
    khoa = k;
    tu = game.t;
  }
  const gon = game.t - tu > DOC || game.t < tu;
  const img = el.firstElementChild as HTMLImageElement;
  if (!img.src) {
    img.src = cutIcon('i/nguyet_dang');
  }
  setText(el.lastElementChild, cau);
  el.classList.toggle('gon', gon);
  const nhan = gon ? cau : '';
  if ((el.dataset.phu ?? '') != nhan) {
    if (gon) {
      Object.assign(el.dataset, { nhan: 'Chỉ dẫn', phu: cau });
    } else {
      delete el.dataset.nhan;
      delete el.dataset.phu;
    }
  }
}

export function initGuide(): void {
  // sang khu khác, hay tháp vừa mời chọn phúc, thì câu cũ không còn đúng: tính lại ngay
  for (const ev of ['zone', 'thap'] as const) {
    on(ev, () => (luc = -1e9));
  }
  const el = $('#goal') as HTMLElement;
  el.addEventListener('pointerdown', (e) => e.stopPropagation());
  // bấm ngọn đèn thì câu hiện ra lại
  el.addEventListener('click', () => {
    tu = game?.t ?? 0;
  });
}
