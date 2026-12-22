// Bài kiểm trình duyệt cho màn mở đầu đăng nhập Google (dùng AuthPort giả qua VITE_GIA_LAP=1).
import { expect, test, type Page } from '@playwright/test';

const SCREENS = [
  { name: 'may-tinh', width: 1280, height: 800, touch: false },
  { name: 'dien-thoai-ngang', width: 844, height: 390, touch: true },
  { name: 'dien-thoai-doc', width: 390, height: 844, touch: true },
];

async function openUrl(page: Page, url: string) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.goto(url);
  await page.waitForSelector('body.ready');
  await page.waitForFunction('window.T');
  return errors;
}

const checkLayout = async (page: Page, containerSel: string) => {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  for (const b of await page.locator(`${containerSel} button:visible`).all()) {
    const box = await b.boundingBox();
    if (box) expect(box.height, await b.innerText()).toBeGreaterThanOrEqual(44);
  }
  const bad = await page.evaluate((sel) => {
    const boxes = [...document.querySelectorAll(`${sel} button`)]
      .map((e) => ({ txt: (e as HTMLElement).innerText.trim(), r: e.getBoundingClientRect() }))
      .filter((b) => b.r.width > 0 && b.r.height > 0);
    const out: string[] = [];
    boxes.forEach((a, i) =>
      boxes.slice(i + 1).forEach((b) => {
        const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
        const h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
        if (w > 4 && h > 4) out.push(`${a.txt} đè ${b.txt}`);
      }),
    );
    return out;
  }, containerSel);
  expect(bad).toEqual([]);
};

for (const s of SCREENS) {
  test.describe(`dang-nhap ${s.name}`, () => {
    test.use({ viewport: { width: s.width, height: s.height }, hasTouch: s.touch, isMobile: s.touch });

    test('đủ 4 trạng thái không tràn, nút >= 44px, không đè nhau', async ({ page }, info) => {
      const errors = await openUrl(page, '/?thu&auth=loading');
      await expect(page.locator('#login')).toBeVisible();
      await expect(page.locator('#loginBody')).toContainText('Đang tìm tài khoản của bạn');
      await checkLayout(page, '#login');
      await page.screenshot({ path: info.outputPath('dang-nhap-loading.png') });

      await page.goto('/?thu&auth=guest');
      await page.waitForSelector('body.ready');
      await expect(page.locator('#login')).toBeVisible();
      await expect(page.locator('#loginNote')).toContainText('Game chỉ lấy tên và email từ Google');
      await checkLayout(page, '#login');
      await page.screenshot({ path: info.outputPath('dang-nhap-guest.png') });

      await page.goto('/?thu&auth=error');
      await page.waitForSelector('body.ready');
      await expect(page.locator('#login')).toBeVisible();
      await checkLayout(page, '#login');
      await page.screenshot({ path: info.outputPath('dang-nhap-error.png') });

      await page.goto('/?thu&auth=in');
      await page.waitForSelector('body.ready');
      await expect(page.locator('#login')).toBeHidden();
      await expect(page.locator('#saves')).toBeVisible();
      await expect(page.locator('#accountBar')).toBeVisible();
      await expect(page.locator('#accountName')).toHaveText('Lâm Phong');
      await expect(page.locator('#bSignOut')).toBeVisible();
      await checkLayout(page, '#saves');
      await page.screenshot({ path: info.outputPath('dang-nhap-in.png') });
      expect(errors).toEqual([]);
    });
  });
}

test('chế độ off (không có cấu hình): vào thẳng màn chọn ô, không hiện đăng nhập', async ({ page }) => {
  const errors = await openUrl(page, '/?thu');
  await expect(page.locator('#login')).toBeHidden();
  await expect(page.locator('#saves')).toBeVisible();
  await expect(page.locator('#accountBar')).toBeHidden();
  expect(errors).toEqual([]);
});

test('đăng nhập -> reload còn phiên -> vào trận rồi về còn phiên -> đăng xuất -> reload về màn mở đầu', async ({ page }) => {
  const errors = await openUrl(page, '/?thu&auth=guest');
  await page.locator('#login [data-act="signin"]').click();
  await expect(page.locator('#saves')).toBeVisible();
  await expect(page.locator('#accountName')).toHaveText('Lâm Phong');

  // Tải lại trang vẫn còn đăng nhập
  await page.reload();
  await page.waitForSelector('body.ready');
  await expect(page.locator('#saves')).toBeVisible();
  await expect(page.locator('#accountName')).toHaveText('Lâm Phong');

  // Vào trận rồi quay về vẫn còn phiên
  await page.locator('#slot-1 [data-act="play"]').click();
  await page.waitForSelector('#make:not([hidden])');
  await page.locator('#bFight').click();
  await page.waitForSelector('#game:not([hidden])');
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Đổi build' }).click();
  await page.waitForSelector('#make:not([hidden])');
  await page.locator('#bSlots').click();
  await expect(page.locator('#accountName')).toHaveText('Lâm Phong');

  // Đăng xuất rồi tải lại thì về màn mở đầu
  await page.locator('#bSignOut').click();
  await expect(page.locator('#login')).toBeVisible();
  await page.reload();
  await page.waitForSelector('body.ready');
  await expect(page.locator('#login')).toBeVisible();
  expect(errors).toEqual([]);
});

test('hủy ở Google: quay về có lời báo, xóa tham số URL, không kẹt', async ({ page }) => {
  const errors = await openUrl(page, '/?thu&auth=cancel&error=access_denied');
  await expect(page.locator('#login')).toBeVisible();
  await expect(page.locator('#loginBody')).toContainText('hủy đăng nhập');
  expect(page.url()).not.toContain('error=');
  await page.locator('#login [data-act="guest"]').click();
  await expect(page.locator('#saves')).toBeVisible();
  expect(errors).toEqual([]);
});

test('mất mạng / quá hạn: báo lỗi và vẫn vào chơi thử được', async ({ page }) => {
  const errors = await openUrl(page, '/?thu&auth=timeout');
  await expect(page.locator('#loginBody')).toContainText('Chờ quá lâu', { timeout: 3000 });
  await expect(page.locator('#login [data-act="retry"]')).toBeVisible();
  await page.locator('#login [data-act="guest"]').click();
  await expect(page.locator('#saves')).toBeVisible();
  expect(errors).toEqual([]);
});

test('trình duyệt trong Zalo/Facebook: nhắc mở bằng Chrome/Safari và có nút chép địa chỉ', async ({ page }) => {
  const errors = await openUrl(page, '/?thu&auth=guest&webview=1');
  await expect(page.locator('#loginBody')).toContainText('Chrome hoặc Safari');
  const copyBtn = page.locator('#login [data-act="copy"]');
  await expect(copyBtn).toBeVisible();
  await copyBtn.click();
  await expect(page.locator('#loginMsg')).toBeVisible();
  await expect(copyBtn).toBeFocused();
  expect(errors).toEqual([]);
});

test('dùng màn mở đầu chỉ bằng bàn phím', async ({ page }) => {
  const errors = await openUrl(page, '/?thu&auth=guest');
  const signInBtn = page.locator('#login [data-act="signin"]');
  await expect(signInBtn).toBeFocused();
  await page.keyboard.press('Tab');
  const guestBtn = page.locator('#login [data-act="guest"]');
  await expect(guestBtn).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#saves')).toBeVisible();
  expect(errors).toEqual([]);
});
