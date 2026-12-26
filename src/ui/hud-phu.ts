// Phần thêm của màn chơi (T30): bảng tin, hàng trạng thái, cảnh báo ít máu, chữ trên thanh tu vi, khiên đè lên thanh máu.
import { danOn } from '../core/dan-duoc';
import { $ } from '../core/env';
import { clamp } from '../core/math';
import { danDienCap, expNeed, prog } from '../core/progress';
import { game } from '../core/state';
import { news } from '../core/tin';
import { activeArts } from '../core/cong-phap';
import { duKhi } from '../core/linh-luc';
import { POWERS } from '../data/than-thong';
import { gradeColor } from '../core/pham-cap';
import { ARTS } from '../data/cong-phap';
import { DAN } from '../data/dan-duoc';
import { powerCount, powerWait } from '../skills/than-thong';
import { skillArt } from './icons';
import { artCover } from './sach-mon';
import { cutIcon } from './sach-ve';
import { drawWho } from './trang-nhan-vat';

/** Dòng tin hiện bấy nhiêu giây rồi mờ dần */
const NEWS_SEC = 5;
const NEWS_SHOW = 3;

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

interface TrangThai {
  id: string;
  /** ảnh trong ô */
  hinh: () => string;
  c: string;
  /** số ngắn đè lên hình */
  so: string;
  /** câu đủ, nằm trong nhãn rê chuột */
  chu: string;
}

/** 1243 thành 1,2k cho vừa ô */
const gonSo = (n: number) => (n < 1000 ? String(Math.round(n)) : `${String(Math.floor(n / 100) / 10).replace('.', ',')}k`);

/** Trạng thái đang có trên người: khiên, liên hoàn, cuồng nộ, thần tốc, yêu hình, kim cương, đan dược đang ngấm (T34) */
function trangThai(): TrangThai[] {
  const p = game.p;
  const L: TrangThai[] = [];
  const them = (id: string, ic: string | (() => string), c: string, ten: string, so: string, chu = so) =>
    L.push({ id, hinh: typeof ic == 'string' ? () => cutIcon(ic) : ic, c, so, chu: `${ten} ${chu}` });
  const giay = (id: string, ic: string | (() => string), c: string, ten: string, t: number) => {
    if (t > 0) {
      them(id, ic, c, ten, String(Math.ceil(t)), `${Math.ceil(t)} giây`);
    }
  };
  if (p.shieldHp > 0) {
    them('khien', 'i/khien', '#f0cf82', 'Khiên', gonSo(p.shieldHp), String(Math.round(p.shieldHp)));
  }
  if (p.link > 0 && p.linkT > 0) {
    them('lien', 'i/ngu_sac', '#ffe6a0', 'Liên hoàn', `×${p.link}`);
  }
  giay('no', 'i/fire', '#ff7a5a', 'Cuồng nộ', p.rage);
  giay('toc', 'i/wind', '#c4f2cc', 'Thần tốc', p.haste);
  giay('yeu', () => skillArt('yeu'), '#ffb46a', 'Yêu hình', p.form);
  giay('cuong', 'i/crystal', '#e6e6ff', 'Kim cương', p.steel);
  for (const [id, t] of game.mode == 'world' ? danOn() : []) {
    const d = DAN[id];
    // trên một phút thì ghi phút
    if (t >= 60) {
      const m = Math.ceil(t / 60);
      them(id, () => cutIcon(d.ic, d.c), d.c, d.n, `${m}p`, `${m} phút`);
    } else {
      giay(id, () => cutIcon(d.ic, d.c), d.c, d.n, t);
    }
  }
  return L;
}

/** Mỗi trạng thái một ô hình kèm số, tên nằm trong nhãn rê chuột (T52) */
function drawBuffs() {
  const L = trangThai();
  const el = $('#buffs') as HTMLElement;
  const sig = L.map((b) => b.id).join();
  if (el.dataset.s !== sig) {
    el.dataset.s = sig;
    el.innerHTML = L.map(
      (b) => `<i style="--c:${b.c}"><img alt="" src="${b.hinh()}"><b></b><span class="an-mat"></span></i>`,
    ).join('');
  }
  L.forEach((b, i) => {
    const o = el.children[i] as HTMLElement;
    setText(o.children[1] as HTMLElement, b.so);
    if (o.dataset.nhan !== b.chu) {
      o.dataset.nhan = b.chu;
      setText(o.children[2] as HTMLElement, b.chu);
    }
  });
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
          `<span style="--c:${gradeColor(ARTS[id].g)}" data-nhan="${ARTS[id].n}" data-phu="${POWERS[id].n}"><img alt="" src="${cutIcon(artCover(id))}"><i></i><b></b></span>`,
      )
      .join('');
  }
  list.forEach(([id], i) => {
    const box = el.children[i] as HTMLElement;
    const wait = powerWait(id);
    const n = powerCount(id);
    box.style.setProperty('--k', String(clamp(wait / Math.max(0.1, POWERS[id].cd), 0, 1)));
    box.classList.toggle('can', !duKhi());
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

/** Số trên thanh tu vi; khiên là vệt vàng đè dưới đáy thanh máu, không còn thanh trống riêng */
function drawBarsText() {
  const p = game.p;
  ($('#sh') as HTMLElement).classList.toggle('on', p.shieldHp > 0);
  if (game.mode != 'world') {
    return;
  }
  const pct = Math.floor(clamp(prog.exp / expNeed(), 0, 1) * 100);
  const full = prog.linhKhi >= danDienCap() && danDienCap() > 0;
  setText($('#xpT') as HTMLElement, `${pct}%`);
  ($('#xp') as HTMLElement).dataset.phu = full ? 'Đan điền đầy, ngồi thiền được rồi' : 'Vạch lam là linh khí trong đan điền';
}

let whoAt = 0;

export function drawHudExtras() {
  if (game.t > whoAt || game.t < whoAt - 1) {
    whoAt = game.t + 0.4;
    drawWho();
  }
  if (!game || game.mode == 'menu') {
    return;
  }
  drawNews();
  drawPowers();
  drawBuffs();
  drawLowHp();
  drawBarsText();
}
