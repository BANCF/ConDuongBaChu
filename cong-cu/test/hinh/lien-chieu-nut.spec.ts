// Bài kiểm hình giao diện liên chiêu (T107, docs/114): vòng gợi ý trên nút chiêu lúc chờ nhịp và lúc bấm được, danh sách trong trang Vũ kỹ.
import { expect, test } from '@playwright/test';
import { bookLayout, fullSave, GOOD_LAYOUT, openWorld, playFor, SLOW, T } from './chung';

for (const [ten, w, h, cham] of [
  ['may-tinh', 1280, 800, false],
  ['dien-thoai', 844, 390, true],
] as const) {
  test.describe(ten, () => {
    test.use({ viewport: { width: w, height: h }, hasTouch: cham });
    test(`liên chiêu ${ten}: vòng gợi ý và danh sách`, async ({ page }, info) => {
      test.setTimeout(120_000 * SLOW);
      const errors = await openWorld(page, fullSave());
      const lop = (o: number) => page.evaluate((i) => document.querySelector(`#s${i}`)!.className, o);
      await page.evaluate(() => {
        const T = (window as any).T;
        T.prog.realm = 3;
        T.prog.mastery.kiem = 1e6;
        T.prog.mastery.truong = 1e6;
        T.prog.books.push('kiem_vu');
        T.setLink('kiem', 0, 'vu');
        T.game.foes.length = 0;
        const p = T.game.p;
        const e = T.spawnFoe('coc', p.x + 60, p.y);
        e.born = 0;
        p.mp = p.mpMax;
        T.castSlot(0);
      });
      await playFor(page, 150);
      expect(await lop(1), 'vừa ra chiêu đầu: chờ nhịp').toContain('noi');
      expect(await lop(1)).not.toContain('noi-san');
      await page.screenshot({ path: info.outputPath(`cho-${ten}.png`) });
      await playFor(page, 350);
      await page.evaluate(() => {
        const T = (window as any).T;
        const p = T.game.p;
        const e = T.game.foes[0];
        e.x = p.x + Math.cos(p.aim) * 24;
        e.y = p.y + Math.sin(p.aim) * 24;
        T.heroAttack();
      });
      await expect.poll(() => lop(1), { message: 'đã trúng một đòn thường: bấm được', timeout: 4000 }).toContain('noi-san');
      await page.screenshot({ path: info.outputPath(`san-${ten}.png`) });
      await playFor(page, 2600);
      expect(await lop(1), 'hết cửa sổ thì tắt').not.toContain('noi');

      await page.evaluate(() => (window as any).T.openBook('vk'));
      await page.locator('[data-do="lcmo"]').click();
      await expect(page.locator('#book .lc-ds li.mo').first()).toBeVisible();
      await playFor(page, 300);
      expect(await bookLayout(page)).toEqual(GOOD_LAYOUT);
      await page.screenshot({ path: info.outputPath(`ds-${ten}.png`) });
      await page.locator('[data-do="lcdong"]').click();
      await expect(page.locator('#book .lc-ds')).toHaveCount(0);
      expect(await T<string>(page, 'T.game.mode')).toBe('world');
      expect(errors).toEqual([]);
    });
  });
}
