// Luật chung cho mọi đại lục dựng bằng khu_moi.py (T24, docs/40): khu nối thông, đủ dịch vụ, bãi quái đúng chỗ,
// địa hình nguy hiểm, Truyền Tống Trận, tỉnh lại đúng khu 1, trùm linh thú. Thêm đại lục mới vào CONTINENTS là tự được kiểm.
import { TRUM } from '../../../src/data/canh-gioi';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { ATLAS, WATER_MASK } from '../../../src/assets';
import { TRAP_HURT, TRAP_SPEED, addFire, inTrap, terrainSpeed, trapPos } from '../../../src/core/bay';
import { applyDamage } from '../../../src/core/damage';
import { DIVE_T, beastArena } from '../../../src/core/linh-thu';
import { GATE_SAFE_R, enterZone, respawnAtVillage } from '../../../src/core/packs';
import { defaultProgress, prog, setProgress } from '../../../src/core/progress';
import { game } from '../../../src/core/state';
import { TRAN_R, TRAN_SAFE_R, nearTran, travelCost, travelDeny, travelTo } from '../../../src/core/truyen-tong';
import { homeName, keeperOf } from '../../../src/core/vai-tro';
import { buildMap, getZone, mapObstacles, world, zonesOfLand } from '../../../src/core/world';
import { BEASTS, BEAST_PHASE } from '../../../src/data/linh-thu';
import { CROSS_COST } from '../../../src/data/gia';
import { QUAI } from '../../../src/data/quai';
import { REGIONS } from '../../../src/data/regions';
import { TAP_VAT_CUA } from '../../../src/data/tap-vat';
import { LAND_CORNER, LAND_ZOOM, LAND_ART, WORLD_SPOTS } from '../../../src/data/the-gioi/ban-do';
import { CONTINENTS, LANDS, MIDDLE, ZONES } from '../../../src/data/the-gioi/dai-luc';
import { NPCS } from '../../../src/data/the-gioi/nguoi';
import { PAD_X, PAD_Y, UNIT } from '../../../src/render/view';
import { migrateSave } from '../../../src/save/migrate';
import { createDefaultBuild, createNewSave, validateSave } from '../../../src/save/schema';
import type { Zone } from '../../../src/types';
import { ROOT, open, run } from '../san';
import { webpSize } from '../webp';
import { docNuoc } from '../doc-nuoc';

/** Khu dựng bằng khu_moi.py; năm khu đầu của Băng Thiên có bài kiểm riêng từ T20 */
const MOI = CONTINENTS.filter((c) => c.region !== 'tuyet');
const idsOf = zonesOfLand;
const KHU: Zone[] = [
  ...MOI.flatMap(idsOf),
  ...CONTINENTS.filter((c) => !MOI.includes(c)).flatMap((c) => [c.city, ...c.far, c.hiem]),
  ...idsOf(MIDDLE),
].map((id) => ZONES[id]);
const nen = (id: string) => join(ROOT, 'public/assets/nen', id);

beforeAll(() => {
  for (const id of Object.keys(ZONES)) {
    const f = nen(`${ZONES[id].bg ?? id}.nuoc`);
    WATER_MASK[ZONES[id].bg ?? id] = docNuoc(f);
  }
});
afterEach(() => setProgress(defaultProgress()));

/** Loang từ chỗ hiện ra, người bán kính 9, bước 10 đơn vị; trả về hàm hỏi một điểm có tới gần được không */
function reach(z: Zone) {
  buildMap(z);
  const obs = mapObstacles();
  const S = 10;
  const ok = (x: number, y: number) =>
    x > 44 &&
    x < z.w - 44 &&
    y > 74 &&
    y < z.h - 40 &&
    !world.wet!(x, y + 2) &&
    !obs.some((q) => Math.hypot(q.x - x, (q.y - y) * 1.35) < q.r + 9);
  const seen = new Set<string>();
  const st: [number, number][] = [[Math.round(z.spawn.x / S), Math.round(z.spawn.y / S)]];
  while (st.length) {
    const [i, j] = st.pop()!;
    const k = `${i},${j}`;
    if (seen.has(k) || !ok(i * S, j * S)) continue;
    seen.add(k);
    st.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]);
  }
  return {
    size: seen.size,
    near(x: number, y: number, r: number) {
      const n = Math.ceil(r / S);
      const a = Math.round(x / S);
      const b = Math.round(y / S);
      for (let i = a - n; i <= a + n; i++)
        for (let j = b - n; j <= b + n; j++) if (Math.hypot(i * S - x, j * S - y) <= r && seen.has(`${i},${j}`)) return true;
      return false;
    },
  };
}

describe('bản đồ các đại lục mới', () => {
  it('đại lục nào có trong bảng thì chọn được lúc tạo nhân vật, và ngược lại', () => {
    for (const [r, v] of Object.entries(REGIONS)) expect(v.mo, r).toBe(CONTINENTS.some((c) => c.region === r));
    for (const c of CONTINENTS) {
      expect(c.main[0]).toBe(c.home);
      expect(c.main).toHaveLength(4);
      for (const id of idsOf(c)) expect(ZONES[id]?.region, id).toBe(c.region);
    }
    expect(Object.keys(ZONES).sort()).toEqual(LANDS.flatMap(idsOf).sort());
  });

  it('nền, mặt nạ nước đúng cỡ và dưới 1,2 MB; hình vật, thú, quái đều có trong atlas', () => {
    for (const z of KHU) {
      const anh = nen(`${z.id}.webp`);
      expect(statSync(anh).size, z.id).toBeLessThan(1.2e6);
      expect(webpSize(anh), z.id).toEqual([Math.round(z.w * UNIT) + PAD_X * 2, Math.round(z.h * UNIT) + PAD_Y * 2]);
      expect(existsSync(nen(`${z.id}.nuoc`))).toBe(true);
      const need = [
        ...z.props.map((p) => p.f),
        ...(z.noi ?? []).map((p) => p.f),
        ...(z.vien ?? []).map((f) => 'p/' + f),
        ...(z.deco ?? []).map((f) => 'p/' + f),
      ];
      for (const f of new Set(need)) expect(ATLAS[f], `${z.id} ${f}`).toBeDefined();
      for (const f of z.folk) expect(ATLAS[f.art] ?? ATLAS[f.art + '/0'], `${z.id} ${f.art}`).toBeDefined();
      for (const p of z.packs) if (p.loai) expect(QUAI[p.loai], `${p.id} ${p.loai}`).toBeDefined();
    }
  });

  it('cổng nào cũng có cổng đối ứng; đi bộ từ khu 1 tới được mọi khu của đại lục', () => {
    for (const c of LANDS) {
      const seen = new Set([c.home]);
      const st = [c.home];
      while (st.length) {
        const z = ZONES[st.pop()!];
        for (const g of z.gates) {
          const back = getZone(g.to)?.gates.find((q) => q.id === g.at);
          expect(back, `${z.id}.${g.id}`).toMatchObject({ to: z.id, at: g.id });
          // Vấn Kiếp Đài (T03) là khu riêng ngoài bảng khu của đại lục
          if (getZone(g.to)!.instance) continue;
          // cổng sang vùng đất khác: đường vào Hiểm Địa Tứ Lục cần Kim Đan, đường lên Thượng Không Phù Châu cần Nguyên Anh (T49)
          if (ZONES[g.to].region !== c.region) {
            const den = ZONES[g.to].region;
            const can =
              den === 'sao'
                ? { realm: [5, 1] }
                : den === 'troi' && c.region !== 'sao'
                  ? { realm: [4, 1] }
                  : den === 'giua' && c.region !== 'troi'
                    ? { realm: [3, 1] }
                    : undefined;
            expect(
              [den, c.region].some((r) => r === 'giua' || r === 'troi' || r === 'sao'),
              `${z.id}.${g.id}`,
            ).toBe(true);
            expect(g.need, `${z.id}.${g.id}`).toEqual(can);
            continue;
          }
          if (!seen.has(g.to)) {
            seen.add(g.to);
            st.push(g.to);
          }
        }
      }
      expect([...seen].sort()).toEqual(idsOf(c).sort());
      for (const s of c.side) expect(ZONES[s.id].side, s.id).toBe(true);
    }
  });

  for (const z of KHU)
    it(`${z.name}: đi bộ tới được mọi cổng, người, bãi quái, trận; bãi quái đúng chỗ`, () => {
      const go = reach(z);
      expect(go.size, 'phần đi lại được đủ rộng').toBeGreaterThan(900);
      for (const g of z.gates) expect(go.near(g.x, g.y, 26), `cổng ${g.id}`).toBe(true);
      for (const n of z.npcs) expect(go.near(n.x, n.y, 44), `người ${n.id}`).toBe(true);
      if (z.tran) expect(go.near(z.tran.x, z.tran.y, 14), 'trận').toBe(true);
      const ids = new Set<string>();
      for (const p of z.packs) {
        expect(ids.has(p.id)).toBe(false);
        ids.add(p.id);
        expect(go.near(p.x, p.y, 20), `bãi ${p.id}`).toBe(true);
        expect(world.wet!(p.x, p.y), `bãi ${p.id} dưới nước`).toBe(false);
        for (const g of z.gates)
          expect(Math.hypot(p.x - g.x, p.y - g.y) - p.r, `${p.id} gần cổng`).toBeGreaterThanOrEqual(GATE_SAFE_R);
        if (z.safe) expect(Math.hypot(p.x - z.safe.x, p.y - z.safe.y) - p.r, p.id).toBeGreaterThanOrEqual(z.safe.r);
        if (z.tran) expect(Math.hypot(p.x - z.tran.x, p.y - z.tran.y), `${p.id} đè trận`).toBeGreaterThan(TRAN_SAFE_R);
      }
      // không vật nào chắn giữa đường lớn (đường rộng từ 50 trở lên)
      const obs = mapObstacles();
      for (const d of z.duong ?? []) {
        if (d[0] < 25 || d.length < 7) continue;
        for (let i = 1; i + 3 < d.length; i += 2)
          for (let k = 0; k <= 10; k++) {
            const x = d[i] + ((d[i + 2] - d[i]) * k) / 10;
            const y = d[i + 1] + ((d[i + 3] - d[i + 1]) * k) / 10;
            for (const q of obs)
              expect(Math.hypot(q.x - x, q.y - y) - q.r, `${q.f} (${q.x},${q.y}) chắn đường`).toBeGreaterThan(2);
          }
      }
    });

  it('khu 1 sầm uất: nhà, người, thú, ba người lo việc, linh tuyền và trận; khu săn đông yêu thú', () => {
    for (const c of MOI) {
      const z = ZONES[c.home];
      expect(z.safe!.r).toBeGreaterThanOrEqual(400);
      expect(
        z.props.filter((p) => /^p\/t(home|hut|inn|smith|library|dabao|tavern|teahouse|bamboo|hall|tower)/.test(p.f)).length,
      ).toBeGreaterThanOrEqual(20);
      expect(z.folk.filter((f) => f.kind !== 'thu').length).toBeGreaterThanOrEqual(24);
      expect(z.folk.filter((f) => f.kind === 'thu').length).toBeGreaterThanOrEqual(8);
      expect(z.npcs.length).toBeGreaterThanOrEqual(5);
      const jobs = z.npcs.map((n) => NPCS[n.id].viec).filter(Boolean);
      expect([...jobs].sort()).toEqual(['bao', 'ren', 'sach']);
      expect(z.spots.some((s) => s.id.startsWith('linh_tuyen'))).toBe(true);
      expect(z.tran).toBeDefined();
      expect(ZONES[c.main[2]].tran).toBeDefined();
      const total = (id: string) => ZONES[id].packs.reduce((s, p) => s + p.n, 0);
      expect(total(c.main[1])).toBeGreaterThanOrEqual(50);
      expect(total(c.main[2])).toBeGreaterThanOrEqual(38);
      for (const s of c.side) expect(total(s.id)).toBeGreaterThanOrEqual(30);
      expect(ZONES[c.main[3]].packs).toHaveLength(1);
      expect(ZONES[c.main[3]].packs[0].k).toBe('boss');
    }
  });

  it('nhân vật có tên khớp hồ sơ, đứng đúng khu ghi trong hồ sơ, và có tên trong docs/09', () => {
    const doc = readFileSync(join(ROOT, 'docs/09-noi-dung-truyen.md'), 'utf8');
    for (const z of KHU) {
      expect(doc.includes(z.name), z.name).toBe(true);
      for (const n of z.npcs) {
        expect(NPCS[n.id], n.id).toMatchObject({ name: n.name, role: n.role, zone: z.id });
        expect(doc.includes(NPCS[n.id].name), n.id).toBe(true);
      }
      for (const p of z.packs)
        if (p.loai) {
          expect(doc.includes(QUAI[p.loai].name), p.loai).toBe(true);
          expect(TAP_VAT_CUA[p.loai]?.length, `${p.loai} có tạp vật`).toBeGreaterThan(0);
        }
    }
  });

  it('thành lớn và khu Trúc Cơ (T35): thành đủ dịch vụ, đông người, không yêu thú; khu sau thành đông yêu thú Trúc Cơ, càng đi càng mạnh, hai chúa vùng', () => {
    for (const c of CONTINENTS) {
      const z = ZONES[c.city];
      expect(z.city, z.id).toBe(true);
      expect(ZONES[c.home].gates.some((g) => g.to === z.id && !g.need)).toBe(true);
      expect(z.packs).toEqual([]);
      expect(z.tran, z.id).toBeDefined();
      expect(z.spots.some((s) => s.id.startsWith('linh_tuyen'))).toBe(true);
      expect(
        z.npcs
          .map((n) => NPCS[n.id].viec)
          .filter(Boolean)
          .sort(),
      ).toEqual(['bao', 'mon', 'ren', 'sach']);
      expect(z.folk.filter((f) => f.kind !== 'thu').length, z.id).toBeGreaterThanOrEqual(30);
      expect(
        z.props.filter((p) => /^p\/t(home|hut|inn|smith|library|dabao|tavern|teahouse|bamboo|hall|tower)/.test(p.f)).length,
        z.id,
      ).toBeGreaterThanOrEqual(35);
      expect(c.far).toHaveLength(4);
      c.far.forEach((id, i) => {
        const q = ZONES[id];
        expect(q.far, id).toBe(true);
        expect(
          q.gates.some((g) => g.to === (i ? c.far[i - 1] : c.city)),
          id,
        ).toBe(true);
        expect(q.packs.every((p) => p.realm === 2)).toBe(true);
        expect(q.packs.reduce((s, p) => s + p.n, 0)).toBeGreaterThanOrEqual(45);
        // hai khu sau là Hậu kỳ trở lên
        if (i >= 2) expect(Math.min(...q.packs.map((p) => p.stage)), id).toBeGreaterThanOrEqual(3);
      });
      // khu thứ hai và khu cuối có đúng một chúa vùng, đứng một mình
      const lords = c.far.map(
        (id) => ZONES[id].packs.filter((p) => p.loai && QUAI[p.loai].elite && p.n === 1 && p.stage === 4).length,
      );
      expect(lords, c.region).toEqual([0, 1, 0, 1]);
      expect(ZONES[c.far[2]].tran, `${c.far[2]} có trận`).toBeDefined();
    }
  });

  it('khu hiểm (T35 bước 2): rẽ từ khu Hậu kỳ đầu, cần Trúc Cơ Hậu kỳ mới vào, toàn quái Viên mãn, một tinh anh giữ', () => {
    for (const c of CONTINENTS) {
      const z = ZONES[c.hiem];
      expect(z.hiem, z.id).toBe(true);
      const door = ZONES[c.far[2]].gates.find((g) => g.to === c.hiem)!;
      expect(door.need, z.id).toEqual({ realm: [2, 3] });
      expect(z.gates).toHaveLength(1);
      expect(z.gates[0].need, 'đường ra luôn mở').toBeUndefined();
      expect(z.tran).toBeUndefined();
      expect(z.packs.every((p) => p.realm === 2 && p.stage === 4)).toBe(true);
      expect(z.packs.reduce((s, p) => s + p.n, 0)).toBeGreaterThanOrEqual(25);
      expect(z.packs.filter((p) => QUAI[p.loai!].elite)).toHaveLength(1);
    }
  });

  it('đứng ở thành lớn thì người lo việc là người trong thành (T35)', () => {
    for (const c of CONTINENTS) {
      open({ reg: c.region }, 'world');
      enterZone(c.city, null);
      for (const j of ['ren', 'sach', 'bao'] as const) expect(keeperOf(j).zone).toBe(c.city);
      enterZone(c.main[1], null);
      for (const j of ['ren', 'sach', 'bao'] as const) expect(keeperOf(j).zone).toBe(c.home);
    }
  });

  it('tranh thế giới có chỗ cho mọi khu; ở tranh riêng từng đại lục các chấm không chồng nhau và nằm trọn trong khung', () => {
    for (const c of LANDS) {
      const [cx, cy] = LAND_CORNER[c.region];
      const ps = idsOf(c).map(
        (id) => [id, (WORLD_SPOTS[id][0] - cx) * LAND_ZOOM, (WORLD_SPOTS[id][1] - cy) * LAND_ZOOM] as const,
      );
      for (const [id, x, y] of ps) {
        expect(x > 40 && x < LAND_ART.w - 40 && y > 40 && y < LAND_ART.h - 40, `${id} ${x},${y}`).toBe(true);
        for (const [o, u, v] of ps) if (o !== id) expect(Math.hypot(x - u, y - v), `${id} ${o}`).toBeGreaterThan(72);
      }
      expect(existsSync(join(ROOT, `public/assets/hinh/the-gioi-${c.region}.webp`))).toBe(true);
    }
    expect(Object.keys(WORLD_SPOTS).sort()).toEqual(Object.keys(ZONES).sort());
  });
});

describe('ở đại lục nào thì sống ở đó', () => {
  it('nhân vật mới bắt đầu ở khu 1 đại lục đã chọn, gục thì tỉnh ở khu 1 đại lục đang đứng, người lo việc theo đại lục', () => {
    for (const c of CONTINENTS) {
      const save = createNewSave(1000, { ...createDefaultBuild(), reg: c.region });
      expect(save.world.zone).toBe(c.home);
      expect(validateSave(save).ok).toBe(true);
      open({ reg: 'tuyet' }, 'world');
      enterZone(c.main[1], null);
      respawnAtVillage();
      expect(world.zone?.id).toBe(c.home);
      expect(homeName()).toBe(ZONES[c.home].name);
      for (const j of ['ren', 'sach', 'bao'] as const) expect(ZONES[c.home].npcs.map((n) => n.id)).toContain(keeperOf(j).id);
    }
  });

  it('bản lưu 7 lên 8: danh sách trận trống, còn lại giữ nguyên; trận lạ trong bản lưu bị bỏ', () => {
    const { progress, ...rest } = createNewSave(1000);
    const { tran, ...old } = progress;
    void tran;
    const res = migrateSave({ ...rest, version: 7, progress: { ...old, coin: 9 } });
    expect(res.status).toBe('ok');
    if (res.status === 'ok') expect(res.save.progress).toEqual({ ...progress, coin: 9, tran: [] });
    const v = validateSave({
      ...createNewSave(1000),
      progress: { ...progress, tran: ['bt_dong', 'bt_nguyen', 'la', 'bt_dong'] },
    });
    expect(v.ok && v.value.progress.tran).toEqual(['bt_dong']);
  });
});

describe('Truyền Tống Trận', () => {
  const at = (id: string) => {
    enterZone(id, null, '', { ...ZONES[id].tran! });
    game.foes = [];
  };
  it('bước vào thì trận sáng và được nhớ; đứng ngoài hoặc trận chưa mở thì không đi được', () => {
    open({ reg: 'tuyet' }, 'world');
    enterZone('bt_thon', null);
    game.p.x = ZONES.bt_thon.tran!.x + TRAN_R + 30;
    game.p.y = ZONES.bt_thon.tran!.y;
    run(0.1);
    expect(prog.tran).toEqual([]);
    expect(travelDeny('bt_dong')).toContain('Truyền Tống Trận');
    at('bt_thon');
    run(0.1);
    expect(prog.tran).toEqual(['bt_thon']);
    expect(travelDeny('bt_dong')).toContain('Chưa kích hoạt');
    expect(travelDeny('bt_nguyen')).toContain('không có');
    expect(travelTo('bt_dong')).toBe(false);
  });

  it('cùng đại lục thì miễn phí, hiện ra đúng giữa trận bên kia', () => {
    open({ reg: 'tuyet' }, 'world');
    prog.tran = ['bt_dong'];
    prog.coin = 7;
    at('bt_thon');
    expect(travelCost('bt_dong')).toBe(0);
    expect(travelTo('bt_dong')).toBe(true);
    run(1.4);
    expect(world.zone?.id).toBe('bt_dong');
    expect(nearTran()).toBe(true);
    expect(prog.coin).toBe(7);
  });

  it('vượt đại lục cần Luyện Khí Trung kỳ và linh thạch; tới khu 1 bên kia không cần mở trận trước', () => {
    open({ reg: 'tuyet' }, 'world');
    at('bt_thon');
    run(0.05);
    prog.coin = CROSS_COST;
    expect(travelDeny('un_trai')).toContain('Trung kỳ');
    prog.stage = 2;
    prog.coin = CROSS_COST - 1;
    expect(travelDeny('un_trai')).toContain('chưa đủ');
    expect(travelDeny('un_moc')).toContain('Chưa kích hoạt');
    prog.coin = CROSS_COST + 3;
    expect(travelTo('un_trai')).toBe(true);
    run(1.4);
    expect(world.zone?.id).toBe('un_trai');
    expect([prog.coin, prog.tran]).toEqual([3, ['bt_thon', 'un_trai']]);
  });

  it('đang bị quái đuổi thì trận không chạy; quái không bước vào vòng trận', () => {
    open({ reg: 'truc' }, 'world');
    prog.tran = ['un_trai'];
    const t = ZONES.un_moc.tran!;
    enterZone('un_moc', null, '', { x: t.x, y: t.y });
    expect(game.foes.length).toBeGreaterThan(20);
    const e = game.foes[0];
    e.x = t.x + 60;
    e.y = t.y;
    e.home = { x: t.x + 60, y: t.y };
    e.aggro = true;
    expect(travelDeny('un_trai')).toContain('giao chiến');
    run(1);
    expect(Math.hypot(e.x - t.x, e.y - t.y)).toBeGreaterThan(TRAN_SAFE_R - 6);
  });
});

describe('địa hình nguy hiểm', () => {
  it('vũng độc: mất máu dần và chạy chậm, không gục hẳn, lướt qua thì không sao, nhắc một lần', () => {
    open({ reg: 'truc' }, 'world');
    const z = ZONES.un_chieu;
    const b = z.bay![0];
    enterZone('un_chieu', null, '', { x: b.x, y: b.y });
    game.foes = [];
    const p = game.p;
    p.hp = p.max;
    run(2.2);
    expect(game.zoneNotice?.ten).toBe('Vũng độc');
    expect(terrainSpeed()).toBe(TRAP_SPEED.doc);
    const lost = 1 - p.hp / p.max;
    expect(lost).toBeGreaterThan(TRAP_HURT.doc * 3);
    expect(lost).toBeLessThan(TRAP_HURT.doc * 6);
    run(40);
    expect(p.hp).toBeGreaterThanOrEqual(1);
    expect(world.zone?.id).toBe('un_chieu');
    // ra ngoài thì hết
    p.x = z.spawn.x;
    p.y = z.spawn.y;
    run(0.1);
    expect([terrainSpeed(), game.trap]).toEqual([1, null]);
  });

  it('cát lún níu chân mà không mất máu; lốc cát đi lại và hất người ra; vệt lửa tạm tự tắt', () => {
    open({ reg: 'viem' }, 'world');
    const lun = ZONES.hs_thanh.bay!.find((b) => b.k === 'lun')!;
    enterZone('hs_thanh', null, '', { x: lun.x, y: lun.y });
    game.foes = [];
    const p = game.p;
    p.hp = p.max;
    run(2);
    expect([terrainSpeed(), p.hp]).toEqual([TRAP_SPEED.lun, p.max]);

    const loc = ZONES.hs_thach.bay!.find((b) => b.k === 'loc')!;
    enterZone('hs_thach', null, '', { x: loc.x, y: loc.y });
    game.foes = [];
    p.hp = p.max;
    const at0 = trapPos(loc);
    p.invulnT = 0; // hết nửa giây bất tử lúc mới vào khu
    game.p.x = at0.x + 4;
    game.p.y = at0.y;
    run(2);
    expect(Math.hypot(trapPos(loc).x - at0.x, trapPos(loc).y - at0.y), 'lốc có dời chỗ').toBeGreaterThan(8);
    expect(Math.hypot(game.p.x - at0.x - 4, game.p.y - at0.y), 'người bị cuốn đi').toBeGreaterThan(20);
    expect(game.p.hp).toBeLessThan(game.p.max);

    enterZone('hs_tran', null);
    game.foes = [];
    addFire(game.p.x, game.p.y, 30, 1);
    run(0.3);
    expect(game.trap?.k).toBe('lua');
    run(1);
    expect(game.trap).toBeNull();
  });

  it('không vũng nào nằm trên đường chính của khu, sát cổng hay giữa bãi quái', () => {
    for (const z of KHU)
      for (const b of z.bay ?? []) {
        for (const g of z.gates) expect(Math.hypot(b.x - g.x, b.y - g.y) - b.r, `${z.id} ${b.x},${b.y}`).toBeGreaterThan(60);
        // lốc cát đi qua đi lại: xét ở giữa và hai đầu đường đi
        for (const k of b.di ? [-1, 0, 1] : [0]) {
          const at = { k: b.k, r: b.r, x: b.x + (b.di?.[0] ?? 0) * k, y: b.y + (b.di?.[1] ?? 0) * k };
          for (const p of z.packs) expect(inTrap(p, at), `${p.id}`).toBe(false);
          expect(inTrap(z.spawn, at)).toBe(false);
        }
      }
  });
});

describe('trùm linh thú T24', () => {
  for (const id of Object.keys(BEASTS)) {
    const zone = Object.values(ZONES).find((z) => z.packs.some((p) => p.loai === id))!;
    const enter = () => {
      open({ reg: zone.region }, 'world', 5);
      prog.stage = 4;
      const s = zone.spots.find((q) => q.id === 'vong_tram')!;
      enterZone(zone.id, null, '', { x: s.x, y: s.y + 70 });
      return game.foes.find((e) => e.loai === id)!;
    };

    it(`${QUAI[id].name}: đủ ba giai đoạn, đòn nào cũng báo trước và trúng người đứng yên`, () => {
      const e = enter();
      const p = game.p;
      const kinds = new Set<string>();
      let hits = 0;
      let most = 0;
      for (const phase of [1, 2, 3]) {
        if (phase > 1) {
          e.hp = e.max * (BEAST_PHASE[phase - 2] - 0.01);
          run(0.05);
        }
        expect(e.phase).toBe(phase);
        for (let i = 0; i < 60 * 26; i++) {
          p.hp = p.max;
          const before = p.hp;
          run(1 / 60);
          for (const z of game.dangerZones ?? []) kinds.add(z.kind + Math.round(z.r));
          if (p.hp < before) {
            hits++;
            most = Math.max(most, (before - p.hp) / p.max);
          }
          e.hp = Math.max(e.hp, e.max * (phase === 1 ? 0.9 : phase === 2 ? 0.5 : 0.2));
          const A = beastArena();
          expect(Math.hypot(e.x - A.x, e.y - A.y)).toBeLessThanOrEqual(A.r + 1);
        }
      }
      expect(hits).toBeGreaterThan(20);
      // T78: trùm khó hẳn, trần một đòn 42% (trước 35%), đứng yên ăn đòn liền nhau thì nặng dần tới 80%
      expect(most, 'trúng liền nhau cũng không quá 80% sinh lực').toBeLessThanOrEqual(TRUM.tranLien + 0.01);
      expect(kinds.size, [...kinds].join()).toBeGreaterThanOrEqual(5);
    });

    it(`${QUAI[id].name}: đổi giai đoạn thì bất tử một lúc; người chơi rời đài thì trận đặt lại từ đầu`, () => {
      const e = enter();
      run(0.2);
      e.hp = e.max * 0.6;
      run(0.05);
      const hp = e.hp;
      applyDamage(e, 500, '#fff');
      expect(e.hp).toBe(hp);
      run(4);
      const out = zone.spawn;
      for (let i = 0; i < 60 * 8; i++) {
        game.p.x = out.x;
        game.p.y = out.y;
        game.p.hp = game.p.max;
        run(1 / 60);
      }
      expect([e.phase, e.hp === e.max, e.aggro, e.hideT ?? 0]).toEqual([1, true, false, 0]);
    });

    it(`${QUAI[id].name}: rời khu giữa trận không để lại đòn hẹn giờ`, () => {
      enter();
      run(DIVE_T + 2);
      enterZone(zone.gates[0].to, zone.gates[0].at);
      game.foes = [];
      expect(game.dangerZones ?? []).toEqual([]);
      const hp = (game.p.hp = game.p.max);
      run(2);
      expect(game.p.hp).toBe(hp);
    });
  }
});
