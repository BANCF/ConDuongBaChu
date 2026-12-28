// Bài kiểm hình T111 (docs/117): chụp mỗi ấn 1 ảnh, mỗi chiêu 2 ảnh ở hai nhịp (640x420 quanh người, màn hình máy tính 1280x800).
import { expect, test, type Page } from '@playwright/test';
import { openWorld, playFor, SLOW } from './chung';
import { BO_PRE, BO_RIENG } from '../../../src/data/bo-binh';
import { DANG_BINH } from '../../../src/data/dang-binh';
import { SKILLS } from '../../../src/data/skills';
import { GEAR } from '../../../src/data/trang-bi';
import type { DangId } from '../../../src/types';

const OUT = 'test-results/bo-binh';
const BO = Object.keys(BO_RIENG) as DangId[];
const monLinh = (d: DangId) => Object.keys(GEAR).find((b) => GEAR[b].dang === d && GEAR[b].cap === 4)!;

const T = (page: Page, code: string) => page.evaluate(`((T) => (${code}))(window.T)`);

/** Mốc khung hình (60fps) chụp 2 nhịp cho từng loại chiêu */
function mocChup(k: string): [number, number] {
  const g = SKILLS[k].g;
  if (g === 18) {
    return [75, 216];
  }
  if (g === 14) {
    return [56, 164];
  }
  if (g === 10) {
    return [24, 68];
  }
  if (g === 6) {
    return [14, 28];
  }
  if (k.endsWith('_h')) {
    return [20, 106];
  }
  if (k.endsWith('_hon')) {
    return [22, 54];
  }
  if (k.endsWith('_the')) {
    return [14, 42];
  }
  return [12, 26];
}

async function datSan(page: Page, d: DangId) {
  const w = DANG_BINH[d].me;
  const mon = monLinh(d);
  const el = GEAR[mon].el ?? 'phong';
  await page.evaluate(
    ([dang, wp, monCode, elem]) => {
      const T = (window as any).T;
      T.setBuild({ path: ['linh', 'the', 'hon'], root: [elem, 'hoa', 'loi'], wp: [wp, wp === 'dao' ? 'kiem' : 'dao'] });
      T.prog.realm = 8;
      T.prog.stage = 1;
      T.prog.mastery = { [dang]: 900, [wp]: 900 };
      T.prog.gear.eq.wp = { ...T.makeGear(monCode, 3), el: elem };
      T.emit('build');
      T.emit('gear');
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
      g.p.hp = g.p.max;
      g.p.mp = g.p.mpMax;
      for (const [x, y] of [
        [56, 0],
        [76, 22],
        [76, -22],
        [102, 8],
        [118, -14],
      ]) {
        const f = T.spawnFoe('coc', 560 + x, 470 + y);
        f.hp = f.max = 1e9;
      }
      T.seedSeals(dang, 3);
      for (let i = 0; i < 16; i++) {
        T.stepGame(1 / 60);
      }
    },
    [d, w, mon, el] as [string, string, string, string],
  );
}

async function chupQuanhNguoi(page: Page, steps: number, path: string) {
  const peak = (await page.evaluate((n) => {
    const T = (window as any).T;
    let most = 0;
    for (let i = 0; i < n; i++) {
      T.stepGame(1 / 60);
      most = Math.max(most, T.game.fx.length + T.game.shots.length);
    }
    return most;
  }, steps)) as number;
  expect(peak, `${path} quá 60 vật cùng lúc (${peak})`).toBeLessThanOrEqual(60);
  await playFor(page, 90);
  const at = (await T(page, 'T.toScreen(T.game.p.x, T.game.p.y)')) as { x: number; y: number };
  await page.screenshot({
    path,
    clip: { x: Math.max(0, Math.round(at.x - 240)), y: Math.max(0, Math.round(at.y - 210)), width: 640, height: 420 },
  });
}

test.describe('Ảnh khí ấn và 9 chiêu của các bộ binh khí riêng (T111)', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  for (const d of BO) {
    test(`chụp bộ ${d}: 1 ảnh khí ấn và 18 ảnh cho 9 chiêu`, async ({ page }) => {
      test.setTimeout(180_000 * SLOW);
      const errors = await openWorld(page);
      await page.evaluate(() => {
        const T = (window as any).T;
        T.enterZone('bt_nguyen', null);
        T.game.p.x = 560;
        T.game.p.y = 470;
      });
      await playFor(page, 1200);

      // 1 ảnh khí ấn; dựng sân một lần rồi chờ cho vầng sáng đột phá tan hết mới chụp
      await datSan(page, d);
      await playFor(page, 3500);
      await datSan(page, d);
      await chupQuanhNguoi(page, 12, `${OUT}/an-${d}.png`);

      // 2 ảnh ở hai nhịp cho mỗi chiêu
      const pre = BO_PRE[d];
      const ids = Object.keys(SKILLS).filter((k) => k.startsWith(pre + '_'));
      for (const k of ids) {
        const [f1, f2] = mocChup(k);
        await datSan(page, d);
        await page.evaluate((id) => {
          const T = (window as any).T;
          T.castNow(id, T.game.foes[0]);
        }, k);
        await chupQuanhNguoi(page, f1, `${OUT}/${k}-1.png`);
        await chupQuanhNguoi(page, Math.max(6, f2 - f1), `${OUT}/${k}-2.png`);
      }

      expect(errors).toEqual([]);
    });
  }
});
