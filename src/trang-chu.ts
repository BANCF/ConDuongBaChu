// Tương tác cho trang chủ tĩnh: đổi sáu binh khí, bật clip khi vào khung nhìn, lịch hôm nay và cuộn mượt.
import './styles/chu.css';
import './styles/trang-chu.css';
import { gioPhut, leTrang, luotToi, quayTrang, tinhTrang } from './trang-chu-lich';
import { khoiTaoNenDongTrangChu } from './trang-chu-nen';

khoiTaoNenDongTrangChu();

type MaBinhKhi = 'kiem' | 'dao' | 'thuong' | 'quyen' | 'cung' | 'truong';
type MucBinhKhi = readonly [ngan: string, day: string, hieu: string, an: string, moTa: string, tam: string];

const BINH_KHI: Record<MaBinhKhi, MucBinhKhi> = {
  kiem: [
    'Kiếm',
    'Thái Hư Lưu Quang Kiếm',
    'Kiếm Ảnh',
    'Phi kiếm',
    'Bốn nhịp chém đâm linh hoạt, phóng kiếm khí và gọi phi kiếm bay quanh thân.',
    'Gần và giữa',
  ],
  dao: [
    'Đao',
    'Đoạn Nhạc Huyền Sát Đao',
    'Đoạn Nhạc',
    'Vết nứt',
    'Ba nhịp bổ nặng tay, nhảy chém nứt đất rồi kích nổ từ các khe nứt.',
    'Gần, bổ nặng',
  ],
  thuong: [
    'Thương',
    'Phá Quân Kinh Hồng Thương',
    'Phá Trận',
    'Thương cắm',
    'Bốn nhịp đâm xuyên tầm trung, trúng đầu mũi đau hơn, cắm thương làm mốc nối trận.',
    'Giữa',
  ],
  quyen: [
    'Quyền',
    'Huyền Nhạc Trấn Ma Thủ',
    'Kình Khí',
    'Quyền cương',
    'Năm nhịp áp sát đánh càng trúng càng nhanh, phát kình tạo khiên và tích quyền cương.',
    'Áp sát',
  ],
  cung: [
    'Cung',
    'Trục Nguyệt Xuyên Tiêu Cung',
    'Truy Tinh',
    'Tinh ấn',
    'Bắn xa càng đau với mũi đơn và ba mũi tỏa, gắn tinh ấn tăng sát thương.',
    'Xa',
  ],
  truong: [
    'Trượng',
    'Cửu Khúc Linh Khu Trượng',
    'Linh Trận',
    'Trận nhãn',
    'Phóng linh cầu và dộng trượng nổ vùng, đặt trận nhãn để các chiêu sau cùng phát.',
    'Xa, đánh vùng',
  ],
};

const giamDong = window.matchMedia('(prefers-reduced-motion: reduce)');
const nutList = [...document.querySelectorAll<HTMLButtonElement>('[data-bk]')];
const lay = (id: string): HTMLElement | null => document.getElementById(id);
const san = lay('bkSan');
const video = lay('bkVideo') as HTMLVideoElement | null;
const source = lay('bkSource') as HTMLSourceElement | null;
const nenImg = lay('bkNenImg') as HTMLImageElement | null;

const nutDung = lay('bkDung');

let trongKhung = false;
let coClip = false;
let tuDung = false;

function dongBoClip(): void {
  if (!video) return;
  if (trongKhung && coClip && !tuDung && !giamDong.matches) void video.play().catch(() => {});
  else video.pause();
}

function chonBinhKhi(ma: MaBinhKhi, datFocus = false): void {
  const [ngan, day, hieu, an, moTa, tam] = BINH_KHI[ma];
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
  if (nenImg) nenImg.src = `./assets/trang-chu/${ma}.webp`;
  const datChu = (id: string, chu: string): void => {
    const el = lay(id);
    if (el) el.textContent = chu;
  };
  datChu('bkChuLon', ngan);
  datChu('bkChuHieu', hieu);
  datChu('bkTenDay', day);
  datChu('bkAn', an);
  datChu('bkTam', tam);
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
      // clip khai preload="none": lần đầu tới nơi phải tự gọi nạp, không thì nó đứng mãi ở ảnh bìa
      if (trongKhung && video && video.preload == 'none' && !giamDong.matches) {
        video.preload = 'auto';
        video.load();
      }
      dongBoClip();
    },
    { threshold: 0.25 },
  ).observe(san);
}

// khẩu quyết: từng câu loang ra một lần khi cuộn tới
const khauQuyet = lay('khau-quyet');
if (khauQuyet && 'IntersectionObserver' in window) {
  khauQuyet.classList.add('cho-hien');
  const xem = new IntersectionObserver(
    (muc) => {
      if (!muc.some((m) => m.isIntersecting)) return;
      khauQuyet.classList.add('hien');
      xem.disconnect();
    },
    { threshold: 0.3 },
  );
  xem.observe(khauQuyet);
}

giamDong.addEventListener('change', dongBoClip);

nutDung?.addEventListener('click', () => {
  tuDung = !tuDung;
  nutDung.setAttribute('aria-pressed', String(tuDung));
  nutDung.textContent = tuDung ? 'Phát' : 'Dừng';
  dongBoClip();
});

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
const taiApk = [lay('taiApk'), lay('taiApk2')].filter((e): e is HTMLAnchorElement => !!e);
if (taiApk.length) {
  void fetch(taiApk[0].href, { method: 'HEAD' })
    .then((r) => {
      const co = r.ok && !(r.headers.get('content-type') ?? '').includes('text/html');
      for (const a of taiApk) a.hidden = !co;
    })
    .catch(() => {});
}

// ===== Hôm nay =====

function veLich(): void {
  const t = Date.now();
  const dat = (id: string, chu: string): void => {
    const el = lay(id);
    if (el && el.textContent !== chu) el.textContent = chu;
  };
  const luot = luotToi(t, 6);
  const dang = t >= luot[0].tu;
  dat('hnTinh', dang ? `Kỳ ngộ ${tinhTrang(luot[0], t)}` : `Kỳ ngộ lúc ${gioPhut(luot[0].tu)}, ${tinhTrang(luot[0], t)}`);
  dat('hnTen', luot[0].ten);
  dat('hnChu', luot[0].chu);
  lay('hnLich')?.replaceChildren(
    ...luot.slice(1).map((l) => {
      const li = document.createElement('li');
      const gio = document.createElement('time');
      const ten = document.createElement('b');
      const con = document.createElement('span');
      gio.textContent = gioPhut(l.tu);
      ten.textContent = l.ten;
      con.textContent = tinhTrang(l, t);
      li.append(gio, ten, con);
      return li;
    }),
  );
  const le = leTrang(t);
  if (le) {
    dat('leTen', le.ten);
    dat('leNgay', le.ngay);
    dat('leChu', le.chu);
  }
  const quay = quayTrang(t);
  if (quay) {
    dat('vqCon', quay.con > 1 ? `Còn ${quay.con} ngày` : 'Ngày cuối');
    dat('vqTen', `Kỳ ${quay.ten}: một đôi kỳ trân chỉ có trong hai tuần này.`);
  }
}
if (lay('hnLich')) {
  veLich();
  // nửa phút một lần là đủ cho chữ tính bằng phút; trang đang ẩn thì khỏi vẽ
  setInterval(() => document.hidden || veLich(), 30_000);
  document.addEventListener('visibilitychange', () => document.hidden || veLich());
}
