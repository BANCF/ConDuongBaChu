// Dữ liệu bộ riêng Phất trần (T111, docs/117): khí ấn Nút Vân Ti, 5 chiêu lĩnh ngộ, 4 vũ kỹ sách, 2 công pháp, 2 thần thông, 4 cặp ý cảnh. Chỉ dữ liệu.
import type { SkillInfo } from '../../types';
import type { BoBinhDef } from '../bo-binh';
import type { ArtDef } from '../cong-phap';
import type { PowerDef } from '../than-thong';

export const PHATTRAN_AN: BoBinhDef = {
  pre: 'phattran',
  an: {
    n: 'Nút Vân Ti',
    ic: 'i/phat_tran_linh',
    kieu: 'dat',
    d: 'Nút tơ trắng đặt trên sân nối nhau thành sợi căng; quái băng qua bị cứa và chậm, chiêu giật siết và cuốn đạn địch.',
  },
};

export const PHATTRAN_CHIEU: Record<string, SkillInfo> = {
  phattran_k: {
    n: 'Vân Ti Bố Võng',
    cd: 5,
    mp: 18,
    d: 'Vung chùm tơ trắng mảnh đặt 3 Nút Vân Ti nối thành tam giác tơ. Quái đang chậm hay sẵn 4 nút +42%.',
  },
  phattran_linh: {
    n: 'Dẫn Ti Khiên Hồn',
    cd: 6.5,
    mp: 24,
    d: 'Giật mạnh mọi sợi tơ kéo quái dọc theo dây và cứa nhiều nhịp. Giật trúng quái đang bị tơ làm chậm +42%.',
  },
  phattran_the: {
    n: 'Tịnh Trần Quyển Đạn',
    cd: 7.5,
    mp: 22,
    d: 'Xoay màn tơ khoác khiên 14%, cuốn đạn địch hóa Nút Vân Ti mới. Cuốn đạn hay sẵn 4 nút quanh thân +42%.',
  },
  phattran_hon: {
    n: 'Thiên Ti Thúc Phược',
    cd: 7.5,
    mp: 24,
    d: 'Khép siết vòng Nút Vân Ti co gọn về tâm, chậm 3 giây và khựng ngắn. Khép từ 4 nút hay quái chậm +44%.',
  },
  phattran_h: {
    n: 'Bạch Ti Tỏa Thiên Võng',
    cd: 15,
    mp: 40,
    d: 'Tiêu hết Nút Vân Ti đan đại lưới tơ trắng cứa 6 nhịp rồi giật nổ. Từ 4 Nút Vân Ti hay quái chậm +44%.',
  },
  phattran_quat: {
    n: 'Phất Tuyết Tảo Trần',
    cd: 10,
    mp: 60,
    g: 6,
    vung: 'tuyet',
    luc: 1,
    d: 'Quất ba roi tơ trắng mảnh hình quạt cuốn đạn địch, đặt thêm 1 Nút Vân Ti. Quái chậm hay cuốn đạn +42%.',
  },
  phattran_trien: {
    n: 'Triền Vân Phược Hải',
    cd: 11.5,
    mp: 116,
    g: 10,
    vung: 'dao',
    luc: 1,
    d: 'Giăng mạng tơ bát giác 1,8 giây cứa chậm nhiều nhịp rồi giật sập tâm. Từ 4 Nút Vân Ti hay quái chậm +44%.',
  },
  phattran_la: {
    n: 'Vạn Ti Thiên La Vực',
    cd: 15,
    mp: 194,
    g: 14,
    luc: 1,
    d: 'Mở lĩnh vực tơ bạc 2,6 giây với 6 trụ viền, cuốn đạn và giật cắt nhiều hồi. Có khiên hay 4 nút +44%.',
  },
  phattran_gioi: {
    n: 'Tịnh Thế Ngân Ti Giới',
    cd: 20,
    mp: 280,
    g: 18,
    luc: 1,
    d: 'Mở đại vực ngân ti 3,5 giây với 8 trụ viền, khiên 14%, lặng rồi búng đứt tơ. Từ 4 nút hay quái chậm +45%.',
  },
};

export const PHATTRAN_PHAP: Record<string, ArtDef> = {
  bach_ti_quyet: {
    n: 'Bạch Ti Tịnh Tâm Quyết',
    g: 10,
    el: 'thuy',
    bo: 'phat_tran',
    fx: { max: 0.14, df: 0.08, el: 0.12 },
    d: 'Vận thủy ý nuôi tơ phất trần, khi chịu đòn liền dựng khiên tơ và bung mạng trắng cứa chậm kẻ áp sát.',
    src: 'Tàng Kinh Các Hoàng Sa',
    shop: 1,
    vung: 'viem',
  },
  thien_ti_phat_dien: {
    n: 'Thiên Ti Tịnh Trần Điển',
    g: 17,
    el: 'bang',
    bo: 'phat_tran',
    fx: { max: 0.16, df: 0.09, skill: 0.085, el: 0.17 },
    d: 'Ngộ từ thiên lôi nơi Hồi Đạo Môn, lấy nghìn sợi tơ băng hóa giải sát khí rồi nối các nút cứa chậm cả đàn.',
    src: 'Hạ Kiếp Lôi Môn Tướng ở Hồi Đạo Môn',
    boss: 'mon_tuong',
  },
};

export const PHATTRAN_THAN: Record<string, PowerDef> = {
  bach_ti_quyet: {
    n: 'Ngân Ti Phản Phược',
    when: 'biDanh',
    cd: 6,
    v: 7.8,
    d: 'Khi bị đánh cầm Phất trần dựng khiên 12%, tung tơ cứa chậm {v} công quanh thân; từ 2 Nút Vân Ti +44%.',
  },
  thien_ti_phat_dien: {
    n: 'Ngân Ti Phược Lôi',
    when: 'ket',
    cd: 6.5,
    v: 6.8,
    d: 'Đòn kết cầm Phất trần giăng tơ nối các nút cứa chậm {v} công nhiều nhịp; quái chậm hay từ 3 nút +45%.',
  },
};

export const PHATTRAN_YC: Record<string, readonly [string, string]> = {
  phattran_quat: ['x_tap', 'x_giap'],
  phattran_trien: ['d_hoa', 'd_suong'],
  phattran_la: ['t_co', 't_don'],
  phattran_gioi: ['l_truyen', 'l_dinh'],
};
