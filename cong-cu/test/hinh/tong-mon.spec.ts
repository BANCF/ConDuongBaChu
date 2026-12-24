// Gia nhập tông môn (T39): gặp người tiếp dẫn ở thành lớn, đọc điều kiện, xin vào, trả việc, đổi đồ, rời đi; phe phản diện và rửa tay.
import { expect, test } from '@playwright/test';
import { SAVE_VERSION } from '../../../src/save/schema';
import { GOOD_LAYOUT, SCREENS, T, bookLayout, openWorld, playFor, richSave } from './chung';

/** đứng cạnh Hàn Chiêu Dung ở Hàn Nguyệt Thành */
const hero = (over: Record<string, unknown> = {}) => {
  const s = richSave() as any;
  return {
    ...s,
    version: SAVE_VERSION,
    progress: {
      ...s.progress,
      realm: 2,
      stage: 1,
      mon: { id: null, cong: 0, tong: 0, viec: [], ta: false },
      ...over,
    },
    world: { zone: 'bt_thanh', x: 886, y: 690 },
  };
};

for (const s of SCREENS) {
  test(`tông môn ${s.name}: hỏi người tiếp dẫn, xin vào, trả việc, đổi đồ, rời đi`, async ({ browser }, info) => {
    const ctx = await browser.newContext({
      viewport: { width: s.width, height: s.height },
      hasTouch: s.touch,
      isMobile: s.touch,
    });
    const page = await ctx.newPage();
    const errors = await openWorld(page, hero() as any);
    const shot = (n: string) => page.screenshot({ path: info.outputPath(`${n}.png`) });
    const good = async (n: string) => {
      await playFor(page, 200);
      await shot(n);
      expect(await bookLayout(page), n).toEqual(GOOD_LAYOUT);
    };
    await expect(page.locator('#bTalk')).toBeVisible();
    if (s.touch) {
      await page.locator('#bTalk').tap();
    } else {
      await page.keyboard.press('KeyE');
    }
    await expect(page.locator('#sachThe .on')).toContainText('Giang hồ');
    await expect(page.locator('.m-noi').first()).toBeVisible();
    await good('1-noi');

    // nơi đòi nữ tu: nút xin vào khóa lại
    await page.locator('.m-noi[data-arg="bach_hoa"]').click();
    await expect(page.locator('[data-do="vao"]')).toBeDisabled();
    await page.locator('.m-noi[data-arg="lac_gia"]').click();
    await expect(page.locator('#sachPhai')).toContainText('Điều kiện');
    await good('2-dieu-kien');
    await page.locator('[data-do="vao"]').click();
    await expect(page.locator('.m-viec')).toHaveCount(3);
    await expect(page.locator('#sachPhai h3')).toContainText('Kho đổi đồ');
    await good('3-nha');

    // làm xong một việc thì nhận công, có việc mới thay vào
    await T(page, `(T.prog.mon.viec[0].at = 99, T.prog.mon.viec[0].k = 'ha', T.prog.mon.cong = 400, T.prog.mon.tong = 400)`);
    await page.locator('[data-do="tra"][data-arg="0"]').first().click();
    await expect(page.locator('.m-viec')).toHaveCount(3);
    expect(await T<number>(page, 'T.prog.mon.cong')).toBeGreaterThan(400);
    await page.locator('[data-do="lay"][data-arg="art"]').click();
    await expect.poll(() => T(page, `!!T.prog.arts.known[Object.keys(T.prog.arts.known).at(-1)]`)).toBe(true);
    await good('4-doi-do');

    await page.locator('[data-do="roi"][data-arg="hoi"]').click();
    await good('5-roi');
    await page.locator('[data-do="roi"][data-arg="1"]').click();
    expect(await T(page, 'T.prog.mon.id')).toBeNull();
    expect(errors).toEqual([]);
    await ctx.close();
  });
}

test('phe phản diện: đủ điều kiện mới vào được, mang tiếng tà rồi thì phải rửa tay', async ({ page }, info) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  const errors = await openWorld(page, hero({ realm: 3, stage: 1, coin: 2_000_000 }) as any);
  await page.evaluate(() => ((window as any).T.prog.quai.dem_thu = 9000));
  await page.keyboard.press('KeyE');
  await page.locator('.m-noi[data-arg="bong_dem"]').click();
  await expect(page.locator('.m-fx .xau').first()).toBeVisible();
  await page.screenshot({ path: info.outputPath('6-phan-dien.png') });
  await page.locator('[data-do="vao"]').click();
  await expect(page.locator('.m-nha')).toBeVisible();
  expect(await T(page, '[T.prog.mon.id, T.prog.mon.ta]')).toEqual(['bong_dem', true]);
  await page.locator('[data-do="roi"][data-arg="hoi"]').click();
  await page.locator('[data-do="roi"][data-arg="1"]').click();
  await expect(page.locator('.m-ta')).toBeVisible();
  await page.locator('.m-noi[data-arg="bang_huyen"]').click();
  await expect(page.locator('[data-do="vao"]')).toBeDisabled();
  await page.screenshot({ path: info.outputPath('7-tieng-ta.png') });
  await page.locator('[data-do="rua"]').click();
  await expect(page.locator('.m-ta')).toHaveCount(0);
  await expect(page.locator('[data-do="vao"]')).toBeEnabled();
  expect(errors).toEqual([]);
});
