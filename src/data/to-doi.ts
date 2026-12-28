// Số liệu tổ đội và cùng săn (O07B, docs/58).

/** Tối đa bấy nhiêu người một tổ */
export const TO_DU = 4;

/** Phần tu vi và thuần thục mỗi người nhận khi 1, 2, 3, 4 người cùng hạ một con */
export const TO_CHIA = [1, 0.8, 0.7, 0.65] as const;

/** Đứng cách con thú trong khoảng này lúc nó gục thì có phần */
export const TO_XA = 520;

/** Yêu thú cao hơn mình quá bấy nhiêu kỳ thì chỉ tính như cao hơn chừng này: không nhờ người mạnh kéo lên */
export const TO_VUOT = 4;

/** Linh thú, chúa vùng dai thêm chừng này cho mỗi người cùng đánh, tính từ người thứ hai */
export const TO_TRUM = 0.6;

/** Thù của người khác hơn người đang bị đuổi bấy nhiêu lần thì con thú quay sang; và người đó phải đứng trong khoảng này */
export const TO_THU = { hon: 1.25, xa: 230 } as const;

/** Gục thì nằm lại bấy lâu; đồng đội đứng trong `xa` đủ `can` giây thì dậy với `mau` sinh lực, `tru` giây không trúng đòn */
export const TO_CUU = { nam: 12, xa: 40, can: 3, mau: 0.35, tru: 1.5 } as const;

/** Lời mời: bấy giây không trả lời thì thôi; bị từ chối thì bấy giây sau mới mời lại được người đó */
export const TO_MOI = { cho: 25, chan: 60 } as const;

/** Lớp mạng của tổ, giây: báo tình hình mỗi bấy lâu; im bấy lâu thì ghi mất liên lạc, bấy lâu nữa thì coi như đã rời;
 *  còn một mình bấy lâu thì tổ tan; tải lại trang trong chừng này thì tự vào lại */
export const TO_MANG = { bao: 4, im: 12, bo: 60, tan: 60, nho: 600 } as const;

/** Màu của đồng đội trên đầu, trên bản đồ, trong khung tổ */
export const TO_MAU = '#8dffb0';
