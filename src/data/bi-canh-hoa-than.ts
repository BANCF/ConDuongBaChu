// Bốn bí cảnh Tinh Không Cổ Chiến Trường (T97, docs/104): mỗi đại cảnh giới Hóa Thần, Luyện Hư, Hợp Thể, Độ Kiếp một bí cảnh.
// Đã gộp SECRETS_HOA_THAN vào SECRETS (bi-canh.ts) và QUAI_BI_CANH_HOA_THAN vào QUAI (quai.ts).
import type { QuaiSpec, RegionId } from '../types';
import type { SecretDef } from './bi-canh';

/** Mã vùng Tinh Không Cổ Chiến Trường. */
const VUNG_SAO: RegionId = 'sao';

export type BiCanhHoaThanId = 'bc_kiem_lo' | 'bc_tinh_ngan' | 'bc_tuy_cung' | 'bc_kiep_dai';

/** Luật lạ riêng của bốn bí cảnh mới (khác hẳn sáu luật cũ ở bi-canh-luat.ts), nối vào SecretRule và bi-canh-luat-hoa-than.ts. */
export type SecretRuleHoaThan =
  /** Đoạn Kiếm Tàn Lô: cực từ giữa sân đảo chiều kéo và đẩy mỗi `doi` giây; hất địch vào mép lò nóng thì vỡ giáp thêm `voGiap` */
  | {
      k: 'nam_cham';
      tam: [number, number];
      doi: number;
      bao: number;
      luc: number;
      loNong: [number, number, number][];
      voGiap: number;
    }
  /** Tinh Vụ Trầm Khoang: boong nghiêng mỗi `moi` giây đẩy tất cả theo một hướng; đứng trong tầm `bam` của cọc xích thì không trượt */
  | { k: 'nghieng_khoang'; moi: number; bao: number; keo: number; luc: number; coc: [number, number][]; bam: number }
  /** Cự Tủy Hàn Cung: chỉ một đèn tủy sáng trong `giu` giây rồi đổi trụ; đứng ngoài vòng `am` tích lạnh làm chậm và giảm hồi linh lực */
  | { k: 'den_tuy'; den: [number, number][]; giu: number; bao: number; am: number; chamMoiTang: number }
  /** Đoạn Môn Kiếp Cảnh: các điểm sét nổ lặp lại sau `lap` giây thành dư ảnh; phá trụ thu lôi ở `tru` sẽ xóa hết dư ảnh đang tích */
  | { k: 'du_anh_loi'; lap: number; bao: number; dau: number; tru: [number, number][]; hoiTru: number };

export const SECRETS_HOA_THAN_LUAT: Record<BiCanhHoaThanId, SecretRuleHoaThan> = {
  bc_kiem_lo: {
    k: 'nam_cham',
    tam: [480, 340],
    doi: 12,
    bao: 1.5,
    luc: 95,
    loNong: [
      [210, 220, 48],
      [750, 220, 48],
      [210, 480, 48],
      [750, 480, 48],
    ],
    voGiap: 0.35,
  },
  bc_tinh_ngan: {
    k: 'nghieng_khoang',
    moi: 15,
    bao: 2,
    keo: 5,
    luc: 130,
    coc: [
      [300, 260],
      [660, 260],
      [300, 440],
      [660, 440],
    ],
    bam: 44,
  },
  bc_tuy_cung: {
    k: 'den_tuy',
    den: [
      [480, 210],
      [270, 440],
      [690, 440],
    ],
    giu: 14,
    bao: 2.5,
    am: 135,
    chamMoiTang: 0.08,
  },
  bc_kiep_dai: {
    k: 'du_anh_loi',
    lap: 10,
    bao: 1.1,
    dau: 0.16,
    tru: [
      [240, 230],
      [720, 230],
      [480, 500],
    ],
    hoiTru: 22,
  },
};

/** Bốn bí cảnh mới theo đúng khuôn SecretDef, mỗi nơi ba tầng, luật riêng và trùm cuối. */
export const SECRETS_HOA_THAN: Record<BiCanhHoaThanId, SecretDef> = {
  bc_kiem_lo: {
    id: 'bc_kiem_lo',
    name: 'Đoạn Kiếm Tàn Lô',
    zone: 'bc_kiem_lo',
    from: 'ct_giap',
    region: VUNG_SAO,
    band: [5, 3],
    timeSec: 270,
    spawnPts: [
      [240, 290],
      [720, 290],
      [200, 440],
      [760, 440],
      [480, 180],
      [320, 540],
      [640, 540],
    ],
    waves: [
      [
        { k: 'da', loai: 'tan_kiem', n: 4, realm: 5, stage: 2 },
        { k: 'den', loai: 'tinh_thu', n: 3, realm: 5, stage: 2 },
      ],
      [
        { k: 'truc', loai: 'toai_giap', n: 3, realm: 5, stage: 3 },
        { k: 'da', loai: 'tan_kiem', n: 4, realm: 5, stage: 3 },
      ],
      [
        { k: 'truc', loai: 'toai_giap', n: 3, realm: 5, stage: 4 },
        { k: 'den', loai: 'tinh_thu', n: 3, realm: 5, stage: 4 },
        { k: 'da', loai: 'tan_kiem', n: 3, realm: 5, stage: 4 },
      ],
    ],
    boss: { k: 'truc', loai: 'lo_kiem_linh', n: 1, realm: 5, stage: 4 },
    bossAt: [480, 320],
    bossHint: 'Cực lò đổi chiều kéo đẩy, dụ nó vào mép lò nóng',
    luat: SECRETS_HOA_THAN_LUAT.bc_kiem_lo,
    reward: [6, 9],
  },
  bc_tinh_ngan: {
    id: 'bc_tinh_ngan',
    name: 'Tinh Vụ Trầm Khoang',
    zone: 'bc_tinh_ngan',
    from: 'ct_ham',
    region: VUNG_SAO,
    band: [6, 3],
    timeSec: 270,
    spawnPts: [
      [230, 310],
      [730, 310],
      [340, 210],
      [620, 210],
      [280, 490],
      [680, 490],
    ],
    waves: [
      [
        { k: 'da', loai: 'tinh_ngu', n: 5, realm: 6, stage: 2 },
        { k: 'den', loai: 'ham_dang', n: 2, realm: 6, stage: 2 },
      ],
      [
        { k: 'truc', loai: 'tram_thu', n: 3, realm: 6, stage: 3 },
        { k: 'den', loai: 'ham_dang', n: 4, realm: 6, stage: 3 },
      ],
      [
        { k: 'truc', loai: 'tram_thu', n: 4, realm: 6, stage: 4 },
        { k: 'da', loai: 'tinh_ngu', n: 4, realm: 6, stage: 4 },
        { k: 'den', loai: 'ham_dang', n: 2, realm: 6, stage: 4 },
      ],
    ],
    boss: { k: 'den', loai: 'khoang_chu', n: 1, realm: 6, stage: 4 },
    bossAt: [480, 310],
    bossHint: 'Boong nghiêng thì bám cọc xích, tránh móc xích kéo',
    luat: SECRETS_HOA_THAN_LUAT.bc_tinh_ngan,
    reward: [8, 11],
  },
  bc_tuy_cung: {
    id: 'bc_tuy_cung',
    name: 'Cự Tủy Hàn Cung',
    zone: 'bc_tuy_cung',
    from: 'ct_cot',
    region: VUNG_SAO,
    band: [7, 3],
    timeSec: 300,
    spawnPts: [
      [220, 300],
      [740, 300],
      [480, 180],
      [250, 470],
      [710, 470],
      [480, 520],
    ],
    waves: [
      [
        { k: 'da', loai: 'cot_ung', n: 4, realm: 7, stage: 2 },
        { k: 'den', loai: 'tuy_hoa', n: 4, realm: 7, stage: 2 },
      ],
      [
        { k: 'truc', loai: 'cot_ve', n: 3, realm: 7, stage: 3 },
        { k: 'den', loai: 'tuy_hoa', n: 4, realm: 7, stage: 3 },
      ],
      [
        { k: 'truc', loai: 'cot_ve', n: 4, realm: 7, stage: 4 },
        { k: 'da', loai: 'cot_ung', n: 4, realm: 7, stage: 4 },
        { k: 'den', loai: 'tuy_hoa', n: 3, realm: 7, stage: 4 },
      ],
    ],
    boss: { k: 'truc', loai: 'han_tuy_vuong', n: 1, realm: 7, stage: 4 },
    bossAt: [480, 330],
    bossHint: 'Đi theo ngọn đèn tủy đang sáng để tránh lạnh tủy',
    luat: SECRETS_HOA_THAN_LUAT.bc_tuy_cung,
    reward: [10, 14],
  },
  bc_kiep_dai: {
    id: 'bc_kiep_dai',
    name: 'Đoạn Môn Kiếp Cảnh',
    zone: 'bc_kiep_dai',
    from: 'ct_mon',
    region: VUNG_SAO,
    band: [8, 3],
    timeSec: 300,
    spawnPts: [
      [210, 280],
      [750, 280],
      [480, 170],
      [220, 480],
      [740, 480],
      [480, 530],
    ],
    waves: [
      [
        { k: 'den', loai: 'kiep_diep', n: 5, realm: 8, stage: 2 },
        { k: 'da', loai: 'thien_khao', n: 3, realm: 8, stage: 2 },
      ],
      [
        { k: 'truc', loai: 'mon_khoi', n: 3, realm: 8, stage: 3 },
        { k: 'da', loai: 'thien_khao', n: 4, realm: 8, stage: 3 },
      ],
      [
        { k: 'truc', loai: 'mon_khoi', n: 4, realm: 8, stage: 4 },
        { k: 'den', loai: 'kiep_diep', n: 4, realm: 8, stage: 4 },
        { k: 'da', loai: 'thien_khao', n: 3, realm: 8, stage: 4 },
      ],
    ],
    boss: { k: 'den', loai: 'kiep_anh_chu', n: 1, realm: 8, stage: 4 },
    bossAt: [480, 300],
    bossHint: 'Sét cũ lặp lại sau 10 giây, phá trụ thu lôi để xóa',
    luat: SECRETS_HOA_THAN_LUAT.bc_kiep_dai,
    reward: [12, 16],
  },
};

/** Bốn trùm cuối của bốn bí cảnh mới; tạm mượn sprite gần dáng nhất, đã gộp vào QUAI ở src/data/quai.ts. */
export const QUAI_BI_CANH_HOA_THAN: Record<string, QuaiSpec> = {
  lo_kiem_linh: {
    name: 'Xích Lô Kiếm Khôi',
    sprite: 'khoi_loi',
    base: 'truc',
    hpMul: 34,
    atMul: 3.4,
    spMul: 0.85,
    r: 18,
    tv: 12,
    countAs: 'lo_kiem_linh',
    shadowS: 1.7,
    headH: 88,
    elite: true,
    tint: '#ff9c6e',
    scale: 1.55,
  },
  khoang_chu: {
    name: 'Trầm Khoang Cơ Tướng',
    sprite: 'ngoc_tuong',
    base: 'den',
    hpMul: 38,
    atMul: 3.7,
    spMul: 0.9,
    r: 19,
    tv: 13,
    countAs: 'khoang_chu',
    shadowS: 1.8,
    headH: 98,
    elite: true,
    tint: '#6ec8f0',
    scale: 1.05,
  },
  han_tuy_vuong: {
    name: 'Hàn Tủy Cốt Mẫu',
    sprite: 'atula',
    base: 'truc',
    hpMul: 42,
    atMul: 4.1,
    spMul: 0.9,
    r: 20,
    tv: 14,
    countAs: 'han_tuy_vuong',
    shadowS: 1.95,
    headH: 96,
    elite: true,
    khungB: true,
    tint: '#9cefd4',
    scale: 1.1,
  },
  kiep_anh_chu: {
    name: 'Kiếp Ảnh Thiên Vệ',
    sprite: 'nga_mau',
    base: 'den',
    hpMul: 48,
    atMul: 4.6,
    spMul: 0.95,
    r: 21,
    tv: 16,
    countAs: 'kiep_anh_chu',
    shadowS: 2,
    headH: 106,
    elite: true,
    tint: '#c48cff',
    scale: 1.08,
  },
};
