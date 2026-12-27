// Bài kiểm hình tọa kỵ và linh thú (T59, docs/87): cưỡi đủ sáu con ba hướng, nút lên xuống, linh thú đi theo, trang Thú trên máy tính và điện thoại.
import { expect, test, type Page } from '@playwright/test';
import { THU, THU_KY_IDS, THU_LINH_IDS } from '../../../src/data/thu-cuoi';
import { bookLayout, fullSave, GOOD_LAYOUT, openWorld, playFor, SLOW, T } from './chung';

test.use({ viewport: { width: 1280, height: 800 } });

/** Đứng giữa khu trống, có con này và đang bật cưỡi */
const cuoi = (page: Page, ky: string, linh: string | null) =>
  page.evaluate(
    ([k, l]) => {
      const T = (window as any).T;
      T.prog.thu = { co: [k, l].filter(Boolean), duyen: {}, ky: k, linh: l, cuoi: true, nuoi: {}, phien: 0 };
      T.game.foes = [];
      T.game.packs = [];
      Object.assign(T.game.p, { x: 560, y: 470, invulnT: 0, flash: 0 });
    },
    [ky, linh] as const,
  );

test('cưỡi đủ các con: tự lên lưng khi yên, đủ ba hướng, đánh thì xuống', async ({ page }, info) => {
  test.setTimeout(200_000 * SLOW);
  const errors = await openWorld(page, fullSave());
  await page.evaluate(() => (window as any).T.enterZone('bt_nguyen', null));
  await playFor(page, 600);
  for (const [n, id] of THU_KY_IDS.entries()) {
    await cuoi(page, id, THU_LINH_IDS[n % THU_LINH_IDS.length]);
    await expect.poll(() => T<boolean>(page, '!!T.game.cuoi'), { timeout: 12000 * SLOW }).toBe(true);
    await playFor(page, 900);
    for (const [ten, phim] of [
      ['ngang', 'KeyD'],
      ['truoc', 'KeyS'],
      ['sau', 'KeyW'],
    ]) {
      await page.keyboard.down(phim);
      await playFor(page, 420);
      const at = await T<{ x: number; y: number }>(page, 'T.toScreen(T.game.p.x, T.game.p.y)');
      await page.screenshot({
        path: info.outputPath(`${id}-${ten}.png`),
        clip: { x: Math.max(0, at.x - 200), y: Math.max(0, at.y - 230), width: 400, height: 320 },
      });
      await page.keyboard.up(phim);
    }
    expect(await T<boolean>(page, '!!T.game.cuoi'), id).toBe(true);
  }
  await page.keyboard.down('KeyJ');
  await playFor(page, 250);
  await page.keyboard.up('KeyJ');
  expect(await T<boolean>(page, '!!T.game.cuoi')).toBe(false);
  expect(errors).toEqual([]);
});

test('nút cạnh thanh tu vi: có tọa kỵ mới hiện, bấm hay phím X đều lên xuống được', async ({ page }) => {
  test.setTimeout(90_000 * SLOW);
  const errors = await openWorld(page, fullSave());
  await page.evaluate(
    () => ((window as any).T.prog.thu = { co: [], duyen: {}, ky: null, linh: null, cuoi: false, nuoi: {}, phien: 0 }),
  );
  await playFor(page, 200);
  const b = page.locator('#bCuoi');
  await expect(b).toBeHidden();
  await cuoi(page, 'o_van', null);
  await expect(b).toBeVisible();
  await expect(b).toHaveAccessibleName('Xuống lưng thú (X)');
  const o = (await b.boundingBox())!;
  expect(Math.min(o.width, o.height)).toBeGreaterThanOrEqual(44);
  await b.click();
  await expect(b).toHaveAccessibleName(`Cưỡi ${THU.o_van.n} (X)`);
  await playFor(page, 200);
  expect(await T<boolean>(page, '!!T.game.cuoi')).toBe(false);
  await page.keyboard.press('KeyX');
  await playFor(page, 200);
  expect(await T<boolean>(page, '!!T.game.cuoi')).toBe(true);
  expect(errors).toEqual([]);
});

for (const [ten, w, h] of [
  ['may-tinh', 1280, 800],
  ['dien-thoai', 844, 390],
] as const) {
  test(`trang Thú ${ten}: đủ mọi con, hai đường, ký và đổi được`, async ({ page }, info) => {
    test.setTimeout(120_000 * SLOW);
    await page.setViewportSize({ width: w, height: h });
    const errors = await openWorld(page, fullSave());
    await page.evaluate(
      ([can, le, gia]) => {
        const T = (window as any).T;
        T.prog.thu = {
          co: ['o_van'],
          duyen: { bach_kiem: can, tu_su: 1200 },
          ky: 'o_van',
          linh: null,
          cuoi: false,
          nuoi: {},
          phien: 0,
        };
        T.prog.coin = le + 5;
        T.prog.pl.ngoc = gia + 3;
        T.openBook('thu');
      },
      [THU.bach_kiem.can, THU.bach_kiem.le, THU.lam_ho.gia],
    );
    await expect(page.locator('#book .thu-the')).toHaveCount(THU_KY_IDS.length + THU_LINH_IDS.length);
    await playFor(page, 900);
    expect(await bookLayout(page)).toEqual(GOOD_LAYOUT);
    await page.screenshot({ path: info.outputPath(`trang-thu-${ten}.png`) });
    await page.locator('#book [data-do="xem"][data-arg="bach_kiem"]').click();
    await playFor(page, 500);
    expect(await bookLayout(page)).toEqual(GOOD_LAYOUT);
    await page.screenshot({ path: info.outputPath(`trang-thu-ky-${ten}.png`) });
    await page.locator('#book [data-do="ky"]').click();
    await expect(page.locator('#book [data-do="chon"]')).toHaveText('Cưỡi');
    expect(await T<number>(page, 'T.prog.coin')).toBe(5);
    await page.locator('#book [data-do="xem"][data-arg="lam_ho"]').click();
    await page.locator('#book [data-do="doi"]').click();
    await expect(page.locator('#book [data-do="chon"]')).toHaveText('Cho nghỉ');
    expect(await T<string>(page, 'T.prog.thu.linh + T.prog.pl.ngoc')).toBe('lam_ho3');
    await page.locator('#book [data-do="xem"][data-arg="tu_su"]').click();
    await expect(page.locator('#book [data-do="ky"]')).toBeDisabled();
    await expect(page.locator('#book [data-do="doi"]')).toBeDisabled();
    await playFor(page, 500);
    await page.screenshot({ path: info.outputPath(`trang-thu-su-${ten}.png`) });
    expect(errors).toEqual([]);
  });
}
