// Bài kiểm hình T122: trên điện thoại phải nhìn ra mình đang đánh; số sát thương và tên quái không che thân người,
// độ rõ thân nhân vật >= 60% và điểm gần trắng <= 10% xuyên suốt phản ứng thuộc tính, hoa sen không đè dòng nhiệm vụ, và chụp sáu ảnh so mức ?nhin.
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { readPng } from '../png';
import { SLOW, T, fullSave, openWorld, playFor, playHero, seedHero } from './chung';

interface OSoVe {
  s: string;
  x: number;
  y: number;
  left: number;
  top: number;
  right: number;
  bottom: number;
  w: number;
  h: number;
  cr: boolean;
  dmg: boolean;
  so: boolean;
}

interface OTenQuaiVe {
  ten: string;
  x: number;
  y: number;
  left: number;
  top: number;
  right: number;
  bottom: number;
  w: number;
  h: number;
  tinhAnh: boolean;
  trum: boolean;
  nham: boolean;
}

interface DuLieuVe {
  than: { left: number; top: number; right: number; bottom: number; w: number; h: number };
  so: OSoVe[];
  tenQuai: OTenQuaiVe[];
}

interface KhungAnh {
  file: string;
  hx: number;
  hy: number;
  hw: number;
  hh: number;
}

const NGUONG_SANG = 60;
const NGUONG_TRANG = 235;
const MOC_PHAN_UNG_MS = [60, 120, 180, 260, 400] as const;
const BON_PHAN_UNG: readonly { ten: string; elA: string; elB: string }[] = [
  { ten: 'hoa+loi', elA: 'hoa', elB: 'loi' },
  { ten: 'hoa+moc', elA: 'hoa', elB: 'moc' },
  { ten: 'bang+hoa', elA: 'bang', elB: 'hoa' },
  { ten: 'bang+thuy', elA: 'bang', elB: 'thuy' },
];

/** So tỉ lệ điểm ảnh trong khung thân nhân vật lệch dưới 60 mức sáng so với ảnh nền không chiêu (giống linh-cap-rieng.spec.ts) */
function tyLeRoThan(nen: KhungAnh, chieu: KhungAnh): number {
  const a = readPng(nen.file);
  const b = readPng(chieu.file);
  const w = Math.min(nen.hw, chieu.hw);
  const h = Math.min(nen.hh, chieu.hh);
  let giu = 0;
  let tong = 0;
  for (let dy = 0; dy < h; dy++) {
    for (let dx = 0; dx < w; dx++) {
      const ax = nen.hx + dx;
      const ay = nen.hy + dy;
      const bx = chieu.hx + dx;
      const by = chieu.hy + dy;
      if (ax < 0 || ay < 0 || ax >= a.w || ay >= a.h || bx < 0 || by < 0 || bx >= b.w || by >= b.h) {
        continue;
      }
      const ia = (ay * a.w + ax) * 4;
      const ib = (by * b.w + bx) * 4;
      const la = 0.299 * a.rgba[ia] + 0.587 * a.rgba[ia + 1] + 0.114 * a.rgba[ia + 2];
      const lb = 0.299 * b.rgba[ib] + 0.587 * b.rgba[ib + 1] + 0.114 * b.rgba[ib + 2];
      if (Math.abs(la - lb) < NGUONG_SANG) {
        giu++;
      }
      tong++;
    }
  }
  return tong > 0 ? giu / tong : 0;
}

/** Tỉ lệ điểm gần trắng (cả ba kênh R, G, B > 235) trong khung thân nhân vật */
function tyLeTrangThan(anh: KhungAnh): number {
  const p = readPng(anh.file);
  let trang = 0;
  let tong = 0;
  for (let dy = 0; dy < anh.hh; dy++) {
    for (let dx = 0; dx < anh.hw; dx++) {
      const x = anh.hx + dx;
      const y = anh.hy + dy;
      if (x < 0 || y < 0 || x >= p.w || y >= p.h) {
        continue;
      }
      const i = (y * p.w + x) * 4;
      if (p.rgba[i] > NGUONG_TRANG && p.rgba[i + 1] > NGUONG_TRANG && p.rgba[i + 2] > NGUONG_TRANG) {
        trang++;
      }
      tong++;
    }
  }
  return tong > 0 ? trang / tong : 0;
}

/** Chụp ảnh thật và đổi khung thân nhân vật từ dữ liệu vẽ sang tọa độ điểm ảnh thật của file PNG */
async function chupKhungThan(page: Page, duongDan: string, vpW: number, vpH: number): Promise<KhungAnh> {
  await page.evaluate(() => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))));
  const dl = await T<DuLieuVe>(page, 'T.soVuaVe()');
  await page.screenshot({ path: duongDan });
  const png = readPng(duongDan);
  const sx = png.w / vpW;
  const sy = png.h / vpH;
  const hx = Math.max(0, Math.round(dl.than.left * sx));
  const hy = Math.max(0, Math.round(dl.than.top * sy));
  const hw = Math.max(8, Math.min(png.w - hx, Math.round(dl.than.w * sx)));
  const hh = Math.max(8, Math.min(png.h - hy, Math.round(dl.than.h * sy)));
  return { file: duongDan, hx, hy, hw, hh };
}

const CAC_CO_MAY = [
  { name: '844x390', width: 844, height: 390, dpr: 3 },
  { name: '667x375', width: 667, height: 375, dpr: 2 },
  { name: '390x844', width: 390, height: 844, dpr: 3 },
];

/** Tính phần diện tích giao nhau giữa hai hình chữ nhật */
function dienTichGiao(
  a: { left: number; top: number; right: number; bottom: number },
  b: { left: number; top: number; right: number; bottom: number },
): number {
  const w = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
  const h = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
  return w * h;
}

/** Mở game vào thẳng thế giới với tham số địa chỉ tùy chọn (ví dụ ?thu&nhin=1.25) */
async function vaoTheGioi(page: Page, save: ReturnType<typeof fullSave>, query = '?thu') {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await seedHero(page, save);
  await page.goto(`./${query}`);
  await page.waitForSelector('body.ready');
  await page.waitForFunction('window.T');
  await page.waitForSelector('#saves:not([hidden])');
  await playHero(page);
  await page.waitForFunction(() => (window as any).T?.world?.zone?.id && !(window as any).T.game?.travel?.loading);
  await page.waitForFunction(() => !(window as any).T.game?.travel?.fade);
  await playFor(page, 280);
  return errors;
}

/** Đo giao nhau giữa biểu tượng hoa sen (#bThien) và dòng nhiệm vụ (#viec, #viec > div) */
async function doHoaSenVaNhiemVu(page: Page) {
  return page.evaluate(() => {
    const sen = document.querySelector('#bThien') as HTMLElement | null;
    const viec = document.querySelector('#viec') as HTMLElement | null;
    const dong = document.querySelector('#viec > div') as HTMLElement | null;
    const rect = (el: HTMLElement | null) => {
      if (!el || el.hidden) return null;
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0 ? { left: r.left, top: r.top, right: r.right, bottom: r.bottom } : null;
    };
    const rSen = rect(sen);
    const rViec = rect(dong ?? viec);
    if (!rSen || !rViec) {
      return { thaySen: !!rSen, thayViec: !!rViec, giao: -1, khoangCachY: 0, rSen, rViec };
    }
    const w = Math.max(0, Math.min(rSen.right, rViec.right) - Math.max(rSen.left, rViec.left));
    const h = Math.max(0, Math.min(rSen.bottom, rViec.bottom) - Math.max(rSen.top, rViec.top));
    return {
      thaySen: true,
      thayViec: true,
      giao: w * h,
      khoangCachY: Math.round((rViec.top - rSen.bottom) * 10) / 10,
      rSen,
      rViec,
    };
  });
}

/** Dựng trận năm quái thường vây quanh ở Tuyết Nguyên và đặt góc ngắm */
async function dungNamQuaiVayQuanh(page: Page) {
  await T(
    page,
    `(() => {
      T.enterZone('bt_nguyen', null, '', { x: 640, y: 500 });
      return true;
    })()`,
  );
  await page.waitForFunction(
    () =>
      (window as any).T.world?.zone?.id === 'bt_nguyen' &&
      !(window as any).T.game?.travel?.loading &&
      !(window as any).T.game?.travel?.fade,
  );
  await playFor(page, 200);
  await T(
    page,
    `(() => {
      const g = T.game;
      T.fixSky({ h: 11, n: 'trời quang' });
      g.p.x = 640;
      g.p.y = 500;
      g.p.hp = g.p.max = 20000;
      g.p.mp = g.p.mpMax = 400;
      g.p.atk = 1800;
      g.p.crit = 0.42;
      g.p.cd = {};
      g.foes.length = 0;
      g.texts.length = 0;
      T.seedSeals('kiem', 4);
      // Năm quái Sương Nha Lang vây kín bốn phía (kể cả phía nam thân nhân vật)
      const goc = [-Math.PI / 2, 0.15, Math.PI * 0.48, Math.PI * 0.85, -Math.PI * 0.82];
      for (let i = 0; i < 5; i++) {
        const a = goc[i];
        const e = T.spawnFoe('da', g.p.x + Math.cos(a) * 44, g.p.y + Math.sin(a) * 32);
        e.born = 0;
        e.aggro = true;
        e.hp = e.max = 200000;
        e.at = 0;
      }
      g.p.aim = 0.15;
      g.zoneBanner = null;
      return g.foes.length;
    })()`,
  );
  await playFor(page, 180);
}

for (const may of CAC_CO_MAY) {
  test.describe(`T122 dễ nhìn ${may.name}`, () => {
    test.use({
      viewport: { width: may.width, height: may.height },
      deviceScaleFactor: may.dpr,
      hasTouch: true,
      isMobile: true,
    });

    test('hoa sen không đè dòng nhiệm vụ (cả lúc chưa có và đã có vũ khí)', async ({ page }, info) => {
      // 1. Nhân vật mới chưa có vũ khí (#ob bị ẩn, tình huống hỏng trong nm-ghep.jpg)
      const saveMoi = fullSave({
        build: { reg: 'tuyet', org: 'tien', path: ['linh'], root: ['hoa'], wp: [] },
        progress: { realm: 1, stage: 1, exp: 0, failStreak: 0, linhKhi: 10 },
      });
      await openWorld(page, saveMoi);
      await T(page, "T.fixSky({ h: 11, n: 'trời quang' })");
      await playFor(page, 260);
      const khongVk = await doHoaSenVaNhiemVu(page);
      expect(khongVk.thaySen, 'phải thấy hoa sen khi ở thôn').toBe(true);
      expect(khongVk.thayViec, 'phải thấy dòng nhiệm vụ khi ở thôn').toBe(true);
      expect(khongVk.giao, `hoa sen đè nhiệm vụ khi chưa có vũ khí: ${JSON.stringify(khongVk)}`).toBe(0);
      const outDir = join(process.cwd(), 'test-results', 'so-nhin');
      mkdirSync(outDir, { recursive: true });
      await page.screenshot({ path: info.outputPath(`thon-chua-vk-${may.name}.png`) });
      await page.screenshot({ path: join(outDir, `sen-chua-vk-${may.name}.png`) });

      // 2. Nhân vật đã cầm vũ khí (#ob hiện)
      await T(
        page,
        `(() => {
          T.setBuild({ wp: ['kiem'] });
          T.game.p.weaponIdx = 0;
          T.emit('loadout');
          return true;
        })()`,
      );
      await playFor(page, 260);
      const coVk = await doHoaSenVaNhiemVu(page);
      expect(coVk.thaySen, 'phải thấy hoa sen khi cầm vũ khí').toBe(true);
      expect(coVk.thayViec, 'phải thấy dòng nhiệm vụ khi cầm vũ khí').toBe(true);
      expect(coVk.giao, `hoa sen đè nhiệm vụ khi đã cầm vũ khí: ${JSON.stringify(coVk)}`).toBe(0);
      await page.screenshot({ path: info.outputPath(`thon-co-vk-${may.name}.png`) });
      await page.screenshot({ path: join(outDir, `sen-co-vk-${may.name}.png`) });
    });

    test('năm quái vây quanh, tung chiêu 1,5 giây: không số nào đè thân quá 15%, tối đa sáu số, tên bầy thường gọn', async ({
      page,
    }, info) => {
      const save = fullSave({
        progress: { realm: 4, stage: 4, exp: 0, failStreak: 0, mastery: { kiem: 9999 } },
      });
      await openWorld(page, save);
      await dungNamQuaiVayQuanh(page);

      // Trước khi tung chiêu: nhắm đúng con đứng ngay dưới chân nhân vật để kiểm cả cảnh giới lẫn tránh đè thân
      await T(page, '((T.game.p.aim = Math.PI * 0.5), true)');
      await playFor(page, 140);
      const truoc = await T<DuLieuVe>(page, 'T.soVuaVe()');
      const tenThuong = truoc.tenQuai.filter((q) => !q.tinhAnh && !q.trum);
      expect(tenThuong.length, `quá nhiều tên quái thường: ${JSON.stringify(tenThuong)}`).toBeLessThanOrEqual(1);
      expect(tenThuong.length, 'phải thấy tên con đang nhắm').toBe(1);
      expect(tenThuong[0].ten, 'tên con đang nhắm trên điện thoại phải giữ cảnh giới').toContain('·');
      for (const q of truoc.tenQuai) {
        expect(
          dienTichGiao(q, truoc.than),
          `tên quái "${q.ten}" (${JSON.stringify(q)}) đè khung thân (${JSON.stringify(truoc.than)})`,
        ).toBe(0);
      }
      await page.screenshot({ path: info.outputPath(`danh-truoc-${may.name}.png`) });

      // Tung chiêu Kiếm Liên Thịnh Phóng (đánh nhiều nhịp diện rộng quanh thân) + chiêu khởi lên năm quái vây quanh
      await T(
        page,
        `(() => {
          const g = T.game;
          const m = g.foes[0] ?? { x: g.p.x + 40, y: g.p.y, r: 0 };
          T.castNow('kiem_linh', m);
          T.castNow('kiem_k', m);
          return true;
        })()`,
      );

      let maxSo = 0;
      let maxDe = 0;
      let maxDeTen = 0;
      let daThaySo = 0;
      let daChupGiua = false;

      // Đo liên tục từ dữ liệu vẽ thật trong 1,5 giây (30 nhịp x 50ms)
      for (let i = 0; i < 30; i++) {
        await playFor(page, 50);
        if (i === 5) {
          await T(page, 'T.heroAttack()');
        }
        const dl = await T<DuLieuVe>(page, 'T.soVuaVe()');
        const cacSo = dl.so.filter((o) => o.so);
        if (cacSo.length > maxSo) maxSo = cacSo.length;
        if (cacSo.length > 0) daThaySo += cacSo.length;

        const dtThan = Math.max(1, dl.than.w * dl.than.h);
        for (const o of cacSo) {
          const tyLe = dienTichGiao(o, dl.than) / dtThan;
          if (tyLe > maxDe) maxDe = tyLe;
          expect(
            tyLe,
            `nhịp ${i}: số "${o.s}" (${JSON.stringify(o)}) đè khung thân (${JSON.stringify(dl.than)}) ${(tyLe * 100).toFixed(1)}%`,
          ).toBeLessThanOrEqual(0.15);
        }
        for (const q of dl.tenQuai) {
          const giaoTen = dienTichGiao(q, dl.than);
          if (giaoTen > maxDeTen) maxDeTen = giaoTen;
          expect(
            giaoTen,
            `nhịp ${i}: tên quái "${q.ten}" (${JSON.stringify(q)}) đè khung thân (${JSON.stringify(dl.than)})`,
          ).toBe(0);
        }
        expect(cacSo.length, `nhịp ${i}: số nổi vượt quá 6 (${cacSo.length})`).toBeLessThanOrEqual(6);

        if (!daChupGiua && cacSo.length > 0 && i >= 3) {
          daChupGiua = true;
          const outDir = join(process.cwd(), 'test-results', 'so-nhin');
          mkdirSync(outDir, { recursive: true });
          await page.screenshot({ path: info.outputPath(`danh-giua-${may.name}.png`) });
          await page.screenshot({ path: join(outDir, `danh-giua-${may.name}.png`) });
        }
      }

      if (!daChupGiua) {
        await page.screenshot({ path: info.outputPath(`danh-giua-${may.name}.png`) });
      }
      console.log(
        `[T122 ${may.name}] maxSo=${maxSo} maxDe=${(maxDe * 100).toFixed(1)}% maxDeTen=${maxDeTen} tenThuong=${tenThuong.length} mau=${daThaySo}`,
      );
      expect(daThaySo, 'phải đo được số sát thương thật vẽ ra trong 1,5 giây').toBeGreaterThan(0);
    });
  });
}

test.describe('T122 so mức nhìn ?nhin=1, 1.25, 1.5 trên 844x390', () => {
  test.use({
    viewport: { width: 844, height: 390 },
    deviceScaleFactor: 3,
    hasTouch: true,
    isMobile: true,
  });

  test('chụp cùng chỗ trong thôn và cùng cảnh đánh ở mức 1, 1.25, 1.5', async ({ browser }) => {
    const outDir = join(process.cwd(), 'test-results', 'so-nhin');
    mkdirSync(outDir, { recursive: true });
    const zooms: Record<string, number> = {};

    for (const muc of ['1', '1.25', '1.5'] as const) {
      // Mỗi mức nhìn mở một ngữ cảnh mới sạch localStorage để chắc chắn đứng đúng cùng một chỗ ở Tuyết Khê Thôn
      const ctx = await browser.newContext({
        viewport: { width: 844, height: 390 },
        deviceScaleFactor: 3,
        hasTouch: true,
        isMobile: true,
      });
      const page = await ctx.newPage();
      try {
        const save = fullSave({
          progress: { realm: 4, stage: 4, exp: 0, failStreak: 0, linhKhi: 50, mastery: { kiem: 9999 } },
          world: { zone: 'bt_thon', x: 640, y: 555 },
        });
        const q = muc === '1' ? '?thu' : `?thu&nhin=${muc}`;
        await vaoTheGioi(page, save, q);
        await T(
          page,
          `(() => {
            T.fixSky({ h: 11, n: 'trời quang' });
            T.game.p.x = 640;
            T.game.p.y = 555;
            T.game.p.aim = 0;
            T.game.zoneBanner = null;
            return T.world.zone.id;
          })()`,
        );
        await playFor(page, 340);
        const info = await T<{ zoom: number }>(page, 'T.info()');
        zooms[muc] = info.zoom;
        await page.screenshot({ path: join(outDir, `thon-${muc}.png`) });

        // Chụp thêm khu tối (Băng Phách Động) ở mức 1 để kiểm vòng chân và viền sáng không bị lòe
        if (muc === '1') {
          await T(page, "T.enterZone('bt_dong', null, '', { x: 420, y: 420 })");
          await page.waitForFunction(
            () =>
              (window as any).T.world?.zone?.id === 'bt_dong' &&
              !(window as any).T.game?.travel?.loading &&
              !(window as any).T.game?.travel?.fade,
          );
          await T(page, 'T.game.zoneBanner = null');
          await playFor(page, 260);
          await page.screenshot({ path: join(outDir, 'hang-toi-1.png') });
        }

        // Chuyển sang cảnh đánh năm quái vây quanh
        await dungNamQuaiVayQuanh(page);
        await T(
          page,
          `(() => {
            const g = T.game;
            const m = g.foes[0] ?? { x: g.p.x + 40, y: g.p.y, r: 0 };
            T.castNow('kiem_linh', m);
            T.castNow('kiem_k', m);
            return true;
          })()`,
        );
        await playFor(page, 260);
        await page.screenshot({ path: join(outDir, `danh-${muc}.png`) });
      } finally {
        await ctx.close();
      }
    }

    console.log('[T122 zoom so sanh]', JSON.stringify(zooms));
    expect(zooms['1.25']).toBeCloseTo(zooms['1'] * 1.25, 3);
    expect(zooms['1.5']).toBeCloseTo(zooms['1'] * 1.5, 3);
  });
});

test.describe('T122 máy tính 1280x800 giữ nguyên bố cục và cỡ chữ', () => {
  test.use({
    viewport: { width: 1280, height: 800 },
    hasTouch: false,
    isMobile: false,
  });

  test('chụp thôn và cảnh đánh trên 1280x800 để kiểm đối chiếu', async ({ page }) => {
    const outDir = join(process.cwd(), 'test-results', 'so-nhin');
    mkdirSync(outDir, { recursive: true });
    const save = fullSave({
      progress: { realm: 4, stage: 4, exp: 0, failStreak: 0, linhKhi: 50, mastery: { kiem: 9999 } },
      world: { zone: 'bt_thon', x: 640, y: 555 },
    });
    await openWorld(page, save);
    await T(page, "T.fixSky({ h: 11, n: 'trời quang' })");
    await playFor(page, 260);
    const coChu = await page.evaluate(() => ({
      chu: getComputedStyle(document.documentElement).getPropertyValue('--chu').trim(),
      chuNho: getComputedStyle(document.documentElement).getPropertyValue('--chu-nho').trim(),
    }));
    expect(coChu.chu).toBe('1');
    expect(coChu.chuNho).toBe('13px');
    await page.screenshot({ path: join(outDir, 'may-tinh-thon.png') });

    await dungNamQuaiVayQuanh(page);
    await T(
      page,
      `(() => {
        const g = T.game;
        const m = g.foes[0] ?? { x: g.p.x + 40, y: g.p.y, r: 0 };
        T.castNow('kiem_linh', m);
        T.castNow('kiem_k', m);
        return true;
      })()`,
    );
    await playFor(page, 260);
    await page.screenshot({ path: join(outDir, 'may-tinh-danh.png') });
  });
});

for (const man of [
  { name: '844x390', width: 844, height: 390, dpr: 3, mobile: true },
  { name: '1280x800', width: 1280, height: 800, dpr: 1, mobile: false },
]) {
  test.describe(`T122 độ rõ thân nhân vật khi nổ phản ứng (${man.name})`, () => {
    test.use({
      viewport: { width: man.width, height: man.height },
      deviceScaleFactor: man.dpr,
      hasTouch: man.mobile,
      isMobile: man.mobile,
    });

    test('hoa+loi, hoa+moc, bang+hoa, bang+thuy: rõ thân >= 60% và điểm gần trắng <= 10% ở 60, 120, 180, 260, 400 ms', async ({
      page,
    }, info) => {
      test.setTimeout(120_000 * SLOW);
      const outDir = join(process.cwd(), 'test-results', 'so-nhin', 'phan-ung');
      mkdirSync(outDir, { recursive: true });
      const save = fullSave({
        progress: { realm: 4, stage: 4, exp: 0, failStreak: 0, mastery: { kiem: 9999 } },
      });
      const errors = await openWorld(page, save);
      await T(
        page,
        `(() => {
          T.enterZone('bt_nguyen', null, '', { x: 640, y: 500 });
          return true;
        })()`,
      );
      await page.waitForFunction(
        () =>
          (window as any).T.world?.zone?.id === 'bt_nguyen' &&
          !(window as any).T.game?.travel?.loading &&
          !(window as any).T.game?.travel?.fade,
      );
      await playFor(page, 240);

      for (const pu of BON_PHAN_UNG) {
        const tag = pu.ten.replace('+', '-');
        // Dựng lại 5 quái vây kín quanh nhân vật ở trạng thái sạch, ngừng vòng chạy tự động để bước đúng từng ms
        await page.evaluate(
          ([elA, elB]) => {
            const T = (window as any).T;
            T.setRunning(false);
            T.fixSky({ h: 11, n: 'trời quang' });
            T.setBuild({ root: [elA, elB], wp: ['kiem', 'dao'], path: ['linh', 'the', 'hon'] });
            const g = T.game;
            g.p.x = 640;
            g.p.y = 516;
            g.p.aim = Math.PI * 0.5;
            g.p.ma = Math.PI * 0.5;
            g.p.moving = false;
            g.p.swing = null;
            g.p.dash = null;
            g.p.castT = 0;
            g.p.hp = g.p.max = 20000;
            g.p.mp = g.p.mpMax = 400;
            g.p.atk = 1800;
            g.p.crit = 0.25;
            g.p.cd = {};
            g.foes.length = 0;
            g.fx.length = 0;
            g.shots.length = 0;
            g.particles.length = 0;
            g.texts.length = 0;
            g.seals.length = 0;
            g.shake = 0;
            g.zoneBanner = null;
            T.seedSeals('kiem', 4);
            const goc = [-2.35, -0.78, 0.15, 1.57, 2.55];
            for (let i = 0; i < 5; i++) {
              const a = goc[i];
              const e = T.spawnFoe('da', g.p.x + Math.cos(a) * 42, g.p.y + Math.sin(a) * 34);
              e.born = 0;
              e.aggro = true;
              e.hp = e.max = 200000;
              e.at = 0;
              e.mark = { el: elA, t: 4 };
              e.reactT = 0;
            }
            for (let i = 0; i < 20; i++) {
              T.stepGame(1 / 60);
            }
            // Ghim lại 5 quái sát vòng quanh người và hướng ngắm nhất quán sau 20 bước ổn định camera
            g.p.aim = Math.PI * 0.5;
            g.p.ma = Math.PI * 0.5;
            for (let i = 0; i < g.foes.length; i++) {
              const a = goc[i];
              const e = g.foes[i];
              e.x = g.p.x + Math.cos(a) * 42;
              e.y = g.p.y + Math.sin(a) * 34;
              e.vx = e.vy = 0;
              e.mark = { el: elA, t: 4 };
              e.reactT = 0;
            }
            g.fx.length = 0;
            g.particles.length = 0;
            g.texts.length = 0;
            g.shake = 0;
          },
          [pu.elA, pu.elB] as [string, string],
        );
        // Chờ camera hội tụ hẳn (drawFrame bám dần 0,12 mỗi khung) trước khi chụp nền để khung thân khớp từng điểm ảnh
        await playFor(page, 380);

        const anhNen = await chupKhungThan(page, info.outputPath(`pu-${man.name}-${tag}-nen.png`), man.width, man.height);

        // Tung Kiếm Liên Thịnh Phóng (diện rộng bao quanh 5 quái, vừa giữ nguyên hướng mặt vừa kích nổ đồng loạt 5 phản ứng)
        const noBaoNhieu = (await page.evaluate(() => {
          const T = (window as any).T;
          const g = T.game;
          const truoc = g.reactions || 0;
          const m = g.foes[3] ?? g.foes[0] ?? { x: g.p.x, y: g.p.y + 34, r: 0 };
          T.castNow('kiem_linh', m);
          for (let i = 0; i < 16 && (g.reactions || 0) - truoc < 4; i++) {
            T.stepGame(1 / 60);
          }
          g.shake = 0;
          return (g.reactions || 0) - truoc;
        })) as number;
        expect(noBaoNhieu, `${man.name} ${pu.ten} phải nổ phản ứng lên bầy 5 quái`).toBeGreaterThanOrEqual(4);

        let curMs = 0;
        const dongLog: string[] = [];
        const loiNhip: string[] = [];
        for (const ms of MOC_PHAN_UNG_MS) {
          const dt = (ms - curMs) / 1000;
          curMs = ms;
          await page.evaluate((s) => {
            const T = (window as any).T;
            const buoc = Math.max(1, Math.round(s * 60));
            for (let i = 0; i < buoc; i++) {
              T.stepGame(1 / 60);
            }
            T.game.shake = 0;
          }, dt);

          const savePath =
            ms === 60 || ms === 120
              ? join(outDir, `${man.name}-${tag}-${ms}ms.png`)
              : info.outputPath(`pu-${man.name}-${tag}-${ms}ms.png`);
          const anh = await chupKhungThan(page, savePath, man.width, man.height);
          const ro = tyLeRoThan(anhNen, anh);
          const trang = tyLeTrangThan(anh);
          dongLog.push(`${ms}ms:ro=${(ro * 100).toFixed(1)}%,tr=${(trang * 100).toFixed(1)}%`);
          if (ro < 0.6) {
            loiNhip.push(`${man.name} ${pu.ten} @${ms}ms rõ thân ${(ro * 100).toFixed(1)}% < 60%`);
          }
          if (trang > 0.1) {
            loiNhip.push(`${man.name} ${pu.ten} @${ms}ms trắng ${(trang * 100).toFixed(1)}% > 10%`);
          }
        }
        console.log(`[T122 pu ${man.name} ${pu.ten}] no=${noBaoNhieu} | ${dongLog.join(' | ')}`);
        expect(loiNhip, `${man.name} ${pu.ten}`).toEqual([]);
      }
      expect(errors).toEqual([]);
    });
  });
}
