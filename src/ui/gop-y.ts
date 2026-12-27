// Bảng góp ý nhanh: 4 câu chọn, ô chữ 500 ký tự, nút Chép kèm số bản, cảnh giới, vũ khí, loại máy (T99).
import { realmName } from '../core/char-sheet';
import { prog } from '../core/progress';
import { build, game, heroName } from '../core/state';
import { WEAPONS } from '../data/weapons';
import { BAN } from '../net/ban-moi';
import { detectDevice, feedbackText, GOP_Y_CAU, MAX_GOP_Y_CHU, type FeedbackAnswers } from '../net/gop-y';
import { copyText } from './chep';
import { openCustomDialog } from './dialog';

let hideNames: () => string[] = () => [];

export function setFeedbackNames(fn: () => string[]): void {
  hideNames = fn;
}

function currentRealm(): string {
  if (!game || game.mode === 'menu') {
    return 'Chưa vào trận';
  }
  return realmName(build.path[0], prog.realm, prog.stage);
}

function currentWeapon(): string {
  if (!game || game.mode === 'menu') {
    return 'Chưa chọn';
  }
  return build.wp.length ? build.wp.map((w) => WEAPONS[w].n).join(', ') : 'Tay không';
}

export function openFeedback(): void {
  const answers: FeedbackAnswers = {};
  const { dlg, field, btns } = openCustomDialog(
    'Góp ý',
    'Game không tự gửi gì đi. Chọn nhanh rồi bấm Chép để dán gửi cho người đã mời bạn.',
  );

  const form = document.createElement('div');
  form.className = 'gy-form';

  for (const q of GOP_Y_CAU) {
    const sec = document.createElement('div');
    sec.className = 'gy-nhom';
    const label = document.createElement('p');
    label.className = 'gy-hoi';
    label.textContent = q.label;
    const row = document.createElement('div');
    row.className = 'gy-hang';
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', q.label);
    for (const opt of q.options) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'gy-chon';
      btn.textContent = opt;
      btn.setAttribute('aria-pressed', 'false');
      btn.onclick = () => {
        const picked = answers[q.id] === opt ? undefined : opt;
        if (picked) {
          answers[q.id] = picked;
        } else {
          delete answers[q.id];
        }
        row.querySelectorAll<HTMLButtonElement>('.gy-chon').forEach((b) => {
          b.setAttribute('aria-pressed', String(b.textContent === picked));
        });
      };
      row.append(btn);
    }
    sec.append(label, row);
    form.append(sec);
  }

  const noteWrap = document.createElement('div');
  noteWrap.className = 'gy-nhom';
  const noteHead = document.createElement('div');
  noteHead.className = 'gy-dau-o';
  const noteLabel = document.createElement('label');
  noteLabel.className = 'gy-hoi';
  noteLabel.htmlFor = 'gyNote';
  noteLabel.textContent = 'Lời nhắn thêm';
  const counter = document.createElement('span');
  counter.className = 'gy-dem';
  counter.textContent = `0 / ${MAX_GOP_Y_CHU}`;
  noteHead.append(noteLabel, counter);

  const area = document.createElement('textarea');
  area.id = 'gyNote';
  area.className = 'gy-o';
  area.maxLength = MAX_GOP_Y_CHU;
  area.rows = 3;
  area.placeholder = 'Ghi điều bạn thích hoặc chỗ muốn sửa (không cần ghi tên hay email).';
  area.oninput = () => {
    if (area.value.length > MAX_GOP_Y_CHU) {
      area.value = area.value.slice(0, MAX_GOP_Y_CHU);
    }
    counter.textContent = `${area.value.length} / ${MAX_GOP_Y_CHU}`;
  };
  noteWrap.append(noteHead, area);

  const fallback = document.createElement('textarea');
  fallback.className = 'chu-chep';
  fallback.readOnly = true;
  fallback.hidden = true;
  fallback.setAttribute('aria-label', 'Nội dung góp ý để chép tay');

  form.append(noteWrap, fallback);
  field.append(form);

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'big alt';
  closeBtn.textContent = 'Đóng';
  closeBtn.onclick = () => dlg.close();

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'big';
  copyBtn.textContent = 'Chép';
  copyBtn.onclick = async () => {
    const touch = matchMedia('(pointer: coarse)').matches;
    const text = feedbackText({
      ban: BAN,
      realm: currentRealm(),
      weapon: currentWeapon(),
      device: detectDevice(navigator.userAgent, touch),
      answers,
      note: area.value,
      hide: [heroName, ...hideNames()],
    });
    const ok = await copyText(text);
    if (ok) {
      copyBtn.textContent = 'Đã chép';
      fallback.hidden = true;
    } else {
      copyBtn.textContent = 'Hãy bôi đen bên dưới để chép';
      fallback.value = text;
      fallback.hidden = false;
      fallback.select();
    }
  };

  btns.append(closeBtn, copyBtn);
  dlg.showModal();
  const firstOpt = form.querySelector<HTMLButtonElement>('.gy-chon');
  (firstOpt ?? copyBtn).focus({ preventScroll: true });
  dlg.scrollTop = 0;
}
