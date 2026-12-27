// Mời cài lên màn hình chính ở màn đăng nhập: Safari iPhone mở bảng 3 bước, Chrome Android gọi prompt, ẩn trên máy tính và khi đã cài (T99).
import { $ } from '../core/env';
import { openCustomDialog } from './dialog';

interface InstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice?: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

/** Đang mở bằng Safari thật trên iPhone (không phải trình duyệt nhúng hay Chrome/Firefox trên iOS) */
export function isIosSafari(ua: string): boolean {
  return /iPhone/i.test(ua) && /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|FBAN|FBAV|Line|Zalo|Instagram/i.test(ua);
}

/** Đang mở trên điện thoại Android */
export function isAndroid(ua: string): boolean {
  return /Android/i.test(ua);
}

/** Đã mở dưới dạng ứng dụng toàn màn hình chưa */
export function isStandaloneApp(): boolean {
  const nav = navigator as Navigator & { standalone?: boolean };
  if (nav.standalone === true) {
    return true;
  }
  return !!window.matchMedia?.('(display-mode: standalone)').matches;
}

function openIosInstallGuide(): void {
  const { dlg, field, btns } = openCustomDialog(
    'Thêm vào màn hình chính',
    'Làm theo ba bước sau trên Safari để mở game nhanh và chơi toàn màn hình trên iPhone.',
  );
  const list = document.createElement('ol');
  list.className = 'cai-buoc';
  for (const step of [
    'Bấm nút Chia sẻ ở thanh dưới của Safari (ô vuông có mũi tên hướng lên).',
    'Kéo xuống và chọn mục "Thêm vào MH chính".',
    'Bấm "Thêm" ở góc trên bên phải để hoàn tất.',
  ]) {
    const li = document.createElement('li');
    li.textContent = step;
    list.append(li);
  }
  field.append(list);

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'big';
  closeBtn.textContent = 'Đóng';
  closeBtn.onclick = () => dlg.close();
  btns.append(closeBtn);

  dlg.showModal();
  closeBtn.focus({ preventScroll: true });
  dlg.scrollTop = 0;
}

let deferredPrompt: InstallPromptEvent | null = null;
let wired = false;

export function initCaiApp(): void {
  const btn = $('#bCaiApp') as HTMLButtonElement | null;
  if (!btn) {
    return;
  }
  btn.hidden = true;
  if (isStandaloneApp()) {
    return;
  }

  const ua = navigator.userAgent;
  if (isIosSafari(ua)) {
    btn.hidden = false;
    btn.onclick = openIosInstallGuide;
    return;
  }

  if (!isAndroid(ua) || wired) {
    return;
  }
  wired = true;

  window.addEventListener('beforeinstallprompt', (e: Event) => {
    if (isStandaloneApp()) {
      return;
    }
    e.preventDefault();
    deferredPrompt = e as InstallPromptEvent;
    btn.hidden = false;
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    btn.hidden = true;
  });

  btn.onclick = async () => {
    const ev = deferredPrompt;
    if (!ev) {
      return;
    }
    deferredPrompt = null;
    try {
      await ev.prompt();
      await ev.userChoice?.catch(() => undefined);
    } finally {
      btn.hidden = true;
    }
  };
}
