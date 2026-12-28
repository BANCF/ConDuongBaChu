// Cài đặt (docs/31): thay bảng Tạm dừng. Ba thẻ Chung, Phím, Khác; Chơi tiếp và Về chọn nhân vật luôn ở dưới.
import { fxLite, setFxLite } from '../combat/vfx';
import { setSoundOn, soundOn } from '../core/audio';
import { $ } from '../core/env';
import { autoAim, setAutoAim, setRunning } from '../core/state';
import { autoRefine, setAutoRefine } from '../core/thien';
import { keysHtml, looksHtml, nhanMayCham, stopBinding, wireKeys, wireLooks } from './tuy-chon-nho';
import { getZoomLevel, getZoomOptions, setZoomLevel, type ZoomLevel } from '../render/view';
import { openReport } from './ban-thu';
import { openFeedback } from './gop-y';
import { todayPlayLine } from './nhac-nghi';

export type SettingsTab = 'chung' | 'phim' | 'khac' | 'hinh';

export interface SettingsOptions {
  /** dòng dưới tiêu đề: đạo hiệu, vũ khí, cảnh báo lưu */
  line: string;
  /** các nút trong thẻ Khác */
  extra: [string, () => void][];
  onResume: () => void;
  onSwitchCharacter: () => void;
}

const TABS: [SettingsTab, string][] = [
  ['chung', 'Chung'],
  ['hinh', 'Hình, tiếng'],
  ['phim', 'Phím'],
  ['khac', 'Khác'],
];

/** Hiệu ứng chiêu Đầy đủ hay Gọn: nhớ trên máy này khi người chơi tự chọn (T23) */
const FX_KEY = 'lkk.hieuUng';

/** Người chơi đã tự chọn chế độ hiệu ứng chưa; chưa chọn thì máy yếu được tự chuyển sang Gọn */
export function fxChosen(): boolean {
  try {
    return localStorage.getItem(FX_KEY) !== null;
  } catch {
    return false;
  }
}

function loadFxMode() {
  try {
    const v = localStorage.getItem(FX_KEY);
    if (v !== null) {
      setFxLite(v === 'gon');
    }
  } catch {
    // giữ mặc định Đầy đủ
  }
}
loadFxMode();

/** Đo thấy chậm lần thứ `lan` (0 là không chậm): lần đầu bớt hiệu ứng chiêu, vẫn chậm thì bỏ vẽ nét */
export function giamTai(lan: number): void {
  if (lan === 1 && !fxChosen()) {
    setFxLite(true);
  } else if (lan) {
    nhanMayCham();
  }
}

const fxLabel = () => (fxLite ? 'Gọn' : 'Đầy đủ');

/** Tự luyện hóa khi thiền: nhớ trên máy này */
const AUTO_REFINE_KEY = 'lkk.tuLuyenHoa';

function loadAutoRefine() {
  try {
    const v = localStorage.getItem(AUTO_REFINE_KEY);
    if (v !== null) {
      setAutoRefine(v === '1');
    }
  } catch {
    // không có bộ nhớ trình duyệt thì giữ mặc định
  }
}
loadAutoRefine();

let current: SettingsOptions | null = null;
let tab: SettingsTab = 'chung';

const onOff = (v: boolean) => (v ? 'Bật' : 'Tắt');

function bodyHtml(t: SettingsTab): string {
  if (t == 'phim') {
    return keysHtml();
  }
  if (t == 'hinh') {
    return looksHtml();
  }
  if (t == 'khac') {
    const extra = current?.extra ?? [];
    return `<p class="gio-hom-nay" id="optPlayToday">${todayPlayLine()}</p><div class="btns">${extra.map((q, i) => `<button type="button" class="big alt" data-x="${i}">${q[0]}</button>`).join('')}<button type="button" class="big alt" id="optReport">Báo lỗi</button><button type="button" class="big alt" id="optFeedback">Góp ý</button><button type="button" class="big alt" id="optCred">Nguồn hình, âm thanh và giấy phép</button></div>`;
  }
  const touch = document.body.classList.contains('touch');
  const zoom = getZoomLevel();
  const muc = getZoomOptions();
  // điện thoại chỉ có một mức khung hình thì không bày hàng nút
  const zoomRow =
    muc.length < 2
      ? ''
      : `<div id="zoomRow"><span class="zoom-label">Khung hình</span><div class="zoom-btns" role="group" aria-label="Mức khung hình">${muc
          .map(
            (o) =>
              `<button type="button" class="zoom-btn" data-zoom="${o.level}" aria-pressed="${o.level === zoom}">${o.label}</button>`,
          )
          .join('')}</div></div>`;
  return `<div class="opt-list">${
    touch
      ? ''
      : `<div class="opt-row"><span>Tự ngắm</span><button type="button" class="opt-sw" id="optAim" aria-pressed="${autoAim}">${onOff(autoAim)}</button></div>`
  }<div class="opt-row"><span>Tự luyện hóa khi thiền</span><button type="button" class="opt-sw" id="optRefine" aria-pressed="${autoRefine}">${onOff(autoRefine)}</button></div><div class="opt-row"><span>Âm thanh</span><button type="button" class="opt-sw" id="optSnd" aria-pressed="${soundOn}">${onOff(soundOn)}</button></div><div class="opt-row"><span>Hiệu ứng chiêu</span><button type="button" class="opt-sw" id="optFx" aria-pressed="${!fxLite}">${fxLabel()}</button></div></div>${zoomRow}`;
}

function wireBody(box: HTMLElement) {
  const aim = box.querySelector('#optAim') as HTMLButtonElement | null;
  if (aim) {
    aim.onclick = () => {
      setAutoAim(!autoAim);
      aim.textContent = onOff(autoAim);
      aim.setAttribute('aria-pressed', String(autoAim));
    };
  }
  const refine = box.querySelector('#optRefine') as HTMLButtonElement | null;
  if (refine) {
    refine.onclick = () => {
      setAutoRefine(!autoRefine);
      refine.textContent = onOff(autoRefine);
      refine.setAttribute('aria-pressed', String(autoRefine));
      try {
        localStorage.setItem(AUTO_REFINE_KEY, autoRefine ? '1' : '0');
      } catch {
        // bỏ qua
      }
    };
  }
  const fx = box.querySelector('#optFx') as HTMLButtonElement | null;
  if (fx) {
    fx.onclick = () => {
      setFxLite(!fxLite);
      fx.textContent = fxLabel();
      fx.setAttribute('aria-pressed', String(!fxLite));
      try {
        localStorage.setItem(FX_KEY, fxLite ? 'gon' : 'day');
      } catch {
        // bỏ qua
      }
    };
  }
  const snd = box.querySelector('#optSnd') as HTMLButtonElement | null;
  if (snd) {
    snd.onclick = () => {
      setSoundOn(!soundOn);
      snd.textContent = onOff(soundOn);
      snd.setAttribute('aria-pressed', String(soundOn));
    };
  }
  box.querySelectorAll<HTMLButtonElement>('[data-zoom]').forEach((btn) => {
    btn.onclick = () => {
      const lv = btn.dataset.zoom as ZoomLevel | undefined;
      if (!lv) {
        return;
      }
      setZoomLevel(lv);
      const cur = getZoomLevel();
      box.querySelectorAll<HTMLButtonElement>('[data-zoom]').forEach((b) => {
        b.setAttribute('aria-pressed', String(b.dataset.zoom === cur));
      });
    };
  });
  box.querySelectorAll<HTMLButtonElement>('[data-x]').forEach((btn) => {
    btn.onclick = () => current?.extra[+btn.dataset.x!]?.[1]();
  });
  const report = box.querySelector('#optReport') as HTMLButtonElement | null;
  if (report) {
    report.onclick = openReport;
  }
  const feedback = box.querySelector('#optFeedback') as HTMLButtonElement | null;
  if (feedback) {
    feedback.onclick = openFeedback;
  }
  const cred = box.querySelector('#optCred') as HTMLButtonElement | null;
  if (cred) {
    cred.onclick = () => ($('#cred') as HTMLDialogElement).showModal();
  }
}

function showTab(t: SettingsTab) {
  stopBinding();
  tab = t;
  const o = $('#ov') as HTMLElement;
  o.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((b) => {
    const on = b.dataset.tab === t;
    b.setAttribute('aria-selected', String(on));
    b.tabIndex = on ? 0 : -1;
  });
  const body = o.querySelector('#setBody') as HTMLElement;
  body.innerHTML = bodyHtml(t);
  wireBody(body);
  if (t == 'hinh') {
    wireLooks(body);
  } else if (t == 'phim') {
    wireKeys(body);
  }
}

export function isSettingsOpen(): boolean {
  return !!current && !$('#ov').hidden;
}

export function openSettings(opts: SettingsOptions, start: SettingsTab = tab) {
  current = opts;
  setRunning(false);
  const o = $('#ov') as HTMLElement;
  o.hidden = false;
  o.firstElementChild.innerHTML = `<h2>Cài đặt</h2><p>${opts.line}</p><div class="set-tabs" role="tablist" aria-label="Các thẻ cài đặt">${TABS.map(
    ([id, n]) => `<button type="button" role="tab" data-tab="${id}" aria-controls="setBody">${n}</button>`,
  ).join(
    '',
  )}</div><div id="setBody" role="tabpanel"></div><div class="btns set-foot"><button type="button" class="big" id="optResume">Chơi tiếp</button><button type="button" class="big alt" id="optLeave">Về chọn nhân vật</button></div>`;
  o.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((b) => {
    b.onclick = () => showTab(b.dataset.tab as SettingsTab);
    b.onkeydown = (e) => {
      if (e.code != 'ArrowLeft' && e.code != 'ArrowRight') {
        return;
      }
      const i = TABS.findIndex(([id]) => id === tab);
      const next = TABS[(i + (e.code == 'ArrowRight' ? 1 : TABS.length - 1)) % TABS.length][0];
      showTab(next);
      (o.querySelector(`[data-tab="${next}"]`) as HTMLButtonElement).focus();
    };
  });
  ($('#optResume') as HTMLButtonElement).onclick = () => current?.onResume();
  ($('#optLeave') as HTMLButtonElement).onclick = () => current?.onSwitchCharacter();
  showTab(start);
  ($('#optResume') as HTMLButtonElement).focus({ preventScroll: true });
}

export function closeSettings() {
  stopBinding();
  current = null;
}
