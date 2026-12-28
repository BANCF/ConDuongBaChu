// Bài kiểm trình duyệt O07A (docs/55): hai cửa sổ cùng đứng một khu thì thấy nhau đi lại, đánh, nói; xem thẻ, ẩn người; tắt được trong Cài đặt.
import { expect, test } from '@playwright/test';
import { SCREENS, SLOW, T, playFor } from './chung';
import { chamNguoi, nguoi, vao } from './hai-nguoi';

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
  await chamNguoi(a.page);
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
          if (
            t.childElementCount == 0 &&
            t.textContent &&
            parseFloat(getComputedStyle(t).fontSize) <
              (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--chu-nho')) || 13)
          )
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
    await chamNguoi(a.page, s.touch);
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
