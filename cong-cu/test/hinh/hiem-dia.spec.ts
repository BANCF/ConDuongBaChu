// Bài kiểm trình duyệt T35 bước 3 (docs/42): Hiểm Địa Tứ Lục vào được mọi khu, tranh gần đọc được, chúa vùng ra đòn, chương ba nói chuyện được.
import { expect, test, type Page } from '@playwright/test';
import { SCREENS, T, fullSave, openWorld, playFor, SLOW } from './chung';

const ZONES = ['tl_tram', 'tl_lam', 'tl_cot', 'tl_dam', 'tl_dai'];
const hero = (zone = 'tl_tram') =>
  fullSave({
    build: { reg: 'tuyet', org: 'tien', path: ['linh'], root: ['hoa', 'loi'], wp: ['kiem', 'truong'] },
    progress: { realm: 3, stage: 3, exp: 0, failStreak: 0 },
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
    expect(await T<number>(page, 'T.world.props.length'), z).toBeGreaterThan(80);
    await page.screenshot({ path: info.outputPath(`${z}.png`) });
    if (z === 'tl_tram') continue;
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

test('khách áo tím giao việc đầu; khâu xong thì khe trời đổi hình', async ({ page }, info) => {
  test.setTimeout(90000 * SLOW);
  const errors = await openWorld(page, hero());
  await page.evaluate(() => {
    const G = (window as any).T;
    G.prog.nv.done = ['bt10'];
    const n = G.world.zone.npcs.find((q: any) => q.id === 'aotim');
    G.game.p.x = n.x;
    G.game.p.y = n.y + 22;
  });
  await playFor(page, 300);
  await page.screenshot({ path: info.outputPath('tram.png') });
  await page.locator('#bTalk').click({ timeout: 15000 * SLOW });
  await playFor(page, 400);
  expect(await T<string>(page, 'T.game.talk?.sau.quest')).toBe('tl1');
  await page.screenshot({ path: info.outputPath('giao-viec.png') });
  await page.evaluate(() => {
    const G = (window as any).T;
    G.game.talk = null;
    G.prog.nv.done = ['bt10', 'tl1', 'tl2', 'tl3', 'tl4', 'tl5'];
  });
  await goZone(page, 'tl_dai');
  const look = async (name: string) => {
    await page.evaluate(() => {
      const G = (window as any).T;
      G.game.foes = [];
      G.game.p.x = 545;
      G.game.p.y = 250;
    });
    await playFor(page, 900);
    await page.screenshot({ path: info.outputPath(name) });
    return T<string>(page, `T.world.props.find((o) => o.f.startsWith('p/khe_troi')).f`);
  };
  expect(await look('khe-ho.png')).toBe('p/khe_troi');
  await page.evaluate(() => {
    const G = (window as any).T;
    G.acceptQuest('tl6');
    G.bumpGoal('tl6', 1);
    G.bumpGoal('tl6', 2);
    G.game.canhCho = [];
  });
  expect(await look('khe-khau.png')).toBe('p/khe_troi_khau');
  expect(errors).toEqual([]);
});

for (const s of SCREENS)
  test.describe(s.name, () => {
    test.use({ viewport: { width: s.width, height: s.height }, hasTouch: s.touch, isMobile: s.touch });

    test('thẻ Thế giới có tranh gần của vùng giữa, năm chấm bấm được, chữ không tràn', async ({ page }, info) => {
      test.setTimeout(90000 * SLOW);
      const errors = await openWorld(page, hero());
      await page.evaluate(() => (window as any).T.openBigMap());
      await page.locator('#bMapWorld').click();
      await expect(page.locator('.tg-khu')).toHaveCount(5);
      await expect(page.locator('.tg-tua')).toContainText('Hiểm Địa');
      await page.locator('.tg-khu[data-khu="tl_lam"]').click();
      await playFor(page, 250);
      await expect(page.locator('#tgTin')).toContainText('Linh khí');
      await page.screenshot({ path: info.outputPath(`gan-${s.name}.png`) });
      const bad = await page.evaluate(() => {
        const out: string[] = [];
        for (const e of document.querySelectorAll<HTMLElement>('#bigMap button')) {
          const r = e.getBoundingClientRect();
          if (!r.width) continue;
          if (r.width < 43.5 || r.height < 43.5) out.push(`nhỏ ${e.id || e.dataset.khu}`);
          if (r.left < -1 || r.right > innerWidth + 1 || r.top < -1) out.push(`tràn ${e.id || e.dataset.khu}`);
        }
        return out;
      });
      expect(bad).toEqual([]);
      await page.locator('.tg-ve').click();
      await expect(page.locator('.tg-ten.hoang')).toContainText('Bạn đang ở đây');
      await playFor(page, 200);
      await page.screenshot({ path: info.outputPath(`ca-${s.name}.png`) });
      const clashes = () =>
        page.evaluate(() => {
          const box = [...document.querySelectorAll<HTMLElement>('.tg-dat, .tg-ten')].flatMap((e) => {
            const r = document.createRange();
            r.selectNodeContents(e);
            const q = r.getBoundingClientRect();
            return q.width ? [{ n: e.textContent, l: q.left, r: q.right, t: q.top, b: q.bottom }] : [];
          });
          return box.flatMap((a, i) =>
            box.slice(i + 1).flatMap((b) => (a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b ? [`${a.n} đè ${b.n}`] : [])),
          );
        });
      expect(await clashes()).toEqual([]);
      // nút tên đại lục đủ vùng chạm 44x44 và chữ không nhỏ hơn 13px
      const mapBad = await page.evaluate(() => {
        const out: string[] = [];
        for (const e of document.querySelectorAll<HTMLElement>('.tg-ten')) {
          const r = e.getBoundingClientRect();
          if (!r.width) continue;
          if (r.width < 43.5 || r.height < 43.5) out.push(`nhỏ ${e.dataset.luc}`);
          if (
            parseFloat(getComputedStyle(e).fontSize) <
            (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--chu-nho')) || 13)
          )
            out.push(`chữ bé ${e.dataset.luc}`);
          if (r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1)
            out.push(`tràn ${e.dataset.luc}`);
        }
        return out;
      });
      expect(mapBad).toEqual([]);
      // máy thiếu phông của game thì chữ rộng hơn: vẫn không được chạm nhau
      await page.addStyleTag({ content: '.tg-dat, .tg-ten { font-family: Verdana, "DejaVu Sans", sans-serif !important; }' });
      await playFor(page, 100);
      await page.screenshot({ path: info.outputPath(`ca-phong-rong-${s.name}.png`) });
      expect(await clashes()).toEqual([]);
      expect(errors).toEqual([]);
    });
  });
