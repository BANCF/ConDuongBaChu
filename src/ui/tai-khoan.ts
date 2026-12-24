// Bàn tài khoản (O02): đăng nhập thì chuyển sang ô của tài khoản, báo trạng thái gửi, hỏi khi hai máy lệch nhau, đưa bản chơi thử lên.
import { realmName } from '../core/char-sheet';
import { $ } from '../core/env';
import type { Account } from '../net/auth';
import { cloudKind, type CharacterPort, type CloudErrorKind } from '../net/characters';
import { checkName } from '../save/name';
import { SLOT_IDS, type SaveFile, type SlotId } from '../save/schema';
import { createSaveStore, exportFileName, type SaveStorage, type SaveStore } from '../save/store';
import { accountPrefix, createSync, readable, type CharacterSync, type Conflict, type SyncState } from '../save/sync';
import { openConfirmDialog, openNameDialog, openVersionDialog } from './dialog';
import { downloadText, formatLastPlayed, formatPlayTime, renderSaves, setCloudLine, setNotice, setSavesStore } from './saves';

export interface DeskHooks {
  /** Kho trên máy, dùng khi chơi thử */
  guest: SaveStore;
  base: SaveStorage | null;
  /** Đổi kho mà game đang ghi vào */
  useStore(store: SaveStore): void;
  /** Ô đang chơi, null nếu đang ở ngoài */
  playing(): SlotId | null;
  /** Rời nhân vật đang chơi và về màn chọn */
  leave(): void;
  /** Dừng game trong lúc hỏi; trả về cách cho chạy tiếp */
  hold(): () => void;
}

const HINT = {
  mang: 'Chọn nhân vật để chơi tiếp, hoặc tạo nhân vật mới ở ô trống. Tiến trình được lưu lên tài khoản, đổi máy vẫn còn.',
  chua_bat: 'Tài khoản chưa bật lưu nhân vật. Tiến trình đang được lưu trên máy này.',
  khong_moi: 'Game đang thử kín, tài khoản này chưa có trong danh sách mời. Bạn vẫn chơi thử được trên máy này.',
};

const LINE: Record<SyncState, string> = {
  xong: 'Đã lưu lên tài khoản',
  dang: 'Đang lưu…',
  cho: 'Chưa gửi được, đang giữ trên máy này',
  xa: 'Chưa tới được tài khoản, đang thử lại',
};

const CREATE_ERROR: Record<CloudErrorKind, string> = {
  trung_ten: 'Đạo hiệu này đã có người dùng.',
  mang: 'Chưa tới được máy chủ nên chưa giữ được đạo hiệu này. Kiểm tra mạng rồi thử lại.',
  khong_moi: 'Game đang thử kín. Bạn vẫn chơi thử được trên máy này.',
  chua_bat: 'Tài khoản chưa bật lưu nhân vật. Hãy tải lại trang.',
  day_o: 'Ô này vừa có nhân vật tạo từ máy khác. Quay lại màn chọn để xem.',
  qua_lon: 'Bản lưu này quá lớn, tài khoản không nhận.',
  khac: 'Máy chủ không nhận nhân vật này. Thử lại sau.',
};

let hooks: DeskHooks | null = null;
let sync: CharacterSync | null = null;
let account: Account | null = null;
let cloud: CharacterPort | null = null;
let store: SaveStore | null = null;
/** nhân vật chơi thử đã đưa lên hoặc đã bỏ qua, theo lúc tạo */
let handled: number[] = [];

const TRIAL_KEY = 'lkk.thu';

export function initDesk(h: DeskHooks) {
  hooks = h;
}

const trials = (): SaveFile[] =>
  hooks!.guest.readAllSlots().flatMap((s) => (s.status === 'ok' && !handled.includes(s.save.createdAt) ? [s.save] : []));

const names = (except?: SlotId): string[] =>
  (store?.readAllSlots() ?? []).flatMap((s) => (s.status === 'ok' && s.slot !== except && s.save.name ? [s.save.name] : []));

/** Ghi nhớ đã hỏi về nhân vật chơi thử này rồi */
function settle(save: SaveFile) {
  handled.push(save.createdAt);
  try {
    hooks!.base?.setItem(accountPrefix(account!.id) + TRIAL_KEY, JSON.stringify(handled));
  } catch {
    // không ghi được thì lần sau hỏi lại
  }
}

/** Xin đạo hiệu rồi đưa một bản lưu vào ô trống. Dùng cho bản chơi thử và file nhập vào. */
function sendUp(save: SaveFile, slot: SlotId, done: () => void) {
  openNameDialog(
    `Đạo hiệu trên tài khoản là duy nhất giữa mọi người chơi. Đặt rồi thì không đổi được.`,
    (raw) => checkName(raw, names()),
    async (name) => {
      const bad = await createOnAccount(slot, name, { ...save, name });
      if (!bad) {
        done();
        setNotice({ text: `Đã đưa ${name} lên tài khoản, ở ô lưu ${slot}.`, kind: 'info' });
        show(false);
      }
      return bad;
    },
    () => renderSaves(),
    save.name,
  );
}

const freeSlot = (): SlotId | null => SLOT_IDS.find((s) => store!.readSlot(s).status === 'empty') ?? null;

/** Vẽ lại màn chọn với kho của tài khoản */
function show(loading: boolean) {
  if (!store) {
    return;
  }
  setSavesStore(store, {
    loading,
    cloud: true,
    hint: HINT.mang,
    trial: loading ? [] : trials(),
    onTrial(save, send) {
      const slot = freeSlot();
      if (!send) {
        settle(save);
        show(false);
      } else if (slot) {
        sendUp(save, slot, () => settle(save));
      }
    },
    onImport: (slot, save) => sendUp(save, slot, () => undefined),
  });
}

function onState(state: SyncState, why: CloudErrorKind | null) {
  const text = state === 'cho' && why === 'khong_moi' ? 'Tài khoản không còn quyền lưu, đang giữ trên máy này' : LINE[state];
  setCloudLine(text, state === 'cho' || state === 'xa');
}

const sideLines = (s: SaveFile): string[] => [
  realmName(s.build.path[0], s.progress.realm, s.progress.stage),
  `Chơi gần nhất: ${formatLastPlayed(s.updatedAt)}`,
  `Đã chơi: ${formatPlayTime(s.playSeconds)}`,
];

/** Hai máy lệch nhau: cho xem hai bản, chọn một. Bản còn lại tải về thành file. */
function askVersion(c: Conflict) {
  const mine = () => {
    const s = store?.readSlot(c.slot);
    return s?.status === 'ok' ? s.save : c.mine;
  };
  const theirs = c.theirs && readable(c.theirs.save);
  const file = (tag: string) => exportFileName(c.slot).replace('.json', `-${tag}.json`);
  const resume = hooks!.hold();
  const inPlay = hooks!.playing() === c.slot;
  const gone = c.theirs === null;
  openVersionDialog(
    gone ? `${c.mine.name} đã bị xóa ở máy khác` : `${c.mine.name} vừa được chơi ở máy khác`,
    gone
      ? 'Nhân vật này không còn trên tài khoản, nhưng máy này còn phần chơi chưa gửi.'
      : 'Hai máy đang giữ hai bản khác nhau. Chọn một bản để chơi tiếp, bản còn lại được tải về thành file.',
    [
      {
        title: 'Máy này',
        lines: sideLines(mine()),
        button: gone ? 'Đưa lại lên tài khoản' : 'Dùng bản máy này',
        // bản trên mạng hỏng hoặc mới hơn game thì không ghi đè lên
        onPick:
          gone || theirs
            ? () => {
                if (theirs) {
                  downloadText(JSON.stringify(theirs, null, 2), file('tai-khoan'));
                }
                resume();
                void sync?.resolve(c.slot, 'may');
              }
            : undefined,
      },
      {
        title: 'Trên tài khoản',
        lines: gone ? ['Đã xóa'] : theirs ? sideLines(theirs) : ['Bản này do game mới hơn ghi, hoặc bị hỏng.'],
        button: gone ? 'Xóa ở máy này' : 'Dùng bản tài khoản',
        onPick: () => {
          if (inPlay) {
            hooks!.leave();
          }
          downloadText(JSON.stringify(mine(), null, 2), file('may-nay'));
          void sync?.resolve(c.slot, 'mang');
          if (!inPlay) {
            resume();
          }
        },
      },
    ],
    resume,
  );
}

/** Đăng nhập xong: mở ô của tài khoản. Tài khoản chưa dùng được thì ở lại ô trên máy. */
export async function enterAccount(who: Account, port: CharacterPort | undefined) {
  if (account?.id === who.id || !hooks) {
    return;
  }
  exitAccount();
  if (!port || !hooks.base) {
    return;
  }
  account = who;
  cloud = port;
  ($('#bXoaTk') as HTMLElement).hidden = false;
  const mine = createSync(port, hooks.base, who.id, {
    onState,
    onConflict: askVersion,
    onSlots: () => show(false),
  });
  sync = mine;
  store = createSaveStore(mine.storage);
  try {
    const raw = JSON.parse(hooks.base.getItem(accountPrefix(who.id) + TRIAL_KEY) ?? '[]') as unknown;
    handled = Array.isArray(raw) ? raw.filter((t): t is number => typeof t === 'number') : [];
  } catch {
    handled = [];
  }
  hooks.useStore(store);
  setCloudLine('Đang tải nhân vật…');
  show(true);
  const res = await mine.open();
  if (sync !== mine) {
    return;
  }
  if (res === 'mang') {
    show(false);
    return;
  }
  // chưa lưu lên tài khoản được: dùng ô trên máy như trước khi có O02
  mine.close();
  sync = null;
  store = null;
  hooks.useStore(hooks.guest);
  setCloudLine('Chỉ lưu trên máy này', true);
  setSavesStore(hooks.guest, { loading: false, cloud: false, hint: HINT[res], trial: [], onTrial() {}, onImport() {} });
}

/** Đăng xuất: gửi nốt phần chưa gửi rồi về ô trên máy. Phần gửi không kịp còn nằm trong ô của tài khoản đó. */
export function exitAccount() {
  if (!hooks || !account) {
    return;
  }
  const old = sync;
  if (old) {
    void old.flush().finally(() => old.close());
  }
  account = null;
  cloud = null;
  sync = null;
  store = null;
  ($('#bXoaTk') as HTMLElement).hidden = true;
  setCloudLine('');
  hooks.useStore(hooks.guest);
  setSavesStore(hooks.guest, null);
}

/** Gửi nốt trước khi đăng xuất, vì đăng xuất rồi thì không còn quyền gửi. Chờ tối đa 3 giây. Trả về true nếu đã gửi hết. */
export async function sendBeforeExit(): Promise<boolean> {
  if (sync?.pending()) {
    await Promise.race([sync.flush(), new Promise((r) => setTimeout(r, 3000))]);
  }
  return !sync?.pending();
}

const REMOVE_ERROR: Partial<Record<CloudErrorKind, string>> = {
  mang: 'Chưa tới được máy chủ nên chưa xóa gì. Kiểm tra mạng rồi thử lại.',
  chua_bat: 'Máy chủ chưa bật phần xóa tài khoản. Hãy nhắn cho người đã mời bạn.',
};
const removeError = (e: unknown) => REMOVE_ERROR[cloudKind(e)] ?? 'Máy chủ không xóa được tài khoản này. Thử lại sau.';

/** Xóa phần của tài khoản còn nằm trên máy này: ô tạm, phần chưa gửi */
function wipeLocal(id: string) {
  const base = hooks!.base;
  if (base) {
    for (const k of Object.keys(base).filter((x) => x.startsWith(accountPrefix(id)))) {
      base.removeItem(k);
    }
  }
}

/** Xóa hẳn tài khoản (O03). Có nhân vật thì phải gõ đúng đạo hiệu. onDone chạy khi máy chủ đã xóa xong. */
export async function askRemoveAccount(onDone: () => void) {
  const who = account;
  const port = cloud;
  if (!who || !port) {
    return;
  }
  const fail = (e: unknown) => {
    setNotice({ text: removeError(e), kind: 'err' });
    renderSaves();
  };
  // hỏi thẳng máy chủ: màn chọn có thể đang thiếu nhân vật tạo ở máy khác
  let heroes: string[];
  try {
    heroes = (await port.list()).map((r) => r.name);
  } catch (e) {
    fail(e);
    return;
  }
  if (account !== who) {
    return;
  }
  const remove = async () => {
    await port.removeAccount();
    // không gửi nốt phần chơi: tài khoản không còn
    sync?.close();
    sync = null;
    wipeLocal(who.id);
    exitAccount();
    onDone();
  };
  if (!heroes.length) {
    openConfirmDialog(
      'Xóa tài khoản?',
      'Tài khoản này chưa có nhân vật nào. Xóa xong vẫn đăng nhập lại được, như người mới.',
      'Xóa tài khoản',
      'Giữ lại',
      () => void remove().catch(fail),
    );
    return;
  }
  openNameDialog(
    `Mất hẳn ${heroes.join(', ')} ở mọi máy, không lấy lại được. Muốn giữ thì bấm Để sau rồi Xuất file trước.\n\nGõ đúng đạo hiệu ${heroes[0]} để xóa.`,
    (raw) =>
      raw.trim().normalize('NFC') === heroes[0].normalize('NFC')
        ? { ok: true, name: heroes[0] }
        : { ok: false, error: `Chưa đúng. Gõ lại ${heroes[0]}, kể cả chữ hoa và dấu.` },
    async () => {
      try {
        await remove();
        return null;
      } catch (e) {
        return removeError(e);
      }
    },
    undefined,
    '',
    { title: 'Xóa tài khoản', ok: 'Xóa tài khoản' },
  );
}

/** Tạo nhân vật trên tài khoản. Trả về câu báo lỗi, null là xong. */
async function createOnAccount(slot: SlotId, name: string, save: SaveFile): Promise<string | null> {
  try {
    await sync!.create(slot, name, save);
    return null;
  } catch (e) {
    return CREATE_ERROR[cloudKind(e)];
  }
}

/** Tạo nhân vật ở kho đang dùng: ô trên máy thì ghi thẳng, ô của tài khoản thì xin máy chủ trước */
export async function createHere(slot: SlotId, name: string, save: SaveFile): Promise<string | null> {
  if (!sync || !store) {
    hooks!.guest.writeSlot(slot, save);
    return null;
  }
  return createOnAccount(slot, name, save);
}

/** Ô đang hiện là của tài khoản */
export const onAccount = () => sync !== null;

/** Trước khi vào chơi: hỏi lại mạng xem máy khác có chơi thêm không. false là đang chờ người chơi chọn bản. */
export async function freshSlot(slot: SlotId): Promise<boolean> {
  if (!sync) {
    return true;
  }
  const mine = sync;
  const was = mine.clash(slot);
  if (was) {
    askVersion(was);
    return false;
  }
  setCloudLine('Đang tải nhân vật…');
  await mine.refresh();
  if (sync !== mine) {
    return false;
  }
  return !mine.clash(slot);
}

export const deskPlaying = (slot: SlotId | null) => sync?.setPlaying(slot);
export const deskFlush = () => void sync?.flush();
export const deskOnline = () => sync?.online();
