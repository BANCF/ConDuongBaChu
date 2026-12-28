// O02 trên trình duyệt thật: nhân vật trên tài khoản, mất mạng, hai máy lệch nhau, đưa bản chơi thử lên. Máy chủ là bản giả nằm trong localStorage.
import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { SAVE_VERSION } from '../../../src/save/schema';
import { SCREENS, T, richSave, playFor, SLOW } from './chung';

const CLOUD = 'lkk.gia-lap.mang';
const save = (name: string, playSeconds = 0) => ({ ...richSave(), name, playSeconds });
const row = (owner: string, slot: number, name: string, playSeconds = 0) => ({
  owner,
  id: `${owner}-${slot}-${name}`,
  slot,
  name,
  save: save(name, playSeconds),
  revision: 1,
  updatedAt: 1734850000000,
});

interface Setup {
  cloud?: Record<string, unknown>;
  /** nhân vật chơi thử có sẵn trên máy */
  trial?: unknown;
  query?: string;
}

async function open(page: Page, { cloud = {}, trial, query = 'auth=in&mang=1' }: Setup = {}) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.addInitScript(
    ([key, c, t]) => {
      if (!localStorage.getItem(key as string)) {
        localStorage.setItem(key as string, JSON.stringify(c));
        if (t) localStorage.setItem('lkk.o1', JSON.stringify(t));
      }
    },
    [CLOUD, { rows: [], ...cloud }, trial] as const,
  );
  await go(page, query);
  return errors;
}

async function go(page: Page, query = 'auth=in&mang=1') {
  await page.goto(`./?thu&${query}`);
  await page.waitForSelector('body.ready');
  await page.waitForFunction('window.T');
}

const cloudOf = (page: Page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), CLOUD);
const setCloud = (page: Page, over: object) =>
  page.evaluate(
    ([k, o]) => localStorage.setItem(k, JSON.stringify({ ...JSON.parse(localStorage.getItem(k)!), ...(o as object) })),
    [CLOUD, over] as const,
  );
/** Máy khác chơi thêm: số bản trên mạng tăng */
const playElsewhere = (page: Page, playSeconds: number) =>
  page.evaluate(
    ([k, sec]) => {
      const c = JSON.parse(localStorage.getItem(k as string)!);
      const r = c.rows[0];
      r.save = { ...r.save, playSeconds: sec, updatedAt: r.save.updatedAt + 5000 };
      r.revision += 1;
      localStorage.setItem(k as string, JSON.stringify(c));
    },
    [CLOUD, playSeconds] as const,
  );
/** Như mở game ở một máy khác: máy này chưa có gì của tài khoản */
const forgetMachine = (page: Page) =>
  page.evaluate(() => Object.keys(localStorage).forEach((k) => k.startsWith('tk.') && localStorage.removeItem(k)));

/** Đợi game tự lưu số linh thạch này xuống máy */
const savedCoin = (page: Page, key: string, coin: number) =>
  expect
    .poll(() => page.evaluate((k) => JSON.parse(localStorage.getItem(k)!).progress.coin, key), { timeout: 15000 * SLOW })
    .toBe(coin);

const line = (page: Page) => page.locator('#accountBar .cloud-line');
const playSlot = async (page: Page, slot = 1) => {
  await page.locator(`#slot-${slot} [data-act="play"]`).click();
  await page.waitForSelector('#game:not([hidden])');
  await page.waitForFunction(() => (window as any).T.world?.zone?.id && !(window as any).T.game?.travel?.loading);
};
const backToSaves = async (page: Page) => {
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Về chọn nhân vật' }).click();
  await expect(page.locator('#saves')).toBeVisible();
};

const layout = (page: Page, root: string) =>
  page.evaluate((sel) => {
    const box = [...document.querySelectorAll<HTMLElement>(`${sel} button`)]
      .map((e) => ({ n: e.innerText.trim(), r: e.getBoundingClientRect() }))
      .filter((b) => b.r.width);
    const bad: string[] = [];
    box.forEach((a, i) => {
      if (a.r.height < 43.5) bad.push(`${a.n} cao ${a.r.height}`);
      if (a.r.left < 0 || a.r.right > innerWidth + 1) bad.push(`${a.n} ra ngoài màn`);
      box.slice(i + 1).forEach((b) => {
        const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
        const h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
        if (w > 2 && h > 2) bad.push(`${a.n} đè ${b.n}`);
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
        bad.push(`chữ nhỏ: ${e.innerText}`);
    }
    if (document.documentElement.scrollWidth > innerWidth) bad.push('tràn ngang');
    return bad;
  }, root);

for (const s of SCREENS) {
  test.describe(`tài khoản ${s.name}`, () => {
    test.use({ viewport: { width: s.width, height: s.height }, hasTouch: s.touch, isMobile: s.touch });

    test('màn chọn có dòng trạng thái và nhân vật chơi thử, bảng chọn bản gọn trong màn', async ({ page }, info) => {
      const errors = await open(page, { cloud: { rows: [row('gia-1', 1, 'Vân Hạc', 600)] }, trial: save('Lục Bình', 90) });
      await expect(line(page)).toHaveText('Đã lưu lên tài khoản');
      await expect(page.locator('#slot-1')).toContainText('Vân Hạc');
      await expect(page.locator('#trialBox')).toContainText('Lục Bình');
      expect(await layout(page, '#saves')).toEqual([]);
      await page.screenshot({ path: info.outputPath('man-chon.png'), fullPage: true });

      // máy này chơi lúc mất mạng, máy khác cũng chơi: phải chọn
      await playSlot(page);
      await setCloud(page, { down: true });
      await T(page, 'T.addCoin(5)');
      await savedCoin(page, 'tk.gia-1.lkk.o1', 12480 + 5);
      await playElsewhere(page, 4000);
      await setCloud(page, { down: false });
      await page.evaluate(() => window.dispatchEvent(new Event('online')));
      const dlg = page.locator('#saveDlg');
      await expect(dlg).toContainText('Vân Hạc vừa được chơi ở máy khác', { timeout: 15000 });
      await expect(dlg.locator('.ver-grid section')).toHaveCount(2);
      expect(await layout(page, '#saveDlg')).toEqual([]);
      const r = (await dlg.boundingBox())!;
      expect(r.y).toBeGreaterThanOrEqual(-1);
      expect(r.y + r.height).toBeLessThanOrEqual(s.height + 1);
      // phải thấy câu hỏi và cả hai nút chọn mà không cuộn
      for (const what of [dlg.locator('h2'), ...(await dlg.locator('.ver-grid button').all())]) {
        await expect(what).toBeInViewport({ ratio: 0.99 });
      }
      await page.screenshot({ path: info.outputPath('chon-ban.png') });
      expect(errors).toEqual([]);
    });
  });
}

test('tạo nhân vật: trùng đạo hiệu báo ngay dưới ô tên, đổi tên thì vào game; máy khác đăng nhập thấy đủ', async ({ page }) => {
  const errors = await open(page, { cloud: { rows: [row('nguoi-khac', 1, 'Vân Hạc')], delay: 300 } });
  await page.locator('#slot-2 [data-act="play"]').click();
  await page.locator('#nameInput').fill('VÂN hạc');
  await page.locator('#bCreate').click();
  await page.locator('#saveDlg').getByRole('button', { name: 'Tạo nhân vật' }).click();
  await expect(page.locator('#bCreate')).toBeDisabled();
  await expect(page.locator('#bBack')).toBeDisabled();
  await expect(page.locator('#nameErr')).toHaveText('Đạo hiệu này đã có người dùng.');
  await expect(page.locator('#nameInput')).toHaveValue('VÂN hạc');
  await expect(page.locator('#bCreate')).toBeEnabled();
  expect(await page.evaluate(() => localStorage.getItem('tk.gia-1.lkk.o2'))).toBeNull();

  await page.locator('#nameInput').fill('Tô Diệp');
  await page.locator('#bCreate').click();
  await page.locator('#saveDlg').getByRole('button', { name: 'Tạo nhân vật' }).click();
  await page.waitForSelector('#game:not([hidden])');
  await T(page, 'T.addCoin(777)');
  await backToSaves(page);
  await expect(line(page)).toHaveText('Đã lưu lên tài khoản');
  const mine = (await cloudOf(page)).rows.find((r: { owner: string }) => r.owner === 'gia-1');
  expect(mine).toMatchObject({
    slot: 2,
    name: 'Tô Diệp',
    save: { version: SAVE_VERSION, name: 'Tô Diệp', progress: { coin: 777 } },
  });

  await forgetMachine(page);
  await go(page);
  await expect(page.locator('#slot-2')).toContainText('Tô Diệp');
  await playSlot(page, 2);
  expect(await T(page, 'T.prog.coin')).toBe(777);
  expect(errors).toEqual([]);
});

test('mất mạng vẫn chơi, có mạng lại thì lên tài khoản mà không cần tải lại trang', async ({ page }) => {
  const errors = await open(page, { cloud: { rows: [row('gia-1', 1, 'Vân Hạc')] } });
  await playSlot(page);
  const coin = await T<number>(page, 'T.prog.coin');
  await setCloud(page, { down: true });
  await T(page, 'T.addCoin(50)');
  await backToSaves(page);
  await expect(line(page)).toHaveText('Chưa gửi được, đang giữ trên máy này');
  expect((await cloudOf(page)).rows[0].save.progress.coin).toBe(coin);
  await setCloud(page, { down: false });
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  await expect(line(page)).toHaveText('Đã lưu lên tài khoản');
  expect((await cloudOf(page)).rows[0].save.progress.coin).toBe(coin + 50);
  expect(errors).toEqual([]);
});

test('hai máy lệch nhau lúc đang chơi: game dừng lại hỏi, chọn bản tài khoản thì bản kia tải về thành file', async ({ page }) => {
  const errors = await open(page, { cloud: { rows: [row('gia-1', 1, 'Vân Hạc', 100)] } });
  await playSlot(page);
  await setCloud(page, { down: true });
  await T(page, 'T.addCoin(50)');
  await savedCoin(page, 'tk.gia-1.lkk.o1', 12480 + 50);
  await playElsewhere(page, 7200);
  await setCloud(page, { down: false });
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  const dlg = page.locator('#saveDlg');
  await expect(dlg).toContainText('Trên tài khoản', { timeout: 15000 });
  await expect(dlg).toContainText('2 giờ 0 phút');
  const t = await T<number>(page, 'T.game.t');
  await playFor(page, 400);
  expect(await T<number>(page, 'T.game.t'), 'game đứng yên trong lúc hỏi').toBe(t);

  const file = page.waitForEvent('download');
  await dlg.getByRole('button', { name: 'Dùng bản tài khoản' }).click();
  const got = await file;
  expect(got.suggestedFilename()).toContain('may-nay');
  const kept = JSON.parse(readFileSync((await got.path())!, 'utf8'));
  expect(kept.progress.coin).toBe(12480 + 50);
  await expect(page.locator('#saves')).toBeVisible();
  await expect(page.locator('#slot-1')).toContainText('2 giờ 0 phút');
  await expect(line(page)).toHaveText('Đã lưu lên tài khoản');
  expect(errors).toEqual([]);
});

test('hai máy lệch nhau: chọn bản máy này thì chơi tiếp ngay, tài khoản nhận bản đó', async ({ page }) => {
  const errors = await open(page, { cloud: { rows: [row('gia-1', 1, 'Vân Hạc', 100)] } });
  await playSlot(page);
  await setCloud(page, { down: true });
  await T(page, 'T.addCoin(50)');
  await savedCoin(page, 'tk.gia-1.lkk.o1', 12480 + 50);
  await playElsewhere(page, 7200);
  await setCloud(page, { down: false });
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  const file = page.waitForEvent('download');
  await page.locator('#saveDlg').getByRole('button', { name: 'Dùng bản máy này' }).click({ timeout: 15000 });
  expect((await file).suggestedFilename()).toContain('tai-khoan');
  await expect(page.locator('#game')).toBeVisible();
  await expect.poll(async () => (await cloudOf(page)).rows[0].save.progress.coin).toBe(12480 + 50);
  const t = await T<number>(page, 'T.game.t');
  await playFor(page, 400);
  expect(await T<number>(page, 'T.game.t')).toBeGreaterThan(t);
  expect(errors).toEqual([]);
});

test('đăng xuất, tài khoản khác đăng nhập cùng máy không thấy nhân vật của người trước', async ({ page }) => {
  const errors = await open(page, { cloud: { rows: [row('gia-1', 1, 'Vân Hạc')] }, trial: save('Lục Bình') });
  await expect(page.locator('#slot-1')).toContainText('Vân Hạc');
  await page.locator('#bSignOut').click();
  await expect(page.locator('#login')).toBeVisible();
  // chơi thử thì thấy ô của máy, không thấy ô của tài khoản
  await page.locator('#login [data-act="guest"]').click();
  await expect(page.locator('#slot-1')).toContainText('Lục Bình');
  await expect(line(page)).toBeHidden();
  await page.evaluate(() => sessionStorage.clear());
  await go(page, 'auth=in&mang=1&tk=2');
  await expect(page.locator('#accountName')).toHaveText('Tô Nguyệt');
  for (const i of [1, 2, 3]) {
    await expect(page.locator(`#slot-${i}`)).toContainText('Chưa có nhân vật');
  }
  expect(errors).toEqual([]);
});

test('đăng xuất lúc còn phần chưa gửi: hỏi lại, phần đó nằm yên trên máy và lên sau', async ({ page }) => {
  const errors = await open(page, { cloud: { rows: [row('gia-1', 1, 'Vân Hạc')] } });
  await playSlot(page);
  await setCloud(page, { down: true });
  await T(page, 'T.addCoin(9)');
  await backToSaves(page);
  await page.locator('#bSignOut').click();
  await expect(page.locator('#saveDlg')).toContainText('Còn phần chơi chưa lên tài khoản', { timeout: 6000 });
  await page.locator('#saveDlg').getByRole('button', { name: 'Vẫn đăng xuất' }).click();
  await expect(page.locator('#login')).toBeVisible();
  await setCloud(page, { down: false });
  await page.locator('#login [data-act="signin"]').click();
  await expect(line(page)).toHaveText('Đã lưu lên tài khoản');
  expect((await cloudOf(page)).rows[0].save.progress.coin).toBe(12480 + 9);
  expect(errors).toEqual([]);
});

test('đưa nhân vật chơi thử lên: hỏi từng người, đặt lại đạo hiệu nếu trùng, bản trên máy giữ nguyên; bỏ qua thì không hỏi lại', async ({
  page,
}) => {
  const errors = await open(page, { cloud: { rows: [row('nguoi-khac', 1, 'Lục Bình')] }, trial: save('Lục Bình', 90) });
  const box = page.locator('#trialBox');
  await box.getByRole('button', { name: 'Đưa lên tài khoản' }).click();
  await expect(page.locator('#renameInput')).toHaveValue('Lục Bình');
  await page.locator('#saveDlg').getByRole('button', { name: 'Lấy tên này' }).click();
  await expect(page.locator('#renameErr')).toHaveText('Đạo hiệu này đã có người dùng.');
  await page.locator('#renameInput').fill('Lục Bình An');
  await page.locator('#saveDlg').getByRole('button', { name: 'Lấy tên này' }).click();
  await expect(page.locator('#slot-1')).toContainText('Lục Bình An');
  await expect(box).toBeHidden();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('lkk.o1')!).name)).toBe('Lục Bình');
  await go(page);
  await expect(page.locator('#slot-1')).toContainText('Lục Bình An');
  await expect(box).toBeHidden();
  expect(errors).toEqual([]);
});

test('ngoài danh sách mời, hoặc máy chủ chưa bật: báo rõ và chơi được bằng ô trên máy', async ({ page }) => {
  const errors = await open(page, { cloud: { notInvited: true }, trial: save('Lục Bình') });
  await expect(page.locator('#savesHint')).toContainText('Game đang thử kín');
  await expect(line(page)).toHaveText('Chỉ lưu trên máy này');
  await playSlot(page);
  await setCloud(page, { notInvited: false, noTable: true });
  await go(page);
  await expect(page.locator('#savesHint')).toContainText('chưa bật lưu nhân vật');
  await expect(page.locator('#slot-1')).toContainText('Lục Bình');
  expect((await cloudOf(page)).rows).toEqual([]);
  expect(errors).toEqual([]);
});

test('đang chơi thử mà đăng nhập ở tab khác: không đổi kho giữa chừng, về màn chọn mới chuyển', async ({ page }) => {
  const errors = await open(page, {
    cloud: { rows: [row('gia-1', 1, 'Vân Hạc')] },
    trial: save('Lục Bình'),
    query: 'auth=guest&mang=1',
  });
  await page.locator('#login [data-act="guest"]').click();
  await playSlot(page);
  await page.evaluate(() => window.dispatchEvent(new CustomEvent('gia-lap-tab-khac', { detail: 'in' })));
  await T(page, 'T.addCoin(3)');
  await savedCoin(page, 'lkk.o1', 12480 + 3);
  await backToSaves(page);
  await expect(page.locator('#slot-1')).toContainText('Vân Hạc');
  await expect(page.locator('#trialBox')).toContainText('Lục Bình');
  expect((await cloudOf(page)).rows[0].save.progress.coin).toBe(12480);
  expect(errors).toEqual([]);
});

test('nhân vật đã xóa ở máy khác: bấm vào thì báo, không mở nhầm', async ({ page }) => {
  const errors = await open(page, { cloud: { rows: [row('gia-1', 1, 'Vân Hạc')] } });
  await expect(page.locator('#slot-1')).toContainText('Vân Hạc');
  await setCloud(page, { rows: [] });
  await page.locator('#slot-1 [data-act="play"]').click();
  await expect(page.locator('#saveMsg')).toContainText('đã bị xóa ở máy khác');
  await expect(page.locator('#slot-1')).toContainText('Chưa có nhân vật');
  expect(errors).toEqual([]);
});
