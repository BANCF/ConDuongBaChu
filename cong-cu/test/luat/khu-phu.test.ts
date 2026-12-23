// Luật T24 đợt 0: khu phụ Hàn Vụ Lâm (sương mù, hồ băng nứt, quái riêng) và bí cảnh Tuyết Vực Kiếm Trủng
// (bốn kiếm bia gọi bốn đợt kiếm hồn, Kiếm Hồn cổ phóng kiếm theo hàng), docs/32.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { ATLAS } from '../../../src/assets';
import { secretRun, secretStatus, stepSecret } from '../../../src/core/bi-canh';
import { applyDamage, killFoe } from '../../../src/core/damage';
import { foeDisplayName, foeSpriteInfo } from '../../../src/core/foes';
import { checkGateNeed, enterZone } from '../../../src/core/packs';
import { defaultProgress, prog, setProgress } from '../../../src/core/progress';
import { game } from '../../../src/core/state';
import { getZone, world } from '../../../src/core/world';
import { LORD_VOLLEY_LEN, SECRETS } from '../../../src/data/bi-canh';
import { QUAI } from '../../../src/data/quai';
import { BANG_THIEN_SECRET_ZONES, BANG_THIEN_SIDE_ZONE_IDS, BANG_THIEN_ZONES } from '../../../src/data/the-gioi/bang-thien/khu';
import { UNIT, toPxX, toPxY, worldPxH, worldPxW } from '../../../src/render/view';
import type { Zone } from '../../../src/types';
import { ROOT, open, run, seed } from '../san';

const ZONES: Record<string, Zone> = { ...BANG_THIEN_ZONES, ...BANG_THIEN_SECRET_ZONES };
const LAM = ZONES.bt_lam;
const KT = ZONES.bc_kiem_trung;
const DEF = SECRETS.bc_kiem_trung;

function wetCheck(z: Zone) {
  const imgW = worldPxW(z.w);
  const imgH = worldPxH(z.h);
  const cols = imgW >> 3;
  const wb = readFileSync(join(ROOT, 'public/assets/nen', `${z.bg ?? z.id}.nuoc.bin`));
  return (x: number, y: number) => {
    const X = Math.floor(toPxX(x));
    const Y = Math.floor(toPxY(y));
    if (X < 0 || Y < 0 || X >= imgW || Y >= imgH) return true;
    const i = (Y >> 3) * cols + (X >> 3);
    return !!((wb[i >> 3] >> (7 - (i & 7))) & 1);
  };
}

/** Đi bộ được giữa hai điểm không (lưới 8 đơn vị, tránh nước và thân vật) */
function walkable(z: Zone) {
  const wet = wetCheck(z);
  const C = 8;
  const cols = Math.ceil(z.w / C);
  const rows = Math.ceil(z.h / C);
  const free = new Uint8Array(cols * rows);
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const x = i * C + C / 2;
      const y = j * C + C / 2;
      const hitProp = z.props.some((p) => p.r > 0 && Math.hypot(x - p.x, y - p.y) < p.r + 6);
      free[j * cols + i] = !wet(x, y) && !hitProp ? 1 : 0;
    }
  }
  return (a: { x: number; y: number }, b: { x: number; y: number }) => {
    const start = Math.floor(a.y / C) * cols + Math.floor(a.x / C);
    const goal = Math.floor(b.y / C) * cols + Math.floor(b.x / C);
    const seen = new Uint8Array(cols * rows);
    const q = [start];
    seen[start] = 1;
    while (q.length) {
      const k = q.shift()!;
      if (k === goal) return true;
      const i = k % cols;
      const j = (k / cols) | 0;
      for (const [di, dj] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const ni = i + di;
        const nj = j + dj;
        const n = nj * cols + ni;
        if (ni >= 0 && nj >= 0 && ni < cols && nj < rows && !seen[n] && free[n]) {
          seen[n] = 1;
          q.push(n);
        }
      }
    }
    return false;
  };
}

afterEach(() => setProgress(defaultProgress()));

describe('T24: khu phụ Hàn Vụ Lâm', () => {
  it('đăng ký là khu phụ Băng Thiên, có sương mù, nối hai chiều với Tuyết Nguyên và Kiếm Trủng', () => {
    expect(BANG_THIEN_SIDE_ZONE_IDS).toEqual(['bt_lam']);
    expect(LAM).toMatchObject({ id: 'bt_lam', name: 'Hàn Vụ Lâm', region: 'tuyet', side: true });
    expect(LAM.fog).toBeGreaterThanOrEqual(100);
    expect(LAM.fog).toBeLessThanOrEqual(160);
    for (const z of [ZONES.bt_nguyen, LAM, KT]) {
      for (const g of z.gates) {
        const dest = ZONES[g.to];
        expect(dest, `${z.id}.${g.id}`).toBeDefined();
        const back = dest.gates.find((o) => o.id === g.at)!;
        expect(back, `${z.id}.${g.id} cần cổng đối ứng`).toBeDefined();
        expect(back.to).toBe(z.id);
        expect(back.at).toBe(g.id);
      }
    }
    const door = LAM.gates.find((g) => g.to === 'bc_kiem_trung')!;
    expect(door.need).toEqual({ lenh: 'tuyet', realm: [1, 4] });
    setProgress({ ...defaultProgress(), stage: 3, lenh: { tuyet: 1 } });
    expect(checkGateNeed(door.need)).toContain('Viên mãn');
    setProgress({ ...defaultProgress(), stage: 4, lenh: { tuyet: 1 } });
    expect(checkGateNeed(door.need)).toBeNull();
  });

  it('ảnh nền và mặt nạ nước khớp cỡ khu; cổng, bãi quái, vật đều trong biên và trên đất khô', () => {
    for (const z of [LAM, KT]) {
      const buf = readFileSync(join(ROOT, 'public/assets/nen', `${z.id}.png`));
      expect([buf.readUInt32BE(16), buf.readUInt32BE(20)]).toEqual([worldPxW(z.w), worldPxH(z.h)]);
      const bin = readFileSync(join(ROOT, 'public/assets/nen', `${z.id}.nuoc.bin`));
      expect(bin.length).toBe(Math.ceil(((worldPxW(z.w) / 8) * (worldPxH(z.h) / 8)) / 8));
      const wet = wetCheck(z);
      const inB = (x: number, y: number) => x >= 40 && x <= z.w - 40 && y >= 50 && y <= z.h - 40;
      expect(inB(z.spawn.x, z.spawn.y) && !wet(z.spawn.x, z.spawn.y)).toBe(true);
      for (const g of z.gates) expect(inB(g.x, g.y) && !wet(g.x, g.y), `${z.id} cổng ${g.id}`).toBe(true);
      for (const pk of z.packs) expect(inB(pk.x, pk.y) && !wet(pk.x, pk.y), `${z.id} bãi ${pk.id}`).toBe(true);
      for (const pr of z.props) {
        expect(ATLAS[pr.f], `${z.id} ${pr.f}`).toBeDefined();
        expect(inB(pr.x, pr.y) && !wet(pr.x, pr.y), `${z.id} vật ${pr.f} (${pr.x},${pr.y})`).toBe(true);
      }
    }
    expect(UNIT).toBe(1.6);
  });

  it('8 bãi quái Trung kỳ, cách cổng từ 150 đơn vị; quái riêng có tên và màu nhuộm', () => {
    expect(LAM.packs).toHaveLength(8);
    expect(LAM.packs.reduce((s, p) => s + p.n, 0)).toBe(36);
    for (const pk of LAM.packs) {
      expect([pk.realm, pk.stage], pk.id).toEqual([1, 2]);
      for (const g of LAM.gates) {
        expect(Math.hypot(pk.x - g.x, pk.y - g.y) - pk.r, `${pk.id} gần cổng ${g.id}`).toBeGreaterThanOrEqual(150);
      }
    }
    expect(LAM.packs.filter((p) => p.loai === 'vu_ho')).toHaveLength(3);
    expect(LAM.packs.filter((p) => p.loai === 'tung_yeu')).toHaveLength(3);
    expect(foeDisplayName({ k: 'da', loai: 'vu_ho' })).toBe('Vụ Ảnh Linh Hồ');
    expect(foeDisplayName({ k: 'truc', loai: 'tung_yeu' })).toBe('Sương Tùng Yêu');
    expect(foeSpriteInfo({ k: 'truc', loai: 'tung_yeu' }).tint).toBe(QUAI.tung_yeu.tint);
    open({ reg: 'tuyet' }, 'world', 3);
    enterZone('bt_lam', 'nam');
    run(0.2);
    const live = game.foes.filter((e) => !e.dead);
    expect(live.length).toBe(36);
    expect(live.filter((e) => e.loai === 'vu_ho').length).toBe(17);
  });

  it('đi bộ được từ chỗ vào tới hai cổng và mọi bãi quái, không vật nào chắn kín lối', () => {
    for (const [z, from] of [
      [LAM, LAM.spawn],
      [ZONES.bt_nguyen, ZONES.bt_nguyen.spawn],
    ] as const) {
      const ok = walkable(z);
      for (const g of z.gates) expect(ok(from, g), `${z.id}: tới cổng ${g.id}`).toBe(true);
      if (z === LAM) for (const pk of z.packs) expect(ok(from, pk), `${z.id}: tới bãi ${pk.id}`).toBe(true);
    }
  });
});

const SECRET_WAIT = 2.2;

function enterKiemTrung(stage = 4) {
  setProgress({ ...defaultProgress(), stage, lenh: { tuyet: 1 } });
  open({ reg: 'tuyet', path: ['linh', 'the', 'hon'] }, 'world', 5);
  enterZone('bc_kiem_trung', 'ra');
}

const steles = () => game.foes.filter((e) => e.loai === 'kiem_bia' && !e.dead);
const others = () => game.foes.filter((e) => e.secret && !e.dead && e.loai !== 'kiem_bia');

describe('T24: bí cảnh Tuyết Vực Kiếm Trủng', () => {
  it('cửa ra về Bí Cảnh Môn ở Hàn Vụ Lâm; bia, mộ, rương đều trên đất', () => {
    expect(KT.instance).toBe(true);
    expect(KT.gates).toEqual([{ id: 'ra', x: 480, y: 628, to: 'bt_lam', at: 'bc_kiem_trung' }]);
    const wet = wetCheck(KT);
    for (const [x, y] of [...DEF.steles!.at, DEF.bossAt!, ...DEF.spawnPts, [480, 420]]) {
      expect(wet(x, y), `${x},${y}`).toBe(false);
    }
    expect(DEF.steles!.at).toHaveLength(4);
    expect(DEF.waves).toHaveLength(4);
  });

  it('phá từng kiếm bia gọi một đợt quanh bia; bia còn lại được che khi kiếm hồn còn bay; đủ 4 bia thì Kiếm Hồn cổ hiện', () => {
    seed(3);
    enterKiemTrung();
    expect(prog.lenh.tuyet).toBe(0);
    const r = secretRun()!;
    run(SECRET_WAIT);
    expect(r.phase).toBe('danh');
    expect(steles()).toHaveLength(4);
    expect(secretStatus()).toContain('Kiếm bia 0 / 4');
    // bia đứng yên, không ra đòn dù người đứng sát
    const p = game.p;
    const s0 = steles()[0];
    const at = { x: s0.x, y: s0.y };
    p.x = s0.x + 20;
    p.y = s0.y;
    const hp0 = p.hp;
    run(2);
    expect(Math.hypot(s0.x - at.x, s0.y - at.y)).toBeLessThan(1);
    expect(p.hp).toBe(hp0);
    for (let k = 0; k < 4; k++) {
      const s = steles()[0];
      killFoe(s);
      run(0.05);
      expect(r.broken).toBe(k + 1);
      const wave = others();
      expect(wave.length).toBe(DEF.waves[k].reduce((a, g) => a + g.n, 0));
      // đợt hiện quanh bia vừa vỡ
      for (const e of wave) expect(Math.hypot(e.x - s.x, e.y - s.y)).toBeLessThan(110);
      if (k < 3) {
        const rest = steles();
        expect(rest.every((e) => (e.invulnT ?? 0) > 0)).toBe(true);
        const hp = rest[0].hp;
        applyDamage(rest[0], 50);
        expect(rest[0].hp).toBe(hp);
      }
      run(0.7);
      for (const e of others()) killFoe(e);
      run(0.05);
      if (k < 3) expect(steles().every((e) => (e.invulnT ?? 0) === 0)).toBe(true);
    }
    expect(r.phase).toBe('nghi');
    run(SECRET_WAIT);
    expect(r.phase).toBe('tru');
    const boss = game.foes.find((e) => e.loai === 'kiem_hon_co' && !e.dead)!;
    expect(boss).toBeTruthy();
    expect(Math.hypot(boss.x - DEF.bossAt![0], boss.y - DEF.bossAt![1])).toBeLessThan(30);
    expect(game.zoneBanner?.name).toBe('Kiếm Hồn cổ');
    expect(secretStatus()).toContain('Trùm');
  });

  it('Kiếm Hồn cổ vạch đỏ theo hàng rồi phóng kiếm: đứng trong vạch thì mất máu, bước ra thì không', () => {
    seed(4);
    enterKiemTrung();
    const r = secretRun()!;
    run(SECRET_WAIT);
    for (let k = 0; k < 4; k++) {
      killFoe(steles()[0]);
      run(0.05);
      for (const e of others()) killFoe(e);
      run(0.05);
    }
    run(SECRET_WAIT);
    expect(r.phase).toBe('tru');
    const boss = game.foes.find((e) => e.loai === 'kiem_hon_co' && !e.dead)!;
    const p = game.p;
    const hit = (dodge: boolean) => {
      p.hp = p.max;
      boss.x = 480;
      boss.y = 322;
      boss.t = 9;
      boss.slamT = 0;
      p.x = boss.x + 220;
      p.y = boss.y;
      run(1 / 60);
      const line = (game.dangerZones ?? []).find((d) => d.kind === 'line');
      expect(line, 'có vạch đỏ').toBeTruthy();
      expect(line!.len).toBe(LORD_VOLLEY_LEN);
      if (dodge) {
        p.x = boss.x + 220;
        p.y = boss.y + 90;
      }
      const hp = p.hp;
      run(70 / 60);
      return hp - p.hp;
    };
    expect(hit(false)).toBeGreaterThan(0);
    expect(hit(true)).toBe(0);
    expect((game.dangerZones ?? []).filter((d) => d.kind === 'line')).toHaveLength(0);
  });

  it('hạ Kiếm Hồn cổ thì mở rương 5 tới 7 món, đi ra về Bí Cảnh Môn Hàn Vụ Lâm', () => {
    seed(5);
    enterKiemTrung();
    const r = secretRun()!;
    run(SECRET_WAIT);
    for (let k = 0; k < 4; k++) {
      killFoe(steles()[0]);
      run(0.05);
      for (const e of others()) killFoe(e);
      run(0.05);
    }
    run(SECRET_WAIT);
    for (const e of others()) killFoe(e);
    run(0.05);
    expect(r.phase).toBe('thang');
    const n0 = prog.items.yeuDan + prog.items.tinhHuyet + (prog.items.yeuHon.bang ?? 0);
    const spot = world.zone!.spots.find((s) => s.id === 'ruong')!;
    game.p.x = spot.x;
    game.p.y = spot.y;
    stepSecret(1 / 60);
    const got = prog.items.yeuDan + prog.items.tinhHuyet + (prog.items.yeuHon.bang ?? 0) - n0;
    expect(got).toBeGreaterThanOrEqual(5);
    expect(got).toBeLessThanOrEqual(7);
    run(5);
    expect(world.zone!.id).toBe('bt_lam');
    const door = getZone('bt_lam')!.gates.find((g) => g.id === 'bc_kiem_trung')!;
    expect(Math.hypot(game.p.x - door.x, game.p.y - door.y)).toBeLessThan(2);
  });
});
