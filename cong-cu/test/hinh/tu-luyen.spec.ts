// Bài kiểm trình duyệt T29/T30: bảng Tu luyện (P), ô chiêu khóa và lĩnh ngộ ở nhân vật mới, chỉ dẫn, bảng tin, ba cỡ màn hình.
import { expect, test, type Page } from '@playwright/test';
import { fullSave, playHero, seedHero } from './chung';

const SCREENS = [
  { name: 'may-tinh', width: 1280, height: 800, touch: false, portrait: false },
  { name: 'dien-thoai-ngang', width: 844, height: 390, touch: true, portrait: false },
  { name: 'dien-thoai-doc', width: 390, height: 844, touch: true, portrait: true },
];

/** Nhân vật vừa nhận kiếm ở thảo nguyên: thuần thục 22, chưa lĩnh ngộ chiêu nào ngoài chiêu Khởi */
const newHero = () =>
  fullSave({
    version: 5,
    build: { reg: 'tuyet', org: 'tien', path: ['linh', 'hon'], root: ['bang', 'loi'], wp: ['kiem'] },
    progress: {
      realm: 1,
      stage: 1,
      exp: 120,
      failStreak: 0,
      linhKhi: 0,
      items: { yeuDan: 0, tinhHuyet: 0, yeuHon: {} },
      mach: { linh: 0, the: 0, hon: 0 },
      dropPity: 0,
      mastery: { kiem: 22 },
      skillXp: {},
      arts: { known: { dan_khi: { t: 1, x: 0 } }, chu: 'dan_khi', phu: [null, null], boss: [] },
    },
    world: { zone: 'bt_nguyen', x: 700, y: 640 },
  });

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

const smallTargets = (page: Page, selector: string) =>
  page.evaluate(
    (sel) =>
      [...document.querySelectorAll(sel)]
        .map((e) => ({ id: e.id || e.getAttribute('data-wp') || e.textContent, r: e.getBoundingClientRect() }))
        .filter(({ r }) => r.width && (r.width < 43.5 || r.height < 43.5))
        .map((b) => `${b.id} ${Math.round(b.r.width)}x${Math.round(b.r.height)}`),
    selector,
  );

const overlaps = (page: Page, selector: string) =>
  page.evaluate((sel) => {
    const boxes = [...document.querySelectorAll(sel)]
      .map((e) => ({ id: e.id || e.getAttribute('data-wp') || e.textContent?.slice(0, 20), r: e.getBoundingClientRect() }))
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

const outside = (page: Page, selector: string) =>
  page.evaluate(
    (sel) =>
      [...document.querySelectorAll(sel)]
        .map((e) => ({ id: e.id || e.className, r: e.getBoundingClientRect() }))
        .filter(({ r }) => r.width && (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1))
        .map((b) => b.id),
    selector,
  );

const tinyText = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('#artPanel *')]
      .filter((e) => e.childNodes.length && [...e.childNodes].some((n) => n.nodeType == 3 && n.textContent!.trim()))
      .filter((e) => parseFloat(getComputedStyle(e).fontSize) < 13)
      .map((e) => e.textContent),
  );

test.describe('Tu luyện trên máy tính', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('P mở và đóng, Esc đóng bảng trước rồi mới mở Cài đặt, B đổi sang Hành trang', async ({ page }) => {
    const errors = await openWorld(page);
    await page.keyboard.press('KeyP');
    await expect(page.locator('#artPanel')).toBeVisible();
    await expect(page.locator('#bArts')).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('KeyP');
    await expect(page.locator('#artPanel')).toBeHidden();
    await page.locator('#bArts').click();
    await expect(page.locator('#artPanel')).toBeVisible();
    await page.keyboard.press('KeyB');
    await expect(page.locator('#bagPanel')).toBeVisible();
    await expect(page.locator('#artPanel')).toBeHidden();
    await page.keyboard.press('KeyP');
    await expect(page.locator('#bagPanel')).toBeHidden();
    await expect(page.locator('#artPanel')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#artPanel')).toBeHidden();
    await expect(page.locator('#ov')).toBeHidden();
    await page.keyboard.press('Escape');
    await expect(page.locator('#ov h2')).toHaveText('Cài đặt');
    await page.getByRole('button', { name: 'Chơi tiếp' }).click();
    expect(errors).toEqual([]);
  });

  test('bản lưu cũ đã mở đủ chiêu; chọn vũ khí thì đổi danh sách; vận công pháp vào ô chủ tu', async ({ page }) => {
    const errors = await openWorld(page);
    await page.keyboard.press('KeyP');
    await expect(page.locator('.tl-wp')).toHaveCount(2);
    await expect(page.locator('.tl-sk')).toHaveCount(4);
    await expect(page.locator('.tl-sk.lock')).toHaveCount(0);
    await page.locator('[data-wp="truong"]').click();
    await expect(page.locator('[data-wp="truong"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.tl-sks')).toContainText('Tam Tài Bố Trận');
    await page.locator('#tlTabCp').click();
    await expect(page.locator('#tlTabCp')).toHaveAttribute('aria-selected', 'true');
    // bản lưu cũ có vũ khí thì được Dẫn Khí Quyết làm chủ tu
    await expect(page.locator('.tl-slot').first()).toContainText('Dẫn Khí Quyết');
    await expect(page.locator('.tl-art.unk').first()).toBeVisible();
    await page.evaluate(() => (window as any).T.learnArt('thiet_cot'));
    await page.locator('[data-art="thiet_cot"][data-eq="chu"]').click();
    await expect(page.locator('.tl-slot').first()).toContainText('Thiết Cốt');
    expect(await page.evaluate(() => (window as any).T.prog.arts.chu)).toBe('thiet_cot');
    // ô phụ tu chưa mở ở Luyện Khí 1 thì nút bị khóa
    await expect(page.locator('[data-art="dan_khi"][data-eq="0"]')).toBeDisabled();
    expect(errors).toEqual([]);
  });

  test('nhân vật mới: chiêu chưa lĩnh ngộ bị khóa, có chỉ dẫn; đủ thuần thục thì mở, sáng lên, có bảng tin', async ({ page }) => {
    const errors = await openWorld(page, newHero());
    await expect(page.locator('#s0')).not.toHaveClass(/lock/);
    for (const id of ['#s1', '#s2', '#s3', '#s4']) await expect(page.locator(id)).toHaveClass(/lock/);
    await expect(page.locator('#goal')).toContainText('Thuần thục kiếm 22/30');
    await page.evaluate(() => (window as any).T.gainMastery('kiem', 10));
    await expect(page.locator('#s1')).not.toHaveClass(/lock/);
    await expect(page.locator('#s1')).toHaveClass(/new/);
    await expect(page.locator('#news')).toContainText('Lĩnh ngộ vũ kỹ');
    await expect(page.locator('#goal')).toContainText('/90');
    await page.keyboard.press('KeyP');
    await expect(page.locator('.tl-sk.lock')).toHaveCount(3);
    expect(errors).toEqual([]);
  });
});

for (const s of SCREENS) {
  test.describe(`Tu luyện ${s.name}`, () => {
    test.use({ viewport: { width: s.width, height: s.height }, hasTouch: s.touch, isMobile: s.touch });

    test('nút đủ 44px, không đè, nằm gọn trong màn, chữ từ 13px, cả hai thẻ', async ({ page }, info) => {
      const errors = await openWorld(page);
      await page.evaluate(() => (window as any).T.learnArt('xich_diem'));
      if (s.portrait) await page.locator('#bMenu').tap();
      await page.locator('#bArts').click();
      await expect(page.locator('#artPanel')).toBeVisible();
      await page.waitForTimeout(150);
      expect(await outside(page, '#artPanel, #bArtClose, .tl-tab')).toEqual([]);
      expect(await overlaps(page, '.tl-tab, #bArtClose')).toEqual([]);
      expect(await overlaps(page, '.tl-wp')).toEqual([]);
      expect(await smallTargets(page, '.tl-tab, #bArtClose, .tl-wp')).toEqual([]);
      expect(await tinyText(page)).toEqual([]);
      await page.screenshot({ path: info.outputPath('vu-ky.png') });
      await page.locator('#tlTabCp').click();
      await page.waitForTimeout(150);
      expect(await overlaps(page, '.tl-slot')).toEqual([]);
      expect(await smallTargets(page, '.tl-btns button')).toEqual([]);
      expect(await tinyText(page)).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.screenshot({ path: info.outputPath('cong-phap.png') });
      if (s.touch) {
        await page.evaluate(() => (window as any).T.emit('hurt'));
        await expect(page.locator('#artPanel')).toBeHidden();
      }
      expect(errors).toEqual([]);
    });
  });
}
