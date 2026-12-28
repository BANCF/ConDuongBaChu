// Đỡ người mới (T44, docs/49): nút Gợi ý đạo hiệu, thẻ mặc nhanh, lời Hệ Thống sau khi gục, trên bốn cỡ màn, cả khi phông chữ rộng hơn.
import { expect, test, type Page } from '@playwright/test';
import { SAVE_VERSION } from '../../../src/save/schema';
import { SCREENS, SLOW, T, openWorld, playFor, richSave } from './chung';

const hero = (bag?: unknown[]) => {
  const s = richSave() as any;
  const gear = bag ? { ...s.progress.gear, bag } : s.progress.gear;
  return { ...s, version: SAVE_VERSION, progress: { ...s.progress, gear }, world: { zone: 'bt_nguyen', x: 900, y: 900 } };
};

/** Thẻ đang hiện đè lên thứ gì, nút có nhỏ quá, chữ có bé quá hay tràn ra ngoài không */
const theXau = (page: Page) =>
  page.evaluate(() => {
    const ra: string[] = [];
    const the = document.querySelector<HTMLElement>('#theNhanh')!;
    const r = the.getBoundingClientRect();
    if (the.hidden || !r.width) return ['thẻ không hiện'];
    if (r.left < 0 || r.right > innerWidth || r.top < 0 || r.bottom > innerHeight) ra.push('thẻ ra ngoài màn');
    if (the.scrollWidth > the.clientWidth + 1) ra.push('thẻ tràn ngang');
    const khac = document.querySelectorAll(
      '#sk button, #pads button, #top button, #minimapBox, #bMap, #bars > *, #news > *, #secretBar, #bThien, #bTalk, #bDi, #boss, .pad, .sk',
    );
    for (const e of khac) {
      const q = e.getBoundingClientRect();
      const w = Math.min(r.right, q.right) - Math.max(r.left, q.left);
      const h = Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top);
      if (q.width && w > 1 && h > 1 && getComputedStyle(e).visibility != 'hidden')
        ra.push(`đè ${e.id || e.className || e.textContent}`);
    }
    for (const b of the.querySelectorAll('button')) {
      const q = b.getBoundingClientRect();
      if (q.width < 44 || q.height < 44) ra.push(`nút nhỏ ${b.textContent} ${Math.round(q.width)}x${Math.round(q.height)}`);
      if (q.right > r.right + 1 || q.left < r.left - 1 || q.bottom > r.bottom + 1) ra.push(`nút tràn ${b.textContent}`);
    }
    for (const e of the.querySelectorAll('p, li, b, small, button'))
      if (
        parseFloat(getComputedStyle(e).fontSize) <
        (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--chu-nho')) || 13)
      )
        ra.push(`chữ bé ${e.textContent}`);
    return ra;
  });

/** Gục trước một chúa trùm đứng sát bên */
const guc = (page: Page) =>
  page.evaluate(() => {
    const G = (window as any).T;
    G.setRunning(false);
    if (G.world.zone.id != 'bt_nguyen') G.enterZone('bt_nguyen', null, 'thử');
    for (let i = 0; i < 200; i++) G.stepGame(1 / 60);
    G.game.foes = [];
    Object.assign(G.game.p, { x: 900, y: 900, invulnT: 0, shieldHp: 0, hp: 0.01, potions: 0 });
    const e = G.spawnFoe('boss', 940, 900);
    e.aggro = true;
    G.hurtHero(1e6);
    for (let i = 0; i < 240; i++) G.stepGame(1 / 60);
    G.setRunning(true);
  });

const MAN = [...SCREENS, { name: 'dien-thoai-ngang-hep', width: 667, height: 375, touch: true, portrait: false }];

for (const s of MAN)
  for (const phong of ['', 'Verdana'])
    test(`thẻ mặc nhanh và lời sau khi gục ${s.name}${phong ? ', phông rộng' : ''}`, async ({ browser }, info) => {
      test.setTimeout(90000 * SLOW);
      const ctx = await browser.newContext({
        viewport: { width: s.width, height: s.height },
        hasTouch: s.touch,
        isMobile: s.touch,
      });
      const page = await ctx.newPage();
      const errors = await openWorld(page, hero());
      if (phong) await page.addStyleTag({ content: `* { font-family: ${phong}, sans-serif !important }` });
      const the = page.locator('#theNhanh');
      // hơn món đang mặc: thẻ mời, bấm Mặc là mặc
      await expect(the).toBeVisible();
      await expect(the).toContainText('lực chiến +');
      await playFor(page, 200);
      await page.screenshot({ path: info.outputPath('1-mac.png') });
      expect(await theXau(page)).toEqual([]);
      // đứng cạnh người nói chuyện được: màn chạm thì thẻ nhường chỗ cho nút, máy tính thì hiện cả hai mà không đè nhau
      const dung = (x: number, y: number, khu: string) =>
        page.evaluate(
          ([a, b, k]) => {
            const G = (window as any).T;
            G.enterZone(k, null, 'thử');
            Object.assign(G.game.p, { x: a, y: b });
            Object.assign(G.game, { talk: null, canhCho: [], foes: [] });
          },
          [x, y, khu] as const,
        );
      await dung(576, 420, 'bt_thon');
      await expect(page.locator('#bTalk')).toBeVisible();
      await playFor(page, 300);
      if (s.touch) await expect(the).toBeHidden();
      else expect(await theXau(page)).toEqual([]);
      await dung(900, 900, 'bt_nguyen');
      await expect(the).toBeVisible();
      const deo = () => T<number>(page, 'Object.keys(T.prog.gear.eq).length + T.prog.gear.eq.wp.g');
      const truoc = await deo();
      await the.getByRole('button', { name: 'Mặc' }).click();
      await expect.poll(deo).toBeGreaterThan(truoc);
      // bỏ món nào thì món đó không mời lại, bỏ hết thì thẻ cất
      for (let i = 0; i < 9 && (await the.isVisible()); i++) {
        const ten = await the.locator('b').textContent();
        await the.getByRole('button', { name: 'Để sau' }).click();
        await playFor(page, 700);
        if (await the.isVisible()) expect(await the.locator('b').textContent()).not.toBe(ten);
      }
      await expect(the).toBeHidden();

      // gục: Hệ Thống nói, có nút mặc ngay vì trong túi còn đồ hơn
      await guc(page);
      await expect(the).toContainText('Ký chủ vừa nằm xuống trước Hàn Uyên Bạch Hổ');
      await expect(the).not.toContainText('yếu đi');
      await playFor(page, 300);
      await page.screenshot({ path: info.outputPath('2-guc.png') });
      expect(await theXau(page)).toEqual([]);
      await the.getByRole('button', { name: 'Mặc ngay' }).click();
      await expect(the.locator('.tn-guc')).toBeHidden();

      // đi tiếp được khi thẻ đang mở, bấm Đã rõ là cất
      await guc(page);
      await expect(the).toContainText('Lần thứ hai');
      const x0 = await T<number>(page, 'T.game.p.x + T.game.p.y');
      if (!s.touch) {
        await page.keyboard.down('KeyD');
        await playFor(page, 500);
        await page.keyboard.up('KeyD');
        expect(await T<number>(page, 'T.game.p.x + T.game.p.y')).not.toBe(x0);
      }
      await the.getByRole('button', { name: 'Đã rõ' }).click();
      await expect(the.locator('.tn-guc')).toBeHidden();
      expect(errors).toEqual([]);
      await ctx.close();
    });

test('đang đánh hay đang mở sách thì thẻ không chen vào', async ({ page }) => {
  const errors = await openWorld(page, hero());
  const the = page.locator('#theNhanh');
  await expect(the).toBeVisible();
  await page.keyboard.press('KeyB');
  await expect(page.locator('#book')).toBeVisible();
  await expect(the).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(the).toBeVisible();
  await page.evaluate(() => ((window as any).T.game.lastCombatT = (window as any).T.game.t));
  await expect(the).toBeHidden();
  // thẻ trở lại sau vài giây tính theo giờ trong game, máy chậm thì giờ đó trôi chậm theo
  await expect(the).toBeVisible({ timeout: 10000 * SLOW });
  expect(errors).toEqual([]);
});

test('việc ở đại lục khác: G dẫn tới Truyền Tống Trận, mở trận là chọn sẵn nơi đó, bấm là sang', async ({ page }, info) => {
  test.setTimeout(120000 * SLOW);
  const s = hero([]) as any;
  s.progress.nv = { active: { un1: [0, 0, 0] }, done: ['bt1', 'bt2', 'bt3', 'bt4', 'bt5', 'bt6'], theo: ['un1'], diem: 0 };
  s.world = { zone: 'bt_thon', x: 640, y: 560 };
  const errors = await openWorld(page, s);
  const dong = page.locator('#viec > *').first();
  await expect(dong).toContainText('qua Truyền Tống Trận');
  const den = await T<string>(page, 'T.trackLines()[0].way.tran');
  expect(den).not.toMatch(/^bt_/);
  // Hệ Thống có thể đang chen vào giao việc
  await page.evaluate(() => Object.assign((window as any).T.game, { talk: null, canhCho: [] }));
  await page.keyboard.press('KeyG');
  await expect(page.locator('#bDi')).toContainText('Truyền Tống Trận');
  await expect(page.locator('#bTalk')).toContainText('Truyền tống', { timeout: 40000 * SLOW });
  await expect(page.locator('#bDi')).toBeHidden({ timeout: 20000 * SLOW });
  await page.screenshot({ path: info.outputPath('1-toi-tran.png') });
  await page.keyboard.press('KeyE');
  await expect(page.locator('#bTruyenTong')).toBeEnabled();
  await page.screenshot({ path: info.outputPath('2-chon-san.png') });
  await page.locator('#bTruyenTong').click();
  await expect.poll(() => T<string>(page, 'T.world.zone.id'), { timeout: 30000 * SLOW }).toBe(den);
  await expect(dong).not.toContainText('Truyền Tống Trận');
  expect(errors).toEqual([]);
});

test('bị Thiên Kiếp đánh bật: Hệ Thống bày cách né sét, lần sau sét vẫn nặng như cũ (T54)', async ({ page }, info) => {
  const s = hero([]) as any;
  Object.assign(s.progress, { stage: 4 });
  s.progress.nv = { active: {}, done: ['bt1', 'bt2', 'bt3', 'bt4', 'bt5', 'bt6'], theo: [], diem: 0 };
  s.world = { zone: 'bt_thon', x: 640, y: 560 };
  const errors = await openWorld(page, s);
  const lenDai = () =>
    page.evaluate(() => {
      const G = (window as any).T;
      G.setRunning(false);
      G.prog.exp = 1e6;
      G.enterZone('vk_tuyet', 'ra');
      for (let i = 0; i < 40; i++) G.stepGame(1 / 60);
      Object.assign(G.game, { talk: null, canhCho: [] });
      Object.assign(G.game.p, { x: 450, y: 330 });
      G.setRunning(true);
    });
  await lenDai();
  await page.evaluate(() => {
    const G = (window as any).T;
    G.setRunning(false);
    G.startKiep();
    Object.assign(G.game.p, { invulnT: 0, hp: 0.01, potions: 0 });
    // đứng yên tới khi trúng tia đầu tiên
    for (let i = 0; i < 60 * 8 && G.game.kiep; i++) {
      G.game.p.hp = Math.min(G.game.p.hp, 0.01);
      G.stepGame(1 / 60);
    }
    for (let i = 0; i < 120; i++) G.stepGame(1 / 60);
    G.setRunning(true);
  });
  const the = page.locator('#theNhanh');
  await expect(the).toContainText('Ký chủ vừa nằm xuống trước Thiên Kiếp');
  await expect(the).not.toContainText('yếu đi');
  await playFor(page, 300);
  await page.screenshot({ path: info.outputPath('1-the.png') });
  expect(await theXau(page)).toEqual([]);
  await the.getByRole('button', { name: 'Đã rõ' }).click();
  await lenDai();
  // vừa sang khu thì màn còn che trong lúc làm nét nền, phím E chỉ nhận khi màn đã mở
  await page.waitForFunction(() => !(window as any).T.game.travel?.fade, null, { timeout: 12000 * SLOW });
  await page.keyboard.press('KeyE');
  await expect(page.locator('#kiepDlg')).toBeVisible();
  // linh căn Lôi: 22% nhẹ đi một phần năm, trượt rồi vẫn y vậy
  await expect(page.locator('#kiepDlg')).toContainText('Mất 18% sinh lực');
  await playFor(page, 300);
  await page.screenshot({ path: info.outputPath('2-bang.png') });
  expect(errors).toEqual([]);
});

for (const s of SCREENS)
  test(`nút Gợi ý đạo hiệu ${s.name}`, async ({ browser }, info) => {
    const ctx = await browser.newContext({
      viewport: { width: s.width, height: s.height },
      hasTouch: s.touch,
      isMobile: s.touch,
    });
    const page = await ctx.newPage();
    await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
    await page.goto('./?thu');
    await page.waitForSelector('body.ready');
    await page.locator('#slot-1 [data-act="play"]').click();
    await page.waitForSelector('#make:not([hidden])');
    const o = page.locator('#nameInput');
    const nut = page.locator('#bTenGoi');
    await nut.click();
    const mot = await o.inputValue();
    expect(mot.length).toBeGreaterThan(3);
    await nut.click();
    expect(await o.inputValue()).not.toBe(mot);
    const [a, b] = [(await o.boundingBox())!, (await nut.boundingBox())!];
    expect(b.height).toBeGreaterThanOrEqual(44);
    expect(b.x).toBeGreaterThanOrEqual(a.x + a.width);
    expect(b.x + b.width).toBeLessThanOrEqual(s.width);
    expect(a.width).toBeGreaterThan(150);
    await page.screenshot({ path: info.outputPath('ten.png') });
    // tên gợi ý tạo được nhân vật ngay
    await page.locator('#bCreate').click();
    await page.locator('#saveDlg').getByRole('button', { name: 'Tạo nhân vật' }).click();
    await page.waitForSelector('#game:not([hidden])');
    await ctx.close();
  });
