// T99: kiểm lớp phát hành trên 4 cỡ màn: góp ý, thêm vào màn hình chính, dòng giờ chơi trong Cài đặt, nội quy và lỗi tải file.
import { expect, test, type Page } from '@playwright/test';
import { SCREENS, openWorld } from './chung';

const IPHONE_SAFARI_UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const ANDROID_CHROME_UA =
  'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36';
const DESKTOP_CHROME_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36';

/** Kiểm bố cục một vùng: nút/link từ 44px, không đè nhau, không ra ngoài màn, chữ từ 13px, không tràn ngang */
const faults = (page: Page, root: string) =>
  page.evaluate((sel) => {
    const out: string[] = [];
    const clip = (e: HTMLElement, r: DOMRect) => {
      let left = r.left;
      let right = r.right;
      let top = r.top;
      let bottom = r.bottom;
      let p = e.parentElement;
      while (p && p !== document.body) {
        const oy = getComputedStyle(p).overflowY;
        if (oy === 'auto' || oy === 'scroll' || oy === 'hidden') {
          const pr = p.getBoundingClientRect();
          left = Math.max(left, pr.left);
          right = Math.min(right, pr.right);
          top = Math.max(top, pr.top);
          bottom = Math.min(bottom, pr.bottom);
        }
        p = p.parentElement;
      }
      return { left, right, top, bottom, visible: right > left + 1 && bottom > top + 1 };
    };
    const box = [...document.querySelectorAll<HTMLElement>(`${sel} button, ${sel} a, ${sel} textarea`)]
      .map((e) => {
        const raw = e.getBoundingClientRect();
        return { n: e.innerText.trim() || e.tagName, raw, vis: clip(e, raw) };
      })
      .filter((b) => b.raw.width > 0 && b.raw.height > 0);
    box.forEach((a, i) => {
      if (a.raw.height < 43.5) out.push(`${a.n} cao ${Math.round(a.raw.height)}`);
      if (a.raw.left < -1 || a.raw.right > innerWidth + 1) out.push(`${a.n} ra ngoài màn`);
      if (!a.vis.visible) return;
      box.slice(i + 1).forEach((b) => {
        if (!b.vis.visible) return;
        const w = Math.min(a.vis.right, b.vis.right) - Math.max(a.vis.left, b.vis.left);
        const h = Math.min(a.vis.bottom, b.vis.bottom) - Math.max(a.vis.top, b.vis.top);
        if (w > 2 && h > 2) out.push(`${a.n} đè ${b.n}`);
      });
    });
    for (const e of document.querySelectorAll<HTMLElement>(`${sel} *`)) {
      const own = [...e.childNodes].some((c) => c.nodeType === 3 && c.textContent!.trim());
      if (
        own &&
        e.getBoundingClientRect().width &&
        parseFloat(getComputedStyle(e).fontSize) <
          (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--chu-nho')) || 13)
      ) {
        out.push(`chữ nhỏ: ${e.innerText.trim()}`);
      }
    }
    if (document.documentElement.scrollWidth > innerWidth) out.push('tràn ngang');
    return out;
  }, root);

for (const s of SCREENS) {
  test.describe(`phat-hanh ${s.name}`, () => {
    test.use({
      viewport: { width: s.width, height: s.height },
      hasTouch: s.touch,
      isMobile: s.touch,
      userAgent: IPHONE_SAFARI_UA,
    });

    test('bảng góp ý và bảng thêm vào màn hình chính đạt bố cục ở 4 cỡ màn', async ({ page }, info) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
      await page.goto('./?thu&auth=guest');
      await page.waitForSelector('body.ready');

      await expect(page.locator('#login a[href="./noi-quy.html"]')).toBeVisible();
      await expect(page.locator('#login .gop-y')).toBeVisible();
      await expect(page.locator('#bCaiApp')).toBeVisible();
      expect(await faults(page, '#login')).toEqual([]);

      await page.locator('#login .gop-y').click();
      await expect(page.locator('#saveDlg')).toBeVisible();
      await page.locator('.gy-chon', { hasText: 'Vừa tay' }).click();
      await page.locator('.gy-chon', { hasText: 'Mượt' }).click();
      await page.locator('#gyNote').fill('Chơi thử thấy ổn.');
      await expect(page.getByRole('button', { name: 'Chép', exact: true })).toBeInViewport({ ratio: 1 });
      expect(await faults(page, '#saveDlg')).toEqual([]);
      await page.screenshot({ path: info.outputPath('gop-y.png') });
      await page.getByRole('button', { name: 'Đóng', exact: true }).click();

      await page.locator('#bCaiApp').click();
      await expect(page.locator('#saveDlg')).toBeVisible();
      await expect(page.locator('.cai-buoc li')).toHaveCount(3);
      expect(await faults(page, '#saveDlg')).toEqual([]);
      await page.screenshot({ path: info.outputPath('them-man-hinh.png') });
      await page.getByRole('button', { name: 'Đóng', exact: true }).click();
      expect(errors).toEqual([]);
    });

    test('dòng giờ chơi trong Cài đặt thẻ Khác và lỗi tải JS đạt bố cục', async ({ page }, info) => {
      await page.addInitScript(() => {
        const d = new Date();
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        localStorage.setItem('lkk.gio-choi', JSON.stringify({ [key]: 80 * 60 }));
      });
      const errors = await openWorld(page);
      await page.keyboard.press('Escape');
      await page.getByRole('tab', { name: 'Khác' }).click();
      await expect(page.locator('#optPlayToday')).toHaveText('Hôm nay đã chơi: 1 giờ 20 phút');
      await expect(page.locator('#optFeedback')).toBeVisible();
      expect(await faults(page, '#ov')).toEqual([]);
      await page.screenshot({ path: info.outputPath('cai-dat-khac.png') });
      expect(errors).toEqual([]);

      await page.route(/(assets\/.*\.js|\/src\/main\.ts)/, (r) => r.abort());
      await page.goto('./?thu&auth=guest', { waitUntil: 'domcontentloaded' });
      await expect(page.locator('#loadText')).toContainText('Không tải được mã khởi chạy', { timeout: 8000 });
      const retry = page.locator('#load button', { hasText: 'Thử lại' });
      await expect(retry).toBeVisible();
      const box = await retry.boundingBox();
      expect(box!.height).toBeGreaterThanOrEqual(44);
      const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
      expect(bg).not.toBe('rgb(255, 255, 255)');
      await page.screenshot({ path: info.outputPath('loi-tai-js.png') });
    });
  });
}

test('góp ý chép ra đoạn chữ gọn có số bản, cảnh giới, vũ khí, loại máy và không lọt đạo hiệu hay email', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const errors = await openWorld(page);
  await page.keyboard.press('Escape');
  await page.getByRole('tab', { name: 'Khác' }).click();
  await page.locator('#optFeedback').click();
  await page.locator('.gy-chon', { hasText: 'Hơi khó' }).click();
  await page.locator('.gy-chon', { hasText: 'Đánh sướng tay' }).click();
  await page.locator('#gyNote').fill('Mình là Vân Hạc, mail test@example.com');
  await page.getByRole('button', { name: 'Chép', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Đã chép' })).toBeVisible();

  const copied = (await page.evaluate(() => navigator.clipboard.readText())).replace(/\r\n/g, '\n');
  expect(copied).toContain('Góp ý Con Đường Bá Chủ');
  expect(copied).toContain('Bản: ');
  expect(copied).toContain('Cảnh giới: Luyện Khí Sơ kỳ');
  expect(copied).toContain('Vũ khí: Thái Hư Lưu Quang Kiếm, Cửu Khúc Linh Khu Trượng');
  expect(copied).toContain('Máy: ');
  expect(copied).toContain('Độ khó: Hơi khó');
  expect(copied).toContain('Chiêu thức: Đánh sướng tay');
  expect(copied).not.toContain('Vân Hạc');
  expect(copied).not.toContain('test@example.com');
  expect(errors).toEqual([]);
});

test('mời cài app: ẩn trên máy tính và khi đang chạy standalone; Android gọi prompt khi có beforeinstallprompt', async ({
  browser,
}) => {
  // Máy tính: luôn ẩn dù beforeinstallprompt bắn ra
  const desktopCtx = await browser.newContext({ userAgent: DESKTOP_CHROME_UA, viewport: { width: 1280, height: 800 } });
  const desktop = await desktopCtx.newPage();
  await desktop.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await desktop.goto('./?thu&auth=guest');
  await desktop.waitForSelector('body.ready');
  await desktop.evaluate(() => {
    const ev = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
      prompt: () => Promise.resolve(),
      userChoice: Promise.resolve({ outcome: 'accepted' }),
    });
    window.dispatchEvent(ev);
  });
  await expect(desktop.locator('#bCaiApp')).toBeHidden();
  await desktopCtx.close();

  // iPhone đang chạy standalone: ẩn
  const standCtx = await browser.newContext({
    userAgent: IPHONE_SAFARI_UA,
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  const stand = await standCtx.newPage();
  await stand.addInitScript(() => {
    Object.defineProperty(navigator, 'standalone', { value: true, configurable: true });
  });
  await stand.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await stand.goto('./?thu&auth=guest');
  await stand.waitForSelector('body.ready');
  await expect(stand.locator('#bCaiApp')).toBeHidden();
  await standCtx.close();

  // Android Chrome: ẩn trước, hiện khi bắt beforeinstallprompt, bấm thì gọi prompt()
  const andCtx = await browser.newContext({
    userAgent: ANDROID_CHROME_UA,
    viewport: { width: 844, height: 390 },
    hasTouch: true,
    isMobile: true,
  });
  const andPage = await andCtx.newPage();
  await andPage.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await andPage.goto('./?thu&auth=guest');
  await andPage.waitForSelector('body.ready');
  await expect(andPage.locator('#bCaiApp')).toBeHidden();
  await andPage.evaluate(() => {
    (window as unknown as { __promptCalled?: boolean }).__promptCalled = false;
    const ev = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
      prompt: () => {
        (window as unknown as { __promptCalled?: boolean }).__promptCalled = true;
        return Promise.resolve();
      },
      userChoice: Promise.resolve({ outcome: 'accepted' }),
    });
    window.dispatchEvent(ev);
  });
  await expect(andPage.locator('#bCaiApp')).toBeVisible();
  await andPage.locator('#bCaiApp').click();
  expect(await andPage.evaluate(() => (window as unknown as { __promptCalled?: boolean }).__promptCalled)).toBe(true);
  await expect(andPage.locator('#bCaiApp')).toBeHidden();
  await andCtx.close();
});

test('chặn phông, một ảnh nền đăng nhập, hoặc toàn bộ webp đều không màn trắng hay kẹt', async ({ page }) => {
  // 1) Chặn phông và một ảnh nền đăng nhập: trang vẫn mở và bấm được
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.route('**/nen-ngang.webp', (r) => r.abort());
  await page.goto('./?thu&auth=guest');
  await page.waitForSelector('body.ready');
  await expect(page.getByRole('button', { name: 'Đăng nhập bằng Google' })).toBeVisible();

  // 2) Chặn toàn bộ webp: hiện thông báo lỗi hình và nút Tải lại thay vì kẹt
  await page.route('**/*.webp', (r) => r.abort());
  await page.goto('./?thu&auth=guest&lan=webp', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#loadText')).toContainText('Không tải được hình', { timeout: 15000 });
  await expect(page.locator('#load button', { hasText: 'Tải lại' })).toBeVisible();
});

test('trang nội quy, trang riêng tư và thẻ xem trước chia sẻ đầy đủ', async ({ page }) => {
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.goto('./?thu&auth=guest');
  await page.waitForSelector('body.ready');

  const meta = await page.evaluate(() => {
    const get = (attr: string, val: string) => document.querySelector(`meta[${attr}="${val}"]`)?.getAttribute('content');
    return {
      title: get('property', 'og:title'),
      desc: get('property', 'og:description'),
      type: get('property', 'og:type'),
      image: get('property', 'og:image'),
      w: get('property', 'og:image:width'),
      h: get('property', 'og:image:height'),
      locale: get('property', 'og:locale'),
      tw: get('name', 'twitter:card'),
    };
  });
  expect(meta).toEqual({
    title: 'Con Đường Bá Chủ',
    desc: 'Game tu tiên hành động nhìn từ trên xuống, chạy trên trình duyệt.',
    type: 'website',
    image: 'https://conduongbachu.io.vn/assets/hinh/dang-nhap/chia-se.jpg',
    w: '1200',
    h: '630',
    locale: 'vi_VN',
    tw: 'summary_large_image',
  });

  await page.goto('./noi-quy.html');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Nội quy');
  const rulesText = (await page.locator('main').innerText()).trim();
  const wordCount = rulesText.split(/\s+/).filter(Boolean).length;
  expect(wordCount).toBeLessThan(350);
  expect(rulesText).toContain('30 phút');
  expect(rulesText).toContain('Con Đường Bá Chủ');
  expect(rulesText).not.toMatch(/tác giả đã đồng ý|cấp phép|bảo trợ/i);

  await page.goto('./rieng-tu.html');
  const privText = (await page.locator('main').innerText()).trim();
  expect(privText).toContain('27/12/2026');
  expect(privText).toContain('Giờ chơi');
  expect(privText).not.toContain('Linh Khư Ký');
});
