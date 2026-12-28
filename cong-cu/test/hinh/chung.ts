// Dùng chung cho bài kiểm trình duyệt: nhân vật có sẵn đủ đồ, và thao tác tạo nhân vật mới như người chơi.
import { expect, type Page } from '@playwright/test';
import { DEFAULT_LOOK } from '../../../src/data/ngoai-hinh';
import { SAVE_VERSION } from '../../../src/save/schema';

/** Máy chạy bài trên GitHub không có card hình, vẽ vài khung mỗi giây: bài dài được nhiều giờ hơn */
export const SLOW = process.env.CI ? 3 : 1;

/**
 * Chờ `ms` theo đồng hồ của game, không theo đồng hồ treo tường. main.ts tính mỗi khung tối đa 0,05 giây,
 * nên máy vẽ chậm mà chờ 0,7 giây thật thì trong game mới trôi một phần nhỏ. Máy nhanh thì bằng chờ thường.
 */
export const playFor = (page: Page, ms: number) =>
  page.evaluate(
    (need) =>
      new Promise<void>((done) => {
        let got = 0;
        let last = performance.now();
        const tick = (now: number) => {
          const real = Math.max(0, now - last);
          last = now;
          got += Math.min(50, real, (window as any).T?.scene?.game.loop.delta ?? real);
          requestAnimationFrame(got >= need ? () => done() : tick);
        };
        requestAnimationFrame(tick);
      }),
    ms,
  );

/** Bản lưu version 3 đủ hai vũ khí, đứng ở thôn */
export const fullSave = (over: Record<string, unknown> = {}) => ({
  version: 3,
  createdAt: 1734800000000,
  updatedAt: 1734850000000,
  playSeconds: 0,
  name: 'Vân Hạc',
  build: { reg: 'tuyet', org: 'tien', path: ['linh'], root: ['hoa', 'loi'], wp: ['kiem', 'truong'] },
  progress: { realm: 1, stage: 1, exp: 0, failStreak: 0 },
  stats: { wins: 0, losses: 0, kills: 0, bossKills: 0 },
  world: { zone: 'bt_thon', x: 640, y: 555 },
  ...over,
});

/** Đặt sẵn nhân vật vào ô 1 trước khi mở trang. Ô đã có thì để nguyên, nên tải lại trang không mất tiến trình. */
export const seedHero = (page: Page, save = fullSave()) =>
  page.addInitScript((s) => {
    if (!localStorage.getItem('lkk.o1')) {
      localStorage.setItem('lkk.o1', JSON.stringify(s));
    }
  }, save);

/** Ô 1 đã có nhân vật: bấm là vào thẳng thế giới */
export async function playHero(page: Page) {
  await page.locator('#slot-1 [data-act="play"]').click();
  await page.waitForSelector('#game:not([hidden])');
}

/** Đang ở màn tạo: đặt tên, bấm tạo, đồng ý */
export async function finishMaking(page: Page, name = 'Vân Hạc') {
  await page.locator('#nameInput').fill(name);
  await page.locator('#bCreate').click();
  await page.locator('#saveDlg').getByRole('button', { name: 'Tạo nhân vật' }).click();
  await page.waitForSelector('#game:not([hidden])');
}

/** Vào thế giới bằng nhân vật có sẵn, trả danh sách lỗi trang gom được */
export async function openWorld(page: Page, save = fullSave()) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await seedHero(page, save);
  await page.goto('./?thu');
  await page.waitForSelector('body.ready');
  await page.waitForFunction('window.T');
  await page.waitForSelector('#saves:not([hidden])');
  await playHero(page);
  await page.waitForFunction(() => (window as any).T?.world?.zone?.id && !(window as any).T.game?.travel?.loading);
  // màn mờ lúc vào khu tan hẳn thì mới nói chuyện, bấm nút được
  await page.waitForFunction(() => !(window as any).T.game?.travel?.fade);
  await playFor(page, 250);
  return errors;
}

/**
 * Kéo món ở `from` thả vào `to`, đúng đường kéo thật của trình duyệt. Không dùng page.dragAndDrop: nó đoán "có đang kéo không"
 * bằng một hẹn giờ 0 ms, máy kín thì đoán sai rồi không gửi lệnh thả (đo được 3 trên 28 lần, trang vẫn nhận dragstart).
 * Ở đây chờ trình duyệt báo đã bắt đầu kéo; trang không cho kéo thì chờ hết 5 giây và báo đỏ.
 */
export async function keoTha(page: Page, from: string, to: string) {
  // đo một lượt trong trang: sách vẽ lại giữa hai lệnh thì phần tử cũ đã rời trang
  const giua = async (sel: string) => {
    await expect(page.locator(sel).first()).toBeVisible();
    return page.evaluate((s) => {
      const e = document.querySelector(s)!;
      e.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      const b = e.getBoundingClientRect();
      return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
    }, sel);
  };
  const dich = await giua(to);
  const goc = await giua(from);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Input.setInterceptDrags', { enabled: true });
  const batDau = new Promise<any>((xong, hong) => {
    cdp.once('Input.dragIntercepted', (e) => xong(e.data));
    setTimeout(() => hong(new Error(`không kéo được ${from}`)), 5000 * SLOW);
  });
  const chuot = (type: 'mouseMoved' | 'mousePressed' | 'mouseReleased', o: { x: number; y: number }, buttons: number) =>
    cdp.send('Input.dispatchMouseEvent', { type, ...o, button: 'left', buttons, clickCount: type == 'mouseMoved' ? 0 : 1 });
  await page.mouse.move(goc.x, goc.y);
  await chuot('mousePressed', goc, 1);
  await chuot('mouseMoved', { x: goc.x + 12, y: goc.y + 6 }, 1);
  const data = await batDau;
  for (const type of ['dragEnter', 'dragOver', 'drop'] as const) {
    await cdp.send('Input.dispatchDragEvent', { type, ...dich, data });
  }
  await chuot('mouseReleased', dich, 0);
  await cdp.send('Input.setInterceptDrags', { enabled: false });
  await cdp.detach();
}

/** Bốn cỡ màn của mọi bài bố cục */
export const SCREENS = [
  { name: 'may-tinh', width: 1280, height: 800, touch: false, portrait: false },
  { name: 'laptop-thap', width: 1366, height: 650, touch: false, portrait: false },
  { name: 'dien-thoai-ngang', width: 844, height: 390, touch: true, portrait: false },
  { name: 'dien-thoai-doc', width: 390, height: 844, touch: true, portrait: true },
];

/** Đo mọi phần tử khớp selector đang nằm trong khung nhìn của trang sách (đã cuộn khuất thì bỏ qua) */
export const bookLayout = (page: Page) =>
  page.evaluate(() => {
    const book = document.querySelector('#book') as HTMLElement;
    const name = (e: Element) =>
      e.id || e.getAttribute('aria-label') || e.getAttribute('data-tip') || e.textContent!.trim().slice(0, 24);
    const box = (sel: string) =>
      [...book.querySelectorAll(sel)].map((e) => ({ id: name(e), r: e.getBoundingClientRect(), e })).filter((b) => b.r.width);
    const cells = box('.o');
    const overlap: string[] = [];
    cells.forEach((a, i) =>
      cells.slice(i + 1).forEach((b) => {
        const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
        const h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
        if (w > 2 && h > 2) overlap.push(`${a.id} đè ${b.id}`);
      }),
    );
    // ô và nút không thò ngang ra khỏi trang giấy của mình
    const spill = box('.o, .s-nut, .s-quyen, .s-loc button, h3')
      .filter((b) => {
        const p = b.e.closest('.s-trang')!.getBoundingClientRect();
        return b.r.left < p.left - 1 || b.r.right > p.right + 1;
      })
      .map((b) => b.id);
    const small = box('.o[data-tip], .s-nut, #bSachDong, #sachThe button, .s-cong')
      .filter((b) => b.r.width < 41.5 || b.r.height < 41.5)
      .map((b) => `${b.id} ${Math.round(b.r.width)}x${Math.round(b.r.height)}`);
    // hàng thẻ có thanh cuộn riêng: nút đủ cao mà khung bị ép dẹp thì vẫn không bấm được
    const tabs = book.querySelector('#sachThe') as HTMLElement;
    if (getComputedStyle(tabs).overflowX == 'auto' && tabs.clientHeight < 44) small.push(`hàng thẻ cao ${tabs.clientHeight}`);
    const tiny = [...document.querySelectorAll('#book *, #tips *')]
      .filter((e) => [...e.childNodes].some((n) => n.nodeType == 3 && n.textContent!.trim()))
      .filter(
        (e) =>
          parseFloat(getComputedStyle(e).fontSize) <
          (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--chu-nho')) || 13),
      )
      .map((e) => e.textContent);
    const b = book.getBoundingClientRect();
    const off = [];
    if (b.left < -1 || b.top < -1 || b.right > innerWidth + 1 || b.bottom > innerHeight + 1) off.push('sách');
    for (const t of document.querySelectorAll('#tips .s-tip, #bSachDong')) {
      const r = t.getBoundingClientRect();
      if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) off.push(t.className || t.id);
    }
    return { overlap, spill, small, tiny, off, wide: document.documentElement.scrollWidth > innerWidth };
  });
export const GOOD_LAYOUT = { overlap: [], spill: [], small: [], tiny: [], off: [], wide: false };

/** Nhân vật có đồ đang mặc, đồ trong túi, nguyên liệu và linh thạch */
export const richSave = () =>
  fullSave({
    version: SAVE_VERSION,
    build: { reg: 'tuyet', org: 'tien', path: ['linh', 'hon'], root: ['bang', 'loi'], wp: ['kiem'], look: DEFAULT_LOOK },
    progress: {
      realm: 1,
      stage: 3,
      exp: 420,
      failStreak: 0,
      linhKhi: 90,
      items: { yeuDan: 7, tinhHuyet: 2, yeuHon: { hoa: 3, bang: 1 } },
      mach: { linh: 0, the: 0, hon: 0 },
      dropPity: 0,
      mastery: { kiem: 230 },
      skillXp: { kiem_k: 40 },
      arts: { known: { dan_khi: { t: 1, x: 0 }, thiet_cot: { t: 1, x: 0 } }, chu: 'dan_khi', phu: [null, null], boss: [] },
      coin: 12480,
      gear: {
        bag: [
          {
            b: 'loi_van_kiem',
            g: 3,
            r: 0,
            af: [
              ['crit', 0.02],
              ['max', 0.03],
              ['spd', 0.02],
            ],
          },
          { b: 'han_ngoc_boi', g: 1, r: 0, af: [['cd', 0.01]] },
          { b: 'tuyet_an_non', g: 0, r: 0, af: [] },
          { b: 'truy_phong_ngoa', g: 0, r: 0, af: [] },
          { b: 'thu_van_dai', g: 0, r: 0, af: [] },
          { b: 'tu_la_dien', g: 0, r: 0, af: [] },
          { b: 'han_to_bao', g: 0, r: 0, af: [] },
          { b: 'dao_dau', g: 0, r: 0, af: [] },
        ],
        eq: {
          wp: {
            b: 'suong_hoa_kiem',
            g: 2,
            r: 3,
            af: [
              ['cd', 0.01],
              ['combo', 0.02],
            ],
            el: 'bang',
          },
        },
      },
      mat: { yeuCot: 21, tinhThach: { bang: 4, hoa: 1 }, hoPhu: 0 },
      books: [],
      sets: {},
      junk: { 'nanh.0': 6, 'da.1': 2, 'tan_hon.2': 1 },
    },
  });

export const T = <R>(page: Page, f: string) => page.evaluate(`(() => { const T = window.T; return ${f}; })()`) as Promise<R>;

/**
 * Các cặp phần tử chạm được bị đè lên nhau. Hai nút cùng tròn thì đo khoảng cách hai tâm (góc của khung vuông bao ngoài
 * chỉ là chỗ trống, ngón tay không chạm vào đó); có một bên vuông thì đo khung, hở quá 4px mới tính là đè.
 */
export const overlaps = (page: Page, selector: string) =>
  page.evaluate((sel) => {
    const boxes = [...document.querySelectorAll(sel)]
      .map((e) => ({
        id: e.id || e.closest('[id]')?.id || e.className,
        r: e.getBoundingClientRect(),
        tron: getComputedStyle(e).borderRadius == '50%',
      }))
      .filter((b) => b.r.width > 0 && b.r.height > 0);
    const bad: string[] = [];
    boxes.forEach((a, i) =>
      boxes.slice(i + 1).forEach((b) => {
        if (a.tron && b.tron) {
          const xa = Math.hypot(a.r.x + a.r.width / 2 - b.r.x - b.r.width / 2, a.r.y + a.r.height / 2 - b.r.y - b.r.height / 2);
          if (xa < (a.r.width + b.r.width) / 2 - 0.5) bad.push(`${a.id} đè ${b.id}`);
          return;
        }
        const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
        const h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
        if (w > 4 && h > 4) bad.push(`${a.id} đè ${b.id}`);
      }),
    );
    return bad;
  }, selector);
