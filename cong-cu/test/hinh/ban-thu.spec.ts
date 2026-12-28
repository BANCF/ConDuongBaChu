// O03 trên trình duyệt thật: chân màn mở đầu, bảng báo lỗi, báo có bản mới, xóa tài khoản. Máy chủ là bản giả trong localStorage.
import { expect, test, type Page } from '@playwright/test';
import { SCREENS, richSave } from './chung';

const CLOUD = 'lkk.gia-lap.mang';
const row = (owner: string, slot: number, name: string) => ({
  owner,
  id: `${owner}-${slot}-${name}`,
  slot,
  name,
  save: { ...richSave(), name },
  revision: 1,
  updatedAt: 1734850000000,
});

async function open(page: Page, query: string, cloud: Record<string, unknown> = {}) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.addInitScript(
    ([key, c]) => {
      if (!localStorage.getItem(key as string)) localStorage.setItem(key as string, JSON.stringify(c));
    },
    [CLOUD, { rows: [], ...cloud }] as const,
  );
  await page.goto(`./?thu&${query}`);
  await page.waitForSelector('body.ready');
  await page.waitForFunction('window.T');
  return errors;
}
const cloudRows = (page: Page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)!).rows as { name: string }[], CLOUD);
const setCloud = (page: Page, over: object) =>
  page.evaluate(
    ([k, o]) =>
      localStorage.setItem(k as string, JSON.stringify({ ...JSON.parse(localStorage.getItem(k as string)!), ...(o as object) })),
    [CLOUD, over] as const,
  );

/** Nút và link đủ to, không đè nhau, không ra ngoài màn; chữ từ 13px */
const faults = (page: Page, root: string) =>
  page.evaluate((sel) => {
    const out: string[] = [];
    const box = [...document.querySelectorAll<HTMLElement>(`${sel} button, ${sel} a, ${sel} textarea`)]
      .map((e) => ({ n: e.innerText.trim() || e.tagName, r: e.getBoundingClientRect() }))
      .filter((b) => b.r.width);
    box.forEach((a, i) => {
      if (a.r.height < 43.5) out.push(`${a.n} cao ${a.r.height}`);
      if (a.r.left < 0 || a.r.right > innerWidth + 1) out.push(`${a.n} ra ngoài màn`);
      box.slice(i + 1).forEach((b) => {
        const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
        const h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
        if (w > 2 && h > 2) out.push(`${a.n} đè ${b.n}`);
      });
    });
    for (const e of document.querySelectorAll<HTMLElement>(`${sel} *`)) {
      const own = [...e.childNodes].some((c) => c.nodeType == 3 && c.textContent!.trim());
      if (
        own &&
        e.getBoundingClientRect().width &&
        parseFloat(getComputedStyle(e).fontSize) <
          (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--chu-nho')) || 13)
      )
        out.push(`chữ nhỏ: ${e.innerText}`);
    }
    if (document.documentElement.scrollWidth > innerWidth) out.push('tràn ngang');
    return out;
  }, root);

for (const s of SCREENS) {
  test.describe(`bản thử ${s.name}`, () => {
    test.use({ viewport: { width: s.width, height: s.height }, hasTouch: s.touch, isMobile: s.touch });
    test('màn mở đầu, báo lỗi, báo bản mới, hỏi xóa tài khoản: đủ to, không đè, không tràn', async ({ page }, info) => {
      await page.route('**/ban.json', (r) => r.fulfill({ json: { ban: '9.9.9 (moi)' } }));
      const errors = await open(page, 'auth=guest&mang=1', { rows: [row('gia-1', 1, 'Vân Hạc')] });
      await expect(page.locator('#loginTag')).toHaveText('Bản thử kín');
      await expect(page.locator('#login .so-ban')).toHaveText(/^Bản \d+\.\d+\.\d+ \([0-9a-f]{7,}, \d\d\/\d\d\/\d{4}\)$/);
      await expect(page.locator('#newVer')).toBeVisible();
      expect(await faults(page, '#login')).toEqual([]);
      expect(await faults(page, '#newVer')).toEqual([]);
      await page.screenshot({ path: info.outputPath('mo-dau.png') });

      await page.locator('#login .bao-loi').click();
      await expect(page.locator('#saveDlg')).toBeVisible();
      expect(await faults(page, '#saveDlg')).toEqual([]);
      await expect(page.getByRole('button', { name: 'Chép', exact: true })).toBeInViewport({ ratio: 1 });
      expect(await page.locator('.chu-chep').inputValue()).toContain(`Màn hình: ${s.width}x${s.height}`);
      await page.screenshot({ path: info.outputPath('bao-loi.png') });
      await page.getByRole('button', { name: 'Đóng', exact: true }).click();

      await page.getByRole('button', { name: 'Đăng nhập bằng Google' }).click();
      await expect(page.locator('#slot-1')).toContainText('Vân Hạc');
      expect(await faults(page, '#saves')).toEqual([]);
      // thanh báo bản mới không được che nút ở cuối trang
      await page.locator('#bXoaTk').click({ timeout: 5000 });
      await expect(page.locator('#renameInput')).toBeInViewport({ ratio: 1 });
      expect(await faults(page, '#saveDlg')).toEqual([]);
      await page.screenshot({ path: info.outputPath('xoa.png') });
      expect(errors).toEqual([]);
    });
  });
}

test('hình còn đang tải thì màn mở đầu đã bấm được; bấm chơi thử thì chờ phần còn lại rồi vào thẳng', async ({ page }) => {
  let open!: () => void;
  const gate = new Promise<void>((ok) => (open = ok));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.route('**/atlas.webp', async (r) => {
    await gate;
    await r.continue();
  });
  // sự kiện load chờ cả ảnh đang bị giữ lại
  await page.goto('./?thu&auth=guest', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Chơi thử không cần tài khoản' }).click();
  await expect(page.locator('#login')).toBeHidden();
  await expect(page.locator('#loadText')).toHaveText(/^Đang mở sơn môn… [1-5]?\d%$/);
  await expect(page.locator('#saves')).toBeHidden();
  open();
  await expect(page.locator('#slot-1')).toContainText('Chưa có nhân vật');
  await expect(page.locator('#load')).toBeHidden();
});

test('mạng rớt lúc tải: tự thử lại; hỏng hẳn thì báo và cho tải lại', async ({ page }) => {
  let fails = 1;
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.route('**/vfx.webp', (r) => (fails-- > 0 ? r.abort() : r.continue()));
  await page.goto('./?thu&auth=guest');
  await page.waitForSelector('body.ready');

  fails = 99;
  await page.goto('./?thu&auth=guest&lan=2');
  await expect(page.locator('#loadText')).toContainText('Không tải được hình', { timeout: 15000 });
  await expect(page.locator('#login')).toBeHidden();
  fails = 0;
  await page.getByRole('button', { name: 'Tải lại' }).click();
  await page.waitForSelector('body.ready');
  await expect(page.getByRole('button', { name: 'Đăng nhập bằng Google' })).toBeVisible();
});

test('thông tin riêng tư mở được từ màn mở đầu', async ({ page }) => {
  await open(page, 'auth=guest');
  const [tab] = await Promise.all([page.waitForEvent('popup'), page.locator('#login a[href="./rieng-tu.html"]').click()]);
  await expect(tab.getByRole('heading', { level: 1 })).toHaveText('Thông tin riêng tư');
  await expect(tab.getByText('Muốn xóa:')).toBeVisible();
});

test('báo lỗi: chép ra đúng đoạn đang hiện, không có đạo hiệu và tên tài khoản', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await open(page, 'auth=in&mang=1', { rows: [row('gia-1', 1, 'Vân Hạc')] });
  await page.locator('#slot-1 [data-act="play"]').click();
  await page.waitForSelector('#game:not([hidden])');
  await page.evaluate(() => void setTimeout(() => Promise.reject(new Error('Vân Hạc của Lâm Phong bị kẹt ai@do.com'))));
  await page.keyboard.press('Escape');
  await page.getByRole('tab', { name: 'Khác' }).click();
  await page.getByRole('button', { name: 'Báo lỗi' }).click();
  const shown = await page.locator('.chu-chep').inputValue();
  expect(shown).toContain('bị kẹt');
  expect(shown).toMatch(/Đang ở: .+ \(\d+, \d+\)/);
  for (const s of ['Vân Hạc', 'Lâm Phong', 'ai@do.com']) expect(shown).not.toContain(s);
  await page.getByRole('button', { name: 'Chép', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Đã chép' })).toBeVisible();
  // Windows đổi xuống dòng khi qua bộ nhớ tạm
  expect((await page.evaluate(() => navigator.clipboard.readText())).replace(/\r\n/g, '\n')).toBe(shown);
});

test('có bản mới giữa lúc chơi: chỉ nhắn một dòng, không tự tải lại; bấm tải lại thì giữ chỗ đang đứng', async ({ page }) => {
  let live = '';
  await page.route('**/ban.json', (r) => (live ? r.fulfill({ json: { ban: live } }) : r.continue()));
  await open(page, 'auth=in&mang=1', { rows: [row('gia-1', 1, 'Vân Hạc')] });
  await page.locator('#slot-1 [data-act="play"]').click();
  await page.waitForSelector('#game:not([hidden])');
  await page.waitForFunction(() => (window as any).T.world?.zone?.id);
  await expect(page.locator('#newVer')).toBeHidden();
  await page.evaluate(() => ((window as any).khongTaiLai = true));
  live = '9.9.9 (moi)';
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await expect(page.locator('#news')).toContainText('Có bản mới, tải lại khi xong trận');
  await expect(page.locator('#newVer')).toBeHidden();
  expect(await page.evaluate(() => (window as any).khongTaiLai)).toBe(true);

  await page.keyboard.press('Escape');
  await page.getByRole('tab', { name: 'Khác' }).click();
  await Promise.all([page.waitForEvent('load'), page.getByRole('button', { name: 'Tải lại để lên bản mới' }).click()]);
  await page.waitForSelector('body.ready');
  expect(await page.evaluate(() => (window as any).khongTaiLai)).toBeUndefined();
  await expect(page.locator('#slot-1')).toContainText('Vân Hạc');
});

test('xóa tài khoản: gõ sai thì không xóa, gõ đúng thì mất hết trên mạng và trên máy, bản chơi thử còn nguyên', async ({
  page,
}) => {
  const errors = await open(page, 'auth=in&mang=1', {
    rows: [row('gia-1', 1, 'Vân Hạc'), row('gia-1', 2, 'Hòa Phong'), row('gia-2', 1, 'Tô Nguyệt')],
  });
  await page.evaluate((s) => localStorage.setItem('lkk.o1', JSON.stringify(s)), { ...richSave(), name: 'Chơi Thử' });
  await expect(page.locator('#slot-2')).toContainText('Hòa Phong');
  expect(await page.evaluate(() => Object.keys(localStorage).some((k) => k.startsWith('tk.gia-1.')))).toBe(true);

  await page.locator('#bXoaTk').click();
  await expect(page.locator('#saveDlgBody')).toContainText('Vân Hạc, Hòa Phong');
  await page.locator('#renameInput').fill('vân hạc');
  await page.locator('#saveDlgBtns').getByRole('button', { name: 'Xóa tài khoản' }).click();
  await expect(page.locator('#renameErr')).toContainText('Chưa đúng');
  expect(await cloudRows(page)).toHaveLength(3);

  await setCloud(page, { down: true });
  await page.locator('#renameInput').fill('Vân Hạc');
  await page.locator('#saveDlgBtns').getByRole('button', { name: 'Xóa tài khoản' }).click();
  await expect(page.locator('#renameErr')).toContainText('chưa xóa gì');
  await setCloud(page, { down: false });

  await page.locator('#saveDlgBtns').getByRole('button', { name: 'Xóa tài khoản' }).click();
  await expect(page.locator('#login')).toBeVisible();
  await expect(page.locator('#loginMsg')).toContainText('Đã xóa tài khoản');
  await expect(page.locator('#saveDlg')).toBeHidden();
  expect((await cloudRows(page)).map((r) => r.name)).toEqual(['Tô Nguyệt']);
  expect(await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('tk.')))).toEqual([]);

  // đăng nhập lại: tài khoản trống, đạo hiệu cũ dùng lại được, bản chơi thử vẫn mời đưa lên
  await page.getByRole('button', { name: 'Đăng nhập bằng Google' }).click();
  await expect(page.locator('#slot-1')).toContainText('Chưa có nhân vật');
  await expect(page.locator('#trialBox')).toContainText('Chơi Thử');
  await page.locator('#trialBox [data-send]').click();
  await page.locator('#renameInput').fill('Vân Hạc');
  await page.getByRole('button', { name: 'Lấy tên này' }).click();
  await expect(page.locator('#slot-1')).toContainText('Vân Hạc');
  expect(errors).toEqual([]);
});

test('xóa tài khoản khi chưa có nhân vật, khi mất mạng, khi ngoài danh sách mời', async ({ page }) => {
  await open(page, 'auth=in&mang=1', { notInvited: true });
  await expect(page.locator('#savesHint')).toContainText('thử kín');
  await setCloud(page, { down: true });
  await page.locator('#bXoaTk').click();
  await expect(page.locator('#saveMsg')).toContainText('chưa xóa gì');
  await setCloud(page, { down: false });
  await page.locator('#bXoaTk').click();
  await expect(page.locator('#saveDlgBody')).toContainText('chưa có nhân vật nào');
  await page.locator('#saveDlgBtns').getByRole('button', { name: 'Xóa tài khoản' }).click();
  await expect(page.locator('#loginMsg')).toContainText('Đã xóa tài khoản');
});

test('chơi thử không cần tài khoản thì không có nút xóa tài khoản', async ({ page }) => {
  await open(page, 'auth=guest');
  await page.getByRole('button', { name: 'Chơi thử không cần tài khoản' }).click();
  await expect(page.locator('#saves')).toBeVisible();
  await expect(page.locator('#bXoaTk')).toBeHidden();
});
