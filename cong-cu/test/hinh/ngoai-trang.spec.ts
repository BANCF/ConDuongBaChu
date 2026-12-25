// Ngoại trang rực rỡ (T63, docs/69): tủ đồ canvas chạy thật ở 3 cỡ màn không tràn, mục Trọn bộ, đi bộ Niết Bàn ngày và đêm.
import { expect, test } from '@playwright/test';
import { SAVE_VERSION } from '../../../src/save/schema';
import { GOOD_LAYOUT, SCREENS, T, bookLayout, openWorld, playFor, richSave } from './chung';

const hero = () => ({ ...(richSave() as any), version: SAVE_VERSION, world: { zone: 'bt_thon', x: 760, y: 700 } });

for (const s of SCREENS) {
  test(`tủ ngoại trang T63 (${s.name}): sân khấu canvas, chạy thử, trọn bộ không tràn`, async ({ browser }, info) => {
    const ctx = await browser.newContext({
      viewport: { width: s.width, height: s.height },
      hasTouch: s.touch,
      isMobile: s.touch,
    });
    const page = await ctx.newPage();
    const errors = await openWorld(page, hero());
    const tap = (sel: string) => (s.touch ? page.locator(sel).tap() : page.locator(sel).click());

    await T(page, 'T.openBook("nt")');
    await expect(page.locator('#sachTen')).toHaveText('Ngoại trang');
    await playFor(page, 250);
    expect(await bookLayout(page), 'y phục').toEqual(GOOD_LAYOUT);

    // sân khấu là canvas thật có vẽ hình
    const cvOk = await page.evaluate(() => {
      const c = document.querySelector<HTMLCanvasElement>('.nt-san canvas.nt-hinh');
      return !!c && c.width > 100 && c.height > 100;
    });
    expect(cvOk).toBe(true);

    // bật nút Chạy và mở mục Trọn bộ, mặc thử bộ Niết Bàn
    await tap('[data-do="chay"]');
    await expect(page.locator('[data-do="chay"]')).toHaveAttribute('aria-pressed', 'true');
    await tap('.nt-the-hang [data-arg="bo"]');
    await expect(page.locator('.nt-bo-the')).toHaveCount(7);
    await tap('[data-do="thubo"][data-arg="niet_ban"]');
    await expect(page.locator('.nt-thu')).toContainText('Niết Bàn');
    await playFor(page, 250);
    await page.screenshot({ path: info.outputPath(`tu-tron-bo-${s.name}.png`) });
    expect(await bookLayout(page), 'trọn bộ').toEqual(GOOD_LAYOUT);

    expect(errors).toEqual([]);
    await ctx.close();
  });
}

test('đi trong game với bộ Niết Bàn ở ngày và đêm, có vẽ lớp mới và không lỗi', async ({ page }, info) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  const errors = await openWorld(page, hero());

  await page.evaluate(() => {
    const w = (window as any).T;
    const bo = w.NT_BO.find((b: any) => b.id === 'niet_ban');
    w.prog.nt.mac = {};
    for (const id of bo.mon) {
      w.ownNt(id);
      w.prog.nt.mac[id.slice(0, id.indexOf('_'))] = id;
    }
    w.fixSky({ h: 12, n: 'quang' });
  });
  await playFor(page, 350);
  const cmdsDay = await T<number>(page, 'T.ntStats.cmds');
  expect(cmdsDay).toBeGreaterThan(8);
  expect(cmdsDay).toBeLessThanOrEqual(60);

  await page.evaluate(() => {
    (window as any).T.keys.KeyD = true;
  });
  await playFor(page, 600);
  await page.screenshot({ path: info.outputPath('niet-ban-ngay.png') });

  // chuyển sang ban đêm, ánh sáng cộng màu soi xuống nền đất
  await page.evaluate(() => {
    const w = (window as any).T;
    w.keys.KeyD = false;
    w.keys.KeyA = true;
    w.fixSky({ h: 22, n: 'quang' });
  });
  await playFor(page, 600);
  await page.evaluate(() => {
    (window as any).T.keys.KeyA = false;
  });
  await page.screenshot({ path: info.outputPath('niet-ban-dem.png') });
  expect(errors).toEqual([]);
});
