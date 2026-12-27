// Danh hiệu (T108, docs/115): tự trao danh hiệu khi đạt mốc, đổi danh hiệu thì tính lại chỉ số. Phần cộng sức ở ngoai-trang.ts.
import { HIEU_MOC } from '../data/danh-hieu';
import { ctVer, doChiSo } from './cong-tich';
import { on } from './events';
import { hasNt, ownNt } from './ngoai-trang';
import { prog } from './progress';
import { refreshHeroStats } from './rules';
import { game } from './state';

on('ngoaiTrang', () => refreshHeroStats());

let nghi = 0;
let verCu = -1;
let soCu: unknown = null;
/** Mỗi giây một lần, có số mới mới tính: trao danh hiệu vừa đạt mốc */
export function stepHieu(): void {
  if (game.t < nghi && nghi - game.t <= 1 && soCu == prog.nt) {
    return;
  }
  nghi = game.t + 1;
  if (soCu == prog.nt && verCu == ctVer()) {
    return;
  }
  soCu = prog.nt;
  verCu = ctVer();
  xetHieu();
}

/** Trao mọi danh hiệu đã đủ mốc mà chưa có, trả số vừa trao */
export function xetHieu(): number {
  if (HIEU_MOC.every(([id]) => hasNt(id))) {
    return 0;
  }
  const so = doChiSo();
  const moi = HIEU_MOC.filter(([id, k, can]) => so[k] >= can && !hasNt(id));
  for (const [id] of moi) {
    ownNt(id);
  }
  return moi.length;
}
