// Bài kiểm hình T56 đợt 1 (docs/63): Đa Bảo Các có thẻ cấp Địa/Thiên/Linh ở ba cỡ màn và chụp 12 nội tại tiêu biểu đang chạy.
import { expect, test, type Page } from '@playwright/test';
import { PASSIVES } from '../../../src/data/trang-bi';
import { GEAR_DIA } from '../../../src/data/trang-bi-dia';
import { GEAR_LINH } from '../../../src/data/trang-bi-linh';
import { GEAR_THIEN } from '../../../src/data/trang-bi-thien';
import { bookLayout, fullSave, GOOD_LAYOUT, openWorld, playFor, SLOW, T } from './chung';

const THREE_SCREENS = [
  { name: 'may-tinh', width: 1280, height: 800, touch: false },
  { name: 'laptop-thap', width: 1280, height: 720, touch: false },
  { name: 'dien-thoai-ngang', width: 844, height: 390, touch: true },
] as const;

for (const sc of THREE_SCREENS) {
  test.describe(`Đa Bảo Các thẻ cấp (${sc.name})`, () => {
    test.use({ viewport: { width: sc.width, height: sc.height }, hasTouch: sc.touch, isMobile: sc.touch });

    test('hàng thẻ cấp Địa, Thiên, Linh đủ cỡ bấm và hiện dòng vượt cảnh giới', async ({ page }, info) => {
      test.setTimeout(90_000 * SLOW);
      const errors = await openWorld(page, fullSave());
      await page.evaluate(() => {
        const T = (window as any).T;
        T.prog.coin = 5_000_000;
        T.openBook('db');
      });
      await page.locator('[data-do="the"][data-arg="mua"]').click();
      await playFor(page, 250);

      for (const [capIdx, label] of [
        [2, 'Địa'],
        [3, 'Thiên'],
        [4, 'Linh'],
      ] as const) {
        const tabBtn = page.locator(`[data-do="cap"][data-arg="${capIdx}"]`);
        await expect(tabBtn).toBeVisible();
        const metrics = await tabBtn.evaluate((el) => {
          const r = el.getBoundingClientRect();
          const nho = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--chu-nho')) || 13;
          return { h: r.height, fs: parseFloat(getComputedStyle(el).fontSize), nho };
        });
        expect(metrics.h, `nút cấp ${label}`).toBeGreaterThanOrEqual(44);
        expect(metrics.fs, `chữ cấp ${label}`).toBeGreaterThanOrEqual(metrics.nho);

        await tabBtn.click();
        await playFor(page, 250);
        await expect(page.locator('#book')).toContainText(`${label} cấp Hạ phẩm`);
        await expect(page.locator('#book')).toContainText('Vượt cảnh giới: hiện phát huy');
        await page.screenshot({ path: info.outputPath(`dabao-${sc.name}-cap-${capIdx}.png`) });
      }
      expect(await bookLayout(page)).toEqual(GOOD_LAYOUT);
      expect(errors).toEqual([]);
    });
  });
}

const ALL_GEAR = { ...GEAR_DIA, ...GEAR_THIEN, ...GEAR_LINH };
/** 12 nội tại tiêu biểu phủ cả 3 cấp Địa/Thiên/Linh, nhiều khuôn và nhiều dáng vật vẽ */
const MAU_12 = [
  'giao_uyen_kiem',
  'dia_sat_thuong',
  'tran_ma_dinh',
  'pha_quan_kiem',
  'thai_am_kiem',
  'loi_dinh_kich',
  'thong_thien_thap',
  'tran_thien_ty',
  'kho_vinh_kiem',
  'phe_hon_dao',
  'cuu_long_thuong',
  'nhiep_phach_phien',
] as const;

test.describe('12 nội tại tiêu biểu Địa, Thiên, Linh cấp', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('chụp 12 nội tại đang chạy rõ hình, không lỗi trang', async ({ page }, info) => {
    test.setTimeout(150_000 * SLOW);
    const errors = await openWorld(page, fullSave());
    await page.evaluate(() => {
      const T = (window as any).T;
      T.enterZone('bt_nguyen', null);
      Object.assign(T.game.p, { x: 560, y: 470 });
    });
    await playFor(page, 1000);

    for (const b of MAU_12) {
      const g = ALL_GEAR[b];
      const def = PASSIVES[g.p];
      const slot = g.k === 'vuKhi' ? 'wp' : g.k;
      const fxAdded = await page.evaluate(
        ([code, sl, wp, when]) => {
          const T = (window as any).T;
          T.setRunning(false);
          Object.assign(T.prog, { realm: 8, stage: 1, coin: 1_000_000 });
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
          const before = G.fx.length;
          T.noiTai[when](G.foes[0]);
          const steps = code === 'cuu_long_thuong' || code === 'giao_uyen_kiem' ? 9 : 16;
          for (let i = 0; i < steps; i++) T.stepGame(1 / 60);
          return G.fx.length - before;
        },
        [b, slot, g.w ?? 'kiem', def.when] as [string, string, string, string],
      );
      expect(fxAdded, b).toBeGreaterThan(0);
      await playFor(page, 80);
      const at = await T<{ x: number; y: number }>(page, 'T.toScreen(T.game.p.x, T.game.p.y)');
      await page.screenshot({
        path: info.outputPath(`nt-cap-${g.p}.png`),
        clip: { x: Math.max(0, at.x - 240), y: Math.max(0, at.y - 220), width: 640, height: 420 },
      });
      await page.evaluate(() => (window as any).T.setRunning(true));
    }
    expect(errors).toEqual([]);
  });
});
