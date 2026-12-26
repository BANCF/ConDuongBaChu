// Bài kiểm hình T87 Đợt A: chụp 8 dạng (hai nhịp thường + trọng kích), cầm 8 món Linh cấp, Đa Bảo Các và thẻ món ở 1280x800 và 844x390.
import { expect, test } from '@playwright/test';
import { DANG_BINH, DANG_IDS } from '../../../src/data/dang-binh';
import { GEAR_DANG } from '../../../src/data/trang-bi-dang';
import { bookLayout, fullSave, GOOD_LAYOUT, openWorld, playFor, SLOW, T } from './chung';

const OUT = 'test-results/dang-binh';

const TWO_SCREENS = [
  { name: 'may-tinh', width: 1280, height: 800, touch: false },
  { name: 'dien-thoai-ngang', width: 844, height: 390, touch: true },
] as const;

for (const sc of TWO_SCREENS) {
  test.describe(`Đa Bảo Các và thẻ món dạng binh khí (${sc.name})`, () => {
    test.use({ viewport: { width: sc.width, height: sc.height }, hasTouch: sc.touch, isMobile: sc.touch });

    test('Đa Bảo Các, thẻ món và trang Nhân vật sạch bố cục và hiện tên dạng', async ({ page }, info) => {
      test.setTimeout(90_000 * SLOW);
      const errors = await openWorld(page, fullSave());
      await page.evaluate(() => {
        const T = (window as any).T;
        Object.assign(T.prog, { realm: 8, stage: 1, coin: 5_000_000 });
        T.setBuild({ wp: ['kiem'], root: ['kim', 'loi'], path: ['linh', 'the'] });
        T.prog.gear.eq = { wp: { ...T.makeGear('song_kiem_linh', 3) } };
        T.emit('build');
        T.emit('gear');
        T.openBook('nv');
      });
      await playFor(page, 250);
      await expect(page.locator('#book')).toContainText('Song kiếm');
      expect(await bookLayout(page)).toEqual(GOOD_LAYOUT);
      await page.screenshot({ path: `${OUT}/nv-dang-${sc.name}.png` });

      // Mở thẻ món của ô vũ khí đang mặc
      await page.locator('#book [data-tip="mac:wp"]').click();
      await playFor(page, 200);
      await expect(page.locator('#tips')).toContainText('Dạng: Song kiếm');
      expect(await bookLayout(page)).toEqual(GOOD_LAYOUT);
      await page.screenshot({ path: `${OUT}/the-mon-${sc.name}.png` });

      // Mở Đa Bảo Các -> Mua -> Vũ khí Linh cấp
      await page.evaluate(() => (window as any).T.openBook('db'));
      await page.locator('[data-do="the"][data-arg="mua"]').click();
      await playFor(page, 200);
      await page.locator('[data-do="cap"][data-arg="4"]').click();
      await playFor(page, 250);
      await expect(page.locator('#book')).toContainText('Linh cấp Hạ phẩm');
      expect(await bookLayout(page)).toEqual(GOOD_LAYOUT);
      await page.screenshot({ path: `${OUT}/dabao-dang-${sc.name}.png` });

      expect(errors).toEqual([]);
    });
  });
}

test.describe('8 dạng binh khí: cầm món Linh cấp, hai nhịp thường và trọng kích', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('chụp nhân vật cầm 8 món Linh cấp, hai nhịp đòn thường và trọng kích mỗi dạng', async ({ page }, info) => {
    test.setTimeout(180_000 * SLOW);
    const errors = await openWorld(page, fullSave());
    await page.evaluate(() => {
      const T = (window as any).T;
      T.enterZone('bt_nguyen', null);
      Object.assign(T.game.p, { x: 460, y: 360 });
    });
    await playFor(page, 1800);

    for (const dang of DANG_IDS.filter((d) => `${d}_linh` in GEAR_DANG)) {
      const code = `${dang}_linh`;
      const def = GEAR_DANG[code];
      const w = def.w!;
      const el = def.el;

      // 1. Chụp nhân vật đứng cầm món Linh cấp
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
      await playFor(page, 60);
      const at = await T<{ x: number; y: number }>(page, 'T.toScreen(T.game.p.x, T.game.p.y)');
      const clip = { x: Math.max(0, at.x - 240), y: Math.max(0, at.y - 210), width: 620, height: 400 };
      await page.screenshot({ path: `${OUT}/cam-${dang}.png`, clip });

      // 2. Chụp nhịp 1 và nhịp cuối tại đúng khung hiệu ứng rực nhất của từng dạng
      const framesAt: Record<string, [number, number, number]> = {
        song_kiem: [5, 16, 10],
        trong_kiem: [14, 21, 16],
        phu: [9, 17, 15],
        liem: [8, 11, 11],
        con: [6, 11, 11],
        trao: [4, 9, 10],
        no: [10, 11, 10],
        phien: [8, 12, 12],
      };
      const [f1, fLast, fHeavy] = framesAt[dang] ?? [10, 12, 12];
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

      // 3. Chụp trọng kích bậc 2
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
