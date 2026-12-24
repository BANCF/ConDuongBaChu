// Mở game thật trong trình duyệt: không lỗi, không tràn, nút không đè. Ảnh chụp nằm ở test-results/.
import { expect, test, type Page } from '@playwright/test';
import { finishMaking } from './chung';

const SCREENS = [
  { name: 'may-tinh', width: 1280, height: 800, touch: false },
  { name: 'dien-thoai-ngang', width: 844, height: 390, touch: true },
  { name: 'dien-thoai-doc', width: 390, height: 844, touch: true },
];
const errors: string[] = [];

async function openGame(page: Page) {
  errors.length = 0;
  page.on('pageerror', (e) => errors.push(e.message));
  // chỉ dùng tài nguyên trong kho, phông Google có thể không tải được khi kiểm
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.goto('./?thu');
  await page.waitForSelector('body.ready');
  await page.waitForFunction('window.T');
  await page.waitForSelector('#saves:not([hidden])');
  await page.locator('#slot-1 [data-act="play"]').click();
  await page.waitForSelector('#make:not([hidden])');
}

/** Các cặp phần tử chạm được bị đè lên nhau quá 4px */
const overlaps = (page: Page, selector: string) =>
  page.evaluate((sel) => {
    const boxes = [...document.querySelectorAll(sel)]
      .map((e) => ({ id: e.id, r: e.getBoundingClientRect() }))
      .filter((b) => b.r.width);
    const bad: string[] = [];
    boxes.forEach((a, i) =>
      boxes.slice(i + 1).forEach((b) => {
        const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
        const h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
        if (w > 4 && h > 4) bad.push(`${a.id} đè ${b.id}`);
      }),
    );
    return bad;
  }, selector);

const outside = (page: Page, selector: string) =>
  page.evaluate(
    (sel) =>
      [...document.querySelectorAll(sel)]
        .map((e) => ({ id: e.id, r: e.getBoundingClientRect() }))
        .filter(({ r }) => r.width && (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1))
        .map((b) => b.id),
    selector,
  );

for (const s of SCREENS) {
  test.describe(s.name, () => {
    test.use({ viewport: { width: s.width, height: s.height }, hasTouch: s.touch, isMobile: s.touch });

    test('màn tạo nhân vật', async ({ page }, info) => {
      await openGame(page);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      expect(
        await page.evaluate(() => document.querySelector('#list')!.scrollWidth <= document.querySelector('#list')!.clientWidth),
      ).toBe(true);
      for (const b of await page.locator('.op, .big, #bCred').all()) {
        const box = await b.boundingBox();
        if (box) expect(box.height, await b.innerText()).toBeGreaterThanOrEqual(44);
      }
      await page.waitForTimeout(1200);
      await page.screenshot({ path: info.outputPath('tao-nhan-vat.png') });
      expect(errors).toEqual([]);
    });

    test('trong trận', async ({ page }, info) => {
      await openGame(page);
      await finishMaking(page);
      // đủ 3 đại đạo là lúc nhiều nút nhất
      await page.evaluate(() => {
        const T = (window as any).T;
        T.setBuild({ path: ['linh', 'the', 'hon'], root: ['hoa', 'bang', 'loi'], wp: ['kiem', 'truong'] });
        T.startMode('fight');
        for (let i = 0; i < 60 * 4; i++) T.stepGame(1 / 60);
        T.seedSeals(T.build.wp[0], 4);
        T.castSlot(1);
      });
      await page.waitForTimeout(700);
      await expect(page.locator('.sk')).toHaveCount(11);
      // bắt đầu chạm để giao diện cảm ứng bật lên
      if (s.touch) await page.touchscreen.tap(60, s.height / 2);
      await page.waitForTimeout(300);
      expect(await overlaps(page, '.sk .ic, #top button, #bWho')).toEqual([]);
      expect(await outside(page, '.sk, #top button, #bars')).toEqual([]);
      await page.screenshot({ path: info.outputPath('trong-tran.png') });
      expect(errors).toEqual([]);
    });

    test('mọi chiêu của mọi vũ khí vẽ được, không lỗi', async ({ page }) => {
      test.skip(s.name != 'may-tinh', 'chỉ cần chạy một cỡ màn hình');
      await openGame(page);
      await page.evaluate(() => (window as any).T.startMode('train'));
      for (const w of ['kiem', 'dao', 'thuong', 'quyen', 'cung', 'truong']) {
        await page.evaluate((k) => {
          const T = (window as any).T;
          T.setBuild({ path: ['linh', 'the', 'hon'], root: ['hoa', 'bang', 'loi'], wp: [k, k == 'kiem' ? 'dao' : 'kiem'] });
          T.startMode('train');
        }, w);
        for (let i = 0; i < 6; i++) {
          await page.evaluate((j) => {
            const T = (window as any).T;
            T.game.p.mp = 100;
            T.seedSeals(T.build.wp[0], 4);
            T.castSlot(j);
          }, i);
          await page.waitForTimeout(350);
        }
      }
      expect(errors).toEqual([]);
    });
  });
}

test('tạm dừng, chơi tiếp, về màn chọn nhân vật', async ({ page }) => {
  await openGame(page);
  await finishMaking(page);
  await page.keyboard.press('Escape');
  await expect(page.locator('#ov h2')).toHaveText('Cài đặt');
  await page.getByRole('button', { name: 'Chơi tiếp' }).click();
  await expect(page.locator('#ov')).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Đổi build' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Về chọn nhân vật' }).click();
  await expect(page.locator('#saves')).toBeVisible();
  // Esc ở màn chọn không được làm game chạy lại phía sau
  await page.keyboard.press('Escape');
  await expect(page.locator('#saves')).toBeVisible();
  expect(await page.evaluate(() => (window as any).T.game.mode)).toBe('menu');
  expect(errors).toEqual([]);
});
