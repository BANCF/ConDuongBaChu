// Bí kíp công pháp rơi ra (T29, docs/35): tinh anh, trùm, rương bí cảnh. Nhặt là lĩnh ngộ ngay.
import { ARTS, ART_DROP, ART_GRADES, STARTER_ART } from '../data/cong-phap';
import { DROP_MAGNET_R } from '../data/tu-vi';
import { DEPTH_TOP, drawSprite, gfx } from '../render/view';
import { playSound } from './audio';
import { learnArt } from './cong-phap';
import { addFx, addSparks, floatText } from './effects';
import { TAU, dist, rand } from './math';
import { prog } from './progress';
import { game } from './state';

/** Công pháp riêng của trùm theo mã quái, nếu có */
export const bossArtOf = (loai?: string) => (loai ? Object.keys(ARTS).find((id) => ARTS[id].boss == loai) : undefined);

/** Công pháp rơi ngẫu nhiên: không phải của trùm, không phải nhập môn, không riêng rương nào */
const POOL = Object.keys(ARTS).filter((id) => !ARTS[id].boss && !ARTS[id].chest && id != STARTER_ART);

/** Chọn một công pháp trong danh sách chung; 60% ưu tiên món chưa có để bộ sưu tập lớn dần */
export function pickPoolArt(): string {
  const fresh = POOL.filter((id) => !prog.arts.known[id]);
  const list = fresh.length && rand() < 0.6 ? fresh : POOL;
  return list[Math.floor(rand(list.length)) % list.length];
}

/** Quái chết: trả mã công pháp rơi ra, hoặc null. Trùm có công pháp riêng thì lần đầu chắc chắn rơi. */
export function rollArtDrop(loai: string | undefined, elite: boolean): string | null {
  const own = bossArtOf(loai);
  if (own && loai) {
    if (!prog.arts.boss.includes(loai)) {
      prog.arts.boss.push(loai);
      return own;
    }
    return rand() < ART_DROP.bossAgain ? own : null;
  }
  if (elite && rand() < ART_DROP.tinhAnh) {
    return pickPoolArt();
  }
  return null;
}

/** Rương bí cảnh: có khi có bí kíp, rương riêng có thêm món rất hiếm */
export function rollChestArt(secretId: string): string | null {
  const rare = Object.keys(ARTS).find((id) => ARTS[id].chest == secretId);
  if (rare && rand() < ART_DROP.chestRare) {
    return rare;
  }
  return rand() < ART_DROP.chest ? pickPoolArt() : null;
}

/** Cuộn bí kíp nảy ra trên đất, lại gần thì bay vào người */
export function dropScroll(x: number, y: number, id: string) {
  const c = ART_GRADES[ARTS[id].g].c;
  const a = rand(TAU);
  let vx = Math.cos(a) * 36;
  let vy = Math.sin(a) * 22;
  let ox = x;
  let oy = y;
  let pulled = false;
  addFx({
    l: 180,
    lay: 0,
    up(dt: number) {
      const p = game.p;
      const d = dist(p, { x: ox, y: oy });
      if (d < DROP_MAGNET_R && this.t > 0.5) {
        pulled = true;
      }
      if (pulled) {
        const k = Math.min(1, dt * 10);
        ox += (p.x - ox) * k;
        oy += (p.y - 10 - oy) * k;
        if (d < 14) {
          const r = learnArt(id);
          floatText(p.x, p.y - 62, r == 'new' ? `Lĩnh ngộ ${ARTS[id].n}` : `Tâm đắc ${ARTS[id].n}`, c, 1.2);
          addSparks(p.x, p.y - 16, c, 24, 110, { up: 40 });
          playSound('level_up', 1.2, 0.45);
          this.t = this.l;
        }
        return;
      }
      ox += vx * dt;
      oy += vy * dt;
      vx *= 0.9;
      vy *= 0.9;
    },
    draw() {
      const bob = Math.sin(this.t * 3) * 2.5;
      gfx.glow(ox, oy - 8 + bob, 22, c, 0.8);
      drawSprite('glow', ox, oy - 8 + bob, { s: 0.2, t: c, a: 0.9, add: 1, d: DEPTH_TOP + 209 });
      drawSprite('i/scroll', ox, oy - 8 + bob, { s: 0.5, d: DEPTH_TOP + 210 });
      gfx.ell(0, '#000000', ox, oy + 1, 7, 2.5, 0.25);
    },
  });
}
