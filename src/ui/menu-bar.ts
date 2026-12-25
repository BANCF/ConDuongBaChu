// Hàng nút menu góc phải trên (docs/31): Nhân vật, Túi đồ, Tu luyện, Nhiệm vụ, Phúc lợi, Cài đặt. Chỉ có hình, không khung,
// tên nằm trong nhãn rê chuột (T52, nhan-nut.ts). Điện thoại dọc gập vào một nút, danh sách xổ xuống mới có chữ.
import { $ } from '../core/env';
import { hinhNet } from './hinh-net';
import { bareIcon } from './icons';
import { bookPage, closeBook, toggleBook } from './sach';
import { togglePause } from './screens';

/** Nút: [tranh nét cao, hình trong atlas để dùng khi chưa có tranh] */
const ICONS: Record<string, [string, string]> = {
  bMenu: ['i/pagoda', 'i/pagoda'],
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

/** Ghép biểu tượng từ atlas; gọi sau khi hình đã tải */
export function paintMenuIcons() {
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
