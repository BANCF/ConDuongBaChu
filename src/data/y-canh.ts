// Dữ liệu 40 ý cảnh vũ kỹ chia năm bậc Hoàng, Huyền, Địa, Thiên, Linh và bảng gán hai ý cảnh cho từng vũ kỹ có phẩm g (T105, docs/111). Chỉ dữ liệu.
export { YC_CHIEU, YC_HE } from './y-canh-chieu';

export type YCanhHuong = 'danh' | 'giu';

export interface YCanhDef {
  /** Tên Hán Việt ngắn gọn */
  n: string;
  /** Mô tả cách đánh ở Đại thành */
  d: string;
  /** Mô tả nét mạnh thêm ở Viên mãn */
  vm: string;
  /** Bậc phẩm cấp: 0 Hoàng, 1 Huyền, 2 Địa, 3 Thiên, 4 Linh */
  cap: 0 | 1 | 2 | 3 | 4;
  /** Hướng ý cảnh: thiên đánh hoặc thiên giữ mình, khống chế, thân pháp */
  huong: YCanhHuong;
  /** Dáng chiêu hợp nhất */
  dang: string;
}

/** Giá đổi ý cảnh bằng linh thạch theo bậc của chiêu (lần chọn đầu miễn phí) */
export const YC_GIA = [200, 800, 3000, 10000, 30000] as const;

/** Bảng ý cảnh theo mã (mã tối đa 8 ký tự để bản lưu gọn) */
export const Y_CANH: Record<string, YCanhDef> = {
  // ===== Bậc 0: Hoàng cấp (8 ý cảnh, một nét dễ hiểu) =====
  h_phan: {
    n: 'Hồi Nhận',
    d: 'Xoay cổ tay chém ngược lại một cung trăng khuyết hai màu rộng trước mặt.',
    vm: 'Cung chém ngược rộng hơn và kéo thêm nét thủy mặc cắt sâu.',
    cap: 0,
    huong: 'danh',
    dang: 'quạt, vòng',
  },
  h_tach: {
    n: 'Phân Mang',
    d: 'Từ đường khí chính tách ra ba tia sắc rẽ hình quạt xuyên qua hàng địch.',
    vm: 'Tia giữa bay xa hơn và nổ vỡ đốm sáng khi chạm mục tiêu đầu tiên.',
    cap: 0,
    huong: 'danh',
    dang: 'đạn',
  },
  h_du: {
    n: 'Lưu Ảnh Thức',
    d: 'Để lại một tàn ảnh mờ sau bước xuất chiêu, tự đâm chém lặp lại dọc đường đánh.',
    vm: 'Đường đánh của tàn ảnh dài hơn và bùng sáng ở mũi cuối tầm.',
    cap: 0,
    huong: 'danh',
    dang: 'lao, đường thẳng',
  },
  h_tu: {
    n: 'Liễm Tâm Phá',
    d: 'Gom khí từ mép vùng mục tiêu co gấp về giữa rồi nổ gọn một nhịp.',
    vm: 'Vụ nổ giữa tâm tỏa thêm vòng sóng sắc quét rộng ra mép.',
    cap: 0,
    huong: 'danh',
    dang: 'vùng',
  },
  h_lui: {
    n: 'Triệt Bộ',
    d: 'Trượt lùi nửa bước tạo khoảng cách và bỏ lại vòng khí làm chậm địch áp sát.',
    vm: 'Nhận thêm lớp hộ thể 5% sinh lực và tăng tốc chạy ngắn.',
    cap: 0,
    huong: 'giu',
    dang: 'đạn, quạt, đường thẳng',
  },
  h_ho: {
    n: 'Bình Khí Thuẫn',
    d: 'Tụ dư khí thành lớp thuẫn 6% sinh lực quanh thân và đẩy nhẹ địch đứng sát.',
    vm: 'Thuẫn dày lên 8% sinh lực và hồi nhẹ 2% sinh lực khi kết ấn.',
    cap: 0,
    huong: 'giu',
    dang: 'vòng, vùng, quạt',
  },
  h_giu: {
    n: 'Trệ Bộ Trận',
    d: 'Vẽ vòng trận mỏng tại điểm đánh làm chậm địch trong vùng 2,2 giây.',
    vm: 'Địch thường đứng giữa vòng bị khựng choáng 0,35 giây (không choáng trùm).',
    cap: 0,
    huong: 'giu',
    dang: 'vùng, đạn',
  },
  h_luot: {
    n: 'Phiêu Bộ',
    d: 'Khí nâng gót giúp tăng tốc chạy 2 giây và rút 6% hồi chiêu vừa tung.',
    vm: 'Rút 9% hồi chiêu và hoàn lại 12% linh lực chiêu vừa dùng.',
    cap: 0,
    huong: 'giu',
    dang: 'lao, đường thẳng',
  },

  // ===== Bậc 1: Huyền cấp (8 ý cảnh, có điều kiện) =====
  x_song: {
    n: 'Song Ảnh Điệp',
    d: 'Vung thêm vệt khí dọc đường đánh; nếu xiên từ hai địch trở lên hoặc vừa lướt né thì hiện nét thủy mặc cắt chéo.',
    vm: 'Nét cắt chéo kéo theo tia sáng xuyên cuối tầm và phá giáp nhẹ 2 giây.',
    cap: 1,
    huong: 'danh',
    dang: 'lao, đường thẳng',
  },
  x_truy: {
    n: 'Truy Ấn Lôi',
    d: 'Phóng tia sét nhánh vào mục tiêu; địch đang mang ấn hệ hay trạng thái bất lợi thì sét nhảy thêm sang một địch gần.',
    vm: 'Sét nhảy tối đa hai địch kế bên và bùng nổ đốm sáng ở mục tiêu cuối.',
    cap: 1,
    huong: 'danh',
    dang: 'đạn, quạt',
  },
  x_tap: {
    n: 'Hội Phong Toàn',
    d: 'Cuốn vòng khí trăng khuyết quanh điểm đánh; có từ hai địch trong tầm thì mở thành đôi cánh quạt khép lại.',
    vm: 'Đôi cánh quạt khép giữa tâm gây thêm vụ nổ tàn tro sắc gọn.',
    cap: 1,
    huong: 'danh',
    dang: 'quạt, vòng',
  },
  x_tram: {
    n: 'Khai Ấn Trảm',
    d: 'Giáng lưỡi khí xuống tâm vùng; địch dưới 70% sinh lực hoặc đang chịu trạng thái sẽ ăn thêm vết cắt thủy mặc.',
    vm: 'Lưỡi khí để lại sóng chấn vòng thứ hai quét rộng ra mép vùng.',
    cap: 1,
    huong: 'danh',
    dang: 'vùng',
  },
  x_ne: {
    n: 'Hoán Ảnh Bộ',
    d: 'Nếu có địch áp sát trong tầm 55 thì lướt lệch né sang hông, không thì tăng tốc chạy; để lại tàn ảnh làm chậm địch.',
    vm: 'Tàn ảnh vỡ tung choáng ngắn địch thường 0,35 giây (không choáng trùm) và tặng thuẫn 5% sinh lực.',
    cap: 1,
    huong: 'giu',
    dang: 'lao, đường thẳng',
  },
  x_hut: {
    n: 'Liễm Khí Hồi',
    d: 'Thu linh khí dư quanh vùng đánh; chạm từ hai địch trở lên thì hoàn 14% linh lực chiêu và hồi 3% sinh lực.',
    vm: 'Hoàn tới 18% linh lực chiêu, hồi 4,5% sinh lực và làm chậm địch trong vùng.',
    cap: 1,
    huong: 'giu',
    dang: 'vùng, vòng',
  },
  x_khoa: {
    n: 'Ngưng Tỏa Khí',
    d: 'Tung vòng khí làm chậm mục tiêu 2 giây; nếu địch đã mang ấn hệ hay trạng thái thì ghìm choáng ngắn 0,35 giây.',
    vm: 'Vòng khóa lan sang một địch gần nhất và rút nhẹ 5% hồi chiêu vừa dùng.',
    cap: 1,
    huong: 'giu',
    dang: 'đạn, vùng',
  },
  x_giap: {
    n: 'Phản Kình Giáp',
    d: 'Khoác thuẫn 5% sinh lực; khi dưới 70% máu hoặc có từ hai địch sát thân thì nâng thuẫn lên 7,5% và đẩy lùi địch.',
    vm: 'Thêm hồi 3,5% sinh lực và giữ tốc chạy tăng 2 giây.',
    cap: 1,
    huong: 'giu',
    dang: 'quạt, vòng',
  },

  // ===== Bậc 2: Địa cấp (8 ý cảnh, để lại vật trên đất) =====
  d_bia: {
    n: 'Khí Bia Trấn',
    d: 'Cắm một bia khí xuống điểm đánh tồn tại 1,8 giây, tỏa hai nhịp chém vòng mảnh rồi vỡ nổ.',
    vm: 'Lúc bia vỡ bắn thêm ba tia sáng xuyên hàng theo hình tam giác.',
    cap: 2,
    huong: 'danh',
    dang: 'đường thẳng, vùng',
  },
  d_ranh: {
    n: 'Liệt Ngân Phún',
    d: 'In lại rãnh khí nứt phát sáng dọc đường chiêu 1,6 giây rồi phun cột khí dọc rãnh.',
    vm: 'Hai đầu rãnh nổi thêm hai đốm nổ phụ quét sạch địch bên mép.',
    cap: 2,
    huong: 'danh',
    dang: 'quạt, đường thẳng, lao',
  },
  d_hoa: {
    n: 'Khai Đài Ấn',
    d: 'Nở một ấn đài sen mỏng trên đất 1,8 giây xoay tích khí rồi bung năm cánh chém tỏa ra.',
    vm: 'Cánh sen quét xa hơn và gom tàn tro bùng nổ thêm ở tâm đài.',
    cap: 2,
    huong: 'danh',
    dang: 'vùng, vòng',
  },
  d_chau: {
    n: 'Linh Châu Phục',
    d: 'Để lại một viên linh châu lơ lửng tại điểm rơi 1,5 giây, kéo nhẹ địch thường xung quanh rồi nổ.',
    vm: 'Trước khi nổ, linh châu phóng hai tia sét nhánh vào hai địch gần nhất.',
    cap: 2,
    huong: 'danh',
    dang: 'đạn, lao',
  },
  d_tuong: {
    n: 'Ngự Bích Trận',
    d: 'Dựng một vách khí mảnh trước mặt tồn tại 2 giây chặn đẩy làm chậm địch chạm tới và tặng thuẫn 6% sinh lực.',
    vm: 'Thuẫn nâng lên 8% sinh lực và vách vỡ cuối giờ làm choáng ngắn địch thường sát vách 0,35 giây.',
    cap: 2,
    huong: 'giu',
    dang: 'quạt, đường thẳng',
  },
  d_suong: {
    n: 'Trầm Trì Trệ',
    d: 'Để lại vũng trận trệ khí trên đất 2,2 giây, liên tục làm chậm địch bước vào và gây rát nhẹ.',
    vm: 'Nhịp mở vũng giật choáng ngắn địch thường 0,4 giây (không choáng trùm) và hoàn 12% linh lực chiêu.',
    cap: 2,
    huong: 'giu',
    dang: 'vùng, đạn',
  },
  d_duong: {
    n: 'Thanh Tuyền Trận',
    d: 'Mở vòng suối khí dưới chân người chơi 2,2 giây, hồi 4% sinh lực theo hai nhịp và hoàn 12% linh lực chiêu.',
    vm: 'Tổng hồi lên 6% sinh lực, hoàn 18% linh lực chiêu và tặng thêm thuẫn 5% sinh lực.',
    cap: 2,
    huong: 'giu',
    dang: 'vòng, vùng',
  },
  d_neo: {
    n: 'Lưu Phù Định',
    d: 'Đóng cọc phù nhỏ tại chỗ xuất chiêu 2 giây đẩy chậm địch rượt theo, đồng thời tăng tốc chạy 2 giây.',
    vm: 'Cuối giờ cọc phù kéo địch thường lùi về phía cọc và rút 8% hồi chiêu vừa dùng.',
    cap: 2,
    huong: 'giu',
    dang: 'lao, đạn',
  },

  // ===== Bậc 3: Thiên cấp (8 ý cảnh, hai nhịp rõ rệt) =====
  t_hoanh: {
    n: 'Song Nguyệt Trảm',
    d: 'Nhịp 1 quét lưỡi trăng khuyết mở đường; 0,42 giây sau nhịp 2 chém thủy mặc ngược chiều khép gọng kìm.',
    vm: 'Điểm giao hai nhịp bật thêm tia sáng xuyên sâu phía trước.',
    cap: 3,
    huong: 'danh',
    dang: 'quạt, đường thẳng',
  },
  t_loi: {
    n: 'Lôi Tiêu Nhị Kích',
    d: 'Nhịp 1 đóng hai mũi dẫn khí hai bên mục tiêu; 0,46 giây sau nhịp 2 giáng sét nhánh nối hai điểm nổ.',
    vm: 'Nhịp 2 gọi thêm một cột sét mảnh đánh thẳng vào mục tiêu chính.',
    cap: 3,
    huong: 'danh',
    dang: 'đạn, đường thẳng',
  },
  t_co: {
    n: 'Liễm Hư Bạo',
    d: 'Nhịp 1 co vòng khí từ vành ngoài kéo nhẹ địch thường về giữa; 0,5 giây sau nhịp 2 nổ sóng kép từ tâm.',
    vm: 'Sóng nổ nhịp 2 nở thành hai lớp nối nhau quét xa hơn.',
    cap: 3,
    huong: 'danh',
    dang: 'vùng, vòng',
  },
  t_anh: {
    n: 'Liên Ảnh Kích',
    d: 'Nhịp 1 hai tàn ảnh kẹp hai bên sườn chém ép vào; 0,42 giây sau nhịp 2 hợp nhất đâm thẳng xuyên tâm.',
    vm: 'Cú đâm xuyên nhịp 2 để lại làn tàn tro cắt thêm một vòng gọn.',
    cap: 3,
    huong: 'danh',
    dang: 'lao, vòng',
  },
  t_don: {
    n: 'Nghịch Lưu Thuẫn',
    d: 'Nhịp 1 dựng vòng thuẫn 6% sinh lực; 0,55 giây sau nhịp 2 bung sóng tròn đẩy lùi và làm chậm địch quanh thân.',
    vm: 'Thuẫn tăng lên 8% sinh lực và sóng nhịp 2 choáng ngắn địch thường 0,4 giây (không choáng trùm).',
    cap: 3,
    huong: 'giu',
    dang: 'vòng, quạt',
  },
  t_phong: {
    n: 'Hồi Phong Bộ',
    d: 'Nhịp 1 lướt lệch góc tránh đòn kèm tốc chạy 2 giây; 0,4 giây sau nhịp 2 thả gió cản chậm địch và rút 7% hồi chiêu.',
    vm: 'Rút 10% hồi chiêu, hoàn 14% linh lực chiêu và tặng thuẫn 5% sinh lực.',
    cap: 3,
    huong: 'giu',
    dang: 'lao, đạn',
  },
  t_tinh: {
    n: 'Trừng Tâm Liên',
    d: 'Nhịp 1 trải vòng phù làm chậm địch trong vùng 2 giây; 0,54 giây sau nhịp 2 thu khí hồi 4% sinh lực và 14% linh lực.',
    vm: 'Hồi 6% sinh lực, hoàn 20% linh lực chiêu và tăng tốc chạy 1,8 giây.',
    cap: 3,
    huong: 'giu',
    dang: 'vùng',
  },
  t_ap: {
    n: 'Trọng Áp Nhị Điệp',
    d: 'Nhịp 1 thả vòng sóng ép chậm địch 2 giây; 0,48 giây sau nhịp 2 giáng ấn khí mảnh choáng ngắn địch thường 0,4 giây.',
    vm: 'Choáng đạt 0,5 giây (không choáng trùm), phá giáp 2,5 giây và tặng thuẫn 5% sinh lực.',
    cap: 3,
    huong: 'giu',
    dang: 'vùng, đường thẳng',
  },

  // ===== Bậc 4: Linh cấp (8 ý cảnh, đổi một luật nhỏ của chiêu) =====
  l_doat: {
    n: 'Trảm Tàn Ấn',
    d: 'Đổi luật kết chiêu: khóa địch yếu máu nhất trong vùng; dưới 50% máu chịu nhát thủy mặc trảm nặng, còn đầy máu thì phá giáp 3 giây.',
    vm: 'Vòng kết ấn nổ thêm làn tàn tro quét quanh mục tiêu bị khóa.',
    cap: 4,
    huong: 'danh',
    dang: 'quạt, vùng',
  },
  l_truyen: {
    n: 'Liên Mạch Dẫn',
    d: 'Đổi luật lan truyền: nối tối đa bốn địch gần nhau bằng tia sét nhánh dẫn lực qua lại khắp bầy.',
    vm: 'Hai đầu dây nối cùng nổ cộng hưởng khi mạch sét khép kín.',
    cap: 4,
    huong: 'danh',
    dang: 'vùng, đường thẳng',
  },
  l_quy: {
    n: 'Tụ Nhất Mang',
    d: 'Đổi luật gom điểm: dồn toàn bộ dư khí thành một mũi sáng chắc chắn bạo kích đánh thẳng mục tiêu chính.',
    vm: 'Mặt đất dưới chân mục tiêu nứt sáng dội thêm một nhịp xuyên giáp.',
    cap: 4,
    huong: 'danh',
    dang: 'đạn, đường thẳng',
  },
  l_dao: {
    n: 'Đảo Ảnh Phản',
    d: 'Đổi luật hướng đánh: mở vết rách thủy mặc sau lưng mục tiêu rồi chém ngược về phía người chơi xuyên cả hàng giữa.',
    vm: 'Nhát chém ngược kéo nhẹ địch thường về giữa đường cắt và nổ tàn tro tại điểm hội.',
    cap: 4,
    huong: 'danh',
    dang: 'lao, quạt, đường thẳng',
  },
  l_hoan: {
    n: 'Hoàn Nguyên Phù',
    d: 'Đổi luật tiêu hao: mỗi địch trong vùng chiêu giúp hoàn 4% linh lực (tối đa 16%) và rút 2% hồi chiêu (tối đa 8%).',
    vm: 'Trần hoàn linh lực lên 20%, rút hồi chiêu lên 10% và tặng thuẫn 5% sinh lực.',
    cap: 4,
    huong: 'giu',
    dang: 'vùng, vòng',
  },
  l_dich: {
    n: 'Hoán Vị Súc Ảnh',
    d: 'Đổi luật đứng chỗ: dịch bước lệch trục né đòn, bỏ lại bóng tàn ảnh tại chỗ cũ nổ sóng đẩy chậm địch 2,2 giây.',
    vm: 'Tàn ảnh tan vỡ làm choáng ngắn địch thường 0,45 giây (không choáng trùm) và tặng thuẫn 6% sinh lực.',
    cap: 4,
    huong: 'giu',
    dang: 'lao, đạn',
  },
  l_hoa: {
    n: 'Hóa Kình Ngự Thân',
    d: 'Đổi luật hộ thân: chuyển dư khí chiêu thành thuẫn 6,5% sinh lực (4 giây) và hồi 3,5% sinh lực quanh thân.',
    vm: 'Thuẫn đạt trần 8% sinh lực, hồi 5,5% sinh lực và tăng tốc chạy 2,2 giây.',
    cap: 4,
    huong: 'giu',
    dang: 'vòng, quạt',
  },
  l_dinh: {
    n: 'Định Giới Trấn',
    d: 'Đổi luật khống chế: rìa sáng co nhẹ giữ địch thường trong vùng thay vì hất văng, làm chậm 2,5 giây và choáng ngắn 0,4 giây.',
    vm: 'Choáng đạt trần 0,5 giây (không choáng trùm), phá giáp 3 giây và hoàn 12% linh lực chiêu.',
    cap: 4,
    huong: 'giu',
    dang: 'vùng, vòng',
  },
};
