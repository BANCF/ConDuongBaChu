// Vấn Tâm Tháp (T43, docs/48) bằng thao tác thật: bước vào từ thành, chạm thẻ phúc, đánh hết tầng, mốc có chúa vùng, trang Phúc lợi, ngoại trang của tháp.
import { expect, test, type Page } from '@playwright/test';
import { SAVE_VERSION } from '../../../src/save/schema';
import { GOOD_LAYOUT, SCREENS, SLOW, T, bookLayout, openWorld, playFor, richSave } from './chung';

const hero = (zone = 'bt_thanh', x = 940, y = 1010) => {
  const s = richSave() as any;
  return { ...s, version: SAVE_VERSION, progress: { ...s.progress, realm: 2, stage: 3 }, world: { zone, x, y } };
};

/** Thẻ phúc đè lên thứ gì trên màn, có thẻ nào nhỏ quá hay chữ bé quá, chữ có tràn ra ngoài thẻ không */
const theXau = (page: Page) =>
  page.evaluate(() => {
    const ra: string[] = [];
    const the = [...document.querySelectorAll<HTMLElement>('#thapThe button')];
    const khac = [
      ...document.querySelectorAll(
        '#sk button, #pads button, #top button, #minimapBox, #bMap, #bars, #news > *, #secretBar, #bThien, .pad, .sk',
      ),
    ];
    the.forEach((b, i) => {
      const r = b.getBoundingClientRect();
      if (r.width < 88 || r.height < 44) ra.push(`thẻ ${i} nhỏ ${Math.round(r.width)}x${Math.round(r.height)}`);
      if (r.left < 0 || r.right > innerWidth || r.top < 0 || r.bottom > innerHeight) ra.push(`thẻ ${i} ra ngoài màn`);
      if (b.scrollWidth > b.clientWidth + 1 || b.scrollHeight > b.clientHeight + 1) ra.push(`thẻ ${i} tràn chữ`);
      for (const e of [...the.slice(i + 1), ...khac]) {
        const q = e.getBoundingClientRect();
        const w = Math.min(r.right, q.right) - Math.max(r.left, q.left);
        const h = Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top);
        if (q.width && w > 1 && h > 1) ra.push(`thẻ ${i} đè ${e.id || e.className || e.textContent}`);
      }
      for (const e of b.querySelectorAll('b, small, i')) {
        const c = getComputedStyle(e);
        if (
          c.display !== 'none' &&
          parseFloat(c.fontSize) < (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--chu-nho')) || 13)
        )
          ra.push(`chữ bé ${e.textContent}`);
      }
    });
    // dòng trạng thái không đè dòng chỉ dẫn
    const tt = document.querySelector('#secretBar')!.getBoundingClientRect();
    const cd = document.querySelector('#goal')!.getBoundingClientRect();
    if (cd.height && tt.left < cd.right && tt.right > cd.left && tt.top < cd.bottom - 1 && tt.bottom > cd.top + 1)
      ra.push('trạng thái đè chỉ dẫn');
    return ra;
  });

/** Hạ sạch bóng cho tới khi có thẻ chọn */
const quaTang = (page: Page) =>
  page.evaluate(() => {
    const G = (window as any).T;
    for (let i = 0; i < 3000 && !G.thapRun().bia.length; i++) {
      G.game.p.invulnT = 1;
      if (i % 30 == 0) for (const e of G.bongCon()) G.killFoe(e);
      G.stepGame(1 / 60);
    }
  });
/** Nhảy tới sát tầng t, còn đúng một thẻ phải chọn */
const toiTang = (page: Page, t: number) =>
  page.evaluate((n) => {
    const G = (window as any).T;
    if (!G.thapRun().bia.length) throw new Error('chưa tới lúc chọn');
    G.thapRun().tang = n;
    G.chonBia(0);
    for (let i = 0; i < 150; i++) {
      G.game.p.invulnT = 1;
      G.stepGame(1 / 60);
    }
  }, t);

for (const s of SCREENS) {
  test(`leo tháp ${s.name}: từ cửa thành vào, chạm thẻ, qua tầng, gặp mốc`, async ({ browser }, info) => {
    test.setTimeout(120000 * SLOW);
    const ctx = await browser.newContext({
      viewport: { width: s.width, height: s.height },
      hasTouch: s.touch,
      isMobile: s.touch,
    });
    const page = await ctx.newPage();
    const errors = await openWorld(page, hero());
    await page.screenshot({ path: info.outputPath('0-ngoai-pho.png') });
    // bước vào cửa tháp như người chơi: đứng trong vòng
    await page.evaluate(() => Object.assign((window as any).T.game.p, { x: 940, y: 946 }));
    await page.waitForFunction(() => (window as any).T.world.zone.id === 'vt_tuyet' && !(window as any).T.game.travel?.fade);
    await expect(page.locator('#thapThe button')).toHaveCount(3);
    expect(await theXau(page)).toEqual([]);
    await playFor(page, 900);
    await page.screenshot({ path: info.outputPath('1-chon-phuc.png') });
    expect(await theXau(page)).toEqual([]);

    const ten = await page.locator('#thapThe button b').nth(1).innerText();
    const the = page.locator('#thapThe button').nth(1);
    await (s.touch ? the.tap() : the.click());
    await expect(page.locator('#thapThe')).toBeHidden();
    expect(ten.length).toBeGreaterThan(2);
    await playFor(page, 2600);
    expect(await T<number>(page, 'T.bongCon().length')).toBeGreaterThan(0);
    await expect(page.locator('#secretBar')).toContainText('Tầng 1 / 30');
    await page.screenshot({ path: info.outputPath('2-dang-danh.png') });

    await quaTang(page);
    await expect(page.locator('#thapThe button')).toHaveCount(3);
    expect(await theXau(page)).toEqual([]);

    // mốc 10: Tâm Ảnh, có thanh máu trên cùng; qua thì mời phúc hiếm
    await toiTang(page, 10);
    await playFor(page, 500);
    await expect(page.locator('#secretBar')).toContainText('Tâm Ảnh');
    await page.screenshot({ path: info.outputPath('3-tam-anh.png') });
    await quaTang(page);
    await playFor(page, 1200);
    await page.screenshot({ path: info.outputPath('4-phuc-hiem.png') });
    expect(await theXau(page)).toEqual([]);
    expect(await T<number>(page, 'T.prog.thap.tang')).toBe(10);
    expect(errors).toEqual([]);
    await ctx.close();
  });
}

test('chữ rộng hơn (máy không có phông Việt) thì thẻ vẫn vừa', async ({ browser }, info) => {
  test.setTimeout(120000 * SLOW);
  for (const s of SCREENS) {
    const ctx = await browser.newContext({
      viewport: { width: s.width, height: s.height },
      hasTouch: s.touch,
      isMobile: s.touch,
    });
    const page = await ctx.newPage();
    await openWorld(page, hero('bt_thanh'));
    await page.addStyleTag({ content: '* { font-family: Verdana, sans-serif !important; }' });
    await page.evaluate(() => (window as any).T.enterZone('vt_tuyet', 'ra'));
    await expect(page.locator('#thapThe button')).toHaveCount(3);
    // phúc dài chữ nhất cũng phải vừa
    for (const id of ['guong_tam', 'got_gio', 'hoi_bang', 'nguon_trong', 'chien_y', 'thuat_y']) {
      await page.evaluate((k) => {
        const G = (window as any).T;
        const P = G.PHUC[k];
        G.thapRun().bia.forEach((b: any, i: number) => Object.assign(b, P, { id: k + i }));
        G.emit('thap');
      }, id);
      expect(await theXau(page), `${s.name} ${id}`).toEqual([]);
    }
    await page.screenshot({ path: info.outputPath(`verdana-${s.name}.png`) });
    await ctx.close();
  }
});

test('bảy ải mỗi ải một vẻ, không lỗi trang', async ({ page }, info) => {
  test.setTimeout(150000 * SLOW);
  const errors = await openWorld(page, hero('bt_thanh'));
  await page.evaluate(() => (window as any).T.enterZone('vt_tuyet', 'ra'));
  await expect(page.locator('#thapThe button')).toHaveCount(3);
  // màn chuyển khu còn mờ thì game chưa cho chọn, máy bận thì đoạn này dài hơn
  await page.waitForFunction(() => !(window as any).T.game.travel?.fade);
  await page.evaluate(() => Object.assign((window as any).T.game.p, { x: 500, y: 440 }));
  const gap = new Set<string>();
  for (let t = 3; t < 30 && gap.size < 7; t++) {
    if (t % 5 == 0) continue;
    await toiTang(page, t);
    const ai = await T<string>(page, 'T.thapRun().dinh.ai');
    if (!gap.has(ai)) {
      gap.add(ai);
      await playFor(page, 500);
      await page.screenshot({ path: info.outputPath(`ai-${ai}.png`) });
    }
    await quaTang(page);
  }
  expect(gap.size).toBe(7);
  expect(errors).toEqual([]);
});

for (const s of SCREENS) {
  test(`trang Phúc lợi có mục tháp ${s.name}`, async ({ browser }, info) => {
    test.setTimeout(90000 * SLOW);
    const ctx = await browser.newContext({
      viewport: { width: s.width, height: s.height },
      hasTouch: s.touch,
      isMobile: s.touch,
    });
    const page = await ctx.newPage();
    const errors = await openWorld(page, hero());
    await page.evaluate(() => {
      const G = (window as any).T;
      G.enterZone('vt_tuyet', 'ra');
      G.prog.thap = { ...G.prog.thap, tang: 15, ruong: 7, cao: 18, phuc: { chien_y: 6, sen_lua: 1 } };
      G.enterZone('bt_thanh', 'van_tam');
      G.game.p.y += 60;
      G.openBook('pl');
    });
    await expect(page.locator('#sachTen')).toHaveText('Phúc lợi');
    const tap = (sel: string) => (s.touch ? page.locator(sel).tap() : page.locator(sel).click());
    await tap('[data-do="muc"][data-arg="thap"]');
    await expect(page.locator('.t-moc li')).toHaveCount(6);
    await playFor(page, 250);
    await page.screenshot({ path: info.outputPath('phuc-loi-thap.png') });
    expect(await bookLayout(page)).toEqual(GOOD_LAYOUT);
    expect(errors).toEqual([]);
    await ctx.close();
  });
}

test('hào quang Trăng Trong Lòng và vết chân Vết Sen', async ({ page }, info) => {
  const errors = await openWorld(page, hero());
  await page.evaluate(() => {
    const G = (window as any).T;
    for (const id of ['hao_trang_long', 'buoc_vet_sen', 'hieu_van_tam']) {
      G.ownNt(id);
      if (!Object.values(G.prog.nt.mac).includes(id)) G.wearNt(id);
    }
    G.game.p.x = 760;
    G.game.p.y = 1010;
  });
  await page.keyboard.down('KeyA');
  await playFor(page, 900);
  await page.screenshot({ path: info.outputPath('ngoai-trang-chay.png') });
  await page.keyboard.up('KeyA');
  await playFor(page, 300);
  await page.screenshot({ path: info.outputPath('ngoai-trang-dung.png') });
  expect(errors).toEqual([]);
});
