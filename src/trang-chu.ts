// Tương tác cho trang chủ tĩnh: đổi sáu binh khí, bật clip khi vào khung nhìn và cuộn mượt.
import './styles/chu.css';
import './styles/trang-chu.css';
import { khoiTaoNenDongTrangChu } from './trang-chu-nen';

khoiTaoNenDongTrangChu();

type MaBinhKhi = 'kiem' | 'dao' | 'thuong' | 'quyen' | 'cung' | 'truong';
type MucBinhKhi = readonly [ngan: string, day: string, hieu: string, an: string, moTa: string, nen: string];

const BINH_KHI: Record<MaBinhKhi, MucBinhKhi> = {
  kiem: [
    'Kiếm',
    'Thái Hư Lưu Quang Kiếm',
    'Kiếm Ảnh',
    'Khí ấn: Phi kiếm',
    'Bốn nhịp chém đâm linh hoạt, phóng kiếm khí và gọi phi kiếm bay quanh thân.',
    'tuyet',
  ],
  dao: [
    'Đao',
    'Đoạn Nhạc Huyền Sát Đao',
    'Đoạn Nhạc',
    'Khí ấn: Vết nứt',
    'Ba nhịp bổ nặng tay, nhảy chém nứt đất rồi kích nổ từ các khe nứt.',
    'viem',
  ],
  thuong: [
    'Thương',
    'Phá Quân Kinh Hồng Thương',
    'Phá Trận',
    'Khí ấn: Thương cắm',
    'Bốn nhịp đâm xuyên tầm trung, trúng đầu mũi đau hơn, cắm thương làm mốc nối trận.',
    'giua',
  ],
  quyen: [
    'Quyền',
    'Huyền Nhạc Trấn Ma Thủ',
    'Kình Khí',
    'Khí ấn: Quyền cương',
    'Năm nhịp áp sát đánh càng trúng càng nhanh, phát kình tạo khiên và tích quyền cương.',
    'truc',
  ],
  cung: [
    'Cung',
    'Trục Nguyệt Xuyên Tiêu Cung',
    'Truy Tinh',
    'Khí ấn: Tinh ấn',
    'Bắn xa càng đau với mũi đơn và ba mũi tỏa, gắn tinh ấn tăng sát thương.',
    'dao',
  ],
  truong: [
    'Trượng',
    'Cửu Khúc Linh Khu Trượng',
    'Linh Trận',
    'Khí ấn: Trận nhãn',
    'Phóng linh cầu và dộng trượng nổ vùng, đặt trận nhãn để các chiêu sau cùng phát.',
    'troi',
  ],
};

const giamDong = window.matchMedia('(prefers-reduced-motion: reduce)');
const nutList = [...document.querySelectorAll<HTMLButtonElement>('[data-bk]')];
const lay = (id: string): HTMLElement | null => document.getElementById(id);
const san = lay('bkSan');
const video = lay('bkVideo') as HTMLVideoElement | null;
const source = lay('bkSource') as HTMLSourceElement | null;
const nenImg = lay('bkNenImg') as HTMLImageElement | null;

let trongKhung = false;
let coClip = false;

function dongBoClip(): void {
  if (!video) return;
  if (trongKhung && coClip && !giamDong.matches) void video.play().catch(() => {});
  else video.pause();
}

function chonBinhKhi(ma: MaBinhKhi, datFocus = false): void {
  const [ngan, day, hieu, an, moTa, nen] = BINH_KHI[ma];
  for (const nut of nutList) {
    const chon = nut.dataset.bk === ma;
    nut.setAttribute('aria-selected', String(chon));
    nut.tabIndex = chon ? 0 : -1;
    if (chon && datFocus) nut.focus();
  }
  if (san) {
    san.dataset.ma = ma;
    san.setAttribute('aria-labelledby', `tab-${ma}`);
  }
  if (nenImg) nenImg.src = `./assets/hinh/the-gioi-${nen}.webp`;
  const datChu = (id: string, chu: string): void => {
    const el = lay(id);
    if (el) el.textContent = chu;
  };
  datChu('bkChuLon', ngan);
  datChu('bkChuHieu', hieu);
  datChu('bkTenDay', day);
  datChu('bkAn', an);
  datChu('bkMoTa', moTa);
  if (video && source) {
    coClip = false;
    video.classList.remove('co-clip');
    video.pause();
    video.poster = `./assets/trang-chu/${ma}.webp`;
    source.src = `./assets/trang-chu/${ma}.webm`;
    video.load();
  }
}

if (video) {
  video.addEventListener('loadeddata', () => {
    coClip = true;
    video.classList.add('co-clip');
    dongBoClip();
  });
  video.addEventListener('error', () => {
    coClip = false;
    video.classList.remove('co-clip');
  });
}

if (san && 'IntersectionObserver' in window) {
  new IntersectionObserver(
    (muc) => {
      trongKhung = muc.some((m) => m.isIntersecting);
      dongBoClip();
    },
    { threshold: 0.25 },
  ).observe(san);
}

giamDong.addEventListener('change', dongBoClip);

nutList.forEach((nut, i) => {
  nut.addEventListener('click', () => {
    const ma = nut.dataset.bk as MaBinhKhi | undefined;
    if (ma && ma in BINH_KHI) chonBinhKhi(ma);
  });
  nut.addEventListener('keydown', (e: KeyboardEvent) => {
    const ke =
      e.key === 'ArrowRight' || e.key === 'ArrowDown'
        ? (i + 1) % nutList.length
        : e.key === 'ArrowLeft' || e.key === 'ArrowUp'
          ? (i - 1 + nutList.length) % nutList.length
          : e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? nutList.length - 1
              : -1;
    if (ke < 0) return;
    e.preventDefault();
    const ma = nutList[ke].dataset.bk as MaBinhKhi | undefined;
    if (ma && ma in BINH_KHI) chonBinhKhi(ma, true);
  });
});

for (const link of document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')) {
  link.addEventListener('click', (e: MouseEvent) => {
    const id = link.getAttribute('href')?.slice(1);
    const dich = id ? lay(id) : null;
    if (!dich) return;
    e.preventDefault();
    dich.scrollIntoView({ behavior: giamDong.matches ? 'auto' : 'smooth', block: 'start' });
    history.replaceState(null, '', `#${id}`);
  });
}

const logoImg = lay('tcLogoImg') as HTMLImageElement | null;
const logoChu = lay('tcLogoChu');
if (logoImg && logoChu) {
  const hienChu = (): void => {
    logoImg.hidden = true;
    logoChu.hidden = false;
  };
  logoImg.addEventListener('error', hienChu);
  if (logoImg.complete && logoImg.naturalWidth === 0) hienChu();
}

// file cài chỉ có ở nơi thầy đặt nó cạnh trang; không có thì khỏi hiện nút hỏng
const taiApk = lay('taiApk') as HTMLAnchorElement | null;
if (taiApk) {
  void fetch(taiApk.href, { method: 'HEAD' })
    .then((r) => {
      taiApk.hidden = !r.ok || (r.headers.get('content-type') ?? '').includes('text/html');
    })
    .catch(() => {});
}
