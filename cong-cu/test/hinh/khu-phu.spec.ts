// Bài kiểm trình duyệt T24 đợt 0: Hàn Vụ Lâm có sương mù, cổng bắc Tuyết Nguyên, bí cảnh Tuyết Vực Kiếm Trủng, ba cỡ màn hình.
import { expect, test, type Page } from '@playwright/test';
import { fullSave, playHero, seedHero } from './chung';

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
  return errors;
}

async function goZone(page: Page, zone: string, gate: string) {
  await page.evaluate(([z, g]) => (window as any).T.enterZone(z, g), [zone, gate]);
  await page.waitForFunction((z) => (window as any).T.world.zone.id === z && !(window as any).T.game.travel?.loading, zone);
  await page.waitForTimeout(400);
}

for (const s of SCREENS) {
  test.describe(`khu phụ ${s.name}`, () => {
    test.use({ viewport: { width: s.width, height: s.height }, hasTouch: s.touch, isMobile: s.touch });

    test('Hàn Vụ Lâm có sương mù quanh người, Tuyết Nguyên thì không; vào Kiếm Trủng thấy kiếm bia', async ({ page }, info) => {
      const errors = await openWorld(page);
      await goZone(page, 'bt_nguyen', 'bac');
      expect(await page.evaluate(() => (window as any).T.fogOn)).toBe(false);
      await page.screenshot({ path: info.outputPath('tuyet-nguyen-cong-bac.png') });
      await goZone(page, 'bt_lam', 'nam');
      expect(await page.evaluate(() => (window as any).T.world.zone.name)).toBe('Hàn Vụ Lâm');
      await page.waitForTimeout(600);
      expect(await page.evaluate(() => (window as any).T.fogOn)).toBe(true);
      await page.screenshot({ path: info.outputPath('han-vu-lam.png') });
      // đứng giữa rừng gần bãi cáo cho thấy quái và cây trong sương
      await page.evaluate(() => {
        const p = (window as any).T.game.p;
        p.x = 430;
        p.y = 600;
      });
      await page.waitForTimeout(900);
      await page.screenshot({ path: info.outputPath('han-vu-lam-rung.png') });
      await page.evaluate(() => {
        const p = (window as any).T.prog;
        p.stage = 4;
        p.lenh = { tuyet: 1 };
      });
      await goZone(page, 'bt_lam', 'bc_kiem_trung');
      await page.screenshot({ path: info.outputPath('kiem-trung-mon.png') });
      await goZone(page, 'bc_kiem_trung', 'ra');
      expect(await page.evaluate(() => (window as any).T.fogOn)).toBe(false);
      const bar = page.locator('#secretBar');
      await expect(bar).toContainText('Tuyết Vực Kiếm Trủng');
      await expect(bar).toContainText('Kiếm bia 0 / 4', { timeout: 4000 });
      // máy test vẽ bằng GPU giả lập nên game chạy chậm: tự đẩy 2,5 giây game cho bia dựng xong
      await page.evaluate(() => {
        const T = (window as any).T;
        const p = T.game.p;
        p.x = 480;
        p.y = 380;
        for (let i = 0; i < 150; i++) T.stepGame(1 / 60);
      });
      expect(await page.evaluate(() => (window as any).T.game.foes.filter((e: any) => e.loai === 'kiem_bia').length)).toBe(4);
      await page.waitForTimeout(800);
      await page.screenshot({ path: info.outputPath('kiem-trung-bia.png') });
      expect(errors).toEqual([]);
    });
  });
}
