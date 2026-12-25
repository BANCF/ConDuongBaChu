// Thần thông của hai mươi công pháp Địa, Thiên, Linh cấp (T56 đợt 2b, docs/78). Chỉ dữ liệu.
import type { PowerDef } from './than-thong';

export const CAO_POWERS: Record<string, PowerDef> = {
  // ===== Địa cấp =====
  ngoc_lo: {
    n: 'Sương Hoa Mãn Địa',
    when: 'nhip',
    cd: 5,
    v: 1.55,
    d: 'Có quái gần thì cứ 5 giây ba đóa băng hoa lớn nở dưới chân chúng rồi vỡ, mỗi đóa {v} công.',
  },
  bach_luyen: {
    n: 'Kiếm Trận Hộ Pháp',
    when: 'ket',
    cd: 5.5,
    v: 3.4,
    d: 'Đòn kết dựng tám kim kiếm quanh mục tiêu rồi khép lại nghiền nát, gây {v} công.',
  },
  dia_mach_c: {
    n: 'Thạch Long Hộ Mạch',
    when: 'biDanh',
    cd: 10.5,
    v: 4.5,
    d: 'Bị đánh thì rồng đá trồi quanh người thành khiên rồi lao xuyên bầy quái, gây {v} công và choáng.',
  },
  u_lam: {
    n: 'Cổ Mộc Thức Tỉnh',
    when: 'ha',
    cd: 1.5,
    v: 2.2,
    d: 'Hạ quái thì gốc cổ mộc mọc lên từ xác, rễ quất quanh gây {v} công và trói quái gần.',
  },
  xich_sa: {
    n: 'Liệt Dương Tam Luân',
    when: 'danh',
    cd: 0,
    every: 7,
    v: 1.4,
    d: 'Cứ bảy đòn thường, ba vầng dương nối nhau ép xuống chỗ quái, tổng gây {v} công và thiêu đốt.',
  },
  dai_mac: {
    n: 'Sa Bạo Liên Thành',
    when: 'luot',
    cd: 6,
    v: 5,
    d: 'Lướt né gọi ba cơn bão cát nối thành hàng quét qua bầy, cuốn quái và gây {v} công.',
  },
  trieu_sinh: {
    n: 'Long Ngư Vọng Nguyệt',
    when: 'chieu',
    cd: 7.5,
    v: 4.6,
    d: 'Tung chiêu thì trăng mọc trên nước, rồng nước nhảy vòng cầu qua bầy, gây {v} công.',
  },
  loi_truong: {
    n: 'Lôi Vân Trướng',
    when: 'bao',
    cd: 4.5,
    v: 2.5,
    d: 'Bạo kích phủ màn mây sét lên cả vùng, chớp năm nhịp liên tiếp, tổng gây {v} công.',
  },

  // ===== Thiên cấp =====
  huyet_lien: {
    n: 'Huyết Liên Mãn Khai',
    when: 'ha',
    cd: 1.6,
    v: 2.7,
    d: 'Hạ quái thì huyết liên nở rộ gây {v} công quanh xác, cánh sen bay về hồi sinh lực.',
  },
  bang_phach: {
    n: 'Băng Quan Phong Ma',
    when: 'chieu',
    cd: 8,
    v: 5.8,
    d: 'Tung chiêu gọi băng quan đóng chặt con quái mạnh nhất rồi nổ tan, gây {v} công và đóng băng.',
  },
  dung_duong: {
    n: 'Dung Dương Trụy Địa',
    when: 'ket',
    cd: 6,
    v: 4.2,
    d: 'Đòn kết kéo vầng dung dương rơi xuống gây {v} công, để lại vũng lửa thiêu đốt.',
  },
  ngu_phong: {
    n: 'Thiên Phong Vũ Dực',
    when: 'luot',
    cd: 6.5,
    v: 6.2,
    d: 'Lướt né xòe đôi cánh gió sau lưng, bắn loạt lông gió xuyên bầy quái, tổng gây {v} công.',
  },
  loi_the: {
    n: 'Lôi Thân Phản Phệ',
    when: 'biDanh',
    cd: 11.5,
    v: 5.8,
    d: 'Bị đánh thì thân hóa lôi, giáng sét phản lại kẻ đánh rồi lan cả bầy, gây {v} công.',
  },
  kiem_tam: {
    n: 'Kiếm Tâm Thông Minh',
    when: 'danh',
    cd: 0,
    every: 6,
    v: 1.75,
    d: 'Cứ sáu đòn thường, một thanh cự kiếm hiện sau lưng chém ngang quét bầy, gây {v} công.',
  },
  nhat_nguyet: {
    n: 'Nhật Nguyệt Luân Chuyển',
    when: 'nhip',
    cd: 5.5,
    v: 4.1,
    d: 'Nhật và nguyệt xoay quanh người, thay phiên chiếu quang xuống bầy quái, gây {v} công.',
  },

  // ===== Linh cấp =====
  kien_moc: {
    n: 'Kiến Mộc Che Trời',
    when: 'biDanh',
    cd: 12,
    v: 6.8,
    d: 'Bị đánh thì cây trời dựng sau lưng tạo khiên, lá rơi hồi sinh lực và rễ trói gây {v} công.',
  },
  van_thuy: {
    n: 'Vạn Thủy Quy Khư',
    when: 'chieu',
    cd: 9.5,
    v: 7.6,
    d: 'Tung chiêu mở xoáy đen hút bầy quái vào tâm rồi phun thành cột sóng trời, gây {v} công.',
  },
  hau_tho_c: {
    n: 'Hậu Thổ Phong Thiên',
    when: 'ket',
    cd: 6.5,
    v: 5.2,
    d: 'Đòn kết dựng vòng núi nhốt kín bầy quái rồi sập xuống nghiền nát, gây {v} công và choáng.',
  },
  tinh_ha: {
    n: 'Quần Tinh Hộ Mệnh',
    when: 'nhip',
    cd: 6,
    v: 5.1,
    d: 'Bảy vì sao xoay quanh người, có quái gần liền lần lượt rơi xuống nổ tung, tổng gây {v} công.',
  },
  khai_thien: {
    n: 'Nhất Niệm Khai Thiên',
    when: 'chieu',
    cd: 12,
    v: 9.2,
    d: 'Tung chiêu làm trời tối sầm, một điểm sáng rạch ngang tách đôi trời đất, gây {v} công.',
  },
};
