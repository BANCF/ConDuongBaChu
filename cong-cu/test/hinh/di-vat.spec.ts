// Bài kiểm hình dị vật thiên địa (T58, docs/86): dị tượng, hóa hình, công năng khi mang theo, thẻ Dị vật trên máy tính và điện thoại.
import { expect, test } from '@playwright/test';
import { DI_IDS, DI_SAN, DI_VAT, PASSIVES_DI } from '../../../src/data/di-vat';
import { bookLayout, fullSave, GOOD_LAYOUT, openWorld, playFor, SLOW, T } from './chung';

test.use({ viewport: { width: 1280, height: 800 } });

test('tám dị vật: dị tượng hiện trong khung, lại gần thì hóa hình, không lỗi trang', async ({ page }, info) => {
  test.setTimeout(200_000 * SLOW);
  const errors = await openWorld(page, fullSave());
  for (const id of DI_IDS) {
    const { zone, rs } = DI_VAT[id];
    await page.evaluate(
      ([z, d, realm, stage, can]) => {
        const T = (window as any).T;
        Object.assign(T.prog, { realm, stage });
        T.emit('build');
        T.prog.di = { dau: { [d as string]: can }, phan: {}, tang: {}, dung: null };
        T.enterZone(z, null);
      },
      [zone, id, rs[0], rs[1], DI_SAN.can] as const,
    );
    await expect.poll(() => T<string>(page, 'T.diRun() ? T.diRun().id : ""'), { timeout: 15000 * SLOW }).toBe(id);
    await page.evaluate(() => {
      const T = (window as any).T;
      const r = T.diRun();
      T.game.foes = [];
      T.game.packs = [];
      Object.assign(T.game.p, { x: r.x - 120, y: r.y + 10, invulnT: 99 });
    });
    await playFor(page, 1300);
    await page.screenshot({ path: info.outputPath(`hien-${id}.png`) });
    await page.evaluate(() => {
      const T = (window as any).T;
      const r = T.diRun();
      Object.assign(T.game.p, { x: r.x - 80, y: r.y + 10, invulnT: 99 });
    });
    await playFor(page, 3200);
    expect(await T<string>(page, 'T.diRun().vua.loai')).toBe(id);
    await page.screenshot({ path: info.outputPath(`hinh-${id}.png`) });
  }
  expect(errors).toEqual([]);
});

test('mang theo dị vật nào thì công năng của nó hiện ra', async ({ page }, info) => {
  test.setTimeout(150_000 * SLOW);
  const errors = await openWorld(page, fullSave());
  await page.evaluate(() => (window as any).T.enterZone('bt_nguyen', null));
  await playFor(page, 800);
  for (const id of DI_IDS) {
    await page.evaluate((d) => {
      const T = (window as any).T;
      T.setRunning(false);
      T.prog.gear.eq = {};
      T.prog.di = { dau: {}, phan: {}, tang: { [d]: 5 }, dung: d };
      T.emit('gear');
      const G = T.game;
      for (const k of ['foes', 'shots', 'fx', 'texts', 'seals']) G[k] = [];
      Object.assign(G.p, { x: 560, y: 470, aim: 0, invulnT: 0 });
      for (const [dx, dy] of [
        [62, 0],
        [98, 28],
        [98, -28],
        [-54, 10],
      ]) {
        const e = T.spawnFoe('coc', 560 + dx, 470 + dy);
        e.hp = e.max = 1e9;
      }
      for (let i = 0; i < 12; i++) T.stepGame(1 / 60);
    }, id);
    const con = await page.evaluate((when) => {
      const T = (window as any).T;
      T.noiTai[when](T.game.foes[0]);
      for (let k = 0; k < 18; k++) T.stepGame(1 / 60);
      return T.game.fx.length;
    }, PASSIVES_DI[id].when);
    expect(con, id).toBeGreaterThan(0);
    await playFor(page, 80);
    const at = await T<{ x: number; y: number }>(page, 'T.toScreen(T.game.p.x, T.game.p.y)');
    await page.screenshot({
      path: info.outputPath(`cong-${id}.png`),
      clip: { x: Math.max(0, at.x - 220), y: Math.max(0, at.y - 200), width: 600, height: 380 },
    });
    await page.evaluate(() => (window as any).T.setRunning(true));
  }
  expect(errors).toEqual([]);
});

for (const [ten, w, h] of [
  ['may-tinh', 1280, 800],
  ['dien-thoai', 844, 390],
] as const)
  test(`thẻ Dị vật trong trang Công pháp, ${ten}: luyện hóa, mang theo, bảng chú thích gọn trong khung`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width: w, height: h });
    const errors = await openWorld(page, fullSave());
    await page.evaluate(() => {
      const T = (window as any).T;
      T.prog.di = { dau: { di_bang: 42, di_loi: 7 }, phan: { di_hoa: 1, di_kim: 4 }, tang: { di_bang: 3 }, dung: 'di_bang' };
      T.openBook('cp');
    });
    await page.locator('[data-do="loc"][data-arg="di"]').click();
    await expect(page.locator('.d-vat')).toHaveCount(8);
    expect(await bookLayout(page)).toEqual(GOOD_LAYOUT);
    await page.screenshot({ path: info.outputPath(`the-${ten}.png`) });
    await page.locator('[data-do="di-luyen"][data-arg="di_hoa"]').click();
    expect(await T(page, 'T.prog.di.tang.di_hoa')).toBe(1);
    await page.locator('[data-do="di-mang"][data-arg="di_hoa"]').click();
    expect(await T(page, 'T.prog.di.dung')).toBe('di_hoa');
    await page.locator('.d-vat [data-tip="dv:di_hoa"]').click();
    await expect(page.locator('#tips .s-tip')).toContainText('Địa Viêm Phún Trào');
    expect(await bookLayout(page)).toEqual(GOOD_LAYOUT);
    await page.screenshot({ path: info.outputPath(`chu-thich-${ten}.png`) });
    expect(errors).toEqual([]);
  });
