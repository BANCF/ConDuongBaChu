// Bài kiểm trình duyệt T19: chiêu của ba yêu thân vẽ được và ra đúng màu linh căn, ô chiêu đổi khi hóa hình, trang Vũ kỹ có mục Yêu thân.
import { expect, test } from '@playwright/test';
import { SKILLS } from '../../../src/data/skills';
import { YEU_THAN } from '../../../src/data/yeu-than';
import { VFX_TONE } from '../../../src/data/vfx';
import { bookLayout, GOOD_LAYOUT, openWorld, richSave, SCREENS } from './chung';

/** trùng VFX_MAX trong src/combat/vfx.ts */
const VFX_MAX = 72;

const yeuSave = (beast: string, root = ['bang', 'loi']) => {
  const s = richSave() as any;
  s.build = { ...s.build, org: 'yeu', beast, root };
  return s;
};

test.describe('chiêu yêu thân T19', () => {
  for (const [beast, kit] of Object.entries(YEU_THAN)) {
    test(`${beast}: hóa hình, đòn thường và bốn chiêu đều vẽ được, không vượt trần số hình`, async ({ page }, info) => {
      const errors = await openWorld(page, yeuSave(beast));
      const most = await page.evaluate(() => {
        const T = (window as any).T;
        T.startMode('fight');
        for (let i = 0; i < 180; i++) T.stepGame(1 / 60);
        return T.game.foes.length;
      });
      expect(most).toBeGreaterThan(0);
      for (const k of ['yeu', ...kit.sk]) {
        await page.evaluate((k) => {
          const T = (window as any).T;
          const p = T.game.p;
          T.game.foes.forEach((e: any, i: number) => {
            e.x = p.x + Math.cos(i * 1.1) * (46 + i * 6);
            e.y = p.y + Math.sin(i * 1.1) * (30 + i * 4);
          });
          Object.assign(p, { form: k == 'yeu' ? 0 : 9, mp: 100, cd: {}, hp: p.max });
          T.castNow(k, T.game.foes[0]);
        }, k);
        let shown = 0;
        let toned = 0;
        for (const t of [180, 260, 320]) {
          await page.waitForTimeout(t);
          const v = await page.evaluate(() =>
            (window as any).T.scene.children.list
              .filter((o: any) => o.visible && o.type == 'Image')
              .map((o: any) => [o.texture?.key, o.tintTopLeft] as [string, number]),
          );
          shown = Math.max(shown, v.filter(([key]) => key == 'v').length);
          toned += v.filter(([, c]) => [VFX_TONE.bang, VFX_TONE.loi].includes('#' + c.toString(16).padStart(6, '0'))).length;
          if (t == 260) {
            await page.screenshot({
              path: info.outputPath(`${beast}-${k}.png`),
              clip: { x: 380, y: 160, width: 520, height: 420 },
            });
          }
        }
        expect(shown, k).toBeLessThanOrEqual(VFX_MAX);
        expect(toned, k).toBeGreaterThan(0);
      }
      expect(errors).toEqual([]);
    });
  }

  for (const s of SCREENS) {
    test.describe(s.name, () => {
      test.use({ viewport: { width: s.width, height: s.height }, hasTouch: s.touch, isMobile: s.touch });

      test('hóa hình thì bốn ô chiêu đổi, ô chưa mở ghi kỳ cần có; trang Vũ kỹ không tràn', async ({ page }, info) => {
        const errors = await openWorld(page, yeuSave('ho'));
        if (!s.portrait) {
          await page.evaluate(() => {
            const T = (window as any).T;
            T.game.p.mp = 100;
            T.castNow('yeu', { x: 0, y: 0, r: 0, none: 1 });
          });
          await page.waitForTimeout(500);
          const pads = page.locator('.sk[data-k]');
          await expect(pads).toHaveCount(4);
          expect(await pads.evaluateAll((l) => l.map((e) => (e as HTMLElement).dataset.k))).toEqual(YEU_THAN.ho.sk);
          // Hậu kỳ: hai ô đầu đã mở, hai ô sau còn khóa
          expect(await pads.evaluateAll((l) => l.map((e) => e.classList.contains('lock')))).toEqual([false, false, true, true]);
          await expect(pads.nth(2)).toContainText('Viên mãn');
          await expect(pads.nth(3)).toContainText('Trúc Cơ');
          await page.screenshot({ path: info.outputPath('hoa-hinh.png') });
          await page.evaluate(() => ((window as any).T.game.p.form = 0.01));
          await page.waitForTimeout(300);
          expect(await pads.first().getAttribute('data-k')).toBe('kiem_k');
        }
        await page.keyboard.press('KeyL');
        await expect(page.locator('#sachTen')).toHaveText('Vũ kỹ');
        const h = page.locator('#book h3', { hasText: 'Yêu thân: Hổ nhân' });
        await h.scrollIntoViewIfNeeded();
        await expect(h).toBeVisible();
        for (const k of YEU_THAN.ho.sk) {
          await expect(page.locator(`#book .o[data-tip="o:${k}"]`)).toHaveAttribute('aria-label', new RegExp(SKILLS[k].n));
        }
        expect(await bookLayout(page)).toEqual(GOOD_LAYOUT);
        await page.screenshot({ path: info.outputPath('vu-ky.png') });
        expect(errors).toEqual([]);
      });
    });
  }
});
