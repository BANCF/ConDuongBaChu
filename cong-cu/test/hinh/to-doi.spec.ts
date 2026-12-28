// Bài kiểm trình duyệt O07B (docs/58): hai cửa sổ thật mời nhau vào tổ, cùng hạ một con thú, cứu nhau dậy; mặt đồng đội, lời mời,
// bảng lúc gục nằm gọn ở bốn cỡ màn, không có chữ trên mặt đồng đội.
import { expect, test, type Page } from '@playwright/test';
import { SCREENS, SLOW, T, fullSave, playFor } from './chung';
import { HAI_NGUOI, chamNguoi, nguoi, vao } from './hai-nguoi';

// gần cổng sang thôn: xa các bãi yêu thú, không đứng cạnh biển chỉ đường kẻo bấm nhầm
const O_CONG = HAI_NGUOI({ x: 300, y: 530 }, { x: 262, y: 512 });
const dat = (p: Page, x: number, y: number) =>
  p.evaluate(([a, b]) => void Object.assign((window as any).T.game.p, { x: a, y: b }), [x, y]);
const mat = (p: Page) => p.locator('#toDoi .to-mat');

/** Bấm vào người kia, mời; bên kia nhận lời */
async function lapTo(a: Page, b: Page, touch = false) {
  await expect.poll(() => nguoi(a), { timeout: 20000 * SLOW }).toHaveLength(1);
  await expect.poll(() => nguoi(b), { timeout: 20000 * SLOW }).toHaveLength(1);
  await playFor(a, 500);
  await chamNguoi(a, touch);
  await a.locator('#theDao [data-v="moi"]').click();
  await expect(a.locator('#theDao')).toBeHidden();
  await expect(b.locator('#moiTo')).toBeVisible();
}

test('mời vào tổ, cùng hạ một con, cứu nhau dậy, rời tổ', async ({ browser }, info) => {
  test.setTimeout(120000 * SLOW);
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const [a, b] = [await vao(ctx, 1, O_CONG), await vao(ctx, 2, O_CONG)];
  await lapTo(a.page, b.page);
  await expect(b.page.locator('#moiTo')).toContainText('Vân Hạc mời vào tổ');
  await playFor(b.page, 300);
  await b.page.screenshot({ path: info.outputPath('loi-moi.png') });
  await b.page.locator('#moiTo [data-v="vao"]').click();
  await expect(b.page.locator('#moiTo')).toBeHidden();
  await expect(mat(a.page)).toHaveCount(1);
  await expect(mat(b.page)).toHaveCount(1);
  await expect(mat(a.page)).toHaveAttribute('data-nhan', 'Tô Nguyệt');

  // cùng săn: để lại đúng một con sói trên cả hai máy, hai người đứng hai bên
  const ma = await T<string>(a.page, "T.game.foes.find((e) => e.packId == 'bt_nguyen_soi_1' && !e.dead).ma");
  for (const p of [a.page, b.page])
    await p.evaluate((m) => {
      const { game } = (window as any).T;
      game.foes = game.foes.filter((e: any) => e.ma == m);
      Object.assign(game.foes[0], { x: 330, y: 520, home: { x: 330, y: 520 }, max: 6000, hp: 6000 });
      game.p.max = game.p.hp = 5000;
    }, ma);
  await dat(a.page, 290, 520);
  await dat(b.page, 372, 520);
  /** Máu con thú trên máy này; chuột đưa theo nó để đòn luôn nhắm trúng */
  const phan = async (p: Page) => {
    const [k, at] = await T<[number, { x: number; y: number } | null]>(
      p,
      '(() => { const e = T.game.foes[0]; return e ? [e.hp / e.max, T.toScreen(e.x, e.y - 8)] : [0, null]; })()',
    );
    if (at) await p.mouse.move(at.x, at.y);
    return k;
  };
  await phan(a.page);
  await a.page.keyboard.down('KeyJ');
  await expect.poll(() => phan(a.page), { timeout: 15000 * SLOW }).toBeLessThan(0.99);
  // người kia thấy cùng một con, cùng tụt máu
  await expect.poll(() => phan(b.page)).toBeLessThan(0.99);
  // đúng một máy giữ con thú, máy kia theo tin của máy đó
  const chu = (p: Page) => T<string>(p, "T.game.foes[0].chu ?? ''");
  const kia = (p: Page) => T<string>(p, 'T.dongDao()[0].id');
  await expect
    .poll(async () => {
      const [ca, cb] = [await chu(a.page), await chu(b.page)];
      return (ca === '' && cb === (await kia(b.page))) || (cb === '' && ca === (await kia(a.page)));
    })
    .toBe(true);
  await b.page.keyboard.down('KeyJ');
  // máy đang giữ con thú ghi sổ thù của cả hai người
  await expect
    .poll(
      async () => {
        await Promise.all([phan(a.page), phan(b.page)]);
        const so = await Promise.all([a.page, b.page].map((p) => T<number>(p, 'Object.keys(T.game.foes[0]?.thu ?? {}).length')));
        return Math.max(...so);
      },
      { timeout: 15000 * SLOW },
    )
    .toBe(2);
  await b.page.screenshot({ path: info.outputPath('cung-danh.png') });
  await expect.poll(() => Promise.all([phan(a.page), phan(b.page)]).then(([x, y]) => Math.abs(x - y))).toBeLessThan(0.06);
  // ai đang giữ thì máy người đó tính, nên hạ máu ở cả hai bên
  for (const p of [a.page, b.page]) await p.evaluate(() => void ((window as any).T.game.foes[0].hp = 1));
  await expect
    .poll(
      async () => {
        await Promise.all([phan(a.page), phan(b.page)]);
        return [await T(a.page, 'T.game.kills'), await T(b.page, 'T.game.kills')];
      },
      { timeout: 20000 * SLOW },
    )
    .toEqual([1, 1]);
  await a.page.keyboard.up('KeyJ');
  await b.page.keyboard.up('KeyJ');

  // một người gục: nằm lại chờ, người kia đứng cạnh thì dậy
  for (const p of [a.page, b.page]) await p.evaluate(() => void ((window as any).T.game.foes = []));
  await dat(a.page, 520, 520);
  await b.page.evaluate(() => {
    const G = (window as any).T;
    G.game.p.invulnT = 0;
    G.hurtHero(9e6);
  });
  await expect(b.page.locator('#gucBox')).toBeVisible();
  await expect(mat(a.page)).toHaveClass(/guc/);
  await playFor(b.page, 700);
  await b.page.screenshot({ path: info.outputPath('guc.png') });
  await dat(a.page, 392, 526);
  await expect.poll(() => T<number>(b.page, 'T.game.guc?.k ?? 0')).toBeGreaterThan(0.3);
  await b.page.screenshot({ path: info.outputPath('duoc-cuu.png') });
  await a.page.screenshot({ path: info.outputPath('dang-cuu.png') });
  await expect(b.page.locator('#gucBox')).toBeHidden({ timeout: 15000 * SLOW });
  expect(await T<number>(b.page, 'T.game.p.hp / T.game.p.max')).toBeGreaterThan(0.3);
  await expect(mat(a.page)).not.toHaveClass(/guc/);

  // ra ngoài màn hình thì có mũi tên chỉ hướng
  await dat(b.page, 1180, 700);
  await playFor(b.page, 600);
  await playFor(a.page, 600);
  await a.page.screenshot({ path: info.outputPath('ngoai-man.png') });

  // bấm vào mặt đồng đội thì mở thẻ, có Tới chỗ và Rời tổ
  await mat(a.page).click();
  await expect(a.page.locator('#theDao')).toContainText('Tô Nguyệt');
  await a.page.locator('#theDao [data-v="toi"]').click();
  await expect(a.page.locator('#bDi')).toContainText('Tô Nguyệt');
  await mat(a.page).click();
  await playFor(a.page, 200);
  await a.page.screenshot({ path: info.outputPath('the-dong-doi.png') });
  await a.page.locator('#theDao [data-v="roi"]').click();
  await expect(mat(a.page)).toHaveCount(0);
  await expect(mat(b.page)).toHaveCount(0);
  expect([a.errors, b.errors]).toEqual([[], []]);
  await ctx.close();
});

/** Phần tử có tràn màn, có nút nhỏ, chữ nhỏ, có đè lên những khối khác đang hiện không */
const soat = (p: Page, sel: string, tranh: string) =>
  p.evaluate(
    ([q, t]) => {
      const el = document.querySelector(q)!;
      const box = (e: Element) => e.getBoundingClientRect();
      const r = box(el);
      const loi: string[] = r.width ? [] : ['không hiện'];
      if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) loi.push('tràn màn');
      for (const b of el.querySelectorAll('button'))
        if (box(b).height < 43.5 || box(b).width < 43.5) loi.push('nút nhỏ ' + (b.textContent || b.className));
      for (const c of el.querySelectorAll('*'))
        if (
          !c.childElementCount &&
          c.textContent &&
          parseFloat(getComputedStyle(c).fontSize) <
            (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--chu-nho')) || 13)
        )
          loi.push('chữ nhỏ ' + c.textContent);
      for (const o of document.querySelectorAll(t)) {
        const k = box(o);
        if (el.contains(o) || o.contains(el) || !k.width || getComputedStyle(o).visibility == 'hidden') continue;
        const w = Math.min(k.right, r.right) - Math.max(k.left, r.left);
        const h = Math.min(k.bottom, r.bottom) - Math.max(k.top, r.top);
        if (w > 1 && h > 1) loi.push(`đè ${o.id || o.className || o.textContent}`);
      }
      return loi;
    },
    [sel, tranh] as const,
  );
const COT_TRAI = '#bWho, #hp, #mp, #xp, #bThien, #ob, #than span, #buffs i, #soDao, #viec > div, #goal';
const KHOI = '#pad button, #bNoi, #minimapBox, #kyNgo, #top button';

for (const s of SCREENS)
  test(`${s.name}: mặt đồng đội, lời mời, bảng gục, thẻ người không đè, không tràn`, async ({ browser }, info) => {
    test.setTimeout(120000 * SLOW);
    const ctx = await browser.newContext({
      viewport: { width: s.width, height: s.height },
      hasTouch: s.touch,
      isMobile: s.touch,
    });
    const [a, b] = [await vao(ctx, 1, O_CONG), await vao(ctx, 2, O_CONG)];
    for (const p of [a.page, b.page]) await p.evaluate(() => void ((window as any).T.game.foes = []));
    await lapTo(a.page, b.page, s.touch);
    // cột trái đang đầy nhất: ấn, trạng thái, việc, chỉ dẫn
    for (const p of [a.page, b.page])
      await p.evaluate(() =>
        Object.assign((window as any).T.game.p, { shieldT: 60, shieldHp: 90, rage: 60, steel: 60, link: 3, linkT: 60 }),
      );
    await playFor(b.page, 300);
    await b.page.screenshot({ path: info.outputPath(`moi-${s.name}.png`) });
    expect(await soat(b.page, '#moiTo', `${COT_TRAI}, ${KHOI}`)).toEqual([]);
    if (s.touch) await b.page.locator('#moiTo [data-v="vao"]').tap();
    else await b.page.locator('#moiTo [data-v="vao"]').click();
    await expect(mat(b.page)).toHaveCount(1);
    // thêm hai người nữa cho đủ tổ: một người ở khu khác, một người mất liên lạc
    await b.page.evaluate(() => {
      const G = (window as any).T;
      const n = { realm: 2, stage: 3, the: false, phien: '', x: 0, y: 0, guc: false, hp: 0.7 };
      G.to.gapNguoiTo({ ...n, id: 'hainguoi01', ten: 'Mộc Thanh', khu: 'bt_lam', lau: 9e12, nghe: 1e9 });
      G.to.gapNguoiTo({
        ...n,
        id: 'hainguoi02',
        ten: 'Lục Trầm',
        khu: 'bt_thon',
        lau: 9e12 + 1,
        nghe: -20000,
      });
    });
    await expect(mat(b.page)).toHaveCount(3);
    await playFor(b.page, 300);
    await b.page.screenshot({ path: info.outputPath(`to-${s.name}.png`) });
    expect(await soat(b.page, '#toDoi', `${COT_TRAI}, ${KHOI}`)).toEqual([]);
    expect(await b.page.locator('#toDoi').innerText(), 'mặt đồng đội không có chữ').toBe('');
    expect(await mat(b.page).evaluateAll((l) => l.map((e) => (e as HTMLElement).dataset.phu))).toEqual([
      'Luyện Khí Sơ kỳ',
      'Trúc Cơ Hậu kỳ. Ở Hàn Vụ Lâm',
      'Trúc Cơ Hậu kỳ. Mất liên lạc. Ở Tuyết Khê Thôn',
    ]);
    // thẻ của người ở khu khác
    if (s.touch) await mat(b.page).nth(1).tap();
    else await mat(b.page).nth(1).click();
    await expect(b.page.locator('#theDao')).toContainText('Hàn Vụ Lâm');
    await b.page.screenshot({ path: info.outputPath(`the-${s.name}.png`) });
    expect(await soat(b.page, '#theDao', '#khong')).toEqual([]);
    await b.page.locator('#theDao [data-v="dong"]').click();
    await b.page.evaluate(() => {
      const G = (window as any).T;
      Object.assign(G.game.p, { invulnT: 0, shieldT: 0, shieldHp: 0 });
      G.hurtHero(9e6);
    });
    await expect(b.page.locator('#gucBox')).toBeVisible();
    // tin mới hiện đúng lúc đang gục: không được đè lên bảng chờ cứu
    await b.page.evaluate(() => (window as any).T.pushNews('Nhặt được một món đồ hiếm có'));
    await playFor(b.page, 400);
    await b.page.screenshot({ path: info.outputPath(`guc-${s.name}.png`) });
    expect(await soat(b.page, '#gucBox', `${COT_TRAI}, ${KHOI}, #toDoi, #news`)).toEqual([]);
    if (s.touch) await b.page.locator('#bVeThon').tap();
    else await b.page.locator('#bVeThon').click();
    await expect.poll(() => T<string>(b.page, 'T.world.zone.id')).toBe('bt_thon');
    expect([a.errors, b.errors]).toEqual([[], []]);
    await ctx.close();
  });

// thanh máu trùm hiện cùng lúc với mặt đồng đội: đo ở cả những cỡ điện thoại hẹp hơn bốn cỡ mẫu
for (const [touch, co] of [
  [
    true,
    [
      [844, 390],
      [740, 360],
      [667, 375],
      [390, 844],
    ],
  ],
  [
    false,
    [
      [1280, 800],
      [1366, 650],
      [1100, 540],
    ],
  ],
] as const)
  test(`${touch ? 'màn chạm' : 'máy tính'}: thanh máu trùm, mặt đồng đội không đè nhau và không đè cột trái, bản đồ nhỏ`, async ({
    browser,
  }, info) => {
    test.setTimeout(90000 * SLOW);
    const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, hasTouch: touch, isMobile: touch });
    const { page, errors } = await vao(ctx, 1, {
      1: fullSave({ world: { zone: 'bt_nhai', x: 550, y: 600 }, progress: { realm: 3, stage: 2, exp: 0, failStreak: 0 } }),
    });
    await page.evaluate(() => {
      const G = (window as any).T;
      const n = { realm: 2, stage: 3, the: false, phien: '', x: 0, y: 0, guc: false, hp: 0.7, nghe: 1e9 };
      G.to.gapNguoiTo({ ...n, id: 'hainguoi01', ten: 'Mộc Thanh', khu: 'bt_lam', lau: 1 });
      G.to.gapNguoiTo({ ...n, id: 'hainguoi02', ten: 'Lục Trầm', khu: 'bt_nhai', lau: 2, guc: true });
      G.to.gapNguoiTo({ ...n, id: 'hainguoi03', ten: 'Tô Nguyệt', khu: 'bt_nhai', lau: 3, hp: 0.2 });
    });
    await expect(page.locator('#boss')).toBeVisible();
    // chỉ đo chỗ đứng của các khối: đứng yên trước trùm lâu thì gục, về thôn là mất thanh máu trùm
    await page.evaluate(() => void ((window as any).T.game.p.invulnT = 1e9));
    for (const [width, height] of co) {
      await page.setViewportSize({ width, height });
      await playFor(page, 400);
      await page.screenshot({ path: info.outputPath(`trum-${width}.png`) });
      expect(await soat(page, '#boss', `${COT_TRAI}, #minimapBox, #toDoi, #top button`), `trùm ${width}`).toEqual([]);
      expect(await soat(page, '#toDoi', `${COT_TRAI}, ${KHOI}, #boss`), `tổ ${width}`).toEqual([]);
    }
    expect(errors).toEqual([]);
    await ctx.close();
  });
