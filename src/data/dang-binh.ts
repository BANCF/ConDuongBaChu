// Dữ liệu mười sáu dạng binh khí Đợt A và Đợt B (T87): mã, tên, loại mẹ, mô tả nhịp, tên trọng kích và bảng nhịp đòn thường. Chỉ dữ liệu.
import type { ComboStep, WeaponId } from '../types';

export type DangIdA = 'song_kiem' | 'trong_kiem' | 'phu' | 'liem' | 'con' | 'trao' | 'no' | 'phien';
export type DangIdB = 'nhuyen_kiem' | 'loan_dao' | 'kich' | 'dinh_ba' | 'hoan' | 'phi_dao' | 'cam' | 'phat_tran';
export type DangId = DangIdA | DangIdB;

export interface DangBinhDef {
  id: DangId;
  /** tên hiển thị ngắn */
  n: string;
  /** loại vũ khí mẹ để dùng chung bộ chiêu, khí ấn và thuần thục */
  me: WeaponId;
  /** câu mô tả nhịp đòn hiện trong thẻ món */
  d: string;
  /** tên và mô tả trọng kích của dạng */
  trongTen: string;
  trongMoTa: string;
  /** bảng nhịp đòn thường, cùng kiểu với src/data/combos.ts */
  buoc: ComboStep[];
  /** thời gian trễ đặt khí ấn ở nhịp kết */
  anTre: number;
}

export const DANG_IDS_A: readonly DangIdA[] = ['song_kiem', 'trong_kiem', 'phu', 'liem', 'con', 'trao', 'no', 'phien'];
export const DANG_IDS_B: readonly DangIdB[] = [
  'nhuyen_kiem',
  'loan_dao',
  'kich',
  'dinh_ba',
  'hoan',
  'phi_dao',
  'cam',
  'phat_tran',
];
export const DANG_IDS: readonly DangId[] = [...DANG_IDS_A, ...DANG_IDS_B];

export const DANG_BINH: Record<DangId, DangBinhDef> = {
  song_kiem: {
    id: 'song_kiem',
    n: 'Song kiếm',
    me: 'kiem',
    d: '6 nhịp nhanh nhẹ, hai lưỡi chém chéo so le, nhịp cuối xoay hai vòng. Lướt xong hai nhịp đầu ra liền tay.',
    trongTen: 'Song Trảm Giao Phong',
    trongMoTa: 'Tụ rồi phóng hai luồng kiếm khí chéo nhau xuyên hàng quái.',
    anTre: 0.22,
    buoc: [
      { duration: 0.22, coef: 0.56, frames: [5, 6, 7, 8] },
      { duration: 0.22, coef: 0.56, frames: [8, 7, 6, 5] },
      { duration: 0.24, coef: 0.62, frames: [5, 7, 8, 7] },
      { duration: 0.24, coef: 0.62, frames: [8, 6, 5, 6] },
      { duration: 0.26, coef: 0.66, frames: [5, 6, 7, 8] },
      { duration: 0.44, coef: 0.32, spin: 1, frames: [7] },
    ],
  },
  trong_kiem: {
    id: 'trong_kiem',
    n: 'Trọng kiếm',
    me: 'kiem',
    d: '2 nhịp rất nặng, vung cả thân, nhịp hai bổ xuống tạo sóng đất, đang vung khó bị ngắt.',
    trongTen: 'Chấn Địa Trọng Trảm',
    trongMoTa: 'Tụ lực bổ xuống tạo dải sóng đất dài đánh bật quái phía trước.',
    anTre: 0.34,
    buoc: [
      { duration: 0.66, coef: 1.5, frames: [5, 6, 7, 8] },
      { duration: 0.86, coef: 1.79, jump: 0.6, frames: [5, 6, 6, 8] },
    ],
  },
  phu: {
    id: 'phu',
    n: 'Phủ',
    me: 'dao',
    d: '3 nhịp nặng tay, nhịp ba quăng rìu bay ra rồi về tay, đường về cũng trúng quái.',
    trongTen: 'Toàn Phong Phủ',
    trongMoTa: 'Tụ lực quăng rìu xoáy bay xa hơn rồi quay về tay, chém cả hai lượt.',
    anTre: 0.3,
    buoc: [
      { duration: 0.48, coef: 0.98, frames: [5, 6, 7, 8] },
      { duration: 0.54, coef: 1.08, frames: [8, 7, 6, 5] },
      { duration: 0.78, coef: 1.1, frames: [5, 6, 7, 8] },
    ],
  },
  liem: {
    id: 'liem',
    n: 'Liêm',
    me: 'dao',
    d: '4 nhịp quét vòng rộng quanh người, kéo quái nhẹ vào trong; rìa lưỡi đánh mạnh hơn đánh sát.',
    trongTen: 'Đoạt Hồn Liêm',
    trongMoTa: 'Tụ lực quét vòng liêm cực rộng kéo quái vào rìa lưỡi rồi chém bùng.',
    anTre: 0.24,
    buoc: [
      { duration: 0.42, coef: 0.84, frames: [5, 6, 7, 8] },
      { duration: 0.42, coef: 0.84, frames: [8, 7, 6, 5] },
      { duration: 0.46, coef: 0.88, frames: [14, 15, 16, 17] },
      { duration: 0.58, coef: 0.93, spin: 1, frames: [7] },
    ],
  },
  con: {
    id: 'con',
    n: 'Côn',
    me: 'thuong',
    d: '5 nhịp quét hai phía, đánh cả trước lẫn sau, nhịp cuối chống côn đá xoay tròn.',
    trongTen: 'Phong Xa Côn',
    trongMoTa: 'Tụ lực xoay côn thành bánh xe đẩy quái hai phía; tụ đầy lao xoay xuyên hàng.',
    anTre: 0.22,
    buoc: [
      { duration: 0.3, coef: 0.74, frames: [5, 6, 7, 8] },
      { duration: 0.3, coef: 0.74, frames: [8, 7, 6, 5] },
      { duration: 0.34, coef: 0.86, frames: [14, 15, 16, 17] },
      { duration: 0.34, coef: 0.86, frames: [17, 16, 15, 14] },
      { duration: 0.52, coef: 1.23, spin: 1, jump: 0.7, frames: [7] },
    ],
  },
  trao: {
    id: 'trao',
    n: 'Trảo',
    me: 'quyen',
    d: '5 nhịp cào ba vệt, mỗi nhịp chồng vết rách chảy máu tới 5 tầng, đầy thì nhịp kế xé bùng.',
    trongTen: 'Đoạn Hồn Trảo',
    trongMoTa: 'Tụ lực vồ tới cào năm vệt lớn, kích nổ ngay mọi vết rách trên quái.',
    anTre: 0.18,
    buoc: [
      { duration: 0.21, coef: 0.29, frames: [5, 7, 7, 7] },
      { duration: 0.21, coef: 0.29, frames: [8, 8, 7, 7] },
      { duration: 0.24, coef: 0.35, frames: [8, 14, 14, 14] },
      { duration: 0.28, coef: 0.4, jump: 0.4, frames: [2, 2, 3, 3] },
      { duration: 0.46, coef: 0.58, frames: [5, 5, 7, 7] },
    ],
  },
  no: {
    id: 'no',
    n: 'Nỏ',
    me: 'cung',
    d: 'Bắn liên châu 3 mũi một loạt, 4 loạt thì nạp tên 0,9 giây; mũi đầu sau khi nạp xuyên cả hàng.',
    trongTen: 'Liên Châu Phá Giáp',
    trongMoTa: 'Tụ lực bắn loạt tên nặng xuyên thủng cả hàng quái mà không tốn băng tên.',
    anTre: 0.26,
    buoc: [
      { duration: 0.42, coef: 0.41, frames: [5, 6, 7, 7] },
      { duration: 0.42, coef: 0.41, frames: [5, 6, 7, 7] },
      { duration: 0.42, coef: 0.41, frames: [5, 6, 7, 7] },
      { duration: 1.32, coef: 0.42, frames: [5, 5, 6, 7] },
    ],
  },
  phien: {
    id: 'phien',
    n: 'Phiến',
    me: 'truong',
    d: '4 nhịp quạt ra lưỡi gió hình cánh cung quét ngang, nhịp cuối quạt lốc nhỏ đẩy quái ra.',
    trongTen: 'Cửu Thiên Cuồng Phong',
    trongMoTa: 'Tụ lực quạt ra trận gió xoáy lớn cuốn cắt và đẩy lùi quái phía trước.',
    anTre: 0.24,
    buoc: [
      { duration: 0.4, coef: 0.65, frames: [5, 6, 7, 8] },
      { duration: 0.4, coef: 0.65, frames: [8, 7, 6, 5] },
      { duration: 0.44, coef: 0.4, frames: [5, 6, 7, 8] },
      { duration: 0.64, coef: 0.29, frames: [6, 6, 8, 8] },
    ],
  },
  nhuyen_kiem: {
    id: 'nhuyen_kiem',
    n: 'Nhuyễn kiếm',
    me: 'kiem',
    d: '5 nhịp lưỡi mềm uốn như rắn, nhịp ba quấn vòng trúng cả quái đứng sau, nhịp cuối bật thẳng đâm xa.',
    trongTen: 'Linh Xà Xuyên Tâm',
    trongMoTa: 'Tụ lực vung lưỡi kiếm mềm quấn vòng rồi bật thẳng đâm xuyên cả hàng quái.',
    anTre: 0.22,
    buoc: [
      { duration: 0.28, coef: 0.61, frames: [5, 6, 7, 8] },
      { duration: 0.28, coef: 0.61, frames: [8, 7, 6, 5] },
      { duration: 0.36, coef: 0.7, frames: [14, 15, 16, 17] },
      { duration: 0.3, coef: 0.66, frames: [8, 6, 5, 6] },
      { duration: 0.5, coef: 1.09, frames: [7, 7, 7, 8] },
    ],
  },
  loan_dao: {
    id: 'loan_dao',
    n: 'Loan đao',
    me: 'dao',
    d: '4 nhịp bước lách sang bên rồi chém vòng lưng; chém trúng sau lưng quái sát thương mạnh hơn hẳn.',
    trongTen: 'Tật Ảnh Đoạn Bối',
    trongMoTa: 'Tụ lực lách bóng vòng ra sau lưng mục tiêu rồi chém song nguyệt cực mạnh.',
    anTre: 0.24,
    buoc: [
      { duration: 0.36, coef: 0.78, frames: [5, 6, 7, 8] },
      { duration: 0.36, coef: 0.78, frames: [8, 7, 6, 5] },
      { duration: 0.4, coef: 0.88, frames: [14, 15, 16, 17] },
      { duration: 0.56, coef: 1.24, spin: 1, frames: [7] },
    ],
  },
  kich: {
    id: 'kich',
    n: 'Kích',
    me: 'thuong',
    d: '4 nhịp đâm thẳng rồi móc kéo quái về gần, nhịp cuối vung ngang nửa vòng cực rộng.',
    trongTen: 'Bá Vương Hoành Kích',
    trongMoTa: 'Tụ lực đâm sâu móc gom quái lại rồi vung ngang nửa vòng quét bật cả đám.',
    anTre: 0.26,
    buoc: [
      { duration: 0.36, coef: 0.88, frames: [5, 6, 7, 7] },
      { duration: 0.38, coef: 0.92, frames: [8, 7, 6, 7] },
      { duration: 0.42, coef: 1.0, frames: [14, 15, 16, 17] },
      { duration: 0.62, coef: 1.58, frames: [5, 6, 8, 8] },
    ],
  },
  dinh_ba: {
    id: 'dinh_ba',
    n: 'Đinh ba',
    me: 'thuong',
    d: '4 nhịp đâm ba đường song song, nhịp cuối cắm đất phóng ba tia nước hoặc tia theo hệ.',
    trongTen: 'Tam Xoa Liệt Hải',
    trongMoTa: 'Tụ lực cắm mạnh đinh ba xuống đất, nứt mặt đất phóng năm tia sóng theo hệ.',
    anTre: 0.26,
    buoc: [
      { duration: 0.34, coef: 0.86, frames: [5, 6, 7, 7] },
      { duration: 0.34, coef: 0.86, frames: [8, 7, 7, 6] },
      { duration: 0.38, coef: 0.97, frames: [14, 15, 16, 17] },
      { duration: 0.62, coef: 1.0, jump: 0.45, frames: [6, 6, 8, 8] },
    ],
  },
  hoan: {
    id: 'hoan',
    n: 'Hoàn',
    me: 'quyen',
    d: 'Cặp vòng kim cương 4 nhịp ném vòng đập nảy qua hai quái rồi về tay; vòng chưa về thì đánh tay gần.',
    trongTen: 'Song Hoàn Toàn Chuyển',
    trongMoTa: 'Tụ lực tung cả cặp vòng xoáy lớn bay xa đập nảy rồi thu hồi cắt đôi hai lượt.',
    anTre: 0.2,
    buoc: [
      { duration: 0.3, coef: 0.47, frames: [5, 6, 7, 7] },
      { duration: 0.3, coef: 0.48, frames: [8, 7, 6, 7] },
      { duration: 0.34, coef: 0.53, frames: [14, 15, 16, 17] },
      { duration: 0.46, coef: 0.7, spin: 1, frames: [7] },
    ],
  },
  phi_dao: {
    id: 'phi_dao',
    n: 'Phi đao',
    me: 'cung',
    d: '5 nhịp phóng hai tới bốn dao xòe cắm lên quái tối đa sáu cái, nhịp cuối thu hồi hết dao xuyên lưng.',
    trongTen: 'Vạn Nhận Quy Tông',
    trongMoTa: 'Tụ lực phóng sáu phi đao xòe quạt ghim chặt rồi lập tức giật thu hồi xuyên hàng.',
    anTre: 0.24,
    buoc: [
      { duration: 0.32, coef: 0.44, frames: [5, 6, 7, 7] },
      { duration: 0.34, coef: 0.38, frames: [8, 7, 6, 7] },
      { duration: 0.34, coef: 0.4, frames: [5, 6, 7, 7] },
      { duration: 0.38, coef: 0.36, frames: [8, 7, 6, 7] },
      { duration: 0.56, coef: 0.58, frames: [6, 6, 8, 8] },
    ],
  },
  cam: {
    id: 'cam',
    n: 'Cầm',
    me: 'truong',
    d: '4 nhịp gảy đàn ra sóng âm cong hình quạt, bấm đúng nốt sáng sóng kế rộng hơn; nhịp cuối ba dây cùng rung.',
    trongTen: 'Cửu Tiêu Trấn Hồn Khúc',
    trongMoTa: 'Tụ lực gảy đại hợp âm phóng ba làn sóng âm quạt rộng chấn động cả vùng.',
    anTre: 0.24,
    buoc: [
      { duration: 0.42, coef: 0.49, frames: [5, 6, 7, 8] },
      { duration: 0.42, coef: 0.49, frames: [8, 7, 6, 5] },
      { duration: 0.44, coef: 0.53, frames: [5, 6, 7, 8] },
      { duration: 0.64, coef: 0.28, frames: [6, 6, 8, 8] },
    ],
  },
  phat_tran: {
    id: 'phat_tran',
    n: 'Phất trần',
    me: 'truong',
    d: '4 nhịp tơ trắng quất dài như roi mềm, nhịp ba cuốn đạn địch trả lại, nhịp cuối xoay khiên tơ đẩy quái.',
    trongTen: 'Ngân Ti Bất Diệt Trận',
    trongMoTa: 'Tụ lực tung nghìn tơ trắng quất rộng cuốn đạn địch trả ngược và dựng khiên hộ thân.',
    anTre: 0.24,
    buoc: [
      { duration: 0.38, coef: 1.1, frames: [5, 6, 7, 8] },
      { duration: 0.38, coef: 1.1, frames: [8, 7, 6, 5] },
      { duration: 0.46, coef: 1.24, frames: [14, 15, 16, 17] },
      { duration: 0.62, coef: 1.63, spin: 1, frames: [7] },
    ],
  },
};
