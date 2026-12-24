// Bảng các đại lục đã mở: khu nào thuộc đâu, bắt đầu ở đâu, linh thú nào canh giữ (T24, docs/40). Chỉ dữ liệu.
import type { RegionId, Zone, ZoneId } from '../../types';
import { BANG_THIEN_SECRET_ZONES, BANG_THIEN_SIDE_ZONE_IDS, BANG_THIEN_ZONES, BANG_THIEN_ZONE_IDS } from './bang-thien/khu';
import { HAI_CHAU_SECRET_ZONES, HAI_CHAU_ZONES } from './hai-chau/khu';
import { HOANG_SA_SECRET_ZONES, HOANG_SA_ZONES } from './hoang-sa/khu';
import { U_NGUYEN_SECRET_ZONES, U_NGUYEN_ZONES } from './u-nguyen/khu';
import { KIEP_ZONES } from './van-kiep';

export interface Continent {
  region: RegionId;
  /** khu 1: nhân vật chọn đại lục này bắt đầu ở đây, gục cũng tỉnh ở đây */
  home: ZoneId;
  /** khu chính theo thứ tự đi */
  main: ZoneId[];
  /** khu phụ và khu chính nó nối vào */
  side: { id: ZoneId; from: ZoneId }[];
  /** thành lớn, đi từ khu 1 (T35, docs/42) */
  city: ZoneId;
  /** các khu Trúc Cơ sau thành lớn, theo thứ tự đi */
  far: ZoneId[];
  /** khu hiểm ít người tới, rẽ từ một khu Trúc Cơ Hậu kỳ (T35 bước 2) */
  hiem: ZoneId;
  /** dòng phụ hiện khi gục rồi tỉnh lại */
  wake: string;
  /** linh thú canh giữ */
  beast: string;
}

/** Mọi khu đi lại được, trừ bí cảnh */
export const ZONES: Record<ZoneId, Zone> = { ...BANG_THIEN_ZONES, ...U_NGUYEN_ZONES, ...HOANG_SA_ZONES, ...HAI_CHAU_ZONES };

/** Bí cảnh và Vấn Kiếp Đài: khu riêng, không lưu vị trí bên trong */
export const SECRET_ZONES: Record<ZoneId, Zone> = {
  ...BANG_THIEN_SECRET_ZONES,
  ...U_NGUYEN_SECRET_ZONES,
  ...HOANG_SA_SECRET_ZONES,
  ...HAI_CHAU_SECRET_ZONES,
  ...KIEP_ZONES,
};

/** Đại lục đã dựng xong. Thứ tự này cũng là thứ tự ở thẻ Thế giới */
export const CONTINENTS: Continent[] = [
  {
    region: 'tuyet',
    home: 'bt_thon',
    main: BANG_THIEN_ZONE_IDS,
    side: [{ id: BANG_THIEN_SIDE_ZONE_IDS[0], from: 'bt_nguyen' }],
    city: 'bt_thanh',
    far: ['bt_linh', 'bt_ho', 'bt_dinh', 'bt_phe'],
    hiem: 'bt_vuc',
    wake: 'Tỉnh lại ở thôn',
    beast: 'Hàn Uyên Bạch Hổ',
  },
  {
    region: 'truc',
    home: 'un_trai',
    main: ['un_trai', 'un_truc', 'un_moc', 'un_dam'],
    side: [{ id: 'un_chieu', from: 'un_moc' }],
    city: 'un_thanh',
    far: ['un_co', 'un_tu', 'un_hoa', 'un_do'],
    hiem: 'un_mo',
    wake: 'Tỉnh lại bên ngọn đèn trại',
    beast: 'Thanh Lam Thương Long',
  },
  {
    region: 'viem',
    home: 'hs_tran',
    main: ['hs_tran', 'hs_coc', 'hs_thanh', 'hs_dai'],
    side: [{ id: 'hs_thach', from: 'hs_coc' }],
    city: 'hs_kim',
    far: ['hs_cot', 'hs_hiep', 'hs_lau', 'hs_kinh'],
    hiem: 'hs_nguc',
    wake: 'Tỉnh lại bên hồ Nguyệt Tuyền',
    beast: 'Xích Sa Chu Tước',
  },
  {
    region: 'dao',
    home: 'hc_thon',
    main: ['hc_thon', 'hc_van', 'hc_loan', 'hc_tieu'],
    side: [{ id: 'hc_dao', from: 'hc_loan' }],
    city: 'hc_thanh',
    far: ['hc_san', 'hc_loi', 'hc_long', 'hc_mu'],
    hiem: 'hc_uyen',
    wake: 'Sóng đưa về bãi Vọng Triều',
    beast: 'Thương Lãng Huyền Vũ',
  },
];
