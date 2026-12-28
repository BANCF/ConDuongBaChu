// Cỡ chữ vẽ trong cảnh theo màn (T118): điện thoại thấp nên tên và số sát thương nhỏ hơn máy tính. Chữ trong bảng thì theo --chu ở styles/main.css.

/** Cùng điều kiện với khối --chu trong main.css */
const MAN_NHO = '(max-height: 560px) and (orientation: landscape), (max-width: 600px) and (orientation: portrait)';
/** Tên người, tên quái, danh hiệu, lời nói */
const TEN_NHO = 0.74;
/** Số sát thương và chữ báo ngắn bật lên giữa trận; bạo kích lớn mấy cũng không quá trần này */
const SO_NHO = 0.62;
const SO_TRAN = 13;

let mq: MediaQueryList | null = null;
const manNho = (): boolean => typeof matchMedia === 'function' && (mq ??= matchMedia(MAN_NHO)).matches;

export const heTen = (): number => (manNho() ? TEN_NHO : 1);
/** Cỡ một số bật lên, theo độ lớn z của đòn; chưa nhân độ nảy và mật độ điểm ảnh */
export const coSo = (z: number): number => (manNho() ? Math.min(SO_TRAN, 16 * z * SO_NHO) : 16 * z);
