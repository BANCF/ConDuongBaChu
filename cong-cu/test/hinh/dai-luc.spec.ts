// Bài kiểm trình duyệt T24 (docs/40): mỗi đại lục vào được mọi khu, thẻ Thế giới đọc được trên ba cỡ màn, truyền tống chạy.
import { expect, test, type Page } from '@playwright/test';
import { SCREENS, T, fullSave, openWorld } from './chung';

const LANDS = [
  {
    reg: 'truc',
    home: 'un_trai',
    far: 'un_moc',
    zones: ['un_trai', 'un_truc', 'un_moc', 'un_dam', 'un_chieu'],
    beast: 'thuong_long',
  },
  {
    reg: 'viem',
    home: 'hs_tran',
    far: 'hs_thanh',
    zones: ['hs_tran', 'hs_coc', 'hs_thanh', 'hs_dai', 'hs_thach'],
    beast: 'chu_tuoc',
  },
  {
    reg: 'dao',
    home: 'hc_thon',
    far: 'hc_loan',
    zones: ['hc_thon', 'hc_van', 'hc_loan', 'hc_tieu', 'hc_dao'],
    beast: 'huyen_vu',
  },
];

const heroOf = (reg: string, home: string) =>
  fullSave({
    build: { reg, org: 'tien', path: ['linh'], root: ['hoa', 'loi'], wp: ['kiem', 'truong'] },
    progress: { realm: 1, stage: 3, exp: 0, failStreak: 0 },
    world: { zone: home, x: 640, y: 555 },
  });

/** Tới khu và chờ nền nạp xong; đứng ở điểm vào của khu */
async function goZone(page: Page, zone: string) {
  await page.evaluate((z) => (window as any).T.enterZone(z, null), zone);
  await page.waitForFunction((z) => (window as any).T.world.zone.id === z && !(window as any).T.game.travel?.loading, zone);
  // chờ màn sáng hẳn rồi mới chụp
  await page.waitForFunction(() => document.querySelector<HTMLElement>('#fade')?.hidden !== false);
  await page.waitForTimeout(300);
}

/** Đặt nhân vật vào giữa Truyền Tống Trận của khu đang đứng */
const toTran = (page: Page) =>
  page.evaluate(() => {
    const G = (window as any).T;
    const s = G.world.zone.spots.find((q: any) => q.id === 'tran');
    G.game.p.x = s.x;
    G.game.p.y = s.y + 4;
    for (let i = 0; i < 12; i++) G.stepGame(1 / 60);
  });

for (const land of LANDS) {
  test.describe(`đại lục ${land.reg}`, () => {
    test('nhân vật chọn đại lục này bắt đầu ở khu một; mọi khu vào được, nền nạp tối đa hai, không lỗi trang', async ({
      page,
    }, info) => {
      test.setTimeout(120000);
      const errors = await openWorld(page, heroOf(land.reg, land.home));
      expect(await T<string>(page, 'T.world.zone.id')).toBe(land.home);
      for (const z of land.zones) {
        await goZone(page, z);
        expect(await T<number>(page, 'T.info().groundKeys.length'), z).toBeLessThanOrEqual(2);
        expect(await T<number>(page, 'T.world.props.length'), z).toBeGreaterThan(80);
        await page.screenshot({ path: info.outputPath(`${z}.png`) });
      }
      expect(errors).toEqual([]);
    });

    for (const s of SCREENS.filter((q) => q.name !== 'laptop-thap')) {
      test.describe(s.name, () => {
        test.use({ viewport: { width: s.width, height: s.height }, hasTouch: s.touch, isMobile: s.touch });

        test('đứng trong trận mở thẻ Thế giới, chọn trận kia rồi dịch chuyển; nút đủ to, chữ không tràn', async ({
          page,
        }, info) => {
          test.setTimeout(90000);
          const errors = await openWorld(page, heroOf(land.reg, land.home));
          await goZone(page, land.far);
          await toTran(page);
          await goZone(page, land.home);
          await toTran(page);
          await page.locator('#bTalk').click({ timeout: 15000 });
          await expect(page.locator('#worldMap')).toBeVisible();
          await expect(page.locator('#bMapWorld')).toHaveAttribute('aria-selected', 'true');
          await page.locator(`.tg-khu[data-khu="${land.far}"]`).click();
          const go = page.locator('#bTruyenTong');
          await expect(go).toBeEnabled();
          await page.waitForTimeout(150);
          await page.screenshot({ path: info.outputPath(`the-gioi-${s.name}.png`) });
          const bad = await page.evaluate(() => {
            const out: string[] = [];
            const W = innerWidth;
            const H = innerHeight;
            for (const e of document.querySelectorAll<HTMLElement>('#bigMap button')) {
              const r = e.getBoundingClientRect();
              if (!r.width) continue;
              if (r.width < 43.5 || r.height < 43.5)
                out.push(`nhỏ ${e.id || e.dataset.khu} ${Math.round(r.width)}×${Math.round(r.height)}`);
              if (r.left < -1 || r.right > W + 1 || r.top < -1) out.push(`tràn ${e.id || e.dataset.khu}`);
            }
            const b = document.querySelector('#bTruyenTong')!.getBoundingClientRect();
            if (b.bottom > H + 1) out.push('nút dịch chuyển nằm dưới màn hình');
            return out;
          });
          expect(bad).toEqual([]);
          await go.click();
          await page.waitForFunction(
            (z) => (window as any).T.world.zone.id === z && !(window as any).T.game.travel?.loading,
            land.far,
          );
          await expect(page.locator('#worldMap')).toBeHidden();
          await page.locator('#game').press('m');
          expect(errors).toEqual([]);
        });
      });
    }

    test('linh thú trấn giữ: có thanh máu, ra đòn báo vùng đỏ trước', async ({ page }, info) => {
      const errors = await openWorld(page, heroOf(land.reg, land.home));
      const zone = land.zones[3];
      await goZone(page, zone);
      const seen = await page.evaluate((id) => {
        const G = (window as any).T;
        const b = G.game.foes.find((e: any) => e.loai === id);
        let zones = 0;
        for (let i = 0; i < 900 && !zones; i++) {
          G.game.p.invulnT = 9;
          G.game.p.x = b.x + 30;
          G.game.p.y = b.y + 46;
          G.stepGame(1 / 60);
          zones = G.game.dangerZones?.length ?? 0;
        }
        return { zones, name: b.name };
      }, land.beast);
      expect(seen.zones).toBeGreaterThan(0);
      await expect(page.locator('#boss')).toBeVisible();
      await page.screenshot({ path: info.outputPath(`${land.beast}.png`) });
      expect(errors).toEqual([]);
    });
  });
}
