// Bài kiểm trình duyệt T09 phần A: Hành trang mở bằng B và nút Túi đồ, thứ tự Esc, ô vũ khí và ô Z, số món trong túi, ba cỡ màn hình.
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
  // túi có sẵn vài món T02
  await page.evaluate(() => {
    const it = (window as any).T.prog.items;
    it.yeuDan = 7;
    it.tinhHuyet = 2;
    it.yeuHon = { hoa: 3, bang: 1 };
  });
  return errors;
}

/** Phần tử chạm được có cạnh ngắn dưới 44px */
const smallTargets = (page: Page, selector: string) =>
  page.evaluate(
    (sel) =>
      [...document.querySelectorAll(sel)]
        .map((e) => ({ id: e.id || e.getAttribute('aria-label') || e.textContent, r: e.getBoundingClientRect() }))
        .filter(({ r }) => r.width && (r.width < 43.5 || r.height < 43.5))
        .map((b) => `${b.id} ${Math.round(b.r.width)}x${Math.round(b.r.height)}`),
    selector,
  );

/** Các phần tử đè lên nhau quá 2px */
const overlaps = (page: Page, selector: string) =>
  page.evaluate((sel) => {
    const boxes = [...document.querySelectorAll(sel)]
      .map((e) => ({
        id: e.id || e.getAttribute('data-slot') || e.getAttribute('data-i') || e.className,
        r: e.getBoundingClientRect(),
      }))
      .filter((b) => b.r.width);
    const bad: string[] = [];
    boxes.forEach((a, i) =>
      boxes.slice(i + 1).forEach((b) => {
        const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
        const h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
        if (w > 2 && h > 2) bad.push(`${a.id} đè ${b.id}`);
      }),
    );
    return bad;
  }, selector);

/** Phần tử thò ra ngoài màn */
const outside = (page: Page, selector: string) =>
  page.evaluate(
    (sel) =>
      [...document.querySelectorAll(sel)]
        .map((e) => ({ id: e.id || e.getAttribute('data-slot') || e.className, r: e.getBoundingClientRect() }))
        .filter(({ r }) => r.width && (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1))
        .map((b) => b.id),
    selector,
  );

/** Chữ nhỏ hơn 13px trong bảng */
const tinyText = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('#bagPanel *')]
      .filter((e) => e.childNodes.length && [...e.childNodes].some((n) => n.nodeType == 3 && n.textContent!.trim()))
      .filter((e) => parseFloat(getComputedStyle(e).fontSize) < 13)
      .map((e) => e.textContent),
  );

test.describe('Hành trang trên máy tính', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('B mở và đóng, Esc đóng Hành trang trước rồi mới mở Cài đặt', async ({ page }) => {
    const errors = await openWorld(page);
    await page.keyboard.press('KeyB');
    await expect(page.locator('#bagPanel')).toBeVisible();
    await expect(page.locator('#bBag')).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('KeyB');
    await expect(page.locator('#bagPanel')).toBeHidden();
    await page.locator('#bBag').click();
    await expect(page.locator('#bagPanel')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#bagPanel')).toBeHidden();
    await expect(page.locator('#ov')).toBeHidden();
    await page.keyboard.press('Escape');
    await expect(page.locator('#ov h2')).toHaveText('Cài đặt');
    await page.keyboard.press('KeyB');
    await expect(page.locator('#bagPanel')).toBeHidden();
    await page.getByRole('button', { name: 'Chơi tiếp' }).click();
    expect(errors).toEqual([]);
  });

  test('ô vũ khí, ô Z và túi khớp nhân vật; tìm không dấu; máy tính bị đánh vẫn để mở', async ({ page }) => {
    const errors = await openWorld(page);
    await page.keyboard.press('KeyB');
    await expect(page.locator('[data-slot="wp"]')).toHaveAttribute('aria-label', /Thái Hư Lưu Quang Kiếm/);
    await expect(page.locator('[data-slot="wp2"]')).toHaveAttribute('aria-label', /Cửu Khúc Linh Khu Trượng/);
    const pots = await page.evaluate(() => (window as any).T.game.p.potions);
    await expect(page.locator('[data-slot="z"] i')).toHaveText(String(pots));
    await expect(page.locator('[data-slot="mu"]')).toHaveAttribute('aria-label', 'Mũ: trống');
    await expect(page.locator('[data-item="yeuDan"] i')).toHaveText('7');
    await expect(page.locator('[data-item="tinhHuyet"] i')).toHaveText('2');
    await expect(page.locator('[data-item="yeuHon.hoa"] i')).toHaveText('3');
    await expect(page.locator('[data-item="yeuHon.bang"] i')).toHaveText('1');
    await expect(page.locator('#htCount')).toHaveText('13/300');
    // nhặt thêm khi đang mở thì túi cập nhật
    await page.evaluate(() => ((window as any).T.prog.items.yeuDan = 8));
    await expect(page.locator('[data-item="yeuDan"] i')).toHaveText('8');
    // chạm một món thì ghi công dụng
    await page.locator('[data-item="tinhHuyet"]').click();
    await expect(page.locator('#htInfo')).toContainText('Tinh huyết');
    await expect(page.locator('#htInfo')).toContainText('Luyện hóa khi ngồi thiền');
    await page.locator('#htSearch').fill('yeu hon');
    await expect(page.locator('#htGrid [data-item]')).toHaveCount(2);
    await page.locator('#htSort').click();
    await expect(page.locator('#htSearch')).toHaveValue('');
    await expect(page.locator('#htGrid [data-item]')).toHaveCount(4);
    await page.evaluate(() => (window as any).T.emit('hurt'));
    await page.waitForTimeout(100);
    await expect(page.locator('#bagPanel')).toBeVisible();
    expect(errors).toEqual([]);
  });
});

for (const s of SCREENS) {
  test.describe(`Hành trang ${s.name}`, () => {
    test.use({ viewport: { width: s.width, height: s.height }, hasTouch: s.touch, isMobile: s.touch });

    test('ô đủ 44px, không đè, nằm gọn trong màn, chữ từ 13px', async ({ page }, info) => {
      const errors = await openWorld(page);
      if (s.portrait) await page.locator('#bMenu').tap();
      await page.locator('#bBag').click();
      await expect(page.locator('#bagPanel')).toBeVisible();
      await page.waitForTimeout(150);
      expect(await outside(page, '#bagPanel, #bBagClose, .ht-slot, .ht-tab, #htSearch, #htSort, .ht-hero')).toEqual([]);
      expect(await overlaps(page, '.ht-slot, .ht-hero, .ht-tab, #bBagClose')).toEqual([]);
      expect(await overlaps(page, '.ht-cell')).toEqual([]);
      expect(await smallTargets(page, '.ht-slot, .ht-cell.full, .ht-tab, #bBagClose, #htSearch, #htSort')).toEqual([]);
      expect(await tinyText(page)).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.screenshot({ path: info.outputPath('hanh-trang.png') });
      if (s.touch) {
        // cảm ứng: bảng che cần di chuyển nên bị đánh thì đóng
        await page.evaluate(() => (window as any).T.emit('hurt'));
        await expect(page.locator('#bagPanel')).toBeHidden();
      }
      expect(errors).toEqual([]);
    });
  });
}
