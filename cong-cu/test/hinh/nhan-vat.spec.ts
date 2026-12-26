// Bài kiểm trình duyệt T22, T31: trang Nhân vật trong cuốn sách (C, ô đạo hiệu, nút Nhân vật), thứ tự Esc, bị đánh thì đóng, Cài đặt ba thẻ, ba cỡ màn hình.
import { expect, test, type Page } from '@playwright/test';
import { fullSave, playHero, seedHero, playFor } from './chung';

const SCREENS = [
  { name: 'may-tinh', width: 1280, height: 800, touch: false, portrait: false },
  { name: 'dien-thoai-ngang', width: 844, height: 390, touch: true, portrait: false },
  { name: 'dien-thoai-doc', width: 390, height: 844, touch: true, portrait: true },
];

async function openWorld(page: Page, save = fullSave()) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await seedHero(page, save);
  await page.goto('./?thu');
  await page.waitForSelector('body.ready');
  await page.waitForFunction('window.T');
  await page.waitForSelector('#saves:not([hidden])');
  await playHero(page);
  await page.waitForFunction(() => (window as any).T?.world?.zone?.id && !(window as any).T.game?.travel?.loading);
  await playFor(page, 250);
  return errors;
}

/** Các phần tử chạm được có cạnh ngắn dưới 44px */
const smallTargets = (page: Page, selector: string) =>
  page.evaluate(
    (sel) =>
      [...document.querySelectorAll(sel)]
        .map((e) => ({ id: e.id || e.textContent, r: e.getBoundingClientRect() }))
        .filter(({ r }) => r.width && (r.width < 44 || r.height < 44))
        .map((b) => `${b.id} ${Math.round(b.r.width)}x${Math.round(b.r.height)}`),
    selector,
  );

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

test.describe('bảng nhân vật trên máy tính', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('C mở và đóng, Esc đóng bảng trước rồi mới mở Cài đặt', async ({ page }) => {
    const errors = await openWorld(page);
    await expect(page.locator('#whoName')).toHaveText('Vân Hạc');
    await expect(page.locator('#whoRealm')).toHaveText('Luyện Khí Sơ kỳ');
    await page.keyboard.press('KeyC');
    await expect(page.locator('#book')).toBeVisible();
    await expect(page.locator('#sachTrai .s-danh b')).toHaveText('Vân Hạc');
    await expect(page.locator('#sachTrai')).toContainText('Sinh lực');
    await expect(page.locator('[data-tip="mac:wp"]')).toHaveAttribute('aria-label', /Thái Hư Lưu Quang Kiếm/);
    await expect(page.locator('#bChar')).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('KeyC');
    await expect(page.locator('#book')).toBeHidden();

    await page.keyboard.press('KeyC');
    await page.keyboard.press('Escape');
    await expect(page.locator('#book')).toBeHidden();
    await expect(page.locator('#ov')).toBeHidden();
    await page.keyboard.press('Escape');
    await expect(page.locator('#ov h2')).toHaveText('Cài đặt');
    // đang mở Cài đặt thì C không mở bảng
    await page.keyboard.press('KeyC');
    await expect(page.locator('#book')).toBeHidden();
    await page.getByRole('button', { name: 'Chơi tiếp' }).click();
    await expect(page.locator('#ov')).toBeHidden();
    expect(errors).toEqual([]);
  });

  test('ô đạo hiệu và nút Nhân vật đều mở trang Nhân vật, bị đánh thì sách đóng', async ({ page }) => {
    const errors = await openWorld(page);
    await page.locator('#bWho').click();
    await expect(page.locator('#book')).toBeVisible();
    await page.locator('#bSachDong').click();
    await expect(page.locator('#book')).toBeHidden();
    await page.locator('#bChar').click();
    await expect(page.locator('#book')).toBeVisible();
    // sách nằm giữa màn nên máy tính cũng đóng khi bị đánh (docs/37, thay luật cũ của bảng sát mép trái)
    await page.evaluate(() => (window as any).T.emit('hurt'));
    await expect(page.locator('#book')).toBeHidden();
    expect(errors).toEqual([]);
  });

  test('Thể tu mang tên Nhất Chuyển, chỉ số khớp nhân vật', async ({ page }) => {
    const errors = await openWorld(
      page,
      fullSave({ name: 'Thạch Hổ', build: { reg: 'tuyet', org: 'ma', path: ['the', 'linh'], root: ['tho'], wp: ['dao'] } }),
    );
    await expect(page.locator('#whoRealm')).toHaveText('Nhất Chuyển Sơ kỳ');
    await page.keyboard.press('KeyC');
    const p = await page.evaluate(() => {
      const g = (window as any).T.game.p;
      return { max: Math.round(g.max), atk: Math.round(g.atk), df: Math.round(g.df) };
    });
    const stats = page.locator('#sachTrai');
    await expect(stats).toContainText(`Sinh lực${p.max}`);
    await expect(stats).toContainText(`Công${p.atk}`);
    await expect(stats).toContainText(`Thủ${p.df}`);
    await expect(page.locator('.s-mach.tat')).toHaveCount(1);
    await expect(page.locator('.s-mach.tat')).toContainText('Hồn Tu');
    expect(errors).toEqual([]);
  });

  test('Cài đặt có bốn thẻ, đổi thẻ bằng phím mũi tên, tắt âm nhớ được', async ({ page }) => {
    const errors = await openWorld(page);
    await page.keyboard.press('Escape');
    const tabs = page.locator('.set-tabs [role="tab"]');
    await expect(tabs).toHaveText(['Chung', 'Hình, tiếng', 'Phím', 'Khác']);
    await tabs.first().focus();
    await page.keyboard.press('ArrowRight');
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('#optAm')).toBeVisible();
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('#keys')).toContainText('Trang nhân vật');
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('#setBody')).toContainText('Ra sân luyện công');
    await tabs.first().click();
    const snd = page.locator('#optSnd');
    const before = await snd.getAttribute('aria-pressed');
    await snd.click();
    await expect(snd).not.toHaveAttribute('aria-pressed', before!);
    await expect(page.getByRole('button', { name: 'Về chọn nhân vật' })).toBeVisible();
    expect(errors).toEqual([]);
  });
});

for (const [width, height] of [
  [863, 360],
  [780, 335],
]) {
  test.describe(`điện thoại ngang còn thanh địa chỉ ${width}x${height}`, () => {
    test.use({ viewport: { width, height }, hasTouch: true, isMobile: true });

    test('bản đồ nhỏ và nút menu không đè ô chiêu nào, ở mọi cỡ nút', async ({ page }, info) => {
      const errors = await openWorld(page);
      await page.touchscreen.tap(60, height / 2);
      await playFor(page, 200);
      for (const nut of ['0.88', '1', '1.15']) {
        await page.evaluate((n) => {
          const T = (window as any).T;
          T.opts.nut = +n;
          window.dispatchEvent(new Event('resize'));
        }, nut);
        await playFor(page, 60);
        expect(await overlaps(page, '#top button, .sk .ic, #minimapBox'), `cỡ nút ${nut}`).toEqual([]);
        expect(await outside(page, '.sk .ic'), `cỡ nút ${nut}`).toEqual([]);
      }
      await page.screenshot({ path: info.outputPath('hud-thap.png') });
      expect(errors).toEqual([]);
    });
  });
}

for (const s of SCREENS) {
  test.describe(`bố cục ${s.name}`, () => {
    test.use({ viewport: { width: s.width, height: s.height }, hasTouch: s.touch, isMobile: s.touch });

    test('nút menu không đè, đủ 44px, bảng nhân vật nằm gọn trong màn', async ({ page }, info) => {
      const errors = await openWorld(page);
      if (s.touch) {
        await page.touchscreen.tap(60, s.height / 2);
        await playFor(page, 200);
      }
      expect(await overlaps(page, '#top button, #bWho, .sk .ic, #minimapBox, #bMap')).toEqual([]);
      expect(await outside(page, '#top button, #bWho, #bars')).toEqual([]);
      expect(await smallTargets(page, '#top button')).toEqual([]);
      // điện thoại chơi ngang: cầm dọc thì có dòng nhắc xoay màn
      await expect(page.locator('#rotateHint')).toBeVisible({ visible: s.portrait });
      if (s.portrait) {
        // điện thoại dọc: chỉ thấy nút Mục, bấm thì xổ danh sách
        await expect(page.locator('#bMenu')).toBeVisible();
        await expect(page.locator('#bChar')).toBeHidden();
        await page.locator('#bMenu').tap();
        await expect(page.locator('#bChar')).toBeVisible();
        expect(await smallTargets(page, '#menuList button')).toEqual([]);
        expect(await outside(page, '#menuList button')).toEqual([]);
        await page.screenshot({ path: info.outputPath('menu-mo.png') });
        await page.locator('#bChar').tap();
        await expect(page.locator('#top')).not.toHaveClass(/open/);
      } else {
        await expect(page.locator('#bMenu')).toBeHidden();
        await page.screenshot({ path: info.outputPath('hud.png') });
        await page.locator('#bChar').click();
      }
      await expect(page.locator('#book')).toBeVisible();
      expect(await outside(page, '#book, #bSachDong')).toEqual([]);
      expect(await smallTargets(page, '#bSachDong')).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.screenshot({ path: info.outputPath('bang-nhan-vat.png') });
      await page.locator('#bSachDong').click();
      await expect(page.locator('#book')).toBeHidden();

      // Cài đặt
      if (s.portrait) await page.locator('#bMenu').tap();
      await page.locator('#bPause').click();
      await expect(page.locator('#ov h2')).toHaveText('Cài đặt');
      expect(await outside(page, '#ov > div button')).toEqual([]);
      expect(await smallTargets(page, '.set-tabs button, #optSnd, .set-foot button')).toEqual([]);
      await page.screenshot({ path: info.outputPath('cai-dat.png') });
      expect(errors).toEqual([]);
    });
  });
}
