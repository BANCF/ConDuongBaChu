// Nút thiền: ô hoa sen nhỏ cuối thanh tu vi (T32) và phím V (docs/11), chỉ hiện khi ngồi được hoặc đang thiền.
// Đang thiền thì dưới người có dòng nhỏ: ngồi bao lâu, được bao nhiêu tu vi (T102, docs/109).
import { $ } from '../core/env';
import { canRefine, danDienCap, prog, waitingBreakthrough } from '../core/progress';
import { game, build, running } from '../core/state';
import { canMeditate, isMeditating, thienSo, toggleThien } from '../core/thien';
import { chuGio, chuNhip, nhipNay, treoCon } from '../core/treo-may';
import { keyLabel } from '../core/tuy-chon';
import { bareIcon } from './icons';

const touch = () => document.body.classList.contains('touch');

const anyRefinable = () => build.path.some((q) => canRefine(q, build.path));

const hai = (n: number) => String(n).padStart(2, '0');
const dongHo = (t: number) => {
  const g = Math.floor(t / 3600);
  const p = Math.floor(t / 60) % 60;
  return `${g ? `${g}:${hai(p)}` : p}:${hai(Math.floor(t) % 60)}`;
};

/** Dòng nhỏ lúc đang thiền, đổi mỗi giây một lần */
function drawSo(inWorld: boolean) {
  const o = $('#thienSo');
  const s = inWorld ? thienSo() : null;
  if (o.hidden != !s) {
    o.hidden = !s;
  }
  if (!s) {
    return;
  }
  const cho = waitingBreakthrough()
    ? 'Tu vi đã đầy'
    : `Tu vi +${Math.floor(s.duoc).toLocaleString('vi-VN')} · ${chuNhip(s.nhip)}/phút`;
  const chu = `${dongHo(s.t)} · ${cho}`;
  if (o.textContent != chu) {
    o.textContent = chu;
    o.classList.toggle('no', s.no);
  }
}

/** Gọi mỗi khung */
export function drawThienButton() {
  const btn = $('#bThien') as HTMLButtonElement;
  if (!btn) {
    return;
  }
  const on = isMeditating();
  const inWorld = !!game && game.mode == 'world' && running && !game.over;
  // còn hấp thu được hoặc có mạch để luyện thì mời ngồi
  const worth = !waitingBreakthrough() || anyRefinable();
  const show = inWorld && (on || (worth && canMeditate()));
  btn.hidden = !show;
  drawSo(inWorld);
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
  const con = treoCon();
  const nhanh = waitingBreakthrough() ? 'Tu vi đã đầy' : `Hấp thu ${chuNhip(nhipNay())} tu vi mỗi phút`;
  const phu = `${nhanh}. ${con > 0 ? `Hôm nay còn ${chuGio(con)} đủ nhịp` : 'Kinh mạch đã no, mai lại đủ nhịp'}`;
  if (btn.dataset.phu != phu) {
    btn.dataset.phu = phu;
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
