// Luật bốn chúa vùng Tinh Không Cổ Chiến Trường (T97, docs/104): đa chặng (2 tới 3 chặng), bốn luật riêng có báo trước >= 0,7 giây, đứng đúng chỗ né được, đứng sai trúng, chết hoặc rời khu dọn sạch.
import { afterEach, describe, expect, it } from 'vitest';
import {
  HT_BOSS_TUNING,
  clearLordHoaThan,
  fireLordHoaThanNow,
  lordHoaThanEveryMul,
  lordHoaThanState,
} from '../../../src/core/chua-vung-hoa-than';
import { applyDamage } from '../../../src/core/damage';
import { spawnFoe } from '../../../src/core/foes';
import { enterZone } from '../../../src/core/packs';
import { defaultProgress, prog, setProgress } from '../../../src/core/progress';
import { game } from '../../../src/core/state';
import { world } from '../../../src/core/world';
import { LORDS } from '../../../src/data/chua-vung';
import { LORDS_HOA_THAN, LORDS_HOA_THAN_SPEC, type ChuaHoaThanId } from '../../../src/data/chua-vung-hoa-than';
import { QUAI } from '../../../src/data/quai';
import { open, run } from '../san';

const REALM_OF: Record<ChuaHoaThanId, number> = {
  kiem_chu: 5,
  ham_linh: 6,
  cot_hon: 7,
  mon_tuong: 8,
};

function spawnLord(id: ChuaHoaThanId) {
  const realm = REALM_OF[id];
  setProgress({ ...defaultProgress(), realm, stage: 3 });
  open({ reg: 'tuyet' }, 'world', 7);
  enterZone('bt_nguyen', 'tay');
  world.block = false;
  world.obs = [];
  game.foes = [];
  const spec = QUAI[id];
  const e = spawnFoe(spec.base, 640, 480, id, [realm, 3]);
  e.home = { x: 640, y: 480 };
  e.born = 0;
  e.aggro = true;
  e.t = 99;
  game.p.max = game.p.hp = 1e6;
  game.p.x = 640;
  game.p.y = 560;
  return e;
}

const stand = (x: number, y: number) => {
  game.p.x = x;
  game.p.y = y;
  game.p.vx = game.p.vy = 0;
};

afterEach(() => {
  clearLordHoaThan();
  setProgress(defaultProgress());
});

describe('chúa vùng Hóa Thần tới Độ Kiếp', () => {
  it('đã gộp bốn chúa vào LORDS, mỗi con 5 tới 6 đòn, thời gian báo trước của mọi luật đều >= 0,7 giây', () => {
    for (const id of Object.keys(LORDS_HOA_THAN) as ChuaHoaThanId[]) {
      expect(LORDS[id], id).toBeDefined();
      expect(QUAI[id]?.elite, id).toBe(true);
      expect(LORDS[id].moves.length, id).toBeGreaterThanOrEqual(5);
      expect(LORDS[id].moves.length, id).toBeLessThanOrEqual(6);
      expect(LORDS_HOA_THAN_SPEC[id].baoGiay, id).toBeGreaterThanOrEqual(0.7);
    }
    for (const q of Object.values(HT_BOSS_TUNING)) {
      expect(q.warn).toBeGreaterThanOrEqual(0.7);
    }
  });

  it('đa chặng: Hạm Linh và Môn Tướng lên đủ ba chặng, Kiếm Chủ và Cốt Hồn đủ hai chặng, nhịp đánh nhanh dần', () => {
    const ham = spawnLord('ham_linh');
    run(0.05);
    expect(lordHoaThanState(ham)?.chang).toBe(0);
    expect(lordHoaThanEveryMul(ham)).toBe(1);
    ham.hp = ham.max * 0.5;
    run(0.05);
    expect(lordHoaThanState(ham)?.chang).toBe(1);
    expect(lordHoaThanEveryMul(ham)).toBeLessThan(1);
    ham.hp = ham.max * 0.2;
    run(0.05);
    expect(lordHoaThanState(ham)?.chang).toBe(2);
    expect(lordHoaThanEveryMul(ham)).toBeLessThan(0.75);

    const mon = spawnLord('mon_tuong');
    mon.hp = mon.max * 0.25;
    run(0.05);
    expect(lordHoaThanState(mon)?.chang).toBe(2);

    const kiem = spawnLord('kiem_chu');
    kiem.hp = kiem.max * 0.45;
    run(0.05);
    expect(lordHoaThanState(kiem)?.chang).toBe(1);
  });

  it('thu_kiem (Kiếm Chủ): báo vạch thu kiếm >= 0,9 giây, đứng trên vạch trúng đòn, bước ngang ra né được', () => {
    const e = spawnLord('kiem_chu');
    const kit = LORDS.kiem_chu;
    for (const dodge of [false, true]) {
      game.dangerZones = [];
      game.fx = [];
      e.t = 99;
      stand(e.x, e.y + 60);
      game.p.hp = game.p.max;
      game.p.invulnT = 0;
      fireLordHoaThanNow(e, kit);
      const lines = (game.dangerZones ?? []).filter((z) => z.kind === 'line');
      expect(lines.length).toBeGreaterThanOrEqual(3);
      expect(lines[0].endAt - lines[0].createdAt).toBeCloseTo(HT_BOSS_TUNING.thu_kiem.warn, 2);
      const z = lines[0];
      const midX = z.x + Math.cos(z.a!) * (z.len! * 0.5);
      const midY = z.y + Math.sin(z.a!) * (z.len! * 0.5);
      if (dodge) {
        stand(e.x + 260, e.y + 260);
      } else {
        stand(midX, midY);
      }
      run(HT_BOSS_TUNING.thu_kiem.warn + 0.2, () => {
        e.t = 99;
        stand(dodge ? e.x + 260 : midX, dodge ? e.y + 260 : midY);
      });
      expect(game.p.hp < game.p.max).toBe(!dodge);
    }
  });

  it('song_de (Hạm Linh): có khe trống an toàn, đứng trên sóng bị trúng và đẩy lùi, đứng trong khe né sạch', () => {
    const e = spawnLord('ham_linh');
    const kit = LORDS.ham_linh;
    for (const inGap of [false, true]) {
      game.dangerZones = [];
      game.fx = [];
      e.t = 99;
      game.p.hp = game.p.max;
      game.p.invulnT = 0;
      fireLordHoaThanNow(e, kit);
      const lines = (game.dangerZones ?? []).filter((z) => z.kind === 'line');
      expect(lines).toHaveLength(2);
      expect(lines[0].endAt - lines[0].createdAt).toBeCloseTo(HT_BOSS_TUNING.song_de.warn, 2);
      const [a, b] = lines;
      const target = inGap
        ? { x: (a.x + b.x) * 0.5, y: (a.y + b.y) * 0.5 }
        : { x: a.x + Math.cos(a.a!) * 60, y: a.y + Math.sin(a.a!) * 60 };
      stand(target.x, target.y);
      run(HT_BOSS_TUNING.song_de.warn + 0.3, () => {
        e.t = 99;
      });
      if (inGap) {
        expect(game.p.hp).toBe(game.p.max);
        expect(Math.hypot(game.p.x - target.x, game.p.y - target.y)).toBeLessThan(12);
      } else {
        expect(game.p.hp).toBeLessThan(game.p.max);
        expect(Math.hypot(game.p.x - target.x, game.p.y - target.y)).toBeGreaterThan(20);
      }
    }
  });

  it('nhip_tim (Cự Cốt Đạo Hồn): nhịp 3 báo vành ngoài, đứng sát thân né được, đứng vành ngoài trúng đòn', () => {
    const e = spawnLord('cot_hon');
    const kit = LORDS.cot_hon;
    for (const safe of [true, false]) {
      game.dangerZones = [];
      game.fx = [];
      e.t = 99;
      game.p.hp = game.p.max;
      game.p.invulnT = 0;
      fireLordHoaThanNow(e, kit);
      const band = (game.dangerZones ?? []).find((z) => z.kind === 'vanh')!;
      expect(band).toBeDefined();
      expect(band.endAt - band.createdAt).toBeCloseTo(HT_BOSS_TUNING.nhip_tim.warn, 2);
      const px = safe ? e.x + 30 : e.x + 140;
      const py = e.y;
      run(HT_BOSS_TUNING.nhip_tim.warn + 0.15, () => {
        e.t = 99;
        stand(px, py);
      });
      expect(game.p.hp < game.p.max).toBe(!safe);
    }
  });

  it('set_cua (Kiếp Lôi Môn Tướng): báo vạch sét chia sân, đứng trên vạch trúng, bước sang bên né được; chặng ba dựng hai vạch song song', () => {
    const e = spawnLord('mon_tuong');
    const kit = LORDS.mon_tuong;
    for (const dodge of [false, true]) {
      game.dangerZones = [];
      game.fx = [];
      e.t = 99;
      game.p.hp = game.p.max;
      game.p.invulnT = 0;
      fireLordHoaThanNow(e, kit);
      const beam = (game.dangerZones ?? []).find((z) => z.kind === 'line')!;
      expect(beam).toBeDefined();
      expect(beam.endAt - beam.createdAt).toBeCloseTo(HT_BOSS_TUNING.set_cua.warn, 2);
      const px = dodge ? e.x + 140 : e.x;
      const py = e.y;
      run(HT_BOSS_TUNING.set_cua.warn + 0.15, () => {
        e.t = 99;
        stand(px, py);
      });
      expect(game.p.hp < game.p.max).toBe(!dodge);
    }
    // chặng ba (<= 30% máu): dựng hai vạch sét song song chừa hành lang ở giữa
    game.dangerZones = [];
    game.fx = [];
    e.hp = e.max * 0.25;
    run(0.05);
    expect(lordHoaThanState(e)?.chang).toBe(2);
    fireLordHoaThanNow(e, kit);
    const beams = (game.dangerZones ?? []).filter((z) => z.kind === 'line');
    expect(beams).toHaveLength(2);
  });

  it('chết hoặc rời khu thì hủy đòn hẹn, dọn sạch vùng đỏ và trạng thái', () => {
    const e = spawnLord('mon_tuong');
    fireLordHoaThanNow(e, LORDS.mon_tuong);
    expect((game.dangerZones ?? []).length).toBeGreaterThan(0);
    game.p.hp = game.p.max;
    stand(e.x, e.y);
    applyDamage(e, 1e9, '#fff');
    run(1.5, () => stand(e.x, e.y));
    expect(game.p.hp).toBe(game.p.max);
    expect(game.dangerZones ?? []).toEqual([]);

    const e2 = spawnLord('kiem_chu');
    fireLordHoaThanNow(e2, LORDS.kiem_chu);
    expect(lordHoaThanState(e2)).toBeDefined();
    enterZone('bt_thon', null);
    expect(lordHoaThanState(e2)).toBeUndefined();
  });
});
