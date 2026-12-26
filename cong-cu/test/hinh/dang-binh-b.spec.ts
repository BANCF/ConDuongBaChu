// Bài kiểm hình T87 Đợt B: chụp 8 dạng Đợt B (cầm món Linh cấp, hai nhịp thường, trọng kích), kiểm lại Phủ bay nét cao & Liêm nhịp cuối, Đa Bảo Các và thẻ món ở 1280x800 và 844x390.
import { expect, test } from '@playwright/test';
import { DANG_BINH, DANG_IDS_B } from '../../../src/data/dang-binh';
import { GEAR_DANG } from '../../../src/data/trang-bi-dang';
import { GEAR_DANG_B } from '../../../src/data/trang-bi-dang-b';
import { bookLayout, fullSave, GOOD_LAYOUT, openWorld, playFor, SLOW, T } from './chung';

const OUT = 'test-results/dang-binh-b';

const TWO_SCREENS = [
  { name: 'may-tinh', width: 1280, height: 800, touch: false },
  { name: 'dien-thoai-ngang', width: 844, height: 390, touch: true },
] as const;

for (const sc of TWO_SCREENS) {
  test.describe(`Đa Bảo Các và thẻ món Đợt B (${sc.name})`, () => {
    test.use({ viewport: { width: sc.width, height: sc.height }, hasTouch: sc.touch, isMobile: sc.touch });

    test('Đa Bảo Các, thẻ món và trang Nhân vật sạch bố cục và hiện tên dạng Đợt B', async ({ page }) => {
      test.setTimeout(90_000 * SLOW);
      const errors = await openWorld(page, fullSave());
      await page.evaluate(() => {
        const T = (window as any).T;
        Object.assign(T.prog, { realm: 8, stage: 1, coin: 5_000_000 });
        T.setBuild({ wp: ['truong'], root: ['moc', 'tho'], path: ['linh', 'the'] });
        T.prog.gear.eq = { wp: { ...T.makeGear('cam_linh', 3) } };
        T.emit('build');
        T.emit('gear');
        T.openBook('nv');
      });
      await playFor(page, 250);
      await expect(page.locator('#book')).toContainText('Cầm');
      expect(await bookLayout(page)).toEqual(GOOD_LAYOUT);
      await page.screenshot({ path: `${OUT}/nv-dang-b-${sc.name}.png` });

      await page.locator('#book [data-tip="mac:wp"]').click();
      await playFor(page, 200);
      await expect(page.locator('#tips')).toContainText('Dạng: Cầm');
      expect(await bookLayout(page)).toEqual(GOOD_LAYOUT);
      await page.screenshot({ path: `${OUT}/the-mon-b-${sc.name}.png` });

      await page.evaluate(() => (window as any).T.openBook('db'));
      await page.locator('[data-do="the"][data-arg="mua"]').click();
      await playFor(page, 200);
      await page.locator('[data-do="cap"][data-arg="4"]').click();
      await playFor(page, 250);
      await expect(page.locator('#book')).toContainText('Linh cấp Hạ phẩm');
      expect(await bookLayout(page)).toEqual(GOOD_LAYOUT);
      await page.screenshot({ path: `${OUT}/dabao-dang-b-${sc.name}.png` });

      expect(errors).toEqual([]);
    });
  });
}

test.describe('8 dạng Đợt B + kiểm sửa Phủ & Liêm Đợt A', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('chụp cầm 8 món Linh cấp Đợt B, hai nhịp thường, trọng kích và kiểm sửa Phủ/Liêm', async ({ page }) => {
    test.setTimeout(200_000 * SLOW);
    const errors = await openWorld(page, fullSave());
    await page.evaluate(() => {
      const T = (window as any).T;
      T.enterZone('bt_nguyen', null);
      Object.assign(T.game.p, { x: 460, y: 360 });
    });
    await playFor(page, 1800);

    // 1. Chụp lại Phủ nhịp cuối (rìu bay hình nét cao) và Liêm nhịp cuối (bỏ mảng xanh phẳng dưới đất)
    for (const [dangA, stepIdx, nFr] of [
      ['phu', 2, 17],
      ['liem', 3, 12],
    ] as const) {
      const code = `${dangA}_linh`;
      const def = GEAR_DANG[code];
      await page.evaluate(
        ([b, wp, elem, st, fr]) => {
          const T = (window as any).T;
          T.setRunning(false);
          Object.assign(T.prog, { realm: 8, stage: 1 });
          T.setBuild({ wp: [wp], root: [elem, 'loi'], path: ['linh', 'the'] });
          T.prog.gear.eq = { wp: { ...T.makeGear(b, 3), el: elem } };
          T.emit('build');
          T.emit('gear');
          const G = T.game;
          for (const k of ['foes', 'shots', 'fx', 'texts', 'seals']) G[k] = [];
          Object.assign(G.p, { x: 460, y: 360, aim: 0, step: 0, attackT: 0, heavyT: 0, swing: null, dash: null });
          for (const [dx, dy] of [
            [44, 0],
            [74, 18],
            [74, -18],
            [-40, 0],
          ]) {
            const e = T.spawnFoe('coc', 460 + dx, 360 + dy);
            e.hp = e.max = 1e9;
          }
          // Đánh 1 nhịp để đồng bộ lastDang rồi nhảy sang nhịp cuối
          T.heroAttack();
          G.fx = [];
          G.shots = [];
          Object.assign(G.p, { x: 460, y: 360, aim: 0, step: st, comboWeapon: wp, last: G.t + 1, attackT: 0 });
          T.heroAttack();
          for (let i = 0; i < fr; i++) T.stepGame(1 / 60);
        },
        [code, def.w!, def.el, stepIdx, nFr] as [string, string, string, number, number],
      );
      await playFor(page, 40);
      const at = await T<{ x: number; y: number }>(page, 'T.toScreen(T.game.p.x, T.game.p.y)');
      const clip = { x: Math.max(0, at.x - 240), y: Math.max(0, at.y - 210), width: 620, height: 400 };
      await page.screenshot({ path: `${OUT}/sua-${dangA}-nhipcuoi.png`, clip });
    }

    // 2. Chụp 8 dạng Đợt B: cầm Linh cấp, nhịp 1, nhịp cuối và trọng kích
    const framesAt: Record<string, [number, number, number]> = {
      nhuyen_kiem: [6, 10, 10],
      loan_dao: [8, 12, 10],
      kich: [8, 13, 12],
      dinh_ba: [6, 14, 12],
      hoan: [10, 12, 12],
      phi_dao: [4, 6, 16],
      cam: [8, 12, 12],
      phat_tran: [8, 12, 10],
    };

    for (const dang of DANG_IDS_B) {
      const code = `${dang}_linh`;
      const def = GEAR_DANG_B[code];
      const w = def.w!;
      const el = def.el;

      await page.evaluate(
        ([b, wp, elem]) => {
          const T = (window as any).T;
          T.setRunning(false);
          Object.assign(T.prog, { realm: 8, stage: 1 });
          T.setBuild({ wp: [wp], root: [elem, 'loi'], path: ['linh', 'the'] });
          T.prog.gear.eq = { wp: { ...T.makeGear(b, 3), el: elem } };
          T.emit('build');
          T.emit('gear');
          const G = T.game;
          for (const k of ['foes', 'shots', 'fx', 'texts', 'seals']) G[k] = [];
          Object.assign(G.p, { x: 460, y: 360, aim: 0, step: 0, attackT: 0, heavyT: 0, swing: null, dash: null });
          for (const [dx, dy] of [
            [44, 0],
            [74, 18],
            [74, -18],
            [-40, 0],
          ]) {
            const e = T.spawnFoe('coc', 460 + dx, 360 + dy);
            e.hp = e.max = 1e9;
          }
          for (let i = 0; i < 6; i++) T.stepGame(1 / 60);
          G.fx = [];
        },
        [code, w, el] as [string, string, string],
      );
      await playFor(page, 40);
      const at = await T<{ x: number; y: number }>(page, 'T.toScreen(T.game.p.x, T.game.p.y)');
      const clip = { x: Math.max(0, at.x - 240), y: Math.max(0, at.y - 210), width: 620, height: 400 };
      await page.screenshot({ path: `${OUT}/cam-${dang}.png`, clip });

      const [f1, fLast, fHeavy] = framesAt[dang] ?? [8, 12, 12];
      const lastStep = DANG_BINH[dang].buoc.length - 1;
      for (const [label, st, fr] of [
        ['nhip1', 0, f1],
        ['nhipcuoi', lastStep, fLast],
      ] as const) {
        await page.evaluate(
          ([stepIdx, wp, nFr]) => {
            const T = (window as any).T;
            const G = T.game;
            G.fx = [];
            G.shots = [];
            Object.assign(G.p, { x: 460, y: 360, aim: 0, step: stepIdx, comboWeapon: wp, last: G.t + 1, attackT: 0 });
            T.heroAttack();
            for (let i = 0; i < nFr; i++) T.stepGame(1 / 60);
          },
          [st, w, fr] as [number, string, number],
        );
        await playFor(page, 30);
        await page.screenshot({ path: `${OUT}/don-${dang}-${label}.png`, clip });
      }

      await page.evaluate((nFr) => {
        const T = (window as any).T;
        const G = T.game;
        G.fx = [];
        G.shots = [];
        Object.assign(G.p, { x: 460, y: 360, aim: 0, attackT: 0, heavyT: 0 });
        T.releaseHeavy(2, 0, G.foes[0]);
        for (let i = 0; i < nFr; i++) T.stepGame(1 / 60);
      }, fHeavy);
      await playFor(page, 30);
      await page.screenshot({ path: `${OUT}/trong-${dang}.png`, clip });
    }
    await page.evaluate(() => (window as any).T.setRunning(true));
    expect(errors).toEqual([]);
  });
});
