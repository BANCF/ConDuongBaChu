// T46 (docs/51): đồ Huyền cấp trên máy thật. Mặc cả bộ thì hình đổi, bảng món đọc được, Đa Bảo Các bày đúng cấp, nội tại nào cũng vẽ được.
import { expect, test, type Page } from '@playwright/test';
import { bookLayout, fullSave, GOOD_LAYOUT, openWorld, playFor, SLOW, T } from './chung';
import { GEAR_HUYEN, PASSIVES_HUYEN } from '../../../src/data/trang-bi-huyen';

/** Kim Đan sơ kỳ, linh thạch dư, mặc sẵn các món này ở Cực phẩm */
const mac = (page: Page, mon: Record<string, string>, wp: string[]) =>
  page.evaluate(
    ([eq, w]) => {
      const T = (window as any).T;
      Object.assign(T.prog, { realm: 3, stage: 1, coin: 500000 });
      T.setBuild({ wp: w, root: ['kim', 'loi'], path: ['linh', 'the'] });
      T.prog.gear.eq = Object.fromEntries(Object.entries(eq).map(([s, b]) => [s, { ...T.makeGear(b, 3), el: undefined }]));
      T.emit('build');
      T.emit('gear');
      T.syncHero();
    },
    [mon, wp] as const,
  );

const BO: [string, Record<string, string>, string[]][] = [
  [
    'nhe',
    {
      wp: 'tinh_lac_kiem',
      mu: 'van_sa_lap',
      ao: 'van_cam_bao',
      giay: 'luu_van_ngoa',
      gang: 'long_van_oan',
      dai: 'ngoc_hoan_dai',
      ngoc: 'thanh_loan_boi',
      phapBao: 'linh_lung_cac',
    },
    ['kiem'],
  ],
  [
    'nang',
    {
      wp: 'ban_long_thuong',
      mu: 'tu_vu_quan',
      ao: 'mac_lan_giap',
      giay: 'ky_lan_ngoa',
      gang: 'tinh_van_oan',
      dai: 'giao_bi_dai',
      ngoc: 'huyet_phach_boi',
      phapBao: 'tu_kim_ho_lo',
    },
    ['thuong'],
  ],
];

test.describe('đồ Huyền cấp', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('mặc cả bộ, xem trang Nhân vật và bảng món; Đa Bảo Các bày đồ Huyền cấp cho người Kim Đan', async ({ page }, info) => {
    test.setTimeout(90_000 * SLOW);
    const errors = await openWorld(page, fullSave());
    for (const [ten, eq, wp] of BO) {
      await mac(page, eq, wp);
      await page.evaluate(() => (window as any).T.openBook('nv'));
      await playFor(page, 400);
      await page.locator('[data-tip="mac:wp"]').hover();
      await expect(page.locator('#tips .s-tip').first()).toContainText('Huyền cấp Cực phẩm');
      await expect(page.locator('#tips .s-tip').first()).toContainText('Nội tại: ');
      await page.screenshot({ path: info.outputPath(`nhan-vat-${ten}.png`) });
      await page.mouse.move(4, 4);
      expect(await bookLayout(page)).toEqual(GOOD_LAYOUT);
      await page.evaluate(() => (window as any).T.closeBook());
    }
    await page.evaluate(() => (window as any).T.openBook('db'));
    await page.locator('[data-do="the"][data-arg="mua"]').click();
    await expect(page.locator('.s-luoi [data-tip^="so:"]')).toHaveCount(28);
    await playFor(page, 300);
    await expect(page.locator('#book')).toContainText('Huyền cấp Hạ phẩm');
    expect(await bookLayout(page)).toEqual(GOOD_LAYOUT);
    await page.screenshot({ path: info.outputPath('da-bao.png') });
    expect(errors).toEqual([]);
  });

  test('nội tại nào cũng vẽ được trên màn', async ({ page }, info) => {
    test.setTimeout(150_000 * SLOW);
    const errors = await openWorld(page, fullSave());
    await page.evaluate(() => {
      const T = (window as any).T;
      T.enterZone('bt_nguyen', null);
      Object.assign(T.game.p, { x: 560, y: 470 });
    });
    await playFor(page, 1200);
    for (const [p, d] of Object.entries(PASSIVES_HUYEN)) {
      const b = Object.keys(GEAR_HUYEN).find((k) => GEAR_HUYEN[k].p == p)!;
      const g = GEAR_HUYEN[b];
      await mac(page, { [g.k == 'vuKhi' ? 'wp' : g.k]: b }, [g.w ?? 'kiem']);
      const net = await page.evaluate((when) => {
        const T = (window as any).T;
        T.setRunning(false);
        const G = T.game;
        for (const k of ['foes', 'shots', 'fx', 'texts', 'seals']) G[k] = [];
        Object.assign(G.p, { x: 560, y: 470, aim: 0, invulnT: 0 });
        const cho = when == 'satThuong' ? 130 : 0;
        for (const [x, y] of [
          [54, 0],
          [80, 24],
          [80, -24],
          [-46, 8],
        ])
          T.spawnFoe(when == 'satThuong' ? 'boss' : 'coc', 560 + x + Math.sign(x) * cho, 470 + y);
        for (let i = 0; i < 12; i++) T.stepGame(1 / 60);
        const truoc = G.fx.length;
        for (let i = 0; i < (when == 'ha' ? 5 : 1); i++) T.noiTai[when](G.foes[0]);
        return G.fx.length - truoc;
      }, d.when);
      expect(net, p).toBeGreaterThan(0);
      for (const n of [14, 16, 22]) {
        await page.evaluate((k) => {
          for (let i = 0; i < k; i++) (window as any).T.stepGame(1 / 60);
        }, n);
        await playFor(page, 90);
        const at = await T<{ x: number; y: number }>(page, 'T.toScreen(T.game.p.x, T.game.p.y)');
        await page.screenshot({
          path: info.outputPath(`nt-${p}-${n}.png`),
          clip: { x: Math.max(0, at.x - 230), y: Math.max(0, at.y - 230), width: 640, height: 400 },
        });
      }
      await page.evaluate(() => (window as any).T.setRunning(true));
    }
    expect(errors).toEqual([]);
  });
});
