// Thần thông của công pháp (T33, docs/39): vận công pháp nào thì có thần thông đó, nhìn thấy được. Chỉ dữ liệu.

import { CAO_POWERS } from './than-thong-cao';
import { MON_POWERS } from './than-thong-mon';
import { TAN_POWERS } from './than-thong-tan';
import { POWERS_BO } from './bo';
import { TAN_POWERS_B } from './than-thong-tan-b';
import { TAN_POWERS_C } from './than-thong-tan-c';

/** Lúc thần thông chạy */
export type PowerWhen = 'danh' | 'ket' | 'bao' | 'ha' | 'biDanh' | 'luot' | 'chieu' | 'nhip';

export const POWER_WHEN: Record<PowerWhen, string> = {
  danh: 'Ra đòn thường',
  ket: 'Ra đòn kết',
  bao: 'Bạo kích',
  ha: 'Hạ quái',
  biDanh: 'Bị đánh trúng',
  luot: 'Lướt né',
  chieu: 'Tung chiêu',
  nhip: 'Tự vận chuyển',
};

export interface PowerDef {
  n: string;
  when: PowerWhen;
  /** giây chờ giữa hai lần chạy, 0 là lần nào cũng chạy */
  cd: number;
  /** với 'danh': cứ bấy nhiêu đòn thường thì chạy một lần */
  every?: number;
  /** độ mạnh tầng 1 ở ô chủ tu: phần lực công, hoặc phần sinh lực, linh lực tối đa như câu mô tả ghi */
  v: number;
  /** thần thông nạp khí về thân: không tốn linh lực, cạn khí vẫn chạy (T85) */
  nap?: 1;
  /** câu mô tả, {v} là độ mạnh hiện dạng phần trăm */
  d: string;
}

/** Mỗi tầng công pháp thần thông mạnh thêm phần này */
export const POWER_TIER = 0.08;
/** Chủ tu hợp linh căn: mạnh thêm */
export const POWER_FIT = 0.15;
/** Ô phụ tu: thần thông vẫn hiện đủ, chỉ còn phần lực này */
export const POWER_SIDE = 0.5;

export const POWERS: Record<string, PowerDef> = {
  // Hạ phẩm
  dan_khi: {
    n: 'Linh Khí Quy Thân',
    when: 'ha',
    cd: 0,
    v: 0.08,
    nap: 1,
    d: 'Hạ quái thì ba đốm linh khí bay về thân, hồi {v} linh lực.',
  },
  thiet_cot: {
    n: 'Thạch Khải Hộ Thân',
    when: 'biDanh',
    cd: 8,
    v: 0.08,
    d: 'Bị đánh thì đá quây quanh người thành khiên {v} sinh lực trong 5 giây.',
  },
  phong_anh: {
    n: 'Tàn Ảnh Phong Trảm',
    when: 'luot',
    cd: 2,
    v: 0.4,
    d: 'Lướt né để lại hai tàn ảnh, mỗi bóng tự chém một nhát {v} công.',
  },
  liet_hoa: {
    n: 'Hỏa Tinh Phụ Thể',
    when: 'danh',
    cd: 0,
    every: 4,
    v: 0.32,
    d: 'Cứ bốn đòn thường, một quả cầu lửa tự tìm quái và nổ {v} công.',
  },
  bich_ba: {
    n: 'Bích Ba Cuộn Trào',
    when: 'luot',
    cd: 3,
    v: 0.55,
    d: 'Lướt né thì sóng nước cuộn theo hướng lướt, đẩy quái, gây {v} công.',
  },
  tuyet_tam: {
    n: 'Hàn Vụ Phản Thân',
    when: 'biDanh',
    cd: 6,
    v: 0.9,
    d: 'Bị đánh thì hàn khí bung ra quanh người, gây {v} công và làm chậm 3 giây.',
  },
  // Trung phẩm
  thanh_moc: {
    n: 'Xuân Diệp Hồi Sinh',
    when: 'nhip',
    cd: 5,
    v: 0.03,
    d: 'Sinh lực dưới bảy phần thì cứ 5 giây lá xanh xoay quanh người, hồi {v} sinh lực.',
  },
  thuy_nguyet: {
    n: 'Thủy Nguyệt Liên Ba',
    when: 'chieu',
    cd: 4,
    v: 0.5,
    d: 'Tung chiêu thì trăng nước tỏa hai lớp sóng, mỗi lớp {v} công, hồi 8% linh lực.',
  },
  canh_kim: {
    n: 'Canh Kim Kiếm Khí',
    when: 'danh',
    cd: 0,
    every: 5,
    v: 0.6,
    d: 'Cứ năm đòn thường, một vầng kim nhận bay xuyên cả hàng quái, gây {v} công.',
  },
  xich_diem: {
    n: 'Xích Diễm Hỏa Liên',
    when: 'ket',
    cd: 2,
    v: 0.2,
    d: 'Đòn kết nở một vòng sen lửa quanh người, gây {v} công và đốt cháy 2 giây.',
  },
  loi_am: {
    n: 'Lôi Âm Liên Hoàn',
    when: 'bao',
    cd: 1,
    v: 0.35,
    d: 'Bạo kích thì sét giáng xuống rồi lan sang ba quái gần đó, mỗi con {v} công.',
  },
  truy_phong: {
    n: 'Truy Phong Tam Nhận',
    when: 'chieu',
    cd: 4,
    v: 0.7,
    d: 'Tung chiêu thì ba lưỡi gió xòe ra trước mặt, mỗi lưỡi xuyên quái gây {v} công.',
  },
  hau_tho: {
    n: 'Địa Long Phiên Thân',
    when: 'ket',
    cd: 3,
    v: 0.9,
    d: 'Đòn kết làm đất trồi một đường trước mặt, gây {v} công và choáng.',
  },
  han_tinh: {
    n: 'Hàn Tinh Trụy Địa',
    when: 'bao',
    cd: 1.5,
    v: 0.5,
    d: 'Bạo kích gọi một ngôi sao băng rơi trúng quái, nổ {v} công và làm chậm.',
  },
  // Thượng phẩm
  huyen_bang: {
    n: 'Huyền Băng Hộ Phiến',
    when: 'biDanh',
    cd: 7,
    v: 1.8,
    d: 'Ba mảnh băng bay quanh người. Bị đánh thì vỡ tung, gây {v} công và đóng băng quái gần.',
  },
  bach_ho: {
    n: 'Bạch Hổ Liệt Trảo',
    when: 'ket',
    cd: 4,
    v: 1.9,
    d: 'Đòn kết gọi bóng Bạch Hổ vồ tới trước, để lại ba vết vuốt gây {v} công.',
  },
  thuong_long: {
    n: 'Thương Long Xuất Đàm',
    when: 'chieu',
    cd: 5,
    v: 1.7,
    d: 'Tung chiêu gọi bóng Thương Long lướt thẳng tới trước, cuốn cả hàng quái, mỗi con chịu {v} công.',
  },
  chu_tuoc: {
    n: 'Chu Tước Hạ Phàm',
    when: 'bao',
    cd: 4,
    v: 1.5,
    d: 'Bạo kích thì bóng Chu Tước từ trời sà xuống con quái đó, cánh lửa quét quanh gây {v} công và thiêu đốt.',
  },
  huyen_vu: {
    n: 'Huyền Vũ Trấn Hải',
    when: 'biDanh',
    cd: 8,
    v: 1.6,
    d: 'Bị đánh thì mai Huyền Vũ chụp lên người thành khiên, sóng dội ra ba lớp, gây {v} công, đẩy lùi quái.',
  },
  kiem_y: {
    n: 'Kiếm Ý Tam Thanh',
    when: 'chieu',
    cd: 3,
    v: 0.8,
    d: 'Tung chiêu thì ba thanh kiếm ý hiện sau lưng rồi tự tìm quái, xuyên qua cả hàng, mỗi nhát {v} công.',
  },
  phan_thien: {
    n: 'Phần Thiên Hỏa Vũ',
    when: 'chieu',
    cd: 5,
    v: 0.6,
    d: 'Tung chiêu gọi bốn quả hỏa thạch rơi quanh mục tiêu, mỗi quả {v} công.',
  },
  van_moc: {
    n: 'Vạn Mộc Đằng La',
    when: 'nhip',
    cd: 5,
    v: 1.8,
    d: 'Cứ 5 giây, dây leo trồi lên trói ba quái gần nhất, gây {v} công và hút sinh lực.',
  },
  than_loi: {
    n: 'Thần Lôi Thiên Phạt',
    when: 'danh',
    cd: 0,
    every: 6,
    v: 0.42,
    d: 'Cứ sáu đòn thường, ba cột thần lôi đánh xuống mục tiêu và quái gần, mỗi cột {v} công.',
  },
  trong_thuy: {
    n: 'Trọng Thủy Quy Khư',
    when: 'chieu',
    cd: 8,
    v: 0.5,
    d: 'Tung chiêu mở xoáy nước giữa bầy, hút quái vào tâm, sáu nhịp mỗi nhịp {v} công.',
  },
  // Cực phẩm
  u_minh: {
    n: 'U Minh Dẫn Hồn',
    when: 'ha',
    cd: 0.6,
    v: 1.3,
    d: 'Hạ quái thì hồn hỏa bay sang con gần nhất, gây {v} công và mang sinh lực về.',
  },
  hon_nguyen: {
    n: 'Hỗn Nguyên Ngũ Châu',
    when: 'nhip',
    cd: 1.1,
    v: 0.95,
    d: 'Năm viên châu ngũ hành xoay quanh người, lần lượt bay vào quái gần, mỗi viên {v} công.',
  },
  // Huyền cấp (T36)
  cuu_han: {
    n: 'Cửu Hàn Phong Lộ',
    when: 'chieu',
    cd: 5,
    v: 3.2,
    d: 'Tung chiêu thì mặt đất đóng băng thành một đường dài, trụ băng trồi lên gây {v} công và làm chậm.',
  },
  thai_bach: {
    n: 'Vạn Nhận Triều Tâm',
    when: 'ket',
    cd: 4.5,
    v: 2.7,
    d: 'Đòn kết gọi chín thanh kim nhận vây quái thành vòng rồi cùng đâm vào giữa, gây {v} công.',
  },
  thai_hu: {
    n: 'Thái Hư Kiếm Luân',
    when: 'nhip',
    cd: 4,
    v: 2.6,
    d: 'Có quái gần thì cứ 4 giây, vầng kiếm lớn quay hai vòng quanh người, gây {v} công.',
  },
  thanh_de: {
    n: 'Thanh Đế Linh Thụ',
    when: 'biDanh',
    cd: 9,
    v: 2.8,
    d: 'Bị đánh thì linh thụ mọc lên, thành khiên, hồi sinh lực và trói quái gần gốc, gây {v} công.',
  },
  cuong_phong: {
    n: 'Cương Phong Long Quyển',
    when: 'luot',
    cd: 5,
    v: 4,
    d: 'Lướt né để lại một cơn lốc đuổi theo quái, hút chúng vào giữa, gây {v} công.',
  },
  da_du: {
    n: 'Bách Quỷ Dạ Hành',
    when: 'ha',
    cd: 1.2,
    v: 1.7,
    d: 'Hạ quái thì cổng u hồn mở ra, năm hồn hỏa bay đi tìm quái khác, mỗi hồn nửa của {v} công.',
  },
  viem_long: {
    n: 'Viêm Long Xuất Địa',
    when: 'danh',
    cd: 0,
    every: 7,
    v: 1.1,
    d: 'Cứ bảy đòn thường, rồng lửa cuộn từ đất lên ngay dưới quái, gây {v} công và thiêu đốt.',
  },
  van_nhac: {
    n: 'Vạn Nhạc Trấn Thân',
    when: 'biDanh',
    cd: 9,
    v: 3.8,
    d: 'Bị đánh thì năm ngọn núi nhô lên quanh người thành khiên rồi sập ra ngoài, gây {v} công và choáng.',
  },
  kim_o: {
    n: 'Kim Ô Tuần Thiên',
    when: 'nhip',
    cd: 4.5,
    v: 1.25,
    d: 'Kim Ô cõng mặt trời bay qua đầu, lần lượt rọi lửa xuống ba quái gần, mỗi con {v} công.',
  },
  nguyet_trieu: {
    n: 'Hải Thượng Minh Nguyệt',
    when: 'chieu',
    cd: 6,
    v: 1.5,
    d: 'Tung chiêu thì trăng mọc sau lưng, ba lớp triều tràn tới trước, đủ ba lớp gây {v} công.',
  },
  tu_tieu: {
    n: 'Tử Tiêu Lôi Võng',
    when: 'bao',
    cd: 3.5,
    v: 2,
    d: 'Bạo kích thì lưới sét giăng giữa năm quái gần nhau, chớp ba nhịp, mỗi con chịu {v} công.',
  },
  con_bang: {
    n: 'Côn Bằng Phù Dao',
    when: 'chieu',
    cd: 7,
    v: 4.4,
    d: 'Tung chiêu thì bóng Côn Bằng sải cánh quét một dải dài trước mặt, gây {v} công và hất quái đi.',
  },
  ...MON_POWERS,
  ...CAO_POWERS,
  ...TAN_POWERS,
  ...TAN_POWERS_B,
  ...POWERS_BO,
  ...TAN_POWERS_C,
};
