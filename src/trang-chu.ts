// Tương tác cho trang chủ tĩnh: phim binh khí, phim công pháp Linh cấp, khẩu quyết, lịch hôm nay và cuộn mượt.
import './styles/chu.css';
import './styles/trang-chu.css';
import { gioPhut, leTrang, luotToi, quayTrang, tinhTrang } from './trang-chu-lich';
import { khoiTaoNenDongTrangChu } from './trang-chu-nen';
import { BINH_KHI, CONG_PHAP, dungRap, type MaBinhKhi } from './trang-chu-phim';

khoiTaoNenDongTrangChu();

const giamDong = window.matchMedia('(prefers-reduced-motion: reduce)');
const lay = (id: string): HTMLElement | null => document.getElementById(id);
const datChu = (id: string, chu: string): void => {
  const el = lay(id);
  if (el) el.textContent = chu;
};

/** Hàng nút chọn phim: bấm hoặc phím mũi tên; hết phim thì tự sang phim kế tới khi người xem tự chọn */
function hangPhim(nutList: HTMLButtonElement[], ma: (n: HTMLButtonElement) => string, doi: (ma: string) => void) {
  let tuChon = false;
  let dang = 0;
  const chon = (i: number): void => {
    dang = i;
    nutList.forEach((n, k) => {
      n.setAttribute('aria-selected', String(k === i));
      n.tabIndex = k === i ? 0 : -1;
    });
    doi(ma(nutList[i]));
  };
  nutList.forEach((nut, i) => {
    nut.addEventListener('click', () => {
      tuChon = true;
      chon(i);
    });
    nut.addEventListener('keydown', (e: KeyboardEvent) => {
      const n = nutList.length;
      const ke =
        e.key === 'ArrowRight' || e.key === 'ArrowDown'
          ? (i + 1) % n
          : e.key === 'ArrowLeft' || e.key === 'ArrowUp'
            ? (i - 1 + n) % n
            : e.key === 'Home'
              ? 0
              : e.key === 'End'
                ? n - 1
                : -1;
      if (ke < 0) return;
      e.preventDefault();
      tuChon = true;
      chon(ke);
      nutList[ke].focus();
    });
  });
  return { chon, het: () => chon(tuChon ? dang : (dang + 1) % nutList.length) };
}

// ===== Binh khí =====
const bkRap = lay('bkRap');
const bkCanh = lay('bkCanh');
if (bkRap && bkCanh) {
  const hang = hangPhim(
    [...document.querySelectorAll<HTMLButtonElement>('[data-bk]')],
    (n) => n.dataset.bk!,
    (ma) => {
      const m = BINH_KHI[ma as MaBinhKhi];
      const san = lay('bkSan')!;
      san.dataset.ma = ma;
      san.setAttribute('aria-labelledby', `tab-${ma}`);
      datChu('bkChuLon', m.ngan);
      datChu('bkChuHieu', m.hieu);
      datChu('bkTenDay', m.day);
      datChu('bkAn', m.an);
      datChu('bkTam', m.tam);
      datChu('bkMoTa', m.moTa);
      bkCanh.replaceChildren(
        ...m.canh.map(([tu, ten]) => {
          const nut = document.createElement('button');
          nut.type = 'button';
          nut.textContent = ten;
          nut.addEventListener('click', () => rap.tua(tu));
          return nut;
        }),
      );
      rap.chieu(ma, m.canh);
    },
  );
  const rap = dungRap(bkRap, giamDong, {
    het: hang.het,
    canh: (i, phan) =>
      [...bkCanh.children].forEach((n, k) => {
        n.classList.toggle('dang', k === i);
        (n as HTMLElement).style.setProperty('--p', String(k < i ? 1 : k === i ? phan : 0));
      }),
  });
  hang.chon(0);
}

// ===== Công pháp Linh cấp =====
const cpRap = lay('cpRap');
if (cpRap) {
  const hang = hangPhim(
    [...document.querySelectorAll<HTMLButtonElement>('.cp-nut')],
    (n) => n.dataset.cp!,
    (ma) => {
      const m = CONG_PHAP[ma];
      const san = lay('cpSan')!;
      san.dataset.cp = ma;
      san.setAttribute('aria-labelledby', `tab-${ma}`);
      datChu('cpKe', m.ke);
      datChu('cpTt', m.tt);
      datChu('cpKhi', m.khi);
      datChu('cpLay', `Nơi lấy: ${m.lay}`);
      lay('cpSo')?.replaceChildren(
        ...m.so.map(([ten, so]) => {
          const li = document.createElement('li');
          const b = document.createElement('b');
          b.textContent = `+${String(so).replace('.', ',')}%`;
          li.append(b, ` ${ten}`);
          return li;
        }),
      );
      rap.chieu(ma, [
        [0, ''],
        [1, m.tt],
      ]);
    },
  );
  const rap = dungRap(cpRap, giamDong, { het: hang.het });
  hang.chon(0);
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
