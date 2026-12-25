// Số liệu đột phá và Thiên Kiếp (T03, docs/12). Chỉ dữ liệu.

/** Lên từng đại cảnh giới: [tỷ lệ ngưng tụ, số đợt sét]. Dòng đầu là lên Trúc Cơ, dòng cuối là lên Độ Kiếp */
export const KIEP: [number, number][] = [
  [0.8, 3],
  [0.75, 5],
  [0.7, 7],
  [0.65, 9],
  [0.6, 11],
  [0.55, 13],
  [0.5, 15],
];

/** Mỗi lần trượt thì lần sau thêm bấy nhiêu, nhưng không quá mức trần */
export const KIEP_FAIL_BONUS = 0.1;
export const KIEP_RATE_MAX = 0.95;
/** Trượt ngưng tụ hay gục giữa kiếp: mất bấy nhiêu tu vi của kỳ */
export const KIEP_LOSS = 0.1;

/** Cả trận dài ít nhất bấy nhiêu giây, chia đều các đợt; đợt nào cũng dài ít nhất KIEP_WAVE_MIN */
export const KIEP_SEC = 60;
export const KIEP_WAVE_MIN = 12;
/** Ngồi ngưng tụ bấy nhiêu giây rồi mới biết thành hay trượt */
export const KIEP_TU = 2.2;
/** Nghỉ sau mỗi đợt, và lúc mây tụ trước tia đầu tiên */
export const KIEP_REST = 3;
export const KIEP_INTRO = 2.6;

/** Vòng đỏ báo trước, bán kính một tia, phần sinh lực đầy bị mất khi trúng */
export const KIEP_WARN = 0.9;
export const KIEP_R = 30;
export const KIEP_HIT = 0.2;
/** Quen sét (T44): mỗi lần bị đánh bật thì lần sau mỗi tia nhẹ đi bấy nhiêu phần, tối đa tới mức sau; qua kiếp là hết */
export const KIEP_QUEN: [number, number] = [0.15, 0.9];
/** Tia chính cuối đợt: to hơn, báo lâu hơn */
export const KIEP_BIG_R = 62;
export const KIEP_BIG_WARN = 1.5;
/** Tia rải quanh người chơi trong khoảng này */
export const KIEP_SPREAD = 140;

/** Đợt n có bấy nhiêu loạt (4 + 2n), hai loạt cách nhau ít nhất KIEP_GAP giây */
export const KIEP_VOLLEY: [number, number] = [4, 2];
export const KIEP_GAP = 1.15;

/** Linh căn Lôi quen với sét; Ma tu bị trời ghét, thêm đợt */
export const KIEP_LOI = 0.8;
export const KIEP_MA_WAVES = 2;

/**
 * Kiểu một loạt sét:
 * rai: một tia nhắm người, hai tia rải quanh
 * duoi: ba tia đuổi theo chân
 * vong: vòng tia quanh người chừa một lối, rồi một tia vào giữa
 * lon: tia chính, to và chậm, luôn khép lại đợt
 */
export type KiepVolley = 'rai' | 'duoi' | 'vong' | 'lon';

/** Thứ tự các loạt trong đợt 1, 2, 3 (đợt sau nữa dùng lại hàng cuối), hết hàng thì quay lại đầu */
export const KIEP_ORDER: KiepVolley[][] = [
  ['rai', 'rai', 'duoi'],
  ['rai', 'duoi', 'vong'],
  ['duoi', 'vong', 'rai', 'vong'],
];

/** Tâm và bán kính đứng được của mặt đài, theo src/data/the-gioi/van-kiep.ts */
export const KIEP_DAI = { x: 450, y: 330, r: 206 };
/** Đứng trong vòng này giữa đài thì bắt đầu được */
export const KIEP_TAM_R = 46;

/** Trời tối dần theo đợt: ánh sáng nền lúc yên và lúc đợt cuối */
export const KIEP_SANG: [number, number] = [0xa8b4e0, 0x5c6298];

/** Hai lần chớp sáng cả màn cách nhau ít nhất bấy nhiêu giây, để không bao giờ quá 3 lần trong một giây */
export const KIEP_FLASH_GAP = 0.4;

/** Lời dẫn khi lần đầu đặt chân lên đài. TODO-NOI-DUNG: thầy duyệt lời */
export const KIEP_LOI_DAN: [string, string][] = [
  ['ke', 'Bậc đá cuối cùng lùi lại dưới chân. Trước mặt chỉ còn một mặt đài tròn, và bốn bề là mây giông.'],
  ['he_thong', 'Vấn Kiếp Đài. Người tu hành bước lên đây để hỏi trời một câu: ta có đáng đi tiếp không.'],
  ['toi', 'Trời trả lời thế nào?'],
  ['he_thong', 'Bằng sét. Vòng đỏ dưới đất là chỗ sét sắp đánh, ký chủ bước ra là sống. Đứng lại thì khỏi hỏi lần hai.'],
  ['he_thong', 'Ra giữa đài mà ngưng tụ. Trượt thì mất chút tu vi, không mất mạng. Hệ Thống đã tính cả rồi.'],
];
