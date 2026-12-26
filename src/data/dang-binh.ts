// Dữ liệu tám dạng binh khí Đợt A (T87): mã, tên, loại mẹ, mô tả nhịp, tên trọng kích và bảng nhịp đòn thường. Chỉ dữ liệu.
import type { ComboStep, WeaponId } from '../types';

export type DangId = 'song_kiem' | 'trong_kiem' | 'phu' | 'liem' | 'con' | 'trao' | 'no' | 'phien';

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

export const DANG_IDS: readonly DangId[] = ['song_kiem', 'trong_kiem', 'phu', 'liem', 'con', 'trao', 'no', 'phien'];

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
};
