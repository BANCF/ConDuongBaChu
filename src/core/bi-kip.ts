// Bí kíp công pháp rơi ra (T29, docs/35): tinh anh, trùm, rương bí cảnh. Nhặt là lĩnh ngộ ngay.
import { ARTS, ART_DROP, ART_GRADES, STARTER_ART } from '../data/cong-phap';
import { playSound } from './audio';
import { boCam } from './bo-binh';
import { learnArt } from './cong-phap';
import { addSparks, floatText } from './effects';
import { rand } from './math';
import { prog } from './progress';
import { dropThing } from './roi';
import { game } from './state';

/** Mọi công pháp riêng của trùm theo mã quái; một trùm có thể giữ vài quyển (T110, T111) */
export const bossArtsOf = (loai?: string): string[] => (loai ? Object.keys(ARTS).filter((id) => ARTS[id].boss == loai) : []);

/** Quyển sắp rơi: ưu tiên quyển chưa có hợp binh khí đang cầm, rồi quyển chưa có mà ai cũng vận được, rồi quyển chưa có khác */
export function bossArtOf(loai?: string): string | undefined {
  const own = bossArtsOf(loai);
  const moi = own.filter((id) => !prog.arts.known[id]);
  if (!moi.length) {
    return own.length > 1 ? own[Math.floor(rand(own.length)) % own.length] : own[0];
  }
  const bo = boCam();
  return moi.find((id) => ARTS[id].bo && ARTS[id].bo == bo) ?? moi.find((id) => !ARTS[id].bo) ?? moi[0];
}

/** Công pháp rơi ngẫu nhiên: không phải của trùm, không phải nhập môn, không riêng rương nào, không phải loại chỉ bán */
const POOL = Object.keys(ARTS).filter(
  (id) => !ARTS[id].boss && !ARTS[id].chest && !ARTS[id].shop && !ARTS[id].mon && id != STARTER_ART,
);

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

/** Quyển bí kíp nảy ra trên đất, lại gần thì bay vào người */
export function dropScroll(x: number, y: number, id: string) {
  const d = ARTS[id];
  const c = ART_GRADES[d.g].c;
  dropThing({
    x,
    y,
    c,
    ic: `bk/${d.el ?? 'khong'}/${d.g}`,
    s: 0.34,
    l: 180,
    beam: d.g >= 2,
    onPick() {
      const p = game.p;
      const r = learnArt(id);
      floatText(p.x, p.y - 62, r == 'new' ? `Lĩnh ngộ ${d.n}` : `Tâm đắc ${d.n}`, c, 1.2);
      addSparks(p.x, p.y - 16, c, 24, 110, { up: 40 });
      playSound('level_up', 1.2, 0.45);
    },
  });
}
