// Hộp thoại ở cạnh dưới màn hình (T07, docs/25): mặt người nói, chữ hiện dần, lựa chọn cuối. Luật phiên nói chuyện ở core/thoai.ts.
import { actionOf } from '../core/tuy-chon';
import { $ } from '../core/env';
import { on } from '../core/events';
import { questOf } from '../core/nhiem-vu';
import { build, game } from '../core/state';
import { fillText, lastLine, speakerArt, speakerName, talkChoose, talkNext, talkSkip } from '../core/thoai';
import type { Cau } from '../types';
import { closeBigMap, isBigMapOpen } from './ban-do';
import { chanDung } from './chan-dung';
import { closeBook, isBookOpen } from './sach';
import { esc } from './sach-mon';
import { installBookArt } from './sach-ve';
import { closeSignpost, isSignpostOpen } from './signpost';
import { isKiepOpen } from './thien-kiep';
import { isSmithOpen } from './tho-ren';
import { rewardHtml } from './trang-nhiem-vu';

/** Số chữ hiện ra mỗi giây */
const CHARS_PER_SEC = 40;

const box = () => $('#thoai') as HTMLElement;
export const isTalkOpen = () => !!game?.talk;

/** Câu đang hiện: để biết khi nào phải dựng lại */
let line: Cau | null = null;
let full = '';
let from = 0;
let shown = -1;

const typed = () => shown >= full.length;

const face = (who: string): string => chanDung(who, who == 'toi' ? 'h/0/0/0' : speakerArt(who), 4);

/** Dựng khung cho câu mới. Chữ chưa tới lượt vẫn nằm sẵn trong khung, chỉ trong suốt, nên khung không nhảy. */
function drawLine() {
  const t = game.talk!;
  line = t.lines[t.i];
  const who = line[0];
  full = fillText(line, t.npc);
  from = performance.now();
  shown = -1;
  const b = box();
  b.classList.toggle('ke', who == 'ke');
  b.classList.toggle('ht', who == 'he_thong');
  b.classList.toggle('toi', who == 'toi');
  const mat = face(who);
  $('#thoaiMat').innerHTML = mat;
  $('#thoaiMat').hidden = !mat;
  const name = speakerName(who);
  $('#thoaiTen').textContent = name;
  $('#thoaiTen').hidden = !name;
  // trình đọc màn hình đọc cả câu một lần, không đọc từng chữ
  $('#thoaiDoc').textContent = name ? `${name}: ${full}` : full;
  $('#thoaiChon').innerHTML = '';
  $('#thoaiThuong').innerHTML = '';
  $('#bThoaiBo').hidden = t.lines.length < 2 || lastLine();
}

function drawChoices() {
  const t = game.talk!;
  const el = $('#thoaiChon') as HTMLElement;
  if (!lastLine() || !t.choices.length || el.childElementCount) {
    return;
  }
  el.innerHTML = t.choices
    .map(
      (c, i) =>
        `<button type="button" class="s-nut${i ? '' : ' son'}" data-ma="${c.ma}">${esc(c.chu)}<kbd aria-hidden="true">${i + 1}</kbd></button>`,
    )
    .join('');
  const q = t.sau.quest ? questOf(t.sau.quest) : undefined;
  $('#thoaiThuong').innerHTML = q ? `<b>${esc(q.ten)}</b> Thưởng: ${rewardHtml(q)}` : '';
  (el.firstElementChild as HTMLElement).focus({ preventScroll: true });
}

/** Gọi mỗi khung */
export function drawTalk() {
  if (!game) {
    return;
  }
  // đang mở sách, bản đồ, bảng thợ rèn thì các cảnh đang xếp hàng chờ
  game.banTay = isBookOpen() || isBigMapOpen() || isSmithOpen() || isKiepOpen() || !!game.kiep;
  const t = game.talk;
  const b = box();
  document.body.classList.toggle('noi', !!t);
  b.hidden = !t;
  if (!t) {
    line = null;
    return;
  }
  if (line !== t.lines[t.i]) {
    drawLine();
  }
  const n = shown < 0 ? 0 : shown;
  const want =
    n >= full.length ? full.length : Math.min(full.length, Math.floor(((performance.now() - from) / 1000) * CHARS_PER_SEC));
  if (want != shown) {
    shown = want;
    $('#thoaiHien').textContent = full.slice(0, shown);
    $('#thoaiAn').textContent = full.slice(shown);
  }
  b.classList.toggle('het', typed());
  if (typed()) {
    drawChoices();
  }
}

/** Bấm một lần thì hiện hết câu, lần nữa thì sang câu sau */
export function pressTalk() {
  if (!game?.talk) {
    return;
  }
  // máy chậm: bấm hai lần trong một khung thì câu mới chưa kịp hiện, dựng nó trước để không câu nào bị nhảy qua
  if (line !== game.talk.lines[game.talk.i]) {
    drawTalk();
  }
  if (!typed()) {
    from = -1e9;
    drawTalk();
    return;
  }
  talkNext();
}

/** Phím lúc đang nói chuyện. Mọi phím khác bị giữ lại, không rơi xuống trận đánh. */
export function talkKey(e: KeyboardEvent) {
  const code = actionOf(e.code);
  const btns = [...document.querySelectorAll<HTMLButtonElement>('#thoaiChon button')];
  if (code == 'Escape') {
    talkSkip();
  } else if (/^(Digit|Numpad)[1-9]$/.test(code) && btns[+code.slice(-1) - 1]) {
    talkChoose(btns[+code.slice(-1) - 1].dataset.ma!);
  } else if (btns.length && /^(Arrow|Key[AWSD]$|Tab)/.test(code)) {
    const i = btns.indexOf(document.activeElement as HTMLButtonElement);
    const back = /Left|Up|KeyA|KeyW/.test(code) || (code == 'Tab' && e.shiftKey);
    btns[(i + (back ? btns.length - 1 : 1)) % btns.length].focus();
  } else if (['KeyE', 'Enter', 'NumpadEnter', 'Space', 'KeyJ'].includes(code)) {
    if (e.repeat) {
      // giữ phím thì không trôi hết câu chuyện
    } else if (btns.length) {
      talkChoose((btns.find((b) => b == document.activeElement) ?? btns[0]).dataset.ma!);
    } else {
      pressTalk();
    }
  } else {
    return;
  }
  e.preventDefault();
}

export function initTalk() {
  const b = box();
  b.addEventListener('pointerdown', (e: Event) => e.stopPropagation());
  b.addEventListener('contextmenu', (e: Event) => e.preventDefault());
  b.addEventListener('click', (e: MouseEvent) => {
    const at = e.target as HTMLElement;
    const c = at.closest('[data-ma]') as HTMLElement | null;
    if (c) {
      talkChoose(c.dataset.ma!);
    } else if (at.closest('#bThoaiBo')) {
      talkSkip();
    } else if (!$('#thoaiChon').childElementCount) {
      pressTalk();
    }
  });
  on('talk', () => {
    if (!game?.talk) {
      return;
    }
    installBookArt();
    closeBook();
    if (isBigMapOpen()) {
      closeBigMap();
    }
    if (isSignpostOpen()) {
      closeSignpost();
    }
  });
}
