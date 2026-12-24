// AuthPort giả chỉ dùng cho bài kiểm hình khi dựng với VITE_GIA_LAP=1. Không có trong bản phát hành.
import { createOffAuth, type Account, type AuthPort, type AuthState } from './auth';
import { createFakeCharacters } from './fake-characters';
import { oauthErrorMessage } from './config';

export const FAKE_AUTH_MARKER = '__LKK_GIA_LAP_AUTH__';
const SESSION_KEY = 'lkk.gia-lap.auth';
const DEFAULT_FAKE_ACCOUNT: Account = { id: 'gia-1', name: 'Lâm Phong' };

export interface MemoryAuth extends AuthPort {
  setState(next: AuthState): void;
}

export function createMemoryAuth(
  initial: AuthState,
  opts?: {
    account?: Account;
    onSignIn?: () => void;
    onSignOut?: () => void;
    onRetry?: () => void;
    token?: string | null;
  },
): MemoryAuth {
  let current: AuthState = initial;
  const listeners = new Set<(s: AuthState) => void>();
  const setState = (next: AuthState) => {
    current = next;
    for (const f of listeners) {
      f(next);
    }
  };
  return {
    state: () => current,
    onChange(f: (s: AuthState) => void) {
      listeners.add(f);
      return () => {
        listeners.delete(f);
      };
    },
    async signIn() {
      if (opts?.onSignIn) {
        opts.onSignIn();
      } else {
        setState({ status: 'in', account: opts?.account ?? DEFAULT_FAKE_ACCOUNT });
      }
    },
    async signOut() {
      if (opts?.onSignOut) {
        opts.onSignOut();
      } else {
        setState({ status: 'guest' });
      }
    },
    async accessToken() {
      return current.status === 'in' ? (opts?.token ?? 'fake-token') : null;
    },
    async retry() {
      if (opts?.onRetry) {
        opts.onRetry();
      } else {
        setState({ status: 'guest' });
      }
    },
    setState,
  };
}

/** Đọc tham số ?auth= trên URL để bài kiểm Playwright thử đủ mọi trạng thái mà không gọi mạng. &mang=1 thêm máy chủ nhân vật giả (O02), &tk=2 là tài khoản thứ hai. */
export function createFakeAuthFromUrl(href: string, storage: Storage): AuthPort | null {
  // Dấu nhận biết để bài kiểm chắc chắn file này bị loại khỏi bản phát hành.
  void FAKE_AUTH_MARKER;
  const u = new URL(href);
  const mode = u.searchParams.get('auth');
  const saved = storage.getItem(SESSION_KEY);
  if (!mode) {
    return null;
  }
  if (mode === 'off') {
    return createOffAuth();
  }
  if (mode === 'loading') {
    return createMemoryAuth({ status: 'loading' });
  }
  if (mode === 'error') {
    return createMemoryAuth({
      status: 'error',
      message: 'Không kết nối được máy chủ tài khoản. Kiểm tra mạng rồi thử lại.',
    });
  }
  if (mode === 'cancel') {
    const clean = new URL(href);
    clean.searchParams.delete('error');
    clean.searchParams.delete('code');
    window.history.replaceState(null, '', clean.toString());
    return createMemoryAuth({
      status: 'error',
      message: oauthErrorMessage('access_denied'),
    });
  }
  if (mode === 'timeout') {
    const auth = createMemoryAuth({ status: 'loading' });
    globalThis.setTimeout(() => {
      auth.setState({
        status: 'error',
        message: 'Chờ quá lâu, không kết nối được máy chủ tài khoản. Kiểm tra mạng rồi thử lại, hoặc chơi thử.',
      });
    }, 250);
    return auth;
  }

  const startIn = saved === 'in' || (saved === null && mode === 'in');
  const account = u.searchParams.get('tk') === '2' ? { id: 'gia-2', name: 'Tô Nguyệt' } : DEFAULT_FAKE_ACCOUNT;
  const initial: AuthState = startIn ? { status: 'in', account } : { status: 'guest' };
  const auth = createMemoryAuth(initial, {
    onSignIn() {
      storage.setItem(SESSION_KEY, 'in');
      auth.setState({ status: 'in', account });
    },
    onSignOut() {
      storage.setItem(SESSION_KEY, 'guest');
      auth.setState({ status: 'guest' });
    },
  });
  if (u.searchParams.get('mang') === '1') {
    auth.characters = createFakeCharacters(window.localStorage, account.id);
  }
  // bài kiểm bắn sự kiện này để giả làm đăng nhập, đăng xuất ở tab khác
  window.addEventListener('gia-lap-tab-khac', (e) => {
    auth.setState((e as CustomEvent<string>).detail === 'in' ? { status: 'in', account } : { status: 'guest' });
  });
  return auth;
}

export function isFakeInAppFromUrl(href: string): boolean {
  try {
    return new URL(href).searchParams.get('webview') === '1';
  } catch {
    return false;
  }
}
