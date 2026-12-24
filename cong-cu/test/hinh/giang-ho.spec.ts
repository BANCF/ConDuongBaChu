// Trang Giang hồ (T38): mở bằng phím O, ba thẻ đọc được trên bốn màn; tranh thế giới có tên đất trong truyện.
import { expect, test } from '@playwright/test';
import { GOOD_LAYOUT, SCREENS, bookLayout, fullSave, openWorld, playFor } from './chung';

const hero = (realm: number, stage: number) =>
  fullSave({
    build: { reg: 'tuyet', org: 'tien', path: ['linh'], root: ['hoa', 'loi'], wp: ['kiem'] },
    progress: { realm, stage },
    world: { zone: 'bt_thon', x: 640, y: 640 },
  });

for (const s of SCREENS) {
  test(`giang hồ ${s.name}: tin đồn, bảng vàng, thế lực`, async ({ browser }, info) => {
    const ctx = await browser.newContext({
      viewport: { width: s.width, height: s.height },
      hasTouch: s.touch,
      isMobile: s.touch,
    });
    const page = await ctx.newPage();
    const errors = await openWorld(page, hero(5, 3));
    const shot = (n: string) => page.screenshot({ path: info.outputPath(`${n}.png`) });
    if (s.touch) {
      await page.evaluate(() => (window as any).T.openBook('viec'));
      await page.locator('#sachThe [data-page="gh"]').tap();
    } else {
      await page.keyboard.press('KeyO');
    }
    await expect(page.locator('#sachThe .on')).toContainText('Giang hồ');
    await expect(page.locator('.g-dong')).toHaveCount(19);
    await expect(page.locator('#sachPhai h3')).toContainText('Bảng vàng viết lại');
    await playFor(page, 300);
    expect(await bookLayout(page)).toEqual(GOOD_LAYOUT);
    await shot('1-tin');
    await page.locator('.g-dong').nth(2).click();
    await expect(page.locator('#sachPhai h3')).toContainText('Thổ Chiến Đại Hội');

    await page.locator('[data-do="the"][data-arg="bang"]').click();
    await expect(page.locator('.g-dong').nth(9)).toContainText('Lạc Nam');
    await page.locator('.g-dong').nth(9).click();
    await expect(page.locator('#sachPhai')).toContainText('Hậu Cung Chi Chủ');
    expect(await bookLayout(page)).toEqual(GOOD_LAYOUT);
    await shot('2-bang');
    await page.locator('[data-do="ban"][data-arg="1"]').click();
    await expect(page.locator('.g-dong')).toHaveCount(15);

    await page.locator('[data-do="the"][data-arg="luc"]').click();
    await page.locator('.g-dong', { hasText: 'Bạch Sa Hoàng Triều' }).click();
    await expect(page.locator('#sachPhai')).toContainText('Hoàng triều đã đổ');
    expect(await bookLayout(page)).toEqual(GOOD_LAYOUT);
    await shot('3-luc');
    expect(errors).toEqual([]);
    await ctx.close();
  });
}

test('mới vào nghề thì chưa có bảng vàng; tranh thế giới có tên đất, không chữ nào đè chữ nào', async ({ page }, info) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  const errors = await openWorld(page, hero(1, 1));
  await page.keyboard.press('KeyO');
  await expect(page.locator('.g-dong')).toHaveCount(1);
  await page.locator('[data-do="the"][data-arg="bang"]').click();
  await expect(page.locator('#sachTrai')).toContainText('Chưa ai đưa bảng vàng');
  await page.keyboard.press('Escape');
  await page.locator('#game').press('m');
  await page.locator('#bMapWorld').click();
  await page.locator('.tg-ve').click();
  await expect(page.locator('.tg-dat')).toHaveCount(12);
  const clash = await page.evaluate(() => {
    const box = [...document.querySelectorAll('.tg-dat, .tg-ten')].flatMap((e) => {
      const r = document.createRange();
      r.selectNodeContents(e);
      const q = r.getBoundingClientRect();
      return [{ n: e.textContent, l: q.left, r: q.right, t: q.top, b: q.bottom }];
    });
    return box.flatMap((a, i) =>
      box.slice(i + 1).flatMap((b) => (a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b ? [`${a.n} đè ${b.n}`] : [])),
    );
  });
  await page.screenshot({ path: info.outputPath('the-gioi.png') });
  expect(clash).toEqual([]);
  expect(errors).toEqual([]);
});
