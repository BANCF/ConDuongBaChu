// Hộp thoại dùng chung: hỏi xác nhận và đặt đạo hiệu. Esc hoặc nút phụ là hủy.
import { $ } from '../core/env';
import type { NameResult } from '../save/name';

function bigButton(label: string, alt: boolean): HTMLButtonElement {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = alt ? 'big alt' : 'big';
  b.textContent = label;
  return b;
}

/** Đặt nội dung chung và trả về chỗ để nút; onCancel chạy khi đóng mà chưa đồng ý */
function openBase(title: string, body: string, onCancel?: () => void) {
  const dlg = $('#saveDlg') as HTMLDialogElement;
  const field = $('#saveDlgField') as HTMLElement;
  const btns = $('#saveDlgBtns') as HTMLElement;
  let done = false;
  $('#saveDlgTitle').textContent = title;
  $('#saveDlgBody').textContent = body;
  field.innerHTML = '';
  btns.innerHTML = '';
  dlg.addEventListener(
    'close',
    () => {
      if (!done) {
        onCancel?.();
      }
    },
    { once: true },
  );
  return {
    dlg,
    field,
    btns,
    finish: () => {
      done = true;
      dlg.close();
    },
  };
}

export function openCustomDialog(title: string, body: string, onCancel?: () => void) {
  return openBase(title, body, onCancel);
}

export function openConfirmDialog(
  title: string,
  body: string,
  confirmLabel: string,
  cancelLabel: string,
  onConfirm: () => void,
  onCancel?: () => void,
) {
  const { dlg, btns, finish } = openBase(title, body, onCancel);
  const cancelBtn = bigButton(cancelLabel, true);
  const confirmBtn = bigButton(confirmLabel, false);
  cancelBtn.onclick = () => dlg.close();
  confirmBtn.onclick = () => {
    finish();
    onConfirm();
  };
  btns.append(cancelBtn, confirmBtn);
  dlg.showModal();
  cancelBtn.focus();
}

export interface VersionSide {
  title: string;
  lines: string[];
  button: string;
  /** không có thì cột này chỉ để xem */
  onPick?: () => void;
}

/** Hai bản của một nhân vật đặt cạnh nhau, chọn một. Esc là để sau. */
export function openVersionDialog(title: string, body: string, sides: VersionSide[], onCancel?: () => void) {
  const open = $('#saveDlg') as HTMLDialogElement;
  if (open.open) {
    // đang có hộp thoại khác thì chờ nó đóng
    open.addEventListener('close', () => openVersionDialog(title, body, sides, onCancel), { once: true });
    return;
  }
  const { dlg, field, btns, finish } = openBase(title, body, onCancel);
  const grid = document.createElement('div');
  grid.className = 'ver-grid';
  for (const s of sides) {
    const col = document.createElement('section');
    const h = document.createElement('h3');
    h.textContent = s.title;
    const list = document.createElement('ul');
    for (const l of s.lines) {
      const li = document.createElement('li');
      li.textContent = l;
      list.append(li);
    }
    col.append(h, list);
    if (s.onPick) {
      const b = bigButton(s.button, false);
      b.onclick = () => {
        finish();
        s.onPick?.();
      };
      col.append(b);
    }
    grid.append(col);
  }
  field.append(grid);
  const later = bigButton('Để sau', true);
  later.onclick = () => dlg.close();
  btns.append(later);
  dlg.showModal();
  // màn thấp thì nút nằm dưới: vẫn phải thấy câu hỏi trước
  later.focus({ preventScroll: true });
  dlg.scrollTop = 0;
}

/** Cho xem một đoạn chữ và một nút làm việc với nó. onDo trả về chữ mới cho nút. */
export function openTextDialog(title: string, body: string, text: string, label: string, onDo: () => Promise<string>) {
  const { dlg, field, btns } = openBase(title, body);
  const area = document.createElement('textarea');
  area.className = 'chu-chep';
  area.readOnly = true;
  area.value = text;
  area.setAttribute('aria-label', title);
  field.append(area);
  const close = bigButton('Đóng', true);
  close.onclick = () => dlg.close();
  const act = bigButton(label, false);
  act.onclick = async () => {
    act.textContent = await onDo();
  };
  btns.append(close, act);
  dlg.showModal();
  act.focus({ preventScroll: true });
  area.setSelectionRange(0, 0);
  area.scrollTop = 0;
  dlg.scrollTop = 0;
}

/** Đặt đạo hiệu: nhân vật tạo từ trước khi có đạo hiệu, hoặc bản chơi thử đưa lên tài khoản. Cũng dùng để gõ đạo hiệu khi xóa tài khoản. onName trả về câu báo lỗi thì hỏi lại. */
export function openNameDialog(
  body: string,
  check: (raw: string) => NameResult,
  onName: (name: string) => void | Promise<string | null>,
  onCancel?: () => void,
  first = '',
  words = { title: 'Đặt đạo hiệu', ok: 'Lấy tên này' },
) {
  const { dlg, field, btns, finish } = openBase(words.title, body, onCancel);
  const input = document.createElement('input');
  input.type = 'text';
  input.id = 'renameInput';
  input.className = 'name-input';
  input.maxLength = 32;
  input.autocomplete = 'off';
  input.spellcheck = false;
  input.value = first;
  input.setAttribute('aria-label', 'Đạo hiệu');
  input.setAttribute('aria-describedby', 'renameErr');
  const err = document.createElement('p');
  err.id = 'renameErr';
  err.className = 'name-err';
  err.setAttribute('role', 'alert');
  err.hidden = true;
  field.append(input, err);

  const complain = (text: string) => {
    err.textContent = text;
    err.hidden = false;
    input.focus();
  };
  const submit = async () => {
    if (okBtn.disabled) {
      return;
    }
    const res = check(input.value);
    if (res.ok === false) {
      complain(res.error);
      return;
    }
    okBtn.disabled = true;
    const bad = await onName(res.name);
    okBtn.disabled = false;
    if (bad) {
      complain(bad);
      return;
    }
    if (dlg.open) {
      finish();
    }
  };
  input.onkeydown = (e) => {
    if (e.key === 'Enter' && !e.isComposing) {
      e.preventDefault();
      void submit();
    }
  };
  const cancelBtn = bigButton('Để sau', true);
  const okBtn = bigButton(words.ok, false);
  cancelBtn.onclick = () => dlg.close();
  okBtn.onclick = () => void submit();
  btns.append(cancelBtn, okBtn);
  dlg.showModal();
  input.focus();
}
