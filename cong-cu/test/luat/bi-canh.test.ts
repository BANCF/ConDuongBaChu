// Luật T28: Bí Cảnh Môn cần lệnh, vào thì mất lệnh, ba đợt rồi trùm, rương thưởng, hết giờ hay gục thì ra cửa (docs/32).
import { afterEach, describe, expect, it } from 'vitest';
import { exitSpot, secretBusy, secretRun, stepSecret } from '../../../src/core/bi-canh';
import { hurtHero, killFoe } from '../../../src/core/damage';
import { onFoeKilled } from '../../../src/core/loot';
import { checkGateNeed, enterZone } from '../../../src/core/packs';
import { danDienCap, defaultProgress, prog, setProgress } from '../../../src/core/progress';
import { game } from '../../../src/core/state';
import { canMeditate } from '../../../src/core/thien';
import { getZone, world } from '../../../src/core/world';
import { SECRETS } from '../../../src/data/bi-canh';
import { createNewSave, validateSave } from '../../../src/save/schema';
import { open, run, seed } from '../san';
import { spawnFoe } from '../../../src/core/foes';

const DEF = SECRETS.bc_bang_tinh;
const door = () => getZone('bt_nguyen')!.gates.find((g) => g.id === 'bc_bang_tinh')!;

function enterSecret(lenh = 1) {
  setProgress({ ...defaultProgress(), stage: 2, lenh: { tuyet: lenh } });
  open({ reg: 'tuyet', path: ['linh', 'the', 'hon'] }, 'world', 4);
  enterZone('bc_bang_tinh', 'ra');
}

/** Hạ hết quái bí cảnh đang sống */
function clearAll() {
  for (const e of [...game.foes]) {
    if (e.secret && !e.dead && e.born <= 0) {
      killFoe(e);
    }
  }
}

afterEach(() => setProgress(defaultProgress()));

describe('T28: Bí Cảnh Môn', () => {
  it('cửa ở Tuyết Nguyên cần Luyện Khí Trung kỳ và 1 Bí cảnh lệnh Băng Thiên', () => {
    expect(door().need).toEqual({ lenh: 'tuyet', realm: [1, 2] });
    setProgress(defaultProgress());
    expect(checkGateNeed(door().need)).toContain('Luyện Khí Trung kỳ');
    setProgress({ ...defaultProgress(), stage: 2 });
    expect(checkGateNeed(door().need)).toContain('Bí cảnh lệnh Băng Thiên');
    setProgress({ ...defaultProgress(), stage: 2, lenh: { tuyet: 1 } });
    expect(checkGateNeed(door().need)).toBeNull();
  });

  it('khu bí cảnh có cờ instance, cửa ra dẫn về đúng Bí Cảnh Môn, nền và vị trí lưu đúng', () => {
    const z = getZone('bc_bang_tinh')!;
    expect(z.instance).toBe(true);
    expect(z.gates).toEqual([{ id: 'ra', x: 480, y: 628, to: 'bt_nguyen', at: 'bc_bang_tinh' }]);
    expect(exitSpot(z)).toEqual({ zone: 'bt_nguyen', x: door().x, y: door().y });
    open({ reg: 'tuyet' }, 'world', 1);
    enterZone('bc_bang_tinh', 'ra');
    // cửa ra, chỗ hiện trùm và chỗ rương đều trên mặt băng, không rơi xuống vực
    for (const [x, y] of [[480, 628], [480, 330], [480, 250], ...DEF.spawnPts]) {
      expect(world.wet(x, y), `${x},${y}`).toBe(false);
    }
  });
});

describe('T28: một lượt Băng Tinh Quật', () => {
  it('vào thì mất 1 lệnh; ba đợt rồi trùm; thắng thì mở rương, đầy đan điền, lần đầu được trả 1 lệnh', () => {
    seed(9);
    enterSecret(2);
    expect(prog.lenh.tuyet).toBe(1);
    const r = secretRun()!;
    expect(r.phase).toBe('nghi');
    expect(secretBusy()).toBe(true);
    for (let w = 0; w < DEF.waves.length; w++) {
      run(SECRET_WAIT);
      expect(r.phase).toBe('danh');
      expect(r.wave).toBe(w);
      const n = game.foes.filter((e) => e.secret && !e.dead).length;
      expect(n).toBe(DEF.waves[w].reduce((a, g) => a + g.n, 0));
      // không ngồi thiền được khi còn quái
      game.foes.forEach((e) => (e.aggro = false));
      expect(canMeditate()).toBe(false);
      run(0.7);
      clearAll();
      run(0.05);
    }
    run(SECRET_WAIT);
    expect(r.phase).toBe('tru');
    const boss = game.foes.find((e) => e.loai === 'bang_tinh_thu_ve')!;
    expect(boss).toBeTruthy();
    run(0.7);
    clearAll();
    run(0.05);
    expect(r.phase).toBe('thang');
    expect(secretBusy()).toBe(false);
    const items0 = prog.items.yeuDan + prog.items.tinhHuyet + (prog.items.yeuHon.bang ?? 0);
    const spot = world.zone!.spots.find((s) => s.id === 'ruong')!;
    game.p.x = spot.x;
    game.p.y = spot.y;
    stepSecret(1 / 60);
    expect(r.chestOpen).toBe(true);
    const got = prog.items.yeuDan + prog.items.tinhHuyet + (prog.items.yeuHon.bang ?? 0) - items0;
    expect(got).toBeGreaterThanOrEqual(DEF.reward[0]);
    expect(got).toBeLessThanOrEqual(DEF.reward[1]);
    expect(prog.linhKhi).toBe(danDienCap());
    expect(prog.lenh.tuyet).toBe(2);
    expect(prog.secrets.bc_bang_tinh).toBeGreaterThan(0);
    // vài giây sau tự đưa ra cửa
    run(5);
    expect(world.zone!.id).toBe('bt_nguyen');
    expect(Math.hypot(game.p.x - door().x, game.p.y - door().y)).toBeLessThan(2);
    expect(secretRun()).toBeNull();
  });

  it('quái bí cảnh cho tu vi gấp 1,5 và không rơi món lẻ', () => {
    enterSecret();
    run(SECRET_WAIT);
    const e = game.foes.find((q) => q.secret)!;
    expect(e.scale).toBe(1.5);
    const fx0 = game.fx.length;
    prog.dropPity = 1000;
    onFoeKilled(e);
    expect(game.fx.length).toBe(fx0);
  });

  it('hết giờ thì bí cảnh khép, đưa ra cửa, mất lệnh đã dùng', () => {
    enterSecret(1);
    secretRun()!.t = 1;
    run(1.2);
    expect(secretRun()!.phase).toBe('thua');
    run(2);
    expect(world.zone!.id).toBe('bt_nguyen');
    expect(prog.lenh.tuyet ?? 0).toBe(0);
  });

  it('gục trong bí cảnh thì về cạnh Bí Cảnh Môn chứ không về thôn', () => {
    enterSecret();
    run(SECRET_WAIT);
    game.p.invulnT = 0;
    hurtHero(99999);
    expect(world.zone!.id).toBe('bt_nguyen');
    expect(Math.hypot(game.p.x - door().x, game.p.y - door().y)).toBeLessThan(2);
  });

  it('Thủ Vệ đập sàn: đứng trong vòng thì mất máu, ra ngoài thì không', () => {
    enterSecret();
    const r = secretRun()!;
    r.wave = DEF.waves.length;
    run(SECRET_WAIT);
    const boss = game.foes.find((e) => e.loai === 'bang_tinh_thu_ve')!;
    boss.slamT = 0;
    boss.at = 10;
    game.p.x = boss.x + 30;
    game.p.y = boss.y;
    game.p.invulnT = 0;
    const hp0 = game.p.hp;
    run(1.3);
    expect(game.p.hp).toBeLessThan(hp0);
  });
});

describe('T28: Bí cảnh lệnh rơi', () => {
  it('tinh anh rơi lệnh khoảng 20%, quái thường không rơi', () => {
    seed(5);
    open({ reg: 'tuyet' }, 'world', 5);
    enterZone('bt_nguyen', null);
    let n = 0;
    for (let i = 0; i < 2000; i++) {
      const before = prog.lenh.tuyet ?? 0;
      onFoeKilled(spawnFoe('da', 300, 300, 'soi_dau_dan', [1, 1]));
      n += (prog.lenh.tuyet ?? 0) - before;
    }
    expect(n / 2000).toBeGreaterThan(0.17);
    expect(n / 2000).toBeLessThan(0.23);
    const before = prog.lenh.tuyet ?? 0;
    for (let i = 0; i < 300; i++) onFoeKilled(spawnFoe('da', 300, 300, undefined, [1, 1]));
    expect(prog.lenh.tuyet ?? 0).toBe(before);
  });
});

describe('T28: bản lưu', () => {
  it('lưu được lệnh và kỷ lục; bản lưu 4 chưa có hai trường này vẫn mở được', () => {
    const save = createNewSave(1000, undefined, 'Vân Hạc');
    save.progress.lenh = { tuyet: 3 };
    save.progress.secrets = { bc_bang_tinh: 142.5 };
    const res = validateSave(JSON.parse(JSON.stringify(save)));
    expect(res.ok && res.value.progress.lenh).toEqual({ tuyet: 3 });
    expect(res.ok && res.value.progress.secrets).toEqual({ bc_bang_tinh: 142.5 });
    const old = JSON.parse(JSON.stringify(save));
    delete old.progress.lenh;
    delete old.progress.secrets;
    const r2 = validateSave(old);
    expect(r2.ok && r2.value.progress.lenh).toEqual({});
    const bad = JSON.parse(JSON.stringify(save));
    bad.progress.lenh = { khong_co: 1 };
    expect(validateSave(bad).ok).toBe(false);
  });
});

const SECRET_WAIT = 2.2;
