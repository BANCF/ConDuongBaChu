// Bảng ngưng tụ, bảng trượt và bảng lên cảnh giới ở Vấn Kiếp Đài (T03). Luật ở core/thien-kiep.ts.
import { realmName } from '../core/char-sheet';
import { $ } from '../core/env';
import { on } from '../core/events';
import { enterZone } from '../core/packs';
import { expNeed, prog } from '../core/progress';
import { quenCua } from '../core/quen-don';
import { build, game, running, setRunning } from '../core/state';
import {
  atKiep,
  closeKiep,
  condense,
  kiepDeny,
  kiepHit,
  kiepLoss,
  kiepRate,
  kiepWaveSec,
  kiepWaves,
  nextRealmName,
  quenSet,
} from '../core/thien-kiep';
import { homeName } from '../core/vai-tro';
import { world } from '../core/world';
import { QUEN_KIEP } from '../data/loi-khuyen';
import { KIEP_FAIL_BONUS, KIEP_RATE_MAX } from '../data/thien-kiep';
import type { HeroStatLine, KiepRun } from '../types';
import { installBookArt } from './sach-ve';

/** Chờ bấy nhiêu giây cho người chơi nhìn cảnh rồi bảng kết quả mới hiện */
const SHOW_AFTER = { truot: 1.1, qua: 2.4 };

const dlg = () => $('#kiepDlg') as HTMLDialogElement;
export const isKiepOpen = (): boolean => dlg().open;

/** Đứng giữa đài và đủ điều kiện thì nút Nói chuyện thành nút Ngưng tụ */
export const canCondense = (): boolean => atKiep() && running && !kiepDeny();

const pct = (v: number): string => `${Math.round(v * 100)}%`;
const vn = (v: number): string => Math.round(v).toLocaleString('vi-VN');
const here = (realm = prog.realm, stage = prog.stage): string => realmName(build.path[0], realm, stage);

/** Vòng ấn: phần sáng là tỷ lệ, con số to ở giữa */
const seal = (v: number, note: string): string =>
  `<div class="k-an" style="--k:${Math.round(v * 100)}"><b>${pct(v)}</b><span>${note}</span></div>`;

const rows = (list: [string, string][]): string => `<dl>${list.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>`;

function show(title: string, sub: string, body: string, btns: [string, () => void][]) {
  installBookArt();
  setRunning(false);
  $('#kiepTen').textContent = title;
  $('#kiepPhu').textContent = sub;
  $('#kiepNoi').innerHTML = body;
  const box = $('#kiepNut') as HTMLElement;
  box.innerHTML = '';
  btns.forEach(([label, run], i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = i == btns.length - 1 ? 's-nut son' : 's-nut';
    b.textContent = label;
    b.onclick = () => {
      dlg().close();
      run();
    };
    box.append(b);
  });
  dlg().showModal();
  (box.lastElementChild as HTMLElement).focus();
}

/** Hỏi trước khi ngưng tụ: đủ số để tự quyết */
export function openCondense() {
  if (!canCondense() || isKiepOpen()) {
    return;
  }
  const n = kiepWaves();
  const sec = Math.round(kiepWaveSec(n) * n);
  const bonus = Math.min(prog.failStreak * KIEP_FAIL_BONUS, KIEP_RATE_MAX);
  const next = Math.min(KIEP_RATE_MAX, kiepRate() + KIEP_FAIL_BONUS);
  const notes: string[] = [];
  if (build.org == 'ma') {
    notes.push('Ma khí chọc giận trời: thêm 2 đợt sét.');
  }
  if (build.org == 'yeu') {
    notes.push('Sét chỉ nhận người thật: không hiện bản thể được cho tới khi kiếp tan.');
  }
  if (build.root.includes('loi')) {
    notes.push('Linh căn Lôi quen với sét: mỗi tia đánh nhẹ hơn một phần năm.');
  }
  const quen = quenSet();
  if (quen) {
    notes.push(`Thân thể đã quen sét sau ${quenCua(QUEN_KIEP)} lần bị đánh bật: mỗi tia nhẹ đi ${pct(quen)}.`);
  }
  show(
    `Đột phá ${nextRealmName()}`,
    `${here()} lên ${here(prog.realm + 1, 1)}`,
    `${seal(kiepRate(), bonus ? `có thêm ${pct(bonus)} nhờ ${prog.failStreak} lần trước` : 'tỷ lệ ngưng tụ')}<div>${rows([
      ['Ngưng tụ thành', `Thiên Kiếp giáng ${n} đợt sét, chừng ${sec >= 90 ? `${Math.round(sec / 60)} phút` : `${sec} giây`}`],
      ['Trúng một tia', `Mất ${pct(kiepHit())} sinh lực. Vòng đỏ dưới đất báo trước, bước ra là tránh được`],
      ['Trượt hoặc gục', `Mất ${vn(kiepLoss())} tu vi, lần sau tỷ lệ ${pct(next)}. Đồ và linh thạch giữ nguyên`],
    ])}${notes.map((t) => `<p class="k-nhac">${t}</p>`).join('')}</div>`,
    [
      ['Để sau', () => {}],
      ['Ngưng tụ', () => condense()],
    ],
  );
}

function goHome() {
  const g = world.zone?.gates[0];
  closeKiep();
  if (g) {
    enterZone(g.to, g.at);
  }
}

function showFail(r: KiepRun) {
  show(
    'Linh khí tan mất rồi',
    `Vẫn là ${here()}`,
    `${seal(kiepRate(), 'tỷ lệ lần sau')}<div>${rows([
      ['Mất', `${vn(r.mat)} tu vi`],
      ['Còn lại', `${vn(prog.exp)} / ${vn(expNeed())} tu vi`],
    ])}<p class="k-nhac">Tích lại cho đầy rồi quay lên. Trượt càng nhiều, lần sau càng dễ.</p></div>`,
    [
      ['Ở lại đài', () => closeKiep()],
      [`Về ${homeName()}`, goHome],
    ],
  );
}

const STATS: [keyof HeroStatLine, string][] = [
  ['max', 'Sinh lực'],
  ['atk', 'Công'],
  ['df', 'Thủ'],
];

function showPass(r: KiepRun) {
  const a = r.truoc;
  const b = r.sau ?? a;
  const line = ([k, n]: (typeof STATS)[number]) =>
    `<tr><th scope="row">${n}</th><td>${vn(a[k])}</td><td class="k-moi">${vn(b[k])}</td><td class="k-tang">+${pct(b[k] / Math.max(1, a[k]) - 1)}</td></tr>`;
  show(
    `Đã lên ${nextRealmName(r.realm)}`,
    here(),
    `<div class="k-bang"><table><thead><tr><th></th><th scope="col">Trước</th><th scope="col">Bây giờ</th><th scope="col">Tăng</th></tr></thead><tbody>${STATS.map(line).join('')}</tbody></table></div><div>${rows(
      [
        ['Thiên Kiếp', r.hits ? `Qua ${r.waves} đợt, trúng ${r.hits} tia` : `Qua ${r.waves} đợt, không trúng tia nào`],
        ['Kỳ kế tiếp', `Cần ${vn(expNeed())} tu vi`],
      ],
    )}</div>`,
    [
      ['Ở lại đài', () => closeKiep()],
      [`Về ${homeName()}`, goHome],
    ],
  );
}

/** Gọi mỗi khung: tới lúc thì mở bảng kết quả */
export function drawKiepPanel() {
  const r = game?.kiep;
  if (!r || isKiepOpen() || !running || game.travel?.fade || game.talk) {
    return;
  }
  if (r.phase == 'truot' && r.w >= SHOW_AFTER.truot) {
    showFail(r);
  } else if (r.phase == 'qua' && r.w >= SHOW_AFTER.qua) {
    showPass(r);
  }
}

export function initKiep() {
  const d = dlg();
  // Esc: đóng bảng hỏi thì coi như để sau, đóng bảng kết quả thì ở lại đài
  d.addEventListener('close', () => {
    if (game && game.mode == 'world') {
      if (game.kiep?.phase == 'truot' || game.kiep?.phase == 'qua') {
        closeKiep();
      }
      setRunning(true);
    }
  });
  on('mode', () => d.close());
}
