// T33 (docs/39): mọi thần thông và vũ kỹ mới vẽ được trên máy thật, chụp lại để xem; mua sách rồi lắp vào là dùng được.
import { expect, test, type Page } from '@playwright/test';
import { fullSave, openWorld, playFor, SLOW, keoTha } from './chung';
import { ARTS } from '../../../src/data/cong-phap';
import { SKILLS } from '../../../src/data/skills';

const T = (page: Page, code: string) => page.evaluate(`((T) => (${code}))(window.T)`);

/** Đứng giữa Tuyết Nguyên với năm cọc quanh mình, dừng đồng hồ để tự đẩy từng bước */
const stage = (page: Page, w = 'kiem') =>
  page.evaluate((wp) => {
    const T = (window as any).T;
    T.setBuild({ path: ['linh', 'the', 'hon'], root: ['hoa', 'bang', 'loi'], wp: [wp, wp == 'dao' ? 'kiem' : 'dao'] });
    T.prog.mastery = { [wp]: 900 };
    T.game.p.weaponIdx = 0;
    T.setRunning(false);
    const g = T.game;
    g.foes = [];
    g.shots = [];
    g.fx = [];
    g.texts = [];
    g.seals = [];
    g.p.x = 560;
    g.p.y = 470;
    g.p.aim = 0;
    for (const [x, y] of [
      [62, 0],
      [84, 24],
      [84, -24],
      [106, 4],
      [-46, 8],
    ])
      T.spawnFoe('coc', 560 + x, 470 + y);
    for (let i = 0; i < 30; i++) T.stepGame(1 / 60);
  }, w);

/** Ra Tuyết Nguyên, chờ khung hình bắt kịp nhân vật rồi mới dừng đồng hồ */
async function field(page: Page) {
  await page.evaluate(() => {
    const T = (window as any).T;
    T.enterZone('bt_nguyen', null);
    T.game.p.x = 560;
    T.game.p.y = 470;
  });
  await playFor(page, 1500);
}

/** Đẩy n bước rồi chụp vùng quanh nhân vật */
async function snap(page: Page, steps: number, path: string) {
  await page.evaluate((n) => {
    for (let i = 0; i < n; i++) (window as any).T.stepGame(1 / 60);
  }, steps);
  await playFor(page, 120);
  const at = (await T(page, 'T.toScreen(T.game.p.x, T.game.p.y)')) as { x: number; y: number };
  await page.screenshot({ path, clip: { x: Math.max(0, at.x - 230), y: Math.max(0, at.y - 230), width: 640, height: 400 } });
}

test.describe('thần thông và vũ kỹ mới', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  // chia ba phần cho kịp giờ, từ T86 đã có hơn bốn mươi công pháp
  for (const phan of [0, 1, 2])
    test(`mọi thần thông đều vẽ được, có ô báo hồi trên màn chơi, phần ${phan + 1}`, async ({ page }, info) => {
      test.setTimeout(150_000 * SLOW);
      const errors = await openWorld(page);
      await field(page);
      const ids = (await T(page, 'Object.keys(T.POWERS)')) as string[];
      expect(ids.sort()).toEqual(Object.keys(ARTS).sort());
      for (const id of ids.filter((_, i) => i % 3 == phan)) {
        await stage(page);
        await page.evaluate((k) => {
          const T = (window as any).T;
          T.prog.arts.known = { [k]: { t: 1, x: 0 } };
          T.prog.arts.chu = k;
          T.prog.arts.phu = [null, null];
          for (let i = 0; i < 20; i++) T.stepGame(1 / 60);
          const s = T.powerState();
          s.ready = {};
          const d = T.POWERS[k];
          const e = T.game.foes[0];
          T.game.p.hp = T.game.p.max * 0.5;
          s.n[k] = (d.every ?? 1) - 1;
          if (d.when != 'nhip')
            T.firePowers(
              d.when,
              d.when == 'ha' ? { x: e.x, y: e.y, a: 0 } : { e, x: d.when == 'luot' ? 560 : e.x, y: 470, a: 0 },
            );
        }, id);
        await expect(page.locator('#than span')).toHaveCount(1);
        await snap(page, 16, info.outputPath(`tt-${id}-1.png`));
        await snap(page, 14, info.outputPath(`tt-${id}-2.png`));
        if (ARTS[id].g >= 4) await snap(page, 18, info.outputPath(`tt-${id}-3.png`));
      }
      expect(errors).toEqual([]);
    });

  for (const w of ['kiem', 'dao', 'thuong', 'quyen', 'cung', 'truong'])
    test(`vũ kỹ mới của ${w} vẽ được`, async ({ page }, info) => {
      test.setTimeout(240_000 * SLOW);
      const errors = await openWorld(page);
      await field(page);
      const list = (await T(
        page,
        `Object.keys(T.SKILLS).filter((k) => T.SKILLS[k].g !== undefined && !T.SKILLS[k].mon && (k.startsWith('${w}_') || ('${w}' == 'kiem' && k.startsWith('chung_'))))`,
      )) as string[];
      // T56 đợt 2: thêm bốn quyển mỗi loại vũ khí và ba quyển chung; T91: mỗi loại đủ 17, kệ kiếm chụp luôn 13 quyển chung
      expect(list.length).toBe(w == 'kiem' ? 30 : 17);
      for (const k of list) {
        await stage(page, w);
        await page.evaluate((id) => {
          const T = (window as any).T;
          T.castNow(id, T.game.foes[0]);
        }, k);
        await snap(page, 20, info.outputPath(`vk-${k}-1.png`));
        await snap(page, 22, info.outputPath(`vk-${k}-2.png`));
        await snap(page, 24, info.outputPath(`vk-${k}-3.png`));
        // chiêu Huyền cấp diễn lâu hơn
        if (SKILLS[k].g! >= 4) await snap(page, 24, info.outputPath(`vk-${k}-4.png`));
      }
      expect(errors).toEqual([]);
    });

  test('mua vũ kỹ ở Tàng Kinh Các, kéo vào ô nối, hàng nút đổi theo và ra chiêu', async ({ page }, info) => {
    // Lưỡng Nghi Kiếm Trận cần Luyện Khí Trung kỳ mới chép được (T85)
    const errors = await openWorld(page, fullSave({ progress: { realm: 1, stage: 2, exp: 0, failStreak: 0 } }));
    await page.evaluate(() => {
      const T = (window as any).T;
      T.addCoin(50000);
      T.gainMastery('kiem', 900);
      T.openBook('tk');
    });
    await page.locator('.s-ke [data-tip="cp:than_loi"]').click();
    await expect(page.locator('.s-xem')).toContainText('Thần thông: Thần Lôi Thiên Phạt');
    await playFor(page, 300);
    await page.screenshot({ path: info.outputPath('tang-kinh-cong-phap.png') });
    await page.locator('[data-do="ke"][data-arg="book"]').click();
    await page.locator('.s-ke [data-tip="sk:kiem_tran"]').click();
    await playFor(page, 300);
    await page.screenshot({ path: info.outputPath('tang-kinh-vu-ky.png') });
    await page.locator('[data-do="chep"]').click();
    await expect(page.locator('[data-do="chep"]')).toHaveText('Đã học');
    await page.evaluate(() => (window as any).T.closeBook());
    await expect(page.locator('#goal')).toContainText('Lưỡng Nghi Kiếm Trận');
    await page.keyboard.press('KeyL');
    await playFor(page, 300);
    await page.screenshot({ path: info.outputPath('vu-ky.png') });
    await keoTha(page, '.s-ke [data-tip="chieu:kiem_tran"]', '.s-chieu [data-drop="noi:0"]');
    await expect(page.locator('#s1')).toHaveAccessibleName('Lưỡng Nghi Kiếm Trận');
    await page.keyboard.press('Escape');
    await page.keyboard.down('Digit2');
    await playFor(page, 400);
    await page.keyboard.up('Digit2');
    await expect.poll(() => T(page, 'T.prog.skillXp.kiem_tran !== undefined || T.game.p.cd.kiem_tran > 0')).toBe(true);
    expect(errors).toEqual([]);
  });

  test('kệ sách Huyền cấp: ghi rõ cần Trúc Cơ, bán ở đại lục nào', async ({ page }, info) => {
    const errors = await openWorld(page, fullSave());
    await page.evaluate(() => {
      const T = (window as any).T;
      T.addCoin(9000);
      T.openBook('tk');
    });
    // kệ chia theo cấp (T56 đợt 2): mở thẻ Huyền trước
    await page.locator('[data-do="cap"][data-arg="1"]').click();
    await page.locator('.s-ke [data-tip="cp:cuu_han"]').click();
    await expect(page.locator('.s-day .son')).toHaveText('Cần tới Trúc Cơ Sơ kỳ');
    await playFor(page, 300);
    await page.screenshot({ path: info.outputPath('huyen-can-truc-co.png') });
    await page.locator('.s-ke [data-tip="cp:kim_o"]').click();
    await expect(page.locator('.s-day .son')).toHaveText('Bán ở Hoàng Sa');
    await playFor(page, 300);
    await page.screenshot({ path: info.outputPath('huyen-noi-khac.png') });
    await page.evaluate(() => ((window as any).T.prog.realm = 2));
    await page.locator('[data-do="cap"][data-arg="1"]').click();
    await page.locator('.s-ke [data-tip="cp:cuu_han"]').click();
    await expect(page.locator('.s-day .son')).toContainText('Chép với');
    await page.locator('.s-day .son').click();
    await expect(page.locator('.s-day .son')).toHaveText('Đã học');
    expect(errors).toEqual([]);
  });
});
