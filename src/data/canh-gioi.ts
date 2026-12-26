// Sức theo cảnh giới (T55, docs/62): lên bậc thì mạnh thêm bao nhiêu, chênh bậc thì ép nhau ra sao, quái ngoài thế giới khỏe chừng nào, linh lực và nhịp hồi. Chỉ dữ liệu.

/** Mỗi đại cảnh giới nhân chừng này, mỗi kỳ cộng thêm chừng này. Dùng chung cho người và quái: cùng kỳ thì ngang nhau */
export const CANH = { dai: 2.6, ky: 0.25 } as const;

/** Thân người mới tu ở Luyện Khí Sơ kỳ, chưa đồ, chưa mạch, chưa công pháp */
export const THAN_TRAN = { max: 200, atk: 20, df: 10 } as const;

/** Uy áp: quái hơn mình d kỳ, từ -4 tới +4 (ngoài khoảng thì lấy đầu mút): [đòn mình lên nó, đòn nó lên mình] */
export const UY_AP: Record<number, [number, number]> = {
  [-4]: [1.4, 0.45],
  [-3]: [1.3, 0.55],
  [-2]: [1.2, 0.7],
  [-1]: [1.1, 0.85],
  0: [1, 1],
  1: [0.77, 1.4],
  2: [0.6, 1.75],
  3: [0.47, 2.15],
  4: [0.37, 2.6],
};

/**
 * Quái ngoài thế giới khỏe hơn bảng gốc (data/foes.ts, data/quai.ts) bấy nhiêu: [sinh lực, công, giờ nghỉ giữa hai đòn].
 * Năm hàng: Luyện Khí Sơ kỳ, Trung kỳ, Hậu kỳ, Viên mãn, rồi từ Trúc Cơ trở lên. Hàng đầu nhẹ tay cho người mới.
 */
export const SUC_QUAI: Record<'thuong' | 'tinhAnh' | 'trum', [number, number, number][]> = {
  thuong: [
    [1, 0.9, 1.1],
    [1.6, 1.7, 0.82],
    [2.1, 2.2, 0.68],
    [2.3, 2.25, 0.64],
    [2.4, 2.3, 0.6],
  ],
  tinhAnh: [
    [1.25, 1.3, 1],
    [1.7, 1.7, 0.85],
    [1.8, 1.85, 0.8],
    [1.9, 1.95, 0.75],
    [2, 2, 0.7],
  ],
  trum: [
    [1.1, 1.25, 1],
    [1.1, 1.25, 1],
    [1.1, 1.3, 1],
    [1.15, 1.55, 0.72],
    [1.25, 1.55, 0.72],
  ],
};

/**
 * Đánh trùm bằng tay nghề, không lấy đồ đè (T78, docs/84). giuDo: phần tác dụng của đồ và đan còn lại (số mũ, 1 là còn đủ);
 * tran: một đòn nặng nhất lấy mấy phần sinh lực đầy; tam: trùm ở gần chừng này thì tính là đang đấu; duoc: một bình hồi mấy phần sinh lực, uống tiếp thì mỗi bình bớt duocGiam, đáy là duocDay;
 * quenDuoc: nghỉ uống bấy nhiêu giây thì dược lực về như cũ;
 * lien: trúng đòn báo trước liền nhau trong quenTrung giây thì mỗi lần nặng thêm bấy nhiêu, tối đa lienMax lần, và không đòn nào quá tranLien sinh lực đầy;
 * tranBong: trần một đòn của bóng trong Vấn Tâm Tháp, giữ như cũ vì bóng đã tính theo sức người leo.
 */
export const TRUM = {
  giuDo: 0.25,
  tran: 0.42,
  tam: 460,
  duoc: 0.3,
  duocGiam: 0.2,
  duocDay: 0.2,
  quenDuoc: 90,
  lien: 0.25,
  lienMax: 3,
  quenTrung: 12,
  tranLien: 0.8,
  tranBong: 0.345,
} as const;

/** Hai con sói Bạch Hổ gọi ra, so với sói ngoài bãi cùng cảnh giới */
export const SOI_TRIEU = { hp: 0.4, at: 0.6 } as const;

/** Quái đang vung đòn thì khựng ngắn hơn `ngat` giây không ngắt được và chỉ bị hất `hat` phần; khựng ngắn xong thì `nghi` giây sau mới khựng lại */
export const LI_DON = { ngat: 0.3, nghi: 0.9, hat: 0.35 } as const;

/** Linh lực tối đa: gốc, thêm mỗi kỳ, thêm mỗi đại cảnh giới */
export const LINH_LUC = { goc: 100, ky: 15, dai: 80 } as const;
/** Phần linh lực tối đa hồi mỗi giây: đang giao chiến, lúc yên, và cộng thêm khi ngồi thiền */
export const HOI_LINH = { danh: 0.045, yen: 0.04, thien: 0.07 } as const;
/** Phần sinh lực đầy hồi mỗi giây: ngoài trận năm giây, trong vùng an toàn, và khi ngồi thiền */
export const HOI_MAU = { yen: 0.025, anToan: 0.12, thien: 0.06 } as const;
