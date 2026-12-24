// Luật sáu bí cảnh của U Nguyên, Hoàng Sa, Hải Châu (T28, docs/32): cửa vào, chỗ đứng, luật riêng từng nơi và lối đánh từng trùm.
import { afterEach, describe, expect, it } from 'vitest';
import { trapAt } from '../../../src/core/bay';
import { exitSpot, secretBossHp, secretRun, secretStatus } from '../../../src/core/bi-canh';
import { applyDamage, killFoe } from '../../../src/core/damage';
import { foeSpriteInfo } from '../../../src/core/foes';
import { checkGateNeed, enterZone } from '../../../src/core/packs';
import { defaultProgress, prog, setProgress } from '../../../src/core/progress';
import { game } from '../../../src/core/state';
import { findPath } from '../../../src/core/tim-duong';
import { getZone, world } from '../../../src/core/world';
import { guideText } from '../../../src/core/chi-dan';
import { ATLAS } from '../../../src/assets';
import { SECRETS, SECRET_WAVE_GAP } from '../../../src/data/bi-canh';
import { EMBERS, EMBER_SEC, KING_MINIONS, SECRETS_MOI, SHADE_MO, WHALE_CHASE, WHALE_WARN } from '../../../src/data/bi-canh-moi';
import { QUAI } from '../../../src/data/quai';
import { CONTINENTS } from '../../../src/data/the-gioi/dai-luc';
import type { Foe, RegionId } from '../../../src/types';
import { open, run, seed } from '../san';

const DEFS = Object.values(SECRETS_MOI);

function enter(id: string, n = 5) {
  const d = SECRETS[id];
  setProgress({ ...defaultProgress(), stage: 4, lenh: { [d.region]: 1 } });
  open({ reg: d.region, path: ['linh', 'the', 'hon'] }, 'world', n);
  enterZone(d.zone, 'ra');
  // nhân vật đứng thử, không để bị hạ giữa bài
  game.p.max = game.p.hp = 1e6;
  return { d, r: secretRun()! };
}

const live = (loai?: string) => game.foes.filter((e) => e.secret && !e.dead && (!loai || e.loai === loai));
const clear = () => {
  for (const e of live()) {
    if (!e.dead) killFoe(e);
  }
  run(0.05);
};
/** Đứng yên một chỗ, không cho quái đẩy đi */
const stand = (x: number, y: number) => {
  game.p.x = x;
  game.p.y = y;
  game.p.vx = game.p.vy = 0;
};

/** Qua hết các đợt thường, dừng ngay lúc trùm vừa hiện */
function toBoss(id: string, n = 5): { boss: Foe; r: ReturnType<typeof secretRun> & object } {
  const { d, r } = enter(id, n);
  run(1.4);
  for (let w = 0; w < d.waves.length; w++) {
    run(0.7);
    clear();
    run(SECRET_WAVE_GAP + 0.1);
  }
  expect(r.phase).toBe('tru');
  const boss = live(d.boss!.loai)[0];
  expect(boss, 'có trùm').toBeTruthy();
  run(0.7);
  return { boss, r };
}

afterEach(() => setProgress(defaultProgress()));

describe('T28: Bí Cảnh Môn ở ba đại lục còn lại', () => {
  it('mỗi đại lục có đúng hai bí cảnh, một ở khu chính và một ở khu phụ', () => {
    for (const c of CONTINENTS) {
      const ds = Object.values(SECRETS).filter((d) => d.region === c.region);
      expect(ds, c.region).toHaveLength(2);
      expect(
        ds.filter((d) => c.main.includes(d.from)),
        c.region,
      ).toHaveLength(1);
      expect(
        ds.filter((d) => c.side.some((s) => s.id === d.from)),
        c.region,
      ).toHaveLength(1);
    }
  });

  for (const d of DEFS) {
    it(`${d.name}: cửa đòi lệnh đúng vùng và đúng kỳ, cửa ra dẫn về đúng chỗ`, () => {
      const door = getZone(d.from)!.gates.find((g) => g.id === d.id)!;
      expect(door.to).toBe(d.zone);
      expect(door.need).toEqual({ lenh: d.region, realm: d.band });
      const z = getZone(d.zone)!;
      expect(z.instance).toBe(true);
      expect(z.region).toBe(d.region);
      expect(z.gates).toHaveLength(1);
      expect(z.gates[0]).toMatchObject({ id: 'ra', to: d.from, at: d.id });
      expect(exitSpot(z)).toEqual({ zone: d.from, x: door.x, y: door.y });
      setProgress({ ...defaultProgress(), stage: d.band[1], lenh: { [d.region]: 1 } });
      expect(checkGateNeed(door.need)).toBeNull();
      setProgress({ ...defaultProgress(), stage: d.band[1] - 1, lenh: { [d.region]: 1 } });
      expect(checkGateNeed(door.need)).toContain('Luyện Khí');
      // lệnh của đại lục khác không mở được
      setProgress({ ...defaultProgress(), stage: 4, lenh: { tuyet: 3 } });
      expect(checkGateNeed(door.need)).toContain('Bí cảnh lệnh');
    });

    it(`${d.name}: mọi chỗ quái, trùm, rương, đồ vật của luật đều đứng được và đi tới được`, () => {
      enter(d.id);
      const pts: [number, number][] = [...d.spawnPts];
      if (d.bossAt) pts.push(d.bossAt);
      const s = world.zone!.spots.find((q) => q.id === 'ruong')!;
      pts.push([s.x, s.y]);
      const l = d.luat!;
      if (l.k === 'qua') pts.push(...l.at);
      if (l.k === 'cat') pts.push(...l.phien);
      if (l.k === 'xuong') for (const y of l.lan) pts.push([l.dau, y], [l.cuoi, y]);
      // cửa dây leo đang đóng thì mở tạm để thử đường vào sân
      for (const q of world.props) if (q.f === 'p/day_gai') q.broken = true;
      world.obs = world.props.filter((q: any) => q.r && !q.broken);
      for (const [x, y] of pts) {
        expect(world.wet(x, y), `${x},${y} rơi vào vách`).toBe(false);
        expect(findPath(game.p, { x, y }), `${x},${y} không có đường tới`).toBeTruthy();
      }
    });

    it(`${d.name}: quái, trùm có tên và hình riêng, câu nhắc ngắn gọn`, () => {
      for (const g of [...d.waves.flat(), ...(d.boss ? [d.boss] : [])]) {
        if (g.loai) expect(QUAI[g.loai], g.loai).toBeTruthy();
        const info = foeSpriteInfo({ k: g.k, loai: g.loai }, d.region);
        expect(ATLAS[info.artN ? `${info.art}/0` : `${info.prefix}${info.sprite}/0`], g.loai ?? g.k).toBeTruthy();
      }
      expect(d.bossHint.length).toBeLessThanOrEqual(70);
      expect(d.waves).toHaveLength(3);
    });
  }

  it('có lệnh thì dòng chỉ dẫn nói đúng tên khu có Bí Cảnh Môn của đại lục đang đứng', () => {
    const want: [RegionId, string, string][] = [
      ['tuyet', 'bt_nguyen', 'bc_bang_tinh'],
      ['truc', 'un_truc', 'bc_van_dang'],
    ];
    for (const [reg, zone, id] of want) {
      setProgress({ ...defaultProgress(), stage: 2, lenh: { [reg]: 1 } });
      open({ reg, path: ['linh'] }, 'world', 2);
      enterZone(zone, null);
      const s = guideText(false) ?? '';
      expect(s).toContain('Bí Cảnh Môn');
      expect(s).toContain(getZone(SECRETS[id].from)!.name);
    }
  });
});

describe('T28: Vạn Đằng Mê Lộ', () => {
  it('cửa vào sân giữa bịt kín tới khi hái đủ ba quả; quả bị dây quấn khi còn yêu vật; vào sân thì Đằng Yêu mới thức', () => {
    const { d, r } = enter('bc_van_dang');
    const l = d.luat!;
    if (l.k !== 'qua') throw new Error('sai luật');
    run(1.4);
    expect(r.phase).toBe('danh');
    expect(live()).toHaveLength(0);
    expect(secretStatus()).toContain('Linh quả 0 / 3');
    expect(findPath(game.p, l.san), 'sân giữa phải bịt kín').toBeNull();
    for (let i = 0; i < 3; i++) {
      const [x, y] = l.at[i];
      game.p.hp = game.p.max * 0.5;
      stand(x, y);
      run(0.05);
      expect(r.qua[i]).toBe(true);
      expect(game.p.hp).toBeGreaterThan(game.p.max * 0.55);
      const n = live().length;
      expect(n).toBe(d.waves[i].reduce((a, g) => a + g.n, 0));
      for (const e of live()) expect(Math.hypot(e.x - x, e.y - y)).toBeLessThan(110);
      if (i < 2) {
        // còn yêu vật thì chưa hái được quả kế
        stand(...l.at[i + 1]);
        run(0.05);
        expect(r.qua[i + 1]).toBe(false);
        stand(x, y);
      }
      run(0.7);
      clear();
    }
    run(0.1);
    expect(r.cuaMo).toBe(true);
    expect(world.props.filter((q) => q.f === l.cua && !q.broken)).toHaveLength(0);
    expect(findPath(game.p, l.san), 'cửa đã mở').toBeTruthy();
    run(3);
    expect(live(), 'chưa vào sân thì trùm chưa thức').toHaveLength(0);
    stand(l.san.x, l.san.y + 80);
    run(1.2);
    expect(r.phase).toBe('tru');
    expect(live('dang_yeu')).toHaveLength(1);
    expect(secretBossHp()).toBe(1);
  });

  it('Đằng Yêu không rời gốc; rễ trồi theo vạch: đứng trong vạch thì mất máu, bước ra thì không', () => {
    const { d, r } = enter('bc_van_dang');
    r.qua = [true, true, true];
    r.phase = 'danh';
    run(0.1);
    stand(580, 500);
    run(1.8);
    const boss = live('dang_yeu')[0];
    expect(boss).toBeTruthy();
    const at = { x: boss.x, y: boss.y };
    const p = game.p;
    const strike = (dodge: boolean) => {
      for (const e of live()) if (e !== boss) e.dead = true;
      boss.slamT = 0;
      boss.n = 0;
      stand(boss.x + 150, boss.y);
      p.invulnT = 0;
      p.hp = p.max;
      run(1 / 60);
      const z = (game.dangerZones ?? []).find((q) => q.kind === 'line');
      expect(z, 'có vạch rễ').toBeTruthy();
      if (dodge) stand(boss.x + 150, boss.y + 70);
      boss.slamT = 9;
      run(1.2);
      return p.max - p.hp;
    };
    expect(strike(false)).toBeGreaterThan(0);
    expect(strike(true)).toBe(0);
    expect(Math.hypot(boss.x - at.x, boss.y - at.y)).toBeLessThan(1);
    expect(d.boss!.loai).toBe('dang_yeu');
  });
});

describe('T28: Huyết Nguyệt Lâm', () => {
  it('quái ra liên tục nhưng không quá trần, mỗi phút nhanh và hung hơn, hết giờ là thắng', () => {
    const { d, r } = enter('bc_huyet_nguyet');
    const l = d.luat!;
    if (l.k !== 'trang') throw new Error('sai luật');
    stand(480, 420);
    run(1.4);
    expect(r.phase).toBe('danh');
    let most = 0;
    run(40, () => {
      most = Math.max(most, live().length);
      stand(480, 420);
    });
    expect(most).toBeGreaterThan(6);
    expect(most).toBeLessThanOrEqual(l.tran);
    clear();
    const speed = () => {
      r.moi = 0;
      run(0.05);
      const e = live('huyet_lang')[0];
      const v = [e.sp, e.at / (e.stage === 4 ? 1 : 1)];
      return v;
    };
    const [s0, a0] = speed();
    r.t = d.timeSec - 60;
    run(0.05);
    expect(r.trang).toBe(1);
    expect(secretStatus()).toContain('bậc 2');
    // con đang sống cũng mạnh lên theo
    const old = live('huyet_lang')[0];
    expect(old.sp / s0).toBeCloseTo(l.toc[1], 1);
    clear();
    const [s1, a1] = speed();
    expect(s1 / s0).toBeCloseTo(l.toc[1], 2);
    expect(a1 / a0).toBeCloseTo(l.cong[1], 1);
    r.t = 0.1;
    run(0.3);
    expect(r.phase).toBe('thang');
    expect(live()).toHaveLength(0);
  });
});

describe('T28: Sa Táng Địa Cung', () => {
  it('hố cát níu chân và rút máu; giẫm phiến đá thì cả bốn hố lặng 10 giây, phiến nghỉ 16 giây', () => {
    const { d, r } = enter('bc_sa_tang');
    const l = d.luat!;
    if (l.k !== 'cat') throw new Error('sai luật');
    run(0.05);
    const [hx, hy] = l.ho[3];
    expect(trapAt({ x: hx, y: hy })?.k).toBe('ho');
    stand(hx, hy);
    game.p.hp = game.p.max;
    game.p.invulnT = 0;
    run(1);
    expect(game.p.hp).toBeLessThan(game.p.max);
    stand(...l.phien[0]);
    run(0.05);
    expect(r.tat).toBeGreaterThan(l.tat - 0.2);
    expect(trapAt({ x: hx, y: hy })).toBeNull();
    // phiến kia không phí lượt khi hố đang lặng
    stand(...l.phien[1]);
    run(0.05);
    expect(r.phien[1]).toBe(0);
    stand(530, 500);
    r.tat = 0.05;
    run(0.2);
    expect(trapAt({ x: hx, y: hy })?.k).toBe('ho');
    expect(r.phien[0]).toBeGreaterThan(0);
    stand(...l.phien[0]);
    run(0.05);
    expect(r.tat, 'phiến đang nghỉ').toBe(0);
  });

  it('Thi Vương nhảy đập vào vòng đỏ chỗ người đứng, gọi xác khô nhưng không quá bốn con', () => {
    const { boss } = toBoss('bc_sa_tang');
    const p = game.p;
    for (const e of live()) if (e !== boss) e.dead = true;
    boss.goiT = 99;
    const leap = (dodge: boolean) => {
      boss.slamT = 0;
      stand(620, 480);
      p.invulnT = 0;
      p.hp = p.max;
      run(1 / 60);
      const z = (game.dangerZones ?? []).find((q) => q.kind === 'circle')!;
      expect(Math.hypot(z.x - 620, z.y - 480)).toBeLessThan(5);
      run(0.4);
      expect(boss.cao).toBeGreaterThan(20);
      if (dodge) stand(780, 420);
      boss.slamT = 9;
      run(0.7);
      expect(boss.cao).toBe(0);
      expect(Math.hypot(boss.x - z.x, boss.y - z.y)).toBeLessThan(20);
      return p.max - p.hp;
    };
    expect(leap(false)).toBeGreaterThan(0);
    expect(leap(true)).toBe(0);
    let most = 0;
    for (let i = 0; i < 6; i++) {
      boss.goiT = 0;
      boss.slamT = 9;
      run(0.2);
      most = Math.max(most, live('sa_thi').length);
    }
    expect(most).toBe(KING_MINIONS);
  });
});

describe('T28: Hỏa Linh Hạp', () => {
  it('khe lửa báo trước hơn một giây rồi mới phun: đứng trong khe mất máu một lần, né ra thì không; quái không sao', () => {
    const { d, r } = enter('bc_hoa_linh');
    const l = d.luat!;
    if (l.k !== 'lua') throw new Error('sai luật');
    run(1.4);
    const p = game.p;
    for (const dodge of [false, true]) {
      for (const e of live()) e.dead = true;
      r.phase = 'nghi';
      r.wait = 99;
      r.khe = [];
      r.nhip = 0;
      run(1 / 60);
      expect(r.khe).toHaveLength(l.so[0]);
      const v = r.khe[0];
      const mx = (v.x0 + v.x1) / 2;
      const my = (v.y0 + v.y1) / 2;
      stand(mx, my);
      p.hp = p.max;
      p.invulnT = 0;
      run(l.bao - 0.1);
      expect(p.hp, 'đang báo thì chưa mất máu').toBe(p.max);
      const free = (x: number, y: number) =>
        r.khe.every((q) => (q.x0 === q.x1 ? Math.abs(x - q.x0) > 24 : Math.abs(y - q.y0) > 24));
      if (dodge) {
        let k = 26;
        while (!free(mx + k, my + k)) k += 4;
        stand(mx + k, my + k);
      } else {
        stand(mx, my);
      }
      run(0.8);
      const lost = (p.max - p.hp) / p.max;
      if (dodge) expect(lost).toBe(0);
      else {
        expect(lost).toBeGreaterThan(l.dau * 0.9);
        expect(lost).toBeLessThan(l.dau * 2.2);
      }
      expect(r.khe).toHaveLength(0);
    }
    expect((game.dangerZones ?? []).length).toBe(0);
  });

  it('Hỏa Linh cạn máu thì tách ba đốm; không dập kịp thì hợp lại yếu hơn, dập hết thì tan hẳn', () => {
    const { boss, r } = toBoss('bc_hoa_linh');
    stand(480, 600);
    applyDamage(boss, boss.max * 2);
    expect(boss.dead).toBeFalsy();
    run(0.1);
    expect(boss.tach).toBe(2);
    expect(live('dom_lua')).toHaveLength(EMBERS);
    const hp = boss.hp;
    applyDamage(boss, 50);
    run(EMBER_SEC + 0.2, () => stand(480, 600));
    expect(live('dom_lua')).toHaveLength(0);
    expect(boss.tach).toBe(0);
    expect(boss.hp).toBeGreaterThan(hp);
    expect(boss.hp / boss.max).toBeLessThan(0.4);
    const first = boss.hp;
    run(0.8, () => stand(480, 600));
    applyDamage(boss, boss.max * 2);
    run(EMBER_SEC + 0.3, () => stand(480, 600));
    expect(boss.hp, 'lần sau yếu hơn lần trước').toBeLessThan(first);
    run(0.8, () => stand(480, 600));
    applyDamage(boss, boss.max * 2);
    run(0.8);
    expect(r.phase).toBe('tru');
    for (const e of live('dom_lua')) killFoe(e);
    run(0.1);
    expect(boss.dead).toBe(true);
    expect(r.phase).toBe('thang');
  });
});

describe('T28: Thận Lâu Hải Cung', () => {
  it('nước dâng thu vòng đứng được, ngoài vòng mất máu; chạm bọt khí thì hồi máu', () => {
    const { d, r } = enter('bc_than_lau');
    const l = d.luat!;
    if (l.k !== 'trieu') throw new Error('sai luật');
    expect(game.trieu!.r).toBe(l.tu);
    r.phase = 'nghi';
    r.wait = 999;
    r.t = d.timeSec * 0.2;
    run(0.05);
    expect(game.trieu!.r).toBeCloseTo(l.den, 0);
    expect(trapAt({ x: l.x, y: l.y })).toBeNull();
    expect(trapAt({ x: l.x + l.den + 20, y: l.y })?.k).toBe('trieu');
    const p = game.p;
    p.hp = p.max;
    p.invulnT = 0;
    r.botT = 999;
    run(1, () => stand(l.x + l.den + 30, l.y));
    expect(p.hp).toBeLessThan(p.max);
    stand(l.x, l.y);
    p.hp = p.max * 0.5;
    r.bot = [{ x: l.x, y: l.y, t: 1, l: 7 }];
    run(0.05);
    expect(p.hp / p.max).toBeCloseTo(0.5 + l.hoi, 2);
    expect(r.bot).toHaveLength(0);
    // ra khỏi bí cảnh thì hết nước
    enterZone(d.from, d.id);
    expect(game.trieu).toBeNull();
  });

  it('Ảnh Long: lúc mờ không đánh trúng được, lúc hiện rõ thì trúng', () => {
    const { boss } = toBoss('bc_than_lau');
    expect(boss.pha).toBe('mo');
    const hp = boss.hp;
    applyDamage(boss, 40);
    expect(boss.hp).toBe(hp);
    run(SHADE_MO, () => stand(480, 440));
    expect(boss.pha).toBe('that');
    run(0.4, () => stand(480, 440));
    expect(boss.mo).toBeGreaterThan(0.8);
    applyDamage(boss, 40);
    expect(boss.hp).toBe(hp - 40);
    // chỗ dừng sau cú lao luôn nằm trong sân
    boss.pha = 'mo';
    boss.phaT = 5;
    boss.slamT = 0;
    run(4, () => stand(700, 350));
    expect(Math.hypot(boss.x - 480, (boss.y - 350) / 0.72)).toBeLessThan(290);
  });
});

describe('T28: Cự Kình Cốt Động', () => {
  it('sườn cá chắn đạn của quái', () => {
    enter('bc_cu_kinh');
    const rib = world.props.find((q) => q.f === 'p/suon')!;
    const shot = (y: number) => {
      const o = { foe: 1, x: rib.x - 60, y: y - 12, vx: 120, vy: 0, t: 0, l: 3, r: 4, at: 10, k: 'fire' } as any;
      game.shots = [o];
      stand(1190, 330);
      run(0.9);
      return game.shots.includes(o);
    };
    expect(shot(rib.y), 'trúng sườn thì vỡ').toBe(false);
    expect(shot(rib.y + 60), 'không vướng sườn thì bay tiếp').toBe(true);
  });

  it('Cốt Kình Hồn báo làn rồi lao tới cuối hang, choáng ở đó và nhận thêm sát thương', () => {
    const { boss, r } = toBoss('bc_cu_kinh');
    const l = r.def.luat!;
    if (l.k !== 'xuong') throw new Error('sai luật');
    const p = game.p;
    for (const inLane of [true, false]) {
      boss.pha = 'ruot';
      boss.phaT = 0.02;
      boss.slamT = 99;
      boss.stun = 0;
      boss.holdT = 0;
      boss.x = 620;
      boss.y = 330;
      p.hp = p.max;
      p.invulnT = 0;
      run(0.1, () => stand(800, 330));
      const z = (game.dangerZones ?? []).filter((q) => q.kind === 'line');
      expect(z).toHaveLength(1);
      expect(z[0].y).toBe(330);
      expect(boss.pha).toBe('ngam');
      const at: [number, number] = inLane ? [800, 330] : [800, 400];
      run(WHALE_WARN + 0.8, () => stand(...at));
      expect(p.hp < p.max).toBe(inLane);
      expect(boss.pha).toBe('choang');
      expect(boss.x).toBeCloseTo(l.cuoi, 0);
      expect(boss.yeuT).toBeGreaterThan(0);
    }
    // dưới nửa máu thì lao hai làn một lúc
    boss.hp = boss.max * 0.4;
    boss.pha = 'ruot';
    boss.phaT = 0.02;
    run(0.1, () => stand(700, 330));
    expect((game.dangerZones ?? []).filter((q) => q.kind === 'line')).toHaveLength(2);
    expect(WHALE_CHASE).toBeGreaterThan(2);
  });
});

describe('T28: sàn băng của Băng Tinh Quật', () => {
  it('lướt né xong còn trôi thêm khoảng 40 tới 70 đơn vị, khu khác thì không', () => {
    const slide = (zone: string) => {
      setProgress({ ...defaultProgress(), stage: 2, lenh: { tuyet: 1 } });
      open({ reg: 'tuyet' }, 'world', 3);
      seed(3);
      enterZone(zone, null);
      const p = game.p;
      if (secretRun()) secretRun()!.wait = 99;
      stand(480, 400);
      game.foes = [];
      p.dash = { a: 0, v: 260, t: 0.2, g: 1, n: 0, x: p.x, y: p.y } as any;
      run(0.22);
      const x = p.x;
      run(1.2);
      return p.x - x;
    };
    const ice = slide('bc_bang_tinh');
    expect(ice).toBeGreaterThan(40);
    expect(ice).toBeLessThan(70);
    expect(slide('bc_kiem_trung')).toBeLessThan(4);
    expect(prog.stage).toBe(2);
  });
});
