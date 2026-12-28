// Màn chơi ít chữ (T52, docs/59): nút chỉ có hình; rê chuột, đi phím Tab hoặc giữ ngón tay thì hiện tên và phím.
import { expect, test, type Page } from '@playwright/test';
import { SAVE_VERSION } from '../../../src/save/schema';
import { SCREENS, T, openWorld, playFor, richSave } from './chung';

const NUT = [
  ['#bChar', 'Nhân vật', 'C'],
  ['#bBag', 'Túi đồ', 'B'],
  ['#bArts', 'Tu luyện', 'L'],
  ['#bQuest', 'Nhiệm vụ', 'T'],
  ['#bQua', 'Phúc lợi', 'N'],
  ['#bPause', 'Cài đặt', 'Esc'],
];
const hero = () => ({ ...(richSave() as any), version: SAVE_VERSION, world: { zone: 'bt_thon', x: 640, y: 555 } });

/** Chữ người chơi đang thấy trong các khối này: bỏ phần ẩn, phần chỉ dành cho trình đọc màn hình */
const chuThay = (page: Page, sel: string) =>
  page.evaluate((q) => {
    const ra: string[] = [];
    for (const goc of document.querySelectorAll(q)) {
      const di = document.createTreeWalker(goc, NodeFilter.SHOW_TEXT);
      while (di.nextNode()) {
        const e = di.currentNode.parentElement!;
        const r = e.getBoundingClientRect();
        const s = di.currentNode.textContent!.trim();
        if (s && r.width > 1 && r.height > 1 && getComputedStyle(e).visibility != 'hidden') ra.push(s);
      }
    }
    return ra;
  }, sel);

/** Nhãn đang hiện: chữ, có nằm gọn trong màn, có che chính nút của nó, chữ có bé quá không */
const nhan = (page: Page, sel: string) =>
  page.evaluate((q) => {
    const h = document.querySelector<HTMLElement>('#nhan')!;
    const a = h.getBoundingClientRect();
    const b = document.querySelector(q)!.getBoundingClientRect();
    const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
    const c = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    const loi: string[] = [];
    if (h.hidden || !a.width) loi.push('không hiện');
    if (a.left < 0 || a.top < 0 || a.right > innerWidth || a.bottom > innerHeight) loi.push('ra ngoài màn');
    if (w > 1 && c > 1) loi.push('che nút');
    if (h.scrollWidth > h.clientWidth + 1) loi.push('tràn chữ');
    for (const e of h.children)
      if (
        parseFloat(getComputedStyle(e).fontSize) <
        (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--chu-nho')) || 13)
      )
        loi.push(`chữ bé ${e.textContent}`);
    return { chu: [...h.children].map((e) => e.textContent), loi };
  }, sel);

for (const s of SCREENS) {
  test.describe(s.name, () => {
    test.use({ viewport: { width: s.width, height: s.height }, hasTouch: s.touch, isMobile: s.touch });

    test('hàng nút và thanh chiêu không có chữ, nút vẫn đủ to', async ({ page }, info) => {
      const errors = await openWorld(page, hero());
      await playFor(page, 300);
      expect(await chuThay(page, '#top')).toEqual([]);
      // ô chiêu chỉ còn phím, số giây, số bình, và tầng cần tới của chiêu chưa mở
      const o = await chuThay(page, '#pad');
      expect(o.filter((c) => !/^(.|Cách|×\d+|\d+|Tầng \d)$/u.test(c))).toEqual([]);
      const nho = await page.evaluate(() =>
        [...document.querySelectorAll('#top button, #bMap, #kyNgo, #bThien, #pad .sk')]
          .map((e) => [e.id, e.getBoundingClientRect(), e.getAttribute('aria-label') ?? e.textContent!.trim()] as const)
          .filter(([, r, ten]) => r.width && (r.width < 44 || r.height < 44 || !ten))
          .map(([id]) => id),
      );
      expect(nho, 'nút nhỏ hơn 44 hoặc trình đọc màn hình không biết tên').toEqual([]);
      if (s.portrait) {
        // danh sách xổ ra ở điện thoại dọc thì có chữ, vì chỉ mở khi bấm
        await page.locator('#bMenu').tap();
        expect(await chuThay(page, '#menuList')).toEqual(NUT.map(([, ten]) => ten));
      }
      await page.screenshot({ path: info.outputPath('man-choi.png') });
      expect(errors).toEqual([]);
    });

    test('hình đứng một mình: hàng nút và trạng thái không viền ô, không nền, bốn góc trong suốt', async ({ page }) => {
      const errors = await openWorld(page, hero());
      await page.evaluate(() =>
        Object.assign((window as any).T.game.p, { shieldT: 9, shieldHp: 90, rage: 8.5, steel: 6, link: 3, linkT: 9 }),
      );
      await playFor(page, 300);
      const [soHinh, loi] = await page.evaluate(() => {
        const ra: string[] = [];
        let n = 0;
        const o = '#top .mn, #bMap, #ob, #buffs i, #than span, #kyNgo, #goal.gon, #bThien, #bNoi';
        for (const e of document.querySelectorAll<HTMLElement>(`${o}, ${o.replace(/,|$/g, ' img$&')}`)) {
          const r = e.getBoundingClientRect();
          if (!r.width) continue;
          const c = getComputedStyle(e);
          const ten = `${e.closest('[id]')!.id} ${e.tagName}`;
          if (c.boxShadow != 'none' || c.borderTopStyle != 'none') ra.push(`${ten} còn viền`);
          if (c.backgroundImage != 'none' || c.backgroundColor != 'rgba(0, 0, 0, 0)') ra.push(`${ten} còn nền`);
          if (!(e instanceof HTMLImageElement)) continue;
          n++;
          const k = document.createElement('canvas');
          [k.width, k.height] = [e.naturalWidth, e.naturalHeight];
          const g = k.getContext('2d')!;
          g.drawImage(e, 0, 0);
          const goc = [
            [0, 0],
            [k.width - 1, 0],
            [0, k.height - 1],
            [k.width - 1, k.height - 1],
          ];
          if (goc.some(([x, y]) => g.getImageData(x, y, 1, 1).data[3] > 60)) ra.push(`${ten} góc còn đặc`);
          if (!g.getImageData(0, 0, k.width, k.height).data.some((v, i) => i % 4 == 3 && v > 200)) ra.push(`${ten} trống`);
        }
        return [n, ra] as const;
      });
      expect(loi).toEqual([]);
      expect(soHinh).toBeGreaterThan(s.portrait ? 7 : 11);
      expect(errors).toEqual([]);
    });

    test('ô chiêu có khung (T65; màn chạm là vành đồng tròn, T98): khung hiện đủ, tranh chiêu nằm gọn trong lòng khung', async ({
      page,
    }) => {
      const errors = await openWorld(page, hero());
      await playFor(page, 300);
      const [soO, loi] = await page.evaluate(async (cham) => {
        const ra: string[] = [];
        let n = 0;
        const khung = new Set<string>();
        for (const e of document.querySelectorAll<HTMLImageElement>('#pad .ic img')) {
          const r = e.getBoundingClientRect();
          if (!r.width) continue;
          n++;
          const o = e.closest<HTMLElement>('.ic')!;
          const id = e.closest('.sk')!.id;
          const q = o.getBoundingClientRect();
          const nen = getComputedStyle(o).backgroundImage;
          if (cham) {
            if (!nen.startsWith('conic-gradient')) ra.push(`${id} mất vành đồng`);
            for (const t of [o, e]) if (getComputedStyle(t).borderRadius != '50%') ra.push(`${id} không tròn`);
          } else khung.add(/url\("?([^")]+)/.exec(nen)?.[1] ?? '');
          if (!e.naturalWidth) ra.push(`${id} hình rỗng`);
          const le = [r.left - q.left, r.top - q.top, q.right - r.right, q.bottom - r.bottom];
          const [it, nhieu] = cham ? [2.4, q.width * 0.1] : [q.width * 0.1, q.width * 0.18];
          if (le.some((v) => v < it || v > nhieu) || Math.max(...le) - Math.min(...le) > 1.5)
            ra.push(`${id} tranh lệch lòng khung`);
          // tranh nét cao thì phóng mịn, hình trong atlas thì giữ điểm ảnh
          const min = /#(net|vuong)$/.test(e.src);
          if ((getComputedStyle(e).imageRendering == 'pixelated') == min) ra.push(`${id} sai kiểu phóng`);
        }
        for (const k of khung) {
          const i = new Image();
          i.src = k;
          await i.decode().catch(() => ra.push(`không nạp được khung ${k}`));
          if (i.naturalWidth < 150) ra.push('khung nhỏ quá');
        }
        return [n, ra] as const;
      }, s.touch);
      expect(loi).toEqual([]);
      expect(soO).toBeGreaterThanOrEqual(8);
      expect(errors).toEqual([]);
    });

    if (!s.touch)
      test('rê chuột thì hiện tên và phím, rời ra thì mất; bấm nút là mở sách, nhãn không nằm lại', async ({ page }, info) => {
        const errors = await openWorld(page, hero());
        for (const [sel, ten, phim] of NUT) {
          await page.locator(sel).hover();
          await expect(page.locator('#nhan')).toBeVisible();
          expect(await nhan(page, sel), sel).toEqual({ chu: [ten, phim], loi: [] });
        }
        await page.screenshot({ path: info.outputPath('re-nut.png') });
        // ô chiêu: tên và phím hiện ngay (T76: trên ô không in chữ phím nữa), nán lại thì bảng chiêu mở và nhãn nhường chỗ
        await page.locator('#s0').hover();
        await expect(page.locator('#nhan')).toBeVisible();
        const ten = await page.locator('#s0').getAttribute('aria-label');
        expect(await nhan(page, '#s0')).toEqual({ chu: [ten, '1'], loi: [] });
        await expect(page.locator('#tips .s-tip')).toBeVisible();
        await expect(page.locator('#nhan')).toBeHidden();
        await page.mouse.move(s.width / 2, s.height / 2);
        await expect(page.locator('#tips .s-tip')).toBeHidden();
        // các chỗ khác trên màn chơi
        for (const sel of ['#hp', '#xp', '#ob', '#minimapName', '#minimapCv', '#minimapTroi', '#viec > div']) {
          await page.locator(sel).first().hover();
          await expect(page.locator('#nhan'), sel).toBeVisible();
          expect((await nhan(page, sel == '#minimapCv' ? '#minimapBox' : sel)).loi, sel).toEqual([]);
        }
        await page.mouse.move(s.width / 2, s.height / 2);
        await expect(page.locator('#nhan')).toBeHidden();
        await page.locator('#bBag').hover();
        await expect(page.locator('#nhan')).toBeVisible();
        await page.locator('#bBag').click();
        await expect(page.locator('#book')).toBeVisible();
        await expect(page.locator('#nhan')).toBeHidden();
        expect(errors).toEqual([]);
      });

    if (s.touch && !s.portrait)
      test('giữ ngón tay thì hiện tên mà không mở, chạm nhanh thì mở luôn', async ({ page }) => {
        const errors = await openWorld(page, hero());
        const r = (await page.locator('#bBag').boundingBox())!;
        const at = { x: r.x + r.width / 2, y: r.y + r.height / 2 };
        const cdp = await page.context().newCDPSession(page);
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [at] });
        await expect(page.locator('#nhan')).toBeVisible();
        await expect(page.locator('#nhan')).toHaveText('Túi đồ');
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        await playFor(page, 300);
        await expect(page.locator('#book')).toBeHidden();
        await expect(page.locator('#nhan')).toBeHidden();
        await page.locator('#bBag').tap();
        await expect(page.locator('#book')).toBeVisible();
        await playFor(page, 600);
        await expect(page.locator('#nhan')).toBeHidden();
        expect(errors).toEqual([]);
      });

    test('trạng thái trên người thành ô hình có số; chỉ dẫn hiện vài giây rồi thu vào ngọn đèn', async ({ page }, info) => {
      const errors = await openWorld(page, hero());
      await page.evaluate(() =>
        Object.assign((window as any).T.game.p, { shieldT: 9, shieldHp: 1243, rage: 8.5, haste: 6.5, link: 3, linkT: 9 }),
      );
      await expect(page.locator('#buffs i')).toHaveCount(4);
      await expect(page.locator('#buffs')).toContainText('Khiên 1243');
      await expect(page.locator('#buffs')).toContainText('Cuồng nộ');
      expect((await chuThay(page, '#buffs')).filter((c) => !/^[×\d,k]+$/.test(c))).toEqual([]);
      expect(
        await page.evaluate(() => [...document.querySelectorAll('#buffs img')].every((e) => (e as any).naturalWidth > 0)),
      ).toBe(true);
      // câu chỉ dẫn: đọc được lúc mới hiện, bảy giây sau chỉ còn ngọn đèn, chữ vẫn nằm trong trang
      const cau = page.locator('#goal span');
      await expect(cau).toBeVisible();
      const chu = (await cau.textContent())!;
      await page.screenshot({ path: info.outputPath('1-du-chu.png') });
      // gỡ trạng thái, kẻo hàng hình hết giờ đúng lúc rê chuột làm ngọn đèn dời chỗ
      await page.evaluate(() => Object.assign((window as any).T.game.p, { shieldT: 0, rage: 0, haste: 0, linkT: 0 }));
      await playFor(page, 7600);
      await expect(page.locator('#goal')).toHaveClass(/gon/);
      await expect(cau).toBeHidden();
      await expect(page.locator('#goal')).toContainText(chu.slice(0, 12));
      await page.screenshot({ path: info.outputPath('2-gon.png') });
      if (s.touch) {
        await page.locator('#goal').tap();
      } else {
        await page.locator('#goal').hover();
        expect(await nhan(page, '#goal')).toEqual({ chu: ['Chỉ dẫn', chu], loi: [] });
        await page.locator('#goal').click();
      }
      await expect(cau).toBeVisible();
      expect(errors).toEqual([]);
    });
  });
}

test('đổi phím trong Cài đặt thì nhãn ghi phím mới', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.addInitScript(() => localStorage.setItem('lkk.tuyChon', JSON.stringify({ phim: { KeyB: 'KeyX' } })));
  const errors = await openWorld(page, hero());
  await page.locator('#bBag').hover();
  await expect(page.locator('#nhan')).toBeVisible();
  expect((await nhan(page, '#bBag')).chu).toEqual(['Túi đồ', 'X']);
  await page.mouse.move(640, 400);
  await page.keyboard.press('KeyX');
  await expect(page.locator('#book')).toBeVisible();
  expect(await T<string>(page, 'T.game.mode')).toBe('world');
  expect(errors).toEqual([]);
});

test('máy tắt hoạt ảnh: có câu nhắc; chọn Chuyển động Đủ thì hình và giao diện chuyển động lại, nhớ sau khi tải lại', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors = await openWorld(page, hero());
  /** Số khối giảm chuyển động của giao diện đang có tác dụng */
  const khoi = () =>
    page.evaluate(() => {
      let n = 0;
      for (const to of [...document.styleSheets].filter((q) => !q.href || q.href.startsWith(location.origin)))
        for (const r of to.cssRules)
          if (r instanceof CSSMediaRule && r.media.mediaText.includes('reduced-motion') && matchMedia(r.media.mediaText).matches)
            n++;
      return n;
    });
  expect(await khoi()).toBeGreaterThan(5);
  await expect(page.locator('#news')).toContainText('Máy đang tắt hoạt ảnh', { timeout: 8000 });
  await page.locator('#bPause').click();
  await page.getByRole('tab', { name: 'Hình, tiếng' }).click();
  await page.getByRole('group', { name: 'Chuyển động' }).getByRole('button', { name: 'Đủ', exact: true }).click();
  expect(await khoi()).toBe(0);
  await page.reload();
  await expect.poll(khoi).toBe(0);
  expect(errors).toEqual([]);
});
