// Hàng nút menu góc phải trên (docs/31): Nhân vật, Túi đồ, Tu luyện, Cài đặt. Nút Nhiệm vụ ẩn tới khi có T08 (phím T vẫn báo sắp có). Điện thoại dọc gập vào nút Mục.
import { $ } from '../core/env';
import { floatText } from '../core/effects';
import { game } from '../core/state';
import { makeIcon } from './icons';
import { bookPage, closeBook, toggleBook } from './sach';
import { togglePause } from './screens';

const ICONS: Record<string, string> = {
  bMenu: 'i/pagoda',
  bChar: 'i/mask',
  bBag: 'i/gourd',
  bArts: 'i/lotuslamp',
  bQuest: 'i/scroll',
  bPause: 'i/bagua',
};

const SOON: Record<string, string> = {
  bQuest: 'Nhiệm vụ: sắp có',
};

export function soonNotice(id: 'bQuest') {
  if (game?.p) {
    floatText(game.p.x, game.p.y - 46, SOON[id], '#f0cf82', 1.1);
  }
}

export const isMenuListOpen = () => $('#top').classList.contains('open');

export function closeMenuList() {
  $('#top').classList.remove('open');
  $('#bMenu').setAttribute('aria-expanded', 'false');
}

/** Ghép biểu tượng từ atlas; gọi sau khi hình đã tải */
export function paintMenuIcons() {
  for (const [id, f] of Object.entries(ICONS)) {
    const img = $('#' + id + ' img') as HTMLImageElement | null;
    if (img && !img.src) {
      img.src = makeIcon(f, null);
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
    soonNotice('bQuest');
  });
  wire('bPause', () => {
    closeMenuList();
    togglePause();
  });
}
