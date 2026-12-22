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
          throw new Error(
            `Không được dùng khóa bí mật sb_secret_ trong biến ${k}. Chỉ dùng khóa công khai sb_publishable_.`,
          );
        }
      }
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [blockSecretKeyPlugin()],
  server: { port: 5180, strictPort: true, open: true },
  build: { target: 'es2022', chunkSizeWarningLimit: 2000 },
});
