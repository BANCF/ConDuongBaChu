// Bộ đòn cho bốn chúa vùng Tinh Không Cổ Chiến Trường (T97, docs/104): dùng đúng kiểu LordKit và các kiểu đòn đã có ở chua-vung.ts.
// Luật riêng và chặng ba của từng chúa ghi kèm trong LORDS_HOA_THAN_SPEC và docs/104 mục "Cần Claude làm thêm", chưa sửa bộ máy.
import type { LordKit } from './chua-vung';

export type ChuaHoaThanId = 'kiem_chu' | 'ham_linh' | 'cot_hon' | 'mon_tuong';

/** Bộ đòn ghép thẳng vào LORDS ở src/data/chua-vung.ts; chỉ dùng các LordMove bộ máy đã hỗ trợ, mỗi chúa 5 tới 6 đòn. */
export const LORDS_HOA_THAN: Record<ChuaHoaThanId, LordKit> = {
  kiem_chu: {
    el: 'kim',
    c: '#e8d090',
    moves: ['lao', 'quet', 'tu', 'xoay', 'dam'],
    every: 1.35,
    gian: 'kiếm chôn khắp đồng rung lên',
  },
  ham_linh: {
    el: 'thuy',
    c: '#78d0ff',
    moves: ['giat', 'luoi', 'sao', 'xoay', 'dam', 'theo'],
    every: 0.95,
    gian: 'sương sao cuộn sóng một bên',
  },
  cot_hon: {
    el: 'tho',
    c: '#ebe0c0',
    moves: ['dam', 'gom', 'hoa', 'tu', 'dam'],
    every: 1.35,
    gian: 'nhịp tim dưới núi đập gấp',
  },
  mon_tuong: {
    el: 'loi',
    c: '#c0a0ff',
    moves: ['luoi', 'sao', 'giat', 'xoay', 'dam', 'luoi'],
    every: 1.15,
    gian: 'hai nửa cổng trời bùng sét',
  },
};

export interface ChuaChang {
  /** Ngưỡng sinh lực bắt đầu chặng này (1 là mở trận, 0.55 là dưới 55% máu, 0.28 là dưới 28% máu) */
  tuHp: number;
  cau: string;
  moTa: string;
}

export interface ChuaLuatRieng {
  /** Mã cơ chế mới cần thêm vào src/core/chua-vung.ts */
  ma: 'thu_kiem' | 'song_de' | 'nhip_tim' | 'set_cua';
  ten: string;
  /** Thời gian báo trước tối thiểu, giây (theo luật chúa vùng >= 0.85s) */
  baoGiay: number;
  luat: string;
  chang: readonly ChuaChang[];
}

/** Thiết kế chi tiết chặng và luật riêng của bốn chúa vùng để nối bộ máy ở đợt sau (không đụng kiểu LordKit). */
export const LORDS_HOA_THAN_SPEC: Record<ChuaHoaThanId, ChuaLuatRieng> = {
  kiem_chu: {
    ma: 'thu_kiem',
    ten: 'Thu kiếm chôn',
    baoGiay: 0.95,
    luat: 'Mỗi đòn lao hoặc quét cắm một thanh kiếm gãy xuống đất; đủ ba thanh nó kéo ngược cả ba về thân theo vạch đỏ.',
    chang: [
      {
        tuHp: 1,
        cau: 'Vòng kiếm khí trên cổ khẽ ngân.',
        moTa: 'Đánh năm đòn cơ bản, cắm tối đa ba thanh kiếm quanh sân rồi thu về một lượt.',
      },
      {
        tuHp: 0.5,
        cau: 'Kiếm chôn khắp đồng rung lên.',
        moTa: 'Cắm năm thanh kiếm hình quạt, thu về hai nhịp nối tiếp và giảm nghỉ giữa đòn.',
      },
    ],
  },
  ham_linh: {
    ma: 'song_de',
    ten: 'Sóng đè một phía',
    baoGiay: 1.0,
    luat: 'Bánh lái xoay mạnh khiến sóng sương sao tràn từ một mép sân sang mép kia, đẩy lùi người đứng ngoài khe trống.',
    chang: [
      {
        tuHp: 1,
        cau: 'Bánh lái soái hạm bắt đầu quay.',
        moTa: 'Sóng đè ngang sân theo một chiều cố định, chừa hai khe rộng để lách qua.',
      },
      {
        tuHp: 0.55,
        cau: 'Sương sao cuộn sóng một bên.',
        moTa: 'Sóng đổi chiều sau mỗi lượt và kèm hàng sao rơi đuổi theo hướng chạy.',
      },
      {
        tuHp: 0.25,
        cau: 'Mũi tàu nghiêng hẳn xuống vực sương.',
        moTa: 'Hai đợt sóng nối nhau ngược chiều, khe hở lệch bên buộc người chơi đổi chân.',
      },
    ],
  },
  cot_hon: {
    ma: 'nhip_tim',
    ten: 'Nhịp tim cự cốt',
    baoGiay: 0.95,
    luat: 'Đất rung đều theo nhịp tim cổ; cứ mỗi ba nhịp tim thì nổ sóng chấn động khắp sân, chừa một vành an toàn quanh thân.',
    chang: [
      {
        tuHp: 1,
        cau: 'Tiếng tim đập chậm vang lên từ lòng đá.',
        moTa: 'Mỗi sáu giây một nhịp tim, tới nhịp thứ ba thì nổ vòng ngoài, đứng sát thân là thoát.',
      },
      {
        tuHp: 0.5,
        cau: 'Nhịp tim dưới núi đập gấp.',
        moTa: 'Nhịp tim rút xuống bốn giây, luân phiên nổ vòng ngoài rồi nổ lõi giữa ở lượt sau.',
      },
    ],
  },
  mon_tuong: {
    ma: 'set_cua',
    ten: 'Sét giữ cửa trời',
    baoGiay: 0.9,
    luat: 'Hai nửa cánh cổng sau lưng dựng thành hai cột sét chia đôi sân; vạch sét nối giữa hai cột chặn đường đi ngang.',
    chang: [
      {
        tuHp: 1,
        cau: 'Hai nửa cánh cổng đá chậm rãi mở ra.',
        moTa: 'Dựng vạch sét dọc giữa sân trong năm giây rồi tắt, kết hợp lưới sét và sao kiếp.',
      },
      {
        tuHp: 0.6,
        cau: 'Hai nửa cổng trời bùng sét.',
        moTa: 'Cổng xoay góc bốn mươi lăm độ sau mỗi lượt đòn, đổi hướng vạch sét chắn sân.',
      },
      {
        tuHp: 0.3,
        cau: 'Chốt khóa giữa ngực nứt sáng trắng xóa.',
        moTa: 'Hai cánh cổng khép dần thu hẹp khoảng đứng ở giữa, dồn chuỗi lưới và giậm sét nhanh.',
      },
    ],
  },
};
