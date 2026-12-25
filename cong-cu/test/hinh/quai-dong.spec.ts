// Bài kiểm trình duyệt T70: yêu thú có hồn, thanh máu nét cao, khung trùm #boss, dân làng và chế độ gọn.
import { expect, test, type Page } from '@playwright/test';
import { fullSave, playFor, playHero, seedHero, SLOW } from './chung';

async function moTheGioi(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await seedHero(page, fullSave());
  await page.goto('./?thu');
  await page.waitForSelector('body.ready');
  await page.waitForFunction('window.T');
  await page.waitForSelector('#saves:not([hidden])');
  await playHero(page);
  await page.waitForFunction(() => (window as any).T?.world?.zone?.id && !(window as any).T.game?.travel?.loading);
  return errors;
}

async function vaoKhu(page: Page, zone: string) {
  await page.evaluate((z) => {
    const T = (window as any).T;
    T.enterZone(z);
    T.fixSky({ h: 11, n: null });
  }, zone);
  await page.waitForFunction(
    (z) =>
      (window as any).T.world.zone.id === z && !(window as any).T.game.travel?.loading && !(window as any).T.game.travel?.fade,
    zone,
    { timeout: 25000 * SLOW },
  );
  await playFor(page, 350);
}

test.describe('T70: yêu thú và trùm có hồn', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('yêu thú đủ trạng thái, thanh máu nét cao, ngọc hệ và chế độ gọn không lỗi', async ({ page }, info) => {
    test.setTimeout(60000 * SLOW);
    const errors = await moTheGioi(page);
    await vaoKhu(page, 'bt_nguyen');

    // Dàn đội hình quái với lấy đà, lao, trúng đòn, choáng, đóng băng, cháy và ấn hệ
    await page.evaluate(() => {
      const T = (window as any).T;
      const p = T.game.p;
      p.hp = p.max;
      T.game.foes.length = 0;
      const e1 = T.spawnFoe('da', p.x - 70, p.y - 35, 'soi_dau_dan');
      e1.born = 0;
      e1.hp = Math.round(e1.max * 0.55);
      e1.flash = 0.12;
      e1.sk = { el: 'hoa', n: 3, t: 6 };
      e1.mark = { el: 'loi', t: 6 };

      const e2 = T.spawnFoe('truc', p.x, p.y - 45, 'tuyet_vien');
      e2.born = 0;
      e2.st = 'win';
      e2.t = 0.6;
      e2.burn = 4;

      const e3 = T.spawnFoe('truc', p.x + 70, p.y - 35, 'tuyet_vien');
      e3.born = 0;
      e3.stun = 4;
      e3.hp = Math.round(e3.max * 0.4);
    });
    await playFor(page, 260);
    await page.screenshot({ path: info.outputPath('quai-trang-thai.png') });

    // Bật chế độ Gọn (fxLite) và giết một con để kiểm tra đường vẽ dự phòng + bể xác
    await page.evaluate(() => {
      const T = (window as any).T;
      T.setFxLite(true);
      const target = T.game.foes[0];
      if (target) T.killFoe(target);
    });
    await playFor(page, 240);
    await page.screenshot({ path: info.outputPath('quai-gon-va-chet.png') });
    await page.evaluate(() => (window as any).T.setFxLite(false));

    expect(errors).toEqual([]);
  });

  test('thanh máu trùm #boss có khung, vệt trắng tụt theo và vạch giai đoạn', async ({ page }, info) => {
    test.setTimeout(60000 * SLOW);
    const errors = await moTheGioi(page);
    await vaoKhu(page, 'bt_nhai');

    await page.evaluate(() => {
      const T = (window as any).T;
      const p = T.game.p;
      p.hp = p.max;
      let bo = T.game.foes.find((f: any) => f.k === 'boss' && !f.dead);
      if (!bo) bo = T.spawnFoe('boss', p.x, p.y - 80, 'bach_ho');
      bo.born = 0;
      bo.phase = 2;
      bo.rg = 1;
      bo.hp = Math.round(bo.max * 0.72);
      p.x = bo.x;
      p.y = bo.y + 85;
    });
    await playFor(page, 250);
    const boss = page.locator('#boss');
    await expect(boss).toBeVisible();
    await expect(boss).toHaveClass(/phased/);
    await expect(boss.locator('.boss-tick')).toHaveCount(2);

    // Gây mất máu để kiểm tra vệt trắng --trail tụt theo sau
    await page.evaluate(() => {
      const bo = (window as any).T.game.foes.find((f: any) => f.k === 'boss');
      if (bo) bo.hp = Math.round(bo.max * 0.35);
    });
    await playFor(page, 120);
    const trail = await page.evaluate(() =>
      parseFloat(getComputedStyle(document.querySelector('#boss .bar')!).getPropertyValue('--trail') || '0'),
    );
    expect(trail).toBeGreaterThan(0.36);
    await page.screenshot({ path: info.outputPath('trum-bach-ho.png') });

    expect(errors).toEqual([]);
  });

  test('dân làng thở/nhún và dấu nhiệm vụ nét cao trên đầu NPC', async ({ page }, info) => {
    test.setTimeout(45000 * SLOW);
    const errors = await moTheGioi(page);
    await vaoKhu(page, 'bt_thon');
    await page.evaluate(() => {
      const T = (window as any).T;
      const npc = T.world.zone?.npcs?.[0];
      if (npc) {
        T.game.p.x = npc.x + 12;
        T.game.p.y = npc.y + 46;
        T.game.markers = [
          { kind: 'quest', x: npc.x, y: npc.y, chu: '!' },
          { kind: 'quest', x: npc.x + 48, y: npc.y, chu: '?' },
        ];
      }
    });
    await playFor(page, 300);
    await page.screenshot({ path: info.outputPath('dan-lang-va-nhiem-vu.png') });
    expect(errors).toEqual([]);
  });
});
