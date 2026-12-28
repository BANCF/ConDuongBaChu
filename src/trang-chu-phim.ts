// Rạp phim của trang giới thiệu (T120): lời và mốc chiêu của mười hai phim, máy phát dùng chung cho binh khí và công pháp.
// Tên, chỉ số chép từ data của game để trang không kéo theo cả kho dữ liệu; bài kiểm trang-chu-phim giữ hai bên khớp nhau.

export type MaBinhKhi = 'kiem' | 'dao' | 'thuong' | 'quyen' | 'cung' | 'truong';

/** Một cảnh trong phim: giây bắt đầu, tên chiêu, mã vũ kỹ (cảnh đầu là đòn thường nên không có) */
export type Canh = readonly [tu: number, ten: string, ma?: string];

export interface MucBinhKhi {
  ngan: string;
  day: string;
  hieu: string;
  an: string;
  moTa: string;
  tam: string;
  canh: readonly Canh[];
}

export const BINH_KHI: Record<MaBinhKhi, MucBinhKhi> = {
  kiem: {
    ngan: 'Kiếm',
    day: 'Thái Hư Lưu Quang Kiếm',
    hieu: 'Kiếm Ảnh',
    an: 'Phi kiếm',
    moTa: 'Bốn nhịp chém đâm linh hoạt, phóng kiếm khí và gọi phi kiếm bay quanh thân.',
    tam: 'Gần và giữa',
    canh: [
      [0, 'Đòn thường'],
      [2, 'Vạn Kiếm Quy Khư', 'kiem_luan'],
      [4.9, 'Vạn Kiếm Thần Vực', 'kiem_vuc'],
    ],
  },
  dao: {
    ngan: 'Đao',
    day: 'Đoạn Nhạc Huyền Sát Đao',
    hieu: 'Đoạn Nhạc',
    an: 'Vết nứt',
    moTa: 'Ba nhịp bổ nặng tay, nhảy chém nứt đất rồi kích nổ từ các khe nứt.',
    tam: 'Gần, bổ nặng',
    canh: [
      [0, 'Đòn thường'],
      [2, 'Huyết Hải Vô Nhai', 'dao_huyethai'],
      [4.9, 'Hồng Hoang Phá Nhật', 'dao_hoang'],
    ],
  },
  thuong: {
    ngan: 'Thương',
    day: 'Phá Quân Kinh Hồng Thương',
    hieu: 'Phá Trận',
    an: 'Thương cắm',
    moTa: 'Bốn nhịp đâm xuyên tầm trung, trúng đầu mũi đau hơn, cắm thương làm mốc nối trận.',
    tam: 'Giữa',
    canh: [
      [0, 'Đòn thường'],
      [2, 'Thái Cổ Long Hồn Thương', 'thuong_co'],
      [4.9, 'Cửu Thiên Lôi Thương', 'thuong_trien'],
    ],
  },
  quyen: {
    ngan: 'Quyền',
    day: 'Huyền Nhạc Trấn Ma Thủ',
    hieu: 'Kình Khí',
    an: 'Quyền cương',
    moTa: 'Năm nhịp áp sát đánh càng trúng càng nhanh, phát kình tạo khiên và tích quyền cương.',
    tam: 'Áp sát',
    canh: [
      [0, 'Đòn thường'],
      [2, 'Cửu Sơn Trấn Thế', 'quyen_son'],
      [4.9, 'Bất Hủ Kim Vực', 'quyen_de'],
    ],
  },
  cung: {
    ngan: 'Cung',
    day: 'Trục Nguyệt Xuyên Tiêu Cung',
    hieu: 'Truy Tinh',
    an: 'Tinh ấn',
    moTa: 'Bắn xa càng đau với mũi đơn và ba mũi tỏa, gắn tinh ấn tăng sát thương.',
    tam: 'Xa',
    canh: [
      [0, 'Đòn thường'],
      [2, 'Cửu Nhật Phần Không', 'cung_cuunhat'],
      [4.9, 'Ngân Hà Xạ Nhật', 'cung_ngan'],
    ],
  },
  truong: {
    ngan: 'Trượng',
    day: 'Cửu Khúc Linh Khu Trượng',
    hieu: 'Linh Trận',
    an: 'Trận nhãn',
    moTa: 'Phóng linh cầu và dộng trượng nổ vùng, đặt trận nhãn để các chiêu sau cùng phát.',
    tam: 'Xa, đánh vùng',
    canh: [
      [0, 'Đòn thường'],
      [2, 'Tứ Tượng Hồng Hoang', 'truong_tutuong'],
      [4.9, 'Kiến Mộc Thần Vực', 'truong_lam'],
    ],
  },
};

export interface MucCongPhap {
  /** một câu kể công pháp */
  ke: string;
  /** thần thông và lúc nó ra */
  tt: string;
  khi: string;
  /** chỉ số tầng một ở ô chủ tu, đúng thứ tự trong data */
  so: readonly (readonly [ten: string, phanTram: number])[];
  lay: string;
}

export const CONG_PHAP: Record<string, MucCongPhap> = {
  khai_thien: {
    ke: 'Một niệm mở đường giữa cõi hỗn mang, rạch ngang bầu trời tách đôi sáng tối.',
    tt: 'Nhất Niệm Khai Thiên',
    khi: 'Ra khi tung chiêu: trời tối sầm, một đường sáng rạch đôi trận địa.',
    so: [
      ['Công', 10.5],
      ['Xuyên giáp', 9],
      ['Sát thương đòn thường', 9.5],
      ['Giảm hồi chiêu', 6],
    ],
    lay: 'Tàng Kinh Các',
  },
  thanh_tieu_loi_dien: {
    ke: 'Hút tinh hoa lôi tương chín tầng mây, một địch gục ngã liền kéo cột kiếp lôi từ đỉnh trời giáng xuống.',
    tt: 'Kiếp Lôi Diệt Thế',
    khi: 'Ra khi hạ một con quái mà quanh đó còn địch.',
    so: [
      ['Bạo kích', 6.5],
      ['Sát thương chiêu', 10.5],
      ['Giảm hồi chiêu', 6],
      ['Sát thương hệ', 18],
    ],
    lay: 'Hạ Lôi Tương Hóa Hình ở Lôi Trì Vân Uyên',
  },
  tinh_ha: {
    ke: 'Mượn ánh bảy vì sao giữa ngân hà hộ mệnh, từng ngôi sao lần lượt rơi xuống diệt địch.',
    tt: 'Quần Tinh Hộ Mệnh',
    khi: 'Bảy vì sao xoay quanh người, có quái tới gần thì tự rơi xuống.',
    so: [
      ['Bạo kích', 6.5],
      ['Sát thương chiêu', 10],
      ['Tu vi từ quái', 11],
      ['Tốc chạy', 9],
    ],
    lay: 'Tàng Kinh Các',
  },
  han_tuy_nguyet_dien: {
    ke: 'Luyện hàn tủy đáy vực vào cốt tủy, đón đòn địch liền mở nguyệt vực sương đóng cứng bốn phía.',
    tt: 'Hàn Tủy Nguyệt Vực',
    khi: 'Ra khi trúng đòn lúc đứng yên hay bị vây: thêm khiên rồi nổ băng.',
    so: [
      ['Thủ', 12],
      ['Sinh lực', 13],
      ['Giảm hồi chiêu', 5],
      ['Sát thương hệ', 17],
    ],
    lay: 'Hạ Hàn Tủy Hóa Hình ở Vô Quang Băng Uyên',
  },
  kim_o_huy_dien: {
    ke: 'Nuôi lửa tủy đá thành bóng Kim Ô chói rực, tung chiêu liền gọi vầng dương thiêu nát bầy địch.',
    tt: 'Kim Ô Phần Không',
    khi: 'Ra khi tung chiêu vào chỗ dồn từ hai quái, để lại lửa cháy.',
    so: [
      ['Công', 9],
      ['Bạo kích', 5.5],
      ['Sát thương chiêu', 9],
      ['Sát thương hệ', 16.5],
    ],
    lay: 'Hạ Địa Viêm Hóa Hình ở Phần Thiên Hỏa Ngục',
  },
  hao_kim_phap_kinh: {
    ke: 'Ngưng kim khí thành pháp tướng chói lòa sau vai, dồn bầy địch lại mà ép đôi chưởng xuống.',
    tt: 'Hạo Kim Lưỡng Chưởng',
    khi: 'Ra ở đòn kết khi trước mặt dồn từ hai quái.',
    so: [
      ['Công', 9],
      ['Thủ', 11],
      ['Xuyên giáp', 7.5],
      ['Sát thương hệ', 16],
    ],
    lay: 'Chỉ bán ở Tàng Kinh Các',
  },
};

const tietKiem = (): boolean => !!(navigator as { connection?: { saveData?: boolean } }).connection?.saveData;

export interface Rap {
  /** đổi sang phim khác; đang xem dở thì phim mới chạy tiếp luôn */
  chieu(ma: string, canh: readonly Canh[]): void;
  tua(giay: number): void;
}

/** Gắn máy phát vào một khung .rap: chỉ nạp và chạy khi khung ở trong màn hình, hiện tên chiêu theo mốc giây */
export function dungRap(
  khung: HTMLElement,
  giamDong: MediaQueryList,
  bao: { canh?: (i: number, phan: number) => void; het: () => void },
): Rap {
  const video = khung.querySelector('video')!;
  const nguon = khung.querySelector('source')!;
  const bia = khung.querySelector('img')!;
  const chu = khung.querySelector<HTMLElement>('.rap-chu')!;
  const nut = khung.querySelector<HTMLButtonElement>('.rap-dung')!;
  let canh: readonly Canh[] = [];
  let dang = -1;
  let trongKhung = false;
  let coPhim = false;
  // gọi load() là trình duyệt tải ngay dù có preload="none", nên chỉ gọi khi phim sắp chạy thật
  let canNap = true;
  let dung = giamDong.matches || tietKiem();

  const veNut = (): void => {
    nut.setAttribute('aria-pressed', String(dung));
    nut.textContent = dung ? 'Phát' : 'Dừng';
  };
  const nap = (): void => {
    if (!canNap) return;
    canNap = false;
    video.load();
  };
  const dongBo = (): void => {
    if (trongKhung && !dung) {
      nap();
      if (coPhim) void video.play().catch(() => {});
    } else {
      video.pause();
    }
  };
  const theoMoc = (): void => {
    if (!coPhim) return;
    const t = video.currentTime;
    let i = canh.length - 1;
    while (i > 0 && t < canh[i][0]) i--;
    if (i < 0) return;
    const het = canh[i + 1]?.[0] ?? (video.duration || canh[i][0] + 1);
    bao.canh?.(i, Math.min(1, Math.max(0, (t - canh[i][0]) / (het - canh[i][0]))));
    if (i === dang) return;
    dang = i;
    chu.textContent = canh[i][1];
    chu.classList.remove('vao');
    void chu.offsetWidth;
    chu.classList.add('vao');
  };

  video.addEventListener('loadeddata', () => {
    coPhim = true;
    video.classList.add('co-clip');
    dongBo();
  });
  // phim hỏng, máy không mở được webm hay đang chạy thì giải mã lỗi: giữ ảnh bìa và cất nút
  const hong = (): void => {
    coPhim = false;
    video.classList.remove('co-clip');
    nut.hidden = true;
  };
  nguon.addEventListener('error', hong);
  video.addEventListener('error', hong);
  video.addEventListener('timeupdate', theoMoc);
  video.addEventListener('ended', () => {
    dang = -1;
    bao.het();
  });
  nut.addEventListener('click', () => {
    dung = !dung;
    veNut();
    dongBo();
  });
  giamDong.addEventListener('change', () => {
    dung = giamDong.matches;
    veNut();
    dongBo();
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(
      (muc) => {
        trongKhung = muc[muc.length - 1].isIntersecting;
        dongBo();
      },
      { threshold: 0.35 },
    ).observe(khung);
  }
  veNut();

  return {
    chieu(ma, moi) {
      canh = moi;
      dang = -1;
      coPhim = false;
      video.pause();
      video.classList.remove('co-clip');
      nut.hidden = false;
      bia.src = `./phim/${ma}.webp`;
      nguon.src = `./phim/${ma}.webm`;
      chu.textContent = '';
      bao.canh?.(0, 0);
      canNap = true;
      dongBo();
    },
    tua(giay) {
      nap();
      video.currentTime = giay;
      theoMoc();
    },
  };
}
