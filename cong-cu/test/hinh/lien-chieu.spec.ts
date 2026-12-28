// T107 (docs/114): chụp đủ cú chốt của cả 48 liên chiêu chia theo 6 dòng chỉ tiêu ở mốc hình rõ nhất.
import { expect, test, type Page } from '@playwright/test';
import { LIEN_CHIEU, type LienChieuDef, type LienChieuLoai } from '../../../src/data/lien-chieu';
import { openWorld, playFor, SLOW } from './chung';

const OUT = 'test-results/anti';
const ELS = ['hoa', 'bang', 'loi', 'phong', 'kim', 'thuy', 'moc', 'tho'] as const;
const T = (page: Page, code: string) => page.evaluate(`((T) => (${code}))(window.T)`);

const NHOM: { loai: LienChieuLoai; so: number }[] = [
  { loai: 'hoang_huyen', so: 12 },
  { loai: 'dia', so: 6 },
  { loai: 'thien', so: 6 },
  { loai: 'linh', so: 6 },
  { loai: 'bo_ba', so: 6 },
  { loai: 'doi_binh', so: 12 },
];

/** Mốc khung hình đẹp nhất (tính từ lúc ra chiêu cuối) cho từng liên chiêu */
const BUOC_CHUP: Record<string, number> = {
  lc_kiem_h1: 18,
  lc_kiem_x1: 12,
  lc_dao_h1: 17,
  lc_dao_x1: 16,
  lc_thuong_h1: 20,
  lc_thuong_x1: 12,
  lc_quyen_h1: 16,
  lc_quyen_x1: 12,
  lc_cung_h1: 12,
  lc_cung_x1: 16,
  lc_truong_h1: 18,
  lc_truong_x1: 16,
  lc_kiem_d1: 16,
  lc_dao_d1: 16,
  lc_thuong_d1: 16,
  lc_quyen_d1: 16,
  lc_cung_d1: 16,
  lc_truong_d1: 16,
  lc_kiem_t1: 14,
  lc_dao_t1: 18,
  lc_thuong_t1: 16,
  lc_quyen_t1: 22,
  lc_cung_t1: 16,
  lc_truong_t1: 18,
  lc_kiem_l1: 18,
  lc_dao_l1: 18,
  lc_thuong_l1: 18,
  lc_quyen_l1: 18,
  lc_cung_l1: 16,
  lc_truong_l1: 18,
  lc_kiem_b3: 25,
  lc_dao_b3: 18,
  lc_thuong_b3: 16,
  lc_quyen_b3: 18,
  lc_cung_b3: 20,
  lc_truong_b3: 18,
  lc_doi_kd: 12,
  lc_doi_dt: 12,
  lc_doi_tq: 33,
  lc_doi_qc: 14,
  lc_doi_ctr: 16,
  lc_doi_trk: 16,
  lc_doi_kt: 16,
  lc_doi_tc: 16,
  lc_doi_ck: 16,
  lc_doi_dq: 14,
  lc_doi_qtr: 18,
  lc_doi_trd: 18,
};

async function field(page: Page) {
  await page.evaluate(() => {
    const T = (window as any).T;
    T.enterZone('bt_nguyen', null);
    T.game.p.x = 560;
    T.game.p.y = 470;
  });
  await playFor(page, 1200);
}

async function triggerAndSnap(page: Page, lc: LienChieuDef, el: string, path: string) {
  const fired = (await page.evaluate(
    ({ lc: def, el: e0 }) => {
      const T = (window as any).T;
      const w0 = def.vk[0];
      const w1 = def.vk[1] ?? (w0 === 'dao' ? 'kiem' : 'dao');
      T.setBuild({ path: ['linh', 'the', 'hon'], root: [e0], wp: [w0, w1] });
      T.prog.mastery = { [w0]: 900, [w1]: 900 };
      T.prog.realm = 8;
      T.prog.stage = 1;
      T.prog.books = [...def.chuoi];
      T.prog.yc = {};
      // đổi khu về chính bt_nguyen để xóa sạch trạng thái và hồi nghỉ liên chiêu cũ
      T.enterZone('bt_nguyen', null);
      T.setRunning(false);
      const g = T.game;
      g.p.weaponIdx = 0;
      g.foes = [];
      g.shots = [];
      g.fx = [];
      g.texts = [];
      g.seals = [];
      g.tranLit = -99;
      g.p.x = def.nhip === 'lui' ? 604 : 560;
      g.p.y = 470;
      g.p.aim = 0;
      g.p.moving = false;
      g.p.link = 0;
      g.p.after = 0;
      g.p.dodgeT = 0;
      g.p.hp = g.p.max * 0.8;
      g.p.shieldHp = 0;
      for (const [x, y] of [
        [36, 0],
        [58, 22],
        [58, -22],
        [84, 8],
      ]) {
        T.spawnFoe('coc', 560 + x, 470 + y);
      }
      for (const f of g.foes) {
        if (def.nhip === 'trang_thai') {
          f.burn = 5;
          f.slow = 5;
        }
      }
      T.seedSeals(w0, 3);
      for (let i = 0; i < 6; i++) {
        T.stepGame(1 / 60);
      }

      // Chạy các chiêu mở đầu và nhịp giữa thật
      for (let step = 0; step < def.chuoi.length - 1; step++) {
        T.castNow(def.chuoi[step], g.foes[0]);
        for (let i = 0; i < 28; i++) {
          T.stepGame(1 / 60);
        }
        if (def.nhip === 'danh') {
          g.p.attackT = 0;
          g.p.castT = 0;
          g.p.dash = null;
          g.p.x = g.foes[0].x - 24;
          g.p.y = g.foes[0].y;
          g.p.aim = 0;
          T.heroAttack();
          for (let i = 0; i < 20; i++) {
            T.stepGame(1 / 60);
          }
          g.p.x = 560;
          g.p.y = 470;
        } else if (def.nhip === 'luot') {
          g.p.after = 0.45;
          g.p.dodgeT = 1.0;
        } else if (def.nhip === 'doi') {
          g.p.weaponIdx = 1;
        } else if (def.nhip === 'trang_thai') {
          for (const f of g.foes) {
            f.burn = 5;
            f.slow = 5;
          }
        } else if (def.nhip === 'lui') {
          g.p.x = 512;
        }
      }

      // Dọn bớt hiệu ứng thừa của chiêu trước để ảnh tập trung vào cú chốt
      g.fx = [];
      g.shots = [];
      g.texts = [];
      g.p.aim = 0;
      const kLast = def.chuoi[def.chuoi.length - 1];
      T.castNow(kLast, g.foes[0]);
      return g.texts.some((tx: any) => tx.s === def.n);
    },
    { lc, el },
  )) as boolean;

  expect(fired, `${lc.ma} (${lc.n}) phải chốt thành công`).toBe(true);

  const steps = BUOC_CHUP[lc.ma] ?? 16;
  const peak = (await page.evaluate((n) => {
    const T = (window as any).T;
    let most = 0;
    for (let i = 0; i < n; i++) {
      T.stepGame(1 / 60);
      most = Math.max(most, T.game.fx.length + T.game.shots.length);
    }
    return most;
  }, steps)) as number;
  expect(peak, path).toBeLessThan(260);
  await playFor(page, 90);
  const at = (await T(page, 'T.toScreen(T.game.p.x, T.game.p.y)')) as { x: number; y: number };
  await page.screenshot({
    path,
    clip: { x: Math.min(600, Math.max(0, at.x - 260)), y: Math.min(380, Math.max(0, at.y - 230)), width: 680, height: 420 },
  });
}

test.describe('48 cú chốt liên chiêu T107 chia 6 dòng chỉ tiêu', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  for (const nhom of NHOM) {
    test(`chụp đủ ${nhom.so} liên chiêu nhóm ${nhom.loai}`, async ({ page }) => {
      test.setTimeout(240_000 * SLOW);
      const list = LIEN_CHIEU.filter((q) => q.loai === nhom.loai);
      expect(list.length).toBe(nhom.so);
      const errors = await openWorld(page);
      await field(page);
      for (let i = 0; i < list.length; i++) {
        const lc = list[i];
        const el = ELS[(i + nhom.so) % ELS.length];
        await triggerAndSnap(page, lc, el, `${OUT}/lc-${nhom.loai}-${lc.ma}.png`);
      }
      expect(errors).toEqual([]);
    });
  }
});
