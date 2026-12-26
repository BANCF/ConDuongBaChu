// Công năng của linh thú đang theo (T59, docs/87): đồ rơi, linh thạch, thiền, hồi sinh lực hỏi ở đây.
import { THU, type ThuPhuc } from '../data/thu-cuoi';
import { prog } from './progress';

/** Nhân cho một công năng: 1 khi không có linh thú nào lo việc đó */
export function phucThu(k: ThuPhuc): number {
  const p = prog.thu.linh ? THU[prog.thu.linh].phuc : undefined;
  return p?.[0] === k ? 1 + p[1] : 1;
}
