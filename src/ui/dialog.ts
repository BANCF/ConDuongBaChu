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

/** Đặt tên cho nhân vật tạo từ trước khi có đạo hiệu */
export function openNameDialog(
  body: string,
  check: (raw: string) => NameResult,
  onName: (name: string) => void,
  onCancel?: () => void,
) {
  const { dlg, field, btns, finish } = openBase('Đặt đạo hiệu', body, onCancel);
  const input = document.createElement('input');
  input.type = 'text';
  input.id = 'renameInput';
  input.className = 'name-input';
  input.maxLength = 32;
  input.autocomplete = 'off';
  input.spellcheck = false;
  input.setAttribute('aria-label', 'Đạo hiệu');
  input.setAttribute('aria-describedby', 'renameErr');
  const err = document.createElement('p');
  err.id = 'renameErr';
  err.className = 'name-err';
  err.setAttribute('role', 'alert');
  err.hidden = true;
  field.append(input, err);

  const submit = () => {
    const res = check(input.value);
    if (res.ok === false) {
      err.textContent = res.error;
      err.hidden = false;
      input.focus();
      return;
    }
    finish();
    onName(res.name);
  };
  input.onkeydown = (e) => {
    if (e.key === 'Enter' && !e.isComposing) {
      e.preventDefault();
      submit();
    }
  };
  const cancelBtn = bigButton('Để sau', true);
  const okBtn = bigButton('Lấy tên này', false);
  cancelBtn.onclick = () => dlg.close();
  okBtn.onclick = submit;
  btns.append(cancelBtn, okBtn);
  dlg.showModal();
  input.focus();
}
