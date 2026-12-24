// Các thế lực của Việt Long Tinh cho trang Giang hồ và tên đất trên bản đồ thế giới (T38, docs/45). Cấp bậc, nơi ở theo truyện,
// lời giới thiệu viết riêng cho game. "doi" là câu thêm vào khi người chơi lên tới kỳ đó, theo diễn biến truyện. Chỉ dữ liệu.
import type { RegionId } from '../types';

export interface TheLuc {
  id: string;
  n: string;
  cap: string;
  noi: RegionId | 'giua';
  chu: string;
  /** kỳ đầu tiên nghe tới thế lực này; bỏ trống là từ đầu */
  tu?: number;
  /** [kỳ, câu]: chuyện về sau */
  doi?: [number, string][];
}

const CUU = 'Cửu Cấp thế lực';
const BAT = 'Bát Cấp thế lực';
const THAT = 'Thất Cấp thế lực';
const HOC = 'Học phủ';

export const THE_LUC: TheLuc[] = [
  // Băng Thiên
  {
    id: 'thien_son',
    n: 'Thiên Sơn Tiên Cảnh',
    cap: CUU,
    noi: 'tuyet',
    chu: 'Ngự trên dãy Thiên Sơn phía bắc, dưới chân núi là thành Hàn Băng. Người trên núi ít khi xuống, mà đã xuống thì ắt có chuyện lớn.',
  },
  {
    id: 'bang_huyen',
    n: 'Băng Huyền Đế Quốc',
    cap: CUU,
    noi: 'tuyet',
    chu: 'Đế quốc của hoàng tộc họ Băng, kinh đô là Băng Huyền Thành. Trong triều gia tộc nào cũng có người trên bảng vàng, và cũng có món nợ riêng.',
    doi: [[20, 'Sau đêm quốc yến, Lâm gia không còn. Lão hoàng đế lại lui vào trong cung.']],
  },
  {
    id: 'lac_gia',
    n: 'Lạc gia',
    cap: BAT,
    noi: 'tuyet',
    chu: 'Gia tộc lớn miền bắc, gia chủ là Lạc Phá Lôi. Trong nhà ai cũng nhắc tới nhị thiếu gia Lạc Vũ mang song linh căn băng lôi, còn hỏi đại thiếu gia thì họ nhìn đi chỗ khác.',
    doi: [
      [8, 'Cái tên Lạc Nam trên Thánh Linh Bảng làm cả nhà họ Lạc mất ngủ.'],
      [28, 'Lạc Phá Lôi đã chết. Cổng Lạc gia treo đèn trắng.'],
    ],
  },
  {
    id: 'diem_gia',
    n: 'Diễm gia',
    cap: BAT,
    noi: 'tuyet',
    chu: 'Gia tộc tu hỏa ở miền nam, giữa xứ tuyết mà sân nhà chẳng đọng nổi một bông. Gia chủ Diễm Nguyệt Kỳ có tên trong mười hạng đầu Hoàng Kim Bảng.',
    doi: [[17, 'Diễm Nguyệt Kỳ nay là người của Hậu Cung.']],
  },
  {
    id: 'pham_an',
    n: 'Phàm Ẩn Tự',
    cap: BAT,
    noi: 'tuyet',
    chu: 'Chùa lớn của người tu Phật giữa Băng Thiên. Cửa chùa mở, nhưng mỗi lần các gia tộc lớn cãi nhau thì lại thấy bóng áo cà sa đứng phía sau một bên.',
  },
  {
    id: 'huyet_linh',
    n: 'Huyết Linh Tông',
    cap: BAT,
    noi: 'tuyet',
    chu: 'Tông môn tu huyết đạo. Người quanh vùng dặn nhau trời tối thì đóng cửa, nghe ai gọi tên cũng đừng thưa.',
    doi: [
      [19, 'Sơn môn trên mặt đất đã thành bình địa sau một trận đánh trên trời.'],
      [21, 'Từ lòng đất trồi lên, chiếm Hiểm Địa Tứ Lục, nay xưng là Huyết Hoàng Địa.'],
      [29, 'Đã bị bốn đại lục cùng nhau diệt.'],
    ],
  },
  {
    id: 'bach_hoa',
    n: 'Bách Hoa Tông',
    cap: THAT,
    noi: 'tuyet',
    chu: 'Ở miền bắc, gần thành Hàn Băng, chỉ thu nữ đệ tử. Tông chủ Tô Nhan được gọi là Bách Hoa Tiên Tử. Người tới cầu hôn đứng kín sườn núi, phần lớn về tay không.',
    doi: [[27, 'Trận sư Hoa Ngọc Phượng của tông dựng Tứ Phương Vô Phá Trận, che cả Băng Thiên.']],
  },
  {
    id: 'thanh_van',
    n: 'Thanh Vân Tông',
    cap: THAT,
    noi: 'tuyet',
    chu: 'Tông môn kiếm tu trên Thanh Vân Sơn. Đệ tử xuống núi thường đi thành đoàn, áo xanh, kiếm đeo sau lưng, nói năng không nể ai.',
    doi: [[5, 'Dạo này áo xanh ít thấy ở Bình An Thành. Hỏi tới thì họ đổi chuyện.']],
  },
  {
    id: 'thien_moc',
    n: 'Thiên Mộc Tông',
    cap: THAT,
    noi: 'tuyet',
    chu: 'Tông môn hệ mộc ở miền nam. Ngoài miệng là danh môn đại phái, còn trong rừng gặp nhau thì nên giữ một tay trên chuôi kiếm.',
  },
  {
    id: 'lieu_gia',
    n: 'Liễu gia',
    cap: 'Gia tộc ở Bình An Thành',
    noi: 'tuyet',
    chu: 'Từng là nhà yếu thế ở tòa thành nằm giữa ranh giới nam bắc. Nay hai nhà Nhạc, Cao phải nhìn sắc mặt họ mà sống.',
    tu: 4,
    doi: [[30, 'Bình An Thành giờ đông hơn cả nhiều thành lớn. Bên cạnh có thêm một ngọn núi đen vốn của Hoàng Sa.']],
  },
  {
    id: 'thanh_linh',
    n: 'Thánh Linh Học Phủ',
    cap: HOC,
    noi: 'tuyet',
    chu: 'Nằm trong Thánh Thành, thu người dưới một trăm tuổi bất kể xuất thân. Mỗi kỳ khảo hạch chỉ ghi năm mươi cái tên lên Thánh Linh Bảng.',
  },
  // U Nguyên
  {
    id: 'ho_toc',
    n: 'Hồ Tộc',
    cap: CUU,
    noi: 'truc',
    chu: 'Tộc hồ ly của U Nguyên. Tiếng đồn về sắc đẹp của họ đi xa hơn tiếng đồn về thuật pháp, nên kẻ địch thường tính nhầm.',
    doi: [[24, 'Bị Huyết Hoàng Địa đánh úp, cả tộc đã dời sang Băng Thiên.']],
  },
  {
    id: 'giao_toc',
    n: 'Giao Tộc',
    cap: CUU,
    noi: 'truc',
    chu: 'Tộc giao long, sức lớn, tính nóng. Bá Lực Giao Quân của tộc này đứng hạng ba Hoàng Kim Bảng.',
    doi: [
      [18, 'Bá Lực Giao Quân nay là tộc trưởng mới.'],
      [24, 'Hồ Tộc gặp nạn mà Giao Tộc chỉ đứng nhìn. Yêu tộc nhắc chuyện này mãi.'],
    ],
  },
  {
    id: 'con_toc',
    n: 'Côn Tộc',
    cap: CUU,
    noi: 'truc',
    chu: 'Tộc của loài côn, xuống nước là cá, lên trời là chim. Trong tộc từng có cảnh tranh quyền tới mức nhốt cả người đứng đầu.',
    doi: [[24, 'Tới cứu Hồ Tộc đầu tiên, rồi cùng dời sang Băng Thiên.']],
  },
  {
    id: 'quy_toc',
    n: 'Quy Tộc',
    cap: BAT,
    noi: 'truc',
    chu: 'Tộc rùa, sống lâu, nói chậm, nhớ dai. Muốn hỏi chuyện nghìn năm trước thì tìm họ, nhớ mang theo thời gian.',
  },
  {
    id: 'yeu_toc_nho',
    n: 'Hầu, Địa Lang, Biên Bức, Ưng Tộc',
    cap: 'Các tộc trên bình nguyên',
    noi: 'truc',
    chu: 'Mỗi tộc giữ một khoảng đồng cỏ, ranh giới đánh dấu bằng mùi. U Nguyên đêm dài hơn ngày, đi lạc thì cứ thấy lửa mà tránh.',
  },
  {
    id: 'thien_yeu',
    n: 'Thiên Yêu Học Phủ',
    cap: HOC,
    noi: 'truc',
    chu: 'Học phủ của yêu tộc trong Thiên Yêu Thành, do Ngưu Ngũ Bá và Quy Linh Lão Nhân trông coi. Cả tòa thành thật ra là một món pháp bảo khổng lồ.',
    doi: [[25, 'Thành từng bị Luyện Huyết Đại Trận vây kín, tường vẫn còn vết đỏ rửa không đi.']],
  },
  // Hoàng Sa
  {
    id: 'bach_sa',
    n: 'Bạch Sa Hoàng Triều',
    cap: CUU,
    noi: 'viem',
    chu: 'Hoàng triều giữa biển cát, kinh đô là Bạch Đế Thành. Đường vào thành lát đá trắng, gió cát mấy cũng có người quét.',
    doi: [[17, 'Hoàng triều đã đổ. Đá trắng vẫn còn, người quét thì không.']],
  },
  {
    id: 'hoa_minh',
    n: 'Hỏa Minh Giáo',
    cap: CUU,
    noi: 'viem',
    chu: 'Giáo phái tu hỏa ở Linh Hỏa Thành. Công pháp trấn giáo cho phép một người giữ hơn một loại dị hỏa, nên ai có hai ngọn lửa đều bị họ hỏi thăm.',
  },
  {
    id: 'dai_dia',
    n: 'Đại Địa Bộ Lạc',
    cap: BAT,
    noi: 'viem',
    chu: 'Bộ lạc hệ thổ sống dựa vào đất và cát. Người ngoài gọi họ là kẻ cục mịch, cho tới lúc thấy họ dựng một bức tường thành bằng tay không.',
  },
  {
    id: 'dan_coc',
    n: 'Đan Cốc',
    cap: 'Thế lực luyện đan',
    noi: 'viem',
    chu: 'Nơi luyện đan có tiếng nhất tinh cầu, sau lưng là Đan gia. Không ai muốn đắc tội với người bán thuốc.',
  },
  {
    id: 'hac_ma',
    n: 'Hắc Ma Sơn',
    cap: 'Ổ tà tu',
    noi: 'viem',
    chu: 'Ngọn núi đen của đám tà tu. Đường lên núi không có lính gác, vì chẳng ai đi lạc vào đó hai lần.',
    doi: [[30, 'Cả ngọn núi đã dời sang nằm cạnh Bình An Thành.']],
  },
  {
    id: 'huyen_hoang',
    n: 'Huyền Hoàng Học Phủ',
    cap: HOC,
    noi: 'viem',
    chu: 'Học phủ của Hoàng Sa. Tần Thiên, tay kiếm đứng trong mười hạng đầu Hoàng Kim Bảng, là truyền nhân của phó hiệu trưởng.',
  },
  // Hải Châu
  {
    id: 'hai_cung',
    n: 'Hải Cung',
    cap: CUU,
    noi: 'dao',
    chu: 'Cung điện của người biển. Thuyền đi ngang vùng nước của họ đều thả một nắm gạo xuống chào.',
    doi: [[13, 'Đang treo thưởng tìm Độc Nhân, kẻ hại chết trưởng lão Hải Hà.']],
  },
  {
    id: 'thuy_thien',
    n: 'Thủy Thiên Tông',
    cap: CUU,
    noi: 'dao',
    chu: 'Một trong hai Cửu Cấp thế lực của Hải Châu. Nước lên nước xuống ở vùng này, người ta bảo phải hỏi họ trước rồi mới hỏi trăng.',
  },
  {
    id: 'hai_hong',
    n: 'Hải Hồng Phái',
    cap: 'Môn phái ở Hồng Đảo',
    noi: 'dao',
    chu: 'Môn phái sống bằng nghề buôn tin trên biển, phái chủ là Thủy Nương Khanh. Đứng ở bến tàu mà ngơ ngác thì thế nào cũng có người của họ tới bắt chuyện.',
    doi: [[10, 'Đã lấy lại bộ công pháp thất lạc, thu luôn Minh Đảo về tay.']],
  },
  {
    id: 'tinh_linh',
    n: 'Tinh Linh Nữ Quốc',
    cap: 'Ẩn thế',
    noi: 'dao',
    chu: 'Nước của tinh linh trên một hòn đảo giấu kín. Bản đồ nào vẽ được đảo ấy thì bản đồ đó là đồ giả.',
    doi: [[14, 'Vừa mở cửa đón khách mừng sinh nhật Nữ Vương, rồi lại ẩn đi.']],
  },
  {
    id: 'ai_nhan',
    n: 'Ải Nhân Tộc',
    cap: 'Tộc thợ rèn ở Ải Nhân Đảo',
    noi: 'dao',
    chu: 'Người thấp, tay to, búa không rời thắt lưng. Tài luyện khí của tộc trưởng nổi danh khắp nơi, nhưng nhận đồ hay không còn tùy tâm trạng.',
  },
  {
    id: 'bong_dem',
    n: 'Đảo Bóng Đêm',
    cap: BAT,
    noi: 'dao',
    chu: 'Đảo của người tu ám thuật. Thuyền neo gần đó thì đèn tự tắt. Ai cần thuê người làm việc không tiện nói tên thường ghé qua.',
  },
  {
    id: 'bach_linh',
    n: 'Bách Linh Học Phủ',
    cap: HOC,
    noi: 'dao',
    chu: 'Học phủ của Hải Châu, thiếu chủ là Bách Hiểu Sinh. Nhiều phái chủ, tiểu thư nổi tiếng trên biển đều từng ngồi học ở đây.',
  },
  // Khắp tinh cầu
  {
    id: 'da_bao',
    n: 'Đa Bảo Các',
    cap: 'Thương hội khắp tinh cầu',
    noi: 'giua',
    chu: 'Tổng bộ ở Vạn Kim Đảo, chi nhánh có ở mọi thành đủ đông. Các chủ Thiên Vạn Bảo người tròn, mắt nhỏ, thích đi chơi không báo trước. Con gái là Bảo Lung Tiên Tử Thiên Diệp Dao.',
  },
  {
    id: 'thien_co',
    n: 'Thiên Cơ Điện',
    cap: 'Người bói toán',
    noi: 'giua',
    chu: 'Chuyên dò thiên cơ, xem mệnh số. Cùng Đa Bảo Các lập ra Hoàng Kim Bảng. Bị người của họ nhìn lâu một chút thì đêm về khó ngủ.',
  },
  {
    id: 'that_sat',
    n: 'Thất Sát Giáo',
    cap: 'Tổ chức sát thủ',
    noi: 'giua',
    chu: 'Giết người có luật hẳn hoi: việc phải treo ở Nhiệm Vụ Đường, thù lao chỉ nhận linh thạch. Thiên Sát, hạng hai Hoàng Kim Bảng, là người của giáo.',
  },
  {
    id: 'ngu_thu',
    n: 'Ngự Thú Chiến Tông',
    cap: 'Người nuôi yêu thú',
    noi: 'giua',
    chu: 'Đi đâu cũng dắt theo thú dữ như người ta dắt chó. Tổng đàn ở đâu thì không ai biết, chỉ biết đừng giẫm vào đuôi con nào.',
  },
  {
    id: 'hau_cung',
    n: 'Hậu Cung',
    cap: 'Thế lực mới',
    noi: 'giua',
    tu: 17,
    chu: 'Xuất hiện trong một ngày, đánh đổ một Cửu Cấp thế lực rồi mới xưng tên. Người đứng đầu là Lạc Nam, gọi là Hậu Cung Chi Chủ.',
    doi: [[29, 'Lạc Nam được bốn đại lục tôn làm Bá Chủ Việt Long Tinh.']],
  },
  {
    id: 'lien_minh',
    n: 'Diệt Huyết Liên Minh',
    cap: 'Liên minh bốn đại lục',
    noi: 'giua',
    tu: 23,
    chu: 'Mười một thế lực ngồi trong Hội Đồng. Nơi nào bị đánh thì nơi gần nhất phải tới cứu. Tán tu đăng ký cũng được phát lệnh bài.',
    doi: [[29, 'Việc đã xong, liên minh vẫn giữ lại, phòng khi có người từ ngoài trời tới.']],
  },
];

/** Tên đất trong truyện ghi trên tranh thế giới lớn 900 x 550. Tinh Linh Đảo giấu kín nên không có. */
export interface TenDat {
  n: string;
  at: [number, number];
}

export const TEN_DAT: TenDat[] = [
  { n: 'Thiên Sơn', at: [470, 34] },
  { n: 'Lạc gia', at: [576, 74] },
  { n: 'Thánh Thành', at: [356, 72] },
  { n: 'Bình An Thành', at: [566, 174] },
  { n: 'Bình nguyên U Nguyên', at: [150, 340] },
  { n: 'Thiên Yêu Thành', at: [262, 228] },
  { n: 'Bạch Đế Thành', at: [800, 228] },
  { n: 'Linh Hỏa Thành', at: [800, 344] },
  { n: 'Hắc Ma Sơn', at: [630, 336] },
  { n: 'Hồng Đảo', at: [322, 394] },
  { n: 'Quần đảo Nga Mỹ', at: [600, 400] },
  { n: 'Vạn Kim Đảo', at: [600, 504] },
];
