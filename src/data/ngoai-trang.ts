// Ngoại trang (T42, T63, docs/47, docs/69): chỉ đổi hình, không thêm chỉ số; riêng danh hiệu có sức từ T108 (danh-hieu.ts). Đổi bằng Duyên Ngọc kiếm được khi chơi, hoặc nhận từ lễ và mốc quà. Chỉ dữ liệu.
import { HIEU_MOI } from './danh-hieu';
import type { WearDef } from './ngoai-hinh';
import { NGOAI_TRANG_MOI, NT_AO_FX, NT_BO, NT_SANG, type NtAoFx, type NtBoDef, type NtDomId } from './ngoai-trang-moi';

export { NT_AO_FX, NT_BO, NT_SANG, type NtAoFx, type NtBoDef, type NtDomId };

/** Bảng bậc riêng cho ngoại trang, thêm bậc 4 Thần phẩm (không đụng PHAM) */
export const NT_PHAM = [
  { n: 'Hạ phẩm', c: '#d8d8d0' },
  { n: 'Trung phẩm', c: '#8fdc7a' },
  { n: 'Thượng phẩm', c: '#7fb8ff' },
  { n: 'Cực phẩm', c: '#c79bff' },
  { n: 'Thần phẩm', c: '#ff7a4a' },
] as const;

export type NtSlot = 'ao' | 'dau' | 'lung' | 'hao' | 'buoc' | 'hieu';
export const NT_SLOTS: [NtSlot, string][] = [
  ['ao', 'Y phục'],
  ['dau', 'Trên đầu'],
  ['lung', 'Sau lưng'],
  ['hao', 'Hào quang'],
  ['buoc', 'Vết chân'],
  ['hieu', 'Danh hiệu'],
];

/** Duyên Ngọc: chỉ kiếm bằng cách chơi, không bán bằng tiền */
export const DUYEN_NGOC = { n: 'Duyên Ngọc', c: '#ff9ec4', ic: 'i/duyen_ngoc' } as const;

export interface NtDef {
  n: string;
  o: NtSlot;
  d: string;
  /** độ quý 0 tới 4, chỉ để tô màu tên và viền thẻ */
  ph: 0 | 1 | 2 | 3 | 4;
  /** giá Duyên Ngọc ở Vân Cẩm Các; không có thì không bày bán */
  gia?: number;
  /** lấy ở đâu nếu không mua được */
  nguon?: string;
  /** lễ nào có món này: đang lễ thì đổi bằng vật của lễ, hết lễ mới bày bán */
  le?: string;
  /** áo và đồ đội đầu: nhuộm, đội lên thân nhân vật như trang bị */
  mac?: WearDef;
  /** màu chữ của danh hiệu */
  c?: string;
}

const BAC = ['#4d5468', '#8f98ad', '#cfd6e4', '#ffffff'];
const VANG = ['#6b3a1e', '#b0702a', '#e3b04c', '#ffe59a'];
const DEN = ['#12101a', '#231f30', '#3a3450', '#5a5478'];

export const NGOAI_TRANG: Record<string, NtDef> = {
  // ===== Y phục: đè lên màu áo, đai, giày =====
  ao_nguyet_bach: {
    n: 'Nguyệt Bạch Bào',
    o: 'ao',
    d: 'Áo trắng ngả lam như trăng rằm, viền bạc.',
    ph: 1,
    gia: 160,
    mac: {
      mau: {
        ao: ['#6d7fa6', '#a3b6d6', '#d6e3f5', '#ffffff'],
        phu: ['#3f5d92', '#6f93c8', '#a9c8ee', '#e6f3ff'],
        dai: BAC,
        giay: BAC,
      },
    },
  },
  ao_mac_van: {
    n: 'Mặc Vân Bào',
    o: 'ao',
    d: 'Áo đen tuyền, vân mây thêu chỉ vàng.',
    ph: 2,
    gia: 280,
    mac: { mau: { ao: DEN, phu: VANG, dai: VANG, giay: DEN } },
  },
  ao_dao_yeu: {
    n: 'Đào Yêu Y',
    o: 'ao',
    d: 'Sắc hồng đào mới nở, đai xanh lá non.',
    ph: 1,
    gia: 160,
    mac: {
      mau: {
        ao: ['#8f3558', '#cf6a8d', '#f3a7bd', '#ffe1e8'],
        phu: ['#3f7a4a', '#6fae6a', '#a9d98c', '#e2f7c2'],
        dai: ['#3f7a4a', '#6fae6a', '#a9d98c'],
        giay: ['#8f3558', '#cf6a8d', '#f3a7bd', '#ffe1e8'],
      },
    },
  },
  ao_tung_lam: {
    n: 'Tùng Lam Bào',
    o: 'ao',
    d: 'Xanh lá thông trong khói núi, nhìn lâu thấy dịu mắt.',
    ph: 1,
    gia: 160,
    mac: {
      mau: {
        ao: ['#123c3a', '#1f6b62', '#46a08e', '#a5dcc6'],
        phu: ['#5a4a24', '#94803f', '#cdbb6e', '#f3e8b0'],
        dai: ['#5a4a24', '#94803f', '#cdbb6e'],
        giay: ['#123c3a', '#1f6b62', '#46a08e', '#a5dcc6'],
      },
    },
  },
  ao_tan_duong: {
    n: 'Tàn Dương Bào',
    o: 'ao',
    d: 'Đỏ cam như mặt trời sắp lặn trên biển cát.',
    ph: 2,
    gia: 280,
    mac: {
      mau: {
        ao: ['#6e1c1a', '#b8402a', '#ee8140', '#ffd08a'],
        phu: ['#3b1730', '#6d2a4c', '#a8486a', '#e08a96'],
        dai: VANG,
        giay: ['#3b1730', '#6d2a4c', '#a8486a', '#e08a96'],
      },
    },
  },
  ao_hong_nhan: {
    n: 'Hồng Nhạn Y',
    o: 'ao',
    d: 'Áo đỏ thắm viền vàng, mặc đi chúc Tết là vừa.',
    ph: 2,
    gia: 420,
    le: 'xuan',
    mac: {
      mau: {
        ao: ['#5c0f1c', '#a81e2c', '#e0443c', '#ff9a78'],
        phu: VANG,
        dai: VANG,
        giay: ['#5c0f1c', '#a81e2c', '#e0443c', '#ff9a78'],
      },
    },
  },
  ao_truc_anh: {
    n: 'Trúc Ảnh Bào',
    o: 'ao',
    d: 'Lục trúc pha trắng, hợp ngày nắng lớn giữa năm.',
    ph: 2,
    gia: 420,
    le: 'doan_ngo',
    mac: {
      mau: {
        ao: ['#2f5a22', '#5c9438', '#9ccb5e', '#e3f6ae'],
        phu: ['#8f98ad', '#c3cbdc', '#e8edf6', '#ffffff'],
        dai: ['#8a2630', '#d0483e', '#f59a5c'],
        giay: ['#2f5a22', '#5c9438', '#9ccb5e', '#e3f6ae'],
      },
    },
  },
  ao_diep_vu: {
    n: 'Điệp Vũ Y',
    o: 'ao',
    d: 'Tím biếc chuyển lam như cánh bướm đêm.',
    ph: 3,
    gia: 460,
    mac: {
      mau: {
        ao: ['#2a1a5e', '#5536a8', '#8e6cea', '#d6c4ff'],
        phu: ['#0f4a6e', '#2486b4', '#5cc8ea', '#c8f4ff'],
        dai: ['#0f4a6e', '#2486b4', '#5cc8ea'],
        giay: ['#2a1a5e', '#5536a8', '#8e6cea', '#d6c4ff'],
      },
    },
  },
  // ===== Trên đầu =====
  dau_tram_mai: {
    n: 'Trâm Hoa Mai',
    o: 'dau',
    d: 'Cành mai vàng cài tóc.',
    ph: 1,
    gia: 260,
    le: 'xuan',
    mac: { do: 'tram_mai', cho: 'dau', y: 9, cai: true },
  },
  dau_mu_long: {
    n: 'Mũ Lông Tuyết',
    o: 'dau',
    d: 'Mũ lông trắng ấm tới mang tai.',
    ph: 1,
    gia: 260,
    le: 'dong_chi',
    mac: { do: 'mu_long', cho: 'dau', y: 10 },
  },
  dau_vong_hoa: {
    n: 'Vòng Hoa Dại',
    o: 'dau',
    d: 'Kết từ hoa ven đường, mỗi ngày một màu.',
    ph: 0,
    gia: 80,
    mac: { do: 'vong_hoa', cho: 'dau', y: 10, cai: true },
  },
  dau_dai_lua: {
    n: 'Dải Lụa Đỏ',
    o: 'dau',
    d: 'Buộc ngang trán, đuôi lụa bay sau gáy.',
    ph: 0,
    gia: 80,
    mac: { do: 'dai_lua', cho: 'dau', y: 11, cai: true },
  },
  // ===== Sau lưng =====
  lung_kiem_hap: {
    n: 'Kiếm Hạp',
    o: 'lung',
    d: 'Hộp gỗ mun đựng năm thanh kiếm, nặng nhưng oai.',
    ph: 1,
    gia: 200,
    mac: { do: 'kiem_hap', cho: 'lung' },
  },
  lung_bau_ruou: {
    n: 'Bầu Rượu Lớn',
    o: 'lung',
    d: 'Bầu to bằng nửa người, bên trong thật ra là trà.',
    ph: 0,
    gia: 100,
    mac: { do: 'bau_ruou', cho: 'lung' },
  },
  lung_o_giay: {
    n: 'Ô Giấy',
    o: 'lung',
    d: 'Ô giấy dầu vẽ cành đào, đeo chéo sau lưng.',
    ph: 1,
    gia: 200,
    mac: { do: 'o_giay', cho: 'lung' },
  },
  lung_ho_cuu: {
    n: 'Tuyết Hồ Cừu',
    o: 'lung',
    d: 'Áo choàng lông cáo tuyết, đi gió bấc không run.',
    ph: 2,
    gia: 420,
    le: 'dong_chi',
    mac: { do: 'ho_cuu', cho: 'lung' },
  },
  lung_canh_hac: {
    n: 'Hạc Vũ Dực',
    o: 'lung',
    d: 'Đôi cánh lông hạc, đi thì khép, chạy thì xòe.',
    ph: 3,
    gia: 560,
    le: 'that_tich',
    mac: { do: 'canh_hac', cho: 'lung' },
  },
  lung_canh_diep: {
    n: 'Băng Điệp Dực',
    o: 'lung',
    d: 'Cánh bướm kết từ băng mỏng, đêm xuống tự sáng.',
    ph: 3,
    gia: 560,
    mac: { do: 'canh_diep', cho: 'lung' },
  },
  lung_den_long: {
    n: 'Cần Trúc Lồng Đèn',
    o: 'lung',
    d: 'Cần trúc treo lồng đèn giấy, soi đường đi đêm.',
    ph: 2,
    gia: 420,
    le: 'trung_thu',
    mac: { do: 'den_long', cho: 'lung' },
  },
  // ===== Hào quang =====
  hao_kiem_anh: {
    n: 'Kiếm Ảnh Hoàn',
    o: 'hao',
    d: 'Sáu bóng kiếm nhỏ bay quanh người.',
    ph: 2,
    gia: 320,
  },
  hao_dai_sen: { n: 'Đài Sen Sáng', o: 'hao', d: 'Đóa sen ánh vàng nở dưới chân.', ph: 2, gia: 320 },
  hao_tuyet_vu: {
    n: 'Tuyết Vũ Hoàn',
    o: 'hao',
    d: 'Bông tuyết xoay chậm quanh người, không tan.',
    ph: 2,
    gia: 420,
    le: 'dong_chi',
  },
  hao_lua_xanh: {
    n: 'Lam Diễm Hoàn',
    o: 'hao',
    d: 'Bốn đốm lửa xanh lững lờ sau vai.',
    ph: 1,
    gia: 220,
  },
  hao_vong_sao: {
    n: 'Vòng Sao Đêm',
    o: 'hao',
    d: 'Một dải sao nhỏ quấn quanh, đi đâu theo đó.',
    ph: 3,
    gia: 460,
  },
  hao_trang_long: {
    n: 'Trăng Trong Lòng',
    o: 'hao',
    d: 'Vầng trăng tròn đi theo sau vai, lòng lặng thì trăng sáng.',
    ph: 3,
    nguon: 'Qua tầng 30 Vấn Tâm Tháp',
  },
  // ===== Vết chân =====
  buoc_canh_dao: { n: 'Cánh Đào', o: 'buoc', d: 'Mỗi bước rơi lại vài cánh hoa.', ph: 1, gia: 180 },
  buoc_vet_tuyet: {
    n: 'Vết Tuyết',
    o: 'buoc',
    d: 'Đi trên cát cũng để lại tuyết.',
    ph: 1,
    gia: 260,
    le: 'dong_chi',
  },
  buoc_muc_loang: {
    n: 'Mực Loang',
    o: 'buoc',
    d: 'Mỗi bước là một vệt mực vừa chấm.',
    ph: 1,
    gia: 180,
  },
  buoc_la_truc: {
    n: 'Lá Trúc',
    o: 'buoc',
    d: 'Lá xanh xoay tròn rồi tan vào gió.',
    ph: 0,
    gia: 100,
  },
  buoc_dom_lua: { n: 'Đốm Lửa', o: 'buoc', d: 'Tàn lửa lách tách theo gót giày.', ph: 1, gia: 180 },
  buoc_vet_sen: { n: 'Vết Sen', o: 'buoc', d: 'Bước tới đâu sen tím nở tới đó.', ph: 2, nguon: 'Qua tầng 20 Vấn Tâm Tháp' },
  // ===== Danh hiệu =====
  hieu_tan_tu: {
    n: 'Tân Tu Chăm Chỉ',
    o: 'hieu',
    d: 'Đủ bảy ngày đầu nhập giới.',
    ph: 0,
    nguon: 'Quà ngày thứ bảy',
    c: '#c8f0b8',
  },
  hieu_can_man: {
    n: 'Một Tháng Không Nghỉ',
    o: 'hieu',
    d: 'Điểm danh đủ 28 lần trong một tháng.',
    ph: 2,
    nguon: 'Rương điểm danh mốc 28',
    c: '#8fe6ff',
  },
  hieu_dong_chi: {
    n: 'Khách Đông Chí',
    o: 'hieu',
    d: 'Dự hội tuyết đủ mọi mốc.',
    ph: 1,
    nguon: 'Mốc cuối Hội Tuyết Đông Chí',
    c: '#d8f3ff',
  },
  hieu_du_xuan: { n: 'Khách Du Xuân', o: 'hieu', d: 'Dự hội xuân đủ mọi mốc.', ph: 1, nguon: 'Mốc cuối Hội Xuân', c: '#ffc0a0' },
  hieu_giua_ha: {
    n: 'Khách Giữa Hạ',
    o: 'hieu',
    d: 'Dự hội Đoan Ngọ đủ mọi mốc.',
    ph: 1,
    nguon: 'Mốc cuối Hội Đoan Ngọ',
    c: '#c4f090',
  },
  hieu_o_thuoc: {
    n: 'Khách Cầu Ô Thước',
    o: 'hieu',
    d: 'Dự hội Thất Tịch đủ mọi mốc.',
    ph: 1,
    nguon: 'Mốc cuối Hội Thất Tịch',
    c: '#d0c0ff',
  },
  hieu_trang_ram: {
    n: 'Khách Trăng Rằm',
    o: 'hieu',
    d: 'Dự hội trăng đủ mọi mốc.',
    ph: 1,
    nguon: 'Mốc cuối Hội Trăng Rằm',
    c: '#ffe59a',
  },
  hieu_van_tam: {
    n: 'Khách Vấn Tâm',
    o: 'hieu',
    d: 'Từng hỏi lòng mình tới tầng mười.',
    ph: 1,
    nguon: 'Qua tầng 10 Vấn Tâm Tháp',
    c: '#cfc4ff',
  },
  hieu_thu_vuong: { n: 'Kẻ Đuổi Thú Vương', o: 'hieu', d: 'Hạ mười Thú Vương.', ph: 2, nguon: 'Hạ 10 Thú Vương', c: '#ffb070' },
  hieu_hung_sao: { n: 'Người Hứng Sao', o: 'hieu', d: 'Dự ba mươi lần kỳ ngộ.', ph: 2, nguon: 'Dự 30 kỳ ngộ', c: '#fff3c4' },
  // Danh hiệu từ Sổ công tích (T79)
  hieu_tieu_danh: {
    n: 'Tiểu Danh Đạo Giả',
    o: 'hieu',
    d: 'Bước đầu ghi tên vào sổ công tích của tu giới.',
    ph: 0,
    nguon: 'Công tích bậc 1',
    c: '#d8e8c8',
  },
  hieu_thanh_danh: {
    n: 'Thanh Danh Tu Sĩ',
    o: 'hieu',
    d: 'Tiếng lành đồn xa qua nhiều chặng tu hành và chinh chiến.',
    ph: 1,
    nguon: 'Công tích bậc 2',
    c: '#9fe6a0',
  },
  hieu_tu_hai: {
    n: 'Tứ Hải Hành Giả',
    o: 'hieu',
    d: 'Danh tiếng vang vọng khắp bốn biển đại lục.',
    ph: 2,
    nguon: 'Công tích bậc 3',
    c: '#80c8ff',
  },
  hieu_danh_chan: {
    n: 'Tứ Lục Kiêu Hùng',
    o: 'hieu',
    d: 'Một phương kiêu hùng được bốn đại lục cùng nhắc tên.',
    ph: 3,
    nguon: 'Công tích bậc 4',
    c: '#d4a8ff',
  },
  hieu_hien_hach: {
    n: 'Hiển Hách Tôn Giả',
    o: 'hieu',
    d: 'Uy danh hiển hách, công tích dày như núi.',
    ph: 3,
    nguon: 'Công tích bậc 5',
    c: '#ffd670',
  },
  hieu_luu_danh: {
    n: 'Vạn Cổ Lưu Danh',
    o: 'hieu',
    d: 'Bá nghiệp lưu danh ngàn đời trong sổ công tích.',
    ph: 4,
    nguon: 'Công tích bậc 6',
    c: '#ff9660',
  },
  hieu_vo_thuong: {
    n: 'Bất Bại Trảm Vương',
    o: 'hieu',
    d: 'Mười lần hạ chúa vùng mà không dính một đòn nào.',
    ph: 3,
    nguon: 'Công tích: Thân bất nhiễm trần bậc 3',
    c: '#ffb878',
  },
  hieu_van_ly: {
    n: 'Vạn Lý Độc Hành',
    o: 'hieu',
    d: 'Đặt chân qua năm mươi vùng đất khắp Việt Long Tinh.',
    ph: 2,
    nguon: 'Công tích: Dấu chân khắp chốn bậc 4',
    c: '#8ef0d8',
  },
  hieu_bach_nghe: {
    n: 'Bách Nghệ Đại Sư',
    o: 'hieu',
    d: 'Ba trăm lượt rèn đúc, tinh luyện ở lò rèn.',
    ph: 3,
    nguon: 'Công tích: Khách quen lò rèn bậc 4',
    c: '#ffe48a',
  },
  ...HIEU_MOI,
  ...NGOAI_TRANG_MOI,
};
