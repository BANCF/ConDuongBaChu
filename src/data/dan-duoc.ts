// Đan dược (T34, docs/38 mục 10): mua ở Đa Bảo Các, thưởng nhiệm vụ. Giá ở data/gia.ts. Chỉ dữ liệu.
import type { GearStat } from './trang-bi';

export interface DanDef {
  n: string;
  ic: string;
  /** màu viên đan, cũng là màu dòng trạng thái */
  c: string;
  /** đan ngấm trong bao lâu, giây. Không có thì là đan hồi máu, uống bằng phím H */
  sec?: number;
  stat?: [GearStat, number][];
  d: string;
}

export const DAN: Record<string, DanDef> = {
  hoi_xuan: {
    n: 'Hồi Xuân Đan',
    ic: 'i/dan',
    c: '#9fe58a',
    d: 'Hồi 30% sinh lực. Bình đã cạn thì phím H tự uống viên này.',
  },
  hoi_hon: {
    n: 'Hồi Hồn Đan',
    ic: 'i/dan',
    c: '#ffe498',
    d: 'Dùng khi gục để hồi sinh tại chỗ với nửa sinh lực, miễn đòn 2 giây. Mỗi trận trùm dùng một lần.',
  },
  thanh_linh: {
    n: 'Thanh Linh Đan',
    ic: 'i/dan',
    c: '#8fd0ff',
    sec: 300,
    stat: [['mp', 0.3]],
    d: 'Linh lực hồi nhanh thêm 30% trong 5 phút.',
  },
  tat_phong: {
    n: 'Tật Phong Đan',
    ic: 'i/dan',
    c: '#c4f2cc',
    sec: 300,
    stat: [['spd', 0.1]],
    d: 'Chạy nhanh thêm 10% trong 5 phút.',
  },
  bao_linh: {
    n: 'Bạo Linh Đan',
    ic: 'i/dan',
    c: '#ff9a6a',
    sec: 300,
    stat: [['atk', 0.1]],
    d: 'Công tăng 10% trong 5 phút.',
  },
  thach_phu: {
    n: 'Thạch Phu Đan',
    ic: 'i/dan',
    c: '#d8bd8a',
    sec: 300,
    stat: [
      ['df', 0.15],
      ['max', 0.08],
    ],
    d: 'Thủ tăng 15%, sinh lực tăng 8% trong 5 phút.',
  },
  tu_linh: {
    n: 'Tụ Linh Đan',
    ic: 'i/dan',
    c: '#f4d873',
    sec: 600,
    stat: [['exp', 0.2]],
    d: 'Tu vi nhận từ yêu thú tăng 20% trong 10 phút.',
  },
};

/** Đan hồi máu: uống bằng phím H khi bình cạn */
export const DAN_HOI = 'hoi_xuan';
