// Đọc, ghi tùy chọn (T04) vào trình duyệt và áp lên trang; hai thẻ "Hình, tiếng" và "Phím" của Cài đặt.
import { playSound } from '../core/audio';
import { datChuyenDong, mayTatDong, type DongLevel } from '../core/env';
import { emit, on } from '../core/events';
import { pushNews } from '../core/tin';
import {
  ACTIONS,
  CHU_PHIM_LEVELS,
  DONG_LEVELS,
  KHI_LEVELS,
  MAC_LEVELS,
  NET_LEVELS,
  NGUOI_LEVELS,
  NUT_LEVELS,
  RUNG_LEVELS,
  TROI_LEVELS,
  bindKey,
  canBind,
  keyLabel,
  loadOptions,
  opts,
  resetKeys,
  type AuraLevel,
  type ChuPhimLevel,
  type NetLevel,
  type NguoiLevel,
  type SkyLevel,
  type WearLevel,
} from '../core/tuy-chon';
import { dangVeNhe, datVeNhe } from '../render/view';
import { placePads } from './hud';

const KEY = 'lkk.tuyChon';

/** Máy này đã đo thấy chậm: để Tự chọn thì vẽ nhẹ. Nhớ lại cho lần mở sau.
    Mã cũ 'lkk.mayCham' đo lúc còn nạp hình nên hay ghi oan, từ T103 không đọc nữa. */
const CHAM = 'lkk.mayCham2';
let cham = false;

/** Ghi nhận máy này chậm: ai để Tự chọn thì chuyển sang vẽ nhẹ */
export function nhanMayCham(): void {
  cham = true;
  try {
    localStorage.setItem(CHAM, '1');
  } catch {
    // máy không ghi được thì chỉ nhẹ trong lần mở này
  }
  apply();
}

function apply() {
  document.body.style.setProperty('--nut', String(opts.nut));
  placePads();
  datChuyenDong(opts.dong);
  const nhe = opts.net === 'nhe' || (opts.net === 'tu' && cham) || location.search.includes('venhe');
  if (nhe !== dangVeNhe()) {
    datVeNhe(nhe);
  }
}

/** Máy tắt hoạt ảnh mà người chơi chưa chọn gì: nhắc một câu mỗi lần mở, kẻo tưởng hình bị đơ */
let daNhac = false;
function nhacChuyenDong(): void {
  if (!daNhac && opts.dong === 'tu' && mayTatDong()) {
    daNhac = true;
    pushNews('Máy đang tắt hoạt ảnh nên cánh, nước đứng yên. Bật ở Cài đặt, Hình tiếng, Chuyển động.');
  }
}

export function initOptions(): void {
  try {
    loadOptions(JSON.parse(localStorage.getItem(KEY) ?? 'null'));
    cham = localStorage.getItem(CHAM) === '1';
  } catch {
    // không đọc được thì giữ mặc định
  }
  // vào khu thì bảng tin mới bắt đầu, chờ nó dọn xong rồi mới nhắc
  on('zone', () => setTimeout(nhacChuyenDong, 1200));
  apply();
}

function save() {
  apply();
  try {
    localStorage.setItem(KEY, JSON.stringify(opts));
  } catch {
    // máy không ghi được thì chỉ giữ trong lần mở này
  }
}

const picks = (
  id: string,
  label: string,
  list: readonly (readonly [string | number, string])[],
  now: string | number,
  note = '',
) =>
  `<div class="opt-hang"><span class="zoom-label">${label}${note ? `<small>${note}</small>` : ''}</span><div class="zoom-btns" role="group" aria-label="${label}">${list
    .map(
      ([v, n]) =>
        `<button type="button" class="zoom-btn" data-tc="${id}" data-v="${v}" aria-pressed="${v === now}">${n}</button>`,
    )
    .join('')}</div></div>`;

export function looksHtml(): string {
  const touch = document.body.classList.contains('touch');
  return `<div class="opt-hang"><label class="zoom-label" for="optAm">Âm lượng <output id="optAmSo">${Math.round(opts.am * 100)}%</output></label><input type="range" id="optAm" min="0" max="100" step="5" value="${Math.round(opts.am * 100)}"></div>${picks(
    'rung',
    'Rung màn hình',
    RUNG_LEVELS,
    opts.rung,
  )}${picks('khi', 'Khí tức quanh người', KHI_LEVELS, opts.khi, 'Gọn: rồng chỉ hiện lúc ra chiêu hợp')}${picks(
    'troi',
    'Ngày đêm và thời tiết',
    TROI_LEVELS,
    opts.troi,
    'Một ngày dài 24 phút, trời đổi theo từng đại lục',
  )}${picks('net', 'Nét hình', NET_LEVELS, opts.net, 'Nét: vẽ đúng từng điểm màn hình. Nhẹ: đỡ tốn máy, hình thô hơn')}${picks(
    'dong',
    'Chuyển động',
    DONG_LEVELS,
    opts.dong,
    mayTatDong()
      ? 'Máy này đang tắt hoạt ảnh. Chọn Đủ thì cánh vỗ, nước chảy như thường'
      : 'Giảm: cánh, nước đứng yên, màn hình không rung',
  )}${picks('mac', 'Đồ mặc hiện trên người', MAC_LEVELS, opts.mac, 'Tắt thì nhân vật giữ đúng màu áo đã chọn lúc tạo')}${picks(
    'nguoi',
    'Người chơi khác',
    NGUOI_LEVELS,
    opts.nguoi,
    'Gọn: thấy người nhưng không dựng chiêu. Tắt: chơi một mình',
  )}${touch ? picks('nut', 'Cỡ nút chiêu', NUT_LEVELS, opts.nut) : ''}`;
}

export function wireLooks(box: HTMLElement): void {
  const am = box.querySelector('#optAm') as HTMLInputElement;
  am.oninput = () => {
    opts.am = +am.value / 100;
    (box.querySelector('#optAmSo') as HTMLElement).textContent = `${am.value}%`;
  };
  am.onchange = () => {
    save();
    playSound('unlock', 1, 0.5);
  };
  wirePicks(box);
}

/** Các hàng chọn một trong vài mức, dùng chung cho hai thẻ */
function wirePicks(box: HTMLElement): void {
  box.querySelectorAll<HTMLButtonElement>('[data-tc]').forEach((b) => {
    b.onclick = () => {
      const { tc, v } = b.dataset;
      if (tc == 'rung') {
        opts.rung = +v!;
      } else if (tc == 'nut') {
        opts.nut = +v!;
      } else if (tc == 'troi') {
        opts.troi = v as SkyLevel;
      } else if (tc == 'nguoi') {
        opts.nguoi = v as NguoiLevel;
      } else if (tc == 'net') {
        opts.net = v as NetLevel;
      } else if (tc == 'dong') {
        opts.dong = v as DongLevel;
      } else if (tc == 'mac') {
        opts.mac = v as WearLevel;
      } else if (tc == 'chuPhim') {
        opts.chuPhim = v as ChuPhimLevel;
      } else {
        opts.khi = v as AuraLevel;
      }
      save();
      box.querySelectorAll(`[data-tc="${tc}"]`).forEach((q) => q.setAttribute('aria-pressed', String(q === b)));
    };
  });
}

export function keysHtml(): string {
  return `${picks(
    'chuPhim',
    'Chữ phím trên ô chiêu',
    CHU_PHIM_LEVELS,
    opts.chuPhim,
    'Tự chọn: chỉ in lúc mới nhập môn. Rê chuột lên ô chiêu lúc nào cũng thấy phím',
  )}<p class="phim-nhac" aria-live="polite">Bấm vào một phím rồi nhấn phím mới. Trùng phím thì hai việc đổi cho nhau.</p><dl id="keys">${ACTIONS.map(
    ([id, n]) => `<dt><button type="button" data-phim="${id}">${keyLabel(id)}</button></dt><dd>${n}</dd>`,
  ).join(
    '',
  )}<dt>- / =</dt><dd>Thu xa hoặc phóng gần khung hình</dd><dt>Esc</dt><dd>Đóng bảng hoặc mở Cài đặt</dd></dl><button type="button" class="opt-sw" id="optPhimGoc">Về phím gốc</button>`;
}

let waiting: ((e: KeyboardEvent) => void) | null = null;

/** Thôi chờ phím mới, gọi khi đổi thẻ hoặc đóng Cài đặt */
export function stopBinding(): void {
  if (waiting) {
    removeEventListener('keydown', waiting, true);
    waiting = null;
  }
}

export function wireKeys(box: HTMLElement): void {
  wirePicks(box);
  const redraw = () => {
    box.querySelectorAll<HTMLButtonElement>('[data-phim]').forEach((b) => {
      b.textContent = keyLabel(b.dataset.phim!);
      b.classList.remove('cho');
    });
  };
  const said = box.querySelector('.phim-nhac') as HTMLElement;
  box.querySelectorAll<HTMLButtonElement>('[data-phim]').forEach((b) => {
    b.onclick = () => {
      stopBinding();
      redraw();
      b.textContent = 'Nhấn phím';
      b.classList.add('cho');
      waiting = (e) => {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (e.code != 'Escape' && !canBind(e.code)) {
          said.textContent = 'Phím đó không dùng được, chọn phím chữ, số, dấu cách hoặc Shift.';
          return;
        }
        if (e.code != 'Escape') {
          bindKey(b.dataset.phim!, e.code);
          save();
          emit('loadout');
        }
        stopBinding();
        redraw();
        said.textContent = 'Bấm vào một phím rồi nhấn phím mới. Trùng phím thì hai việc đổi cho nhau.';
      };
      addEventListener('keydown', waiting, true);
    };
  });
  (box.querySelector('#optPhimGoc') as HTMLButtonElement).onclick = () => {
    stopBinding();
    resetKeys();
    save();
    emit('loadout');
    redraw();
  };
}
