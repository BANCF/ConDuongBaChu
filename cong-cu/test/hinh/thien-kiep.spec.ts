// Bài kiểm trình duyệt T03: cổng lên Vấn Kiếp Đài, bảng ngưng tụ, cảnh sét giáng, bảng trượt và bảng lên cảnh giới, bốn cỡ màn hình.
import { expect, test, type Page } from '@playwright/test';
import { EXP_NEED } from '../../../src/data/tu-vi';
import { SCREENS, fullSave, openWorld, playFor, SLOW } from './chung';

const FULL = EXP_NEED[0][3];

/** Đưa nhân vật tới Viên mãn, đầy tu vi, xong chương đầu, đứng giữa đài */
async function toDai(page: Page, reg = 'tuyet') {
  await page.evaluate((exp) => {
    const p = (window as any).T.prog;
    p.stage = 4;
    p.exp = exp;
    p.nv = { active: {}, done: ['bt1', 'bt2', 'bt3', 'bt4', 'bt5', 'bt6'], theo: [], diem: 0 };
  }, FULL);
  await page.evaluate((z) => (window as any).T.enterZone(z, 'ra'), `vk_${reg}`);
  await page.waitForFunction(() => (window as any).T.world.zone.kiep && !(window as any).T.game.travel?.loading);
  // nghe lời dẫn rồi bỏ qua
  await page.waitForFunction(() => !!(window as any).T.game.talk, undefined, { timeout: 15000 * SLOW });
}
const skipTalk = async (page: Page) => {
  await page.locator('#bThoaiBo').click();
  // các cảnh khác của chương đầu còn xếp hàng thì bỏ hết, bài này chỉ xem Thiên Kiếp
  await page.evaluate(() => {
    const g = (window as any).T.game;
    g.canhCho = [];
    g.talk = null;
  });
  await page.waitForFunction(() => !(window as any).T.game.talk);
};
const center = (page: Page) =>
  page.evaluate(() => {
    const p = (window as any).T.game.p;
    p.x = 450;
    p.y = 336;
  });

/** Bảng nằm trọn trong màn, chữ từ 13px, nút từ 44px */
async function goodPanel(page: Page) {
  // bảng kết quả hiện sau mấy giây tính theo đồng hồ game
  await expect(page.locator('#kiepDlg')).toBeVisible({ timeout: 20000 * SLOW });
  await playFor(page, 150);
  const bad = await page.evaluate(() => {
    const out: string[] = [];
    const box = document.querySelector('#kiepHop')!;
    const r = box.getBoundingClientRect();
    if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) out.push('bảng tràn màn');
    for (const b of box.querySelectorAll('button')) {
      const q = b.getBoundingClientRect();
      if (q.height < 43.5) out.push(`nút thấp ${q.height}`);
      if (q.bottom > innerHeight + 1) out.push('nút khuất');
    }
    for (const e of box.querySelectorAll('*')) {
      const has = [...e.childNodes].some((n) => n.nodeType == 3 && n.textContent!.trim());
      if (
        has &&
        parseFloat(getComputedStyle(e).fontSize) <
          (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--chu-nho')) || 13)
      )
        out.push(`chữ nhỏ ${e.textContent}`);
      const q = e.getBoundingClientRect();
      if (q.width && (q.left < r.left - 1 || q.right > r.right + 1)) out.push(`tràn ngang ${e.className || e.tagName}`);
    }
    return out;
  });
  expect(bad).toEqual([]);
}

for (const s of SCREENS) {
  test.describe(`thiên kiếp ${s.name}`, () => {
    test.use({ viewport: { width: s.width, height: s.height }, hasTouch: s.touch, isMobile: s.touch });

    test('ngưng tụ, né sét, lên Trúc Cơ', async ({ page }, info) => {
      test.setTimeout(150000 * SLOW);
      page.setDefaultTimeout(20000);
      const shot = (n: string) => page.screenshot({ path: info.outputPath(`${n}.png`) });
      const errors = await openWorld(page, fullSave());
      await toDai(page);
      await shot('1-loi-dan');
      await skipTalk(page);
      await center(page);
      await expect(page.locator('#bTalk')).toContainText('Ngưng tụ');
      await playFor(page, 900);
      await shot('2-dai');
      await page.locator('#bTalk').click();
      await goodPanel(page);
      await expect(page.locator('#kiepNoi')).toContainText('80%');
      await shot('3-bang');
      // ép thành công, ngưng tụ xong thì sét kéo tới
      await page.evaluate(() => ((window as any).r0 = Math.random));
      await page.getByRole('button', { name: 'Ngưng tụ', exact: true }).last().click();
      await playFor(page, 1200);
      await shot('4-ngung-tu');
      await page.evaluate(() => (Math.random = () => 0.01));
      await page.waitForFunction(() => ['mo', 'danh'].includes((window as any).T.game.kiep?.phase), undefined, {
        timeout: 20000 * SLOW,
      });
      await page.evaluate(() => (Math.random = (window as any).r0));
      await expect(page.locator('#secretBar')).toContainText('Đợt 1 / 3');
      await page.waitForFunction(() => (window as any).T.game.dangerZones.length >= 3, undefined, { timeout: 20000 * SLOW });
      await playFor(page, 350);
      await shot('5-vong-do');
      await page.waitForFunction(() => (window as any).T.game.kiep.flash > 0.3, undefined, {
        timeout: 20000 * SLOW,
        polling: 'raf',
      });
      await shot('6-set-danh');
      // tua nhanh tới đợt cuối, giữ sinh lực
      await page.evaluate(() => {
        const T = (window as any).T;
        T.setRunning(false);
        for (let i = 0; i < 60 * 46 && T.game.kiep.wave < 2; i++) {
          T.game.p.hp = T.game.p.max;
          T.stepGame(1 / 60);
        }
        for (let i = 0; i < 60 * 9; i++) {
          T.game.p.hp = T.game.p.max;
          T.stepGame(1 / 60);
        }
        T.setRunning(true);
      });
      await playFor(page, 500);
      await shot('7-dot-cuoi');
      await page.evaluate(() => {
        const T = (window as any).T;
        T.setRunning(false);
        for (let i = 0; i < 60 * 40 && T.game.kiep.phase != 'qua'; i++) {
          T.game.p.hp = T.game.p.max;
          T.stepGame(1 / 60);
        }
        T.setRunning(true);
      });
      await playFor(page, 500);
      await shot('8-qua-kiep');
      await goodPanel(page);
      await expect(page.locator('#kiepTen')).toContainText('Trúc Cơ');
      await shot('9-len-canh-gioi');
      expect(await page.evaluate(() => [(window as any).T.prog.realm, (window as any).T.prog.stage])).toEqual([2, 1]);
      await page.locator('#kiepNut button').last().click();
      await page.waitForFunction(() => (window as any).T.world.zone.id == 'bt_thon');
      await playFor(page, 900);
      await shot('10-ve-thon');
      expect(errors).toEqual([]);
    });
  });
}

test('trượt ngưng tụ: bảng ghi rõ mất gì, Esc thì ở lại đài', async ({ page }, info) => {
  const errors = await openWorld(page, fullSave());
  await toDai(page, 'dao');
  await skipTalk(page);
  await center(page);
  // nút hành động hiện ra rồi phím E mới có việc để làm
  await expect(page.getByRole('button', { name: 'Ngưng tụ (E)' })).toBeVisible();
  await page.keyboard.press('e');
  await goodPanel(page);
  await page.getByRole('button', { name: 'Ngưng tụ', exact: true }).last().click();
  await page.evaluate(() => (Math.random = () => 0.999));
  await page.waitForFunction(() => (window as any).T.game.kiep?.phase == 'truot', undefined, { timeout: 20000 * SLOW });
  await goodPanel(page);
  await expect(page.locator('#kiepNoi')).toContainText('90%');
  await page.screenshot({ path: info.outputPath('truot.png') });
  await page.keyboard.press('Escape');
  await expect(page.locator('#kiepDlg')).toBeHidden();
  await page.waitForFunction(() => !(window as any).T.game.kiep);
  expect(await page.evaluate(() => (window as any).T.prog.exp)).toBe(FULL - Math.round(FULL * 0.1));
  expect(errors).toEqual([]);
});

test('cổng lên đài ở bốn thôn', async ({ page }, info) => {
  const errors = await openWorld(page, fullSave());
  for (const [z, x, y] of [
    ['bt_thon', 1040, 880],
    ['un_trai', 602, 276],
    ['hs_tran', 437, 772],
    ['hc_thon', 354, 256],
  ] as const) {
    await page.evaluate(([zone]) => (window as any).T.enterZone(zone, null), [z]);
    await page.waitForFunction((id) => (window as any).T.world.zone.id === id && !(window as any).T.game.travel?.loading, z);
    await page.evaluate(
      ([exp, px, py]) => {
        const T = (window as any).T;
        T.prog.stage = 4;
        T.prog.exp = exp;
        T.game.p.x = px;
        T.game.p.y = py;
      },
      [FULL, x, y],
    );
    await playFor(page, 1600);
    await page.screenshot({ path: info.outputPath(`cong-${z}.png`) });
  }
  expect(errors).toEqual([]);
});
