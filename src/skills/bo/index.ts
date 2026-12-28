// Gom mã chạy chiêu và thần thông của các bộ binh khí riêng (T111, docs/117).
import type { SkillCast } from '../../types';
import type { PowerCtx } from '../than-thong-chung';

/** Trả về false là không ra được (thiếu mục tiêu): không tính hồi, không tốn linh lực */
export type PowerRun = (v: number, q: PowerCtx) => boolean | void;

export const BO_CAST: Record<string, SkillCast> = {};

export const BO_POWER: Record<string, PowerRun> = {};
