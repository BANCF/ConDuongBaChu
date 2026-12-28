// Bài kiểm hình bồi dưỡng linh thú (T84, docs/113): bảng nuôi trên máy tính và điện thoại, tám con vào trận ra chiêu.
import { expect, test } from '@playwright/test';
import { THU, THU_LINH_IDS } from '../../../src/data/thu-cuoi';
import { bookLayout, fullSave, GOOD_LAYOUT, openWorld, playFor, SLOW, T } from './chung';

test.use({ viewport: { width: 1280, height: 800 } });

for (const [ten, w, h] of [
  ['may-tinh', 1280, 800],
  ['dien-thoai', 844, 390],
] as const) {
  test(`bảng bồi dưỡng ${ten}: cho ăn, lên sao, học và khóa yêu kỹ`, async ({ page }, info) => {
    test.setTimeout(120_000 * SLOW);
    await page.setViewportSize({ width: w, height: h });
    const errors = await openWorld(page, fullSave());
    await page.evaluate(() => {
      const T = (window as any).T;
      T.prog.thu = {
        co: ['lam_ho', 'ngan_ho'],
        duyen: {},
        ky: null,
        linh: 'lam_ho',
        cuoi: false,
        phien: 9,
        nuoi: { lam_ho: { cap: 5, exp: 60, sao: 0, xit: 0, ky: [] } },
      };
      T.prog.realm = 3;
      T.prog.junk = { 'nanh.0': 40, 'da.1': 12 };
      T.prog.mat.tinhThach = { hoa: 60 };
      T.prog.coin = 1e6;
      T.prog.pl.ngoc = 50;
      T.openBook('thu');
    });
    await page.locator('[data-do="nuoi"]').click();
    const nu = page.locator('#book .nu');
    await expect(nu).toBeVisible();
    await page.locator('[data-do="an"][data-arg="0"]').click();
    expect(await T<number>(page, 'T.prog.thu.nuoi.lam_ho.cap')).toBe(6);
    await page.locator('[data-do="sao"]').click();
    await expect(nu.locator('.nu-sao .co')).toHaveCount(1);
    await page.locator('[data-do="hoc"]').click();
    await expect(nu.locator('.nu-ky li[style]')).toHaveCount(1);
    await nu.locator('[data-do="khoa"]').click();
    await expect(page.locator('[data-do="hoc"]')).toBeDisabled();
    await playFor(page, 900);
    await page.screenshot({ path: info.outputPath(`nuoi-${ten}.png`) });
    expect(await bookLayout(page)).toEqual(GOOD_LAYOUT);
    await nu.evaluate((e) => (e.scrollTop = 9999));
    await page.screenshot({ path: info.outputPath(`nuoi-${ten}-cuoi.png`) });
    await page.locator('[data-do="khe"]').click();
    await expect(page.locator('#book .thu-luoi')).toHaveCount(2);
    expect(errors).toEqual([]);
  });
}

test('tám linh thú vào trận: đi ra đánh, chiêu riêng hiện tên', async ({ page }, info) => {
  test.setTimeout(240_000 * SLOW);
  const errors = await openWorld(page, fullSave());
  await page.evaluate(() => (window as any).T.enterZone('bt_nguyen', null));
  await playFor(page, 600);
  for (const id of THU_LINH_IDS) {
    await page.evaluate((k) => {
      const T = (window as any).T;
      T.prog.thu = {
        co: [k],
        duyen: {},
        ky: null,
        linh: k,
        cuoi: false,
        phien: 0,
        nuoi: { [k]: { cap: 20, exp: 0, sao: 2, xit: 0, ky: [] } },
      };
      T.game.packs = [];
      T.game.foes = [];
      T.game.texts = [];
      Object.assign(T.game.p, { x: 560, y: 470, invulnT: 99, flash: 0, mp: 0 });
      for (const [dx, dy] of [
        [86, 0],
        [112, 34],
        [118, -30],
      ]) {
        const e = T.spawnFoe('da', 560 + dx, 470 + dy);
        Object.assign(e, { born: 0, hp: 1e9, max: 1e9, sp: 0, at: 0, aggro: true });
      }
    }, id);
    const ten = await page
      .waitForFunction(
        () => {
          const T = (window as any).T;
          for (const e of T.game.foes) Object.assign(e, { aggro: true, retreat: false });
          return T.game.texts.some((q: any) => /[a-zà-ỹ]/i.test(String(q.s ?? '')) && T.game.t);
        },
        undefined,
        { timeout: 20000 * SLOW },
      )
      .then(() => true);
    expect(ten, THU[id].n).toBe(true);
    for (const [i, ms] of [120, 180, 200, 220].entries()) {
      await playFor(page, ms);
      const at = await T<{ x: number; y: number }>(page, 'T.toScreen(T.game.p.x + 50, T.game.p.y)');
      await page.screenshot({
        path: info.outputPath(`${id}-${i}.png`),
        clip: { x: Math.max(0, at.x - 230), y: Math.max(0, at.y - 230), width: 460, height: 340 },
      });
    }
    expect(await T<number>(page, '1e9 - Math.min(...T.game.foes.map((e) => e.hp))')).toBeGreaterThan(0);
  }
  expect(errors).toEqual([]);
});
