// Bài kiểm hình kỳ trân (T56 đợt 3, docs/85): 12 nội tại hai nhịp đang chạy, thẻ món có dòng cộng hưởng.
import { expect, test } from '@playwright/test';
import { GEAR_KY } from '../../../src/data/ky-tran';
import { PASSIVES } from '../../../src/data/trang-bi';
import { bookLayout, fullSave, GOOD_LAYOUT, openWorld, playFor, SLOW, T } from './chung';

test.use({ viewport: { width: 1280, height: 800 } });

test('12 kỳ trân: nhịp đầu rồi nhịp sau đều hiện, không lỗi trang', async ({ page }, info) => {
  test.setTimeout(150_000 * SLOW);
  const errors = await openWorld(page, fullSave());
  await page.evaluate(() => {
    const T = (window as any).T;
    T.enterZone('bt_nguyen', null);
    Object.assign(T.game.p, { x: 560, y: 470 });
  });
  await playFor(page, 1000);
  for (const [b, g] of Object.entries(GEAR_KY)) {
    const def = PASSIVES[g.p];
    await page.evaluate(
      ([code, sl, wp]) => {
        const T = (window as any).T;
        T.setRunning(false);
        Object.assign(T.prog, { realm: 8, stage: 1 });
        T.setBuild({ wp: [wp], root: ['kim', 'loi'], path: ['linh', 'the'] });
        T.prog.gear.eq = { [sl]: { ...T.makeGear(code, 3), el: undefined } };
        T.emit('build');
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
      },
      [b, g.k === 'vuKhi' ? 'wp' : g.k, g.w ?? 'kiem'] as [string, string, string],
    );
    const nhip = [14, Math.round((def.phu!.cho ?? 0.2) * 60)];
    for (const [i, buoc] of nhip.entries()) {
      const con = await page.evaluate(
        ([when, n, dau]) => {
          const T = (window as any).T;
          if (dau) T.noiTai[when](T.game.foes[0]);
          for (let k = 0; k < +n; k++) T.stepGame(1 / 60);
          return T.game.fx.length;
        },
        [def.when, buoc, i === 0] as [string, number, boolean],
      );
      expect(con, `${b} nhịp ${i + 1}`).toBeGreaterThan(0);
      await playFor(page, 80);
      const at = await T<{ x: number; y: number }>(page, 'T.toScreen(T.game.p.x, T.game.p.y)');
      await page.screenshot({
        path: info.outputPath(`ky-${b}-${i + 1}.png`),
        clip: { x: Math.max(0, at.x - 220), y: Math.max(0, at.y - 200), width: 600, height: 380 },
      });
    }
    await page.evaluate(() => (window as any).T.setRunning(true));
  }
  expect(errors).toEqual([]);
});

test('thẻ món ghi hai món của đôi; mang đủ thì báo đang cộng hưởng', async ({ page }, info) => {
  const errors = await openWorld(page, fullSave());
  await page.evaluate(() => {
    const T = (window as any).T;
    Object.assign(T.prog, { realm: 4, stage: 1 });
    T.setBuild({ wp: ['kiem'], root: ['thuy'], path: ['linh'] });
    T.prog.gear.eq.wp = T.makeGear('da_vu_kiem', 3);
    T.prog.gear.eq.phapBao = T.makeGear('thinh_vu_tan', 3);
    T.emit('build');
    T.emit('gear');
    T.openBook('nv');
  });
  await playFor(page, 300);
  await page.locator('[data-tip="mac:wp"]').first().hover();
  const tip = page.locator('#tips .s-tip').first();
  await expect(tip).toContainText('Dạ Vũ Thính Phong');
  await expect(tip).toContainText('✓ Thính Vũ Tán');
  await expect(tip).toContainText('Đang cộng hưởng');
  await page.screenshot({ path: info.outputPath('the-ky-tran.png') });
  expect(await bookLayout(page)).toEqual(GOOD_LAYOUT);
  expect(errors).toEqual([]);
});
