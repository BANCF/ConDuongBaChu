// Màn chờ tải hình: phần trăm, và nút tải lại khi mạng hỏng.
import { $ } from '../core/env';

export function showLoadPart(part: number) {
  $('#loadText').textContent = `Đang mở sơn môn… ${Math.round(part * 100)}%`;
}

export function showLoadError() {
  const again = document.createElement('button');
  again.type = 'button';
  again.className = 'big';
  again.textContent = 'Tải lại';
  again.onclick = () => location.reload();
  $('#loadText').textContent = 'Không tải được hình của game. Kiểm tra mạng rồi tải lại.';
  $('#load').append(again);
  again.focus();
}
