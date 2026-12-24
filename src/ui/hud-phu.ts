// Phần thêm của màn chơi (T30): bảng tin, hàng trạng thái, cảnh báo ít máu, chữ trên thanh tu vi, khiên đè lên thanh máu.
import { danOn } from '../core/dan-duoc';
import { $ } from '../core/env';
import { clamp } from '../core/math';
import { danDienCap, expNeed, prog } from '../core/progress';
import { game } from '../core/state';
import { news } from '../core/tin';
import { activeArts } from '../core/cong-phap';
import { POWERS } from '../data/than-thong';
import { gradeColor } from '../core/pham-cap';
import { ARTS } from '../data/cong-phap';
import { DAN } from '../data/dan-duoc';
import { powerCount, powerWait } from '../skills/than-thong';
import { artCover } from './sach-mon';
import { cutIcon } from './sach-ve';

/** Dòng tin hiện bấy nhiêu giây rồi mờ dần */
const NEWS_SEC = 6;
const NEWS_SHOW = 4;

const setText = (e: HTMLElement, s: string) => {
  if (e.textContent !== s) {
    e.textContent = s;
  }
};

let newsSig = '';

function drawNews() {
  const el = $('#news') as HTMLElement;
  const now = game.t;
  const live = news.filter((n) => now - n.t < NEWS_SEC).slice(-NEWS_SHOW);
  const sig = live.map((n) => n.s + n.t).join('|');
  if (sig != newsSig) {
    newsSig = sig;
    el.innerHTML = live
      .map((n) => `<p style="--c:${n.c}">${n.s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]!)}</p>`)
      .join('');
  }
  // dòng cũ mờ dần trong 1,5 giây cuối
  el.querySelectorAll('p').forEach((p, i) => {
    const age = now - live[i].t;
    (p as HTMLElement).style.opacity = String(clamp((NEWS_SEC - age) / 1.5, 0, 1));
  });
  el.hidden = !live.length;
}

/** Trạng thái đang có trên người: khiên, liên hoàn, cuồng nộ, thần tốc, yêu hình, kim cương */
function drawBuffs() {
  const p = game.p;
  const L: [string, string][] = [];
  const sec = (t: number) => ` ${Math.ceil(t)}`;
  if (p.shieldHp > 0) {
    L.push([`Khiên ${Math.round(p.shieldHp)}`, '#f0cf82']);
  }
  if (p.link > 0 && p.linkT > 0) {
    L.push([`Liên hoàn ×${p.link}`, '#ffe6a0']);
  }
  if (p.rage > 0) {
    L.push(['Cuồng nộ' + sec(p.rage), '#ff7a5a']);
  }
  if (p.haste > 0) {
    L.push(['Thần tốc' + sec(p.haste), '#c4f2cc']);
  }
  if (p.form > 0) {
    L.push(['Yêu hình' + sec(p.form), '#ffb46a']);
  }
  if (p.steel > 0) {
    L.push(['Kim cương' + sec(p.steel), '#e6e6ff']);
  }
  // đan dược đang ngấm (T34): trên một phút thì ghi phút
  for (const [id, t] of game.mode == 'world' ? danOn() : []) {
    L.push([`${DAN[id].n} ${t >= 60 ? Math.ceil(t / 60) + ' phút' : Math.ceil(t)}`, DAN[id].c]);
  }
  const el = $('#buffs') as HTMLElement;
  const html = L.map(([s, c]) => `<i style="--c:${c}">${s}</i>`).join('');
  if (el.dataset.s !== html) {
    el.dataset.s = html;
    el.innerHTML = html;
  }
  el.hidden = !L.length;
}

/** Ô nhỏ của các công pháp đang vận (T33): đang hồi thì phủ tối, loại đếm đòn thì hiện còn mấy đòn nữa */
function drawPowers() {
  const el = $('#than') as HTMLElement;
  const list = game.mode == 'world' ? activeArts() : [];
  el.hidden = !list.length;
  const sig = list.map(([id]) => id).join();
  if (el.dataset.s !== sig) {
    el.dataset.s = sig;
    el.innerHTML = list
      .map(
        ([id]) =>
          `<span style="--c:${gradeColor(ARTS[id].g)}" title="${ARTS[id].n}: ${POWERS[id].n}"><img alt="" src="${cutIcon(artCover(id))}"><i></i><b></b></span>`,
      )
      .join('');
  }
  list.forEach(([id], i) => {
    const box = el.children[i] as HTMLElement;
    const wait = powerWait(id);
    const n = powerCount(id);
    box.style.setProperty('--k', String(clamp(wait / Math.max(0.1, POWERS[id].cd), 0, 1)));
    setText(box.lastElementChild as HTMLElement, n ? String(n[1] - n[0]) : wait >= 1 ? String(Math.ceil(wait)) : '');
  });
}

/** Dưới 30% sinh lực: viền đỏ nhịp tim, càng ít máu càng đậm */
function drawLowHp() {
  const p = game.p;
  const r = p.hp / p.max;
  const el = $('#lowHp') as HTMLElement;
  const on = r < 0.3 && p.hp > 0 && !game.over;
  el.hidden = !on;
  if (on) {
    const beat = 0.75 + 0.25 * Math.sin(game.t * (r < 0.15 ? 9 : 6));
    el.style.opacity = String(clamp((0.3 - r) / 0.3, 0.25, 1) * beat);
  }
}

/** Chữ trên thanh tu vi; khiên là vệt vàng đè dưới đáy thanh máu, không còn thanh trống riêng */
function drawBarsText() {
  const p = game.p;
  ($('#sh') as HTMLElement).classList.toggle('on', p.shieldHp > 0);
  if (game.mode != 'world') {
    return;
  }
  const pct = Math.floor(clamp(prog.exp / expNeed(), 0, 1) * 100);
  const full = prog.linhKhi >= danDienCap() && danDienCap() > 0;
  setText($('#xpT') as HTMLElement, `Tu vi ${pct}%${full ? ' · đan điền đầy' : ''}`);
}

export function drawHudExtras() {
  if (!game || game.mode == 'menu') {
    return;
  }
  drawNews();
  drawPowers();
  drawBuffs();
  drawLowHp();
  drawBarsText();
}
