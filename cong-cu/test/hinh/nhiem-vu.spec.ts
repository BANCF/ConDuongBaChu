// Nhiệm vụ và nói chuyện trên màn hình (T07, T08): nhận, làm, trả bằng phím, chuột và cảm ứng; bố cục hộp thoại và trang Nhiệm vụ.
import { expect, test, type Page } from '@playwright/test';
import { ZONES } from '../../../src/data/the-gioi/dai-luc';
import { GOOD_LAYOUT, SCREENS, bookLayout, fullSave, openWorld, playFor, SLOW } from './chung';

const TEN_KHU_DAI = Object.values(ZONES).reduce((a, b) => (b.name.length > a.name.length ? b : a)).name;

const HOME: Record<string, string> = { tuyet: 'bt_thon', truc: 'un_trai', viem: 'hs_tran', dao: 'hc_thon' };

const newborn = (reg = 'tuyet') =>
  fullSave({
    build: { reg, org: 'tien', path: ['linh'], root: ['hoa', 'loi'], wp: [] },
    world: { zone: HOME[reg], x: 640, y: 640 },
  });

/** Đứng ngay trước mặt một người */
const near = async (page: Page, id: string) => {
  await page.evaluate((id) => {
    const T = (window as any).T;
    const n = T.world.zone.npcs.find((k: any) => k.id == id);
    T.game.p.x = n.x;
    T.game.p.y = n.y + 28;
  }, id);
  await playFor(page, 600);
};

const nv = (page: Page) => page.evaluate(() => JSON.parse(JSON.stringify((window as any).T.prog.nv)));
const saved = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('lkk.o1')!).progress.nv);

/** Hộp thoại nằm gọn trong màn, chữ không tràn, nút đủ to */
const talkLayout = (page: Page) =>
  page.evaluate(() => {
    const box = document.querySelector('#thoaiHop')!.getBoundingClientRect();
    const out: string[] = [];
    if (box.left < -1 || box.right > innerWidth + 1 || box.bottom > innerHeight + 1 || box.top < 0) out.push('hộp ra ngoài màn');
    for (const s of ['#thoaiCau', '#thoaiTen', '#thoaiChon', '#thoaiThuong', '#thoaiMat', '#bThoaiBo']) {
      const e = document.querySelector(s) as HTMLElement;
      const r = e.getBoundingClientRect();
      if (r.width && (r.left < box.left || r.right > box.right + 1 || r.bottom > box.bottom + 1)) out.push(`${s} tràn`);
      if (
        r.width &&
        parseFloat(getComputedStyle(e).fontSize) <
          (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--chu-nho')) || 13)
      )
        out.push(`${s} chữ nhỏ`);
    }
    for (const b of document.querySelectorAll('#thoaiChon button, #bThoaiBo')) {
      const r = b.getBoundingClientRect();
      if (r.width && r.height < 43.5) out.push(`nút ${b.textContent} thấp ${r.height}`);
    }
    const name = document.querySelector('#thoaiTen')!.getBoundingClientRect();
    const skip = document.querySelector('#bThoaiBo')!.getBoundingClientRect();
    const range = document.createRange();
    range.selectNodeContents(document.querySelector('#thoaiTen')!);
    const nr = range.getBoundingClientRect();
    if (skip.width && name.width && nr.right > skip.left && nr.bottom > skip.top + 8 && nr.top < skip.bottom - 8)
      out.push('tên đè nút Bỏ qua');
    if (document.documentElement.scrollWidth > innerWidth) out.push('cuộn ngang');
    return out;
  });

test('người mới mở trang Nhiệm vụ trước khi nhận việc đầu tiên: trang hiện đủ, không lỗi', async ({ page }) => {
  const errors = await openWorld(page, newborn());
  await page.keyboard.press('KeyT');
  await expect(page.locator('#sachPhai')).toContainText('Tỉnh giữa gió tuyết');
  await playFor(page, 300);
  expect(errors).toEqual([]);
});

test('máy chậm, bấm liền ba lần trong một khung hình: không câu thoại nào bị nhảy qua', async ({ page }) => {
  await openWorld(page, newborn());
  await near(page, 'hanbatung');
  await page.keyboard.press('KeyE');
  await expect(page.locator('#thoai')).toBeVisible();
  const at = await page.evaluate(() => {
    const T = (window as any).T;
    const press = () => window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE', bubbles: true }));
    // lần một hiện hết câu, lần hai sang câu sau, lần ba chỉ được hiện hết câu mới
    for (let i = 0; i < 3; i++) press();
    return { i: T.game.talk.i, chu: document.querySelector('#thoaiHien')!.textContent };
  });
  expect(at.i).toBe(1);
  expect(at.chu!.length).toBeGreaterThan(10);
});

for (const s of SCREENS) {
  test.describe(`nhiem-vu ${s.name}`, () => {
    test.use({ viewport: { width: s.width, height: s.height }, hasTouch: s.touch, isMobile: s.touch });

    test('nhận việc, trả việc, nhận vũ khí; tải lại không mất', async ({ page }, info) => {
      test.setTimeout(120_000 * SLOW);
      const errors = await openWorld(page, newborn());
      const shot = (n: string) => page.screenshot({ path: info.outputPath(`${n}.png`) });
      if (s.touch) await page.touchscreen.tap(s.width / 2, s.height * 0.4);
      const talk = page.locator('#bTalk');
      const box = page.locator('#thoai');
      const next = () => (s.touch ? page.locator('#thoaiHop').tap({ position: { x: 60, y: 60 } }) : page.keyboard.press('KeyE'));
      // máy chậm thì đồng hồ trong game đi chậm hơn: chờ hết khoảng nghỉ sau lần nói trước rồi mới bấm
      const open = async () => {
        await page.waitForFunction(() => {
          const { game } = (window as any).T;
          return !game.talk && game.t - (game.talkEnd ?? -9) > 0.6;
        });
        await (s.touch ? talk.tap() : page.keyboard.press('KeyE'));
        await expect(box).toBeVisible();
      };
      const skip = async () => {
        if (s.touch) await page.locator('#bThoaiBo').tap();
        else await page.keyboard.press('Escape');
      };

      // vào game: không tự mở thoại, dòng theo dõi chỉ người có việc, chưa có bình
      await expect(box).toBeHidden();
      await expect(page.locator('#viec')).toContainText('Gặp Hàn Bá Tùng');
      await expect(page.locator('#viec')).toContainText('bước');
      expect(await page.evaluate(() => (window as any).T.game.p.potions)).toBe(0);

      await near(page, 'hanbatung');
      await expect(talk).toContainText('Nói chuyện');
      await open();
      await expect(box).toBeVisible();
      // chữ hiện dần: khung không đổi chiều cao, đọc màn hình thấy đủ câu ngay
      const h0 = await page.locator('#thoaiHop').evaluate((e) => e.getBoundingClientRect().height);
      await expect(page.locator('#thoaiDoc')).toContainText('khỏi đống tuyết bên bờ suối.');
      expect(await page.locator('#thoaiHien').textContent()).not.toContain('bờ suối');
      await next();
      await expect(page.locator('#thoaiHien')).toContainText('bên bờ suối.');
      expect(await page.locator('#thoaiHop').evaluate((e) => e.getBoundingClientRect().height)).toBeCloseTo(h0, 0);
      expect(await talkLayout(page)).toEqual([]);
      await next();
      await expect(page.locator('#thoaiTen')).toHaveText('Hàn Bá Tùng');
      await next();
      await expect(page.locator('#thoai')).toHaveClass(/het/);
      expect(await talkLayout(page)).toEqual([]);
      await shot('1-noi');
      // đang nói thì nút chiêu cất đi, người đứng yên
      await expect(page.locator('#pad')).toBeHidden();

      // bỏ qua tới lựa chọn, để sau rồi nói lại
      await skip();
      await next();
      await expect(page.locator('#thoaiChon button')).toHaveCount(2);
      expect(await talkLayout(page)).toEqual([]);
      await shot('2-chon');
      if (s.touch) await page.locator('[data-ma="thoi"]').tap();
      else await page.keyboard.press('Digit2');
      await expect(box).toBeHidden();
      expect((await nv(page)).active).toEqual({});
      await playFor(page, 700);
      await open();
      await expect(box).toBeVisible();
      await skip();
      await next();
      if (s.touch) await page.locator('[data-ma="nhan"]').tap();
      else await page.locator('[data-ma="nhan"]').click();
      await expect(box).toBeHidden();
      expect((await nv(page)).active).toEqual({ bt1: [] });
      expect((await saved(page)).active).toEqual({ bt1: [] });
      await expect(page.locator('#viec')).toContainText('Về gặp Bạch Tố Cầm');

      // tải lại trang giữa chừng: việc còn nguyên
      await page.reload();
      await page.waitForSelector('#saves:not([hidden])');
      await page.locator('#slot-1 [data-act="play"]').click();
      await page.waitForFunction(() => (window as any).T?.world?.zone?.id && !(window as any).T.game?.travel?.loading);
      await expect(page.locator('#viec')).toContainText('Về gặp Bạch Tố Cầm');
      if (s.touch) await page.touchscreen.tap(s.width / 2, s.height * 0.4);

      // trả việc số 1: có bình; nhận việc số 2 thì sói gầy hiện ra
      await near(page, 'bachtocam');
      await open();
      await expect(box).toBeVisible();
      await skip();
      await expect(box).toBeHidden();
      expect(await page.evaluate(() => (window as any).T.game.p.potions)).toBe(4);
      expect((await saved(page)).done).toEqual(['bt1']);
      await near(page, 'thachdainguu');
      await open();
      await skip();
      await next();
      await page.locator('[data-ma="nhan"]').click();
      await expect
        .poll(() => page.evaluate(() => (window as any).T.game.foes.filter((e: any) => e.packId == 'bt_thon_gay').length))
        .toBe(3);
      await playFor(page, 700);

      // xong việc số 2: Hệ Thống thức tỉnh, rồi bảng chọn vũ khí hiện ngay
      await page.evaluate(() => (window as any).T.bumpGoal('bt2', 0, 3));
      await expect(page.locator('#viec .xong')).toContainText('Về gặp Thạch Đại Ngưu');
      await open();
      await expect(box).toBeVisible();
      for (let i = 0; i < 12 && !(await page.locator('#thoai.ht').count()); i++) await next();
      await expect(page.locator('#thoaiTen')).toHaveText('Hệ Thống');
      await next();
      expect(await talkLayout(page)).toEqual([]);
      await shot('3-he-thong');
      await skip();
      await expect(page.locator('#smithDlg')).toBeVisible();
      expect((await saved(page)).done).toEqual(['bt1', 'bt2']);
      expect(errors).toEqual([]);
    });

    test('trang Nhiệm vụ: danh sách, chi tiết, bật tắt theo dõi, bố cục', async ({ page }, info) => {
      const save = fullSave({ build: { reg: 'tuyet', org: 'tien', path: ['linh'], root: ['hoa', 'loi'], wp: ['kiem'] } });
      const errors = await openWorld(page, save);
      await page.evaluate(() => {
        const T = (window as any).T;
        Object.assign(T.prog.nv, {
          active: { bt4: [4, 8], btp2: [2], ht1: [3] },
          done: ['bt1', 'bt2', 'bt3'],
          theo: ['bt4', 'btp2', 'ht1'],
          diem: 2,
        });
        T.emit('quest');
      });
      await expect(page.locator('#viec')).toContainText('Nhặt hàn tinh 4/6');
      // dòng theo dõi không đè lên nút nào, tên khu; vùng cần chạm bên trái thì được, vì khối này không bắt chạm
      const bad = await page.evaluate(() => {
        const a = document.querySelector('#viec')!.getBoundingClientRect();
        return [...document.querySelectorAll('.sk .ic, #top button, #minimap')]
          .filter((e) => {
            const b = e.getBoundingClientRect();
            return (
              b.width &&
              getComputedStyle(e).visibility != 'hidden' &&
              Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 &&
              Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2
            );
          })
          .map((e) => e.id || e.className);
      });
      expect(bad).toEqual([]);
      await page.evaluate(() => {
        (window as any).T.game.zoneBanner = { name: 'Hàn Uyên Tuyết Nguyên', sub: 'Luyện Khí', t: 3 };
      });
      await expect(page.locator('#mid')).toContainText('Hàn Uyên');
      const title = await page.evaluate(() => {
        // đo đúng chỗ có chữ: thẻ small là khối rộng hết màn
        const walk = document.createTreeWalker(document.querySelector('#mid')!, NodeFilter.SHOW_TEXT);
        const text: DOMRect[] = [];
        while (walk.nextNode()) {
          const r = document.createRange();
          r.selectNodeContents(walk.currentNode);
          text.push(...r.getClientRects());
        }
        return [...document.querySelectorAll('#viec > div, #top button')].filter((e) => {
          const b = e.getBoundingClientRect();
          return text.some(
            (t) =>
              t.width &&
              b.width &&
              Math.min(t.right, b.right) - Math.max(t.left, b.left) > 2 &&
              Math.min(t.bottom, b.bottom) - Math.max(t.top, b.top) > 2,
          );
        }).length;
      });
      expect(title, 'tên khu đè dòng theo dõi hoặc hàng nút').toBe(0);
      // đo lại với phông rộng và tên khu dài nhất trong game, kèm kiểm tra khi có #boss hoặc #secretBar
      const wideFont = await page.addStyleTag({
        content: '#mid, #bars, #minimap { font-family: Verdana, "DejaVu Sans", sans-serif !important; }',
      });
      await page.evaluate((ten) => {
        (window as any).T.game.zoneBanner = { name: ten, sub: 'Luyện Khí', t: 10 };
      }, TEN_KHU_DAI);
      await playFor(page, 260);
      const midClashes = (mode: '' | 'boss' | 'secret' = '') =>
        page.evaluate((m) => {
          const boss = document.querySelector<HTMLElement>('#boss')!;
          const sb = document.querySelector<HTMLElement>('#secretBar')!;
          const oldBoss = boss.hidden;
          const oldSb = sb.hidden;
          if (m == 'boss') {
            boss.hidden = false;
            boss.querySelector('b')!.textContent = 'Hàn Uyên Bạch Hổ';
          }
          if (m == 'secret') {
            sb.hidden = false;
            sb.textContent = 'Vấn Tâm Tháp · Tầng 10 / 30 · 01:45';
          }
          try {
            const walk = document.createTreeWalker(document.querySelector('#mid')!, NodeFilter.SHOW_TEXT);
            const text: DOMRect[] = [];
            while (walk.nextNode()) {
              const r = document.createRange();
              r.selectNodeContents(walk.currentNode);
              text.push(...r.getClientRects());
            }
            const sel =
              '#viec > div, #top button, #minimapBox, #bMap, #hp, #mp, #xp, #bWho' +
              (m == 'boss' ? ', #boss' : m == 'secret' ? ', #secretBar' : '');
            const bad: string[] = [];
            for (const t of text) {
              if (t.width && (t.left < -1 || t.right > innerWidth + 1)) bad.push('tràn ngang');
            }
            for (const e of document.querySelectorAll(sel)) {
              const b = e.getBoundingClientRect();
              if (
                b.width &&
                getComputedStyle(e).visibility != 'hidden' &&
                text.some(
                  (t) =>
                    t.width &&
                    Math.min(t.right, b.right) - Math.max(t.left, b.left) > 2 &&
                    Math.min(t.bottom, b.bottom) - Math.max(t.top, b.top) > 2,
                )
              ) {
                bad.push(e.id || e.className);
              }
            }
            return bad;
          } finally {
            boss.hidden = oldBoss;
            sb.hidden = oldSb;
          }
        }, mode);
      expect(await midClashes(), 'tên khu dài phông rộng bị đè hoặc tràn').toEqual([]);
      expect(await midClashes('boss'), 'tên khu đè thanh máu trùm').toEqual([]);
      expect(await midClashes('secret'), 'tên khu đè dòng bí cảnh').toEqual([]);
      await wideFont.evaluate((e) => (e as Element).remove());
      await playFor(page, 100);
      await page.screenshot({ path: info.outputPath('0-hud.png') });

      if (s.touch) await page.evaluate(() => (window as any).T.openBook('viec'));
      else await page.keyboard.press('KeyT');
      const book = page.locator('#book');
      await expect(book).toBeVisible();
      await expect(book).toContainText('Đang làm');
      await expect(book).toContainText('Điểm Hệ Thống: 2');
      expect(await bookLayout(page)).toEqual(GOOD_LAYOUT);
      await page.screenshot({ path: info.outputPath('1-trang.png') });
      await page.locator('.v-dong', { hasText: 'Hàn tinh' }).first().click();
      await expect(book).toContainText('4/6');
      await page.screenshot({ path: info.outputPath('2-chi-tiet.png') });
      const follow = page.locator('[data-do="theo"]');
      await expect(follow).toHaveText('Bỏ theo dõi');
      await follow.click();
      await expect(follow).toHaveText('Theo dõi');
      expect((await nv(page)).theo).toEqual(['btp2', 'ht1']);
      expect(errors).toEqual([]);
    });

    test('bảng tin ba dòng dài không đè ô chiêu, cần điều khiển, dòng việc, thanh sinh lực', async ({ page }, info) => {
      const save = fullSave({
        build: { reg: 'tuyet', org: 'tien', path: ['linh', 'the', 'hon'], root: ['hoa', 'bang', 'loi'], wp: ['kiem', 'truong'] },
      });
      const errors = await openWorld(page, save);
      await page.evaluate(() => {
        const T = (window as any).T;
        Object.assign(T.prog.nv, {
          active: { bt4: [4, 8], btp2: [2], ht1: [3] },
          done: ['bt1', 'bt2', 'bt3'],
          theo: ['bt4', 'btp2', 'ht1'],
          diem: 2,
        });
        T.emit('quest');
      });
      if (s.touch) await page.touchscreen.tap(s.width / 2, s.height * 0.4);
      const pushThree = () =>
        page.evaluate(() => {
          const T = (window as any).T;
          T.pushNews('Linh Mạch Hiện ở Hàn Uyên Tuyết Nguyên: linh khí tràn ra, còn 4 phút', '#ffd98a');
          T.pushNews('Thiên Kiếp đánh bật: mất 420 tu vi, lần sau ngưng tụ 85%', '#ff9a8a');
          T.pushNews('Xong việc: Nhặt hàn tinh trên tuyết nguyên. Về gặp Hàn Bá Tùng', '#9fe58a');
        });
      await pushThree();
      await playFor(page, 280);
      await expect(page.locator('#news p')).toHaveCount(3);
      const newsBad = () =>
        page.evaluate(() => {
          const box = document.querySelector<HTMLElement>('#news')!;
          const r = box.getBoundingClientRect();
          const out: string[] = [];
          if (!r.width || !r.height) return ['bảng tin ẩn'];
          if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1)
            out.push('bảng tin ra ngoài màn');
          const sel = '.sk, .sk .ic, #stick, #viec > div, #hp, #mp, #xp, #bWho, #top button, #minimapBox, #bMap';
          for (const e of document.querySelectorAll(sel)) {
            const q = e.getBoundingClientRect();
            if (!q.width || !q.height || getComputedStyle(e).visibility == 'hidden') continue;
            const w = Math.min(r.right, q.right) - Math.max(r.left, q.left);
            const h = Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top);
            if (w > 1 && h > 1) out.push(`đè ${e.id || e.className}`);
          }
          return out;
        });
      expect(await newsBad(), 'bảng tin phông game').toEqual([]);
      await page.screenshot({ path: info.outputPath('news-3-dong.png') });
      await page.addStyleTag({ content: '#news, #bars { font-family: Verdana, "DejaVu Sans", sans-serif !important; }' });
      await playFor(page, 260);
      expect(await newsBad(), 'bảng tin phông rộng').toEqual([]);
      expect(errors).toEqual([]);
    });
  });
}

test.describe('chuong-dau', () => {
  for (const reg of Object.keys(HOME)) {
    test(`${reg}: hai câu đầu của việc số 1 và người giao đứng đúng chỗ`, async ({ page }, info) => {
      const errors = await openWorld(page, newborn(reg));
      const who = await page.evaluate(() => (window as any).T.trackLines()[0].way);
      expect(who.zone).toBe(HOME[reg]);
      await page.evaluate((w) => {
        const T = (window as any).T;
        T.game.p.x = w.x;
        T.game.p.y = w.y + 28;
      }, who);
      await playFor(page, 700);
      await page.keyboard.press('KeyE');
      await expect(page.locator('#thoai')).toBeVisible();
      await page.keyboard.press('KeyE');
      expect(await talkLayout(page)).toEqual([]);
      await page.keyboard.press('KeyE');
      await playFor(page, 100);
      await page.keyboard.press('KeyE');
      await playFor(page, 100);
      expect(await talkLayout(page)).toEqual([]);
      await page.screenshot({ path: info.outputPath(`${reg}.png`) });
      expect(errors).toEqual([]);
    });
  }
});
