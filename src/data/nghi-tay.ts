// Số liệu và câu nhắc nghỉ mắt sau mỗi 30 phút chơi liên tục (T99).

/** Khóa lưu giờ chơi theo ngày trong localStorage */
export const KHOA_GIO_CHOI = 'lkk.gio-choi';

/** Chỉ giữ dữ liệu giờ chơi của 7 ngày gần nhất */
export const GIU_SO_NGAY = 7;

/** Số phút chơi liên tục trước mỗi lần nhắc nghỉ */
export const NHAC_NGHI_PHUT = 30;

/** Số giây tương ứng với mỗi chặng nhắc nghỉ */
export const NHAC_NGHI_GIAY = NHAC_NGHI_PHUT * 60;

/** Ẩn tab hoặc rời trận đủ lâu bấy nhiêu giây thì coi như đã nghỉ tay */
export const NGHI_DU_GIAY = 5 * 60;

/** Ghi xuống bộ nhớ máy sau mỗi chừng này giây chơi thêm */
export const LUU_MOI_GIAY = 15;

/** Màu chữ của dòng tin nhắc nghỉ */
export const MAU_NHAC_NGHI = '#cfe4ff';

/** Các câu nhắc ngắn, xoay vòng theo số lần nhắc trong phiên */
export const CAU_NHAC_NGHI: readonly string[] = [
  'Bạn đã chơi {gio} liền, nghỉ mắt một chút rồi tu tiếp.',
  'Đã {gio} trôi qua, bạn đứng dậy vươn vai và uống ngụm nước nhé.',
  'Bạn đã luyện công {gio} liền, thả lỏng mắt và cổ tay một lát nhé.',
  'Chơi liền {gio} rồi, nghỉ tay vài phút cho mắt đỡ mỏi bạn nhé.',
];
