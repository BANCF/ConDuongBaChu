// Dựng lại đòn của con thú do đồng đội giữ (O07B, docs/58): vùng đỏ, đạn, vệt lửa, đổi giai đoạn. Vùng đỏ và đạn trên máy mình là thật với mình:
// hết giờ báo mà mình còn đứng trong đó thì trúng. Sức của đòn lấy theo bảng của máy mình, tin chỉ nói đòn mạnh gấp mấy công của con thú.
import { boomFx, burstFx, pillarFx, ringFx, spikeFx } from '../combat/fx';
import { LORDS } from '../data/chua-vung';
import { ELEMENTS } from '../data/elements';
import { BEASTS } from '../data/linh-thu';
import { REGIONS } from '../data/regions';
import { VFX_SPIKE } from '../data/vfx';
import type { ElementId, Foe, TinBay, TinDan, TinVung } from '../types';
import { playSound } from './audio';
import { addTrap } from './bay';
import { kitOf } from './chua-vung';
import { addSparks, floatText, later, shakeScreen } from './effects';
import { TAU, angleTo, dist } from './math';
import { game } from './state';
import { capBossRawAt, warnStrike, wrapAngle } from './vung-do';
import { currentRegion } from './world';

/** Linh thú, chúa vùng: có bộ đòn riêng, công một đòn bị kẹp trần */
export const laTrum = (e: Foe): boolean => e.k == 'boss' || !!(e.loai && LORDS[e.loai]);

/** Hệ của đòn */
function heCua(e: Foe): ElementId {
  if (e.loai && LORDS[e.loai]) {
    return kitOf(e).el;
  }
  return (e.loai && BEASTS[e.loai]?.el) || REGIONS[currentRegion()].el;
}

/** Gỡ mọi vùng đỏ của con này */
export function huyVung(e: Foe): void {
  if (game.dangerZones?.some((z) => z.cua === e)) {
    game.dangerZones = game.dangerZones.filter((z) => z.cua !== e);
  }
}

function troi(el: ElementId, x: number, y: number, s: number): void {
  if (VFX_SPIKE[el]) {
    spikeFx(x, y, el, s, 0.2);
  } else {
    pillarFx(x, y, el, s * 0.9);
  }
}

/** Đòn rơi: hình chung theo loại vùng và hệ, không cần đúng từng chùm như máy người giữ */
function no(e: Foe, v: TinVung, el: ElementId): void {
  const { x, y, r } = v;
  const a = v.a ?? 0;
  const c = ELEMENTS[el].c;
  e.strikeT = Math.max(e.strikeT, 0.3);
  if (v.kind == 'fan') {
    for (let i = 1; i <= 4; i++) {
      later(i * 0.04, () => {
        const d = (r * i) / 4.4;
        for (const s of i > 1 ? [-0.6, 0, 0.6] : [0]) {
          const b = a + s * (v.arc ?? 0.8);
          burstFx(x + Math.cos(b) * d, y - 8 + Math.sin(b) * d * 0.86, 16 + i * 4, el);
        }
      });
    }
    playSound('slash', 0.7, 0.4);
  } else if (v.kind == 'line') {
    const len = v.len ?? 200;
    const n = Math.max(3, Math.round(len / 46));
    for (let i = 0; i < n; i++) {
      const d = (len * (i + 0.5)) / n;
      later(i * 0.02, () => burstFx(x + Math.cos(a) * d, y - 6 + Math.sin(a) * d, 18, el));
    }
    playSound('hit_heavy', 0.8, 0.3);
  } else if (v.kind == 'circle') {
    troi(el, x, y, Math.min(1.2, 0.7 + r / 120));
    boomFx(x, y, r, el);
    addSparks(x, y, c, 12, 150, { up: 60, g: 250 });
    playSound('explosion', 0.86, 0.35);
  } else {
    const trong = v.innerR ?? 0;
    const giua = v.kind == 'vanh' ? (r + trong) / 2 : r * 0.7;
    const n = Math.min(16, 6 + Math.round(giua / 14));
    for (let i = 0; i < n; i++) {
      const b = (i * TAU) / n;
      if (v.kind == 'vanh' || Math.abs(wrapAngle(b - a)) > (v.arc ?? 0.56)) {
        troi(el, x + Math.cos(b) * giua, y + Math.sin(b) * giua * (v.kind == 'vanh' ? 0.75 : 1), 0.85);
      }
    }
    ringFx(x, y, r, c, 0.4, 0);
    playSound('hit_heavy', 0.7, 0.4);
  }
  if (dist(game.p, v) < 420) {
    shakeScreen(4);
  }
}

/** Hiện vùng đỏ của con thú. tre: tin tới trễ mấy giây so với lúc đáng lẽ phải hiện. */
export function dienVung(e: Foe, v: TinVung, tre: number): void {
  const { kind, x, y, r, a, arc, len, halfW, innerR } = v;
  const el = heCua(e);
  // mạng có chậm thì cũng phải thấy vùng đỏ đủ lâu để kịp né
  const bao = Math.max(0.6, v.bao - Math.max(0, tre));
  warnStrike(e, { kind, x, y, r, a, arc, len, halfW, innerR, bao: true }, bao, v.cong, () => v.cong > 0 && no(e, v, el));
}

/** Bắn lại một chùm đạn */
export function dienDan(e: Foe, d: TinDan): void {
  const at = laTrum(e) ? capBossRawAt(e.at * d.cong) : e.at * d.cong;
  for (const q of d.goc) {
    game.shots.push({
      foe: 1,
      x: d.x,
      y: d.y,
      vx: Math.cos(q) * d.v,
      vy: Math.sin(q) * d.v,
      t: 0,
      l: d.l,
      r: d.r,
      at,
      k: d.k,
      bao: true,
    });
  }
  e.strikeT = Math.max(e.strikeT, 0.3);
  playSound('fireball', d.k == 'fire' ? 1.4 : 0.72, 0.25);
}

/** Chỗ nguy hiểm con thú để lại trên đất */
export function dienBay(b: TinBay): void {
  addTrap(b.k, b.x, b.y, b.r, b.l);
  const l = game.bayTam!;
  l[l.length - 1].bao = true;
}

const HO: [string, string] = ['Bạch Hổ cuồng nộ', 'Hàn Uyên tuyệt cảnh'];

/** Trùm sang giai đoạn mới, hoặc chúa vùng nổi giận: gầm, bung khí, đẩy người đứng sát ra */
export function dienGiaiDoan(e: Foe, bac: number): void {
  const el = heCua(e);
  const c = ELEMENTS[el].c;
  const p = game.p;
  if (e.fightGen !== undefined) {
    e.fightGen++;
  }
  huyVung(e);
  const keu = e.loai && LORDS[e.loai] ? kitOf(e).gian : e.loai === 'bach_ho' ? HO[bac - 2] : BEASTS[e.loai ?? '']?.cry[bac - 2];
  ringFx(e.x, e.y, 130, c, 0.85);
  burstFx(e.x, e.y - 30, 66, el);
  addSparks(e.x, e.y - 24, c, 24, 190, { up: 70, g: 220 });
  shakeScreen(9);
  playSound('boss_roar', bac > 2 ? 0.72 : 0.8, 0.65);
  if (keu) {
    floatText(e.x, e.y - 94, keu, c, 1.4);
  }
  if (e.k == 'boss' && dist(e, p) < 185) {
    const a = dist(e, p) > 1 ? angleTo(e, p) : Math.PI / 2;
    p.vx += Math.cos(a) * 260;
    p.vy += Math.sin(a) * 260;
  }
}
