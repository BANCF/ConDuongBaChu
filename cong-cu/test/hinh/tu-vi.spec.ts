// Bài kiểm trình duyệt T02: thanh tu vi, nút Thiền (V), thiền luyện hóa linh khí, bảng nhân vật, ba cỡ màn hình.
import { expect, test, type Page } from '@playwright/test';
import { playHero, seedHero, fullSave, playFor, overlaps } from './chung';

const SCREENS = [
  { name: 'may-tinh', width: 1280, height: 800, touch: false },
  { name: 'dien-thoai-ngang', width: 844, height: 390, touch: true },
  { name: 'dien-thoai-doc', width: 390, height: 844, touch: true },
];

async function openWorld(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await seedHero(page, fullSave());
  await page.goto('./?thu');
  await page.waitForSelector('body.ready');
  await page.waitForFunction('window.T');
  await page.waitForSelector('#saves:not([hidden])');
  await playHero(page);
  await page.waitForFunction(() => (window as any).T?.world?.zone?.id && !(window as any).T.game?.travel?.loading);
  await playFor(page, 250);
  return errors;
}

const prog = (page: Page) =>
  page.evaluate(() => {
    const p = (window as any).T.prog;
    return { exp: p.exp, linhKhi: p.linhKhi, meditating: (window as any).T.isMeditating() };
  });

test.describe('tu vi trên máy tính', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('V ngồi thiền luyện hóa linh khí thành tu vi, đi thì đứt', async ({ page }) => {
    const errors = await openWorld(page);
    await expect(page.locator('#xp')).toBeVisible();
    // từ T102 đan điền trống vẫn ngồi được, nên ô hoa sen luôn mời khi chỗ đứng yên ổn
    await expect(page.locator('#bThien')).toBeVisible();
    await page.evaluate(() => (window as any).T.addLinhKhi(100));
    await expect(page.locator('#bThien')).toBeVisible();
    // T32: nút chỉ còn ô hoa sen cạnh thanh tu vi, chữ nằm trong tên nút
    await expect(page.locator('#bThien')).toHaveAccessibleName('Ngồi thiền (V)');

    const before = await prog(page);
    await page.keyboard.press('KeyV');
    await expect(page.locator('#bThien')).toHaveAccessibleName('Ngừng thiền (V)');
    await playFor(page, 1500);
    const mid = await prog(page);
    expect(mid.meditating).toBe(true);
    expect(mid.linhKhi).toBeLessThan(before.linhKhi);
    expect(mid.exp).toBeGreaterThan(before.exp);

    // bảng nhân vật mở được khi đang thiền, có dòng linh khí và ô mạch
    await page.keyboard.press('KeyC');
    await expect(page.locator('#sachPhai')).toContainText('Linh khí');
    await expect(page.locator('#sachPhai')).toContainText('Ba mạch');
    await page.keyboard.press('KeyC');

    await page.keyboard.down('KeyD');
    await playFor(page, 200);
    await page.keyboard.up('KeyD');
    expect((await prog(page)).meditating).toBe(false);
    expect(errors).toEqual([]);
  });

  test('Cài đặt có công tắc Tự luyện hóa, nhớ sau khi tải lại', async ({ page }) => {
    const errors = await openWorld(page);
    await page.keyboard.press('Escape');
    const sw = page.locator('#optRefine');
    await expect(sw).toHaveAttribute('aria-pressed', 'true');
    await sw.click();
    await expect(sw).toHaveAttribute('aria-pressed', 'false');
    expect(await page.evaluate(() => localStorage.getItem('lkk.tuLuyenHoa'))).toBe('0');
    expect(errors).toEqual([]);
  });
});

for (const s of SCREENS) {
  test.describe(`nút Thiền ${s.name}`, () => {
    test.use({ viewport: { width: s.width, height: s.height }, hasTouch: s.touch, isMobile: s.touch });

    test('nút Thiền rộng ít nhất 44px, không đè nút khác, nằm gọn trong màn', async ({ page }, info) => {
      const errors = await openWorld(page);
      await page.evaluate(() => (window as any).T.addLinhKhi(100));
      const b = page.locator('#bThien');
      await expect(b).toBeVisible();
      const r = (await b.boundingBox())!;
      expect(r.width).toBeGreaterThanOrEqual(44);
      expect(r.height).toBeGreaterThanOrEqual(44);
      expect(r.x).toBeGreaterThanOrEqual(0);
      expect(r.y).toBeGreaterThanOrEqual(0);
      expect(r.x + r.width).toBeLessThanOrEqual(s.width);
      expect(r.y + r.height).toBeLessThanOrEqual(s.height);
      // gọn ở góc trái trên, không nằm giữa màn chơi
      expect(r.width).toBeLessThanOrEqual(56);
      expect(r.x + r.width).toBeLessThan(s.width * 0.75);
      expect(r.y + r.height).toBeLessThan(s.height * 0.45);
      expect(await overlaps(page, '#bThien, #bTalk, .sk, #top button, #bWho, #hp, #xp, #minimapBox, #bMap')).toEqual([]);
      await page.screenshot({ path: info.outputPath('nut-thien.png') });
      if (s.touch) {
        await b.tap();
      } else {
        await b.click();
      }
      await expect(b).toHaveAttribute('aria-pressed', 'true');
      await playFor(page, 600);
      await page.screenshot({ path: info.outputPath('dang-thien.png') });
      // T102: dòng nhỏ dưới chỗ ngồi, không đè nút nào; rời máy hai tiếng quay lại thì được bù, vẫn đang ngồi
      await expect(page.locator('#thienSo')).toHaveText(/^0:0\d · Tu vi \+\d+ · [\d.,]+\/phút$/);
      expect(await overlaps(page, '#thienSo, #bThien, #bTalk, .sk, .pad, #top button, #hp, #minimapBox, #bMap')).toEqual([]);
      const truoc = await prog(page);
      await page.evaluate(() => ((window as any).T.prog.treo.moc -= 7200e3));
      await playFor(page, 300);
      const sau = await page.evaluate(() => ({ s: (window as any).T.prog.stage, e: (window as any).T.prog.exp }));
      expect(sau.s > 1 || sau.e > truoc.exp).toBe(true);
      expect((await prog(page)).meditating).toBe(true);
      await expect(page.locator('#mid')).toContainText('Xuất quan');
      await expect(page.locator('#thienSo')).toHaveText(/^2:00:0\d · Tu vi \+/);
      await page.screenshot({ path: info.outputPath('xuat-quan.png') });
      expect(errors).toEqual([]);
    });
  });
}
