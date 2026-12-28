// T110 (docs/116): chụp đủ 24 thần thông hai thức, mỗi quyển một ảnh lúc vật thức một đang chờ và một ảnh lúc thức hai bung.
import { expect, test, type Page } from '@playwright/test';
import { openWorld, playFor, SLOW } from './chung';
import { TAN_ARTS_C } from '../../../src/data/cong-phap-tan-c';

const T = (page: Page, code: string) => page.evaluate(`((T) => (${code}))(window.T)`);
const IDS = Object.keys(TAN_ARTS_C);
const PHAN = 4;

/** Đứng giữa Tuyết Nguyên với năm cọc xếp quanh mình, dừng đồng hồ để tự đẩy từng bước */
const stage = (page: Page) =>
  page.evaluate(() => {
    const T = (window as any).T;
    T.setBuild({ path: ['linh', 'the', 'hon'], root: ['hoa', 'bang', 'loi'], wp: ['kiem', 'dao'] });
    T.prog.mastery = { kiem: 900 };
    T.prog.realm = 8;
    T.game.p.weaponIdx = 0;
    T.setRunning(false);
    const g = T.game;
    g.foes = [];
    g.shots = [];
    g.fx = [];
    g.texts = [];
    g.seals = [];
    g.p.x = 560;
    g.p.y = 470;
    g.p.aim = 0;
    g.p.moving = false;
    for (const [x, y] of [
      [42, 0],
      [62, 18],
      [62, -18],
      [88, 6],
      [-36, 8],
    ]) {
      T.spawnFoe('coc', 560 + x, 470 + y);
    }
    for (let i = 0; i < 20; i++) {
      T.stepGame(1 / 60);
    }
  });

async function field(page: Page) {
  await page.evaluate(() => {
    const T = (window as any).T;
    T.enterZone('bt_nguyen', null);
    T.game.p.x = 560;
    T.game.p.y = 470;
  });
  await playFor(page, 1200);
}

/** Đẩy từng bước tới khi thức hai bung hoặc hết n bước, trả về số hình nhiều nhất từng có */
const kich = (page: Page, id: string, n: number) =>
  page.evaluate(
    ([k, het]) => {
      const T = (window as any).T;
      const p = T.game.p;
      let most = 0;
      for (let i = 0; i < het && !T.demHaiThuc().bung[k]; i++) {
        const v = T.vatHaiThuc()[0];
        if (!v) {
          break;
        }
        p.aim = 0;
        p.y = v.y;
        p.x = v.viec == 'dung_trong' || v.viec == 'doi_vu_khi' ? v.x : v.x - 24;
        if (v.viec == 'danh_trung') {
          T.keys.KeyJ = 1;
        } else if (v.viec == 'chieu_qua') {
          p.mp = p.mpMax;
          p.cd = {};
          T.castSlot(0);
        } else if (v.viec == 'luot_qua') {
          T.dodgeRoll();
        } else if (v.viec == 'doi_vu_khi') {
          T.swapWeapon();
        } else if (v.viec == 'roi_xa') {
          p.x = v.x - (v.can + 18);
        } else if (v.viec == 'du_quai') {
          for (const e of T.game.foes.slice(0, v.can)) {
            e.x = v.x + 10;
            e.y = v.y;
          }
        }
        T.stepGame(1 / 60);
        most = Math.max(most, T.game.fx.length + T.game.shots.length);
      }
      T.keys.KeyJ = 0;
      return most;
    },
    [id, n] as [string, number],
  );

/** Đẩy n bước, kiểm tra không vượt trần số hình rồi chụp quanh vật thần thông */
async function snap(page: Page, steps: number, path: string, at: { x: number; y: number }) {
  const peak = (await page.evaluate((n) => {
    const T = (window as any).T;
    let most = 0;
    for (let i = 0; i < n; i++) {
      T.stepGame(1 / 60);
      most = Math.max(most, T.game.fx.length + T.game.shots.length);
    }
    return most;
  }, steps)) as number;
  expect(peak, path).toBeLessThan(220);
  await playFor(page, 120);
  const s = (await T(page, `T.toScreen(${at.x}, ${at.y})`)) as { x: number; y: number };
  await page.screenshot({
    path,
    clip: { x: Math.max(0, Math.min(600, s.x - 340)), y: Math.max(0, Math.min(380, s.y - 240)), width: 680, height: 420 },
  });
}

test.describe('24 công pháp hai thức T110', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  for (let phan = 0; phan < PHAN; phan++) {
    test(`chụp thức một và thức hai, phần ${phan + 1}`, async ({ page }, info) => {
      test.setTimeout(120_000 * SLOW);
      const errors = await openWorld(page);
      await field(page);
      for (const id of IDS.filter((_, i) => i % PHAN == phan)) {
        await stage(page);
        await page.evaluate((k) => {
          const T = (window as any).T;
          T.prog.arts.known = { [k]: { t: 1, x: 0 } };
          T.prog.arts.chu = k;
          T.prog.arts.phu = [null, null];
          for (let i = 0; i < 16; i++) {
            T.stepGame(1 / 60);
          }
          const s = T.powerState();
          s.ready = {};
          const d = T.POWERS[k];
          const e = T.game.foes[0];
          T.game.p.hp = T.game.p.max * 0.5;
          T.game.p.mp = T.game.p.mpMax;
          T.game.p.moving = false;
          s.n[k] = (d.every ?? 1) - 1;
          if (d.when != 'nhip') {
            T.firePowers(
              d.when,
              d.when == 'ha' ? { x: e.x, y: e.y, a: 0 } : { e, x: d.when == 'luot' ? 560 : e.x, y: 470, a: 0 },
            );
          }
          for (let i = 0; i < 30 && !T.vatHaiThuc().length; i++) {
            T.stepGame(1 / 60);
          }
        }, id);
        const at = (await T(page, '(({ x, y }) => ({ x, y }))(T.vatHaiThuc()[0] ?? { x: -1, y: -1 })')) as {
          x: number;
          y: number;
        };
        expect(at.x, `${id} phải để lại vật thức một`).toBeGreaterThan(0);
        await snap(page, 16, info.outputPath(`${id}-1.png`), at);
        expect(await kich(page, id, 150), id).toBeLessThan(220);
        expect(await T(page, `T.demHaiThuc().bung['${id}'] ?? 0`), `${id} phải bung thức hai`).toBeGreaterThan(0);
        await snap(page, 15, info.outputPath(`${id}-2.png`), at);
      }
      expect(errors).toEqual([]);
    });
  }
});
