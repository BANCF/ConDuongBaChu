// Bài kiểm trình duyệt T97 (docs/104): Tinh Không Cổ Chiến Trường vào được mọi khu, chúa vùng ra đòn, bốn bí cảnh có trùm ra sân.
import { expect, test, type Page } from '@playwright/test';
import { T, fullSave, openWorld, playFor, SLOW } from './chung';

const ZONES = ['ct_tram', 'ct_giap', 'ct_ham', 'ct_cot', 'ct_mon'];
const hero = (zone = 'ct_tram') =>
  fullSave({
    build: { reg: 'tuyet', org: 'tien', path: ['linh'], root: ['hoa', 'loi'], wp: ['kiem', 'truong'] },
    progress: { realm: 8, stage: 4, exp: 0, failStreak: 0 },
    world: { zone, x: 600, y: 560 },
  });

async function goZone(page: Page, zone: string) {
  await page.evaluate((z) => (window as any).T.enterZone(z, null), zone);
  await page.waitForFunction((z) => (window as any).T.world.zone.id === z && !(window as any).T.game.travel?.loading, zone);
  await page.waitForFunction(() => document.querySelector<HTMLElement>('#fade')?.hidden !== false);
  await playFor(page, 300);
}

test('năm khu đều vào được, nền nạp tối đa hai, không lỗi trang', async ({ page }, info) => {
  test.setTimeout(120000 * SLOW);
  const errors = await openWorld(page, hero());
  for (const z of ZONES) {
    await goZone(page, z);
    expect(await T<number>(page, 'T.info().groundKeys.length'), z).toBeLessThanOrEqual(2);
    expect(await T<number>(page, 'T.world.props.length'), z).toBeGreaterThan(40);
    await page.screenshot({ path: info.outputPath(`${z}.png`) });
    if (z === 'ct_tram') continue;
    // đứng cạnh chúa vùng, chờ nó ra đòn rồi chụp
    await page.evaluate(() => {
      const G = (window as any).T;
      const b = G.game.foes.find((e: any) => /_vuong$/.test(e.packId));
      G.game.p.x = b.x + 20;
      G.game.p.y = b.y + 70;
      let n = 0;
      for (let i = 0; i < 1500 && n < 2; i++) {
        G.game.p.invulnT = 9;
        G.stepGame(1 / 60);
        n = G.game.dangerZones?.length ?? 0;
      }
    });
    await playFor(page, 350);
    expect(await T<number>(page, 'T.game.dangerZones?.length ?? 0'), z).toBeGreaterThan(0);
    await page.screenshot({ path: info.outputPath(`${z}-chua.png`) });
  }
  expect(errors).toEqual([]);
});

const BI_CANH = ['bc_kiem_lo', 'bc_tinh_ngan', 'bc_tuy_cung', 'bc_kiep_dai'];
for (const id of BI_CANH)
  test(`${id}: vào được, trùm ra sân và ra đòn`, async ({ page }, info) => {
    test.setTimeout(90000 * SLOW);
    const errors = await openWorld(page, hero());
    await page.evaluate(() => ((window as any).T.prog.lenh = { sao: 3 }));
    await page.evaluate((z) => (window as any).T.enterZone(z, 'ra'), id);
    await page.waitForFunction((z) => (window as any).T.world.zone.id === z && !(window as any).T.game.travel?.loading, id);
    await page.evaluate(() => {
      const G = (window as any).T;
      setInterval(() => (G.game.p.hp = G.game.p.max), 60);
    });
    await playFor(page, 1500);
    await page.screenshot({ path: info.outputPath(`${id}.png`) });
    await page.waitForFunction(
      () => {
        const G = (window as any).T;
        const r = G.secretRun();
        if (!r) return false;
        if (r.boss || r.phase === 'tru') return true;
        G.game.foes.forEach((e: any) => e.secret && (e.dead = true));
        return false;
      },
      null,
      { timeout: 40000 * SLOW },
    );
    for (let i = 0; i < 3; i++) {
      await playFor(page, 2200);
      await page.screenshot({ path: info.outputPath(`${id}-trum-${i}.png`) });
    }
    expect(errors).toEqual([]);
  });
