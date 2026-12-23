// Dữ liệu bí cảnh (T28, docs/32): cửa ở khu nào, giờ đếm, các đợt quái, trùm cuối, phần thưởng.
import type { FoeKind, RegionId, ZoneId } from '../types';

export interface SecretSpawn {
  k: FoeKind;
  loai?: string;
  n: number;
  realm: number;
  stage: number;
}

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
  boss: SecretSpawn;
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
        { k: 'da', loai: 'ngo_cong', n: 3, realm: 1, stage: 2 },
      ],
      [
        { k: 'truc', loai: 'tuyet_vien', n: 3, realm: 1, stage: 3 },
        { k: 'den', loai: 'u_hon', n: 4, realm: 1, stage: 3 },
      ],
    ],
    boss: { k: 'da', loai: 'bang_tinh_thu_ve', n: 1, realm: 1, stage: 3 },
    reward: [4, 6],
  },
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
export const GUARD_SLAM_EVERY = 5;
