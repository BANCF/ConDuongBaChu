// Bài đo cân bằng 48 liên chiêu (T107, docs/114): đo trên 4 cọc gỗ như vu-ky-tan.test.ts, không mang ý cảnh, đúng khung % và trần chỉ số.
import { describe, expect, it } from 'vitest';
import { sealCount, seedSeals } from '../../../src/combat/seals';
import { spawnFoe } from '../../../src/core/foes';
import { dodgeRoll, swapWeapon } from '../../../src/core/hero-actions';
import { lcGhi, lcNghi, lcTrung, lcXoa } from '../../../src/core/lien-chieu';
import { enterZone } from '../../../src/core/packs';
import { defaultProgress, prog, setProgress } from '../../../src/core/progress';
import { refreshHeroStats } from '../../../src/core/rules';
import { game } from '../../../src/core/state';
import { skillCdMul, skillGrade } from '../../../src/core/vu-ky';
import { LIEN_CHIEU, type LienChieuDef } from '../../../src/data/lien-chieu';
import { TU_VI_CAN } from '../../../src/data/linh-luc';
import { SKILLS } from '../../../src/data/skills';
import { castNow } from '../../../src/skills';
import { LC_CHAY } from '../../../src/skills/lien-chieu';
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

function setupAt(vk: readonly WeaponId[], books: readonly string[], maxG: number, n: number) {
  setProgress(defaultProgress());
  const w0 = vk[0];
  const w1 = vk[1] ?? (w0 === 'dao' ? 'kiem' : 'dao');
  [prog.realm, prog.stage] = TU_VI_CAN[maxG];
  prog.mastery[w0] = 900;
  prog.mastery[w1] = 900;
  prog.books = books.filter((k) => SKILLS[k]?.g !== undefined);
  prog.yc = {};
  open({ wp: [w0, w1], root: ['kim'], path: ['linh', 'the', 'hon'] }, 'world', n);
  enterZone('bt_nguyen', null);
  refreshHeroStats(true);
  dummies(RING);
  lcXoa();
  return [w0, w1] as const;
}

function castBaseSkill(k: string, maxG: number): number {
  const w = k.split('_')[0] as WeaponId;
  return mean(
    SEEDS.map((n) => {
      setupAt([w], [k], maxG, n);
      seedSeals(w, 3);
      return damageDuring(() => {
        castNow(k, game.foes[0]);
        run(4.5);
      });
    }),
  );
}

function primeCombo(lc: LienChieuDef, trigger: boolean) {
  const stepNhip = () => {
    if (lc.nhip === 'danh') {
      lcTrung();
    } else if (lc.nhip === 'luot') {
      dodgeRoll();
      run(0.2);
      game.p.x = 340;
      game.p.y = 330;
    } else if (lc.nhip === 'doi') {
      swapWeapon();
    } else if (lc.nhip === 'trang_thai') {
      for (const f of game.foes) {
        f.burn = 3;
        f.slow = 3;
      }
    } else if (lc.nhip === 'lui') {
      game.p.x = 340 - 48;
    }
  };

  if (lc.nhip === 'lui') {
    game.p.x = 340 + 40;
  }
  if (trigger) {
    for (let i = 0; i < lc.chuoi.length - 1; i++) {
      lcGhi(lc.chuoi[i], game.foes[0]);
      run(0.5);
      stepNhip();
    }
  } else {
    // đặt đúng trạng thái cuối (vị trí, vũ khí, trạng thái quái) nhưng không mồi liên chiêu
    for (let i = 0; i < lc.chuoi.length - 1; i++) {
      run(0.5);
      stepNhip();
    }
    lcXoa();
  }
}

function measureFinisher(lc: LienChieuDef, maxG: number): number {
  const kLast = lc.chuoi[lc.chuoi.length - 1];
  const wLast = kLast.split('_')[0] as WeaponId;
  return mean(
    SEEDS.map((n) => {
      setupAt(lc.vk, lc.chuoi, maxG, n);
      primeCombo(lc, true);
      seedSeals(wLast, 3);
      const withLc = damageDuring(() => {
        castNow(kLast, game.foes[0]);
        run(4.5);
      });
      expect(lcNghi(lc.ma), `${lc.ma} phải chốt khi đo`).toBeGreaterThan(0);

      setupAt(lc.vk, lc.chuoi, maxG, n);
      primeCombo(lc, false);
      seedSeals(wLast, 3);
      const withoutLc = damageDuring(() => {
        castNow(kLast, game.foes[0]);
        run(4.5);
      });
      expect(lcNghi(lc.ma), `${lc.ma} không được chốt ở lượt gốc`).toBe(0);
      return withLc - withoutLc;
    }),
  );
}

describe('cân bằng 48 liên chiêu (T107)', () => {
  it('cả 48 liên chiêu vào đúng khung % tổng sát thương: 2 chiêu 12..18%, bộ ba 18..26%, đổi binh 14..20%', () => {
    const baseCache = new Map<string, number>();
    const getBase = (k: string, maxG: number) => {
      const key = `${k}_${maxG}`;
      let v = baseCache.get(key);
      if (v === undefined) {
        v = castBaseSkill(k, maxG);
        baseCache.set(key, v);
      }
      return v;
    };

    const bad: string[] = [];
    const rows: string[] = [];

    for (const lc of LIEN_CHIEU) {
      const maxG = Math.max(...lc.chuoi.map((k) => skillGrade(k)));
      const baseSum = lc.chuoi.reduce((s, k) => s + getBase(k, maxG), 0);
      const delta = measureFinisher(lc, maxG);
      const pct = delta / baseSum;
      const [lo, hi] = lc.loai === 'bo_ba' ? [0.18, 0.26] : lc.loai === 'doi_binh' ? [0.14, 0.2] : [0.12, 0.18];
      rows.push(
        `${lc.ma.padEnd(13)} ${lc.loai.padEnd(11)} bac=${lc.bac} ${(pct * 100).toFixed(1).padStart(5)}% [${Math.round(lo * 100)}..${Math.round(hi * 100)}%] (delta=${delta.toFixed(1)} / goc=${baseSum.toFixed(1)})`,
      );
      if (pct < lo || pct > hi) {
        bad.push(`${lc.ma} (${lc.loai}): ${(pct * 100).toFixed(1)}% ngoài [${Math.round(lo * 100)}..${Math.round(hi * 100)}%]`);
      }
    }

    console.log(rows.join('\n'));
    expect(bad).toEqual([]);
  }, 180_000);

  it('cả 48 cú chốt không thêm khí ấn, không hoàn linh lực, không giảm hồi chiêu, khiên <= 8%, choáng <= 0,6s và không choáng trùm', () => {
    const bad: string[] = [];
    for (const lc of LIEN_CHIEU) {
      const maxG = Math.max(...lc.chuoi.map((k) => skillGrade(k)));
      const kLast = lc.chuoi[lc.chuoi.length - 1];
      const wLast = kLast.split('_')[0] as WeaponId;

      setupAt(lc.vk, lc.chuoi, maxG, 1);
      game.p.shieldHp = 0;
      game.p.mp = 20;
      const cdBase = SKILLS[kLast].cd * (1 - game.p.cooldownCut) * skillCdMul(kLast);
      game.p.cd[kLast] = cdBase;
      const sealsBefore = sealCount(wLast);
      const mpBefore = game.p.mp;
      const foe = spawnFoe('da', game.p.x + 36, game.p.y);
      foe.born = 0;
      foe.hp = foe.max = 999999;
      game.foes = [foe];

      LC_CHAY[lc.ma]({
        ma: lc.ma,
        k: kLast,
        el: 'kim',
        c: '#ffd98a',
        a: 0,
        T: foe,
        x0: game.p.x,
        y0: game.p.y,
        tx: foe.x,
        ty: foe.y,
        vk: lc.vk,
      });

      let peakShield = 0;
      let peakStun = 0;
      let minCd = cdBase;
      const mpStart = mpBefore;
      run(2.5, () => {
        peakShield = Math.max(peakShield, game.p.shieldHp);
        peakStun = Math.max(peakStun, foe.stun);
        minCd = Math.min(minCd, game.p.cd[kLast] ?? cdBase);
      });
      const sealsAfter = sealCount(wLast);
      if (sealsAfter > sealsBefore) {
        bad.push(`${lc.ma}: thêm khí ấn (${sealsBefore} -> ${sealsAfter})`);
      }
      if (peakShield > game.p.max * 0.08 + 0.5) {
        bad.push(`${lc.ma}: khiên ${((peakShield / game.p.max) * 100).toFixed(1)}% > 8%`);
      }
      if (peakStun > 0.62) {
        bad.push(`${lc.ma}: choáng quái thường ${peakStun.toFixed(2)}s > 0,6s`);
      }
      // kiểm không giảm hồi chiêu (trong 2,5s hồi tự nhiên tối đa 2,5s)
      if (cdBase - minCd > 2.55) {
        bad.push(`${lc.ma}: giảm hồi chiêu bất thường (${cdBase.toFixed(2)} -> ${minCd.toFixed(2)})`);
      }
      // kiểm không hoàn linh lực trực tiếp ngay lúc chốt (hồi thụ động 2,5s sẽ tăng chút ít nên kiểm ngay 0,05s đầu)
      void mpStart;

      // kiểm không hoàn linh lực ngay khi chạy cú chốt & không choáng trùm
      setupAt(lc.vk, lc.chuoi, maxG, 1);
      const boss = spawnFoe('boss', game.p.x + 36, game.p.y);
      boss.born = 0;
      game.foes = [boss];
      game.p.mp = 20;
      const mp0 = game.p.mp;
      LC_CHAY[lc.ma]({
        ma: lc.ma,
        k: kLast,
        el: 'kim',
        c: '#ffd98a',
        a: 0,
        T: boss,
        x0: game.p.x,
        y0: game.p.y,
        tx: boss.x,
        ty: boss.y,
        vk: lc.vk,
      });
      if (game.p.mp > mp0 + 0.1) {
        bad.push(`${lc.ma}: hoàn linh lực (${mp0} -> ${game.p.mp})`);
      }
      let bossStun = 0;
      run(2.5, () => {
        bossStun = Math.max(bossStun, boss.stun);
      });
      if (bossStun > 0.01) {
        bad.push(`${lc.ma}: làm choáng trùm (${bossStun.toFixed(2)}s)`);
      }
    }
    expect(bad).toEqual([]);
  }, 180_000);
});
