// T96 (docs/102): khu Luyện Khí khi người chơi đã Nguyên Anh, năm thủ lĩnh biến dị, và dải cảnh giới trên thẻ Thế giới.
import { expect, test } from '@playwright/test';
import { SCREENS, T, fullSave, openWorld, playFor, SLOW } from './chung';

const hero = () =>
  fullSave({
    build: { reg: 'tuyet', org: 'tien', path: ['linh'], root: ['hoa', 'loi'], wp: ['kiem', 'truong'] },
    progress: { realm: 4, stage: 1, exp: 0, failStreak: 0 },
    world: { zone: 'bt_nguyen', x: 560, y: 470 },
  });

for (const s of SCREENS.filter((q) => /may-tinh|ngang/.test(q.name)))
  test(`năm thủ lĩnh biến dị ${s.name}`, async ({ page }, info) => {
    test.setTimeout(60000 * SLOW);
    await page.setViewportSize({ width: s.width, height: s.height });
    const errors = await openWorld(page, hero());
    await playFor(page, 1200);
    await page.evaluate(() => {
      const G = (window as any).T;
      G.setRunning(false);
      const p = G.game.p;
      G.game.foes = [];
      ['cuong', 'giap', 'toc', 'hoi', 'no'].forEach((id, i) => {
        const a = Math.PI * (1.05 + i * 0.225);
        const e = G.spawnFoe('da', p.x + Math.cos(a) * 130, p.y + Math.sin(a) * 75, i % 2 ? 'tuyet_vien' : undefined, [4, 1]);
        e.born = 0;
        G.hoaBien(e, id);
        e.hp *= 0.7;
      });
      p.invulnT = 99;
      for (let i = 0; i < 6; i++) G.stepGame(1 / 60);
    });
    await playFor(page, 300);
    await page.screenshot({ path: info.outputPath(`bien-${s.name}.png`) });
    await page.evaluate(() => {
      const G = (window as any).T;
      const e = G.game.foes.find((q: any) => q.bien?.id === 'no');
      G.killFoe(e);
      for (let i = 0; i < 30; i++) G.stepGame(1 / 60);
    });
    await playFor(page, 200);
    await page.screenshot({ path: info.outputPath(`no-${s.name}.png`) });
    expect(errors).toEqual([]);
  });

test('khu đầu ở Nguyên Anh: quái mang bậc Nguyên Anh, thẻ Thế giới ghi đúng', async ({ page }, info) => {
  test.setTimeout(60000 * SLOW);
  const errors = await openWorld(page, hero());
  expect(await T<number>(page, 'Math.min(...T.game.foes.map((e) => e.realm))')).toBe(4);
  await playFor(page, 600);
  await page.screenshot({ path: info.outputPath('khu.png') });
  await page.keyboard.press('KeyM');
  await playFor(page, 300);
  await page.getByText('Thế giới', { exact: true }).first().click();
  await playFor(page, 400);
  await expect(page.locator('#tgTin')).toContainText('Nguyên Anh');
  await page.screenshot({ path: info.outputPath('the-gioi.png') });
  expect(errors).toEqual([]);
});
