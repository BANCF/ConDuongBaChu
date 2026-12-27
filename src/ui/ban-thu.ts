// Bản thử kín (O03): số bản, nhãn độ tuổi, bảng báo lỗi, báo có bản mới. Không tự tải lại trang, không tự gửi gì đi.
import { $ } from '../core/env';
import { game, heroName } from '../core/state';
import { world } from '../core/world';
import { BAN, readLiveVersion, watchVersion } from '../net/ban-moi';
import { reportText } from '../net/report';
import { hasWebGL } from '../render/view';
import { copyText } from './chep';
import { initCaiApp } from './cai-app';
import { openTextDialog } from './dialog';
import { openFeedback, setFeedbackNames } from './gop-y';
import { initNhacNghi } from './nhac-nghi';
import { pushNews } from '../core/tin';

// trang chủ nhìn cờ này để biết mã game đã chạy, không thì báo tải lại
(globalThis as { __baChuBoot?: boolean }).__baChuBoot = true;

/** Nhãn độ tuổi theo Điều 38 Nghị định 147/2024. Thầy chọn rồi điền, để trống thì không hiện. */
export const AGE_LABEL = '';

export interface TrialHooks {
  /** đạo hiệu và tên tài khoản, để không lọt vào báo lỗi */
  names(): string[];
  /** ghi và gửi nốt phần chơi trước khi tải lại trang */
  beforeReload(): Promise<unknown>;
}

let hooks: TrialHooks | null = null;
let newer = false;

/** Đã có bản mới hơn bản đang chạy */
export const hasNewVersion = () => newer;

export async function reloadPage() {
  await hooks?.beforeReload();
  location.reload();
}

const MODES: Record<string, string> = { train: 'sân luyện công', fight: 'đấu trường', menu: 'màn ngoài' };

function place(): string {
  if (game?.mode === 'world' && world.zone) {
    return `${world.zone.name} (${Math.round(game.p.x)}, ${Math.round(game.p.y)})`;
  }
  return MODES[game?.mode ?? 'menu'] ?? 'màn ngoài';
}

export function openReport() {
  const touch = matchMedia('(pointer: coarse)').matches;
  const text = reportText({
    ban: BAN,
    agent: navigator.userAgent,
    screen: `${innerWidth}x${innerHeight}, mật độ ${devicePixelRatio}, ${touch ? 'cảm ứng' : 'chuột'}`,
    draw: hasWebGL ? 'WebGL' : 'Canvas',
    place: place(),
    hide: [heroName, ...(hooks?.names() ?? [])],
  });
  openTextDialog(
    'Báo lỗi',
    'Game không tự gửi gì đi. Bấm Chép rồi dán vào tin nhắn cho người đã mời bạn, kèm vài chữ bạn đang làm gì lúc lỗi.',
    text,
    'Chép',
    async () => ((await copyText(text)) ? 'Đã chép' : 'Hãy tự bôi đen để chép'),
  );
}

function showNewVersion() {
  newer = true;
  ($('#newVer') as HTMLElement).hidden = false;
  document.body.classList.add('co-ban-moi');
  if (document.body.classList.contains('play')) {
    pushNews('Có bản mới, tải lại khi xong trận', '#ffd36a');
  }
}

export function initTrial(h: TrialHooks) {
  hooks = h;
  setFeedbackNames(() => h.names());
  document.querySelectorAll<HTMLElement>('.so-ban').forEach((el) => (el.textContent = `Bản ${BAN}`));
  document.querySelectorAll<HTMLButtonElement>('.bao-loi').forEach((b) => (b.onclick = openReport));
  document.querySelectorAll<HTMLButtonElement>('.gop-y').forEach((b) => (b.onclick = openFeedback));
  initNhacNghi();
  initCaiApp();
  ($('#loginTag') as HTMLElement).textContent = AGE_LABEL ? `Bản thử kín, ${AGE_LABEL}` : 'Bản thử kín';
  ($('#bNewVer') as HTMLButtonElement).onclick = () => void reloadPage();
  if (!import.meta.env.PROD || location.protocol === 'file:') {
    return;
  }
  const watch = watchVersion(showNewVersion, readLiveVersion);
  void watch.check();
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      void watch.check();
    }
  });
}
