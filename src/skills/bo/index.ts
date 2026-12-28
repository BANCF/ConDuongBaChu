// Gom mã chạy chiêu và thần thông của các bộ binh khí riêng (T111, docs/117).
import type { SkillCast } from '../../types';
import type { PowerCtx } from '../than-thong-chung';
import { CAM_CAST } from './cam';
import { CAM_POWER } from './cam-phap';
import { CON_CAST } from './con-bo';
import { CON_POWER } from './con-phap';
import { DINHBA_CAST } from './dinhba';
import { DINHBA_POWER } from './dinhba-phap';
import { HOAN_CAST } from './hoan';
import { HOAN_POWER } from './hoan-phap';
import { KICH_CAST } from './kich';
import { KICH_POWER } from './kich-phap';
import { LIEM_CAST } from './liem';
import { LIEM_POWER } from './liem-phap';
import { LOANDAO_CAST } from './loandao';
import { LOANDAO_POWER } from './loandao-phap';
import { NHUYENKIEM_CAST } from './nhuyenkiem';
import { NHUYENKIEM_POWER } from './nhuyenkiem-phap';
import { NO_CAST } from './no';
import { NO_POWER } from './no-phap';
import { PHATTRAN_CAST } from './phattran';
import { PHATTRAN_POWER } from './phattran-phap';
import { PHIDAO_CAST } from './phidao';
import { PHIDAO_POWER } from './phidao-phap';
import { PHIEN_CAST } from './phien';
import { PHIEN_POWER } from './phien-phap';
import { PHU_CAST } from './phu';
import { PHU_POWER } from './phu-phap';
import { SONGKIEM_CAST } from './songkiem';
import { SONGKIEM_POWER } from './songkiem-phap';
import { TRAO_CAST } from './trao';
import { TRAO_POWER } from './trao-phap';
import { TRONGKIEM_CAST } from './trongkiem';
import { TRONGKIEM_POWER } from './trongkiem-phap';

/** Trả về false là không ra được (thiếu mục tiêu): không tính hồi, không tốn linh lực */
export type PowerRun = (v: number, q: PowerCtx) => boolean | void;

export const BO_CAST: Record<string, SkillCast> = {
  ...PHIEN_CAST,
  ...LIEM_CAST,
  ...CAM_CAST,
  ...PHATTRAN_CAST,
  ...TRAO_CAST,
  ...HOAN_CAST,
  ...NO_CAST,
  ...PHIDAO_CAST,
  ...SONGKIEM_CAST,
  ...TRONGKIEM_CAST,
  ...NHUYENKIEM_CAST,
  ...LOANDAO_CAST,
  ...PHU_CAST,
  ...CON_CAST,
  ...KICH_CAST,
  ...DINHBA_CAST,
};

export const BO_POWER: Record<string, PowerRun> = {
  ...PHIEN_POWER,
  ...LIEM_POWER,
  ...CAM_POWER,
  ...PHATTRAN_POWER,
  ...TRAO_POWER,
  ...HOAN_POWER,
  ...NO_POWER,
  ...PHIDAO_POWER,
  ...SONGKIEM_POWER,
  ...TRONGKIEM_POWER,
  ...NHUYENKIEM_POWER,
  ...LOANDAO_POWER,
  ...PHU_POWER,
  ...CON_POWER,
  ...KICH_POWER,
  ...DINHBA_POWER,
};
