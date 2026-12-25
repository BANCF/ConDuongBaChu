// Bài kiểm trình duyệt O07A (docs/55): hai cửa sổ cùng đứng một khu thì thấy nhau đi lại, đánh, nói; xem thẻ, ẩn người; tắt được trong Cài đặt.
import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { SCREENS, SLOW, T, fullSave, playFor } from './chung';
import { createNewSave } from '../../../src/save/schema';

const moi = createNewSave(
  1734800000000,
  {
    reg: 'tuyet',
    org: 'tien',
    path: ['linh'],
    root: ['bang', 'phong'],
    wp: ['truong', 'cung'],
    look: { sex: 'nu', body: 'tuyet_nu', hair: 2, cloth: 3, skin: 0 },
  },
  'Tô Nguyệt',
);
const NGUOI: Record<number, any> = {
  1: fullSave({ world: { zone: 'bt_nguyen', x: 560, y: 470 } }),
  2: { ...moi, progress: { ...moi.progress, realm: 2, stage: 1 }, world: { ...moi.world, zone: 'bt_nguyen', x: 520, y: 452 } },
};

async function vao(
  ctx: BrowserContext,
  o: 1 | 2,
  size?: { width: number; height: number },
): Promise<{ page: Page; errors: string[] }> {
  const page = await ctx.newPage();
  page.setDefaultTimeout(15000 * SLOW);
  if (size) await page.setViewportSize(size);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.addInitScript((s) => {
    for (const [k, v] of Object.entries(s))
      if (!localStorage.getItem('lkk.o' + k)) localStorage.setItem('lkk.o' + k, JSON.stringify(v));
  }, NGUOI);
  await page.goto('./?thu');
  await page.waitForSelector('#saves:not([hidden])');
  await page.locator(`#slot-${o} [data-act="play"]`).click({ timeout: 15000 * SLOW });
  await page.waitForSelector('#game:not([hidden])');
  await page.waitForFunction(() => (window as any).T?.world?.zone?.id && !(window as any).T.game?.travel?.loading);
  await page.waitForFunction(() => !(window as any).T.game?.travel?.fade);
  return { page, errors };
}
const nguoi = (p: Page) => T<string[]>(p, 'T.dongDao().filter((o) => o.hien > 0.9).map((o) => o.gt.ten)');

test('hai cửa sổ cùng khu: thấy nhau, thấy nhau đi, đánh, tung chiêu, nói; xem thẻ rồi ẩn người', async ({ browser }, info) => {
  test.setTimeout(120000 * SLOW);
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const a = await vao(ctx, 1);
  const b = await vao(ctx, 2);
  // hai trang cùng chạy thì trang nằm dưới vẫn vẽ, vì trình duyệt của bài kiểm không ngủ trang
  await expect.poll(() => nguoi(a.page), { timeout: 20000 * SLOW }).toEqual(['Tô Nguyệt']);
  await expect.poll(() => nguoi(b.page), { timeout: 20000 * SLOW }).toEqual(['Vân Hạc']);
  await expect(a.page.locator('#soDao')).toHaveText('1 đạo hữu trong khu');
  for (const p of [a.page, b.page]) await p.evaluate(() => ((window as any).T.game.foes = []));
  await playFor(a.page, 900);
  await a.page.screenshot({ path: info.outputPath('gap-nhau.png') });

  // người kia đi sang phải thì bên này thấy đi, tới đúng chỗ
  const x0 = await T<number>(a.page, 'T.dongDao()[0].van.game.p.x');
  await b.page.keyboard.down('KeyD');
  await playFor(b.page, 700);
  await b.page.keyboard.up('KeyD');
  await playFor(b.page, 900);
  const xb = await T<number>(b.page, 'T.game.p.x');
  expect(xb).toBeGreaterThan(x0 + 30);
  await expect.poll(() => T<number>(a.page, 'Math.abs(T.dongDao()[0].van.game.p.x - ' + xb + ')')).toBeLessThan(4);

  // người kia đánh và ra chiêu: bên này dựng lại được, sinh lực và rung màn của bên này không đổi
  await b.page.evaluate(() => {
    const G = (window as any).T;
    G.spawnFoe('coc', G.game.p.x - 60, G.game.p.y);
    G.game.p.aim = Math.PI;
    G.castNow('truong_h', G.game.foes[0]);
  });
  await playFor(b.page, 400);
  await expect.poll(() => T<number>(a.page, 'T.dongDao()[0].van.game.casts ?? 0')).toBeGreaterThan(0);
  await playFor(a.page, 380);
  await a.page.screenshot({ path: info.outputPath('ra-chieu.png') });
  expect(await T<number>(a.page, 'T.game.shake')).toBe(0);
  expect(await T<number>(a.page, 'T.game.foes.length')).toBe(0);

  // nói một câu: bảng mở bằng R, phím số chọn câu chứ không ra chiêu
  await b.page.keyboard.press('KeyR');
  await expect(b.page.locator('#noiNhanh button')).toHaveCount(8);
  await expect(b.page.locator('#noiNhanh')).toContainText('Nói với 1 đạo hữu');
  await b.page.screenshot({ path: info.outputPath('bang-noi.png') });
  await b.page.keyboard.press('Digit5');
  await expect(b.page.locator('#noiNhanh')).toBeHidden();
  await expect.poll(() => T<string | null>(a.page, 'T.dongDao()[0].noi?.chu ?? null')).toBe('Cùng săn không?');
  await playFor(a.page, 300);
  await a.page.screenshot({ path: info.outputPath('noi.png') });

  // bấm vào người thì hiện thẻ
  const at = await T<{ x: number; y: number }>(
    a.page,
    'T.toScreen(T.dongDao()[0].van.game.p.x, T.dongDao()[0].van.game.p.y - 12)',
  );
  await a.page.mouse.click(at.x, at.y);
  const the = a.page.locator('#theDao');
  await expect(the).toBeVisible();
  await expect(the).toContainText('Tô Nguyệt');
  await expect(the).toContainText('Băng');
  await playFor(a.page, 200);
  await a.page.screenshot({ path: info.outputPath('the-nguoi.png') });
  await the.getByRole('button', { name: 'Ẩn người này' }).click();
  await playFor(a.page, 900); // mờ dần theo giờ trong game
  await expect.poll(() => T<number>(a.page, 'T.dongDao().length')).toBe(0);
  await expect(a.page.locator('#soDao')).toBeHidden();

  // người kia sang khu khác thì bên kia cũng quên người bên này
  await b.page.evaluate(() => (window as any).T.enterZone('bt_thon', null));
  await playFor(b.page, 900);
  await expect.poll(() => T<number>(b.page, 'T.dongDao().length')).toBe(0);
  expect([a.errors, b.errors]).toEqual([[], []]);
  await ctx.close();
});

for (const s of SCREENS)
  test(`${s.name}: nút Nói, bảng câu nói, thẻ người không đè, không tràn; tắt trong Cài đặt thì không còn ai`, async ({
    browser,
  }, info) => {
    test.setTimeout(120000 * SLOW);
    const ctx = await browser.newContext({
      viewport: { width: s.width, height: s.height },
      hasTouch: s.touch,
      isMobile: s.touch,
    });
    const a = await vao(ctx, 1);
    const b = await vao(ctx, 2);
    await expect.poll(() => nguoi(a.page), { timeout: 20000 * SLOW }).toEqual(['Tô Nguyệt']);
    await a.page.evaluate(() => ((window as any).T.game.foes = []));
    const nut = a.page.locator('#bNoi');
    await expect(nut).toBeVisible();
    const do_ = (sel: string) =>
      a.page.evaluate((q) => {
        const box = (e: Element) => e.getBoundingClientRect();
        const el = document.querySelector(q)!;
        const r = box(el);
        const bad: string[] = [];
        if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) bad.push('tràn màn');
        for (const b of [el, ...el.querySelectorAll('button')].filter((e) => e.tagName == 'BUTTON'))
          if (box(b).height < 43.5 || box(b).width < 43.5) bad.push('nút nhỏ ' + b.textContent);
        for (const t of el.querySelectorAll('*'))
          if (t.childElementCount == 0 && t.textContent && parseFloat(getComputedStyle(t).fontSize) < 13)
            bad.push('chữ nhỏ ' + t.textContent);
        if (q == '#bNoi')
          for (const o of document.querySelectorAll(
            '#pad button, #bTalk:not([hidden]), #bDi:not([hidden]), #mini, #bThien:not([hidden])',
          )) {
            const k = box(o);
            if (
              k.width &&
              Math.min(k.right, r.right) - Math.max(k.left, r.left) > 1 &&
              Math.min(k.bottom, r.bottom) - Math.max(k.top, r.top) > 1
            )
              bad.push('đè ' + (o.id || o.textContent));
          }
        return bad;
      }, sel);
    expect(await do_('#bNoi')).toEqual([]);
    await nut.click();
    await expect(a.page.locator('#noiNhanh')).toBeVisible();
    expect(await do_('#noiNhanh')).toEqual([]);
    await a.page.screenshot({ path: info.outputPath(`noi-${s.name}.png`) });
    await a.page.locator('#noiNhanh button').first().click();
    await expect.poll(() => T<string | null>(b.page, 'T.dongDao()[0]?.noi?.chu ?? null')).toBe('Chào đạo hữu!');
    const at = await T<{ x: number; y: number }>(
      a.page,
      'T.toScreen(T.dongDao()[0].van.game.p.x, T.dongDao()[0].van.game.p.y - 12)',
    );
    if (s.touch) await a.page.touchscreen.tap(at.x, at.y);
    else await a.page.mouse.click(at.x, at.y);
    await expect(a.page.locator('#theDao')).toBeVisible();
    expect(await do_('#theDao')).toEqual([]);
    await playFor(a.page, 200);
    await a.page.screenshot({ path: info.outputPath(`the-${s.name}.png`) });
    await a.page.locator('#theDao [data-v="dong"]').click();
    // tắt trong Cài đặt
    if (s.portrait) await a.page.locator('#bMenu').click();
    await a.page.locator('#bPause').click();
    await a.page.locator('[data-tab="hinh"]').click();
    await a.page.locator('[data-tc="nguoi"][data-v="tat"]').click();
    await a.page.screenshot({ path: info.outputPath(`cai-dat-${s.name}.png`) });
    await playFor(a.page, 900);
    await expect.poll(() => T<number>(a.page, 'T.dongDao().length')).toBe(0);
    await expect.poll(() => T<number>(b.page, 'T.dongDao().filter((o) => !o.roi).length')).toBe(0);
    expect([a.errors, b.errors]).toEqual([[], []]);
    await ctx.close();
  });
