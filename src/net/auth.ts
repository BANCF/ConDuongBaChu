// Cổng tài khoản (AuthPort), bản tắt (off) và bản Supabase nạp động bằng import().
import { createSupabaseCharacters, type CharacterPort, type DbClient } from './characters';
import { moKenhMang, type MayKenh, type MoKenh } from './kenh-khu';
import {
  appRedirectUrl,
  cleanRedirectUrl,
  isGameApp,
  keepInGame,
  oauthErrorMessage,
  readOAuthCallback,
  stripOAuthParams,
  type NetConfig,
} from './config';

export interface Account {
  id: string;
  /** Tên hiển thị trên màn hình, không dùng email. */
  name: string;
}

export type AuthState =
  | { status: 'off' }
  | { status: 'loading' }
  | { status: 'guest' }
  | { status: 'in'; account: Account }
  | { status: 'error'; message: string };

export interface AuthPort {
  state(): AuthState;
  onChange(f: (s: AuthState) => void): () => void;
  signIn(): Promise<void>;
  signOut(): Promise<void>;
  accessToken(): Promise<string | null>;
  retry?(): Promise<void>;
  /** Nhân vật trên tài khoản (O02). Không có thì chỉ lưu trên máy. */
  characters?: CharacterPort;
  /** Mở kênh gặp người chơi khác trong một khu (O07A) */
  kenh?: MoKenh;
}

interface AuthUserLike {
  id: string;
  user_metadata?: Record<string, unknown> | null;
}

interface AuthSessionLike {
  user: AuthUserLike;
  access_token?: string | null;
}

interface AuthErrorLike {
  message?: string;
}

export interface SupabaseClientLike {
  auth: {
    getSession(): Promise<{ data: { session: AuthSessionLike | null }; error: AuthErrorLike | null }>;
    signInWithOAuth(args: { provider: 'google'; options?: { redirectTo?: string } }): Promise<{ error: AuthErrorLike | null }>;
    signOut(): Promise<{ error: AuthErrorLike | null }>;
    onAuthStateChange(cb: (event: string, session: AuthSessionLike | null) => void): {
      data: { subscription: { unsubscribe(): void } };
    };
  };
}

export interface LocationLike {
  href: string;
  search: string;
  hash: string;
}

export interface HistoryLike {
  replaceState(data: unknown, unused: string, url?: string | URL | null): void;
}

export interface SupabaseAuthOptions {
  timeoutMs?: number;
  loadClient?: (config: NetConfig) => Promise<SupabaseClientLike>;
  loc?: LocationLike;
  hist?: HistoryLike;
}

const DEFAULT_TIMEOUT_MS = 6000;
const TIMEOUT_MESSAGE = 'Chờ quá lâu, không kết nối được máy chủ tài khoản. Kiểm tra mạng rồi thử lại, hoặc chơi thử.';

export function pickDisplayName(metadata: Record<string, unknown> | undefined | null): string {
  if (!metadata) {
    return 'Tu sĩ';
  }
  for (const key of ['full_name', 'name', 'preferred_username', 'user_name']) {
    const raw = metadata[key];
    if (typeof raw === 'string') {
      const trimmed = raw.trim();
      if (trimmed && !trimmed.includes('@')) {
        return trimmed;
      }
    }
  }
  return 'Tu sĩ';
}

export function createOffAuth(): AuthPort {
  const off: AuthState = { status: 'off' };
  return {
    state: () => off,
    onChange: () => () => undefined,
    signIn: async () => undefined,
    signOut: async () => undefined,
    accessToken: async () => null,
  };
}

async function defaultLoadClient(config: NetConfig): Promise<SupabaseClientLike> {
  const mod = await import('@supabase/supabase-js');
  return mod.createClient(config.url, config.key, {
    auth: {
      flowType: 'pkce',
      detectSessionInUrl: true,
      persistSession: true,
      autoRefreshToken: true,
    },
  }) as unknown as SupabaseClientLike;
}

function sessionToAccount(session: AuthSessionLike): Account {
  return {
    id: session.user.id,
    name: pickDisplayName(session.user.user_metadata),
  };
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = globalThis.setTimeout(() => reject(new Error('auth_timeout')), ms);
    promise.then(
      (v) => {
        globalThis.clearTimeout(timer);
        resolve(v);
      },
      (e) => {
        globalThis.clearTimeout(timer);
        reject(e);
      },
    );
  });
}

export function createSupabaseAuth(config: NetConfig, opts: SupabaseAuthOptions = {}): AuthPort {
  const timeoutMs = opts.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const loadClient = opts.loadClient ?? defaultLoadClient;
  const loc = opts.loc ?? (window.location as LocationLike);
  const hist = opts.hist ?? (window.history as HistoryLike);

  let current: AuthState = { status: 'loading' };
  let client: SupabaseClientLike | null = null;
  let clientPromise: Promise<SupabaseClientLike> | null = null;
  let subscribed = false;
  let keepErrorUntilSignIn = false;
  const listeners = new Set<(s: AuthState) => void>();

  const emit = (next: AuthState) => {
    current = next;
    for (const f of listeners) {
      f(next);
    }
  };

  const replaceCleanUrl = () => {
    try {
      const cleaned = keepInGame(stripOAuthParams(loc.href));
      if (cleaned !== loc.href) {
        hist.replaceState(null, '', cleaned);
      }
    } catch {
      // Bỏ qua nếu môi trường không cho sửa URL.
    }
  };

  const ensureClient = async (): Promise<SupabaseClientLike> => {
    if (client) {
      return client;
    }
    if (!clientPromise) {
      clientPromise = loadClient(config).then((c) => {
        client = c;
        if (!subscribed) {
          subscribed = true;
          c.auth.onAuthStateChange((_event, session) => {
            if (session?.user) {
              keepErrorUntilSignIn = false;
              emit({ status: 'in', account: sessionToAccount(session) });
            } else if (!keepErrorUntilSignIn) {
              emit({ status: 'guest' });
            }
          });
        }
        return c;
      });
    }
    try {
      return await clientPromise;
    } catch (e) {
      clientPromise = null;
      throw e;
    }
  };

  const init = async () => {
    const cb = readOAuthCallback(loc.search, loc.hash);
    if (cb.error) {
      keepErrorUntilSignIn = true;
      replaceCleanUrl();
      emit({ status: 'error', message: oauthErrorMessage(cb.error, cb.errorDescription) });
      void ensureClient().catch(() => undefined);
      return;
    }

    keepErrorUntilSignIn = false;
    emit({ status: 'loading' });

    try {
      const res = await withTimeout(
        (async () => {
          const c = await ensureClient();
          return c.auth.getSession();
        })(),
        timeoutMs,
      );
      if (cb.hasCode) {
        replaceCleanUrl();
      }
      if (res.error) {
        emit({ status: 'error', message: 'Không đọc được phiên đăng nhập. Kiểm tra mạng rồi thử lại.' });
        return;
      }
      const session = res.data.session;
      if (session?.user) {
        emit({ status: 'in', account: sessionToAccount(session) });
      } else {
        emit({ status: 'guest' });
      }
    } catch (e) {
      if (cb.hasCode) {
        replaceCleanUrl();
      }
      const isTimeout = e instanceof Error && e.message === 'auth_timeout';
      emit({
        status: 'error',
        message: isTimeout ? TIMEOUT_MESSAGE : 'Không kết nối được máy chủ tài khoản. Kiểm tra mạng rồi thử lại, hoặc chơi thử.',
      });
    }
  };

  void init();

  return {
    state: () => current,
    onChange(f: (s: AuthState) => void) {
      listeners.add(f);
      return () => {
        listeners.delete(f);
      };
    },
    async signIn() {
      keepErrorUntilSignIn = false;
      try {
        const c = await withTimeout(ensureClient(), timeoutMs);
        const redirectTo = isGameApp() ? appRedirectUrl(loc.href) : cleanRedirectUrl(loc.href);
        const res = await c.auth.signInWithOAuth({
          provider: 'google',
          options: { redirectTo },
        });
        if (res.error) {
          emit({ status: 'error', message: 'Không mở được trang đăng nhập Google. Kiểm tra mạng rồi thử lại.' });
        }
      } catch {
        emit({ status: 'error', message: 'Không mở được trang đăng nhập Google. Kiểm tra mạng rồi thử lại.' });
      }
    },
    async signOut() {
      keepErrorUntilSignIn = false;
      try {
        const c = await ensureClient();
        await c.auth.signOut();
      } catch {
        // Vẫn đưa giao diện về trạng thái khách nếu mất mạng lúc đăng xuất.
      }
      emit({ status: 'guest' });
    },
    async accessToken() {
      try {
        const c = await ensureClient();
        const res = await c.auth.getSession();
        return res.data.session?.access_token ?? null;
      } catch {
        return null;
      }
    },
    retry: init,
    characters: createSupabaseCharacters(async () => (await ensureClient()) as unknown as DbClient),
    kenh: moKenhMang(async () => (await ensureClient()) as unknown as MayKenh),
  };
}
