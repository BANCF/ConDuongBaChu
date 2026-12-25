// Tên nổi trong khu: không chữ nào đè chữ nào, tên khu lúc vừa vào không bị tên người chen vào.
import { expect, test, type Page } from '@playwright/test';
import { QUAI } from '../../../src/data/quai';
import { SCREENS, openWorld, playFor } from './chung';

const TINH_ANH = Object.values(QUAI)
  .filter((q) => q.elite)
  .map((q) => q.name);

interface Label {
  s: string;
  l: number;
  r: number;
  t: number;
  b: number;
}

/** Ghi lại mọi dòng tên vẽ trong từng khung hình, đổi ra điểm ảnh của trang. Bỏ dấu ! và số sát thương. */
const watchLabels = (page: Page) =>
  page.addInitScript(() => {
    const w = window as any;
    w.nhan = [];
    let now: unknown[] = [];
    const proto = CanvasRenderingContext2D.prototype;
    const { clearRect, fillText } = proto;
    proto.clearRect = function (...a) {
      if (this.canvas.id === 'tx') {
        w.nhan = now;
        now = [];
      }
      return clearRect.apply(this, a);
    };
    proto.fillText = function (s: string, x: number, y: number, ...m) {
      const floating = (w.T?.game?.texts ?? []).some((q: { s: string }) => String(q.s) === String(s));
      if (this.canvas.id === 'tx' && s.length > 2 && !floating) {
        const k = this.canvas.width / this.canvas.getBoundingClientRect().width;
        const half = this.measureText(s).width / 2;
        const size = parseFloat(/([\d.]+)px/.exec(this.font)![1]);
        now.push({ s, l: (x - half) / k, r: (x + half) / k, t: (y - size) / k, b: y / k });
      }
      return fillText.call(this, s, x, y, ...m);
    };
  });

const labels = (page: Page) => page.evaluate(() => (window as any).nhan as Label[]);
const hit = (a: Label, b: Label) => a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b;
const clashes = (list: Label[]) =>
  list.flatMap((a, i) => list.slice(i + 1).flatMap((b) => (hit(a, b) ? [`${a.s} | ${b.s}`] : [])));

for (const sc of SCREENS) {
  test.describe(sc.name, () => {
    test.use({ viewport: { width: sc.width, height: sc.height }, hasTouch: sc.touch });
    test('tên khu và tên người ở thôn, bầy quái đứng chụm: chữ không đè nhau', async ({ page }, info) => {
      await watchLabels(page);
      const errors = await openWorld(page);
      // đứng giữa đám người, giữ tên khu trên màn
      await page.evaluate(() => {
        const { game, world } = (window as any).T;
        const n = world.zone.npcs[0];
        Object.assign(game.p, { x: n.x + 14, y: n.y + 26 });
        game.zoneBanner = { name: 'Vọng Tuyết Thôn', sub: 'Vùng an toàn', t: 60 };
      });
      await expect(page.locator('#mid')).toContainText('Vọng Tuyết Thôn');
      await playFor(page, 700);
      await page.screenshot({ path: info.outputPath('vao-thon.png') });
      const mid = await page.evaluate(() => {
        const range = document.createRange();
        range.selectNodeContents(document.querySelector('#mid')!);
        const r = range.getBoundingClientRect();
        return { s: 'tên khu', l: r.left, r: r.right, t: r.top, b: r.bottom };
      });
      expect(clashes([mid, ...(await labels(page))])).toEqual([]);
      await page.evaluate(() => ((window as any).T.game.zoneBanner = null));
      await expect.poll(async () => (await labels(page)).length).toBeGreaterThan(0);
      expect(clashes(await labels(page))).toEqual([]);

      // bầy quái chụm quanh mình, con nào cũng để ý mình và đang mất máu
      await page.evaluate(() => (window as any).T.enterZone('bt_nguyen', null, '', { x: 455, y: 390 }));
      await page.waitForFunction(() => {
        const { game, world } = (window as any).T;
        return world.zone?.id === 'bt_nguyen' && !game.travel?.loading && game.foes.length > 5;
      });
      const seen = await page.evaluate(async () => {
        const { game } = (window as any).T;
        const frames: unknown[] = [];
        for (let i = 0; i < 12; i++) {
          game.p.hp = game.p.max ?? game.p.hp;
          game.zoneBanner = null;
          game.foes.slice(0, 10).forEach((e: any, n: number) => {
            Object.assign(e, {
              x: game.p.x + 30 + (n % 4) * 13,
              y: game.p.y - 20 + n * 5,
              aggro: true,
              born: 0,
              hp: e.max * 0.6,
            });
          });
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
          frames.push((window as any).nhan);
        }
        return frames as { s: string; l: number; r: number; t: number; b: number }[][];
      });
      await page.screenshot({ path: info.outputPath('bay-quai.png') });
      const last = seen.slice(3);
      expect(last.flatMap(clashes)).toEqual([]);
      // vẫn phải đọc được tên quái, không phải ẩn hết cho khỏi đè
      expect(Math.min(...last.map((f) => f.filter((x) => x.s.includes('·')).length))).toBeGreaterThan(0);
      // cả bầy cùng loại đang đánh cũng chỉ một con mang tên (T52); tinh anh thì con nào cũng ghi
      const lap = (f: { s: string }[]) => {
        const ten = f.map((x) => x.s).filter((x) => x.includes('·') && !TINH_ANH.some((t) => x.startsWith(t)));
        return ten.length - new Set(ten).size;
      };
      expect(Math.max(...last.map(lap))).toBe(0);
      expect(errors).toEqual([]);
    });
  });
}
