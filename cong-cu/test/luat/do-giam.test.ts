// Luật T25: đồ giám yêu thú. Loài nào trong bãi quái, bí cảnh cũng có trang; gặp thì ghi tên, hạ đủ mốc thì mở lời.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ATLAS } from '../../../src/assets';
import { killFoe } from '../../../src/core/damage';
import { beastId, beastKills, beastMet, beastRank, beastSteps, beasts } from '../../../src/core/do-giam';
import { spawnFoe } from '../../../src/core/foes';
import { enterZone } from '../../../src/core/packs';
import { defaultProgress, prog, setProgress } from '../../../src/core/progress';
import { game } from '../../../src/core/state';
import { BEAST_NOTES } from '../../../src/data/do-giam';
import { TAP_VAT } from '../../../src/data/tap-vat';
import { migrateSave } from '../../../src/save/migrate';
import { createNewSave, validateSave } from '../../../src/save/schema';
import { open, run } from '../san';

describe('đồ giám yêu thú (T25)', () => {
  beforeEach(() => {
    setProgress(defaultProgress());
    open({ reg: 'tuyet', wp: ['kiem'] }, 'world');
    enterZone('bt_nguyen', null);
  });
  afterEach(() => setProgress(defaultProgress()));

  it('loài nào cũng có trang: đủ lời ghi chép, có hình, có chỗ ở, không trang nào thừa', () => {
    const ids = beasts().map((b) => b.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.filter((id) => !BEAST_NOTES[id])).toEqual([]);
    expect(Object.keys(BEAST_NOTES).filter((id) => !ids.includes(id))).toEqual([]);
    for (const b of beasts()) {
      expect(ATLAS[b.frame], `${b.id} ${b.frame}`).toBeTruthy();
      expect(b.places.length, b.id).toBeGreaterThan(0);
      for (const k of b.drops) expect(TAP_VAT[k], k).toBeTruthy();
    }
  });

  it('lời ghi chép là câu trọn, tối đa 110 ký tự, không gạch ngang dài, không trùng nhau', () => {
    const all = Object.values(BEAST_NOTES).flat();
    expect(new Set(all).size).toBe(all.length);
    for (const s of all) {
      expect(s.length, s).toBeLessThanOrEqual(110);
      expect(s).toMatch(/\.$/);
      expect(s).not.toMatch(/[—–]/);
    }
  });

  it('tới gần thì ghi tên, hạ thì cộng số, đủ 10, 50, 200 con thì mở từng dòng', () => {
    game.foes = [];
    const e = spawnFoe('truc', game.p.x + 60, game.p.y, { loai: 'tuyet_vien' } as any) ?? game.foes.at(-1)!;
    e.loai = 'tuyet_vien';
    run(0.7);
    const id = beastId(e);
    expect(id).toBe('tuyet_vien');
    expect(beastMet(id)).toBe(true);
    expect(beastKills(id)).toBe(0);
    killFoe(e);
    expect(beastKills(id)).toBe(1);
    expect(beastRank(id)).toBe(0);
    prog.quai[id] = 9;
    const e2 = spawnFoe('truc', game.p.x + 60, game.p.y) ?? game.foes.at(-1)!;
    e2.loai = 'tuyet_vien';
    killFoe(e2);
    expect(beastRank(id)).toBe(1);
    prog.quai[id] = 200;
    expect(beastRank(id)).toBe(3);
  });

  it('trùm hiếm gặp nên mốc thấp hơn', () => {
    expect([...beastSteps('bach_ho')]).toEqual([1, 3, 10]);
    expect([...beastSteps('kiem_hon_co')]).toEqual([1, 3, 10]);
    expect([...beastSteps('tuyet.da')]).toEqual([10, 50, 200]);
  });

  it('bản lưu giữ đồ giám; bản 10 nâng lên thì sách trống; số lạ thì từ chối', () => {
    const save = createNewSave(1000);
    save.progress.quai = { 'tuyet.da': 12, bach_ho: 1 };
    const ok = validateSave(JSON.parse(JSON.stringify(save)));
    expect(ok.ok && ok.value.progress.quai).toEqual({ 'tuyet.da': 12, bach_ho: 1 });
    const { quai: _bo, ...rest } = createNewSave(1000).progress;
    const old = migrateSave({ ...createNewSave(1000), version: 10, progress: rest });
    expect(old.status == 'ok' && old.save.progress.quai).toEqual({});
    expect(validateSave({ ...save, progress: { ...save.progress, quai: { bach_ho: -1 } } }).ok).toBe(false);
  });
});
