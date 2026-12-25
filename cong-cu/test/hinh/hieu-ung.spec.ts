// Bài kiểm trình duyệt T23, T64: hiệu ứng chiêu tô theo linh căn, chế độ Gọn, giới hạn số hình, nút cài đặt. Ảnh ở test-results/.
// Đường vẽ cũ (khung điểm ảnh, dùng khi máy không có WebGL2) và lớp nét cao có bài riêng, cùng một luật.
import { expect, test, type Page } from '@playwright/test';
import { VFX_TONE } from '../../../src/data/vfx';
import { KieuPhanTu } from '../../../src/render/net/loai';
import { BANG_MAU_HE } from '../../../src/render/net/mau';
import { fullSave, playHero, seedHero, playFor } from './chung';

async function openFight(page: Page) {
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

/** Vào trận với vũ khí và linh căn cho trước, xếp quái quanh người cho chiêu nào cũng trúng */
const arrange = (page: Page, w: string, root: string[], lite = false) =>
  page.evaluate(
    ([w, root, lite]) => {
      const T = (window as any).T;
      T.setFxLite(lite);
      T.setBuild({ path: ['linh', 'the', 'hon'], root, wp: [w, w == 'kiem' ? 'dao' : 'kiem'] });
      T.startMode('fight');
      for (let i = 0; i < 180; i++) T.stepGame(1 / 60);
      const p = T.game.p;
      T.game.foes.forEach((e: any, i: number) => {
        const a = i * 1.1;
        e.x = p.x + Math.cos(a) * (40 + i * 6);
        e.y = p.y + Math.sin(a) * (30 + i * 4);
      });
      p.mp = 100;
    },
    [w, root, lite] as [string, string[], boolean],
  );

const cast = (page: Page, slot: number) =>
  page.evaluate((j) => {
    const T = (window as any).T;
    T.game.p.cd = {};
    T.game.p.mp = 100;
    T.seedSeals(T.build.wp[0], 4);
    T.castSlot(j);
  }, slot);

/** Hình hiệu ứng (ảnh vfx.webp, hoặc bản làm nét 'v@' ở chế độ nét thật) đang hiện: tên hiệu ứng và màu tô góc trên */
const vfxShown = (page: Page) =>
  page.evaluate(() => {
    const out: [string, number][] = [];
    for (const o of (window as any).T.scene.children.list) {
      if (o.visible && o.type === 'Image' && /^v@?$/.test(o.texture?.key)) {
        out.push([String(o.frame.name).split('/')[1], o.tintTopLeft]);
      }
    }
    return out;
  });

/** Tắt lớp nét cao để kiểm đường vẽ cũ */
const veCu = (page: Page) => page.evaluate(() => (window as any).T.net.datTatThuCong(true));
const coNetCao = (page: Page) => page.evaluate(() => !!(window as any).T.net.bat());

const hex = (c: string) => parseInt(c.slice(1), 16);
const COLOR: Record<string, string> = VFX_TONE;

test.describe('hiệu ứng chiêu T23', () => {
  for (const [w, root] of [
    ['kiem', ['hoa', 'loi']],
    ['truong', ['bang', 'moc']],
  ] as [string, string[]][]) {
    test(`${w} ${root.join('+')}: vòng phù văn tô đúng màu hai linh căn`, async ({ page }, info) => {
      const errors = await openFight(page);
      await veCu(page);
      await arrange(page, w, root);
      await cast(page, 1);
      await playFor(page, 250);
      const shown = await vfxShown(page);
      const circles = shown.filter((q) => q[0] == 'phu_van').map((q) => q[1]);
      expect(circles).toContain(hex(COLOR[root[0]]));
      expect(circles).toContain(hex(COLOR[root[1]]));
      await page.screenshot({ path: info.outputPath(`hieu-ung-${w}-${root.join('-')}.png`) });
      expect(errors).toEqual([]);
    });

    test(`${w} ${root.join('+')}: trận pháp ở lớp nét cao tô đúng màu hai linh căn`, async ({ page }, info) => {
      const errors = await openFight(page);
      test.skip(!(await coNetCao(page)), 'máy không có WebGL2 bằng GPU thật');
      await arrange(page, w, root);
      await cast(page, 1);
      await playFor(page, 250);
      const mau = await page.evaluate((k) => (window as any).T.net.mauVuaVe(k), KieuPhanTu.TRAN as number);
      for (const el of root) {
        const [r, g, b] = BANG_MAU_HE[el as keyof typeof BANG_MAU_HE].sang.map((v) => Math.round(v * 255));
        expect(mau, el).toContain((r << 16) | (g << 8) | b);
      }
      expect(
        (await vfxShown(page)).filter((q) => q[0] == 'phu_van'),
        'không vẽ chồng vòng cũ',
      ).toEqual([]);
      await page.screenshot({ path: info.outputPath(`net-cao-${w}-${root.join('-')}.png`) });
      expect(errors).toEqual([]);
    });
  }

  test('chiêu liên tục giữa 8 quái: số hình có giới hạn, chế độ Gọn bỏ lớp phụ', async ({ page }) => {
    const errors = await openFight(page);
    await veCu(page);
    const sample = async (lite: boolean) => {
      await arrange(page, 'cung', ['thuy', 'bang'], lite);
      // vẽ lại vài khung cho hình của lượt trước mất hẳn rồi mới đếm
      await playFor(page, 100);
      let most = 0;
      let circles = 0;
      for (let i = 0; i < 12; i++) {
        await cast(page, i % 4);
        await playFor(page, 150);
        const shown = await vfxShown(page);
        most = Math.max(most, shown.length);
        circles += shown.filter((q) => q[0] == 'phu_van').length;
      }
      return { most, circles };
    };
    const full = await sample(false);
    const lite = await sample(true);
    expect(full.most).toBeGreaterThan(0);
    expect(full.most).toBeLessThan(80);
    expect(full.circles).toBeGreaterThan(0);
    expect(lite.circles).toBe(0);
    expect(errors).toEqual([]);
  });

  test('lớp nét cao: chiêu liên tục giữa 8 quái có trần số phần tử, chế độ Gọn tắt hẳn lớp', async ({ page }) => {
    const errors = await openFight(page);
    test.skip(!(await coNetCao(page)), 'máy không có WebGL2 bằng GPU thật');
    const sample = async (lite: boolean) => {
      await arrange(page, 'cung', ['thuy', 'bang'], lite);
      await playFor(page, 100);
      let most = 0;
      for (let i = 0; i < 12; i++) {
        await cast(page, i % 4);
        await playFor(page, 150);
        most = Math.max(most, await page.evaluate(() => (window as any).T.net.thongKe().tongPhanTu));
      }
      return most;
    };
    const full = await sample(false);
    expect(full).toBeGreaterThan(0);
    expect(full).toBeLessThan(700);
    await sample(true);
    expect(await coNetCao(page)).toBe(false);
    expect(await page.locator('#hd').evaluate((c) => getComputedStyle(c).display)).toBe('none');
    expect(errors).toEqual([]);
  });

  test('nút Hiệu ứng chiêu đổi Đầy đủ và Gọn, tải lại vẫn nhớ', async ({ page }) => {
    const errors = await openFight(page);
    await page.keyboard.press('Escape');
    const b = page.locator('#optFx');
    await expect(b).toHaveText('Đầy đủ');
    await b.click();
    await expect(b).toHaveText('Gọn');
    await expect(b).toHaveAttribute('aria-pressed', 'false');
    expect(await page.evaluate(() => (window as any).T.fxLite)).toBe(true);
    expect(await page.evaluate(() => localStorage.getItem('lkk.hieuUng'))).toBe('gon');
    await page.reload();
    await page.waitForFunction('window.T');
    expect(await page.evaluate(() => (window as any).T.fxLite)).toBe(true);
    expect(errors).toEqual([]);
  });
});
