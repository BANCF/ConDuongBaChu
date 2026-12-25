// Hàng nút menu góc phải trên (docs/31): Nhân vật, Túi đồ, Tu luyện, Nhiệm vụ, Phúc lợi, Cài đặt. Chỉ có hình, không khung,
// tên nằm trong nhãn rê chuột (T52, nhan-nut.ts). Điện thoại dọc gập vào một nút, danh sách xổ xuống mới có chữ.
import { $ } from '../core/env';
import { hinhNet } from './hinh-net';
import { bareIcon } from './icons';
import { bookPage, closeBook, toggleBook } from './sach';
import { togglePause } from './screens';

/** Nút: [tranh nét cao, hình trong atlas để dùng khi chưa có tranh] */
const ICONS: Record<string, [string, string]> = {
  bChar: ['m/nhan_vat', 'i/mask'],
  bBag: ['m/tui', 'i/gourd'],
  bArts: ['m/tu_luyen', 'i/lotuslamp'],
  bQuest: ['m/nhiem_vu', 'i/scroll'],
  bQua: ['m/phuc_loi', 'i/qua'],
  bPause: ['m/cai_dat', 'i/bagua'],
  bMap: ['m/ban_do', 'i/compass'],
};

export const isMenuListOpen = () => $('#top').classList.contains('open');

export function closeMenuList() {
  $('#top').classList.remove('open');
  $('#bMenu').setAttribute('aria-expanded', 'false');
}

/** Nút gập menu ở điện thoại dọc: ba vạch vàng viền tối */
const BA_VACH =
  'data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 44"><defs><linearGradient id="v" x2="0" y2="1"><stop stop-color="#fff0c0"/><stop offset="1" stop-color="#d09a40"/></linearGradient></defs>${[
      11, 20, 29,
    ]
      .map((y) => `<rect x="8" y="${y}" width="28" height="5" rx="2.5" fill="url(#v)" stroke="#2a1608" stroke-width="1.6"/>`)
      .join('')}</svg>`,
  );

/** Ghép biểu tượng từ atlas; gọi sau khi hình đã tải */
export function paintMenuIcons() {
  ($('#bMenu img') as HTMLImageElement).src = BA_VACH;
  for (const [id, [m, f]] of Object.entries(ICONS)) {
    const img = $('#' + id + ' img') as HTMLImageElement | null;
    const src = img ? hinhNet(m) || bareIcon(44, f) : '';
    if (img && src && img.getAttribute('src') != src) {
      img.src = src;
    }
  }
}

export function initMenuBar() {
  const top = $('#top') as HTMLElement;
  top.addEventListener('pointerdown', (e) => e.stopPropagation());
  const wire = (id: string, fn: () => void) => {
    const b = $('#' + id) as HTMLButtonElement;
    b.onclick = () => {
      fn();
      b.blur();
    };
  };
  wire('bMenu', () => {
    const on = !top.classList.contains('open');
    top.classList.toggle('open', on);
    $('#bMenu').setAttribute('aria-expanded', String(on));
  });
  wire('bChar', () => {
    closeMenuList();
    toggleBook('nv');
  });
  wire('bBag', () => {
    closeMenuList();
    toggleBook('tui');
  });
  wire('bArts', () => {
    closeMenuList();
    // một nút cho hai trang: đang ở Vũ kỹ hoặc Công pháp thì bấm là đóng
    if (bookPage() == 'cp') {
      closeBook();
    } else {
      toggleBook('vk');
    }
  });
  wire('bQuest', () => {
    closeMenuList();
    toggleBook('viec');
  });
  wire('bQua', () => {
    closeMenuList();
    toggleBook('pl');
  });
  wire('bPause', () => {
    closeMenuList();
    togglePause();
  });
}
