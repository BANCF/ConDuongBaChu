// Bài kiểm trình duyệt T22: bảng nhân vật (C, ô đạo hiệu, nút Nhân vật), thứ tự Esc, bị đánh thì đóng, Cài đặt ba thẻ, ba cỡ màn hình.
import { expect, test, type Page } from '@playwright/test';
import { fullSave, playHero, seedHero } from './chung';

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
  await page.goto('/?thu');
  await page.waitForSelector('body.ready');
  await page.waitForFunction('window.T');
  await page.waitForSelector('#saves:not([hidden])');
  await playHero(page);
  await page.waitForFunction(() => (window as any).T?.world?.zone?.id && !(window as any).T.game?.travel?.loading);
  await page.waitForTimeout(250);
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
    await expect(page.locator('#charPanel')).toBeVisible();
    await expect(page.locator('#charBody .ch-name')).toHaveText('Vân Hạc');
    await expect(page.locator('#charBody')).toContainText('Sinh lực');
    await expect(page.locator('#charBody')).toContainText('Thái Hư Lưu Quang Kiếm');
    await expect(page.locator('#bChar')).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('KeyC');
    await expect(page.locator('#charPanel')).toBeHidden();

    await page.keyboard.press('KeyC');
    await page.keyboard.press('Escape');
    await expect(page.locator('#charPanel')).toBeHidden();
    await expect(page.locator('#ov')).toBeHidden();
    await page.keyboard.press('Escape');
    await expect(page.locator('#ov h2')).toHaveText('Cài đặt');
    // đang mở Cài đặt thì C không mở bảng
    await page.keyboard.press('KeyC');
    await expect(page.locator('#charPanel')).toBeHidden();
    await page.getByRole('button', { name: 'Chơi tiếp' }).click();
    await expect(page.locator('#ov')).toBeHidden();
    expect(errors).toEqual([]);
  });

  test('ô đạo hiệu và nút Nhân vật đều mở bảng, máy tính bị đánh vẫn để mở', async ({ page }) => {
    const errors = await openWorld(page);
    await page.locator('#bWho').click();
    await expect(page.locator('#charPanel')).toBeVisible();
    await page.locator('#bCharClose').click();
    await expect(page.locator('#charPanel')).toBeHidden();
    await page.locator('#bChar').click();
    await expect(page.locator('#charPanel')).toBeVisible();
    await page.evaluate(() => (window as any).T.emit('hurt'));
    await page.waitForTimeout(100);
    await expect(page.locator('#charPanel')).toBeVisible();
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
    const stats = page.locator('#charBody');
    await expect(stats).toContainText(`/ ${p.max}`);
    await expect(stats).toContainText(`Công${p.atk}Bạo kích`);
    await expect(stats).toContainText(`Thủ${p.df}`);
    await expect(page.locator('.ch-path.off[data-path="hon"]')).toHaveCount(1);
    expect(errors).toEqual([]);
  });

  test('Cài đặt có ba thẻ, đổi thẻ bằng phím mũi tên, tắt âm nhớ được', async ({ page }) => {
    const errors = await openWorld(page);
    await page.keyboard.press('Escape');
    const tabs = page.locator('.set-tabs [role="tab"]');
    await expect(tabs).toHaveText(['Chung', 'Phím', 'Khác']);
    await tabs.first().focus();
    await page.keyboard.press('ArrowRight');
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('#keys')).toContainText('Bảng nhân vật');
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

for (const s of SCREENS) {
  test.describe(`bố cục ${s.name}`, () => {
    test.use({ viewport: { width: s.width, height: s.height }, hasTouch: s.touch, isMobile: s.touch });

    test('nút menu không đè, đủ 44px, bảng nhân vật nằm gọn trong màn', async ({ page }, info) => {
      const errors = await openWorld(page);
      if (s.touch) {
        await page.touchscreen.tap(60, s.height / 2);
        await page.waitForTimeout(200);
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
      await expect(page.locator('#charPanel')).toBeVisible();
      expect(await outside(page, '#charPanel, #bCharClose')).toEqual([]);
      expect(await smallTargets(page, '#bCharClose')).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.screenshot({ path: info.outputPath('bang-nhan-vat.png') });
      if (s.touch) {
        // cảm ứng: bảng che cần di chuyển nên bị đánh thì đóng
        await page.evaluate(() => (window as any).T.emit('hurt'));
        await expect(page.locator('#charPanel')).toBeHidden();
      } else {
        await page.locator('#bCharClose').click();
        await expect(page.locator('#charPanel')).toBeHidden();
      }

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
