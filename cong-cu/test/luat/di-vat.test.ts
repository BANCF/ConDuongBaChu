// Bài kiểm luật săn dị vật thiên địa (T58, docs/86): dữ liệu, dấu vết, dị tượng, hóa hình, thua mất nửa dấu vết, luyện hóa, công năng, bán và bản lưu 18.
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { WATER_MASK } from '../../../src/assets';
import { artBonus } from '../../../src/core/cong-phap';
import { matWares, sellWare } from '../../../src/core/da-bao';
import { diDots, diKhoa, diO, diRun, luyenDi, mangDi } from '../../../src/core/di-vat';
import { diSuc } from '../../../src/core/di-vat-luc';
import { hitFoe } from '../../../src/core/damage';
import { spawnFoe } from '../../../src/core/foes';
import { onFoeKilled } from '../../../src/core/loot';
import { activePassives, onCastPassive } from '../../../src/core/noi-tai';
import { enterZone } from '../../../src/core/packs';
import { defaultProgress, prog, setProgress } from '../../../src/core/progress';
import { game } from '../../../src/core/state';
import { findPath } from '../../../src/core/tim-duong';
import { laTrum } from '../../../src/core/uy-trum';
import { world } from '../../../src/core/world';
import { LORDS } from '../../../src/data/chua-vung';
import {
  DI_HE,
  DI_HOP,
  DI_IDS,
  DI_LUYEN,
  DI_SAN,
  DI_SUC,
  DI_VAT,
  LORDS_DI,
  PASSIVES_DI,
  type DiId,
} from '../../../src/data/di-vat';
import { ELEMENTS } from '../../../src/data/elements';
import { ZONES } from '../../../src/data/the-gioi/dai-luc';
import { validateDi } from '../../../src/save/di-vat';
import { migrateSave } from '../../../src/save/migrate';
import { SAVE_VERSION, cloneProgressSave, createNewSave, validateSave } from '../../../src/save/schema';
import type { ElementId } from '../../../src/types';
import { ROOT, open, run } from '../san';

function vao(id: DiId, root: ElementId[] = ['kim']) {
  const z = ZONES[DI_VAT[id].zone];
  WATER_MASK[z.id] ??= new Uint8Array(readFileSync(`${ROOT}public/assets/nen/${z.bg ?? z.id}.nuoc.bin`));
  setProgress({ ...defaultProgress(), realm: DI_VAT[id].rs[0], stage: DI_VAT[id].rs[1] });
  open({ reg: z.region, root }, 'world', 5);
  enterZone(z.id, z.gates[0].id);
  // bỏ quái thường cho yên, bài này chỉ xét dị vật
  game.foes = [];
  game.packs = [];
  return z;
}
/** Hạ một con thường ngay trước mặt */
function ha() {
  const e = spawnFoe('da', game.p.x + 20, game.p.y);
  e.dead = true;
  onFoeKilled(e);
  game.foes = game.foes.filter((q) => q !== e);
}
/** Đủ dấu vết rồi bước tới chỗ dị tượng cho nó hóa hình */
function goiHinh(id: DiId) {
  prog.di.dau[id] = DI_SAN.can;
  run(0.1);
  const r = diRun()!;
  run(1.1);
  Object.assign(game.p, { x: r.x + 60, y: r.y });
  run(0.05);
  return diRun()!.vua!;
}

afterEach(() => setProgress(defaultProgress()));

describe('dữ liệu dị vật', () => {
  it('tám dị vật, mỗi hệ một thứ, mỗi thứ một khu; công năng cùng hệ, lối đánh không trùng con nào', () => {
    expect(DI_IDS).toHaveLength(8);
    expect(new Set(DI_IDS.map((id) => DI_VAT[id].el)).size).toBe(Object.keys(ELEMENTS).length);
    expect(new Set(DI_IDS.map((id) => DI_VAT[id].zone)).size).toBe(8);
    for (const id of DI_IDS) {
      const { el, zone } = DI_VAT[id];
      expect([PASSIVES_DI[id].khuon.he, PASSIVES_DI[id].phu.khuon.he, LORDS_DI[id].el], id).toEqual([el, el, el]);
      expect(diO(zone)).toBe(id);
      expect(ZONES[zone].instance, id).toBeFalsy();
      expect(PASSIVES_DI[id].d, id).toMatch(/\{v\}.*\{w\}/);
    }
    const moves = [...Object.values(LORDS), ...Object.values(LORDS_DI)].map((l) => l.moves.join());
    expect(new Set(moves).size).toBe(moves.length);
    for (const b of [DI_SUC, DI_HE]) {
      expect(b).toHaveLength(DI_LUYEN.length);
      expect([...b].sort((x, y) => x - y)).toEqual([...b]);
    }
  });

  for (const id of DI_IDS)
    it(`${DI_VAT[id].n}: chỗ dị tượng nào cũng đi tới được, đứng được, xa cổng và xa bãi quái`, () => {
      const z = vao(id);
      expect(DI_VAT[id].cho.length).toBeGreaterThanOrEqual(3);
      for (const [x, y] of DI_VAT[id].cho) {
        expect(world.wet?.(x, y) ?? false, `${x},${y}`).toBe(false);
        const p = findPath(z.spawn, { x, y });
        expect(p, `${x},${y}`).not.toBeNull();
        const cuoi = p![p!.length - 1];
        expect(Math.hypot(cuoi.x - x, cuoi.y - y), `${x},${y}`).toBeLessThan(24);
        for (const g of z.gates) expect(Math.hypot(g.x - x, g.y - y)).toBeGreaterThan(240);
        for (const q of z.packs) expect(Math.hypot(q.x - x, q.y - y) - q.r, `${x},${y} ${q.id}`).toBeGreaterThan(75);
      }
    });
});

describe('săn', () => {
  it('hạ quái đúng khu mới có dấu vết, đủ thì dị tượng hiện và có chấm trên bản đồ', () => {
    vao('di_hoa');
    for (let i = 0; i < DI_SAN.can - 1; i++) ha();
    expect(prog.di.dau).toEqual({ di_hoa: DI_SAN.can - 1 });
    run(0.2);
    expect(diRun()).toBeNull();
    ha();
    run(0.2);
    expect(diRun()?.id).toBe('di_hoa');
    expect(diDots()).toHaveLength(1);
    expect(DI_VAT.di_hoa.cho).toContainEqual([diRun()!.x, diRun()!.y]);
    // đủ rồi thì hạ thêm không cộng nữa
    ha();
    expect(prog.di.dau.di_hoa).toBe(DI_SAN.can);
  });

  it('khu không có dị vật thì hạ bao nhiêu cũng không có dấu vết', () => {
    open({ reg: 'tuyet' }, 'world', 5);
    enterZone('bt_nguyen', ZONES.bt_nguyen.gates[0].id);
    ha();
    expect(prog.di.dau).toEqual({});
  });

  it('lại gần thì hóa hình, là trùm; hạ được thì có một phần tinh hoa và dấu vết về không', () => {
    vao('di_kim');
    const e = goiHinh('di_kim');
    expect(e.loai).toBe('di_kim');
    expect(laTrum(e)).toBe(true);
    expect([e.realm, e.stage]).toEqual(DI_VAT.di_kim.rs);
    run(1.5);
    e.hp = 1;
    hitFoe(e, 50, null, {});
    expect(e.dead).toBe(true);
    expect(prog.di).toEqual({ dau: {}, phan: { di_kim: 1 }, tang: {}, dung: null });
    run(0.2);
    expect(diRun()).toBeNull();
  });

  it('người cảnh giới cao hơn khu thì hình hóa mạnh theo người', () => {
    vao('di_hoa');
    Object.assign(prog, { realm: 4, stage: 2 });
    const e = goiHinh('di_hoa');
    expect([e.realm, e.stage]).toEqual([4, 2]);
  });

  it('gục hoặc bỏ đi giữa trận: dị vật lặn mất, chỉ còn nửa dấu vết, không có tinh hoa', () => {
    const z = vao('di_tho');
    const e = goiHinh('di_tho');
    expect(prog.di.dau.di_tho).toBe(DI_SAN.can * DI_SAN.giu);
    enterZone(z.gates[0].to, z.gates[0].at);
    run(0.2);
    expect(diRun()).toBeNull();
    expect(game.foes).not.toContain(e);
    expect(prog.di).toEqual({ dau: { di_tho: DI_SAN.can * DI_SAN.giu }, phan: {}, tang: {}, dung: null });
  });

  it('dị tượng mới hiện mà rời khu thì dấu vết còn nguyên, quay lại vẫn thấy', () => {
    const z = vao('di_tho');
    prog.di.dau.di_tho = DI_SAN.can;
    run(0.1);
    expect(diRun()).not.toBeNull();
    enterZone(z.gates[0].to, z.gates[0].at);
    run(0.2);
    expect([diRun(), prog.di.dau.di_tho]).toEqual([null, DI_SAN.can]);
    enterZone(z.id, z.gates[0].id);
    run(0.2);
    expect(diRun()?.id).toBe('di_tho');
  });
});

describe('luyện hóa', () => {
  it('từng tầng tốn đúng phần tinh hoa và tinh thạch, thiếu thì không luyện, trọn rồi thì thôi', () => {
    vao('di_loi');
    expect(diKhoa('di_loi')).toMatch(/tinh hoa/);
    expect(luyenDi('di_loi')).toBe(false);
    DI_LUYEN.forEach(([phan, da], t) => {
      prog.di.phan.di_loi = phan;
      if (da) {
        prog.mat.tinhThach.loi = da - 1;
        expect(diKhoa('di_loi')).toMatch(/Thiếu 1 tinh thạch/);
        expect(luyenDi('di_loi')).toBe(false);
        prog.mat.tinhThach.loi = da;
      }
      expect(luyenDi('di_loi')).toBe(true);
      expect(prog.di.tang.di_loi).toBe(t + 1);
      expect([prog.di.phan.di_loi, prog.mat.tinhThach.loi]).toEqual([undefined, undefined]);
    });
    prog.di.phan.di_loi = 9;
    expect(diKhoa('di_loi')).toBe('Đã luyện trọn');
    expect(luyenDi('di_loi')).toBe(false);
  });

  it('trong người chỉ có một dị vật: đổi thì cái cũ thôi tác dụng, chưa luyện thì không mang được', () => {
    vao('di_loi', ['loi']);
    Object.assign(prog.di.tang, { di_loi: 2, di_hoa: 5 });
    expect(mangDi('di_bang')).toBe(false);
    mangDi('di_loi');
    expect([...activePassives().keys()]).toEqual(['di_loi']);
    expect(activePassives().get('di_loi')).toBeCloseTo(PASSIVES_DI.di_loi.v * DI_SUC[1] * (1 + DI_HOP));
    expect(artBonus().el).toEqual({ loi: DI_HE[1] });
    mangDi('di_hoa');
    expect([...activePassives().keys()]).toEqual(['di_hoa']);
    // không hợp linh căn thì không có phần thêm
    expect(diSuc('di_hoa')).toBeCloseTo(PASSIVES_DI.di_hoa.v);
    expect(artBonus().el).toEqual({ hoa: DI_HE[4] });
    mangDi(null);
    expect(activePassives().size).toBe(0);
    expect(artBonus().el).toEqual({});
  });

  it('mang theo rồi tung chiêu thì công năng chạy, quái mất máu', () => {
    vao('di_hoa');
    prog.di.tang.di_hoa = 5;
    const e = spawnFoe('truc', game.p.x + 60, game.p.y);
    Object.assign(e, { born: 0, hp: 1e6, max: 1e6, sp: 0 });
    run(0.5);
    expect(e.hp).toBe(1e6);
    mangDi('di_hoa');
    onCastPassive();
    run(1.5);
    expect(e.hp).toBeLessThan(1e6);
    expect(e.burn).toBeGreaterThan(0);
  });

  it('tinh hoa thừa bán được ở Đa Bảo Các đúng giá', () => {
    vao('di_moc');
    prog.di.phan.di_moc = 3;
    expect(matWares().map((w) => [w.key, w.have, w.sell])).toEqual([['dv:di_moc', 3, DI_VAT.di_moc.gia]]);
    expect(sellWare('dv:di_moc', 2)).toBe(DI_VAT.di_moc.gia * 2);
    expect(prog.di.phan).toEqual({ di_moc: 1 });
    sellWare('dv:di_moc', 5);
    expect(prog.di.phan).toEqual({});
    expect(prog.coin).toBe(DI_VAT.di_moc.gia * 3);
  });
});

describe('bản lưu 18', () => {
  it('bản 17 nâng lên có sổ trống, lưu rồi đọc lại còn nguyên', () => {
    expect(SAVE_VERSION).toBe(22);
    const s = createNewSave(1700000000000, undefined, 'Tô Diệp');
    const { di: _di, ...cu } = s.progress;
    const m = migrateSave({ ...s, version: 17, progress: cu });
    expect(m.status == 'ok' && m.save.progress.di).toEqual({ dau: {}, phan: {}, tang: {}, dung: null });
    s.progress.di = { dau: { di_hoa: 12 }, phan: { di_kim: 2 }, tang: { di_hoa: 3 }, dung: 'di_hoa' };
    const v = validateSave(JSON.parse(JSON.stringify(s)));
    expect(v.ok && v.value.progress.di).toEqual(s.progress.di);
    const c = cloneProgressSave(s.progress);
    c.di.tang.di_hoa = 5;
    expect(s.progress.di.tang.di_hoa).toBe(3);
  });

  it('mã lạ bỏ qua, quá trần thì ghìm lại, đang mang thứ chưa luyện thì gỡ, số sai thì báo lỗi', () => {
    const doc = (raw: unknown) => validateDi(raw);
    expect(doc({ dau: { di_hoa: 999, la: 3 }, phan: {}, tang: { di_hoa: 99 }, dung: 'di_bang' })).toEqual({
      ok: true,
      value: { dau: { di_hoa: DI_SAN.can }, phan: {}, tang: { di_hoa: DI_LUYEN.length }, dung: null },
    });
    for (const sai of [
      null,
      3,
      { dau: { di_hoa: -1 }, phan: {}, tang: {}, dung: null },
      { dau: {}, phan: {}, tang: {}, dung: 5 },
    ])
      expect(doc(sai).ok).toBe(false);
  });
});
