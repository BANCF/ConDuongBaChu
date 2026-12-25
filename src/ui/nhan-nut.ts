// Nhãn của các nút chỉ có hình (T52, docs/59): rê chuột hoặc đi phím Tab tới thì hiện tên, màn chạm thì giữ ngón tay.
// Phần tử cần nhãn ghi data-nhan="Tên". Thêm data-nhan-phim="KeyC" thì in phím đang gán, data-phu là dòng nhỏ,
// data-ben là phía đặt nhãn: duoi (mặc định), tren, phai, trai.
import { $ } from '../core/env';
import { clamp } from '../core/math';
import { keyLabel } from '../core/tuy-chon';

/** Màn chạm: giữ ngón tay chừng này thì hiện tên; nhích quá bấy nhiêu điểm thì thôi */
const GIU_MS = 380;
const NHICH = 10;
/** Nhấc tay rồi nhãn còn nằm lại bấy lâu cho kịp đọc */
const NAN_MS = 1400;
const HO = 7;
const LE = 6;

/** Nút đang hiện nhãn, và nút vừa bấm: chuột còn nằm trên nó thì khỏi hiện lại */
let cua: HTMLElement | null = null;
let vuaBam: HTMLElement | null = null;
let chu = '';
let henGiu = 0;
let henTat = 0;
/** Giữ tay để xem tên thì lúc nhấc lên không tính là bấm nút */
let nuot: HTMLElement | null = null;
let dat: { x: number; y: number } | null = null;
/** Chuột thật đang dùng. Chạm xong thì trình duyệt vẫn báo "chuột" ở chỗ vừa chạm, không tính là rê. */
let laChuot = true;

const hop = () => $('#nhan') as HTMLElement;
const tim = (t: EventTarget | null): HTMLElement | null =>
  t instanceof Element ? (t.closest('[data-nhan]') as HTMLElement | null) : null;

function the(ten: string, noi: string): HTMLElement {
  const e = document.createElement(ten);
  e.textContent = noi;
  return e;
}

function tat(): void {
  cua = null;
  clearTimeout(henTat);
  const h = hop();
  if (!h.hidden) {
    h.hidden = true;
  }
}

/** Cất nhãn đang hiện: chỗ đó đã mở ra thứ nói rõ hơn */
export function catNhan(): void {
  vuaBam = cua ?? vuaBam;
  tat();
}

function ve(el: HTMLElement): void {
  const { nhan = '', nhanPhim: phim = '', phu = '' } = el.dataset;
  const key = !phim || document.body.classList.contains('touch') ? '' : phim == 'Escape' ? 'Esc' : keyLabel(phim);
  const h = hop();
  const moi = [nhan, key, phu].join('|');
  if (moi != chu) {
    chu = moi;
    h.replaceChildren(the('b', nhan), ...(key ? [the('kbd', key)] : []), ...(phu ? [the('small', phu)] : []));
  }
  h.hidden = false;
  const r = el.getBoundingClientRect();
  const w = h.offsetWidth;
  const cao = h.offsetHeight;
  const ben = (el.closest('[data-ben]') as HTMLElement | null)?.dataset.ben ?? 'duoi';
  const ngang = ben == 'phai' || ben == 'trai';
  const x = ben == 'phai' ? r.right + HO : ben == 'trai' ? r.left - HO - w : r.left + (r.width - w) / 2;
  const y = ngang ? r.top + (r.height - cao) / 2 : ben == 'tren' ? r.top - HO - cao : r.bottom + HO;
  const s = `translate(${Math.round(clamp(x, LE, innerWidth - w - LE))}px, ${Math.round(clamp(y, LE, innerHeight - cao - LE))}px)`;
  if (h.style.transform != s) {
    h.style.transform = s;
  }
}

function hien(el: HTMLElement): void {
  clearTimeout(henTat);
  cua = el;
  ve(el);
}

/** Có thứ khác trùm lên nút: cuốn sách, bản đồ lớn, bảng nói chuyện */
function biChe(el: HTMLElement): boolean {
  const r = el.getBoundingClientRect();
  const t = r.width ? document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) : null;
  return !t || !el.contains(t);
}

/** Gọi mỗi khung: số trên nhãn chạy theo, nút mất hoặc bị che thì nhãn mất theo */
export function drawNhan(): void {
  if (!cua) {
    return;
  }
  if (!cua.isConnected || !cua.dataset.nhan || biChe(cua)) {
    tat();
  } else {
    ve(cua);
  }
}

export function initNhan(): void {
  const g = $('#game') as HTMLElement;
  g.addEventListener(
    'pointerover',
    (e) => {
      if (e.pointerType != 'mouse' || !laChuot) {
        return;
      }
      const el = tim(e.target);
      if (el && el === vuaBam) {
        return;
      }
      vuaBam = null;
      if (!el) {
        tat();
      } else if (el !== cua) {
        hien(el);
      }
    },
    true,
  );
  document.documentElement.addEventListener('pointerleave', tat);
  g.addEventListener('focusin', (e) => {
    const el = tim(e.target);
    if (el?.matches(':focus-visible')) {
      hien(el);
    }
  });
  g.addEventListener('focusout', tat);
  g.addEventListener(
    'pointerdown',
    (e) => {
      clearTimeout(henGiu);
      nuot = null;
      if (e.pointerType == 'mouse') {
        vuaBam = tim(e.target);
        tat();
        return;
      }
      laChuot = false;
      tat();
      // ô chiêu thì giữ tay là đang đánh
      const el = tim(e.target);
      if (!el || el.closest('#pad')) {
        return;
      }
      dat = { x: e.clientX, y: e.clientY };
      henGiu = window.setTimeout(() => {
        if (el.isConnected && !biChe(el)) {
          nuot = el;
          hien(el);
        }
      }, GIU_MS);
    },
    true,
  );
  const nhac = () => {
    clearTimeout(henGiu);
    if (nuot && cua) {
      henTat = window.setTimeout(tat, NAN_MS);
    }
  };
  addEventListener('pointerup', nhac, true);
  addEventListener('pointercancel', nhac, true);
  addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType == 'mouse') {
        laChuot ||= !!(e.movementX || e.movementY);
      } else if (dat && Math.hypot(e.clientX - dat.x, e.clientY - dat.y) > NHICH) {
        clearTimeout(henGiu);
        dat = null;
      }
    },
    true,
  );
  g.addEventListener(
    'click',
    (e) => {
      if (nuot?.contains(e.target as Node)) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
      nuot = null;
    },
    true,
  );
  // giữ tay lên hình thì máy Android mở bảng "Lưu ảnh"
  g.addEventListener('contextmenu', (e) => {
    if (tim(e.target)) {
      e.preventDefault();
    }
  });
}
