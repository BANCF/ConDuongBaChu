// Hiểm Địa Tứ Lục (T35 bước 3, docs/42): đường vào mở và đóng đúng kỳ, linh khí mỏng, mạng tơ, đòn mới của chúa vùng, chương ba, bản lưu.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { WATER_MASK } from '../../../src/assets';
import { TRAP_SPEED, terrainSpeed } from '../../../src/core/bay';
import { huntZone } from '../../../src/core/san-o';
import { spawnFoe } from '../../../src/core/foes';
import { WILD_CLOSED, wildClosed, wildName } from '../../../src/core/giang-ho';
import { acceptQuest, bumpGoal, canOffer, goalNeed, isDone, questOf, questStep, turnIn } from '../../../src/core/nhiem-vu';
import { canResume, enterZone, gateDeny, respawnAtVillage } from '../../../src/core/packs';
import { defaultProgress, kyIndex, prog, setProgress } from '../../../src/core/progress';
import { build, game } from '../../../src/core/state';
import { travelDeny } from '../../../src/core/truyen-tong';
import { isPointInDangerZone } from '../../../src/core/vung-do';
import { khiKhu, khiMul } from '../../../src/core/linh-khi';
import { getZone, landRegion, world } from '../../../src/core/world';
import { LORD_HIT } from '../../../src/data/chua-vung';
import { REGIONS } from '../../../src/data/regions';
import { CONTINENTS, MIDDLE, ZONES } from '../../../src/data/the-gioi/dai-luc';
import { MONG } from '../../../src/data/tu-vi';
import { createDefaultBuild, createNewSave, validateSave } from '../../../src/save/schema';
import type { DangerZone, RegionId } from '../../../src/types';
import { ROOT, open, release, run } from '../san';

const WILD = [MIDDLE.home, ...MIDDLE.far, MIDDLE.hiem];

beforeAll(() => {
  for (const id of WILD) WATER_MASK[id] = new Uint8Array(readFileSync(join(ROOT, `public/assets/nen/${id}.nuoc.bin`)));
});
const at = (realm: number, stage: number, reg: RegionId = 'tuyet') => {
  setProgress({ ...defaultProgress(), realm, stage });
  open({ reg, root: ['hoa', 'loi'] }, 'world', 5);
};
beforeEach(() => at(3, 1));
afterEach(() => {
  release();
  setProgress(defaultProgress());
});

describe('đường vào', () => {
  it('khu cuối của cả bốn đại lục đều có cổng tới trạm, từ Kim Đan mới qua được', () => {
    for (const c of CONTINENTS) {
      const last = ZONES[c.far[3]];
      const g = last.gates.find((q) => q.to === MIDDLE.home)!;
      expect(g, last.id).toBeDefined();
      at(2, 4, c.region);
      enterZone(last.id, null);
      expect(gateDeny(g), last.id).toContain('Cần đạt');
      at(3, 1, c.region);
      enterZone(last.id, null);
      expect(gateDeny(g), last.id).toBeNull();
    }
  });

  it('theo truyện, từ Luyện Hư Trung kỳ tới trước Độ Kiếp thì vùng này bị chiếm: cổng, trận đều chặn; đang ở trong thì vẫn ra được', () => {
    const g = ZONES.bt_phe.gates.find((q) => q.to === MIDDLE.home)!;
    const shut: number[] = [];
    for (let r = 1; r <= 8; r++)
      for (let s = 1; s <= 4; s++) {
        at(r, s);
        enterZone('bt_phe', null);
        if (wildClosed()) {
          shut.push(kyIndex(r, s));
          expect(gateDeny(g)).toBe(WILD_CLOSED);
          expect(canResume('tl_tram')).toBe(false);
          expect(canResume('bt_thon')).toBe(true);
          prog.tran = ['bt_thanh', 'tl_tram'];
          enterZone('bt_thanh', null, '', { ...ZONES.bt_thanh.tran! });
          game.foes = [];
          expect(travelDeny('tl_tram')).toBe(WILD_CLOSED);
          expect(wildName()[1]).toContain('Huyết Hoàng Địa');
          enterZone('tl_lam', null);
          expect(gateDeny(ZONES.tl_lam.gates.find((q) => q.to === MIDDLE.home)!)).toBeNull();
        } else expect(canResume('tl_tram')).toBe(true);
      }
    expect(shut).toEqual([21, 22, 23, 24, 25, 26, 27, 28]);
  });

  it('gục thì tỉnh ở trạm; vùng đã bị chiếm thì tỉnh ở quê', () => {
    enterZone('tl_cot', null);
    respawnAtVillage();
    run(1.5);
    expect(world.zone?.id).toBe('tl_tram');
    at(6, 2, 'dao');
    enterZone('tl_cot', null);
    respawnAtVillage();
    run(1.5);
    expect(world.zone?.id).toBe('hc_thon');
  });

  it('không chọn làm quê được; kệ sách và lệnh ở đây tính theo quê', () => {
    expect([REGIONS.giua.mo, REGIONS.giua.hoang]).toEqual([false, true]);
    expect(validateSave(createNewSave(1000, { ...createDefaultBuild(), reg: 'giua' })).ok).toBe(false);
    const save = createNewSave(1000);
    save.world = { ...save.world, zone: 'tl_dam', x: 960, y: 170 };
    const v = validateSave(save);
    expect(v.ok && v.value.world.zone).toBe('tl_dam');
    at(3, 1, 'viem');
    enterZone('tl_tram', null);
    expect(landRegion()).toBe('viem');
    expect(build.reg).toBe('viem');
  });
});

describe('dòng chỉ dẫn nói săn ở đâu', () => {
  it('đứng chỗ hợp sức thì thôi; đứng thành hay chỗ quá yếu thì chỉ đúng khu; Kim Đan được chỉ tới Hiểm Địa Tứ Lục', () => {
    const say = (realm: number, stage: number, zone: string) => {
      at(realm, stage);
      enterZone(zone, null);
      return huntZone();
    };
    expect(say(1, 1, 'bt_nguyen')).toBeNull();
    expect(say(2, 1, 'bt_thanh')).toBe('Vạn Tùng Tuyết Lĩnh');
    expect(say(3, 1, 'bt_thon')).toBe('Vạn Ti Khô Lâm');
    expect(say(3, 1, 'tl_lam')).toBeNull();
    expect(say(3, 3, 'tl_tram')).toBe('Xích Chướng Đại Trạch');
    // từ Nguyên Anh thì lên Thượng Không Phù Châu (T49)
    expect(say(4, 1, 'bt_thon')).toBe('Phi Bộc Phù Điền');
    expect(say(4, 4, 'tl_tram')).toBe('Đoạn Tinh Nhai');
    // linh triều (T96): khu cũ lên bậc theo người chơi nên bậc nào cũng còn chỗ săn
    expect(say(4, 4, 'tl_dai')).toBeNull();
    // từ Hóa Thần thì sang Tinh Không Cổ Chiến Trường, mỗi đại cảnh giới một khu (T97)
    expect(say(5, 4, 'bt_thon')).toBe('Táng Giáp Nguyên');
    expect(say(5, 4, 'pc_nhai')).toBeNull();
    expect(say(6, 2, 'bt_thon')).toBe('Trầm Hạm Hải');
    expect(say(7, 3, 'bt_thon')).toBe('Cự Cốt Lĩnh');
    expect(say(8, 4, 'bt_thon')).toBe('Đoạn Thiên Môn');
  });
});

describe('đất linh khí mỏng', () => {
  it('bốn khu hoang linh khí cạn nên hồi linh lực chậm hẳn, yêu thú cho thêm tu vi; trạm nghỉ đỡ hơn', () => {
    const back = (id: string) => {
      enterZone(id, null);
      game.foes = [];
      game.p.mp = 10;
      run(1);
      return game.p.mp - 10;
    };
    const full = back('tl_tram') / khiMul();
    expect(khiKhu(ZONES.tl_tram)).toBe(0.8);
    for (const id of [...MIDDLE.far, MIDDLE.hiem]) {
      expect(ZONES[id].mong, id).toBe(true);
      expect(khiKhu(ZONES[id]), id).toBeLessThanOrEqual(0.6);
      expect(back(id) / full, id).toBeCloseTo(khiMul(), 1);
    }
    enterZone('tl_lam', null);
    expect(game.foes.every((e) => e.scale === MONG.exp)).toBe(true);
  });

  it('giẫm vào mạng tơ thì chậm chân, nhện con quanh đó đuổi tới, nhện mẹ thì không', () => {
    const web = ZONES.tl_lam.bay!.find((b) => b.k === 'to')!;
    enterZone('tl_lam', null, '', { x: web.x, y: web.y });
    const near = spawnFoe('da', web.x + 200, web.y, 'to_thu', [3, 1]);
    const bee = spawnFoe('den', web.x + 200, web.y + 20, 'thiet_phong', [3, 1]);
    const queen = spawnFoe('da', web.x + 210, web.y - 20, 'thu_mau', [3, 1]);
    for (const e of [near, bee, queen]) {
      e.aggro = false;
      e.home = { x: e.x, y: e.y };
    }
    game.foes = [near, bee, queen];
    run(0.1);
    expect(terrainSpeed()).toBe(TRAP_SPEED.to);
    expect([near.aggro, bee.aggro, queen.aggro]).toEqual([true, false, false]);
  });
});

describe('ba đòn mới của chúa vùng', () => {
  /** Đứng đối mặt chúa vùng thật lâu, gom các vùng đỏ cùng một lượt ra đòn */
  function watch(zone: string, id: string, sec: number, see: (now: DangerZone[], e: any) => void) {
    enterZone(zone, null);
    const e = game.foes.find((q) => q.loai === id)!;
    game.foes = [e];
    game.p.x = e.x;
    game.p.y = e.y + 60;
    run(sec, () => {
      game.p.hp = game.p.max;
      e.hp = e.max;
      see(game.dangerZones ?? [], e);
    });
  }

  it('khép vành: ba vành nối nhau, không chồng nhau, nên lúc nào cũng có chỗ đứng', () => {
    const vanh: readonly number[] = LORD_HIT.gom.vanh;
    let seen = 0;
    watch('tl_lam', 'thu_mau', 40, (now, e) => {
      const rings = now.filter((z) => (z.kind === 'vanh' && vanh.includes(z.r!)) || (z.kind === 'circle' && z.r === vanh[2]));
      if (rings.length < 2) return;
      seen++;
      for (let k = 0; k < 24; k++)
        for (const d of [30, 90, 150]) {
          const pt = { x: e.x + Math.cos(k * 0.262) * d, y: e.y + Math.sin(k * 0.262) * d };
          expect(rings.filter((z) => isPointInDangerZone(pt, z)).length).toBeLessThanOrEqual(1);
        }
    });
    expect(seen).toBeGreaterThan(30);
  });

  it('mưa độc: chỗ rơi không đè lên nhau, cả vùng quanh người luôn còn quá nửa chỗ trống, rơi xong để lại vũng độc', () => {
    let most = 0;
    let least = 1;
    let pools = 0;
    watch('tl_dam', 'xa_hau', 40, (now) => {
      pools = Math.max(pools, (game.bayTam ?? []).filter((b) => b.k === 'doc' && b.het > game.t).length);
      const drops = now.filter((z) => z.kind === 'circle' && z.r === LORD_HIT.mua.r);
      if (drops.length < 5) return;
      most = Math.max(most, drops.length);
      let free = 0;
      let all = 0;
      for (let k = 0; k < 24; k++)
        for (const d of [20, 60, 100, 140]) {
          all++;
          const pt = { x: game.p.x + Math.cos(k * 0.262) * d, y: game.p.y + Math.sin(k * 0.262) * d };
          if (!drops.some((z) => isPointInDangerZone(pt, z))) free++;
        }
      least = Math.min(least, free / all);
    });
    expect(most).toBeGreaterThanOrEqual(6);
    expect(least).toBeGreaterThan(0.5);
    expect(pools).toBeGreaterThan(0);
  });

  it('bốn phía: mỗi nhịp hai quạt đối nhau, đứng ngang hông là an toàn', () => {
    let seen = 0;
    watch('tl_cot', 'cot_soai', 40, (now, e) => {
      const byBeat = new Map<number, DangerZone[]>();
      for (const z of now)
        if (z.kind === 'fan' && z.r === LORD_HIT.tu.r) byBeat.set(z.createdAt, [...(byBeat.get(z.createdAt) ?? []), z]);
      for (const two of byBeat.values()) {
        if (two.length !== 2) continue;
        seen++;
        const a = two[0].a! + Math.PI / 2;
        for (const s of [1, -1]) {
          const pt = { x: e.x + Math.cos(a) * 70 * s, y: e.y + Math.sin(a) * 70 * s };
          expect(two.some((z) => isPointInDangerZone(pt, z))).toBe(false);
        }
      }
    });
    expect(seen).toBeGreaterThan(30);
  });
});

describe('chương ba: vá trời', () => {
  const doQuest = (id: string) => {
    const q = questOf(id)!;
    expect(acceptQuest(id), `nhận ${id}`).toBe(true);
    q.goals.forEach((g, i) => bumpGoal(id, i, goalNeed(g)));
    expect(turnIn(id), `trả ${id}`).toBe(true);
  };

  it('chưa Kim Đan thì chưa có việc nào; phá trận máu ở một đại lục bất kỳ là nhận được việc đầu', () => {
    const [first, side] = ['tl1', 'tlp1'].map((id) => questOf(id)!);
    expect([canOffer(first), canOffer(side)]).toEqual([false, true]);
    for (const id of first.sauMot!) {
      at(3, 1);
      prog.nv.done = [id];
      expect(canOffer(first), id).toBe(true);
      prog.realm = 2;
      expect([canOffer(first), canOffer(side)], id).toEqual([false, false]);
    }
    // vùng bị chiếm thì không giao việc nữa
    at(6, 3);
    prog.nv.done = ['bt10'];
    expect(canOffer(first)).toBe(false);
  });

  it('làm hết sáu việc thì khe trời được khâu: hình khe đổi ngay lúc khâu và giữ nguyên về sau', () => {
    at(3, 3);
    prog.nv.done = ['bt10'];
    const rift = () => world.props.filter((o) => o.f.startsWith('p/khe_troi')).map((o) => o.f);
    for (const id of ['tl1', 'tl2', 'tl3', 'tl4', 'tl5']) doQuest(id);
    enterZone('tl_dai', null);
    expect(rift()).toEqual(['p/khe_troi']);
    expect(acceptQuest('tl6')).toBe(true);
    // đang Hậu kỳ thì mục tiêu cảnh giới tự xong
    expect(questStep('tl6')).toBe(1);
    bumpGoal('tl6', 1);
    expect(rift()).toEqual(['p/khe_troi']);
    const s = getZone('tl_dai')!.spots.find((q) => q.id === 'khe')!;
    game.foes = [];
    game.p.x = s.x;
    game.p.y = s.y;
    run(0.1);
    expect(questStep('tl6')).toBe(3);
    expect(rift()).toEqual(['p/khe_troi_khau']);
    expect(turnIn('tl6')).toBe(true);
    expect(isDone('tl6')).toBe(true);
    enterZone('tl_tram', null);
    enterZone('tl_dai', null);
    expect(rift()).toEqual(['p/khe_troi_khau']);
    // bản mô tả khu không bị sửa, nhân vật khác vào vẫn thấy khe hở
    prog.nv.done = [];
    enterZone('tl_dai', null);
    expect(rift()).toEqual(['p/khe_troi']);
  });
});
