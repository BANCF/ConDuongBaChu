// Bài đo cân bằng 40 ý cảnh vũ kỹ (T105, docs/111): đo trên 4 cọc gỗ như vu-ky-tan.test.ts, đúng khung % sát thương và trần chỉ số.
import { describe, expect, it } from 'vitest';
import { sealCount, seedSeals } from '../../../src/combat/seals';
import { spawnFoe } from '../../../src/core/foes';
import { tonChieu } from '../../../src/core/linh-luc';
import { enterZone } from '../../../src/core/packs';
import { defaultProgress, prog, setProgress } from '../../../src/core/progress';
import { isCommon, refreshHeroStats } from '../../../src/core/rules';
import { game } from '../../../src/core/state';
import { skillCdMul, skillMpMul } from '../../../src/core/vu-ky';
import { TU_VI_CAN } from '../../../src/data/linh-luc';
import { SKILLS } from '../../../src/data/skills';
import { Y_CANH, YC_CHIEU } from '../../../src/data/y-canh';
import { castNow } from '../../../src/skills';
import type { WeaponId } from '../../../src/types';
import { damageDuring, dummies, open, run } from '../san';

const RING: [number, number][] = [
  [36, 0],
  [48, 16],
  [48, -16],
  [-36, 6],
];
const SEEDS = [1, 2, 3, 4];
const mean = (l: number[]) => l.reduce((a, b) => a + b, 0) / l.length;
const weaponOf = (k: string): WeaponId => (isCommon(k) ? 'kiem' : (k.split('_')[0] as WeaponId));

/** Một chiêu đại diện chuẩn cho mỗi trong 40 ý cảnh */
const DAI_DIEN: Record<string, string> = {
  // Hoàng
  h_phan: 'dao_ngang',
  h_tach: 'cung_xuyen',
  h_du: 'thuong_diem',
  h_tu: 'truong_chan',
  h_lui: 'dao_ngang',
  h_ho: 'quyen_thau',
  h_giu: 'truong_chan',
  h_luot: 'kiem_nhanh',
  // Huyền
  x_song: 'kiem_phan',
  x_truy: 'cung_giang',
  x_tap: 'dao_truy',
  x_tram: 'kiem_tuong',
  x_ne: 'kiem_phan',
  x_hut: 'truong_goi',
  x_khoa: 'cung_giang',
  x_giap: 'dao_sat',
  // Địa
  d_bia: 'kiem_mac',
  d_ranh: 'dao_ho',
  d_hoa: 'truong_lien',
  d_chau: 'cung_truc',
  d_tuong: 'kiem_mac',
  d_suong: 'cung_truc',
  d_duong: 'truong_lien',
  d_neo: 'dao_ho',
  // Thiên
  t_hoanh: 'dao_khai',
  t_loi: 'cung_dau',
  t_co: 'kiem_truc',
  t_anh: 'quyen_bao',
  t_don: 'dao_tu',
  t_phong: 'cung_loan',
  t_tinh: 'truong_am',
  t_ap: 'thuong_bang',
  // Linh
  l_doat: 'dao_hoang',
  l_truyen: 'kiem_vuc',
  l_quy: 'cung_ngan',
  l_dao: 'kiem_khai',
  l_hoan: 'kiem_vuc',
  l_dich: 'kiem_khai',
  l_hoa: 'dao_hoang',
  l_dinh: 'quyen_thien',
};

function setupRun(k: string, rank: 2 | 3, ma: string | null, n: number) {
  setProgress(defaultProgress());
  const w = weaponOf(k);
  const g = SKILLS[k].g ?? 0;
  [prog.realm, prog.stage] = TU_VI_CAN[g];
  prog.books.push(k);
  prog.skillXp[k] = rank == 3 ? 200 : 80;
  if (ma) {
    prog.yc[k] = ma;
  }
  open({ wp: [w], root: ['kim'], path: ['linh', 'the', 'hon'] }, 'world', n);
  enterZone('bt_nguyen', null);
  refreshHeroStats(true);
  dummies(RING);
  seedSeals(w, 3);
  return w;
}

function castPowerWorld(k: string, rank: 2 | 3, ma: string | null): number {
  return mean(
    SEEDS.map((n) => {
      setupRun(k, rank, ma, n);
      return damageDuring(() => {
        castNow(k, game.foes[0]);
        run(5.5);
      });
    }),
  );
}

describe('cân bằng 40 ý cảnh vũ kỹ (T105)', () => {
  it('40 ý cảnh vào đúng khung % sát thương Đại thành và Viên mãn trên 4 cọc gỗ', () => {
    const baseCache = new Map<string, number>();
    const getBase = (k: string, rank: 2 | 3) => {
      const key = `${k}_${rank}`;
      let v = baseCache.get(key);
      if (v === undefined) {
        v = castPowerWorld(k, rank, null);
        baseCache.set(key, v);
      }
      return v;
    };

    const bad: string[] = [];
    const rows: string[] = [];

    for (const [ma, def] of Object.entries(Y_CANH)) {
      const k = DAI_DIEN[ma];
      expect(YC_CHIEU[k]?.includes(ma), `${k} có ${ma}`).toBe(true);
      const b2 = getBase(k, 2);
      const y2 = castPowerWorld(k, 2, ma);
      const g2 = (y2 - b2) / b2;

      const b3 = getBase(k, 3);
      const y3 = castPowerWorld(k, 3, ma);
      const g3 = (y3 - b3) / b3;

      const [lo2, hi2] = def.huong == 'danh' ? [0.1, 0.18] : [0, 0.1];
      const [lo3, hi3] = def.huong == 'danh' ? [0.16, 0.26] : [0, 0.1];

      rows.push(
        `${ma.padEnd(9)} cap=${def.cap} ${def.huong.padEnd(4)} ${k.padEnd(13)} DT=${(g2 * 100).toFixed(1).padStart(5)}% [${lo2 * 100}..${hi2 * 100}%]  VM=${(g3 * 100).toFixed(1).padStart(5)}% [${lo3 * 100}..${hi3 * 100}%]`,
      );
      if (g2 < lo2 || g2 > hi2) {
        bad.push(`${ma} (${k}) Đại thành: ${(g2 * 100).toFixed(1)}% ngoài [${lo2 * 100}..${hi2 * 100}%]`);
      }
      if (g3 < lo3 || g3 > hi3) {
        bad.push(`${ma} (${k}) Viên mãn: ${(g3 * 100).toFixed(1)}% ngoài [${lo3 * 100}..${hi3 * 100}%]`);
      }
      if (def.huong == 'danh' && g3 <= g2) {
        bad.push(`${ma} (${k}) Viên mãn (${(g3 * 100).toFixed(1)}%) phải mạnh hơn Đại thành (${(g2 * 100).toFixed(1)}%)`);
      }
    }

    console.log(rows.join('\n'));
    expect(bad).toEqual([]);
  }, 180_000);

  it('40 ý cảnh không thêm khí ấn, khiên <= 8%, hồi chiêu <= 10%, hoàn linh lực <= 20%, không choáng trùm', () => {
    const bad: string[] = [];
    for (const [ma] of Object.entries(Y_CANH)) {
      const k = DAI_DIEN[ma];
      // đo gốc ở Viên mãn
      const w0 = setupRun(k, 3, null, 1);
      game.p.shieldHp = 0;
      game.p.mp = 20;
      const cdBase = SKILLS[k].cd * (1 - game.p.cooldownCut) * skillCdMul(k);
      game.p.cd[k] = cdBase;
      const mpCost = tonChieu(k) * skillMpMul(k);
      castNow(k, game.foes[0]);
      let peakShield0 = 0;
      let peakMp0 = 20;
      let minCd0 = cdBase;
      run(3, () => {
        peakShield0 = Math.max(peakShield0, game.p.shieldHp);
        peakMp0 = Math.max(peakMp0, game.p.mp);
        minCd0 = Math.min(minCd0, game.p.cd[k] ?? cdBase);
      });
      const seal0 = sealCount(w0);

      // đo khi bật ý cảnh ở Viên mãn
      const w1 = setupRun(k, 3, ma, 1);
      game.p.shieldHp = 0;
      game.p.mp = 20;
      game.p.cd[k] = cdBase;
      castNow(k, game.foes[0]);
      let peakShield1 = 0;
      let peakMp1 = 20;
      let minCd1 = cdBase;
      run(3, () => {
        peakShield1 = Math.max(peakShield1, game.p.shieldHp);
        peakMp1 = Math.max(peakMp1, game.p.mp);
        minCd1 = Math.min(minCd1, game.p.cd[k] ?? cdBase);
      });
      const seal1 = sealCount(w1);

      if (seal1 > seal0) {
        bad.push(`${ma}: thêm khí ấn (${seal0} -> ${seal1})`);
      }
      const shieldDelta = Math.max(0, peakShield1 - peakShield0);
      if (shieldDelta > game.p.max * 0.08 + 0.5) {
        bad.push(`${ma}: thêm khiên ${((shieldDelta / game.p.max) * 100).toFixed(1)}% > 8%`);
      }
      const cdCut = Math.max(0, minCd0 - minCd1);
      if (cdCut > cdBase * 0.1 + 0.05) {
        bad.push(`${ma}: giảm hồi chiêu ${((cdCut / cdBase) * 100).toFixed(1)}% > 10%`);
      }
      const mpGain = Math.max(0, peakMp1 - peakMp0);
      if (mpGain > mpCost * 0.2 + 2) {
        bad.push(`${ma}: hoàn linh lực ${((mpGain / mpCost) * 100).toFixed(1)}% > 20%`);
      }

      // kiểm không choáng trùm
      setupRun(k, 3, null, 1);
      const b0 = spawnFoe('boss', game.p.x + 36, game.p.y);
      b0.born = 0;
      game.foes = [b0];
      let stun0 = 0;
      castNow(k, b0);
      run(2.5, () => {
        stun0 = Math.max(stun0, b0.stun);
      });

      setupRun(k, 3, ma, 1);
      const b1 = spawnFoe('boss', game.p.x + 36, game.p.y);
      b1.born = 0;
      game.foes = [b1];
      let stun1 = 0;
      castNow(k, b1);
      run(2.5, () => {
        stun1 = Math.max(stun1, b1.stun);
      });
      if (stun1 > stun0 + 0.02) {
        bad.push(`${ma}: tăng choáng trùm (${stun0.toFixed(2)}s -> ${stun1.toFixed(2)}s)`);
      }
    }
    expect(bad).toEqual([]);
  }, 180_000);
});
