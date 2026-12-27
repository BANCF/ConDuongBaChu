// Treo máy ngồi thiền (T102, docs/109): đan điền cạn thì hấp thu linh khí đất trời, chậm hơn đi săn nhiều. Chỉ dữ liệu.

/** Bot đo 23/12: hạ khoảng 27 con mỗi phút. Mức này làm mốc "đi săn" để so */
export const SAN_MOI_PHUT = 27;
/** Ngồi thiền ở nơi linh khí vừa, không có gì trợ, bằng bấy nhiêu phần tu vi của một người đang đi săn */
export const TREO_PHAN = 0.1;
/** Cảnh giới càng cao, thần hồn càng rộng, hấp thu càng mạnh so với đi săn (T109, thầy giao). Tu vi cần để lên bậc tăng nhanh
 *  hơn tu vi mỗi con quái, nên để số này đứng yên thì càng lên cao ngồi thiền càng thấy yếu. */
export const TREO_BAC = [0.45, 0.6, 0.75, 0.95, 1.2, 1.5, 1.75, 2];
/** Nơi đậm, linh tuyền, công pháp, cơ duyên cộng lại chỉ kéo nhịp trong khoảng này */
export const TREO_TROI = [0.5, 1.8] as const;
/** Nhân tố kia lấy căn như vầy cho bớt chênh: ở linh tuyền nhanh hơn, nhưng không gấp đôi gấp ba */
export const TREO_MU = 0.5;

/** Mỗi ngày bấy nhiêu giây đầu hấp thu đủ nhịp, sau đó kinh mạch đã no, chỉ còn TREO_NO */
export const TREO_NGAY = 6 * 3600;
export const TREO_NO = 0.2;

/** Rời game khi đang thiền thì coi như bế quan: tính nhiều nhất bấy nhiêu giây một lần */
export const BE_QUAN_MAX = 10 * 3600;
/** Vắng chưa tới bấy nhiêu giây thì cộng lặng lẽ, không báo */
export const BE_QUAN_BAO = 60;

/** Sổ treo máy: ngày của sổ, số giây đã hấp thu đủ nhịp trong ngày, mốc giờ cuối cùng còn đang thiền (0 là không thiền) */
export interface SoTreo {
  ngay: number;
  dung: number;
  moc: number;
}
