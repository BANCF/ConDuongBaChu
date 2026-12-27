import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv, type Plugin } from 'vite';

/** Chặn dựng hoặc chạy nếu vô tình đặt khóa bí mật sb_secret_ vào biến VITE_. */
function blockSecretKeyPlugin(): Plugin {
  return {
    name: 'block-secret-supabase-key',
    config(_cfg, { mode }) {
      const env = loadEnv(mode, process.cwd(), 'VITE_');
      const all: Record<string, string | undefined> = { ...env };
      for (const k of Object.keys(process.env)) {
        if (k.startsWith('VITE_')) {
          all[k] = process.env[k];
        }
      }
      for (const [k, v] of Object.entries(all)) {
        if (typeof v === 'string' && v.includes('sb_secret_')) {
          throw new Error(`Không được dùng khóa bí mật sb_secret_ trong biến ${k}. Chỉ dùng khóa công khai sb_publishable_.`);
        }
      }
    },
  };
}

/** Số bản: phiên bản, mã commit, ngày commit. Dựng lại cùng một commit thì ra cùng một số. */
function readVersion(): string {
  const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as { version: string };
  try {
    const [hash, day] = execFileSync('git', ['log', '-1', '--format=%h %cs'], { encoding: 'utf8', stdio: 'pipe' })
      .trim()
      .split(' ');
    return `${version} (${hash}, ${day.split('-').reverse().join('/')})`;
  } catch {
    return version;
  }
}

/** Ghi ban.json cạnh index.html để trang đang mở biết khi có bản mới (O03) */
function versionPlugin(version: string): Plugin {
  return {
    name: 'ghi-so-ban',
    config: () => ({ define: { __BAN__: JSON.stringify(version) } }),
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'ban.json', source: JSON.stringify({ ban: version }) });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [blockSecretKeyPlugin(), versionPlugin(readVersion())],
  server: { port: 5180, strictPort: true, open: true },
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 2000,
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        trangChu: fileURLToPath(new URL('./trang-chu.html', import.meta.url)),
      },
    },
  },
});
