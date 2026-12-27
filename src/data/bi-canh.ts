// Dữ liệu bí cảnh (T28, docs/32) và bốn bí cảnh Hóa Thần tới Độ Kiếp (T97, docs/104): cửa ở khu nào, giờ đếm, các đợt quái, trùm cuối, phần thưởng.
import type { FoeKind, RegionId, ZoneId } from '../types';
import { SECRETS_HOA_THAN, type SecretRuleHoaThan } from './bi-canh-hoa-than';
import { SECRETS_MOI } from './bi-canh-moi';

export interface SecretSpawn {
  k: FoeKind;
  loai?: string;
  n: number;
  realm: number;
  stage: number;
}

interface Oval {
  x: number;
  y: number;
  rx: number;
  ry: number;
}

/** Luật riêng của từng bí cảnh (T28, docs/32) */
export type SecretRule =
  /** hái đủ linh quả thì cửa dây leo mở, bước vào sân thì trùm thức dậy */
  | { k: 'qua'; at: [number, number][]; san: Oval; cua: string }
  /** trụ tới hết giờ: mấy giây ra một lượt, tối đa mấy con, tốc và công theo từng phút */
  | { k: 'trang'; moi: number; tran: number; toc: number[]; cong: number[] }
  /** hố cát lún [x, y, bán kính], phiến đá giẫm vào thì hố lặng `tat` giây rồi phiến nghỉ `nghi` giây */
  | { k: 'cat'; ho: [number, number, number][]; phien: [number, number][]; tat: number; nghi: number }
  /** khe lửa ngang và dọc trong sân: mấy giây một nhịp, báo trước, số khe (thường, có trùm), mất mấy phần sinh lực */
  | { k: 'lua'; ngang: number[]; doc: number[]; san: Oval; moi: number; bao: number; so: [number, number]; dau: number }
  /** nước dâng thu vòng an toàn từ `tu` về `den`; bọt khí mỗi `bot` giây, chạm thì hồi `hoi` */
  | { k: 'trieu'; x: number; y: number; tu: number; den: number; bot: number; hoi: number }
  /** sườn cá voi chắn đạn của quái; ba làn trùm lao từ đầu tới cuối hang */
  | { k: 'xuong'; chan: string; lan: number[]; dau: number; cuoi: number }
  | SecretRuleHoaThan;

export interface SecretDef {
  id: string;
  name: string;
  /** khu bí cảnh và khu có Bí Cảnh Môn */
  zone: ZoneId;
  from: ZoneId;
  region: RegionId;
  /** dải cảnh giới khuyên dùng */
  band: [number, number];
  timeSec: number;
  /** điểm quái hiện ra trong bí cảnh */
  spawnPts: [number, number][];
  waves: SecretSpawn[][];
  /** trùm cuối; Huyết Nguyệt Lâm không có trùm, chỉ cần trụ tới hết giờ */
  boss?: SecretSpawn;
  /** chỗ trùm hiện, mặc định giữa sân (480, 330) */
  bossAt?: [number, number];
  /** dòng nhắc dưới tên trùm khi trùm hiện */
  bossHint: string;
  /** kiếm bia (Tuyết Vực Kiếm Trủng): phá mỗi bia gọi đợt kế tiếp quanh bia đó, thay cho đợt tự tới */
  steles?: { loai: string; realm: number; stage: number; at: [number, number][] };
  /** luật riêng, bỏ trống thì đánh hết đợt rồi tới trùm */
  luat?: SecretRule;
  /** số món T02 trong rương */
  reward: [number, number];
}

export const SECRETS: Record<string, SecretDef> = {
  bc_bang_tinh: {
    id: 'bc_bang_tinh',
    name: 'Băng Tinh Quật',
    zone: 'bc_bang_tinh',
    from: 'bt_nguyen',
    region: 'tuyet',
    band: [1, 2],
    timeSec: 180,
    spawnPts: [
      [250, 300],
      [710, 300],
      [190, 420],
      [770, 420],
      [480, 190],
      [300, 540],
      [660, 540],
    ],
    waves: [
      [{ k: 'den', loai: 'u_hon', n: 6, realm: 1, stage: 2 }],
      [
        { k: 'da', n: 5, realm: 1, stage: 2 },
        { k: 'da', loai: 'ngo_cong', n: 2, realm: 1, stage: 2 },
      ],
      [
        { k: 'truc', loai: 'tuyet_vien', n: 3, realm: 1, stage: 3 },
        { k: 'den', loai: 'u_hon', n: 3, realm: 1, stage: 3 },
      ],
    ],
    boss: { k: 'da', loai: 'bang_tinh_thu_ve', n: 1, realm: 1, stage: 3 },
    bossHint: 'Tránh vòng băng khi nó đập sàn',
    reward: [4, 6],
  },
  bc_kiem_trung: {
    id: 'bc_kiem_trung',
    name: 'Tuyết Vực Kiếm Trủng',
    zone: 'bc_kiem_trung',
    from: 'bt_lam',
    region: 'tuyet',
    band: [1, 4],
    timeSec: 240,
    spawnPts: [
      [200, 330],
      [760, 330],
      [480, 170],
      [300, 520],
      [660, 520],
    ],
    steles: {
      loai: 'kiem_bia',
      realm: 1,
      stage: 4,
      at: [
        [330, 240],
        [630, 240],
        [330, 440],
        [630, 440],
      ],
    },
    waves: [
      [{ k: 'da', loai: 'kiem_hon', n: 5, realm: 1, stage: 3 }],
      [
        { k: 'da', loai: 'kiem_hon', n: 4, realm: 1, stage: 3 },
        { k: 'den', loai: 'u_hon', n: 3, realm: 1, stage: 3 },
      ],
      [{ k: 'da', loai: 'kiem_hon', n: 7, realm: 1, stage: 4 }],
      [
        { k: 'da', loai: 'kiem_hon', n: 5, realm: 1, stage: 4 },
        { k: 'truc', loai: 'tuyet_vien', n: 2, realm: 1, stage: 4 },
      ],
    ],
    boss: { k: 'da', loai: 'kiem_hon_co', n: 1, realm: 1, stage: 4 },
    bossAt: [480, 322],
    bossHint: 'Kiếm phóng theo vạch đỏ, bước ra khỏi vạch',
    reward: [5, 7],
  },
  ...SECRETS_MOI,
  ...SECRETS_HOA_THAN,
};

/** Giây nghỉ giữa hai đợt */
export const SECRET_WAVE_GAP = 2;
/** Quái trong bí cảnh cho tu vi gấp bấy nhiêu, không rơi lẻ */
export const SECRET_EXP_MUL = 1.5;
/** Tinh anh rơi Bí cảnh lệnh với tỉ lệ này, trùm chắc 1 */
export const LENH_ELITE_RATE = 0.2;
/** Mở rương xong bao lâu thì tự đưa ra */
export const SECRET_EXIT_SEC = 4;
/** Thủ Vệ đập sàn: bán kính vòng báo, giây báo trước, giây nghỉ giữa hai lần */
export const GUARD_SLAM_R = 110;
export const GUARD_SLAM_WARN = 1.1;
export const GUARD_SLAM_EVERY = 3.8;
/** Đứng ngoài tầm đập thì băng trồi dưới chân: bán kính, giây báo trước, số chỗ (thường, nửa máu sau) */
export const GUARD_SPIKE = { r: 38, warn: 0.9, so: [2, 3], cach: 0.45, dmg: 2.2 };
/** Kiếm Hồn cổ phóng kiếm theo hàng: dài, nửa bề rộng vạch, giây báo trước, giây nghỉ; dưới nửa máu phóng ba hàng tỏa */
export const LORD_VOLLEY_LEN = 560;
export const LORD_VOLLEY_HALF_W = 24;
export const LORD_VOLLEY_WARN = 1;
export const LORD_VOLLEY_EVERY = 3.2;
export const LORD_VOLLEY_SPREAD = 0.42;
