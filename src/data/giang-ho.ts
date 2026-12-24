// Trang Giang hồ (T38, docs/45): tin đồn và Hoàng Kim Bảng theo đúng thứ tự sự kiện của truyện, chương 2 tới 605.
// Người chơi lên kỳ nào thì nghe tới đoạn đó. Viết bằng lời của game, không chép câu trong truyện. Chỉ dữ liệu.
import type { RegionId } from '../types';

export interface TinDon {
  /** tên tin */
  ten: string;
  chu: string;
  /** xảy ra ở đâu; 'giua' là Hiểm Địa Tứ Lục hoặc cả tinh cầu */
  noi: RegionId | 'giua';
  /** chương truyện, để thầy và người viết sau tra lại; không hiện cho người chơi */
  ch: [number, number];
}

/** Mỗi kỳ một tin, xếp từ Luyện Khí Sơ kỳ tới Độ Kiếp Viên mãn: 32 tin */
export const TIN_DON: TinDon[] = [
  {
    ten: 'Con mắt trên trời Lạc gia',
    noi: 'tuyet',
    ch: [6, 7],
    chu: 'Mây trên Lạc gia xoáy lại thành một con mắt khổng lồ. Người già bảo đó là Thiên Đạo Chi Nhãn, cả Băng Thiên mấy đời mới thấy một lần. Sét đánh xong, Lạc gia đóng chặt cổng, ai hỏi cũng lắc đầu.',
  },
  {
    ten: 'Động phủ trong Sơn Mộc Lâm',
    noi: 'tuyet',
    ch: [15, 23],
    chu: 'Mấy đoàn lính đánh thuê kháo nhau: sâu trong Sơn Mộc Lâm lộ ra một động phủ không đề tên chủ. Vào thì đông, ra thì ít. Người thoát được kể rằng trong vách đá có tiếng cười, nghe rất ngông.',
  },
  {
    ten: 'Cỗ quan tài ở Linh Vũ Thành',
    noi: 'tuyet',
    ch: [36, 44],
    chu: 'Ba năm một lần Đa Bảo Các mở đấu giá ở miền nam Băng Thiên, lần này tới lượt Linh Vũ Thành. Món làm cả khán đài đứng dậy là một cỗ quan tài nửa giống đá, nửa giống băng. Không ai dò được bên trong có gì.',
  },
  {
    ten: 'Bách Hoa Tông đón khách',
    noi: 'tuyet',
    ch: [46, 58],
    chu: 'Bách Hoa Tông ra mắt ba vị tân thánh nữ, khách khứa đứng kín sườn núi. Cũng dịp này, người ta chuyền tay nhau Hoàng Kim Bảng: toàn những người chưa đầy năm trăm tuổi đã tới Luyện Hư.',
  },
  {
    ten: 'Đổi chủ ở Bình An Thành',
    noi: 'tuyet',
    ch: [64, 68],
    chu: 'Bình An Thành nằm đúng ranh giới nam bắc Băng Thiên, xưa nay hai nhà Nhạc và Cao chia nhau. Sau một trận đánh giữa trời, nhà Liễu lại thành người cầm trịch. Ai cũng hỏi chàng trai đứng về phía nhà Liễu là ai.',
  },
  {
    ten: 'Thanh Vân Sơn rung chuyển',
    noi: 'tuyet',
    ch: [71, 86],
    chu: 'Thanh Vân Tông sai người xuống bắt Bình An Thành quy phục. Đoàn ấy đi rầm rộ mà không thấy về. Ít lâu sau có kẻ tìm tới tận Thanh Vân Sơn, đại trưởng lão bị đuổi chạy giữa ban ngày.',
  },
  {
    ten: 'Người lạ giữa U Nguyên',
    noi: 'truc',
    ch: [97, 107],
    chu: 'Một thanh niên loài người dám một mình vào U Nguyên. Hầu tộc, Địa Lang tộc kéo cả quân ra chặn. Sau đó Diễm gia chủ, hạng mười Hoàng Kim Bảng, cũng bay tới. Bình nguyên cháy sáng như ban ngày, mà ở đây ban ngày vốn hiếm.',
  },
  {
    ten: 'Thánh Thành mở cửa',
    noi: 'tuyet',
    ch: [111, 125],
    chu: 'Thánh Linh Học Phủ thu người mới, chưa quá một trăm tuổi đều được thử. Tán tu đổ về Thánh Thành, quán trọ không còn chỗ. Hai ải đầu xong, người trụ lại chỉ còn chừng hai nghìn.',
  },
  {
    ten: 'Năm mươi cái tên',
    noi: 'tuyet',
    ch: [130, 150],
    chu: 'Ải cuối mở trong một bí cảnh, năm mươi người mạnh nhất được ghi lên Thánh Linh Bảng. Ngay sau Băng Ngạo và Vương Bá là một tán tu tên Lạc Nam. Người Lạc gia nghe cái tên ấy thì không cười nổi.',
  },
  {
    ten: 'Truyền Tống Trận nổ tung',
    noi: 'tuyet',
    ch: [166, 168],
    chu: 'Bạch Ngọc Thành giàu có tiếng, Truyền Tống Trận ở đó đi được năm tòa thành. Hôm rồi trận nổ giữa lúc đang đưa khách, hai người bên trong mất tăm. Từ nay ai đi xa cũng hỏi người giữ trận ba lần.',
  },
  {
    ten: 'Biển vắng bóng Cá Mập',
    noi: 'dao',
    ch: [180, 185],
    chu: 'Băng hải tặc Cá Mập Đen bị nhổ tận gốc, hòn đảo hình hàm cá mập của chúng sụp xuống biển. Hải Hồng Phái lấy lại được bộ công pháp thất lạc nhiều đời. Dân chài Hải Châu tối nay dám thắp đèn trên thuyền.',
  },
  {
    ten: 'Lễ đổi vật ở Nga Mỹ',
    noi: 'dao',
    ch: [185, 198],
    chu: 'Đa Bảo Các mở lễ đổi vật ở quần đảo Nga Mỹ. Khách nào cũng phải che mặt giấu tên, muốn món gì thì lấy đồ ra đổi, có linh thạch cũng không mua được. Nghe đâu cả Hợp Thể kỳ cũng ngồi xếp hàng.',
  },
  {
    ten: 'Con mắt mở lần nữa',
    noi: 'dao',
    ch: [211, 214],
    chu: 'Thiên Đạo Chi Nhãn lại hiện, lần này trên vùng biển phía tây Hải Châu. Lôi kiếp ba màu đánh nát cả một mảng đất. Các thế lực lớn cùng dò xem ai ở dưới, không nơi nào dám chắc.',
  },
  {
    ten: 'Vạn dặm biển chết',
    noi: 'dao',
    ch: [226, 232],
    chu: 'Hải Hà, trưởng lão Hải Cung, chết cùng vạn dặm nước quanh mình. Kẻ hạ độc được gọi là Độc Nhân, bốn năm trước từng làm cả Linh Hỏa Thành chìm trong khí độc. Thuyền buôn giờ phải đi vòng.',
  },
  {
    ten: 'Khách của Tinh Linh Đảo',
    noi: 'dao',
    ch: [244, 260],
    chu: 'Tinh Linh Đảo vốn không ai biết nằm ở đâu, vậy mà mừng sinh nhật Nữ Vương lại mở cửa đón khách. Thánh nữ Đa Bảo Các tới, thiếu chủ Bách Linh Học Phủ cũng tới. Quà chất cao hơn đầu người.',
  },
  {
    ten: 'Những thành không còn ai',
    noi: 'giua',
    ch: [240, 270],
    chu: 'Mấy thành nhỏ hẻo lánh biến mất trong một đêm, không xác, không dấu chân, chỉ còn mùi tanh. Các thế lực lớn đổ cho nhau. Ai từng phá một trận vẽ bằng máu thì nghe tới đó là hiểu.',
  },
  {
    ten: 'Thổ Chiến Đại Hội',
    noi: 'viem',
    ch: [303, 309],
    chu: 'Bạch Đế Thành mở Thổ Chiến Đại Hội, hơn năm trăm thiên tài hệ Thổ lên chung một võ đài. Một người tên Văn Lang quét sạch đài ngay vòng đầu, được trao luôn ngôi quán quân. Trao xong thì không ai tìm thấy hắn nữa.',
  },
  {
    ten: 'Hậu Cung xuất thế',
    noi: 'viem',
    ch: [328, 341],
    chu: 'Bạch Sa Hoàng Triều bị đánh vào tận hoàng cung, Thái Thượng Hoàng ngã xuống. Bên thắng tự xưng Hậu Cung, phần lớn là nữ tu, người đứng đầu tên Lạc Nam. Một Cửu Cấp thế lực mà đổ trong một ngày.',
  },
  {
    ten: 'Bảng vàng viết lại',
    noi: 'giua',
    ch: [345, 346],
    chu: 'Đa Bảo Các và Thiên Cơ Điện cho ra Hoàng Kim Bảng mới. Hạng mười là một người mới Hóa Thần, đứng giữa một đám Luyện Hư, Hợp Thể. Quán trà nào cũng cãi nhau về cái tên đó.',
  },
  {
    ten: 'Đánh trên đầu Huyết Linh Tông',
    noi: 'tuyet',
    ch: [356, 362],
    chu: 'Vương Ưng và Bá Lực Giao Hoàng thách đấu Lạc Nam. Hắn nhận lời, rồi chọn đúng bầu trời Huyết Linh Tông làm chỗ đánh. Đánh xong, tông môn bên dưới thành đất bằng. Không ai nghĩ tới chuyện dưới lòng đất còn gì.',
  },
  {
    ten: 'Quốc yến Băng Huyền',
    noi: 'tuyet',
    ch: [378, 385],
    chu: 'Băng Huyền Đế Quốc mở quốc yến, lão hoàng đế nhiều năm không lộ mặt cũng ra ngồi. Cùng lúc ấy Lâm gia trong thành gặp họa vì món nợ cũ của Lâm Khánh, kẻ từng đứng hạng sáu mươi tư Hoàng Kim Bảng.',
  },
  {
    ten: 'Huyết Hoàng Địa',
    noi: 'giua',
    ch: [395, 395],
    chu: 'Huyết Linh Tông chưa chết. Chúng từ lòng đất tràn lên, chiếm Hiểm Địa Tứ Lục rồi xưng là Huyết Hoàng Địa, đánh ra cả bốn đại lục. Lũ trẻ của chúng gọi là Huyết Hoàng Tử, đi khắp nơi tìm người trên bảng vàng mà giết.',
  },
  {
    ten: 'Mười lăm trận ở Vạn Kim Đảo',
    noi: 'dao',
    ch: [398, 430],
    chu: 'Đa Bảo Các mở Vạn Kim Đảo, mời cả tinh cầu bàn chuyện chống Huyết Hoàng Địa. Chúng tới thật, đòi đấu mười lăm trận. Chúng thua, nên một năm tới các Huyết Sứ không được ra tay.',
  },
  {
    ten: 'Diệt Huyết Liên Minh',
    noi: 'giua',
    ch: [444, 471],
    chu: 'Mười một thế lực ngồi vào Hội Đồng, lập ra Diệt Huyết Liên Minh. Luật đầu tiên: nơi nào bị đánh thì nơi gần nhất phải tới cứu, cố tình không tới thì coi như nội gián. Truyền Tống Trận mọc lên khắp nơi.',
  },
  {
    ten: 'Hồ Tộc rời quê',
    noi: 'truc',
    ch: [472, 487],
    chu: 'Huyết Hoàng Địa đánh úp Hồ Tộc. Côn Tộc tới ngay, còn Giao Tộc và Thiên Yêu Học Phủ đứng từ xa mà nhìn. Chuyện vỡ lở, Hồ Tộc và Côn Tộc dắt díu nhau bỏ U Nguyên sang Băng Thiên.',
  },
  {
    ten: 'Thiên Yêu Thành trong vòng máu',
    noi: 'truc',
    ch: [488, 500],
    chu: 'Yêu tộc khắp U Nguyên rút về Thiên Yêu Thành thì rơi đúng vào Luyện Huyết Đại Trận, cả tòa thành suýt thành lò nấu máu. Viện binh tới kịp vào phút chót. Người đếm lại quân thì không dám đếm to.',
  },
  {
    ten: 'Đêm dài ở Huyết Hoàng Địa',
    noi: 'giua',
    ch: [502, 512],
    chu: 'Quân bốn đại lục cùng tiến vào Huyết Hoàng Địa. Đang lúc giằng co thì một đám thiên tài từ Dạ Lang Tiên Tinh kéo tới, đánh cả hai bên. Người ngã xuống không đếm hết. Gần tan nát thì Hậu Cung Chi Chủ trở về.',
  },
  {
    ten: 'Bốn cột sáng',
    noi: 'tuyet',
    ch: [526, 531],
    chu: 'Bốn cột sáng dựng lên ở bốn phía Băng Thiên, Tứ Phương Vô Phá Trận trùm kín cả đại lục. Tu sĩ khắp nơi được gọi về trú bên trong. Người giữ trận là một nữ trận sư của Bách Hoa Tông.',
  },
  {
    ten: 'Hai người họ Lạc',
    noi: 'tuyet',
    ch: [535, 541],
    chu: 'Trận cuối, hai người cùng họ Lạc đứng đối mặt nhau giữa trời. Một người từng là niềm tự hào của cả gia tộc, một người từng bị chính nhà mình bỏ rơi. Lạc Phá Lôi không sống tới lúc xem hết trận ấy.',
  },
  {
    ten: 'Ngày hai tháng sáu',
    noi: 'giua',
    ch: [542, 544],
    chu: 'Sử chép: Việt Long Lịch, ngày hai tháng sáu, tu sĩ bốn đại lục cùng tôn Lạc Nam làm Bá Chủ Việt Long Tinh. Đêm ấy nhà nào cũng thắp đèn, và nhà nào cũng có một chỗ trống bên mâm cơm.',
  },
  {
    ten: 'Năm năm yên ổn',
    noi: 'giua',
    ch: [576, 587],
    chu: 'Linh khí mỗi năm một dày, cả tinh cầu cũng đang chậm rãi lớn thêm. Hắc Ma Sơn từ Hoàng Sa nay nằm cạnh Bình An Thành. Toàn Cầu Hội Võ đang tới hồi gay cấn, trẻ con ngồi trên vai cha mà xem.',
  },
  {
    ten: 'Có người đi lên',
    noi: 'giua',
    ch: [604, 605],
    chu: 'Phi Thăng Đài sáng một đêm rồi tắt. Bá Chủ đã rời Việt Long Tinh, đi rất lặng lẽ. Con đường ấy vẫn còn đó, chưa đóng lại. Quán trà đang đánh cược xem người kế tiếp là ai.',
  },
];

export interface BangHang {
  hang: number;
  /** đạo hiệu, có người không có */
  hieu?: string;
  ten: string;
  goc: string;
  tu: string;
}

export interface BangVang {
  ten: string;
  /** từ kỳ nào thì bảng này được truyền tay (0 là Luyện Khí Sơ kỳ) */
  tu: number;
  ghi: string;
  ds: BangHang[];
}

/** Bảng đầu (chương 58 và những chỗ truyện nhắc thứ hạng về sau), bảng mới (chương 345). Hạng truyện không nói thì bỏ trống, không tự bịa. */
export const HOANG_KIM_BANG: BangVang[] = [
  {
    ten: 'Bảng đầu',
    tu: 3,
    ghi: 'Đa Bảo Các và Thiên Cơ Điện cùng lập, chỉ ghi người chưa quá năm trăm tuổi đã tới Luyện Hư. Lập bảng xong, cả thế hệ này được gọi là Hoàng Kim Thời Đại.',
    ds: [
      { hang: 1, ten: 'Ma', goc: 'Không rõ thân phận', tu: 'Hợp Thể Hậu kỳ' },
      { hang: 2, ten: 'Thiên Sát', goc: 'Thất Sát Giáo', tu: 'Hợp Thể Trung kỳ' },
      { hang: 3, ten: 'Bá Lực Giao Quân', goc: 'U Nguyên', tu: 'Hợp Thể Sơ kỳ' },
      { hang: 4, hieu: 'Bảo Lung Tiên Tử', ten: 'Thiên Diệp Dao', goc: 'Đa Bảo Các', tu: 'Hợp Thể Sơ kỳ' },
      { hang: 5, ten: 'Tần Thiên', goc: 'Hoàng Sa', tu: 'Luyện Hư Viên mãn' },
      { hang: 10, hieu: 'Song Nguyệt Tiên Tử', ten: 'Diễm Nguyệt Kỳ', goc: 'Diễm gia, Băng Thiên', tu: 'Luyện Hư Hậu kỳ' },
      { hang: 49, hieu: 'Bách Diện Tiên Tử', ten: 'Tần Mộng Ảnh', goc: 'Băng Thiên', tu: 'Luyện Hư Sơ kỳ' },
      { hang: 51, hieu: 'Thủy Linh Tiên Tử', ten: 'Thủy Nương Khanh', goc: 'Hải Châu', tu: 'Luyện Hư Sơ kỳ' },
      { hang: 53, hieu: 'Bách Hoa Tiên Tử', ten: 'Tô Nhan', goc: 'Tông chủ Bách Hoa Tông', tu: 'Luyện Hư Sơ kỳ' },
      { hang: 54, ten: 'Viên Giác Đại Vương', goc: 'Yêu tộc, U Nguyên', tu: 'Lục Chuyển Sơ kỳ' },
      { hang: 55, hieu: 'Nhã Băng Tiên Tử', ten: 'Cơ Nhã', goc: 'Hải Châu', tu: 'Luyện Hư Sơ kỳ' },
      { hang: 59, ten: 'Băng Dũng', goc: 'Tứ hoàng tử Băng Huyền Đế Quốc', tu: 'Luyện Hư Sơ kỳ' },
      { hang: 64, ten: 'Lâm Khánh', goc: 'Lâm gia, Băng Huyền Đế Quốc', tu: 'Luyện Hư kỳ' },
      { hang: 68, hieu: 'Địa Sát', ten: 'Lê Văn Luyện', goc: 'Thất Sát Giáo', tu: 'Luyện Hư Sơ kỳ' },
      { hang: 69, hieu: 'Phong Lưu Công Tử', ten: 'Lưu Phong', goc: 'U Nguyên', tu: 'Luyện Hư Sơ kỳ' },
    ],
  },
  {
    ten: 'Tân bảng',
    tu: 18,
    ghi: 'Bảng viết lại sau trận Bạch Sa Hoàng Triều. Nhiều cái tên cũ rơi khỏi bảng, có người mất cả mạng.',
    ds: [
      { hang: 1, ten: 'Ma', goc: 'Hắc Ma Sơn', tu: 'Hợp Thể Viên mãn' },
      { hang: 2, ten: 'Thiên Sát', goc: 'Thất Sát Giáo', tu: 'Hợp Thể Hậu kỳ' },
      { hang: 3, ten: 'Độc Nhân', goc: 'Không rõ thân phận', tu: 'Hợp Thể Trung kỳ' },
      { hang: 4, ten: 'Bá Lực Giao Quân', goc: 'Tân tộc trưởng Giao Tộc', tu: 'Thất giai Trung kỳ' },
      { hang: 5, hieu: 'Bảo Lung Tiên Tử', ten: 'Thiên Diệp Dao', goc: 'Thánh nữ Đa Bảo Các', tu: 'Hợp Thể Sơ kỳ' },
      { hang: 6, hieu: 'Tinh Tú Tiên Tử', ten: 'Bạch Tố Mai', goc: 'Hậu Cung', tu: 'Thất giai Sơ kỳ' },
      { hang: 7, hieu: 'Thủy Hoang Tiên Tử', ten: 'Yên Nhược Tuyết', goc: 'Thánh nữ Bách Hoa Tông', tu: 'Luyện Hư Viên mãn' },
      { hang: 8, hieu: 'Thanh Sam Kiếm Khách', ten: 'Tần Thiên', goc: 'Huyền Hoàng Học Phủ', tu: 'Nửa bước Hợp Thể' },
      { hang: 9, hieu: 'Song Nguyệt Tiên Tử', ten: 'Diễm Nguyệt Kỳ', goc: 'Hậu Cung', tu: 'Luyện Hư Viên mãn' },
      { hang: 10, hieu: 'Yêu Nghiệt Công Tử', ten: 'Lạc Nam', goc: 'Hậu Cung Chi Chủ', tu: 'Hóa Thần Hậu kỳ' },
      { hang: 14, hieu: 'Bách Công Tử', ten: 'Bách Hiểu Sinh', goc: 'Thiếu chủ Bách Linh Học Phủ', tu: 'Luyện Hư Viên mãn' },
      { hang: 15, hieu: 'Linh Nga Tiên Tử', ten: 'Á Liên Nga', goc: 'Tướng quân Tinh Linh Nữ Quốc', tu: 'Luyện Hư Hậu kỳ' },
      { hang: 16, hieu: 'Bách Diện Tiên Tử', ten: 'Tần Mộng Ảnh', goc: 'Lão sư Thánh Linh Học Phủ', tu: 'Luyện Hư Hậu kỳ' },
      { hang: 17, hieu: 'Ma Anh Công Tử', ten: 'Lạc Vũ', goc: 'Lạc gia', tu: 'Luyện Hư Hậu kỳ' },
      { hang: 18, hieu: 'Nhã Băng Tiên Tử', ten: 'Cơ Nhã', goc: 'Hậu Cung', tu: 'Luyện Hư Hậu kỳ' },
      { hang: 19, hieu: 'Thủy Linh Tiên Tử', ten: 'Thủy Nương Khanh', goc: 'Phái chủ Hải Hồng Phái', tu: 'Luyện Hư Hậu kỳ' },
      { hang: 20, hieu: 'U Ảnh Tiên Tử', ten: 'U Cơ', goc: 'Đa Bảo Các', tu: 'Luyện Hư Trung kỳ' },
      { hang: 21, ten: 'Cơ Thiếu Hoàng', goc: 'Thiên Cơ Điện', tu: 'Luyện Hư Trung kỳ' },
      { hang: 22, hieu: 'Tốc Kiếm Tiên Tử', ten: 'Mộc Tử Âm', goc: 'Hậu Cung', tu: 'Luyện Hư Trung kỳ' },
      { hang: 23, hieu: 'Hải Công Tử', ten: 'Hải Phi Vân', goc: 'Thiếu chủ Hải Cung', tu: 'Luyện Hư Trung kỳ' },
      { hang: 24, hieu: 'Thủy Băng Tiên Tử', ten: 'Cơ Băng', goc: 'Hậu Cung', tu: 'Luyện Hư Trung kỳ' },
      { hang: 25, hieu: 'Trận Hoa Tiên Tử', ten: 'Hoa Ngọc Phượng', goc: 'Thánh nữ Bách Hoa Tông', tu: 'Lục cấp Chiến Trận Sư' },
      { hang: 33, hieu: 'Tử Dương Tiên Tử', ten: 'Diễm Hồng Liên', goc: 'Hậu Cung', tu: 'Luyện Hư Sơ kỳ' },
      { hang: 35, hieu: 'Nguyệt Dạ Tiên Tử', ten: 'Liễu Thi Cầm', goc: 'Gia chủ Liễu gia', tu: 'Luyện Hư Sơ kỳ' },
    ],
  },
];
