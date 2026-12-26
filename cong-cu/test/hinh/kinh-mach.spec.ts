// Bài kiểm hình Kinh mạch đồ (T81, docs/89): máy tính 1280x800 và điện thoại ngang 844x390.
// Mở từ trang Nhân vật, bố cục đạt GOOD_LAYOUT ở cả ba mạch, khai khiếu thì chỉ số lên, tẩy khiếu phải bấm hai lần.
import { expect, test } from '@playwright/test';
import { bookLayout, fullSave, GOOD_LAYOUT, openWorld, playFor, SLOW, T } from './chung';

for (const [ten, w, h] of [
  ['may-tinh', 1280, 800],
  ['dien-thoai', 844, 390],
] as const) {
  test(`kinh mạch đồ ${ten}: bố cục ba mạch, khai khiếu, tẩy khiếu bấm hai lần`, async ({ page }, info) => {
    test.setTimeout(120_000 * SLOW);
    await page.setViewportSize({ width: w, height: h });
    const errors = await openWorld(page, fullSave());
    await page.evaluate(() => {
      const T = (window as any).T;
      T.prog.coin = 500_000;
      T.prog.mach = { linh: 24, the: 9, hon: 41 };
      T.prog.km.tp = ['sat1', 'sat2'];
    });
    await page.evaluate(() => (window as any).T.openBook('nv'));
    await playFor(page, 250);
    await expect(page.locator('#sachThe [data-page="nv"]')).toHaveClass(/cham/);
    await page.locator('#book [data-do="kinhmach"]').click();
    await playFor(page, 250);
    await expect(page.locator('#sachTen')).toHaveText('Kinh mạch đồ');
    // trang con: thẻ Nhân vật vẫn sáng, không có thẻ thứ mười hai
    await expect(page.locator('#sachThe .on')).toHaveAttribute('data-page', 'nv');
    await expect(page.locator('#book .km-nut')).toHaveCount(12);

    const tu = await T<string[]>(page, 'T.build.path');
    for (const m of ['linh', 'the', 'hon']) {
      await page.locator(`#book [data-do="mach"][data-arg="${m}"]`).click();
      await playFor(page, 150);
      expect(await bookLayout(page), `${ten} mạch ${m}`).toEqual(GOOD_LAYOUT);
      await page.screenshot({ path: info.outputPath(`kinh-mach-${m}-${ten}.png`) });
      if (!tu.includes(m)) {
        await expect(page.locator('#book .km-luyen')).toHaveCount(0);
      }
    }

    // khai một khiếu ở mạch đang tu: thiên phú sáng lên, khiếu bớt một
    const mach = tu.includes('linh') ? 'linh' : 'hon';
    const id = mach == 'linh' ? 'liet1' : 'phong1';
    await page.locator(`#book [data-do="mach"][data-arg="${mach}"]`).click();
    await page.locator(`#book [data-do="xem"][data-arg="${id}"]`).click();
    const con = await T<number>(page, `T.khieuCon('${mach}')`);
    await page.locator('#book [data-do="hoc"]').click();
    await playFor(page, 150);
    expect(await T<number>(page, `T.khieuCon('${mach}')`)).toBe(con - 1);
    await expect(page.locator(`#book [data-do="xem"][data-arg="${id}"]`)).toHaveClass(/\bco\b/);

    // tẩy khiếu: lần đầu chỉ hỏi lại, lần hai mới trừ linh thạch và trả khiếu
    const coin = await T<number>(page, 'T.prog.coin');
    await page.locator('#book [data-do="tay"]').click();
    await playFor(page, 120);
    expect(await T<number>(page, 'T.prog.coin')).toBe(coin);
    await expect(page.locator('#book [data-do="tay"]')).toContainText('Chắc chắn');
    await page.locator('#book [data-do="tay"]').click();
    await playFor(page, 150);
    expect(await T<number>(page, 'T.prog.coin')).toBeLessThan(coin);
    await expect(page.locator(`#book [data-do="xem"][data-arg="${id}"]`)).not.toHaveClass(/\bco\b/);
    expect(errors).toEqual([]);
  });
}
