// Màn mở đầu đăng nhập Google và chế độ chơi thử không cần tài khoản.
import { $ } from '../core/env';
import type { AuthState } from '../net/auth';
import { taoNenDong, type NenDong } from '../trang-chu-nen';
import { copyText } from './chep';

export interface LoginUiCallbacks {
  onSignIn(): void;
  onGuest(): void;
  onRetry(): void;
  isInApp(): boolean;
  getPageUrl(): string;
}

let callbacksRef: LoginUiCallbacks | null = null;

export function setLoginMsg(text: string | null) {
  const el = $('#loginMsg') as HTMLElement | null;
  if (!el) {
    return;
  }
  if (!text) {
    el.hidden = true;
    el.textContent = '';
    return;
  }
  el.hidden = false;
  el.textContent = text;
}

function makeButton(label: string, primary: boolean, act: string, onClick: () => void, ariaLabel?: string): HTMLButtonElement {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = primary ? 'big' : 'big alt';
  btn.dataset.act = act;
  btn.textContent = label;
  if (ariaLabel) {
    btn.setAttribute('aria-label', ariaLabel);
  }
  btn.onclick = onClick;
  return btn;
}

export function initLogin(callbacks: LoginUiCallbacks) {
  callbacksRef = callbacks;
}

export function renderLogin(state: AuthState, focusFirst = false) {
  const body = $('#loginBody') as HTMLElement | null;
  const btns = $('#loginBtns') as HTMLElement | null;
  const note = $('#loginNote') as HTMLElement | null;
  if (!body || !btns || !note || !callbacksRef) {
    return;
  }

  const cb = callbacksRef;
  const inApp = cb.isInApp();
  btns.innerHTML = '';
  setLoginMsg(null);
  note.hidden = true;

  if (state.status === 'loading') {
    body.textContent = 'Đang tìm tài khoản của bạn…';
    return;
  }

  if (state.status === 'guest') {
    if (inApp) {
      body.textContent = 'Mở trang này bằng Chrome hoặc Safari để đăng nhập.';
      const copyBtn = makeButton('Chép địa chỉ trang', true, 'copy', () => {
        void copyText(cb.getPageUrl()).then((ok) => {
          setLoginMsg(ok ? 'Đã chép địa chỉ trang.' : 'Không tự chép được. Hãy chép từ thanh địa chỉ của trình duyệt.');
          copyBtn.focus();
        });
      });
      btns.appendChild(copyBtn);
      btns.appendChild(makeButton('Chơi thử', false, 'guest', () => cb.onGuest(), 'Chơi thử không cần tài khoản'));
    } else {
      body.textContent = '';
      btns.appendChild(makeButton('Đăng nhập bằng Google', true, 'signin', () => cb.onSignIn()));
      btns.appendChild(makeButton('Chơi thử', false, 'guest', () => cb.onGuest(), 'Chơi thử không cần tài khoản'));
      note.hidden = false;
    }
  } else if (state.status === 'error') {
    body.textContent = inApp ? `${state.message} Mở trang này bằng Chrome hoặc Safari để đăng nhập.` : state.message;
    if (inApp) {
      const copyBtn = makeButton('Chép địa chỉ trang', false, 'copy', () => {
        void copyText(cb.getPageUrl()).then((ok) => {
          setLoginMsg(ok ? 'Đã chép địa chỉ trang.' : 'Không tự chép được. Hãy chép từ thanh địa chỉ của trình duyệt.');
          copyBtn.focus();
        });
      });
      btns.appendChild(makeButton('Thử lại', true, 'retry', () => cb.onRetry()));
      btns.appendChild(copyBtn);
    } else {
      btns.appendChild(makeButton('Thử lại', true, 'retry', () => cb.onRetry()));
    }
    btns.appendChild(makeButton('Chơi thử', false, 'guest', () => cb.onGuest(), 'Chơi thử không cần tài khoản'));
  } else {
    body.textContent = '';
  }

  if (focusFirst) {
    const first = btns.querySelector('button') as HTMLElement | null;
    first?.focus();
  }
}

/** Mây trôi, rồng uốn, sét ở nền màn đăng nhập (T117); rời màn là gỡ để game khỏi phải nuôi */
let nen: NenDong | null = null;

export function showLoginScreen(state: AuthState) {
  const login = $('#login') as HTMLElement | null;
  const saves = $('#saves') as HTMLElement | null;
  const make = $('#make') as HTMLElement | null;
  const gameEl = $('#game') as HTMLElement | null;
  const wasHidden = login ? login.hidden : true;
  if (saves) {
    saves.hidden = true;
  }
  if (make) {
    make.hidden = true;
  }
  if (gameEl) {
    gameEl.hidden = true;
  }
  document.body.classList.remove('play');
  if (login) {
    login.hidden = false;
    nen ??= taoNenDong({ man: '#login', nen: '.dn-nen', phu: '.dn-phu', canY: 0.5, doSau: 4 });
    nen?.mo();
  }
  renderLogin(state, wasHidden || state.status === 'guest' || state.status === 'error');
}

export function hideLoginScreen() {
  const login = $('#login') as HTMLElement | null;
  if (login) {
    login.hidden = true;
  }
  nen?.dong();
}
