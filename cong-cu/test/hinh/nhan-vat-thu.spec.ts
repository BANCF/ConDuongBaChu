// Nhân vật thử của thầy (T61, docs/68): vào từ màn chọn, đổi cảnh giới, tới khu khác, rời ra thì nhân vật thật còn nguyên.
import { expect, test, type Page } from '@playwright/test';
import { SCREENS, SLOW, fullSave, playFor, seedHero } from './chung';

const mo = async (page: Page, q: string) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await seedHero(page, fullSave());
  await page.goto('./?thu' + q);
  await page.waitForSelector('body.ready');
  await page.waitForFunction('window.T');
  await page.waitForSelector('#saves:not([hidden])');
  return errors;
};
const tinh = (page: Page) =>
  page.evaluate(() => {
    const { prog, game, build, world } = (window as any).T;
    return {
      realm: prog.realm,
      stage: prog.stage,
      max: game.p.max,
      atk: game.p.atk,
      wp: [...build.wp],
      khu: world.zone.id,
      ten: build.org,
    };
  });

for (const s of SCREENS.filter((q) => q.name == 'may-tinh' || q.name == 'dien-thoai-ngang')) {
  test.describe(s.name, () => {
    test.use({ viewport: { width: s.width, height: s.height }, hasTouch: s.touch });
    test.setTimeout(90000 * SLOW);
    test.use({ actionTimeout: 8000 });

    test('vào chơi, đổi nhân vật, tới khu khác, về nhân vật thật', async ({ page }, info) => {
      const errors = await mo(page, '&nhanvat');
      await expect(page.locator('#saves .thu-dong')).toBeVisible();
      await page.screenshot({ path: info.outputPath('1-man-chon.png') });
      const that = await page.evaluate(() => localStorage.getItem('lkk.o1'));
      await page.getByRole('button', { name: 'Vào bằng nhân vật thử' }).click();
      await page.waitForSelector('#game:not([hidden])');
      await playFor(page, 600);
      const a = await tinh(page);
      expect([a.realm, a.stage, a.wp]).toEqual([4, 4, ['kiem', 'truong']]);
      // nút Thử không đè ô chiêu, cần điều khiển, bảng tin
      const de = await page.evaluate(() => {
        const r = document.querySelector('#bThu')!.getBoundingClientRect();
        return [...document.querySelectorAll('.sk, #bars > *, #minimapBox, #top button')]
          .filter((e) => {
            const q = e.getBoundingClientRect();
            return (
              q.width &&
              Math.min(r.right, q.right) - Math.max(r.left, q.left) > 1 &&
              Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top) > 1
            );
          })
          .map((e) => e.id || e.className);
      });
      expect(de).toEqual([]);
      await page.screenshot({ path: info.outputPath('2-trong-game.png') });

      await page.locator('#bThu').click();
      await page.screenshot({ path: info.outputPath('3-bang.png') });
      const bang = await page.evaluate(() => {
        const d = document.querySelector('#thuDlg')!;
        const b = d.getBoundingClientRect();
        return {
          trong: b.left >= 0 && b.right <= innerWidth && b.top >= 0 && b.bottom <= innerHeight,
          ngang: d.scrollWidth <= d.clientWidth + 1,
          be: [...d.querySelectorAll('button, select')].filter((e) => e.getBoundingClientRect().height < 43.5).map((e) => e.id),
        };
      });
      expect(bang).toEqual({ trong: true, ngang: true, be: [] });
      await page.locator('#thuCanh').selectOption('1.2');
      await page.locator('#thuMuc').selectOption('moi');
      await page.locator('#thuVk0').selectOption('dao');
      await page.locator('#thuOrg').selectOption('yeu.xa');
      await page.locator('#thuDung').click();
      await playFor(page, 400);
      const b = await tinh(page);
      expect([b.realm, b.stage, b.wp[0], b.ten, b.khu]).toEqual([1, 2, 'dao', 'yeu', a.khu]);
      expect(b.max).toBeLessThan(a.max / 3);

      // tới bãi quái, bật không mất máu
      await page.keyboard.press('F2');
      await page.locator('#thuBat').click();
      await expect(page.locator('#thuBat')).toHaveAttribute('aria-pressed', 'true');
      await page.locator('#thuKhu').selectOption('bt_nguyen');
      await page.locator('#thuDi').click();
      await expect.poll(async () => (await tinh(page)).khu, { timeout: 20000 * SLOW }).toBe('bt_nguyen');
      await page.evaluate(() => ((window as any).T.game.p.hp = 5));
      await expect.poll(() => page.evaluate(() => (window as any).T.game.p.hp / (window as any).T.game.p.max)).toBe(1);

      // rời ra: ô thật không đổi, nút Thử mất, vào lại nhân vật thật
      expect(await page.evaluate(() => localStorage.getItem('lkk.o1'))).toBe(that);
      await page.keyboard.press('Escape');
      await page.locator('#optLeave').click();
      await page.waitForSelector('#saves:not([hidden])');
      await page.locator('#slot-1 [data-act="play"]').click();
      await page.waitForSelector('#game:not([hidden])');
      await playFor(page, 300);
      expect([(await tinh(page)).realm, await page.evaluate(() => (window as any).T.prog.coin)]).toEqual([1, 0]);
      await expect(page.locator('#bThu')).toBeHidden();
      expect(errors).toEqual([]);
    });
  });
}

test('không ghi nhanvat trên địa chỉ thì bản dựng kiểm không có dòng này', async ({ page }) => {
  await mo(page, '');
  await expect(page.locator('.thu-dong')).toHaveCount(0);
});
