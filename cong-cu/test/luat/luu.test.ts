// Bài kiểm luật cho lớp lưu tiến trình (src/save/) và bộ đếm bossKills.
import { describe, expect, it } from 'vitest';
import { DEFAULT_LOOK } from '../../../src/data/ngoai-hinh';
import { killFoe, hurtHero } from '../../../src/core/damage';
import { spawnFoe } from '../../../src/core/foes';
import { heroStats } from '../../../src/core/rules';
import { game } from '../../../src/core/state';
import { migrateSave, type Migrator } from '../../../src/save/migrate';
import {
  MAX_IMPORT_BYTES,
  SAVE_VERSION,
  cloneBuild,
  createDefaultBuild,
  createNewSave,
  validateBuild,
  validateSave,
} from '../../../src/save/schema';
import {
  ACTIVE_KEY,
  LEGACY_KEY,
  corruptKey,
  createSaveStore,
  exportFileName,
  parseImportText,
  slotKey,
  type SaveStorage,
} from '../../../src/save/store';
import type { Build } from '../../../src/types';
import { open } from '../san';

function makeMemoryStorage(initial: Record<string, string> = {}) {
  const map = new Map<string, string>(Object.entries(initial));
  const storage: SaveStorage = {
    getItem: (k) => (map.has(k) ? (map.get(k) as string) : null),
    setItem: (k, v) => {
      map.set(k, v);
    },
    removeItem: (k) => {
      map.delete(k);
    },
  };
  return { map, storage };
}

describe('kiểm khuôn bản lưu (schema)', () => {
  it('chấp nhận build và save hợp lệ, chỉ số heroStats không ra NaN', () => {
    const b = createDefaultBuild();
    const res = validateBuild(b);
    expect(res.ok).toBe(true);
    open(res.ok ? res.value : b, 'train', 1);
    const st = heroStats();
    expect(Number.isFinite(st.max)).toBe(true);
    expect(Number.isFinite(st.atk)).toBe(true);

    const save = createNewSave(1000, b);
    const sres = validateSave(save);
    expect(sres.ok).toBe(true);
  });

  it('chặn khóa kế thừa prototype và dữ liệu build sai (Bẫy 3)', () => {
    expect(validateBuild({ ...createDefaultBuild(), reg: 'constructor' }).ok).toBe(false);
    expect(validateBuild({ ...createDefaultBuild(), org: '__proto__' }).ok).toBe(false);
    expect(validateBuild({ ...createDefaultBuild(), wp: ['kiem', 'kiem'] }).ok).toBe(false);
    expect(validateBuild({ ...createDefaultBuild(), wp: ['kiem', 'sung'] }).ok).toBe(false);
    expect(validateBuild({ ...createDefaultBuild(), wp: ['kiem', 'dao', 'cung'] }).ok).toBe(false);
    // nhân vật mới tay không, rồi có một món, rồi hai món
    for (const wp of [[], ['kiem'], ['kiem', 'dao']]) {
      expect(validateBuild({ ...createDefaultBuild(), wp }).ok).toBe(true);
    }
    expect(validateBuild({ ...createDefaultBuild(), root: ['kim', 'moc', 'thuy', 'hoa', 'tho'] }).ok).toBe(false);
    expect(validateBuild({ ...createDefaultBuild(), path: ['linh', 'the', 'hon', 'linh'] }).ok).toBe(false);
    expect(validateBuild({ ...createDefaultBuild(), path: ['linh', 'linh'] }).ok).toBe(false);
    expect(validateBuild({ ...createDefaultBuild(), root: ['hoa', 'hoa'] }).ok).toBe(false);
    // path là chuỗi không được ném lỗi
    expect(() => validateBuild({ ...createDefaultBuild(), path: 'linh' })).not.toThrow();
    expect(validateBuild({ ...createDefaultBuild(), path: 'linh' }).ok).toBe(false);
  });

  it('chặn thiếu trường, số âm, NaN, Infinity, cảnh giới 0', () => {
    const base = createNewSave(500);
    expect(validateSave({ ...base, playSeconds: -1 }).ok).toBe(false);
    expect(validateSave({ ...base, playSeconds: Number.NaN }).ok).toBe(false);
    expect(validateSave({ ...base, playSeconds: Number.POSITIVE_INFINITY }).ok).toBe(false);
    expect(validateSave({ ...base, stats: { ...base.stats, wins: -1 } }).ok).toBe(false);
    expect(validateSave({ ...base, stats: { ...base.stats, kills: 1.5 } }).ok).toBe(false);
    expect(validateSave({ ...base, progress: { ...base.progress, realm: 0 } }).ok).toBe(false);
    expect(validateSave({ ...base, progress: { ...base.progress, stage: 0 } }).ok).toBe(false);
    expect(validateSave({ ...base, progress: { ...base.progress, exp: -5 } }).ok).toBe(false);
    expect(validateSave({ version: 1 }).ok).toBe(false);
  });

  it('sao chép sâu để các ô không lẫn mảng dữ liệu (Bẫy 2)', () => {
    const b: Build = {
      reg: 'truc',
      org: 'tien',
      path: ['linh'],
      root: ['hoa', 'loi'],
      wp: ['kiem', 'truong'],
      look: DEFAULT_LOOK,
    };
    const copy = cloneBuild(b);
    copy.path.push('the');
    copy.root[0] = 'bang';
    copy.wp[0] = 'dao';
    expect(b.path).toEqual(['linh']);
    expect(b.root).toEqual(['hoa', 'loi']);
    expect(b.wp).toEqual(['kiem', 'truong']);
  });
});

describe('nâng cấp bản lưu (migrate)', () => {
  it('từ chối bản lưu mới hơn game và bản hỏng', () => {
    const save = createNewSave(100);
    const futureVer = SAVE_VERSION + 1;
    expect(migrateSave({ ...save, version: futureVer })).toEqual({ status: 'future', version: futureVer });
    expect(migrateSave({ ...save, version: 0 }).status).toBe('corrupt');
    expect(migrateSave(null).status).toBe('corrupt');
  });

  it('chạy chuỗi nâng bản lưu từ n lên n+1', () => {
    const migrators: Record<number, Migrator> = {
      1: (d) => ({ ...d, version: 2, bonus: 1 }),
      2: (d) => ({
        version: SAVE_VERSION,
        createdAt: d.createdAt,
        updatedAt: d.updatedAt,
        playSeconds: Number(d.playSeconds) + Number(d.bonus),
        name: d.name,
        build: d.build,
        progress: d.progress,
        stats: d.stats,
        world: d.world,
      }),
    };
    const v1 = { ...createNewSave(100), version: 1 };
    const res = migrateSave(v1, migrators, 3);
    expect(res.status).toBe('ok');
    if (res.status === 'ok') {
      expect(res.save.playSeconds).toBe(1);
    }
  });
});

describe('kho lưu (store)', () => {
  it('3 ô độc lập, lưu đúng lkk.dang và không lẫn dữ liệu khi sửa object ngoài', () => {
    const { storage } = makeMemoryStorage();
    const store = createSaveStore(storage, () => 123456);
    const s1 = createNewSave(100, {
      reg: 'truc',
      org: 'tien',
      path: ['linh'],
      root: ['hoa'],
      wp: ['kiem', 'dao'],
      look: DEFAULT_LOOK,
    });
    const s2 = createNewSave(200, {
      reg: 'viem',
      org: 'ma',
      path: ['the'],
      root: ['loi'],
      wp: ['cung', 'truong'],
      look: DEFAULT_LOOK,
    });

    expect(store.writeSlot(1, s1)).toBe(true);
    expect(store.writeSlot(2, s2)).toBe(true);
    s1.build.root.push('bang');
    s1.stats.wins = 99;

    const r1 = store.readSlot(1);
    const r2 = store.readSlot(2);
    const r3 = store.readSlot(3);
    expect(r1.status).toBe('ok');
    expect(r2.status).toBe('ok');
    expect(r3.status).toBe('empty');
    if (r1.status === 'ok' && r2.status === 'ok') {
      expect(r1.save.build.root).toEqual(['hoa']);
      expect(r1.save.stats.wins).toBe(0);
      expect(r2.save.build.org).toBe('ma');
    }
    store.setActiveSlot(2);
    expect(store.getActiveSlot()).toBe(2);
    expect(storage.getItem(ACTIVE_KEY)).toBe('2');
  });

  it('chuyển khóa lkk cũ: ô 1 trống, ô 1 đã có, đầy cả 3 ô', () => {
    const legacy = JSON.stringify({
      reg: 'dao',
      org: 'yeu',
      path: ['hon'],
      root: ['thuy', 'bang'],
      wp: ['quyen', 'thuong'],
    });

    // Trường hợp 1: ô 1 trống -> chuyển vào ô 1 rồi xóa lkk
    const m1 = makeMemoryStorage({ [LEGACY_KEY]: legacy });
    const st1 = createSaveStore(m1.storage, () => 1000);
    expect(st1.migrateLegacy()).toEqual({ migrated: true, slot: 1 });
    expect(m1.map.has(LEGACY_KEY)).toBe(false);
    const s1 = st1.readSlot(1);
    expect(s1.status).toBe('ok');
    if (s1.status === 'ok') {
      expect(s1.save.build.reg).toBe('dao');
    }

    // Trường hợp 2: ô 1 đã có -> chuyển vào ô 2 rồi xóa lkk
    const existing = JSON.stringify(createNewSave(500));
    const m2 = makeMemoryStorage({ [LEGACY_KEY]: legacy, [slotKey(1)]: existing });
    const st2 = createSaveStore(m2.storage, () => 2000);
    expect(st2.migrateLegacy()).toEqual({ migrated: true, slot: 2 });
    expect(m2.map.has(LEGACY_KEY)).toBe(false);
    expect(st2.readSlot(2).status).toBe('ok');

    // Trường hợp 3: cả 3 ô đã có -> giữ nguyên khóa lkk
    const m3 = makeMemoryStorage({
      [LEGACY_KEY]: legacy,
      [slotKey(1)]: existing,
      [slotKey(2)]: existing,
      [slotKey(3)]: existing,
    });
    const st3 = createSaveStore(m3.storage, () => 3000);
    expect(st3.migrateLegacy()).toEqual({ migrated: false, reason: 'full' });
    expect(m3.map.get(LEGACY_KEY)).toBe(legacy);

    // Trường hợp 4: khóa lkk sai khuôn -> không tạo ô rác
    const m4 = makeMemoryStorage({ [LEGACY_KEY]: '{"reg":"constructor"}' });
    const st4 = createSaveStore(m4.storage, () => 4000);
    expect(st4.migrateLegacy()).toEqual({ migrated: false, reason: 'invalid' });
    expect(st4.readSlot(1).status).toBe('empty');
  });

  it('bản lưu hỏng được chép sang .hong và không tự xóa khóa gốc', () => {
    const raw = '{khong-phai-json';
    const { map, storage } = makeMemoryStorage({ [slotKey(1)]: raw });
    const store = createSaveStore(storage);
    const st = store.readSlot(1);
    expect(st.status).toBe('corrupt');
    expect(map.get(corruptKey(1))).toBe(raw);
    expect(map.get(slotKey(1))).toBe(raw);
    expect(store.readCorruptRaw(1)).toBe(raw);
  });

  it('xuất và nhập sang ô khác khớp nhau trừ updatedAt; từ chối file quá 200 KB hoặc sai khuôn', () => {
    let now = 1000;
    const { storage } = makeMemoryStorage();
    const store = createSaveStore(storage, () => now);
    const orig = createNewSave(500);
    orig.stats.wins = 3;
    orig.playSeconds = 123;
    store.writeSlot(1, orig);

    const exported = store.exportSlot(1);
    expect(exported).not.toBeNull();
    expect(exportFileName(1, new Date(2026, 11, 22))).toBe('linh-khu-ky-o1-2026-12-22.json');

    now = 9999;
    const imported = store.importSlot(2, exported!.json);
    expect(imported.ok).toBe(true);
    const r2 = store.readSlot(2);
    expect(r2.status).toBe('ok');
    if (r2.status === 'ok') {
      expect(r2.save.updatedAt).toBe(9999);
      expect({ ...r2.save, updatedAt: orig.updatedAt }).toEqual(orig);
    }

    // Từ chối file > 200 KB
    const tooBig = ' '.repeat(MAX_IMPORT_BYTES + 1) + exported!.json;
    expect(parseImportText(tooBig).ok).toBe(false);

    // Từ chối file hỏng, thiếu trường, mã vũ khí lạ mà không ghi đè ô 2
    expect(store.importSlot(2, 'linh tinh').ok).toBe(false);
    expect(store.importSlot(2, JSON.stringify({ version: 1 })).ok).toBe(false);
    const badWp = { ...orig, build: { ...orig.build, wp: ['kiem', 'phao'] } };
    expect(store.importSlot(2, JSON.stringify(badWp)).ok).toBe(false);
    const after = store.readSlot(2);
    expect(after.status).toBe('ok');
    if (after.status === 'ok') {
      expect(after.save.stats.wins).toBe(3);
    }
  });

  it('khi setItem ném lỗi: vẫn chơi và xuất được bản tạm trong bộ nhớ; chỉ tắt writeError khi ghi lại được hết ô tạm', () => {
    const map = new Map<string, string>();
    let failWrite = true;
    const toggleStorage: SaveStorage = {
      getItem: (k) => (map.has(k) ? (map.get(k) as string) : null),
      setItem: (k, v) => {
        if (failWrite) {
          throw new Error('QuotaExceededError');
        }
        map.set(k, v);
      },
      removeItem: (k) => {
        if (failWrite) {
          throw new Error('QuotaExceededError');
        }
        map.delete(k);
      },
    };
    const store = createSaveStore(toggleStorage, () => 5000);
    const save = createNewSave(5000);
    expect(store.writeSlot(1, save)).toBe(false);
    expect(store.writeSlot(2, save)).toBe(false);
    expect(store.hasWriteError()).toBe(true);
    expect(store.readSlot(1).status).toBe('ok');
    expect(store.exportSlot(1)).not.toBeNull();

    // Cho ghi lại được: ghi ô 1 xong nhưng ô 2 vẫn ở RAM nên writeError vẫn true
    failWrite = false;
    expect(store.writeSlot(1, save)).toBe(true);
    expect(store.hasWriteError()).toBe(true);

    // Ghi ô 2 xong: không còn ô tạm nào nên writeError tự tắt về false
    expect(store.writeSlot(2, save)).toBe(true);
    expect(store.hasWriteError()).toBe(false);

    // Lỗi ở setActiveSlot (không có ô RAM) rồi ghi lại thành công thì writeError tắt
    failWrite = true;
    expect(store.setActiveSlot(3)).toBe(false);
    expect(store.hasWriteError()).toBe(true);
    failWrite = false;
    expect(store.setActiveSlot(3)).toBe(true);
    expect(store.hasWriteError()).toBe(false);
  });

  it('bản lưu hỏng chưa chép được sang .hong thì không được xóa khóa gốc; bỏ xong ô trống vẫn còn cờ bản hỏng', () => {
    const raw = '{hong-chua-sao-luu';
    const map = new Map<string, string>([[slotKey(1), raw]]);
    let failCopy = true;
    const storage: SaveStorage = {
      getItem: (k) => (map.has(k) ? (map.get(k) as string) : null),
      setItem: (k, v) => {
        if (failCopy) {
          throw new Error('QuotaExceededError');
        }
        map.set(k, v);
      },
      removeItem: (k) => {
        map.delete(k);
      },
    };
    const store = createSaveStore(storage);
    const st = store.readSlot(1);
    expect(st.status).toBe('corrupt');
    if (st.status === 'corrupt') {
      expect(st.backedUp).toBe(false);
    }
    expect(store.discardCorruptSlot(1)).toEqual({ ok: false, reason: 'no_backup' });
    expect(map.get(slotKey(1))).toBe(raw);
    expect(map.has(corruptKey(1))).toBe(false);

    failCopy = false;
    expect(store.discardCorruptSlot(1)).toEqual({ ok: true });
    expect(map.has(slotKey(1))).toBe(false);
    expect(map.get(corruptKey(1))).toBe(raw);
    const after = store.readSlot(1);
    expect(after.status).toBe('empty');
    if (after.status === 'empty') {
      expect(after.hasCorruptBackup).toBe(true);
    }
    expect(store.readCorruptRaw(1)).toBe(raw);
  });

  it('còn bản hỏng cũ mà máy không ghi được: tải đúng bản đang hỏng; đã tải về rồi thì bỏ được (T17)', () => {
    const now = '{hong-moi';
    const map = new Map<string, string>([
      [slotKey(2), now],
      [corruptKey(2), '{hong-cu'],
    ]);
    const store = createSaveStore({
      getItem: (k) => map.get(k) ?? null,
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
      removeItem: (k) => {
        map.delete(k);
      },
    });
    const st = store.readSlot(2);
    expect(st.status == 'corrupt' && st.backedUp).toBe(false);
    expect(store.readCorruptRaw(2)).toBe(now);
    expect(store.discardCorruptSlot(2)).toEqual({ ok: false, reason: 'no_backup' });
    expect(store.discardCorruptSlot(2, '{ban-khac')).toEqual({ ok: false, reason: 'no_backup' });
    expect(store.discardCorruptSlot(2, now)).toEqual({ ok: true });
    expect(store.readSlot(2).status).toBe('empty');
    expect(store.readCorruptRaw(2)).toBe('{hong-cu');
  });
});

describe('đếm bossKills tách khỏi thắng trận (Bẫy 7)', () => {
  it('hạ boss rồi thua vẫn ghi bossKills = 1', () => {
    open({}, 'fight', 1);
    game.foes = [];
    spawnFoe('boss', 360, 200);
    spawnFoe('truc', 390, 220);
    const boss = game.foes[0];
    killFoe(boss);
    expect(game.bossKills).toBe(1);
    expect(game.kills).toBe(1);

    game.p.invulnT = 0;
    game.p.shieldHp = 0;
    game.p.hp = 1;
    hurtHero(9999);
    expect(game.over?.win).toBe(false);
    expect(game.bossKills).toBe(1);
  });
});
