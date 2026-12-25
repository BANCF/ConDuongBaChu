// Thượng Không Phù Châu (T49, docs/54): đường lên cần Nguyên Anh, cột gió, hai đòn mới của chúa vùng, chương bốn, bản lưu.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { WATER_MASK } from '../../../src/assets';
import { GIO_R, GIO_T, gioAt, gioCao, inGio } from '../../../src/core/cot-gio';
import { hurtHero } from '../../../src/core/damage';
import { spawnFoe } from '../../../src/core/foes';
import { SKY_REALM, wildClosed } from '../../../src/core/giang-ho';
import { keys } from '../../../src/core/input';
import { acceptQuest, bumpGoal, canOffer, goalNeed, isDone, questOf, questStep, turnIn } from '../../../src/core/nhiem-vu';
import { GATE_R, canResume, enterZone, gateDeny, respawnAtVillage } from '../../../src/core/packs';
import { defaultProgress, prog, setProgress } from '../../../src/core/progress';
import { huntZone } from '../../../src/core/san-o';
import { build, game } from '../../../src/core/state';
import { walkToPoint } from '../../../src/core/tu-di';
import { findPath } from '../../../src/core/tim-duong';
import { isPointInDangerZone } from '../../../src/core/vung-do';
import { getZone, landRegion, world } from '../../../src/core/world';
import { LORD_HIT } from '../../../src/data/chua-vung';
import { REGIONS } from '../../../src/data/regions';
import { MIDDLE, SKY, ZONES } from '../../../src/data/the-gioi/dai-luc';
import { castSlot } from '../../../src/skills';
import { createDefaultBuild, createNewSave, validateSave } from '../../../src/save/schema';
import type { DangerZone, RegionId } from '../../../src/types';
import { ROOT, open, release, run } from '../san';

const TROI = [SKY.home, ...SKY.far, SKY.hiem];
const CO_GIO = TROI.filter((id) => ZONES[id].gio);

beforeAll(() => {
  for (const id of [...TROI, 'tl_tram', 'bt_dinh'])
    WATER_MASK[id] = new Uint8Array(readFileSync(join(ROOT, `public/assets/nen/${id}.nuoc.bin`)));
});
const at = (realm: number, stage: number, reg: RegionId = 'tuyet') => {
  setProgress({ ...defaultProgress(), realm, stage });
  open({ reg, root: ['hoa', 'loi'] }, 'world', 5);
};
beforeEach(() => at(4, 1));
afterEach(() => {
  release();
  setProgress(defaultProgress());
});

describe('đường lên', () => {
  it('hai lối: thuyền mây ở trạm nghỉ và bậc đá trên đỉnh Cửu Tiêu, từ Nguyên Anh mới qua được', () => {
    for (const from of [MIDDLE.home, 'bt_dinh']) {
      const g = ZONES[from].gates.find((q) => q.to === SKY.home)!;
      expect(g, from).toBeDefined();
      expect(g.need).toEqual({ realm: [SKY_REALM, 1] });
      at(3, 4);
      enterZone(from, null);
      expect(gateDeny(g), from).toContain('Cần đạt');
      at(4, 1);
      enterZone(from, null);
      expect(gateDeny(g), from).toBeNull();
      // xuống thì không cần gì
      expect(ZONES[SKY.home].gates.find((q) => q.to === from)!.need, from).toBeUndefined();
    }
  });

  it('Hiểm Địa Tứ Lục bị chiếm thì trên này vẫn yên: vẫn lên được bằng bậc đá, mở lại bản lưu vẫn đứng đây, gục thì tỉnh ở bến', () => {
    at(6, 2, 'dao');
    expect(wildClosed()).toBe(true);
    expect(canResume('pc_ruong')).toBe(true);
    enterZone('bt_dinh', null);
    expect(gateDeny(ZONES.bt_dinh.gates.find((q) => q.to === SKY.home)!)).toBeNull();
    enterZone('pc_dien', null);
    respawnAtVillage();
    run(1.5);
    expect(world.zone?.id).toBe(SKY.home);
  });

  it('không chọn làm quê được; kệ sách, lệnh tính theo quê; dòng chỉ dẫn đưa người Nguyên Anh lên đây', () => {
    expect([REGIONS.troi.mo, REGIONS.troi.hoang]).toEqual([false, true]);
    expect(validateSave(createNewSave(1000, { ...createDefaultBuild(), reg: 'troi' })).ok).toBe(false);
    const save = createNewSave(1000);
    save.world = { ...save.world, zone: 'pc_loi', x: 960, y: 170 };
    const v = validateSave(save);
    expect(v.ok && v.value.world.zone).toBe('pc_loi');
    const say = (stage: number, zone: string) => {
      at(4, stage, 'viem');
      enterZone(zone, null);
      return huntZone();
    };
    expect(say(1, 'hs_kim')).toBe('Phi Bộc Phù Điền');
    expect(landRegion()).toBe('viem');
    expect(build.reg).toBe('viem');
    expect(say(2, 'pc_do')).toBe('Trụy Tinh Cổ Điện');
    expect(say(3, 'pc_do')).toBe('Lôi Trì Vân Uyên');
    expect(say(4, 'pc_do')).toBe('Đoạn Tinh Nhai');
    expect(say(1, 'pc_ruong')).toBeNull();
  });
});

describe('cột gió', () => {
  it('bốn khu ngoài bến đều có; đầu nào cũng đứng được, đi bộ cũng tới, xa cổng và không rơi trúng một cột khác', () => {
    expect(CO_GIO.sort()).toEqual([...SKY.far, SKY.hiem].sort());
    for (const id of CO_GIO) {
      const z = ZONES[id];
      enterZone(id, null);
      game.foes = [];
      for (const g of z.gio!) {
        const to = { x: g.toi[0], y: g.toi[1] };
        const ten = `${id} ${g.x},${g.y}`;
        for (const pt of [g, to]) {
          expect(world.wet(pt.x, pt.y), ten).toBe(false);
          expect(findPath(z.spawn, pt, []), `${ten} đi bộ tới được`).not.toBeNull();
          for (const c of z.gates) expect(Math.hypot(c.x - pt.x, c.y - pt.y), ten).toBeGreaterThan(GATE_R + 40);
        }
        for (const q of z.gio!) expect(inGio(to, q, GIO_R * 2), `${ten} đáp xuống lại trúng cột gió`).toBe(false);
        expect(Math.hypot(to.x - g.x, to.y - g.y), `${ten} bay phải đáng`).toBeGreaterThan(120);
        // bay phải nhanh hơn đi bộ
        const path = [z.spawn, ...findPath(g, to, [])!];
        const dai = path
          .slice(1)
          .reduce((s, p, i) => s + Math.hypot(p.x - (i ? path[i].x : g.x), p.y - (i ? path[i].y : g.y)), 0);
        expect(dai / 96, `${ten} đi bộ mất bấy nhiêu giây`).toBeGreaterThan(GIO_T[1]);
      }
    }
  });

  const vao = (id = 'pc_ruong', i = 0) => {
    const g = ZONES[id].gio![i];
    enterZone(id, null, '', { x: g.x, y: g.y - 60 });
    game.foes = [];
    run(0.6);
    game.p.x = g.x;
    game.p.y = g.y - 40;
    run(0.1);
    game.p.y = g.y;
    run(1 / 60);
    return g;
  };

  it('bước vào là bay: lên cao rồi đáp đúng chỗ; đang bay không trúng đòn, không ra chiêu, phím đi không ăn', () => {
    const g = vao();
    expect(game.gio).toBeTruthy();
    const p = game.p;
    let cao = 0;
    let t = 0;
    const cast = game.casts ?? 0;
    keys.KeyA = 1;
    keys.KeyJ = 1;
    while (game.gio && t < 3) {
      const hp = p.hp;
      hurtHero(40);
      expect(p.hp).toBe(hp);
      castSlot(0);
      run(1 / 60);
      t += 1 / 60;
      cao = Math.max(cao, gioCao());
    }
    release();
    expect(t).toBeGreaterThan(GIO_T[0] - 0.05);
    expect(t).toBeLessThan(GIO_T[1] + 0.1);
    expect(cao).toBeGreaterThan(0.95);
    expect(Math.hypot(p.x - g.toi[0], p.y - g.toi[1])).toBeLessThan(10);
    expect(game.casts ?? 0).toBe(cast);
    expect(world.wet(p.x, p.y)).toBe(false);
  });

  it('đáp xuống thì gió đẩy yêu thú ra; đứng lại trong một vòng gió thì phải bước ra đã mới bay tiếp', () => {
    const g = vao();
    const e = spawnFoe('truc', g.toi[0] + 26, g.toi[1], 'dien_lang', [4, 1]);
    e.born = 0;
    const d0 = Math.hypot(e.x - g.toi[0], e.y - g.toi[1]);
    e.stun = 3;
    run(1.6);
    expect(game.gio ?? null).toBeNull();
    expect(Math.hypot(e.x - g.toi[0], e.y - g.toi[1])).toBeGreaterThan(d0 + 12);
    // hiện ra ngay trong vòng gió (mở lại bản lưu) thì chưa bị thổi đi
    enterZone('pc_ruong', null, '', { x: g.x, y: g.y });
    game.foes = [];
    run(1);
    expect(gioAt(game.p)).not.toBeNull();
    expect(game.gio ?? null).toBeNull();
    game.p.y = g.y - 50;
    run(0.1);
    game.p.y = g.y;
    run(1 / 60);
    expect(game.gio).toBeTruthy();
  });

  it('đang tự đi ngang qua thì không bị thổi mất', () => {
    const g = ZONES.pc_ruong.gio![0];
    enterZone('pc_ruong', null, '', { x: g.x - 50, y: g.y });
    game.foes = [];
    run(0.6);
    expect(walkToPoint({ x: g.x + 50, y: g.y })).toBe(true);
    run(2.5);
    expect(game.gio ?? null).toBeNull();
    expect(Math.hypot(game.p.x - g.x - 50, game.p.y - g.y)).toBeLessThan(12);
  });
});

describe('hai đòn mới của chúa vùng', () => {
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

  it('dây giật: mỗi dải hai nửa, giữa có khe đủ lọt người; khe lệch bên này bên kia', () => {
    const q = LORD_HIT.giat;
    let seen = 0;
    const khe = new Set<number>();
    watch('pc_ruong', 'dien_vuong', 30, (now, e) => {
      const dai = new Map<number, DangerZone[]>();
      for (const z of now)
        if (z.kind === 'line' && z.halfW === q.half) dai.set(z.createdAt, [...(dai.get(z.createdAt) ?? []), z]);
      for (const two of dai.values()) {
        if (two.length !== 2) continue;
        seen++;
        const [a, b] = two;
        const giua = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        for (const lech of [-q.khe * 0.5, 0, q.khe * 0.5]) {
          const pt = { x: giua.x + Math.cos(a.a!) * lech, y: giua.y + Math.sin(a.a!) * lech };
          expect(two.some((z) => isPointInDangerZone(pt, z))).toBe(false);
        }
        // khe lệch bao nhiêu so với đường thẳng từ chúa vùng
        const huong = a.a! + Math.PI / 2;
        khe.add(Math.round((giua.x - e.x) * Math.cos(huong + Math.PI / 2) + (giua.y - e.y) * Math.sin(huong + Math.PI / 2)));
      }
    });
    expect(seen).toBeGreaterThan(60);
    expect(khe.size).toBeGreaterThan(2);
  });

  it('sao rơi: nối thành hàng theo hướng đang chạy, bước ngang ra là thoát cả hàng', () => {
    const q = LORD_HIT.sao;
    let seen = 0;
    watch('pc_loi', 'loi_man', 40, (now) => {
      const hang = now.filter((z) => z.kind === 'circle' && z.r === q.r);
      if (hang.length < 4) return;
      seen++;
      const [a, b] = [hang[0], hang[hang.length - 1]];
      const d = Math.hypot(b.x - a.x, b.y - a.y);
      const n = { x: -(b.y - a.y) / d, y: (b.x - a.x) / d };
      const pt = { x: a.x + n.x * (q.r + 9), y: a.y + n.y * (q.r + 9) };
      expect(hang.some((z) => isPointInDangerZone(pt, z))).toBe(false);
    });
    expect(seen).toBeGreaterThan(30);
  });
});

describe('chương bốn: gió đứng', () => {
  const doQuest = (id: string) => {
    const q = questOf(id)!;
    expect(acceptQuest(id), `nhận ${id}`).toBe(true);
    q.goals.forEach((g, i) => bumpGoal(id, i, goalNeed(g)));
    expect(turnIn(id), `trả ${id}`).toBe(true);
  };

  it('phải vá trời xong và lên Nguyên Anh mới có việc; vùng giữa bị chiếm cũng không mất việc ở đây', () => {
    const [first, side] = ['tk1', 'tkp1'].map((id) => questOf(id)!);
    expect([canOffer(first), canOffer(side)]).toEqual([false, true]);
    prog.nv.done = ['tl6'];
    expect(canOffer(first)).toBe(true);
    prog.realm = 3;
    expect([canOffer(first), canOffer(side)]).toEqual([false, false]);
    at(6, 2);
    prog.nv.done = ['tl6'];
    expect([canOffer(first), canOffer(side)]).toEqual([true, true]);
  });

  it('làm hết sáu việc: bốn ngọn đèn thắp ở bốn khu, bướm sao theo đèn mà đi, tổ trống hẳn về sau', () => {
    at(4, 3);
    prog.nv.done = ['tl6'];
    for (const id of ['tk1', 'tk2', 'tk3', 'tk4']) doQuest(id);
    expect(acceptQuest('tk5')).toBe(true);
    const den = questOf('tk5')!.goals.map((g) => (g as { spot: string }).spot);
    for (const [i, spot] of den.entries()) {
      const id = [...SKY.far, SKY.hiem][i];
      const s = getZone(id)!.spots.find((q) => q.id === spot)!;
      expect(s.lua, spot).toBe('tk5');
      enterZone(id, null, '', { x: s.x, y: s.y });
      game.foes = [];
      run(0.2);
      expect(questStep('tk5'), spot).toBe(i + 1);
    }
    game.canhCho = [];
    expect(turnIn('tk5')).toBe(true);
    const to = () => world.props.filter((o) => o.f.startsWith('p/to_nga')).map((o) => o.f);
    enterZone('pc_nhai', null);
    expect(to()).toEqual(['p/to_nga']);
    expect(acceptQuest('tk6')).toBe(true);
    expect(questStep('tk6'), 'đang Hậu kỳ thì mục tiêu cảnh giới tự xong').toBe(1);
    bumpGoal('tk6', 1);
    expect(to()).toEqual(['p/to_nga']);
    const s = getZone('pc_nhai')!.spots.find((q) => q.id === 'to_nga')!;
    game.foes = [];
    game.p.x = s.x;
    game.p.y = s.y;
    run(0.2);
    expect(questStep('tk6')).toBe(3);
    expect(to()).toEqual(['p/to_nga_bay']);
    game.canhCho = [];
    expect(turnIn('tk6')).toBe(true);
    expect(isDone('tk6')).toBe(true);
    enterZone('pc_do', null);
    enterZone('pc_nhai', null);
    expect(to()).toEqual(['p/to_nga_bay']);
  });
});
