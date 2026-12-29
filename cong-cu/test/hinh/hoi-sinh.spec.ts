// Bài kiểm trình duyệt T124 (docs/120): ba cỡ màn hình kiểm bảng hồi sinh ba lựa chọn, Tiểu Nguyên Anh thoát thể
// (giữa lúc quái vây và chiêu nổ), ngưng tụ từ chân lên, đan điền lúc ngồi thiền và trên trang Nhân vật.
import { expect, test, type Page } from '@playwright/test';
import { DEFAULT_LOOK } from '../../../src/data/ngoai-hinh';
import { SAVE_VERSION } from '../../../src/save/schema';
import { SLOW, T, fullSave, openWorld, overlaps, playFor } from './chung';

const ANH = (ten: string) => `test-results/anti/t124/${ten}`;

const SCREENS = [
  { name: 'may-tinh', width: 1280, height: 800, touch: false, portrait: false },
  { name: 'dien-thoai-ngang', width: 844, height: 390, touch: true, portrait: false },
  { name: 'dien-thoai-doc', width: 390, height: 844, touch: true, portrait: true },
];

/** Nhân vật Nguyên Anh Sơ kỳ mặc áo đỏ, tóc sáng để dễ nhìn ra Tiểu Nguyên Anh là người chơi thu nhỏ */
const saveNguyenAnh = () =>
  fullSave({
    version: SAVE_VERSION,
    build: {
      reg: 'tuyet',
      org: 'tien',
      path: ['linh'],
      root: ['hoa', 'loi'],
      wp: ['kiem', 'truong'],
      look: { ...DEFAULT_LOOK, body: 'hiep_khach', hair: 5, cloth: 3, skin: 0 },
    },
    progress: {
      realm: 4,
      stage: 1,
      exp: 4200,
      failStreak: 0,
      linhKhi: 300,
      items: { yeuDan: 2, tinhHuyet: 0, yeuHon: {} },
      mach: { linh: 12, the: 0, hon: 0 },
      dropPity: 0,
      mastery: { kiem: 400 },
      skillXp: {},
      arts: { known: { dan_khi: { t: 2, x: 0 } }, chu: 'dan_khi', phu: [null, null], boss: [] },
      coin: 2400,
      gear: {
        bag: [],
        eq: { wp: { b: 'suong_hoa_kiem', g: 2, r: 4, af: [] } },
      },
      mat: { yeuCot: 5, tinhThach: {}, hoPhu: 0 },
      books: [],
      sets: {},
      junk: {},
      tran: [],
      dan: { hoi_hon: 2, hoi_xuan: 2 },
      danT: {},
      quay: { left: 0, hang: [], lenh: 0 },
      naCd: 0,
    },
    world: { zone: 'bt_nguyen', x: 760, y: 600 },
  });

/** Kiểm khung hộp không tràn màn, mọi nút >= 44px, chữ không dưới --chu-nho và không đè các khối khác đang hiện */
const soatBang = (page: Page) =>
  page.evaluate(() => {
    const hop = document.querySelector('#bangHoiSinh .hs-hop') as HTMLElement;
    const r = hop.getBoundingClientRect();
    const loi: string[] = r.width ? [] : ['không hiện'];
    if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) loi.push('tràn màn');
    const minChu = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--chu-nho')) || 13;
    for (const b of hop.querySelectorAll('button')) {
      const br = b.getBoundingClientRect();
      if (br.height < 43.5 || br.width < 43.5) loi.push(`nút nhỏ ${b.textContent?.slice(0, 18)} ${Math.round(br.height)}`);
      // Nút trong game không ghi phím tắt
      if (/\b(?:Esc|Space|Key|Phím)\b|\([A-Z0-9]\)/i.test(b.textContent ?? '')) loi.push(`có phím tắt: ${b.textContent}`);
    }
    for (const c of hop.querySelectorAll('*')) {
      if (!c.childElementCount && c.textContent?.trim()) {
        const fs = parseFloat(getComputedStyle(c).fontSize);
        if (fs < minChu - 0.2) loi.push(`chữ nhỏ ${fs.toFixed(1)}: ${c.textContent.slice(0, 20)}`);
      }
    }
    // Thông báo và thẻ nhanh phải nhường chỗ, không che lên bảng hồi sinh
    for (const sel of ['#news', '#theNhanh', '#bTalk', '#bDi', '#moiTo', '#thienSo']) {
      const o = document.querySelector(sel) as HTMLElement | null;
      if (!o || o.hidden || getComputedStyle(o).visibility === 'hidden') continue;
      const kr = o.getBoundingClientRect();
      const w = Math.min(kr.right, r.right) - Math.max(kr.left, r.left);
      const h = Math.min(kr.bottom, r.bottom) - Math.max(kr.top, r.top);
      if (w > 1 && h > 1) loi.push(`bị che bởi ${sel}`);
    }
    return loi;
  });

for (const s of SCREENS) {
  test.describe(`T124 hồi sinh và Tiểu Nguyên Anh (${s.name})`, () => {
    test.use({ viewport: { width: s.width, height: s.height }, hasTouch: s.touch, isMobile: s.touch });

    test('ngồi thiền, trang Nhân vật, thoát thể giữa quái vây và chiêu nổ, ngưng tụ, bảng hồi sinh', async ({ page }, info) => {
      test.setTimeout(90000 * SLOW);
      const errors = await openWorld(page, saveNguyenAnh());

      // Dọn sạch quái xung quanh trước để kiểm ngồi thiền có Tiểu Nguyên Anh trong đan điền
      await page.evaluate(() => {
        const G = (window as any).T;
        G.game.foes = [];
        G.game.p.x = 760;
        G.game.p.y = 600;
        G.startThien();
      });
      await playFor(page, 450);
      await expect(page.locator('#naIcon')).toBeVisible();
      await expect(page.locator('#naIcon')).toHaveClass(/san/);
      expect(await overlaps(page, '#naIcon, #hp, #mp, #xp, #bThien')).toEqual([]);
      await page.screenshot({ path: ANH(`01-thien-${s.name}.png`) });
      await page.screenshot({ path: info.outputPath(`01-thien-dan-dien-${s.name}.png`) });

      // Trang Nhân vật: thấy Tiểu Nguyên Anh ngồi xếp bằng trong đan điền
      await page.evaluate(() => (window as any).T.openBook('nv'));
      await expect(page.locator('#book')).toBeVisible();
      await expect(page.locator('.s-na-dd')).toBeVisible();
      await playFor(page, 250);
      await page.screenshot({ path: ANH(`02-nhan-vat-${s.name}.png`) });
      await page.screenshot({ path: info.outputPath(`02-trang-nhan-vat-${s.name}.png`) });
      await page.evaluate(() => (window as any).T.closeBook());
      await expect(page.locator('#book')).toBeHidden();

      // Thoát thể Tiểu Nguyên Anh giữa cảnh quái vây và có chiêu nổ
      await page.evaluate(() => {
        const G = (window as any).T;
        G.stopThien();
        const p = G.game.p;
        p.x = 735;
        p.y = 600;
        G.game.foes = [];
        // Quái vây quanh và áp sát truy đuổi
        for (const [dx, dy, k] of [
          [-64, -24, 'da'],
          [-48, 34, 'da'],
          [82, -30, 'truc'],
          [94, 32, 'den'],
        ] as const) {
          const e = G.spawnFoe(k, p.x + dx, p.y + dy);
          e.aggro = true;
          e.home = { x: p.x + dx, y: p.y + dy };
        }
        p.invulnT = 0;
        p.shieldHp = 0;
        p.hp = 0.01;
        G.hurtHero(1e7);
        // Chạy sang phải để vệt sáng kéo sau rõ rệt cùng bụi sáng thân xác đang tan
        G.keys.KeyD = 1;
      });
      await playFor(page, 250);
      // Kích hoạt chiêu nổ rực ngay cạnh quái đang vây để ảnh chụp thật sự có chiêu nổ sống động
      await page.evaluate(() => {
        const G = (window as any).T;
        const p = G.game.p;
        G.playVfx('no_lon', p.x - 76, p.y - 12, { el: 'hoa', rad: 50, v: 0.75 });
        G.playVfx('song_chan', p.x + 68, p.y + 14, { el: 'loi', rad: 46, v: 0.75 });
      });
      await playFor(page, 130);
      await expect(page.locator('#naBar')).toBeVisible();
      expect(await T<string>(page, 'T.hoiSinh.na()?.phase')).toBe('thoat');
      expect(await overlaps(page, '#naBar, #naIcon, #hp, #mp, #xp, #top, #minimapBox')).toEqual([]);
      await page.screenshot({ path: ANH(`03-thoat-the-${s.name}.png`) });
      await page.screenshot({ path: info.outputPath(`03-thoat-the-quai-vay-${s.name}.png`) });
      await page.evaluate(() => {
        const G = (window as any).T;
        G.keys.KeyD = 0;
        // Giữ quái ở hai bên để vẫn có cảnh chiến trường nhưng không đè mặt lúc chụp pha ngưng tụ (~52%)
        for (const e of G.game.foes) {
          e.x += e.x < G.game.p.x ? -40 : 80;
          e.stun = 5;
        }
        const na = G.hoiSinh.na();
        if (na) na.t = 5.99;
      });
      await playFor(page, 340);
      expect(await T<string>(page, 'T.hoiSinh.na()?.phase')).toBe('tu');
      await page.screenshot({ path: ANH(`04-ngung-tu-${s.name}.png`) });
      await page.screenshot({ path: info.outputPath(`04-ngung-tu-${s.name}.png`) });

      // Chờ ngưng tụ xong, đặt hồi chiêu còn nửa để kiểm biểu tượng cạnh ảnh đại diện mờ và đầy dần
      await playFor(page, 600);
      await page.evaluate(() => {
        const G = (window as any).T;
        G.prog.naCd = 180;
        G.pushNews('Yêu thú đang vây quanh rất đông');
        const p = G.game.p;
        p.invulnT = 0;
        p.shieldHp = 0;
        p.hp = 0.01;
        G.hurtHero(1e7);
      });
      await playFor(page, 250);
      await expect(page.locator('#bangHoiSinh')).toBeVisible();
      await expect(page.locator('#naIcon')).toHaveClass(/hoi/);
      expect(await soatBang(page)).toEqual([]);
      await page.screenshot({ path: ANH(`05-bang-${s.name}.png`) });
      await page.screenshot({ path: info.outputPath(`05-bang-hoi-sinh-${s.name}.png`) });

      // Bấm Hồi sinh tại chỗ: tốn 1 Hồi Hồn Đan, đứng dậy với nửa sinh lực
      const btnTaiCho = page.locator('#bangHoiSinh button[data-hs="cho"]');
      await expect(btnTaiCho).toBeEnabled();
      if (s.touch) await btnTaiCho.tap();
      else await btnTaiCho.click();
      await expect(page.locator('#bangHoiSinh')).toBeHidden();
      expect(await T<number>(page, 'T.prog.dan.hoi_hon')).toBe(1);
      expect(await T<number>(page, 'T.game.p.hp / T.game.p.max')).toBeCloseTo(0.5, 1);

      // Gục lại và chọn Đứng dậy ở cửa khu: đầy máu
      await page.evaluate(() => {
        const G = (window as any).T;
        G.game.p.invulnT = 0;
        G.game.p.hp = 0.01;
        G.hurtHero(1e7);
      });
      await expect(page.locator('#bangHoiSinh')).toBeVisible();
      const btnCua = page.locator('#bangHoiSinh button[data-hs="cua"]');
      if (s.touch) await btnCua.tap();
      else await btnCua.click();
      await expect(page.locator('#bangHoiSinh')).toBeHidden();
      expect(await T<number>(page, 'T.game.p.hp')).toBe(await T<number>(page, 'T.game.p.max'));
      expect(errors).toEqual([]);
    });
  });
}
