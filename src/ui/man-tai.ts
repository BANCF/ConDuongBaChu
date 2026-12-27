// Màn chờ tải hình: phần trăm, và nút tải lại khi mạng hỏng.
import { $ } from '../core/env';

/** Đã báo hỏng thì các file còn đang tải không được ghi phần trăm đè lên câu báo */
let hong = false;

export function showLoadPart(part: number) {
  if (hong) {
    return;
  }
  $('#loadText').textContent = `Đang mở sơn môn… ${Math.round(part * 100)}%`;
}

export function showLoadError() {
  hong = true;
  const box = $('#load') as HTMLElement;
  box.hidden = false;
  $('#loadText').textContent = 'Không tải được hình của game. Kiểm tra mạng rồi tải lại.';
  let again = box.querySelector('button') as HTMLButtonElement | null;
  if (!again) {
    again = document.createElement('button');
    again.type = 'button';
    again.className = 'big';
    again.onclick = () => location.reload();
    box.append(again);
  }
  again.textContent = 'Tải lại';
  again.focus();
}
