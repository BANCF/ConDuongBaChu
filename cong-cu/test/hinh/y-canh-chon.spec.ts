// Bài kiểm hình bảng chọn ý cảnh (T105, docs/111): mở từ tờ mô tả chiêu, chọn lần đầu không mất gì, đổi thì trừ linh thạch.
import { expect, test } from '@playwright/test';
import { bookLayout, fullSave, GOOD_LAYOUT, openWorld, playFor, SLOW, T } from './chung';

for (const [ten, w, h] of [
  ['may-tinh', 1280, 800],
  ['dien-thoai', 844, 390],
] as const) {
  test(`chọn ý cảnh ${ten}`, async ({ page }, info) => {
    test.setTimeout(120_000 * SLOW);
    await page.setViewportSize({ width: w, height: h });
    const errors = await openWorld(page, fullSave());
    const k = await page.evaluate(() => {
      const T = (window as any).T;
      const w = T.build.wp[0];
      const k = `${w}_${{ kiem: 'nhanh', dao: 'ngang', thuong: 'diem', quyen: 'thau', cung: 'xuyen', truong: 'chan' }[w as 'kiem']}`;
      T.prog.books.push(k);
      T.prog.skillXp[k] = 100;
      T.prog.coin = 1000;
      T.openBook('vk');
      return k;
    });
    const sach = page.locator(`#book [data-tip="chieu:${k}"]`);
    await expect(sach).toContainText('chờ chọn ý cảnh');
    await sach.scrollIntoViewIfNeeded();
    await sach.click();
    await page.locator('#tips .s-viec button', { hasText: 'Ý cảnh' }).click();
    const bang = page.locator('#book .yc-hai');
    await expect(bang.locator('li')).toHaveCount(2);
    await playFor(page, 300);
    await page.screenshot({ path: info.outputPath(`yc-${ten}.png`) });
    await bang.locator('li').first().getByRole('button', { name: 'Chọn' }).click();
    await expect(bang.locator('li.on')).toHaveCount(1);
    expect(await T<number>(page, 'T.prog.coin')).toBe(1000);
    await bang.locator('li').nth(1).getByRole('button').click();
    await expect(bang.locator('li').nth(1)).toHaveClass(/on/);
    expect(await T<number>(page, 'T.prog.coin')).toBe(800);
    await playFor(page, 300);
    await page.screenshot({ path: info.outputPath(`yc-${ten}-doi.png`) });
    expect(await bookLayout(page)).toEqual(GOOD_LAYOUT);
    await page.locator('[data-do="ycdong"]').click();
    await expect(bang).toHaveCount(0);
    expect(errors).toEqual([]);
  });
}
