// Đồng bộ nhân vật giữa máy và tài khoản (O02): ghi máy trước, gửi mạng sau; hai máy lệch nhau thì để người chơi chọn, không trộn.
import { CloudError, cloudKind, type CharacterPort, type CloudChar, type CloudErrorKind } from '../net/characters';
import { migrateSave } from './migrate';
import { SLOT_IDS, isRecord, type SaveFile, type SlotId } from './schema';
import { slotKey, type SaveStorage } from './store';

/** Đang chơi thì gửi nhiều nhất chừng này một lần */
export const SEND_EVERY = 10_000;
/** Gửi hỏng thì chờ lần lượt từng này rồi thử lại, hết thì lặp lại số cuối */
export const RETRY_AFTER = [2_000, 5_000, 15_000, 60_000];
/** Chờ bản trên mạng lúc mở tối đa từng này, quá thì dùng bản trên máy */
export const OPEN_WAIT = 6_000;
/** Một lần gửi treo lâu hơn mức này coi như hỏng */
const SEND_WAIT = 20_000;

/** xong: đã lưu lên tài khoản. dang: đang gửi hoặc sắp gửi. cho: gửi chưa được, đang giữ trên máy. xa: chưa hỏi được tài khoản lần nào. */
export type SyncState = 'xong' | 'dang' | 'cho' | 'xa';

/** Sổ theo dõi của một ô, cất cạnh bản lưu */
interface Mark {
  id: string;
  rev: number;
  name: string;
  dirty: boolean;
  /** đã xóa trên máy, chờ xóa trên mạng */
  del?: boolean;
}

export interface Conflict {
  slot: SlotId;
  mine: SaveFile;
  /** null: nhân vật đã bị xóa ở máy khác */
  theirs: CloudChar | null;
}

export interface SyncHooks {
  onState(state: SyncState, why: CloudErrorKind | null): void;
  onConflict(c: Conflict): void;
  /** Nội dung các ô vừa đổi vì có bản từ mạng về */
  onSlots(): void;
}

/** mang: dùng ô của tài khoản. chua_bat, khong_moi: chưa lưu lên tài khoản được, dùng ô trên máy như trước. */
export type OpenResult = 'mang' | 'chua_bat' | 'khong_moi';

export interface CharacterSync {
  /** Kho lưu của riêng tài khoản này, đưa cho createSaveStore */
  storage: SaveStorage;
  open(wait?: number): Promise<OpenResult>;
  /** Hỏi lại mạng trước khi vào chơi; quá giờ thì thôi */
  refresh(wait?: number): Promise<void>;
  create(slot: SlotId, name: string, save: SaveFile): Promise<void>;
  setPlaying(slot: SlotId | null): void;
  /** Gửi ngay phần chưa gửi */
  flush(): Promise<void>;
  /** Có mạng lại */
  online(): void;
  resolve(slot: SlotId, keep: 'may' | 'mang'): Promise<void>;
  /** Nhân vật đang chờ người chơi chọn bản */
  clash(slot: SlotId): Conflict | null;
  state(): SyncState;
  /** Còn thay đổi chưa lên tài khoản */
  pending(): boolean;
  close(): void;
}

const markKey = (slot: SlotId) => `lkk.m${slot}`;
const SEEN_KEY = 'lkk.bat';

export const accountPrefix = (account: string) => `tk.${account}.`;

const slotOf = (key: string): SlotId | null => SLOT_IDS.find((s) => slotKey(s) === key) ?? null;

export function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new CloudError('mang')), ms);
    p.then(resolve, reject).finally(() => clearTimeout(timer));
  });
}

/** Bản lưu đọc được và đúng khuôn; hỏng hoặc mới hơn game thì null */
export function readable(raw: unknown): SaveFile | null {
  const m = migrateSave(raw);
  return m.status === 'ok' ? m.save : null;
}

/** Đạo hiệu trên mạng là bản đúng, chữ trong bản lưu theo nó */
const withName = (c: CloudChar): unknown => (isRecord(c.save) ? { ...c.save, name: c.name } : c.save);

export function createSync(port: CharacterPort, base: SaveStorage, account: string, hooks: SyncHooks): CharacterSync {
  const prefix = accountPrefix(account);
  const marks: Partial<Record<SlotId, Mark>> = {};
  const clashes: Partial<Record<SlotId, Conflict>> = {};
  /** số lần ghi của từng ô, để biết trong lúc gửi có ghi thêm không */
  const edits: Record<number, number> = {};
  const lastSent: Record<number, number> = {};
  /** lần gửi đang chạy của từng ô */
  const busy = new Map<SlotId, Promise<void>>();
  /** bản vừa gửi, để nhận ra chính mình khi câu trả lời bị mất giữa đường */
  const sent: Partial<Record<SlotId, SaveFile>> = {};
  let playing: SlotId | null = null;
  let quiet = false;
  let closed = false;
  let fails = 0;
  let why: CloudErrorKind | null = null;
  let loaded = false;
  let timer: ReturnType<typeof setTimeout> | null = null;

  const get = (key: string) => {
    try {
      return base.getItem(prefix + key);
    } catch {
      return null;
    }
  };
  const put = (key: string, value: string | null) => {
    try {
      if (value === null) {
        base.removeItem(prefix + key);
      } else {
        base.setItem(prefix + key, value);
      }
    } catch {
      // máy không cho ghi thì sổ chỉ còn trong bộ nhớ, bản lưu vẫn gửi được
    }
  };

  const keepMark = (slot: SlotId, m: Mark | null) => {
    if (m) {
      marks[slot] = m;
    } else {
      delete marks[slot];
    }
    put(markKey(slot), m ? JSON.stringify(m) : null);
  };
  for (const slot of SLOT_IDS) {
    try {
      const m = JSON.parse(get(markKey(slot)) ?? 'null') as unknown;
      if (isRecord(m) && typeof m.id === 'string' && typeof m.rev === 'number') {
        marks[slot] = { id: m.id, rev: m.rev, name: String(m.name ?? ''), dirty: m.dirty === true, del: m.del === true };
      }
    } catch {
      // sổ hỏng thì coi như chưa có, lúc tải về sẽ hỏi người chơi nếu hai bản lệch nhau
    }
  }

  const localRaw = (slot: SlotId): unknown => {
    try {
      return JSON.parse(get(slotKey(slot)) ?? 'null') as unknown;
    } catch {
      return null;
    }
  };
  const local = (slot: SlotId) => readable(localRaw(slot));

  /** Ghi hoặc xóa ô mà không tính là người chơi vừa đổi */
  const setLocal = (slot: SlotId, value: unknown) => {
    quiet = true;
    put(slotKey(slot), value === null ? null : JSON.stringify(value));
    quiet = false;
  };

  const waiting = (slot: SlotId) => {
    const m = marks[slot];
    return !!m && (m.dirty || !!m.del) && !clashes[slot];
  };
  const pending = () => SLOT_IDS.some((s) => marks[s]?.dirty || marks[s]?.del);
  const state = (): SyncState => {
    if (!loaded) {
      return why ? 'xa' : 'dang';
    }
    // đang chờ người chơi chọn bản thì chưa có gì lên tài khoản cả
    if (SLOT_IDS.some((s) => clashes[s])) {
      return 'cho';
    }
    if (!pending()) {
      return busy.size ? 'dang' : 'xong';
    }
    return why ? 'cho' : 'dang';
  };
  const report = () => {
    if (!closed) {
      hooks.onState(state(), why);
    }
  };

  const plan = () => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
    if (closed || (loaded && !SLOT_IDS.some(waiting))) {
      return;
    }
    const now = Date.now();
    let wait = Infinity;
    if (fails) {
      wait = RETRY_AFTER[Math.min(fails, RETRY_AFTER.length) - 1];
    } else {
      for (const s of SLOT_IDS.filter(waiting)) {
        wait = Math.min(wait, Math.max(0, (lastSent[s] ?? -Infinity) + SEND_EVERY - now));
      }
    }
    if (wait < Infinity) {
      timer = setTimeout(() => void run(false), wait);
    }
  };

  const failed = (e: unknown) => {
    why = cloudKind(e);
    fails++;
  };

  const clash = (slot: SlotId, mine: SaveFile, theirs: CloudChar | null) => {
    clashes[slot] = { slot, mine, theirs };
    if (!closed) {
      hooks.onConflict(clashes[slot]);
    }
  };

  /** Lấy bản trên mạng về ô */
  const take = (c: CloudChar) => {
    setLocal(c.slot, withName(c));
    keepMark(c.slot, { id: c.id, rev: c.revision, name: c.name, dirty: false });
  };

  /** So từng ô với danh sách trên mạng */
  function reconcile(rows: CloudChar[]) {
    let changed = false;
    for (const slot of SLOT_IDS) {
      const m = marks[slot];
      const row = rows.find((r) => r.slot === slot) ?? null;
      const mine = local(slot);
      if (busy.has(slot) || clashes[slot] || m?.del) {
        continue;
      }
      if (!row) {
        if (m && mine && (m.dirty || playing === slot)) {
          clash(slot, mine, null);
        } else if (m) {
          setLocal(slot, null);
          keepMark(slot, null);
          changed = true;
        }
        continue;
      }
      if (m?.id === row.id && m.rev === row.revision) {
        // máy mất bản lưu nhưng còn sổ thì lấy lại từ mạng
        if (get(slotKey(slot)) === null) {
          take(row);
          changed = true;
        }
        continue;
      }
      const ours = sent[slot];
      const theirs = readable(row.save);
      if (m?.id === row.id && ours && theirs && isSame(ours, theirs)) {
        keepMark(slot, { ...m, rev: row.revision });
        continue;
      }
      if (mine && (!m || m.dirty || playing === slot)) {
        clash(slot, mine, row);
        continue;
      }
      take(row);
      changed = true;
    }
    if (changed && !closed) {
      hooks.onSlots();
    }
  }

  async function load(): Promise<OpenResult> {
    // xóa dở lần trước thì xóa nốt đã, không thì nhân vật vừa xóa lại hiện về
    for (const slot of SLOT_IDS) {
      const m = marks[slot];
      if (m?.del) {
        await removeOld(slot, m.id);
      }
    }
    const [ok, rows] = await Promise.all([port.invited(), port.list()]);
    if (!ok && !rows.length) {
      return 'khong_moi';
    }
    if (closed) {
      return 'mang';
    }
    loaded = true;
    fails = 0;
    why = ok ? null : 'khong_moi';
    put(SEEN_KEY, '1');
    reconcile(rows);
    report();
    plan();
    return 'mang';
  }

  /** Lời gọi load đang chạy, để không hỏi mạng hai lần cùng lúc */
  let loading: Promise<OpenResult> | null = null;
  const loadOnce = () => (loading ??= load().finally(() => (loading = null)));

  /** Xóa trên mạng xong thì bỏ sổ, trừ khi ô đã có nhân vật khác trong lúc chờ */
  async function removeOld(slot: SlotId, id: string) {
    await withTimeout(port.remove(id), SEND_WAIT);
    if (marks[slot]?.id === id) {
      keepMark(slot, null);
    }
  }

  function send(slot: SlotId): Promise<void> {
    const now = busy.get(slot);
    if (now) {
      return now;
    }
    const m = marks[slot];
    if (!m || !waiting(slot)) {
      return Promise.resolve();
    }
    const job = sendNow(slot, m).finally(() => busy.delete(slot));
    busy.set(slot, job);
    return job;
  }

  async function sendNow(slot: SlotId, m: Mark) {
    lastSent[slot] = Date.now();
    try {
      if (m.del) {
        await removeOld(slot, m.id);
      } else {
        const save = local(slot);
        if (!save) {
          // bản trên máy hỏng thì không đè lên bản trên mạng
          keepMark(slot, { ...m, dirty: false });
          return;
        }
        const seq = edits[slot] ?? 0;
        sent[slot] = save;
        const row = await withTimeout(port.update(m.id, m.rev, save), SEND_WAIT);
        const now = marks[slot];
        if (!row) {
          await missed(slot, m, save, seq);
        } else if (now?.id === m.id) {
          // trong lúc gửi có thể đã chơi tiếp, hoặc đã xóa nhân vật
          keepMark(slot, { ...now, rev: row.revision, dirty: !now.del && (edits[slot] ?? 0) !== seq });
        }
      }
      fails = 0;
      why = null;
    } catch (e) {
      failed(e);
    }
  }

  /** Không dòng nào đổi: máy khác ghi trước, nhân vật bị xóa, hay tài khoản không còn quyền ghi */
  async function missed(slot: SlotId, m: Mark, save: SaveFile, seq: number) {
    const row = (await withTimeout(port.list(), SEND_WAIT)).find((r) => r.id === m.id) ?? null;
    const now = marks[slot];
    if (now?.id !== m.id || now.del) {
      return;
    }
    if (row && row.revision === m.rev) {
      throw new CloudError('khong_moi');
    }
    const theirs = row && readable(row.save);
    if (row && theirs && isSame(save, theirs)) {
      // lần gửi trước tới nơi rồi nhưng câu trả lời bị mất
      keepMark(slot, { ...now, rev: row.revision, dirty: (edits[slot] ?? 0) !== seq });
      return;
    }
    clash(slot, local(slot) ?? save, row);
  }

  async function run(now: boolean) {
    if (closed) {
      return;
    }
    if (!loaded) {
      try {
        await withTimeout(loadOnce(), SEND_WAIT);
      } catch (e) {
        failed(e);
      }
    } else {
      const t = Date.now();
      const due = SLOT_IDS.filter((s) => waiting(s) && (now || fails > 0 || t - (lastSent[s] ?? -Infinity) >= SEND_EVERY - 5));
      const jobs = due
        .map((s) => [s, busy.has(s)] as const)
        .map(([s, was]) => send(s).then(() => (was && now ? send(s) : undefined)));
      report();
      await Promise.all(jobs);
    }
    report();
    plan();
  }

  const touched = (slot: SlotId) => {
    const m = marks[slot];
    edits[slot] = (edits[slot] ?? 0) + 1;
    if (!m || m.del) {
      return;
    }
    if (!m.dirty) {
      keepMark(slot, { ...m, dirty: true });
    }
    report();
    if (timer === null && !busy.has(slot)) {
      plan();
    }
  };

  const dropped = (slot: SlotId) => {
    const m = marks[slot];
    delete clashes[slot];
    if (m) {
      keepMark(slot, { ...m, dirty: false, del: true });
      lastSent[slot] = -Infinity;
      plan();
    }
  };

  async function create(slot: SlotId, name: string, save: SaveFile) {
    // ô này vừa xóa mà trên mạng chưa kịp xóa thì xóa trước
    const old = marks[slot];
    if (old?.del) {
      await removeOld(slot, old.id);
    }
    const row = await withTimeout(port.create(slot, name, save), SEND_WAIT);
    setLocal(slot, { ...save, name: row.name });
    keepMark(slot, { id: row.id, rev: row.revision, name: row.name, dirty: false });
    lastSent[slot] = Date.now();
    report();
  }

  const storage: SaveStorage = {
    getItem: (key) => base.getItem(prefix + key),
    setItem(key, value) {
      base.setItem(prefix + key, value);
      const slot = slotOf(key);
      if (slot && !quiet) {
        touched(slot);
      }
    },
    removeItem(key) {
      base.removeItem(prefix + key);
      const slot = slotOf(key);
      if (slot && !quiet) {
        dropped(slot);
      }
    },
  };

  return {
    storage,
    async open(wait = OPEN_WAIT) {
      try {
        return await withTimeout(loadOnce(), wait);
      } catch (e) {
        const kind = cloudKind(e);
        if (kind === 'chua_bat' && get(SEEN_KEY) === null) {
          return 'chua_bat';
        }
        failed(e);
        report();
        plan();
        return 'mang';
      }
    },
    async refresh(wait = OPEN_WAIT) {
      try {
        await withTimeout(loadOnce(), wait);
      } catch (e) {
        failed(e);
        report();
        plan();
      }
    },
    create,
    setPlaying(slot) {
      playing = slot;
    },
    flush: () => run(true),
    online() {
      if (fails) {
        fails = 1;
        void run(true);
      }
    },
    async resolve(slot, keep) {
      const c = clashes[slot];
      if (!c) {
        return;
      }
      delete clashes[slot];
      if (keep === 'mang') {
        if (c.theirs) {
          take(c.theirs);
        } else {
          setLocal(slot, null);
          keepMark(slot, null);
        }
        hooks.onSlots();
        report();
        return;
      }
      if (c.theirs) {
        keepMark(slot, { id: c.theirs.id, rev: c.theirs.revision, name: c.theirs.name, dirty: true });
        await run(true);
        return;
      }
      const mine = local(slot) ?? c.mine;
      try {
        keepMark(slot, null);
        await create(slot, mine.name, mine);
      } catch (e) {
        // tên vừa bị người khác lấy hoặc đang mất mạng: giữ nguyên trên máy, lát nữa hỏi lại
        clash(slot, mine, null);
        failed(e);
        report();
      }
    },
    clash: (slot) => clashes[slot] ?? null,
    state,
    pending,
    close() {
      closed = true;
      if (timer !== null) {
        clearTimeout(timer);
        timer = null;
      }
    },
  };
}

/** Hai bản lưu là cùng một lần ghi */
const isSame = (a: SaveFile, b: SaveFile) => a.updatedAt === b.updatedAt && a.playSeconds === b.playSeconds;
