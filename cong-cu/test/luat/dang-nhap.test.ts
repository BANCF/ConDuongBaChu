// Bài kiểm luật cho lớp đăng nhập (src/net/), chặn khóa bí mật và loại bỏ mã giả khi dựng phát hành.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import {
  createOffAuth,
  createSupabaseAuth,
  pickDisplayName,
  type AuthState,
  type LocationLike,
  type SupabaseClientLike,
} from '../../../src/net/auth';
import {
  appRedirectUrl,
  cleanRedirectUrl,
  isGameApp,
  isInAppBrowser,
  oauthErrorMessage,
  readNetConfig,
  readOAuthCallback,
  stripOAuthParams,
} from '../../../src/net/config';
import { FAKE_AUTH_MARKER } from '../../../src/net/fake-auth';
import { ROOT } from '../san';

function waitTick(ms = 20): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

function makeFakeLoc(href: string) {
  const u = new URL(href);
  const loc: LocationLike = { href: u.toString(), search: u.search, hash: u.hash };
  const replaced: string[] = [];
  const hist = {
    replaceState(_data: unknown, _unused: string, url?: string | URL | null) {
      if (url) {
        const next = new URL(String(url), loc.href);
        loc.href = next.toString();
        loc.search = next.search;
        loc.hash = next.hash;
        replaced.push(next.toString());
      }
    },
  };
  return { loc, hist, replaced };
}

function makeMockClient(overrides: Partial<SupabaseClientLike['auth']> = {}) {
  let listener: ((ev: string, session: any) => void) | null = null;
  let lastOAuth: { provider: string; redirectTo?: string } | null = null;
  let signOutCount = 0;
  const client: SupabaseClientLike = {
    auth: {
      getSession: async () => ({ data: { session: null }, error: null }),
      signInWithOAuth: async (args) => {
        lastOAuth = { provider: args.provider, redirectTo: args.options?.redirectTo };
        return { error: null };
      },
      signOut: async () => {
        signOutCount++;
        return { error: null };
      },
      onAuthStateChange: (cb) => {
        listener = cb;
        return { data: { subscription: { unsubscribe: () => undefined } } };
      },
      ...overrides,
    },
  };
  return {
    client,
    getLastOAuth: () => lastOAuth,
    getSignOutCount: () => signOutCount,
    triggerChange: (ev: string, session: any) => listener?.(ev, session),
  };
}

function listJsFiles(dir: string): string[] {
  if (!existsSync(dir)) {
    return [];
  }
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      out.push(...listJsFiles(full));
    } else if (full.endsWith('.js') || full.endsWith('.html')) {
      out.push(full);
    }
  }
  return out;
}

describe('cấu hình và URL OAuth', () => {
  it('đọc cấu hình: thiếu trả null, file:// trả null, hợp lệ trả {url, key}, gặp sb_secret_ thì ném lỗi', () => {
    expect(readNetConfig({}, 'https:')).toBeNull();
    expect(readNetConfig({ VITE_SUPABASE_URL: 'https://abc.supabase.co' }, 'https:')).toBeNull();
    expect(
      readNetConfig({ VITE_SUPABASE_URL: 'https://abc.supabase.co', VITE_SUPABASE_KEY: 'sb_publishable_123' }, 'file:'),
    ).toBeNull();
    expect(
      readNetConfig({ VITE_SUPABASE_URL: 'https://abc.supabase.co', VITE_SUPABASE_KEY: 'sb_publishable_123' }, 'https:'),
    ).toEqual({ url: 'https://abc.supabase.co', key: 'sb_publishable_123' });
    expect(() =>
      readNetConfig({ VITE_SUPABASE_URL: 'https://abc.supabase.co', VITE_SUPABASE_KEY: 'sb_secret_xyz' }, 'https:'),
    ).toThrow(/sb_secret_/);
  });

  it('làm sạch redirectTo, đọc và xóa tham số OAuth nhưng giữ tham số thường', () => {
    expect(cleanRedirectUrl('https://game.example.com/choi?thu=1#abc')).toBe('https://game.example.com/choi');
    expect(readOAuthCallback('?code=abc&state=123')).toEqual({ hasCode: true, error: null, errorDescription: null });
    expect(readOAuthCallback('?error=access_denied&error_description=User+cancelled')).toEqual({
      hasCode: false,
      error: 'access_denied',
      errorDescription: 'User cancelled',
    });
    expect(stripOAuthParams('https://game.example.com/?thu=1&code=abc&state=xyz')).toBe('https://game.example.com/?thu=1');
    expect(stripOAuthParams('https://game.example.com/?error=access_denied#error=access_denied')).toBe(
      'https://game.example.com/',
    );
    expect(oauthErrorMessage('access_denied')).toContain('hủy đăng nhập');
  });

  it('trong app Android thì đăng nhập xong quay về trang trung gian, trang đó gọi đúng app', async () => {
    expect(appRedirectUrl('https://conduongbachu.io.vn/index.html?a=1#b')).toBe('https://conduongbachu.io.vn/vao-app.html');
    expect(isGameApp({})).toBe(false);
    expect(isGameApp({ AppGame: { luu: () => undefined } })).toBe(true);

    const vo = readFileSync(join(ROOT, 'cong-cu/app/AndroidManifest.xml'), 'utf8');
    const trang = readFileSync(join(ROOT, 'public/vao-app.html'), 'utf8');
    const goi = /package="([\w.]+)"/.exec(vo)![1];
    const lop = /android:scheme="(\w+)" android:host="([\w-]+)"/.exec(vo)!;
    expect(trang).toContain(`intent://${lop[2]}`);
    expect(trang).toContain(`scheme=${lop[1]};package=${goi};end`);

    const mock = makeMockClient();
    vi.stubGlobal('window', { AppGame: {} });
    try {
      const port = createSupabaseAuth(
        { url: 'https://abc.supabase.co', key: 'sb_publishable_1' },
        {
          loadClient: async () => mock.client,
          loc: { href: 'https://conduongbachu.io.vn/index.html', search: '', hash: '' },
          hist: { replaceState: () => undefined },
        },
      );
      await port.signIn();
    } finally {
      vi.unstubAllGlobals();
    }
    expect(mock.getLastOAuth()?.redirectTo).toBe('https://conduongbachu.io.vn/vao-app.html');
  });

  it('nhận diện trình duyệt trong Zalo, Facebook, Messenger và không chặn Chrome/Safari', () => {
    expect(isInAppBrowser('Mozilla/5.0 Zalo/24.10.0')).toBe(true);
    expect(isInAppBrowser('Mozilla/5.0 [FBAN/FBIOS;FBAV/450.0]')).toBe(true);
    expect(isInAppBrowser('Mozilla/5.0 Messenger/410')).toBe(true);
    expect(isInAppBrowser('Mozilla/5.0 Chrome/131.0.0.0 Safari/537.36')).toBe(false);
    expect(isInAppBrowser('Mozilla/5.0 Version/17.0 Mobile/15E148 Safari/604.1')).toBe(false);
  });

  it('pickDisplayName chỉ trả tên hiển thị, không bao giờ lộ email', () => {
    expect(pickDisplayName({ full_name: 'Trần An' })).toBe('Trần An');
    expect(pickDisplayName({ name: 'abc@gmail.com', preferred_username: 'AnDaoHuu' })).toBe('AnDaoHuu');
    expect(pickDisplayName({ full_name: 'abc@gmail.com' })).toBe('Tu sĩ');
    expect(pickDisplayName(null)).toBe('Tu sĩ');
  });
});

describe('cổng tài khoản AuthPort', () => {
  it('createOffAuth luôn ở trạng thái off và token null', async () => {
    const auth = createOffAuth();
    expect(auth.state()).toEqual({ status: 'off' });
    expect(await auth.accessToken()).toBeNull();
  });

  it('phục hồi phiên cũ, dọn ?code=, gửi redirectTo sạch, lấy token và đăng xuất', async () => {
    const { loc, hist, replaced } = makeFakeLoc('https://game.example.com/?code=secret_code&state=1');
    const mock = makeMockClient({
      getSession: async () => ({
        data: {
          session: {
            user: { id: 'u-1', user_metadata: { full_name: 'Minh Tâm', email: 'minh@example.com' } },
            access_token: 'tok-abc',
          },
        },
        error: null,
      }),
    });
    const seen: AuthState[] = [];
    const auth = createSupabaseAuth(
      { url: 'https://abc.supabase.co', key: 'sb_publishable_123' },
      { loadClient: async () => mock.client, loc, hist, timeoutMs: 200 },
    );
    auth.onChange((s) => seen.push(s));
    await waitTick();

    expect(auth.state()).toEqual({ status: 'in', account: { id: 'u-1', name: 'Minh Tâm' } });
    expect(replaced).toEqual(['https://game.example.com/']);
    expect(await auth.accessToken()).toBe('tok-abc');

    await auth.signIn();
    expect(mock.getLastOAuth()).toEqual({ provider: 'google', redirectTo: 'https://game.example.com/' });

    await auth.signOut();
    expect(mock.getSignOutCount()).toBe(1);
    expect(auth.state()).toEqual({ status: 'guest' });
    expect(seen.some((s) => s.status === 'in')).toBe(true);
  });

  it('hủy đăng nhập ở Google (access_denied): báo lỗi, dọn URL, không kẹt loading', async () => {
    const { loc, hist, replaced } = makeFakeLoc('https://game.example.com/?error=access_denied');
    const mock = makeMockClient();
    const auth = createSupabaseAuth(
      { url: 'https://abc.supabase.co', key: 'sb_publishable_123' },
      { loadClient: async () => mock.client, loc, hist, timeoutMs: 200 },
    );
    await waitTick();
    expect(replaced).toEqual(['https://game.example.com/']);
    const st = auth.state();
    expect(st.status).toBe('error');
    if (st.status === 'error') {
      expect(st.message).toContain('hủy đăng nhập');
    }
  });

  it('chờ phiên quá hạn thì báo lỗi và retry() thử lại được', async () => {
    const { loc, hist } = makeFakeLoc('https://game.example.com/');
    let hang = true;
    const mock = makeMockClient({
      getSession: () => (hang ? new Promise(() => undefined) : Promise.resolve({ data: { session: null }, error: null })),
    });
    const auth = createSupabaseAuth(
      { url: 'https://abc.supabase.co', key: 'sb_publishable_123' },
      { loadClient: async () => mock.client, loc, hist, timeoutMs: 40 },
    );
    expect(auth.state().status).toBe('loading');
    await waitTick(80);
    expect(auth.state().status).toBe('error');

    hang = false;
    await auth.retry?.();
    expect(auth.state()).toEqual({ status: 'guest' });
  });
});

// mỗi bài dựng lại cả game, máy bận thì quá 20 giây
describe('chốt an toàn khi dựng bản phát hành', { timeout: 90000 }, () => {
  const viteBin = join(ROOT, 'node_modules/vite/bin/vite.js');

  it('đặt nhầm khóa sb_secret_ thì lệnh dựng dừng lại', () => {
    const outDir = join(ROOT, 'dist-test-secret');
    try {
      let failed = false;
      try {
        execFileSync(process.execPath, [viteBin, 'build', '--outDir', 'dist-test-secret'], {
          cwd: ROOT,
          env: { ...process.env, VITE_SUPABASE_URL: 'https://abc.supabase.co', VITE_SUPABASE_KEY: 'sb_secret_bi_mat_123' },
          stdio: 'pipe',
        });
      } catch {
        failed = true;
      }
      expect(failed).toBe(true);
      for (const file of listJsFiles(outDir)) {
        expect(readFileSync(file, 'utf8'), file).not.toContain('sb_secret_bi_mat_123');
      }
    } finally {
      rmSync(outDir, { recursive: true, force: true });
    }
  });

  it('bản phát hành thường không chứa mã AuthPort giả hay giá trị khóa sb_secret_', () => {
    const outDir = join(ROOT, 'dist-test-prod');
    try {
      // vitest đặt NODE_ENV=test, để vậy thì Vite dựng ra bản phát triển, không giống lệnh npm run build
      const env: NodeJS.ProcessEnv = { ...process.env, NODE_ENV: 'production' };
      delete env.VITE_GIA_LAP;
      delete env.VITE_SUPABASE_KEY;
      execFileSync(process.execPath, [viteBin, 'build', '--outDir', 'dist-test-prod'], {
        cwd: ROOT,
        env,
        stdio: 'pipe',
      });
      const files = listJsFiles(outDir);
      expect(files.length).toBeGreaterThan(0);
      for (const file of files) {
        const text = readFileSync(file, 'utf8');
        expect(text, file).not.toContain(FAKE_AUTH_MARKER);
        expect(text, file).not.toContain('lkk.gia-lap.auth');
        expect(text, file).not.toMatch(/sb_secret_[A-Za-z0-9]{8,}/);
      }
      expect(
        execFileSync(process.execPath, ['cong-cu/soat-ban.mjs', 'dist-test-prod'], { cwd: ROOT, encoding: 'utf8' }),
      ).toContain('Bản dựng sạch');
    } finally {
      rmSync(outDir, { recursive: true, force: true });
    }
  });

  it('lệnh soát bản chặn được bản dựng để kiểm, là bản có window.T và đăng nhập giả', () => {
    const outDir = join(ROOT, 'dist-test-gia');
    try {
      execFileSync(process.execPath, [viteBin, 'build', '--outDir', 'dist-test-gia'], {
        cwd: ROOT,
        env: { ...process.env, NODE_ENV: 'production', VITE_GIA_LAP: '1', VITE_SUPABASE_KEY: '' },
        stdio: 'pipe',
      });
      const res = spawnSync(process.execPath, ['cong-cu/soat-ban.mjs', 'dist-test-gia'], { cwd: ROOT, encoding: 'utf8' });
      expect(res.status).toBe(1);
      expect(res.stderr).toContain('window.T');
      expect(res.stderr).toContain('đăng nhập giả');
    } finally {
      rmSync(outDir, { recursive: true, force: true });
    }
  });
});
