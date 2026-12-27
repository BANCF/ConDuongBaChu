// T105 (docs/111): chụp đủ 40 ý cảnh vũ kỹ (mỗi bậc Hoàng, Huyền, Địa, Thiên, Linh 8 ý cảnh) ở mốc hình rõ nhất.
import { expect, test, type Page } from '@playwright/test';
import { openWorld, playFor, SLOW } from './chung';
import { Y_CANH } from '../../../src/data/y-canh';

const OUT = 'test-results/anti';
const isCommon = (k: string) => k.startsWith('chung_');
const T = (page: Page, code: string) => page.evaluate(`((T) => (${code}))(window.T)`);

const DAI_DIEN: Record<string, { k: string; el: string; buoc: number }> = {
  // Bậc 0: Hoàng cấp
  h_phan: { k: 'dao_ngang', el: 'hoa', buoc: 19 },
  h_tach: { k: 'cung_xuyen', el: 'phong', buoc: 17 },
  h_du: { k: 'thuong_diem', el: 'kim', buoc: 19 },
  h_tu: { k: 'truong_chan', el: 'thuy', buoc: 19 },
  h_lui: { k: 'dao_ngang', el: 'bang', buoc: 18 },
  h_ho: { k: 'quyen_thau', el: 'tho', buoc: 18 },
  h_giu: { k: 'truong_chan', el: 'moc', buoc: 20 },
  h_luot: { k: 'kiem_nhanh', el: 'loi', buoc: 16 },
  // Bậc 1: Huyền cấp
  x_song: { k: 'kiem_phan', el: 'kim', buoc: 28 },
  x_truy: { k: 'cung_giang', el: 'loi', buoc: 30 },
  x_tap: { k: 'dao_truy', el: 'phong', buoc: 29 },
  x_tram: { k: 'kiem_tuong', el: 'bang', buoc: 29 },
  x_ne: { k: 'kiem_phan', el: 'thuy', buoc: 22 },
  x_hut: { k: 'truong_goi', el: 'moc', buoc: 22 },
  x_khoa: { k: 'cung_giang', el: 'hoa', buoc: 22 },
  x_giap: { k: 'dao_sat', el: 'tho', buoc: 20 },
  // Bậc 2: Địa cấp
  d_bia: { k: 'kiem_mac', el: 'kim', buoc: 46 },
  d_ranh: { k: 'dao_ho', el: 'hoa', buoc: 48 },
  d_hoa: { k: 'truong_lien', el: 'moc', buoc: 48 },
  d_chau: { k: 'cung_truc', el: 'loi', buoc: 46 },
  d_tuong: { k: 'kiem_mac', el: 'tho', buoc: 42 },
  d_suong: { k: 'cung_truc', el: 'bang', buoc: 44 },
  d_duong: { k: 'truong_lien', el: 'thuy', buoc: 44 },
  d_neo: { k: 'dao_ho', el: 'phong', buoc: 42 },
  // Bậc 3: Thiên cấp
  t_hoanh: { k: 'dao_khai', el: 'hoa', buoc: 48 },
  t_loi: { k: 'cung_dau', el: 'loi', buoc: 48 },
  t_co: { k: 'kiem_truc', el: 'bang', buoc: 52 },
  t_anh: { k: 'quyen_bao', el: 'phong', buoc: 46 },
  t_don: { k: 'dao_tu', el: 'kim', buoc: 50 },
  t_phong: { k: 'cung_loan', el: 'moc', buoc: 42 },
  t_tinh: { k: 'truong_am', el: 'thuy', buoc: 52 },
  t_ap: { k: 'thuong_bang', el: 'tho', buoc: 48 },
  // Bậc 4: Linh cấp
  l_doat: { k: 'dao_hoang', el: 'hoa', buoc: 28 },
  l_truyen: { k: 'kiem_vuc', el: 'loi', buoc: 28 },
  l_quy: { k: 'cung_ngan', el: 'kim', buoc: 28 },
  l_dao: { k: 'kiem_khai', el: 'bang', buoc: 26 },
  l_hoan: { k: 'kiem_vuc', el: 'thuy', buoc: 26 },
  l_dich: { k: 'kiem_khai', el: 'phong', buoc: 28 },
  l_hoa: { k: 'dao_hoang', el: 'tho', buoc: 24 },
  l_dinh: { k: 'quyen_thien', el: 'moc', buoc: 26 },
};

const CAP_LIST: { cap: number; ten: string }[] = [
  { cap: 0, ten: 'hoang' },
  { cap: 1, ten: 'huyen' },
  { cap: 2, ten: 'dia' },
  { cap: 3, ten: 'thien' },
  { cap: 4, ten: 'linh' },
];

const stage = (page: Page, wp: string, el: string, k: string, ma: string) =>
  page.evaluate(
    ({ wp: w, el: e0, k: sk, ma: yc }) => {
      const T = (window as any).T;
      T.setBuild({ path: ['linh', 'the', 'hon'], root: [e0], wp: [w, w == 'dao' ? 'kiem' : 'dao'] });
      T.prog.mastery = { [w]: 900 };
      T.prog.realm = 8;
      T.prog.stage = 1;
      T.prog.books = [sk];
      T.prog.skillXp = { [sk]: 200 };
      T.prog.yc = { [sk]: yc };
      T.game.p.weaponIdx = 0;
      T.setRunning(false);
      const g = T.game;
      g.foes = [];
      g.shots = [];
      g.fx = [];
      g.texts = [];
      g.seals = [];
      g.tranLit = -99;
      g.p.x = 560;
      g.p.y = 470;
      g.p.aim = 0;
      g.p.moving = false;
      g.p.link = 1;
      g.p.after = 0.5;
      g.p.hp = g.p.max * 0.55;
      g.p.shieldHp = 0;
      for (const [x, y] of [
        [54, 0],
        [76, 22],
        [76, -22],
        [102, 8],
      ]) {
        T.spawnFoe('coc', 560 + x, 470 + y);
      }
      for (const f of g.foes) {
        f.burn = 3;
        f.slow = 3;
      }
      T.seedSeals(w, 3);
      for (let i = 0; i < 16; i++) {
        T.stepGame(1 / 60);
      }
    },
    { wp, el, k, ma },
  );

async function field(page: Page) {
  await page.evaluate(() => {
    const T = (window as any).T;
    T.enterZone('bt_nguyen', null);
    T.game.p.x = 560;
    T.game.p.y = 470;
  });
  await playFor(page, 1200);
}

async function snap(page: Page, steps: number, path: string) {
  const peak = (await page.evaluate((n) => {
    const T = (window as any).T;
    let most = 0;
    for (let i = 0; i < n; i++) {
      T.stepGame(1 / 60);
      most = Math.max(most, T.game.fx.length + T.game.shots.length);
    }
    return most;
  }, steps)) as number;
  expect(peak, path).toBeLessThan(240);
  await playFor(page, 110);
  const at = (await T(page, 'T.toScreen(T.game.p.x, T.game.p.y)')) as { x: number; y: number };
  await page.screenshot({ path, clip: { x: Math.max(0, at.x - 240), y: Math.max(0, at.y - 240), width: 680, height: 420 } });
}

test.describe('40 ý cảnh vũ kỹ T105 chia năm bậc', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  for (const cfg of CAP_LIST) {
    test(`chụp đủ 8 ý cảnh bậc ${cfg.ten}`, async ({ page }) => {
      test.setTimeout(180_000 * SLOW);
      const ids = Object.keys(Y_CANH).filter((ma) => Y_CANH[ma].cap == cfg.cap);
      expect(ids.length).toBe(8);
      const errors = await openWorld(page);
      await field(page);
      for (const ma of ids) {
        const item = DAI_DIEN[ma];
        const w = isCommon(item.k) ? 'kiem' : item.k.split('_')[0];
        await stage(page, w, item.el, item.k, ma);
        await page.evaluate((id) => {
          const T = (window as any).T;
          T.castNow(id, T.game.foes[0]);
        }, item.k);
        await snap(page, item.buoc, `${OUT}/yc-${cfg.ten}-${ma}.png`);
      }
      expect(errors).toEqual([]);
    });
  }
});
