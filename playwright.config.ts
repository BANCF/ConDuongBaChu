import { defineConfig } from '@playwright/test';

// Lần đầu trên máy mới: npx playwright install chromium
export default defineConfig({
  testDir: 'cong-cu/test/hinh',
  // máy trên GitHub không có card hình, vẽ rất chậm
  timeout: process.env.CI ? 270000 : 90000,
  expect: { timeout: process.env.CI ? 20000 : 5000 },
  workers: 1,
  // trên GitHub: ghi tên bài hỏng và lý do ra trang lượt chạy, xem được không cần tải nhật ký
  reporter: process.env.CI ? [['list'], ['github']] : [['list']],
  use: {
    baseURL: 'http://localhost:4173',
    // giờ của người chơi: bài kiểm lễ hội, kỳ ngộ tính theo giờ Việt Nam ở máy nào cũng như nhau
    timezoneId: 'Asia/Ho_Chi_Minh',
    launchOptions: {
      // dùng Chromium có sẵn nếu máy không tải được bản của Playwright
      executablePath: process.env.CHROMIUM_PATH || undefined,
      args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
    },
  },
  webServer: {
    command: 'npm run build && npm run preview -- --port 4173 --strictPort',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
    env: {
      ...process.env,
      VITE_GIA_LAP: '1',
      VITE_SUPABASE_URL: '',
      VITE_SUPABASE_KEY: '',
    },
  },
});
