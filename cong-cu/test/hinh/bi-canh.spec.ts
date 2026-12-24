// Bài kiểm trình duyệt T28: Bí Cảnh Môn ở Tuyết Nguyên, vào Băng Tinh Quật, dòng trạng thái, đợt quái, ba cỡ màn hình.
import { expect, test, type Page } from '@playwright/test';
import { fullSave, playHero, seedHero, playFor, SLOW } from './chung';

const SCREENS = [
  { name: 'may-tinh', width: 1280, height: 800, touch: false },
  { name: 'dien-thoai-ngang', width: 844, height: 390, touch: true },
  { name: 'dien-thoai-doc', width: 390, height: 844, touch: true },
];

async function openWorld(page: Page) {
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

async function goZone(page: Page, zone: string, gate: string) {
  await page.evaluate(([z, g]) => (window as any).T.enterZone(z, g), [zone, gate]);
  await page.waitForFunction((z) => (window as any).T.world.zone.id === z && !(window as any).T.game.travel?.loading, zone);
  await playFor(page, 300);
}

const overlaps = (page: Page, selector: string) =>
  page.evaluate((sel) => {
    const boxes = [...document.querySelectorAll(sel)]
      .map((e) => ({ id: e.id || e.className, r: e.getBoundingClientRect() }))
      .filter((b) => b.r.width);
    const bad: string[] = [];
    boxes.forEach((a, i) =>
      boxes.slice(i + 1).forEach((b) => {
        const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
        const h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
        if (w > 4 && h > 4) bad.push(`${a.id} đè ${b.id}`);
      }),
    );
    return bad;
  }, selector);

for (const s of SCREENS) {
  test.describe(`bí cảnh ${s.name}`, () => {
    test.use({ viewport: { width: s.width, height: s.height }, hasTouch: s.touch, isMobile: s.touch });

    test('Bí Cảnh Môn, vào Băng Tinh Quật mất 1 lệnh, dòng trạng thái không đè nút', async ({ page }, info) => {
      const errors = await openWorld(page);
      await page.evaluate(() => {
        const p = (window as any).T.prog;
        p.stage = 2;
        p.lenh = { tuyet: 1 };
      });
      await goZone(page, 'bt_nguyen', 'bc_bang_tinh');
      await page.screenshot({ path: info.outputPath('bi-canh-mon.png') });
      await goZone(page, 'bc_bang_tinh', 'ra');
      expect(await page.evaluate(() => (window as any).T.prog.lenh.tuyet)).toBe(0);
      const bar = page.locator('#secretBar');
      await expect(bar).toBeVisible();
      await expect(bar).toContainText('Băng Tinh Quật');
      await expect(bar).toContainText('Đợt 1 / 3', { timeout: 4000 * SLOW });
      const r = (await bar.boundingBox())!;
      expect(r.x).toBeGreaterThanOrEqual(0);
      expect(r.x + r.width).toBeLessThanOrEqual(s.width);
      expect(await overlaps(page, '#secretBar, #top button, #bars, #minimapBox, .sk')).toEqual([]);
      await playFor(page, 800);
      await page.screenshot({ path: info.outputPath('bi-canh-dot-1.png') });
      expect(errors).toEqual([]);
    });
  });
}

/** Sáu nơi còn lại (T28): vào từng nơi, chụp lúc luật riêng đang diễn và lúc trùm đang đánh */
const PLACES: { id: string; kind: string; name: string }[] = [
  { id: 'bc_van_dang', kind: 'truc', name: 'Vạn Đằng Mê Lộ' },
  { id: 'bc_huyet_nguyet', kind: 'truc', name: 'Huyết Nguyệt Lâm' },
  { id: 'bc_sa_tang', kind: 'viem', name: 'Sa Táng Địa Cung' },
  { id: 'bc_hoa_linh', kind: 'viem', name: 'Hỏa Linh Hạp' },
  { id: 'bc_than_lau', kind: 'dao', name: 'Thận Lâu Hải Cung' },
  { id: 'bc_cu_kinh', kind: 'dao', name: 'Cự Kình Cốt Động' },
];

test.describe('sáu bí cảnh', () => {
  test.use({ viewport: { width: 1280, height: 800 } });
  for (const b of PLACES) {
    test(`${b.name}: vào được, luật riêng hiện ra, trùm ra sân`, async ({ page }, info) => {
      test.setTimeout(90000 * SLOW);
      const errors = await openWorld(page);
      await page.evaluate((k) => {
        const p = (window as any).T.prog;
        p.stage = 4;
        p.lenh = { [k]: 1 };
      }, b.kind);
      await goZone(page, b.id, 'ra');
      const bar = page.locator('#secretBar');
      await expect(bar).toContainText(b.name);
      // giữ máu đầy để đứng chụp
      await page.evaluate(() => {
        const T = (window as any).T;
        setInterval(() => (T.game.p.hp = T.game.p.max), 60);
      });
      await playFor(page, 5200);
      await page.screenshot({ path: info.outputPath(`${b.id}-luat.png`) });
      if (b.id === 'bc_huyet_nguyet') {
        await page.evaluate(() => ((window as any).T.secretRun().t = 40));
        await playFor(page, 6000);
        await page.screenshot({ path: info.outputPath(`${b.id}-trang.png`) });
        expect(errors).toEqual([]);
        return;
      }
      // dọn nhanh từng đợt tới khi trùm ra
      await page.waitForFunction(
        () => {
          const T = (window as any).T;
          const r = T.secretRun();
          const l = r.def.luat;
          if (r.phase === 'tru') return true;
          T.game.foes.forEach((e: any) => e.secret && (e.dead = true));
          if (l?.k === 'qua') {
            const k = r.qua.findIndex((v: boolean) => !v);
            T.game.p.x = k >= 0 ? l.at[k][0] : l.san.x;
            T.game.p.y = k >= 0 ? l.at[k][1] : l.san.y + 70;
          }
          return false;
        },
        undefined,
        { timeout: 45000 * SLOW, polling: 250 },
      );
      await page.evaluate(() => {
        const T = (window as any).T;
        const e = T.game.foes.find((f: any) => f.loai === T.secretRun().def.boss.loai && !f.dead);
        T.game.p.x = e.x + 10;
        T.game.p.y = e.y + 92;
      });
      for (const n of [1, 2, 3]) {
        await playFor(page, 2600);
        await page.screenshot({ path: info.outputPath(`${b.id}-trum-${n}.png`) });
      }
      await expect(bar).toHaveClass(/trum/);
      expect(await overlaps(page, '#secretBar, #top button, #bars, #minimapBox, .sk')).toEqual([]);
      expect(errors).toEqual([]);
    });
  }
});
