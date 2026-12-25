// Kỳ ngộ theo giờ (T41, docs/47): cứ 20 phút một lần, mỗi lần mở 8 phút, ở một khu hợp sức trong đại lục đang đứng. Chỉ dữ liệu.
import type { Qua } from './phuc-loi';

export type KnId = 'linh' | 'thu' | 'sao' | 'vuong';

/** Nhịp và thời gian mở, tính bằng mili giây của đồng hồ thật; mọi người chơi thấy cùng một lịch */
export const KN_NHIP = 20 * 60_000;
export const KN_MO = 8 * 60_000;
/** Báo trước bấy lâu trên màn hình */
export const KN_BAO = 3 * 60_000;
export const KN_THU_TU: KnId[] = ['linh', 'thu', 'sao', 'vuong'];

export const KY_NGO: Record<KnId, { n: string; ic: string; c: string; bao: string; chu: string }> = {
  linh: {
    n: 'Linh Triều',
    ic: 'i/crystal',
    c: '#8fe6ff',
    bao: 'linh khí dâng lên',
    chu: 'Linh khí trào khỏi mặt đất, kết thành đốm sáng quanh người. Chạm vào để hứng. Ngồi thiền trong khu này lúc đó hấp thụ nhanh gấp đôi.',
  },
  thu: {
    n: 'Thú Triều',
    ic: 'i/claw',
    c: '#ff9a78',
    bao: 'yêu thú kéo đàn',
    chu: 'Bốn đợt yêu thú tràn tới một bãi. Đứng trong vòng đỏ mà giữ, hạ hết đợt này đợt sau mới tới.',
  },
  sao: {
    n: 'Mưa Sao Sa',
    ic: 'i/nang',
    c: '#ffd98a',
    bao: 'sao rơi giữa ban ngày',
    chu: 'Năm khối đá trời rơi rải khắp khu. Tránh vòng đỏ lúc nó rơi, rồi đứng cạnh vài giây để lấy tinh thạch bên trong.',
  },
  vuong: {
    n: 'Thú Vương',
    ic: 'i/quan_vu',
    c: '#d6a0ff',
    bao: 'Thú Vương ra khỏi hang',
    chu: 'Một con đầu đàn to gấp rưỡi, máu dày, thỉnh thoảng gọi bầy và giậm đất. Vòng đỏ hiện thì tránh.',
  },
};

/** Số đo của từng loại */
export const KN_LINH = { can: 24, cungLuc: 7, moi: 0.45, tam: 24, gan: 80, xa: 260, khi: 0.02, tu: 0.35 } as const;
export const KN_THU = { dot: [5, 6, 7, 6], tam: 250, nghi: 1.6 } as const;
export const KN_SAO = { so: 5, cach: 3.5, bao: 1.7, r: 58, dau: 0.14, dao: 1.6, tam: 40 } as const;
export const KN_VUONG = { hp: 5, at: 1.15, to: 1.5, tam: 280, nhip: 4.6, bao: 1.05, r: 74, dau: 1.35, goi: 3 } as const;

/** Rương khi dự xong. Duyên Ngọc chỉ cho vài lần đầu trong ngày, các phần khác lần nào cũng có. */
export const KN_QUA: Qua = { coin: 70, tinh: 1, le: 12 };
export const KN_NGOC = { n: 8, lan: 5 } as const;
/** Mốc danh hiệu */
export const KN_HIEU = { tong: 30, vuong: 10 } as const;
