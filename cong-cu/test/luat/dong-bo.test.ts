// O02: đồng bộ nhân vật giữa máy và tài khoản. "Máy chủ" là bản giả trong bộ nhớ, mỗi "máy" là một kho lưu riêng.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  CloudError,
  createSupabaseCharacters,
  readDbError,
  type CharacterPort,
  type DbClient,
} from '../../../src/net/characters';
import { FAKE_CLOUD_KEY, createFakeCharacters, type FakeCloud } from '../../../src/net/fake-characters';
import { createNewSave, type SaveFile, type SlotId } from '../../../src/save/schema';
import { createSaveStore, type SaveStorage } from '../../../src/save/store';
import { RETRY_AFTER, SEND_EVERY, createSync, type Conflict, type SyncState } from '../../../src/save/sync';

function memory(): SaveStorage & { all: Map<string, string> } {
  const all = new Map<string, string>();
  return {
    all,
    getItem: (k) => all.get(k) ?? null,
    setItem: (k, v) => void all.set(k, v),
    removeItem: (k) => void all.delete(k),
  };
}

const cloudOf = (server: SaveStorage): FakeCloud => ({ rows: [], ...JSON.parse(server.getItem(FAKE_CLOUD_KEY) ?? '{}') });
const setCloud = (server: SaveStorage, over: Partial<FakeCloud>) =>
  server.setItem(FAKE_CLOUD_KEY, JSON.stringify({ ...cloudOf(server), ...over }));
const saved = (server: SaveStorage, i = 0) => cloudOf(server).rows[i].save as SaveFile;

/** Một máy đang đăng nhập: kho riêng, nối vào máy chủ chung */
function machine(server: SaveStorage, base = memory(), account = 'gia-1', wrap: (p: CharacterPort) => CharacterPort = (p) => p) {
  const seen = { states: [] as SyncState[], clash: [] as Conflict[], slots: 0 };
  const port = wrap(createFakeCharacters(server, account));
  const sync = createSync(port, base, account, {
    onState: (s) => void seen.states.push(s),
    onConflict: (c) => void seen.clash.push(c),
    onSlots: () => void seen.slots++,
  });
  return { base, port, sync, seen, store: createSaveStore(sync.storage) };
}
type Machine = ReturnType<typeof machine>;

const wait = (ms: number) => vi.advanceTimersByTimeAsync(ms);
/** Chờ một lời gọi trong lúc đồng hồ giả chạy */
async function done<T>(p: Promise<T>, ms = 200): Promise<T> {
  const r = p.then(
    (v) => ({ v }),
    (e: unknown) => ({ e }),
  );
  await wait(ms);
  const out = await r;
  if ('e' in out) {
    throw out.e;
  }
  return out.v;
}

const hero = (name: string) => createNewSave(Date.now(), undefined, name);
/** Chơi thêm một đoạn rồi tự lưu, như main.ts */
function play(m: Machine, slot: SlotId, seconds: number) {
  const s = m.store.readSlot(slot);
  if (s.status !== 'ok') {
    throw new Error('ô không có nhân vật');
  }
  s.save.playSeconds += seconds;
  s.save.updatedAt = Date.now();
  m.store.writeSlot(slot, s.save);
}
const seconds = (m: Machine, slot: SlotId) => {
  const s = m.store.readSlot(slot);
  return s.status === 'ok' ? s.save.playSeconds : null;
};

async function twoMachines() {
  const server = memory();
  const a = machine(server);
  await done(a.sync.open());
  await done(a.sync.create(1, 'Vân Hạc', hero('Vân Hạc')));
  const b = machine(server);
  await done(b.sync.open());
  return { server, a, b };
}

beforeEach(() => {
  vi.useFakeTimers({ now: 1_734_800_000_000 });
});
afterEach(() => {
  vi.useRealTimers();
});

describe('đổi máy vẫn còn nhân vật', () => {
  it('máy mới đăng nhập là thấy đủ nhân vật, bỏ trống ô chưa có', async () => {
    const { b } = await twoMachines();
    expect(b.store.readSlot(1)).toMatchObject({ status: 'ok', save: { name: 'Vân Hạc' } });
    expect(b.store.readSlot(2).status).toBe('empty');
    expect(b.sync.state()).toBe('xong');
  });

  it('chơi thêm ở máy này, máy kia mở nhân vật thì lấy bản mới, không hỏi gì', async () => {
    const { a, b } = await twoMachines();
    await wait(60_000);
    play(a, 1, 120);
    await done(a.sync.flush());
    await done(b.sync.refresh());
    expect(seconds(b, 1)).toBe(120);
    expect(b.seen.clash).toEqual([]);
  });

  it('hai tài khoản chung máy không thấy nhân vật của nhau, và không lẫn với ô chơi thử', async () => {
    const server = memory();
    const base = memory();
    createSaveStore(base).writeSlot(1, hero('Chơi Thử'));
    const a = machine(server, base);
    await done(a.sync.open());
    expect(a.store.readSlot(1).status).toBe('empty');
    await done(a.sync.create(1, 'Vân Hạc', hero('Vân Hạc')));
    a.sync.close();
    const b = machine(server, base, 'gia-2');
    await done(b.sync.open());
    expect(b.store.readAllSlots().map((s) => s.status)).toEqual(['empty', 'empty', 'empty']);
    expect(createSaveStore(base).readSlot(1)).toMatchObject({ status: 'ok', save: { name: 'Chơi Thử' } });
  });
});

describe('gửi và thử lại', () => {
  it('đang chơi tự lưu 1,5 giây một lần nhưng chỉ gửi mười giây một lần, không mất lần lưu cuối', async () => {
    const { server, a } = await twoMachines();
    const update = vi.spyOn(a.port, 'update');
    for (let t = 0; t < 60_000; t += 1500) {
      play(a, 1, 1.5);
      await wait(1500);
    }
    expect(update.mock.calls.length).toBeGreaterThanOrEqual(5);
    expect(update.mock.calls.length).toBeLessThanOrEqual(6);
    await wait(SEND_EVERY + 100);
    expect(saved(server).playSeconds).toBe(60);
    expect(a.sync.state()).toBe('xong');
    const n = update.mock.calls.length;
    await wait(120_000);
    expect(update.mock.calls.length, 'không có gì mới thì không gửi').toBe(n);
  });

  it('mất mạng: giữ trên máy, thử lại sau 2, 5, 15, 60 rồi cứ 60 giây; có mạng lại thì lên đủ', async () => {
    const { server, a } = await twoMachines();
    await wait(SEND_EVERY);
    const at: number[] = [];
    const real = a.port.update.bind(a.port);
    a.port.update = (...x) => {
      at.push(Date.now());
      return real(...x);
    };
    setCloud(server, { down: true });
    play(a, 1, 300);
    await wait(150_000);
    expect(at.slice(1).map((t, i) => Math.round((t - at[i]) / 1000))).toEqual([...RETRY_AFTER, 60_000].map((t) => t / 1000));
    expect(a.sync.state()).toBe('cho');
    expect(a.sync.pending()).toBe(true);
    setCloud(server, { down: false });
    a.sync.online();
    await wait(200);
    expect(saved(server).playSeconds).toBe(300);
    expect(a.sync.state()).toBe('xong');
  });

  it('chưa gửi được mà tắt trang: lần mở sau gửi tiếp', async () => {
    const { server, a } = await twoMachines();
    setCloud(server, { down: true });
    play(a, 1, 90);
    await wait(5000);
    a.sync.close();
    setCloud(server, { down: false });
    const again = machine(server, a.base);
    await done(again.sync.open());
    await wait(200);
    expect(saved(server).playSeconds).toBe(90);
    expect(again.seen.clash).toEqual([]);
  });

  it('mở game lúc mất mạng: chơi bằng bản trên máy, báo chưa tới được tài khoản', async () => {
    const { server, a } = await twoMachines();
    a.sync.close();
    setCloud(server, { down: true });
    const again = machine(server, a.base);
    expect(await done(again.sync.open())).toBe('mang');
    expect(again.sync.state()).toBe('xa');
    expect(again.store.readSlot(1).status).toBe('ok');
    setCloud(server, { down: false });
    await wait(2200);
    expect(again.sync.state()).toBe('xong');
  });

  it('máy chủ trả lời chậm quá 6 giây thì vào bằng bản trên máy, không kẹt', async () => {
    const { server, a } = await twoMachines();
    a.sync.close();
    setCloud(server, { delay: 9000 });
    const again = machine(server, a.base);
    let res: string | null = null;
    void again.sync.open().then((r) => (res = r));
    await wait(5900);
    expect(res).toBeNull();
    await wait(200);
    expect(res).toBe('mang');
    expect(again.store.readSlot(1).status).toBe('ok');
  });

  it('gửi tới nơi mà mất câu trả lời: nhận ra bản của chính mình, không hỏi người chơi', async () => {
    const server = memory();
    let lose = false;
    const a = machine(server, memory(), 'gia-1', (p) => ({
      ...p,
      async update(...x) {
        const row = await p.update(...x);
        if (lose) {
          lose = false;
          throw new CloudError('mang');
        }
        return row;
      },
    }));
    await done(a.sync.open());
    await done(a.sync.create(1, 'Vân Hạc', hero('Vân Hạc')));
    await wait(SEND_EVERY);
    lose = true;
    play(a, 1, 30);
    await wait(5000);
    expect(a.seen.clash).toEqual([]);
    expect(a.sync.state()).toBe('xong');
    play(a, 1, 30);
    await wait(SEND_EVERY + 200);
    expect(saved(server).playSeconds).toBe(60);
  });

  it('gửi ngay trong lúc lần trước chưa xong thì bản mới nhất vẫn lên', async () => {
    const { server, a } = await twoMachines();
    await wait(SEND_EVERY);
    setCloud(server, { delay: 500 });
    play(a, 1, 10);
    await wait(100);
    play(a, 1, 10);
    await done(a.sync.flush(), 1200);
    expect(saved(server).playSeconds).toBe(20);
    expect(a.sync.pending()).toBe(false);
  });
});

describe('hai máy lệch nhau', () => {
  async function apart() {
    const two = await twoMachines();
    await wait(60_000);
    play(two.b, 1, 500);
    await done(two.b.sync.flush());
    setCloud(two.server, { down: true });
    play(two.a, 1, 40);
    await wait(100);
    setCloud(two.server, { down: false });
    two.a.sync.online();
    await wait(300);
    return two;
  }

  it('hỏi người chơi, chưa chọn thì không ghi đè bên nào và không báo đã lưu', async () => {
    const { server, a } = await apart();
    expect(a.seen.clash).toHaveLength(1);
    expect(a.seen.clash[0]).toMatchObject({ slot: 1, mine: { playSeconds: 40 }, theirs: { save: { playSeconds: 500 } } });
    play(a, 1, 5);
    await wait(120_000);
    expect(saved(server).playSeconds).toBe(500);
    expect(seconds(a, 1)).toBe(45);
    expect(a.sync.state()).toBe('cho');
    expect(a.seen.clash, 'chỉ hỏi một lần').toHaveLength(1);
  });

  it('chọn bản máy này: tài khoản nhận bản đó, chơi tiếp vẫn gửi được', async () => {
    const { server, a } = await apart();
    await done(a.sync.resolve(1, 'may'));
    expect(saved(server).playSeconds).toBe(40);
    play(a, 1, 10);
    await wait(SEND_EVERY + 200);
    expect(saved(server).playSeconds).toBe(50);
    expect(a.sync.clash(1)).toBeNull();
  });

  it('chọn bản tài khoản: máy này nhận bản đó, không trộn', async () => {
    const { a } = await apart();
    await done(a.sync.resolve(1, 'mang'));
    expect(seconds(a, 1)).toBe(500);
    expect(a.sync.state()).toBe('xong');
  });

  it('nhân vật bị xóa ở máy khác mà máy này còn phần chưa gửi: hỏi, đưa lại được', async () => {
    const { server, a, b } = await twoMachines();
    await wait(SEND_EVERY);
    b.store.deleteSlot(1);
    await wait(200);
    expect(cloudOf(server).rows).toEqual([]);
    play(a, 1, 70);
    await wait(300);
    expect(a.seen.clash[0]).toMatchObject({ slot: 1, theirs: null });
    await done(a.sync.resolve(1, 'may'));
    expect(saved(server).playSeconds).toBe(70);
    expect(a.sync.state()).toBe('xong');
  });

  it('nhân vật bị xóa ở máy khác, máy này không có gì mới: ô tự trống', async () => {
    const { a, b } = await twoMachines();
    b.store.deleteSlot(1);
    await wait(200);
    await done(a.sync.refresh());
    expect(a.store.readSlot(1).status).toBe('empty');
    expect(a.seen.clash).toEqual([]);
  });
});

describe('tạo và xóa', () => {
  it('đạo hiệu đã có người dùng, khác hoa thường cũng tính là trùng; ô trên máy vẫn trống', async () => {
    const { server } = await twoMachines();
    const c = machine(server, memory(), 'gia-2');
    await done(c.sync.open());
    await expect(done(c.sync.create(1, 'VÂN HẠC', hero('VÂN HẠC')))).rejects.toMatchObject({ kind: 'trung_ten' });
    expect(c.store.readSlot(1).status).toBe('empty');
  });

  it('ô đã có nhân vật tạo từ máy khác thì báo, không ghi đè', async () => {
    const { server, a, b } = await twoMachines();
    await done(b.sync.create(2, 'Lục Bình', hero('Lục Bình')));
    await expect(done(a.sync.create(2, 'Tô Diệp', hero('Tô Diệp')))).rejects.toMatchObject({ kind: 'day_o' });
    expect(cloudOf(server).rows.map((r) => r.name)).toEqual(['Vân Hạc', 'Lục Bình']);
  });

  it('xóa lúc mất mạng: không hiện lại, có mạng thì xóa nốt; tạo mới vào ô đó được ngay', async () => {
    const { server, a } = await twoMachines();
    setCloud(server, { down: true });
    a.store.deleteSlot(1);
    await wait(3000);
    expect(cloudOf(server).rows).toHaveLength(1);
    a.sync.close();
    setCloud(server, { down: false });
    const again = machine(server, a.base);
    await done(again.sync.open());
    expect(again.store.readSlot(1).status).toBe('empty');
    expect(cloudOf(server).rows).toEqual([]);
    await done(again.sync.create(1, 'Vân Hạc', hero('Vân Hạc')));
    expect(again.store.readSlot(1).status).toBe('ok');
  });

  it('xóa đúng lúc đang gửi: nhân vật không sống lại, nhân vật mới ở ô đó không bị xóa theo', async () => {
    const { server, a } = await twoMachines();
    await wait(SEND_EVERY);
    setCloud(server, { delay: 400 });
    play(a, 1, 10);
    await wait(100);
    a.store.deleteSlot(1);
    await wait(1500);
    expect(cloudOf(server).rows).toEqual([]);
    expect(a.store.readSlot(1).status).toBe('empty');
    await done(a.sync.create(1, 'Tô Diệp', hero('Tô Diệp')), 1500);
    await wait(30_000);
    expect(cloudOf(server).rows.map((r) => r.name)).toEqual(['Tô Diệp']);
    expect(a.store.readSlot(1)).toMatchObject({ status: 'ok', save: { name: 'Tô Diệp' } });
  });
});

describe('chưa dùng được tài khoản', () => {
  it('máy chủ chưa có bảng: báo chưa bật', async () => {
    const server = memory();
    setCloud(server, { noTable: true });
    expect(await done(machine(server).sync.open())).toBe('chua_bat');
  });

  it('ngoài danh sách mời: báo ngay; người từng có nhân vật thì vẫn xem được', async () => {
    const { server, a } = await twoMachines();
    setCloud(server, { notInvited: true });
    expect(await done(machine(server, memory(), 'gia-2').sync.open())).toBe('khong_moi');
    a.sync.close();
    const again = machine(server);
    expect(await done(again.sync.open())).toBe('mang');
    expect(again.store.readSlot(1).status).toBe('ok');
    play(again, 1, 10);
    await wait(500);
    expect(again.sync.state()).toBe('cho');
    expect(again.seen.clash, 'mất quyền ghi không phải là hai máy lệch nhau').toEqual([]);
  });
});

describe('bản trên mạng hỏng hoặc mới hơn game', () => {
  it.each([
    ['hỏng', { version: 3, build: 'sai' }, 'corrupt'],
    ['mới hơn', { version: 99 }, 'future'],
  ])('%s: hiện như ô hỏng, không ghi đè lên', async (_, save, status) => {
    const { server, a } = await twoMachines();
    const c = cloudOf(server);
    c.rows[0] = { ...c.rows[0], save, revision: 7 };
    setCloud(server, c);
    a.sync.close();
    const b = machine(server);
    await done(b.sync.open());
    expect(b.store.readSlot(1).status).toBe(status);
    await done(b.sync.flush());
    await wait(120_000);
    expect(cloudOf(server).rows[0]).toMatchObject({ save, revision: 7 });
  });
});

describe('nói chuyện với Supabase', () => {
  it('đọc đúng loại lỗi', () => {
    const kind = (code: string, message = '', status = 400) => readDbError({ code, message }, status).kind;
    expect(kind('23505', 'duplicate key value violates unique constraint "characters_name_unique"')).toBe('trung_ten');
    expect(kind('23505', 'duplicate key value violates unique constraint "characters_user_id_slot_key"')).toBe('day_o');
    expect(kind('42501')).toBe('khong_moi');
    expect(kind('23514', 'violates check constraint "characters_save_check"')).toBe('qua_lon');
    expect(kind('PGRST205', '', 404)).toBe('chua_bat');
    expect(kind('PGRST301', '', 401)).toBe('mang');
    expect(kind('', 'Failed to fetch', 0)).toBe('mang');
    expect(kind('XX000', '', 500)).toBe('mang');
  });

  it('ghi kèm điều kiện số bản, không gửi user_id hay revision', async () => {
    const log: unknown[] = [];
    const chain = (data: unknown) => {
      const q = {
        eq: (c: string, v: unknown) => (log.push(['eq', c, v]), q),
        select: () => q,
        then: (ok: (r: unknown) => unknown) => Promise.resolve({ data, error: null, status: 200 }).then(ok),
      };
      return q;
    };
    const row = { id: 'x', slot: 1, name: 'Vân Hạc', save: {}, revision: 5, updated_at: '2026-12-24T00:00:00Z' };
    const db = {
      from: () => ({
        select: () => chain([row, { id: 'y', slot: 9 }]),
        insert: (r: unknown) => (log.push(['insert', r]), chain([row])),
        update: (r: unknown) => (log.push(['update', r]), chain([])),
        delete: () => chain(null),
      }),
      rpc: () => chain(true),
    } as unknown as DbClient;
    const port = createSupabaseCharacters(async () => db);
    expect(await port.list(), 'dòng sai khuôn thì bỏ').toHaveLength(1);
    expect(await port.invited()).toBe(true);
    await port.create(1, 'Vân Hạc', { a: 1 });
    expect(await port.update('x', 4, { a: 2 }), 'không dòng nào đổi').toBeNull();
    expect(log).toEqual([
      ['insert', { slot: 1, name: 'Vân Hạc', save: { a: 1 } }],
      ['update', { save: { a: 2 } }],
      ['eq', 'id', 'x'],
      ['eq', 'revision', 4],
    ]);
  });
});
