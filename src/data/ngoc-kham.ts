// Dữ liệu ngọc khảm và tẩy luyện dòng phụ (T83, docs/91): sáu loại ngọc bậc 1 tới 8, số lỗ theo phẩm, tỉ lệ ghép, giá tẩy. Chỉ dữ liệu.
import type { GearStat } from './trang-bi';

export type NgocId = 'cong' | 'sinh' | 'thu' | 'bao' | 'chieu' | 'linh';

export interface NgocDef {
  id: NgocId;
  n: string;
  s: GearStat;
  /** giá trị ở bậc 8; bậc b cho v8 * b / 8 */
  v8: number;
  c: string;
  ic: string;
  d: string;
}

/** Sáu loại ngọc khảm, tên Hán Việt riêng, không trùng tài liệu truyện và dữ liệu có sẵn */
export const NGOC_KHAM: Record<NgocId, NgocDef> = {
  cong: {
    id: 'cong',
    n: 'Xích Tinh Ngọc',
    s: 'atk',
    v8: 0.02,
    c: '#ff6b57',
    ic: 'i/ngoc_huyet',
    d: 'Ngọc đỏ kết tinh sát khí, khảm vào trang bị giúp tăng lực công.',
  },
  sinh: {
    id: 'sinh',
    n: 'Bích Tủy Ngọc',
    s: 'max',
    v8: 0.025,
    c: '#68df86',
    ic: 'i/jade',
    d: 'Ngọc xanh mát đọng sinh cơ, khảm vào trang bị giúp tăng sinh lực tối đa.',
  },
  thu: {
    id: 'thu',
    n: 'Trầm Nham Ngọc',
    s: 'df',
    v8: 0.05,
    c: '#e8b654',
    ic: 'i/dia_mach_boi',
    d: 'Ngọc vàng nặng tựa đá núi, khảm vào trang bị giúp tăng sức phòng thủ.',
  },
  bao: {
    id: 'bao',
    n: 'Tử Tiêu Ngọc',
    s: 'crit',
    v8: 0.01,
    c: '#c884ff',
    ic: 'i/hac_dieu_boi',
    d: 'Ngọc tím ẩn tia sắc bén, khảm vào trang bị giúp tăng tỉ lệ bạo kích.',
  },
  chieu: {
    id: 'chieu',
    n: 'Thương Minh Ngọc',
    s: 'skill',
    v8: 0.02,
    c: '#62c2ff',
    ic: 'i/tran_hai_chau',
    d: 'Ngọc lam tụ linh quang, khảm vào trang bị giúp tăng sát thương chiêu thức.',
  },
  linh: {
    id: 'linh',
    n: 'Tố Nguyệt Ngọc',
    s: 'mp',
    v8: 0.05,
    c: '#8af0e6',
    ic: 'i/jade2',
    d: 'Ngọc trắng trong như nước trăng, khảm vào trang bị giúp tăng hồi linh lực.',
  },
};

export const NGOC_IDS: readonly NgocId[] = ['cong', 'sinh', 'thu', 'bao', 'chieu', 'linh'];

/** Bậc ngọc từ 1 tới 8; ghép 3 viên cùng bậc lên 1 viên bậc trên */
export const NGOC_MAX = 8;
export const NGOC_GHEP_CAN = 3;
/** Nút Ghép hết chỉ tự gộp tới bậc 5 (phần chắc chắn 100%) */
export const NGOC_GHEP_AN_TOAN = 5;

/** Tỉ lệ ghép (%) khi ghép 3 viên bậc 1..7 lên bậc 2..8. Hỏng mất 1 viên trong 3. */
export const NGOC_GHEP_TI_LE: readonly number[] = [100, 100, 100, 100, 70, 55, 40];

/** Số lỗ khảm theo tiểu phẩm: Hạ 0, Trung 1, Thượng 2, Cực 3 */
export const NGOC_LO: readonly number[] = [0, 1, 2, 3];

/** Tỉ lệ tinh anh rơi 1 viên ngọc bậc 1 */
export const NGOC_TINH_ANH_RATE = 0.1;

/** Giá gốc mỗi lần tẩy luyện (0 dòng khóa): yêu cốt 6, tinh thạch hệ bất kỳ 1; mỗi dòng khóa nhân đôi */
export const TAY_LUYEN = {
  yeuCot: 6,
  tinhThach: 1,
} as const;

/** Ngưỡng chất lượng dòng phụ so với mức cao nhất (AFFIX_ROLL[1]): dưới 80% xám, 80-90 lam, 90-97 tím, từ 97 vàng kim Cực trị */
export const DONG_PHU_MUC = {
  lam: 0.8,
  tim: 0.9,
  cuc: 0.97,
} as const;
