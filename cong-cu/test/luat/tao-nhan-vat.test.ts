// Tạo nhân vật: đạo hiệu, bản lưu version 3, tay không khi chưa có vũ khí, nhận món đầu tiên (docs/27).
import { describe, expect, it } from 'vitest';
import { swapWeapon } from '../../../src/core/hero-actions';
import { keys } from '../../../src/core/input';
import { heldWeapon, skillSlots, spareWeapon } from '../../../src/core/rules';
import { build, game, setBuild } from '../../../src/core/state';
import { ORIGINS, PATHS } from '../../../src/data/builds';
import { REGIONS } from '../../../src/data/regions';
import { STORY_NAMES } from '../../../src/data/ten-cam';
import { NPCS } from '../../../src/data/the-gioi/nguoi';
import { migrateSave } from '../../../src/save/migrate';
import { checkName } from '../../../src/save/name';
import { SAVE_VERSION, createDefaultBuild, createNewSave, validateSave } from '../../../src/save/schema';
import { castSlot } from '../../../src/skills';
import type { OriginId, PathId, WeaponId } from '../../../src/types';
import { damageDuring, dummies, open, release, run, WEAPONS_ALL } from '../san';

describe('đạo hiệu', () => {
  it('nhận tên tiếng Việt có dấu, gộp khoảng trắng, đưa về NFC', () => {
    expect(checkName('  Vân   Hạc ')).toEqual({ ok: true, name: 'Vân Hạc' });
    expect(checkName('Đường Tăng 9'.normalize('NFD'))).toEqual({ ok: true, name: 'Đường Tăng 9' });
    for (const n of ['Nguyễn Ưởng', 'ỷ thiên', 'Lý 2', 'ẵm ẩy', 'QUỲNH']) expect(checkName(n).ok, n).toBe(true);
  });

  it('từ chối tên trống, quá ngắn, quá dài, ký tự lạ', () => {
    for (const n of [
      '',
      '   ',
      'a',
      'a'.repeat(17),
      '<b>x</b>',
      'Vân_Hạc',
      '山水',
      'Иван',
      '12345',
      'a\u0301\u0301\u0301b',
      'ab\u200b',
    ])
      expect(checkName(n).ok, JSON.stringify(n)).toBe(false);
    expect(checkName('a'.repeat(16)).ok).toBe(true);
  });

  it('không cho lấy tên người trong truyện, tên quản trị, tên đã dùng', () => {
    for (const n of [...Object.values(NPCS).map((x) => x.name), ...STORY_NAMES, 'ADMIN', 'hệ thống'])
      expect(checkName(n.toUpperCase()).ok, n).toBe(false);
    expect(checkName('vân HẠC', ['Vân Hạc']).ok).toBe(false);
    expect(checkName('Vân Hạ', ['Vân Hạc']).ok).toBe(true);
  });
});

describe('bản lưu version 3', () => {
  it('nhân vật mới tay không, ở đại lục đã mở, giữ đạo hiệu', () => {
    const b = createDefaultBuild();
    expect(b.wp).toEqual([]);
    expect(REGIONS[b.reg].mo).toBe(true);
    const save = createNewSave(1000, b, 'Vân Hạc');
    const res = validateSave(JSON.parse(JSON.stringify(save)));
    expect(res.ok && res.value.name).toBe('Vân Hạc');
  });

  it('version 2 nâng lên bản hiện tại giữ nguyên mọi thứ, tên để trống chờ đặt', () => {
    const { name, progress, ...rest } = createNewSave(1000, { ...createDefaultBuild(), wp: ['dao', 'cung'] });
    const old = { realm: progress.realm, stage: progress.stage, exp: progress.exp, failStreak: progress.failStreak };
    const res = migrateSave({ ...rest, progress: old, version: 2 });
    expect(res.status).toBe('ok');
    // bản 4 (T02) bù linh khí, món, tầng mạch bằng 0; bản 5 (T29) cho hai vũ khí cũ Đại thành và Dẫn Khí Quyết;
    // bản 6 (T31) biến hai vũ khí cũ thành món Hạ phẩm đang mặc, túi và linh thạch bằng 0; bản 7 (T32) thêm tạp vật trống,
    // bản 8 (T24) thêm danh sách Truyền Tống Trận trống, bản 9 (T34) thêm đan dược và quầy quý trống,
    // bản 10 (T08) thêm nhiệm vụ trống
    const grown = {
      ...progress,
      mastery: { dao: 200, cung: 200 },
      arts: { known: { dan_khi: { t: 1, x: 0 } }, chu: 'dan_khi', phu: [null, null], boss: [] },
      gear: { bag: [], eq: { wp: { b: 'dao_dau', g: 0, r: 0, af: [] }, wp2: { b: 'cung_dau', g: 0, r: 0, af: [] } } },
    };
    if (res.status === 'ok') expect(res.save).toEqual({ ...rest, progress: grown, version: SAVE_VERSION, name: '' });
  });

  it('tên sai dạng thì từ chối; tên mới bị cấm về sau không làm hỏng bản lưu', () => {
    const save = createNewSave(1000);
    for (const name of [undefined, 5, 'a', '<b>x</b>', ' Vân Hạc'])
      expect(validateSave({ ...save, name }).ok, String(name)).toBe(false);
    expect(validateSave({ ...save, name: 'Hàn Bá Tùng' }).ok).toBe(true);
  });
});

describe('tay không', () => {
  for (const org of Object.keys(ORIGINS) as OriginId[])
    for (const path of Object.keys(PATHS) as PathId[])
      it(`${org}, ${path}: đấm trúng, không chiêu, không trọng kích, không khí ấn, không đổi vũ khí`, () => {
        open({ org, path: [path], wp: [] });
        expect(heldWeapon()).toBe('tay');
        expect(spareWeapon()).toBeNull();
        expect(skillSlots()).toEqual([]);
        dummies([[24, 0]]);
        const dealt = damageDuring(() => {
          keys.KeyJ = 1;
          run(3);
          release();
        });
        expect(dealt).toBeGreaterThan(0);
        for (let i = 0; i < 6; i++) castSlot(i);
        keys.KeyK = 1;
        run(1.2);
        release();
        swapWeapon();
        run(0.5);
        expect(game.casts || 0).toBe(0);
        expect(game.p.charging).toBeNull();
        expect(game.p.heavyT).toBeLessThanOrEqual(0);
        expect(game.seals.length).toBe(0);
        expect(game.p.weaponIdx).toBe(0);
      });

  it('lướt rồi đánh vẫn là cú đấm thường', () => {
    open({ wp: [] });
    game.p.after = 0.4;
    keys.KeyJ = 1;
    run(0.5);
    release();
    expect(game.dashAttacks || 0).toBe(0);
  });

  it.each(WEAPONS_ALL)('nhận %s: có chiêu ngay, chưa đổi được vì mới có một món', (w: WeaponId) => {
    open({ wp: [] });
    setBuild({ ...build, wp: [w] });
    expect(heldWeapon()).toBe(w);
    expect(skillSlots().length).toBe(4);
    swapWeapon();
    expect(game.p.weaponIdx).toBe(0);
    dummies([[40, 0]]);
    castSlot(0);
    run(1);
    expect(game.casts).toBe(1);
  });
});
