// Năm khu Thượng Không Phù Châu (T49, docs/54): bến mây, ba khu Nguyên Anh và một khu hiểm. File từng khu do cong-cu/hinh/khu_moi.py ghi.
import type { Zone, ZoneId } from '../../../types';
import { PC_DIEN } from './pc-dien';
import { PC_DO } from './pc-do';
import { PC_LOI } from './pc-loi';
import { PC_NHAI } from './pc-nhai';
import { PC_RUONG } from './pc-ruong';

export const PHU_CHAU_ZONES: Record<ZoneId, Zone> = {
  pc_do: PC_DO,
  pc_ruong: PC_RUONG,
  pc_dien: PC_DIEN,
  pc_loi: PC_LOI,
  pc_nhai: PC_NHAI,
};
