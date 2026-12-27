// Công pháp (T29, docs/35): lĩnh ngộ, chủ tu và phụ tu, lên tầng theo tu vi, cộng vào chỉ số nhân vật.
import {
  ARTS,
  ART_GRADES,
  ART_ROOT_BONUS,
  ART_SIDE_OPEN,
  ART_SIDE_SHARE,
  ART_TIER_STEP,
  ART_TRAIN,
  ART_STAT_NAME,
  STARTER_ART,
  type ArtStat,
} from '../data/cong-phap';
import { ELEMENTS } from '../data/elements';
import { POWERS, POWER_FIT, POWER_SIDE, POWER_TIER } from '../data/than-thong';
import type { ElementId } from '../types';
import { diHe } from './di-vat-luc';
import { emit } from './events';
import { cuongSuc, thieuKy } from './linh-luc';
import { kyIndex, prog } from './progress';
import { refreshHeroStats } from './rules';
import { build } from './state';
import { pushNews } from './tin';

/** 'chu' là ô chủ tu, 0 và 1 là hai ô phụ tu */
export type ArtSlot = 'chu' | 0 | 1;

export const artMaxTier = (id: string) => ART_GRADES[ARTS[id].g].max;

/** Tu vi cần để đi từ tầng t lên t + 1 */
export const artNeed = (id: string, t: number) => ART_GRADES[ARTS[id].g].need * t;

/** Hệ của công pháp nằm trong linh căn đã chọn */
export const artFitsRoot = (id: string) => {
  const el = ARTS[id].el;
  return !!el && build.root.includes(el);
};

/** Ô phụ tu thứ i đã mở chưa */
export const sideOpen = (i: 0 | 1) => {
  const [r, s] = ART_SIDE_OPEN[i];
  return kyIndex(prog.realm, prog.stage) >= kyIndex(r, s);
};

export function artSlotOf(id: string): ArtSlot | null {
  const a = prog.arts;
  return a.chu == id ? 'chu' : a.phu[0] == id ? 0 : a.phu[1] == id ? 1 : null;
}

/** Hệ số mạnh của công pháp ở ô đang đặt: tầng, chủ hay phụ, hợp linh căn */
export function artPower(id: string, slot: ArtSlot): number {
  const k = prog.arts.known[id];
  if (!k) {
    return 0;
  }
  const tier = (1 + ART_TIER_STEP * (k.t - 1)) * cuongSuc(ARTS[id].g);
  return slot == 'chu' ? tier * (artFitsRoot(id) ? 1 + ART_ROOT_BONUS : 1) : tier * ART_SIDE_SHARE;
}

/** Công pháp đang vận kèm ô đang đặt, chủ tu trước (T33) */
export function activeArts(): [string, ArtSlot][] {
  const a = prog.arts;
  const out: [string, ArtSlot][] = [];
  if (a.chu && ARTS[a.chu]) {
    out.push([a.chu, 'chu']);
  }
  for (const i of [0, 1] as const) {
    const id = a.phu[i];
    if (id && ARTS[id] && sideOpen(i)) {
      out.push([id, i]);
    }
  }
  return out;
}

/** Độ mạnh của thần thông theo tầng, ô đang đặt và linh căn. Chưa học thì tính như tầng 1 ở ô chủ tu. */
export function powerValue(id: string, slot: ArtSlot | null): number {
  const t = prog.arts.known[id]?.t ?? 1;
  const side = slot === 0 || slot === 1;
  return (
    POWERS[id].v * cuongSuc(ARTS[id].g) * (1 + POWER_TIER * (t - 1)) * (side ? POWER_SIDE : artFitsRoot(id) ? 1 + POWER_FIT : 1)
  );
}

export interface ArtBonus {
  stat: Record<Exclude<ArtStat, 'el'>, number>;
  el: Partial<Record<ElementId, number>>;
}

/** Cộng hết công pháp đang vận. Chưa vận gì thì toàn số 0, nên chỉ số giữ nguyên như trước T29. */
export function artBonus(): ArtBonus {
  const stat = { atk: 0, max: 0, df: 0, crit: 0, pen: 0, cd: 0, ls: 0, mp: 0, spd: 0, exp: 0, thien: 0, skill: 0, combo: 0 };
  const el: Partial<Record<ElementId, number>> = {};
  for (const [id, slot] of activeArts()) {
    const m = artPower(id, slot);
    for (const [k, v] of Object.entries(ARTS[id].fx) as [ArtStat, number][]) {
      if (k == 'el') {
        const e = ARTS[id].el;
        if (e) {
          el[e] = (el[e] ?? 0) + v * m;
        }
      } else {
        stat[k] += v * m;
      }
    }
  }
  // dị vật đang mang nâng mọi chiêu cùng hệ (T58)
  const di = diHe();
  if (di) {
    el[di[0]] = (el[di[0]] ?? 0) + di[1];
  }
  return { stat, el };
}

/** Các dòng hiệu quả hiện tại của một công pháp ở một ô, dạng "Công +4%" */
export function artLines(id: string, slot: ArtSlot | null): string[] {
  const m = artPower(id, slot ?? 'chu');
  const d = ARTS[id];
  return (Object.entries(d.fx) as [ArtStat, number][]).map(([k, v]) => {
    const name = k == 'el' && d.el ? `${ART_STAT_NAME.el} ${ELEMENTS[d.el].n}` : ART_STAT_NAME[k];
    const x = v * m * 100;
    return `${name} +${(Math.round(x * 10) / 10).toString().replace('.', ',')}%`;
  });
}

/** Công pháp đổi: tính lại chỉ số, báo giao diện và lần lưu kế tiếp */
function changed() {
  refreshHeroStats();
  emit('arts');
  emit('progress');
}

function levelUp(id: string) {
  const k = prog.arts.known[id];
  // chưa đủ tu vi thì chỉ cưỡng vận được, không lên tầng (T85)
  if (thieuKy(ARTS[id].g)) {
    return;
  }
  let up = false;
  while (k.t < artMaxTier(id) && k.x >= artNeed(id, k.t)) {
    k.x -= artNeed(id, k.t);
    k.t++;
    up = true;
    pushNews(`${ARTS[id].n} lên tầng ${k.t}`, ART_GRADES[ARTS[id].g].c);
  }
  if (k.t >= artMaxTier(id)) {
    k.x = 0;
  }
  if (up) {
    changed();
  }
}

/** Mỗi điểm tu vi nhận được nuôi công pháp đang vận */
export function trainArts(n: number) {
  const a = prog.arts;
  const feed = (id: string | null, share: number) => {
    const k = id ? a.known[id] : null;
    if (!id || !k || k.t >= artMaxTier(id) || thieuKy(ARTS[id].g)) {
      return;
    }
    k.x += n * share * (artFitsRoot(id) ? 1 + ART_TRAIN.root : 1);
    levelUp(id);
  };
  feed(a.chu, ART_TRAIN.chu);
  feed(sideOpen(0) ? a.phu[0] : null, ART_TRAIN.phu);
  feed(sideOpen(1) ? a.phu[1] : null, ART_TRAIN.phu);
}

/** Nhặt bí kíp: chưa có thì lĩnh ngộ, có rồi thì thành tâm đắc (nửa tu vi tầng kế tiếp) */
export function learnArt(id: string): 'new' | 'insight' | 'max' {
  const a = prog.arts;
  const d = ARTS[id];
  const k = a.known[id];
  if (!k) {
    a.known[id] = { t: 1, x: 0 };
    pushNews(`Lĩnh ngộ công pháp: ${d.n}`, ART_GRADES[d.g].c);
    changed();
    return 'new';
  }
  if (k.t >= artMaxTier(id)) {
    pushNews(`${d.n} đã đại thành, bí kíp chỉ còn để đọc`, '#b8b2a0');
    return 'max';
  }
  k.x += artNeed(id, k.t) / 2;
  pushNews(`Tâm đắc ${d.n}`, ART_GRADES[d.g].c);
  levelUp(id);
  changed();
  return 'insight';
}

/** Đặt công pháp vào ô. Bỏ khỏi ô cũ nếu đang ở ô khác. */
export function equipArt(id: string, slot: ArtSlot): boolean {
  const a = prog.arts;
  if (!a.known[id] || (slot !== 'chu' && !sideOpen(slot))) {
    return false;
  }
  const from = artSlotOf(id);
  if (from === slot) {
    return true;
  }
  const cur = slot == 'chu' ? a.chu : a.phu[slot];
  if (from !== null) {
    // đổi chỗ hai công pháp
    if (from == 'chu') {
      a.chu = cur;
    } else {
      a.phu[from] = cur;
    }
  }
  if (slot == 'chu') {
    a.chu = id;
  } else {
    a.phu[slot] = id;
  }
  changed();
  return true;
}

export function unequipArt(slot: ArtSlot) {
  const a = prog.arts;
  if (slot == 'chu') {
    a.chu = null;
  } else {
    a.phu[slot] = null;
  }
  changed();
}

/** Nhận vũ khí đầu tiên thì kèm công pháp nhập môn, vận luôn làm chủ tu */
export function grantStarterArt() {
  if (!prog.arts.known[STARTER_ART]) {
    learnArt(STARTER_ART);
  }
  if (!prog.arts.chu) {
    equipArt(STARTER_ART, 'chu');
  }
}
