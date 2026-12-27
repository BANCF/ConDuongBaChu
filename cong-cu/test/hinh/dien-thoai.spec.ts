// Bài kiểm trình duyệt T98: điện thoại cầm ngang. Nút chiêu gọn trong góc, khối trái nhỏ, chữ trong mọi trang sổ không tràn, không đè nhau.
import { expect, test } from '@playwright/test';
import { T, fullSave, openWorld, overlaps, playFor } from './chung';

const MAY = [
  { width: 667, height: 375 },
  { width: 740, height: 360 },
  { width: 844, height: 390 },
];

for (const may of MAY) {
  test.describe(`${may.width}x${may.height}`, () => {
    test.use({ viewport: may, hasTouch: true, isMobile: true });

    test('màn chơi: nút không đè nhau, đủ to để chạm, không ra ngoài, không che giữa màn', async ({ page }, info) => {
      await openWorld(page, fullSave());
      await playFor(page, 500);
      expect(await overlaps(page, '#top button, #bWho, #minimapBox, .sk .ic, #atk .ic')).toEqual([]);
      const o = await page.evaluate(() => {
        const khung = (sel: string) =>
          [...document.querySelectorAll<HTMLElement>(sel)]
            .filter((e) => e.checkVisibility())
            .map((e) => ({ id: e.id || e.closest('[id]')?.id, r: e.getBoundingClientRect() }));
        const nut = khung('.sk .ic, #atk .ic');
        const bars = document.querySelector('#bars')!.getBoundingClientRect();
        return {
          nho: nut.filter((n) => n.r.width < 44 || n.r.height < 44).map((n) => n.id),
          ngoai: nut
            .filter((n) => n.r.left < 0 || n.r.top < 0 || n.r.right > innerWidth + 1 || n.r.bottom > innerHeight + 1)
            .map((n) => n.id),
          // nút chiêu và khối trái đứng yên trong góc của mình, giữa màn để trống mà nhìn quái
          trai: Math.max(...khung('#hp, #mp, #xp, #bWho').map((k) => k.r.right)) / innerWidth,
          caoTrai: bars.height ? khung('#hp, #mp, #xp').reduce((a, k) => Math.max(a, k.r.bottom), 0) / innerHeight : 1,
          phai: (innerWidth - Math.min(...nut.map((n) => n.r.left))) / innerWidth,
        };
      });
      expect(o.nho).toEqual([]);
      expect(o.ngoai).toEqual([]);
      expect(o.trai, 'khối trái').toBeLessThan(0.36);
      expect(o.caoTrai, 'khối trái').toBeLessThan(0.26);
      expect(o.phai, 'cụm nút').toBeLessThan(0.36);
      await page.screenshot({ path: info.outputPath('man-choi.png') });
    });

    test('mọi trang sổ: chữ không tràn ô, không đè chữ bên cạnh, không ra khỏi trang', async ({ page }) => {
      await page.goto('./?thu&nhanvat');
      await page.getByRole('button', { name: 'Vào bằng nhân vật thử' }).click();
      await page.waitForSelector('#game:not([hidden])');
      await playFor(page, 400);
      await T(page, "T.openBook('nv')");
      const the = page.locator('#sachThe button');
      const loi: string[] = [];
      for (let i = 0; i < (await the.count()); i++) {
        await the.nth(i).evaluate((b) => (b as HTMLElement).click());
        await playFor(page, 60);
        loi.push(...(await page.evaluate(chuXau)).map((x) => `trang ${i}: ${x}`));
      }
      expect(loi).toEqual([]);
    });
  });
}

/** Chạy trong trang: chữ tràn khỏi ô của nó, chữ đè lên ô bên cạnh, chữ ra khỏi mép trang sách */
function chuXau(): string[] {
  const ra = new Set<string>();
  const hien = (e: Element) => (e as HTMLElement).checkVisibility() && e.getBoundingClientRect().width > 1;
  for (const e of document.querySelectorAll<HTMLElement>('#book *')) {
    // dãy sao phẩm cấp cố ý rộng hơn ô, nút có chấm đỏ thì chấm thò ra ngoài nút
    if (e.tagName == 'S' || e.classList.contains('cham') || !hien(e)) continue;
    if (![...e.childNodes].some((c) => c.nodeType == 3 && c.textContent!.trim())) continue;
    const kieu = getComputedStyle(e);
    const chu = e.textContent!.trim().slice(0, 28);
    if (kieu.display != 'inline' && kieu.position != 'absolute' && e.scrollWidth > e.clientWidth + 2) ra.add(`tràn "${chu}"`);
    const dai = document.createRange();
    dai.selectNodeContents(e);
    const t = dai.getBoundingClientRect();
    const trang = e.closest('.s-trang')?.getBoundingClientRect();
    if (trang && t.right > trang.right - 4) ra.add(`ra khỏi trang "${chu}"`);
    if (kieu.position == 'absolute') continue;
    for (const k of e.parentElement!.children) {
      if (k == e || !hien(k) || getComputedStyle(k).position == 'absolute') continue;
      const q = k.getBoundingClientRect();
      if (Math.min(q.right, t.right) - Math.max(q.left, t.left) > 1 && Math.min(q.bottom, t.bottom) - Math.max(q.top, t.top) > 3)
        ra.add(`"${chu}" đè ô bên cạnh`);
    }
  }
  return [...ra];
}
