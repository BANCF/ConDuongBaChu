// Bài kiểm hình T92: chụp các nội tại mới tiêu biểu có hiệu ứng nhìn thấy, chia rõ năm cấp Hoàng, Huyền, Địa, Thiên, Linh.
import { expect, test } from '@playwright/test';
import { PASSIVES } from '../../../src/data/trang-bi';
import { GEAR_THEM } from '../../../src/data/trang-bi-them';
import { fullSave, openWorld, playFor, SLOW, T } from './chung';

interface MauChup {
  capTen: string;
  ma: string;
  buoc: number;
  dk?: 'duoiNua' | 'tuKhi' | 'linhDay' | 'donBay' | 'coKhien' | 'luotKep' | 'sauDoiVuKhi';
}

/** 15 nội tại mới chia đều 5 cấp: mỗi cấp 3 món đại diện cho trăng khuyết hai màu, thủy mặc, sét nhánh, tàn tro, vật trên đất, hai nhịp và luật Linh cấp */
const MAU_THEO_CAP: readonly MauChup[] = [
  // Hoàng cấp
  { capTen: '0-hoang', ma: 't0_mu_truc_vu', buoc: 10 },
  { capTen: '0-hoang', ma: 't0_giay_mac_bo', buoc: 12 },
  { capTen: '0-hoang', ma: 't0_pb_loi_co', buoc: 10, dk: 'donBay' },
  // Huyền cấp
  { capTen: '1-huyen', ma: 't1_mu_sao_bang', buoc: 10 },
  { capTen: '1-huyen', ma: 't1_pb_thach_dinh', buoc: 18, dk: 'donBay' },
  { capTen: '1-huyen', ma: 't1_giay_loi_buoc', buoc: 10, dk: 'linhDay' },
  // Địa cấp (vật để lại trên đất)
  { capTen: '2-dia', ma: 't2_gang_kiem_bia', buoc: 20 },
  { capTen: '2-dia', ma: 't2_mu_linh_van', buoc: 20, dk: 'duoiNua' },
  { capTen: '2-dia', ma: 't2_pb_mac_tran', buoc: 16 },
  // Thiên cấp (hai nhịp & tương tác)
  { capTen: '3-thien', ma: 't3_pb_van_kiem_lau', buoc: 31 },
  { capTen: '3-thien', ma: 't3_giay_bang_van', buoc: 25 },
  { capTen: '3-thien', ma: 't3_ao_xich_tro', buoc: 38, dk: 'duoiNua' },
  // Linh cấp (đổi luật chơi nhỏ)
  { capTen: '4-linh', ma: 't4_giay_tan_anh', buoc: 22, dk: 'luotKep' },
  { capTen: '4-linh', ma: 't4_ao_luong_nghi_y', buoc: 24, dk: 'sauDoiVuKhi' },
  { capTen: '4-linh', ma: 't4_dai_loi_man', buoc: 16, dk: 'linhDay' },
];

test.describe('hiệu ứng nội tại mới T92 theo năm cấp', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('chụp 15 nội tại tiêu biểu chia theo năm cấp Hoàng tới Linh, rõ hiệu ứng và không lỗi trang', async ({ page }, info) => {
    test.setTimeout(180_000 * SLOW);
    const errors = await openWorld(page, fullSave());
    await page.evaluate(() => {
      const T = (window as any).T;
      T.enterZone('bt_nguyen', null);
      Object.assign(T.game.p, { x: 430, y: 310 });
      T.game.fx = [];
    });
    await playFor(page, 1200);

    for (const mau of MAU_THEO_CAP) {
      const g = GEAR_THEM[mau.ma];
      const def = PASSIVES[g.p];
      const slot = g.k;
      const fxAdded = await page.evaluate(
        ([code, sl, when, buoc, dk]) => {
          const T = (window as any).T;
          T.setRunning(false);
          Object.assign(T.prog, { realm: 8, stage: 1, coin: 1_000_000 });
          T.setBuild({ wp: ['kiem', 'dao'], root: ['kim', 'loi'], path: ['linh', 'the'] });
          T.prog.gear.eq = { [sl]: { ...T.makeGear(code, 3), el: undefined } };
          T.emit('build');
          T.emit('gear');
          const G = T.game;
          for (const k of ['foes', 'shots', 'fx', 'texts', 'seals']) G[k] = [];
          Object.assign(G.p, { x: 430, y: 310, aim: 0, invulnT: 0, hp: G.p.max, mp: G.p.mpMax * 0.6, shieldHp: 0 });
          for (const [dx, dy] of [
            [44, 0],
            [74, 24],
            [74, -24],
            [-46, 12],
          ]) {
            const e = T.spawnFoe('coc', 430 + dx, 310 + dy);
            e.hp = e.max = 1e9;
            e.born = 0;
          }
          for (let i = 0; i < 10; i++) T.stepGame(1 / 60);

          if (dk === 'duoiNua') G.p.hp = G.p.max * 0.35;
          if (dk === 'linhDay') G.p.mp = G.p.mpMax;
          if (dk === 'coKhien') {
            G.p.shieldHp = G.p.max * 0.15;
            G.p.shieldT = 5;
          }
          if (dk === 'tuKhi') {
            for (let i = 0; i < 70; i++) T.stepGame(1 / 60);
          }
          if (dk === 'luotKep') {
            T.noiTai.luot(G.foes[0]);
            for (let i = 0; i < 20; i++) T.stepGame(1 / 60);
          }
          if (dk === 'sauDoiVuKhi') {
            T.noiTai.doiVuKhi(G.foes[0]);
          }

          const before = G.fx.length;
          T.noiTai[when](G.foes[0]);
          for (let i = 0; i < buoc; i++) T.stepGame(1 / 60);
          return G.fx.length - before;
        },
        [mau.ma, slot, def.when, mau.buoc, mau.dk ?? ''] as [string, string, string, number, string],
      );
      expect(fxAdded, `${mau.capTen}-${mau.ma}`).toBeGreaterThan(0);
      await playFor(page, 60);
      const at = await T<{ x: number; y: number }>(page, 'T.toScreen(T.game.p.x, T.game.p.y)');
      await page.screenshot({
        path: `test-results/anti/t92/nt-${mau.capTen}-${g.p}.png`,
        clip: { x: Math.max(0, at.x - 240), y: Math.max(0, at.y - 210), width: 640, height: 420 },
      });
      await page.evaluate(() => (window as any).T.setRunning(true));
    }
    expect(errors).toEqual([]);
  });
});
