// Hai mươi việc thuê lặp lại được cho bốn khu Tinh Không Cổ Chiến Trường (T97, docs/104): Hóa Thần tới Độ Kiếp, mỗi khu năm việc.
// Dùng đúng loại việc `ViecLoai` ('ha' | 'nop' | 'bi' | 'trum') của hệ việc tông môn cạnh Hoàng Kim Bảng (tong-mon.ts) để đổi thẳng sang MonViec hoặc treo bảng việc mỗi ngày.
import type { ZoneId } from '../types';
import type { ViecLoai } from './tong-mon';

export interface ViecThueDef {
  id: string;
  ten: string;
  /** Khu làm việc trong Tinh Không Cổ Chiến Trường */
  khu: ZoneId;
  /** Đại cảnh giới mở việc: 5 Hóa Thần, 6 Luyện Hư, 7 Hợp Thể, 8 Độ Kiếp */
  realm: 5 | 6 | 7 | 8;
  /** Mã nhân vật treo việc (trong NGUOI_TINH_KHONG) */
  giao: string;
  /** Loại mục tiêu khớp trực tiếp ViecLoai của tong-mon.ts */
  k: ViecLoai;
  /** Mã loài ('ha', 'trum'), mã tạp vật trong TAP_VAT ('nop'), hoặc mã bí cảnh ('bi') */
  la: string;
  /** Số lượng cần đạt */
  n: number;
  /** Một câu ngắn của người treo việc */
  loi: string;
  thuong: {
    exp: number;
    coin: number;
    cong: number;
    dan?: Record<string, number>;
  };
}

/** Số việc thuê gợi ý treo cùng lúc mỗi ngày ở bảng Tàn Tinh Trạm */
export const VIEC_THUE_MOI_NGAY = 4;

export const VIEC_THUE_HOA_THAN: readonly ViecThueDef[] = [
  // ===== Táng Giáp Nguyên (ct_giap, Hóa Thần) =====
  {
    id: 'vt01',
    ten: 'Dọn giáp rỗng ven trạm',
    khu: 'ct_giap',
    realm: 5,
    giao: 'cohoaichu',
    k: 'ha',
    la: 'toai_giap',
    n: 16,
    loi: 'Bọn Toái Giáp Khôi lại dạt sát cửa trạm, đêm đi tuần va trúng kêu leng keng mất ngủ.',
    thuong: { exp: 2200, coin: 850, cong: 40 },
  },
  {
    id: 'vt02',
    ten: 'Đuổi chuột giữ kho đinh',
    khu: 'ct_giap',
    realm: 5,
    giao: 'bangchuson',
    k: 'ha',
    la: 'tinh_thu',
    n: 18,
    loi: 'Thực Thiết Tinh Thử mới sinh thêm một lứa, dọn bớt trước khi chúng mò vào gặm cửa lò.',
    thuong: { exp: 2300, coin: 900, cong: 42 },
  },
  {
    id: 'vt03',
    ten: 'Thu mua mảnh cổ giáp',
    khu: 'ct_giap',
    realm: 5,
    giao: 'tavanloi',
    k: 'nop',
    la: 'co_giap',
    n: 8,
    loi: 'Khách dưới bốn đại lục chuộng đồng cổ lắm, gom đủ tám mảnh cổ giáp ta trả hậu hĩnh.',
    thuong: { exp: 1900, coin: 950, cong: 35, dan: { hoi_xuan: 2 } },
  },
  {
    id: 'vt04',
    ten: 'Tiếp chiêu Đoạn Nhẫn',
    khu: 'ct_giap',
    realm: 5,
    giao: 'khauthatkiem',
    k: 'trum',
    la: 'kiem_chu',
    n: 1,
    loi: 'Đoạn Nhẫn Kiếm Chủ lại nổi kiếm khí giữa đồng, cần tay cứng ra tiếp vài chiêu cho nó nguội.',
    thuong: { exp: 3600, coin: 1400, cong: 70, dan: { thanh_linh: 2 } },
  },
  {
    id: 'vt05',
    ten: 'Dập lửa Tàn Lô',
    khu: 'ct_giap',
    realm: 5,
    giao: 'bangchuson',
    k: 'bi',
    la: 'bc_kiem_lo',
    n: 1,
    loi: 'Đoạn Kiếm Tàn Lô dưới đồng bằng nóng rực từ sáng, xuống dẹp một lượt cho bớt tro bay.',
    thuong: { exp: 4000, coin: 1500, cong: 75, dan: { tu_linh: 1 } },
  },

  // ===== Trầm Hạm Hải (ct_ham, Luyện Hư) =====
  {
    id: 'vt06',
    ten: 'Dẹp đàn cá húc mạn',
    khu: 'ct_ham',
    realm: 6,
    giao: 'nghiemtu',
    k: 'ha',
    la: 'tinh_ngu',
    n: 18,
    loi: 'Đàn Vụ Hải Tinh Ngư quấy quanh cầu xích suốt sáng, đuổi bớt cho thợ đo sương đi làm.',
    thuong: { exp: 4800, coin: 1400, cong: 50 },
  },
  {
    id: 'vt07',
    ten: 'Quét cầu xích sương sao',
    khu: 'ct_ham',
    realm: 6,
    giao: 'cohoaichu',
    k: 'ha',
    la: 'tram_thu',
    n: 16,
    loi: 'Bọn Cổ Hạm Khô Thủy kéo neo lê ngang cầu gỗ, chậm nhưng vướng đường lắm.',
    thuong: { exp: 5000, coin: 1450, cong: 52 },
  },
  {
    id: 'vt08',
    ten: 'Gom vảy sao pha mực',
    khu: 'ct_ham',
    realm: 6,
    giao: 'tavanloi',
    k: 'nop',
    la: 'vay',
    n: 8,
    loi: 'Vảy yêu từ biển sương nghiền ra pha mực sáng rất đắt hàng, nộp đủ tám mảnh là có tiền ngay.',
    thuong: { exp: 4200, coin: 1550, cong: 45, dan: { tat_phong: 2 } },
  },
  {
    id: 'vt09',
    ten: 'Trấn sóng Trầm Uyên',
    khu: 'ct_ham',
    realm: 6,
    giao: 'nghiemtu',
    k: 'trum',
    la: 'ham_linh',
    n: 1,
    loi: 'Trầm Uyên Hạm Linh lại xoay bánh lái làm sương cuộn mù mịt, ra ghìm nó lại một trận.',
    thuong: { exp: 7800, coin: 2300, cong: 85, dan: { hoi_xuan: 3 } },
  },
  {
    id: 'vt10',
    ten: 'Khảo sát Trầm Khoang',
    khu: 'ct_ham',
    realm: 6,
    giao: 'thamdieu',
    k: 'bi',
    la: 'bc_tinh_ngan',
    n: 1,
    loi: 'Tinh Vụ Trầm Khoang mở cửa lại rồi, vào dọn sạch một lượt rồi báo ta ghi tiếp vào sổ hạm.',
    thuong: { exp: 8600, coin: 2500, cong: 90, dan: { tu_linh: 1 } },
  },

  // ===== Cự Cốt Lĩnh (ct_cot, Hợp Thể) =====
  {
    id: 'vt11',
    ten: 'Đuổi ưng khỏi bãi thuốc',
    khu: 'ct_cot',
    realm: 7,
    giao: 'phothanhcot',
    k: 'ha',
    la: 'cot_ung',
    n: 18,
    loi: 'Lũ Thực Tủy Cốt Ưng sà xuống mổ hỏng mấy khóm cỏ thuốc ta mới ươm dưới khe xương.',
    thuong: { exp: 10500, coin: 2200, cong: 60 },
  },
  {
    id: 'vt12',
    ten: 'Mở đường dốc xương sườn',
    khu: 'ct_cot',
    realm: 7,
    giao: 'cohoaichu',
    k: 'ha',
    la: 'cot_ve',
    n: 16,
    loi: 'Cự Cốt Thạch Bộc đứng chắn kín đoạn dốc giữa lĩnh, cần người đẩy bớt cho thông đường.',
    thuong: { exp: 11000, coin: 2300, cong: 65 },
  },
  {
    id: 'vt13',
    ten: 'Thu tàn hồn thạch',
    khu: 'ct_cot',
    realm: 7,
    giao: 'thamdieu',
    k: 'nop',
    la: 'tan_hon',
    n: 8,
    loi: 'Tàn hồn thạch từ lửa tủy giữ hơi lạnh rất đều, nộp tám viên để ta lót hòm bảo quản sổ cổ.',
    thuong: { exp: 9200, coin: 2450, cong: 55, dan: { thach_phu: 2 } },
  },
  {
    id: 'vt14',
    ten: 'An định Cự Cốt Đạo Hồn',
    khu: 'ct_cot',
    realm: 7,
    giao: 'phothanhcot',
    k: 'trum',
    la: 'cot_hon',
    n: 1,
    loi: 'Đêm qua dãy xương lại khẽ rung một nhịp, lên đỉnh gặp Cự Cốt Đạo Hồn trấn an nó hộ ta.',
    thuong: { exp: 17000, coin: 3600, cong: 100, dan: { thanh_linh: 2, thach_phu: 1 } },
  },
  {
    id: 'vt15',
    ten: 'Giữ đèn Hàn Cung',
    khu: 'ct_cot',
    realm: 7,
    giao: 'phothanhcot',
    k: 'bi',
    la: 'bc_tuy_cung',
    n: 1,
    loi: 'Khí lạnh từ Cự Tủy Hàn Cung tràn ra ngoài mạnh quá, vào dẹp trùm để hơi lạnh dịu bớt.',
    thuong: { exp: 19000, coin: 3900, cong: 110, dan: { tu_linh: 2 } },
  },

  // ===== Đoạn Thiên Môn (ct_mon, Độ Kiếp) =====
  {
    id: 'vt16',
    ten: 'Dọn lối thắp hải đăng',
    khu: 'ct_mon',
    realm: 8,
    giao: 'chutieu',
    k: 'ha',
    la: 'thien_khao',
    n: 18,
    loi: 'Bọn Đoạn Môn Lôi Khuyển cứ nhảy ra cắn đèn hiệu ngoài rìa cửa, dọn hộ em một lượt với!',
    thuong: { exp: 23000, coin: 3400, cong: 75 },
  },
  {
    id: 'vt17',
    ten: 'Đập đá cổng chống sạt',
    khu: 'ct_mon',
    realm: 8,
    giao: 'bangchuson',
    k: 'ha',
    la: 'mon_khoi',
    n: 16,
    loi: 'Toái Môn Lôi Vệ tụ đông làm đá vụn lăn sát lối vào, ra gõ tan đám đá biết đi ấy đi.',
    thuong: { exp: 24000, coin: 3500, cong: 78 },
  },
  {
    id: 'vt18',
    ten: 'Thu linh khoáng nhiễm sét',
    khu: 'ct_mon',
    realm: 8,
    giao: 'tavanloi',
    k: 'nop',
    la: 'khoang',
    n: 8,
    loi: 'Linh khoáng nhặt quanh Đoạn Thiên Môn rèn khí cực tốt, có tám viên thì mang về quầy ta.',
    thuong: { exp: 20000, coin: 3700, cong: 65, dan: { bao_linh: 2 } },
  },
  {
    id: 'vt19',
    ten: 'Thử chốt cửa trời',
    khu: 'ct_mon',
    realm: 8,
    giao: 'cohoaichu',
    k: 'trum',
    la: 'mon_tuong',
    n: 1,
    loi: 'Kiếp Lôi Môn Tướng định kỳ thử sức kẻ đi qua cửa trời, ai đủ bản lĩnh thì ra đối trận.',
    thuong: { exp: 36000, coin: 5400, cong: 125, dan: { bao_linh: 2, hoi_xuan: 3 } },
  },
  {
    id: 'vt20',
    ten: 'Gỡ vòng lặp Kiếp Cảnh',
    khu: 'ct_mon',
    realm: 8,
    giao: 'thamdieu',
    k: 'bi',
    la: 'bc_kiep_dai',
    n: 1,
    loi: 'Dư ảnh sét trong Đoạn Môn Kiếp Cảnh lại dày đặc rồi, vào phá trụ và hạ Kiếp Ảnh Thiên Vệ.',
    thuong: { exp: 40000, coin: 5800, cong: 135, dan: { tu_linh: 2, bao_linh: 1 } },
  },
];
