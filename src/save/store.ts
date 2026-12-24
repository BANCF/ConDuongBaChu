// Đọc, ghi, xóa, xuất, nhập 3 ô lưu và chuyển khóa cũ. Nhận kho lưu qua tham số để dễ kiểm thử.
import { migrateSave, withOldLook } from './migrate';
import {
  MAX_IMPORT_BYTES,
  SLOT_IDS,
  cloneSave,
  createNewSave,
  utf8ByteLength,
  validateBuild,
  type SaveFile,
  type SlotId,
} from './schema';

export interface SaveStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export const ACTIVE_KEY = 'lkk.dang';
export const LEGACY_KEY = 'lkk';
export const slotKey = (slot: SlotId): string => `lkk.o${slot}`;
export const corruptKey = (slot: SlotId): string => `lkk.o${slot}.hong`;

export type SlotState =
  | { status: 'empty'; slot: SlotId; hasCorruptBackup: boolean }
  | { status: 'ok'; slot: SlotId; save: SaveFile }
  | { status: 'corrupt'; slot: SlotId; raw: string; reason: string; backedUp: boolean }
  | { status: 'future'; slot: SlotId; version: number; raw: string };

export type DiscardCorruptResult = { ok: true } | { ok: false; reason: 'no_backup' | 'remove_failed' };

export interface LegacyMigrationResult {
  migrated: boolean;
  slot?: SlotId;
  reason?: 'none' | 'invalid' | 'full' | 'write_failed';
}

export type ImportResult = { ok: true; save: SaveFile } | { ok: false; error: string };

export interface SaveStore {
  hasWriteError(): boolean;
  hasCorruptBackup(slot: SlotId): boolean;
  getActiveSlot(): SlotId;
  setActiveSlot(slot: SlotId): boolean;
  readSlot(slot: SlotId): SlotState;
  readAllSlots(): [SlotState, SlotState, SlotState];
  readCorruptRaw(slot: SlotId): string | null;
  /** `kept`: chính bản hỏng này người chơi đã tải về máy, không cần chép dự phòng nữa */
  discardCorruptSlot(slot: SlotId, kept?: string): DiscardCorruptResult;
  writeSlot(slot: SlotId, save: SaveFile): boolean;
  deleteSlot(slot: SlotId): boolean;
  exportSlot(slot: SlotId): { json: string; fileName: string } | null;
  importSlot(slot: SlotId, rawText: string): ImportResult;
  migrateLegacy(): LegacyMigrationResult;
}

function formatDateTag(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function exportFileName(slot: SlotId, date: Date = new Date()): string {
  return `linh-khu-ky-o${slot}-${formatDateTag(date)}.json`;
}

export function corruptFileName(slot: SlotId, date: Date = new Date()): string {
  return `linh-khu-ky-o${slot}-hong-${formatDateTag(date)}.json`;
}

export function parseImportText(rawText: string, now: number = Date.now()): ImportResult {
  if (utf8ByteLength(rawText) > MAX_IMPORT_BYTES) {
    return { ok: false, error: 'File vượt quá 200 KB.' };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { ok: false, error: 'File không phải định dạng JSON hợp lệ.' };
  }
  const mig = migrateSave(parsed);
  if (mig.status === 'future') {
    return { ok: false, error: 'Bản lưu thuộc phiên bản mới hơn game. Hãy tải lại trang.' };
  }
  if (mig.status === 'corrupt') {
    return { ok: false, error: mig.reason };
  }
  const imported = cloneSave(mig.save);
  imported.updatedAt = now;
  return { ok: true, save: imported };
}

function isBroken(raw: string): boolean {
  try {
    return migrateSave(JSON.parse(raw)).status === 'corrupt';
  } catch {
    return true;
  }
}

function parseSlotId(raw: string | null): SlotId | null {
  if (raw === '1') {
    return 1;
  }
  if (raw === '2') {
    return 2;
  }
  if (raw === '3') {
    return 3;
  }
  return null;
}

export function createSaveStore(storage: SaveStorage | null, nowFn: () => number = () => Date.now()): SaveStore {
  let writeError = storage === null;
  const memSlots: Partial<Record<SlotId, SaveFile>> = {};
  let memActive: SlotId | null = null;

  const hasPendingMemorySlots = (): boolean => SLOT_IDS.some((s) => memSlots[s] !== undefined);

  const safeGetItem = (key: string): string | null => {
    if (!storage) {
      return null;
    }
    try {
      return storage.getItem(key);
    } catch {
      writeError = true;
      return null;
    }
  };

  const safeSetItem = (key: string, value: string): boolean => {
    if (!storage) {
      writeError = true;
      return false;
    }
    try {
      storage.setItem(key, value);
      if (!hasPendingMemorySlots()) {
        writeError = false;
      }
      return true;
    } catch {
      writeError = true;
      return false;
    }
  };

  const safeRemoveItem = (key: string): boolean => {
    if (!storage) {
      writeError = true;
      return false;
    }
    try {
      storage.removeItem(key);
      return true;
    } catch {
      writeError = true;
      return false;
    }
  };

  const hasWriteError = (): boolean => writeError;

  const hasCorruptBackup = (slot: SlotId): boolean => safeGetItem(corruptKey(slot)) !== null;

  const getActiveSlot = (): SlotId => {
    if (memActive !== null) {
      return memActive;
    }
    const saved = parseSlotId(safeGetItem(ACTIVE_KEY));
    return saved ?? 1;
  };

  const setActiveSlot = (slot: SlotId): boolean => {
    memActive = slot;
    return safeSetItem(ACTIVE_KEY, String(slot));
  };

  const writeSlot = (slot: SlotId, save: SaveFile): boolean => {
    const copy = cloneSave(save);
    const ok = safeSetItem(slotKey(slot), JSON.stringify(copy));
    if (ok) {
      delete memSlots[slot];
      if (!hasPendingMemorySlots()) {
        writeError = false;
      }
    } else {
      memSlots[slot] = copy;
    }
    return ok;
  };

  const readSlot = (slot: SlotId): SlotState => {
    const inMem = memSlots[slot];
    if (inMem) {
      return { status: 'ok', slot, save: cloneSave(inMem) };
    }
    const raw = safeGetItem(slotKey(slot));
    if (raw === null) {
      return { status: 'empty', slot, hasCorruptBackup: hasCorruptBackup(slot) };
    }
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      const copied = safeSetItem(corruptKey(slot), raw);
      const backedUp = copied || safeGetItem(corruptKey(slot)) === raw;
      return { status: 'corrupt', slot, raw, reason: 'Dữ liệu bản lưu bị hỏng JSON.', backedUp };
    }
    const mig = migrateSave(parsed);
    if (mig.status === 'future') {
      return { status: 'future', slot, version: mig.version, raw };
    }
    if (mig.status === 'corrupt') {
      const copied = safeSetItem(corruptKey(slot), raw);
      const backedUp = copied || safeGetItem(corruptKey(slot)) === raw;
      return { status: 'corrupt', slot, raw, reason: mig.reason, backedUp };
    }
    return { status: 'ok', slot, save: cloneSave(mig.save) };
  };

  const readAllSlots = (): [SlotState, SlotState, SlotState] => [readSlot(1), readSlot(2), readSlot(3)];

  /** Bản đang hỏng trong ô thì lấy đúng bản đó; bản sao cũ chỉ dùng khi ô không còn bản hỏng (T17) */
  const readCorruptRaw = (slot: SlotId): string | null => {
    const now = safeGetItem(slotKey(slot));
    return now !== null && isBroken(now) ? now : safeGetItem(corruptKey(slot));
  };

  const deleteSlot = (slot: SlotId): boolean => {
    delete memSlots[slot];
    return safeRemoveItem(slotKey(slot));
  };

  const discardCorruptSlot = (slot: SlotId, kept?: string): DiscardCorruptResult => {
    const raw = safeGetItem(slotKey(slot));
    if (raw === null) {
      return { ok: true };
    }
    if (kept !== raw && safeGetItem(corruptKey(slot)) !== raw) {
      safeSetItem(corruptKey(slot), raw);
      if (safeGetItem(corruptKey(slot)) !== raw) {
        return { ok: false, reason: 'no_backup' };
      }
    }
    return deleteSlot(slot) ? { ok: true } : { ok: false, reason: 'remove_failed' };
  };

  const exportSlot = (slot: SlotId): { json: string; fileName: string } | null => {
    const state = readSlot(slot);
    if (state.status !== 'ok') {
      return null;
    }
    return {
      json: JSON.stringify(state.save, null, 2),
      fileName: exportFileName(slot, new Date(nowFn())),
    };
  };

  const importSlot = (slot: SlotId, rawText: string): ImportResult => {
    const parsed = parseImportText(rawText, nowFn());
    if (!parsed.ok) {
      return parsed;
    }
    writeSlot(slot, parsed.save);
    return { ok: true, save: cloneSave(parsed.save) };
  };

  const migrateLegacy = (): LegacyMigrationResult => {
    const raw = safeGetItem(LEGACY_KEY);
    if (raw === null) {
      return { migrated: false, reason: 'none' };
    }
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return { migrated: false, reason: 'invalid' };
    }
    const validated = validateBuild(withOldLook(parsed));
    if (!validated.ok) {
      return { migrated: false, reason: 'invalid' };
    }
    const target = SLOT_IDS.find((s) => !memSlots[s] && safeGetItem(slotKey(s)) === null);
    if (!target) {
      return { migrated: false, reason: 'full' };
    }
    const save = createNewSave(nowFn(), validated.value);
    const written = writeSlot(target, save);
    if (!written) {
      return { migrated: false, reason: 'write_failed' };
    }
    safeRemoveItem(LEGACY_KEY);
    if (parseSlotId(safeGetItem(ACTIVE_KEY)) === null) {
      setActiveSlot(target);
    }
    return { migrated: true, slot: target };
  };

  return {
    hasWriteError,
    hasCorruptBackup,
    getActiveSlot,
    setActiveSlot,
    readSlot,
    readAllSlots,
    readCorruptRaw,
    discardCorruptSlot,
    writeSlot,
    deleteSlot,
    exportSlot,
    importSlot,
    migrateLegacy,
  };
}
