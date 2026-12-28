// Đọc cấu hình Supabase từ biến môi trường và xử lý URL quay về sau OAuth.

export interface NetConfig {
  url: string;
  key: string;
}

export interface EnvSource {
  VITE_SUPABASE_URL?: string;
  VITE_SUPABASE_KEY?: string;
}

export interface OAuthCallbackInfo {
  hasCode: boolean;
  error: string | null;
  errorDescription: string | null;
}

const IN_APP_UA_RE = /Zalo|FBAN|FBAV|FB_IAB|Messenger|Instagram|Line\/|MicroMessenger/i;
const OAUTH_QUERY_KEYS = ['code', 'state', 'error', 'error_code', 'error_description'];

export function isFileProtocol(protocol: string = typeof location !== 'undefined' ? location.protocol : ''): boolean {
  return protocol === 'file:';
}

export function isInAppBrowser(ua: string = typeof navigator !== 'undefined' ? navigator.userAgent : ''): boolean {
  return IN_APP_UA_RE.test(ua);
}

/** Địa chỉ quay về sau khi đăng nhập Google: bỏ phần ? và # để khớp Redirect URLs. */
export function cleanRedirectUrl(href: string): string {
  const u = new URL(href);
  u.search = '';
  u.hash = '';
  return u.toString();
}

/** Đang chạy trong app Android của game (T116): vỏ app cắm sẵn cầu nối AppGame */
export function isGameApp(w: unknown = typeof window !== 'undefined' ? window : undefined): boolean {
  return !!(w as { AppGame?: unknown } | undefined)?.AppGame;
}

/** Google chặn đăng nhập trong khung web của app, nên app mở trình duyệt của máy rồi quay về qua trang này. */
export function appRedirectUrl(href: string): string {
  return new URL('./vao-app.html', cleanRedirectUrl(href)).toString();
}

export function readNetConfig(env: EnvSource = import.meta.env as EnvSource, protocol?: string): NetConfig | null {
  if (isFileProtocol(protocol)) {
    return null;
  }
  const url = typeof env.VITE_SUPABASE_URL === 'string' ? env.VITE_SUPABASE_URL.trim() : '';
  const key = typeof env.VITE_SUPABASE_KEY === 'string' ? env.VITE_SUPABASE_KEY.trim() : '';
  if (key.includes('sb_secret_') || url.includes('sb_secret_')) {
    throw new Error('Không được dùng khóa bí mật sb_secret_. Chỉ dùng khóa công khai sb_publishable_.');
  }
  if (!url || !key) {
    return null;
  }
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
  } catch {
    return null;
  }
  return { url, key };
}

export function readOAuthCallback(search: string, hash = ''): OAuthCallbackInfo {
  const q = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  const h = new URLSearchParams(hash.startsWith('#') ? hash.slice(1) : hash);
  const error = q.get('error') ?? h.get('error');
  const errorDescription = q.get('error_description') ?? h.get('error_description');
  return {
    hasCode: q.has('code'),
    error: error ? error.trim() : null,
    errorDescription: errorDescription ? errorDescription.trim() : null,
  };
}

/** Xóa code và tham số lỗi OAuth khỏi thanh địa chỉ nhưng giữ nguyên các tham số khác (như ?thu). */
export function stripOAuthParams(href: string): string {
  const u = new URL(href);
  for (const k of OAUTH_QUERY_KEYS) {
    u.searchParams.delete(k);
  }
  if (u.hash && (u.hash.includes('error=') || u.hash.includes('access_token=') || u.hash.includes('refresh_token='))) {
    u.hash = '';
  }
  return u.toString();
}

/** Gốc tên miền để trống là trang giới thiệu (T120), nên đăng nhập xong thì giữ dấu ?choi để mở lại thẻ vẫn ở trong game. */
export function keepInGame(href: string): string {
  const u = new URL(href);
  if (u.hostname.endsWith('conduongbachu.io.vn') && u.pathname === '/' && !u.search) {
    u.search = 'choi';
  }
  return u.toString();
}

export function oauthErrorMessage(error: string, _description?: string | null): string {
  if (error === 'access_denied') {
    return 'Bạn đã hủy đăng nhập Google. Bạn có thể thử lại hoặc chơi thử không cần tài khoản.';
  }
  return 'Không đăng nhập được bằng Google. Hãy thử lại hoặc chơi thử không cần tài khoản.';
}
