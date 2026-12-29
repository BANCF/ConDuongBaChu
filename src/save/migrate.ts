// Nâng bản lưu từ phiên bản cũ lên phiên bản hiện tại (mỗi hàm nâng từ n lên n+1).
import { MASTERY_OLD_SAVE, STARTER_ART } from '../data/cong-phap';
import { DEFAULT_LOOK, ORIGIN_CLOTH } from '../data/ngoai-hinh';
import type { OriginId } from '../types';
import { createTrove, starterTrove } from './hanh-trang';
import { createQuests } from './nhiem-vu';
import { createMon } from './tong-mon';
import { gieoHatVq, phucLoiMoi, tuMoi, vqMoi } from '../core/so-phuc-loi';
import { diMoi } from '../core/so-di-vat';
import { ctMoi } from '../core/so-cong-tich';
import { kmMoi } from '../core/so-kinh-mach';
import { treoMoi } from '../core/so-treo';
import { ycMoi } from '../core/so-y-canh';
import { thuMoi } from '../core/so-thu';
import { thapMoi } from '../core/so-thap';
import { SAVE_VERSION, createDefaultProgress, createDefaultWorld, isRecord, validateSave, type SaveFile } from './schema';

export type MigrateResult =
  { status: 'ok'; save: SaveFile } | { status: 'future'; version: number } | { status: 'corrupt'; reason: string };

export type Migrator = (data: Record<string, unknown>) => Record<string, unknown>;

/** Bộ nhân vật từ trước T13: thêm đúng ngoại hình và yêu thân mà game vẫn vẽ lúc đó */
export function withOldLook(raw: unknown): unknown {
  if (!isRecord(raw)) {
    return raw;
  }
  const cloth = Object.hasOwn(ORIGIN_CLOTH, String(raw.org)) ? ORIGIN_CLOTH[raw.org as OriginId] : 0;
  return { ...raw, look: { ...DEFAULT_LOOK, cloth }, ...(raw.org === 'yeu' ? { beast: 'ho_ly' } : {}) };
}

export const MIGRATORS: Record<number, Migrator> = {
  1: (data) => ({
    ...data,
    version: 2,
    world: createDefaultWorld(),
  }),
  // Có đạo hiệu từ bản 3. Nhân vật cũ giữ nguyên đồ, đặt tên ở lần vào game kế tiếp.
  2: (data) => ({
    ...data,
    version: 3,
    name: '',
  }),
  // Tu vi, linh khí, món rơi, ba mạch từ bản 4 (T02). Giữ nguyên cảnh giới và tu vi đã có.
  3: (data) => ({
    ...data,
    version: 4,
    progress: isRecord(data.progress)
      ? { ...createDefaultProgress(), ...data.progress, items: createDefaultProgress().items, mach: createDefaultProgress().mach }
      : data.progress,
  }),
  // Vũ kỹ và công pháp từ bản 5 (T29). Nhân vật đã có vũ khí giữ đủ chiêu như cũ và nhận sẵn Dẫn Khí Quyết.
  4: (data) => {
    const b = isRecord(data.build) ? data.build : {};
    const wp = Array.isArray(b.wp) ? b.wp.filter((w): w is string => typeof w == 'string') : [];
    const armed = wp.length > 0;
    return {
      ...data,
      version: 5,
      progress: isRecord(data.progress)
        ? {
            ...data.progress,
            mastery: Object.fromEntries(wp.map((w) => [w, MASTERY_OLD_SAVE])),
            skillXp: {},
            arts: armed
              ? { known: { [STARTER_ART]: { t: 1, x: 0 } }, chu: STARTER_ART, phu: [null, null], boss: [] }
              : { known: {}, chu: null, phu: [null, null], boss: [] },
          }
        : data.progress,
    };
  },
  // Linh thạch, trang bị, thay chiêu từ bản 6 (T31). Nhân vật đã có vũ khí thì vũ khí đó thành món Hạ phẩm đang mặc.
  5: (data) => {
    const b = isRecord(data.build) ? data.build : {};
    const wp = Array.isArray(b.wp) ? b.wp.filter((w): w is string => typeof w == 'string') : [];
    return {
      ...data,
      version: 6,
      progress: isRecord(data.progress) ? { ...data.progress, ...createTrove(), ...starterTrove(wp) } : data.progress,
    };
  },
  // Tạp vật từ bản 7 (T32). Nhân vật cũ bắt đầu với túi tạp vật trống, các phần khác giữ nguyên.
  6: (data) => ({
    ...data,
    version: 7,
    progress: isRecord(data.progress) ? { ...data.progress, junk: {} } : data.progress,
  }),
  // Truyền Tống Trận từ bản 8 (T24). Nhân vật cũ chưa mở trận nào, vị trí và đồ đạc giữ nguyên.
  7: (data) => ({
    ...data,
    version: 8,
    progress: isRecord(data.progress) ? { ...data.progress, tran: [] } : data.progress,
  }),
  // Đan dược và quầy quý của Đa Bảo Các từ bản 9 (T34). Quầy bày hàng ở lần ghé đầu tiên.
  8: (data) => ({
    ...data,
    version: 9,
    progress: isRecord(data.progress)
      ? { ...data.progress, dan: {}, danT: {}, quay: { left: 0, hang: [], lenh: 0 } }
      : data.progress,
  }),
  // Nhiệm vụ từ bản 10 (T08). Nhân vật cũ giữ nguyên đồ và cảnh giới, bắt đầu từ việc số 1 của đại lục mình.
  9: (data) => ({
    ...data,
    version: 10,
    progress: isRecord(data.progress) ? { ...data.progress, nv: createQuests() } : data.progress,
  }),
  // Đồ giám yêu thú từ bản 11 (T25). Nhân vật cũ bắt đầu với sách trống, số quái đã hạ trước đó không chia được theo loài.
  10: (data) => ({
    ...data,
    version: 11,
    progress: isRecord(data.progress) ? { ...data.progress, quai: {} } : data.progress,
  }),
  // Ngoại hình và bản thể từ bản 12 (T13). Nhân vật cũ giữ đúng hình cũ: hiệp khách, màu áo theo xuất thân; Yêu tu cũ là Hồ tộc.
  11: (data) => ({ ...data, version: 12, build: withOldLook(data.build) }),
  // Tông môn, gia tộc từ bản 13 (T39). Nhân vật cũ chưa theo nơi nào.
  12: (data) => ({
    ...data,
    version: 13,
    progress: isRecord(data.progress) ? { ...data.progress, mon: createMon() } : data.progress,
  }),
  // Phúc lợi, sự kiện, ngoại trang từ bản 14 (T41, T42). Nhân vật cũ có sổ trống, quà các kỳ đã qua vẫn nhận được.
  13: (data) => ({
    ...data,
    version: 14,
    progress: isRecord(data.progress) ? { ...data.progress, pl: phucLoiMoi(), nt: tuMoi() } : data.progress,
  }),
  // Vấn Tâm Tháp từ bản 15 (T43). Nhân vật cũ chưa leo tầng nào.
  14: (data) => ({
    ...data,
    version: 15,
    progress: isRecord(data.progress) ? { ...data.progress, thap: thapMoi() } : data.progress,
  }),
  // Quen đòn từ bản 16 (T44). Nhân vật cũ chưa ghi lần gục nào.
  // bản 16 từng có sổ quen đòn (T44), T54 bỏ: còn trong bản lưu cũ thì không đọc tới
  15: (data) => ({ ...data, version: 16 }),
  // Vòng quay cơ duyên từ bản 17 (T57). Nhân vật cũ gieo hạt mới từ thời điểm tạo và đạo hiệu, các ô và lượt trống.
  16: (data) => {
    const hat = gieoHatVq(typeof data.createdAt == 'number' ? data.createdAt : 0, typeof data.name == 'string' ? data.name : '');
    return {
      ...data,
      version: 17,
      progress: isRecord(data.progress) ? { ...data.progress, vq: vqMoi(hat) } : data.progress,
    };
  },
  // Dị vật thiên địa từ bản 18 (T58). Nhân vật cũ chưa lần dấu vết nào.
  17: (data) => ({
    ...data,
    version: 18,
    progress: isRecord(data.progress) ? { ...data.progress, di: diMoi() } : data.progress,
  }),
  // Tọa kỵ và linh thú từ bản 19 (T59). Nhân vật cũ chưa có con nào.
  18: (data) => ({
    ...data,
    version: 19,
    progress: isRecord(data.progress) ? { ...data.progress, thu: thuMoi() } : data.progress,
  }),
  // Sổ công tích từ bản 20 (T79). Nhân vật cũ mở lên sẽ tự tính tiến độ từ đồ giám, cảnh giới, nhiệm vụ sẵn có.
  19: (data) => ({
    ...data,
    version: 20,
    progress: isRecord(data.progress) ? { ...data.progress, ct: ctMoi() } : data.progress,
  }),
  // Kinh mạch từ bản 21 (T81): số tầng cũ giữ nguyên, khiếu tính từ số tầng nên nhân vật cũ có sẵn khiếu để học
  20: (data) => ({
    ...data,
    version: 21,
    progress: isRecord(data.progress) ? { ...data.progress, km: kmMoi() } : data.progress,
  }),
  // Cường hóa tới +15 và Hộ Khí Phù từ bản 22 (T82). Bản cũ giữ nguyên đồ và nguyên liệu, thêm hoPhu bằng 0.
  21: (data) => ({
    ...data,
    version: 22,
    progress: isRecord(data.progress)
      ? {
          ...data.progress,
          mat: isRecord(data.progress.mat) ? { ...data.progress.mat, hoPhu: 0 } : { yeuCot: 0, tinhThach: {}, hoPhu: 0 },
        }
      : data.progress,
  }),
  // Tẩy luyện, khảm ngọc và thưởng đủ bộ từ bản 23 (T83). Bản cũ giữ nguyên đồ và nguyên liệu, thêm kho ngọc rỗng.
  22: (data) => ({
    ...data,
    version: 23,
    progress: isRecord(data.progress) ? { ...data.progress, ngoc: {} } : data.progress,
  }),
  // Treo máy ngồi thiền từ bản 24 (T102). Bản cũ thêm sổ trống.
  23: (data) => ({
    ...data,
    version: 24,
    progress: isRecord(data.progress) ? { ...data.progress, treo: treoMoi() } : data.progress,
  }),
  // Ý cảnh vũ kỹ từ bản 25 (T105). Bản cũ thêm sổ trống.
  24: (data) => ({
    ...data,
    version: 25,
    progress: isRecord(data.progress) ? { ...data.progress, yc: ycMoi() } : data.progress,
  }),
  // Bồi dưỡng linh thú từ bản 26 (T84). Con đang có giữ nguyên, bắt đầu nuôi từ cấp 1; chưa có phiến nào.
  25: (data) => ({
    ...data,
    version: 26,
    progress:
      isRecord(data.progress) && isRecord(data.progress.thu)
        ? { ...data.progress, thu: { ...data.progress.thu, nuoi: {}, phien: 0 } }
        : data.progress,
  }),
  // Hồi sinh và Tiểu Nguyên Anh từ bản 27 (T124, docs/120). Bản cũ giữ nguyên mọi phần, Tiểu Nguyên Anh sẵn sàng.
  26: (data) => ({
    ...data,
    version: 27,
    progress: isRecord(data.progress) ? { ...data.progress, naCd: 0 } : data.progress,
  }),
};

export function migrateSave(
  raw: unknown,
  migrators: Record<number, Migrator> = MIGRATORS,
  targetVersion: number = SAVE_VERSION,
): MigrateResult {
  if (!isRecord(raw)) {
    return { status: 'corrupt', reason: 'Dữ liệu bản lưu phải là đối tượng JSON.' };
  }
  const startVer = raw.version;
  if (typeof startVer !== 'number' || !Number.isInteger(startVer) || startVer < 1) {
    return { status: 'corrupt', reason: 'Thiếu hoặc sai số phiên bản bản lưu.' };
  }
  if (startVer > targetVersion) {
    return { status: 'future', version: startVer };
  }
  let current: Record<string, unknown> = { ...raw };
  let v = startVer;
  while (v < targetVersion) {
    const step = Object.hasOwn(migrators, v) ? migrators[v] : undefined;
    if (!step) {
      return { status: 'corrupt', reason: `Không hỗ trợ nâng bản lưu từ phiên bản ${v}.` };
    }
    try {
      const next = step(current);
      if (!isRecord(next)) {
        return { status: 'corrupt', reason: `Nâng bản lưu từ phiên bản ${v} thất bại.` };
      }
      current = next;
    } catch {
      return { status: 'corrupt', reason: `Lỗi khi nâng bản lưu từ phiên bản ${v}.` };
    }
    v++;
  }
  const validated = validateSave(current);
  if (validated.ok === false) {
    return { status: 'corrupt', reason: 'error' in validated ? validated.error : 'Bản lưu không hợp lệ.' };
  }
  return { status: 'ok', save: validated.value };
}
