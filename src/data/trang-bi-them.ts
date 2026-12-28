// Gộp toàn bộ 90 trang bị và 90 nội tại mở rộng T92 từ ba file theo cấp để nối gọn vào data/trang-bi.ts. Chỉ dữ liệu.
import type { GearDef, PassiveDef } from './trang-bi';
import { PASSIVES_THEM_A } from './noi-tai-them-a';
import { PASSIVES_THEM_B } from './noi-tai-them-b';
import { PASSIVES_THEM_C } from './noi-tai-them-c';
import { GEAR_THEM_A } from './trang-bi-them-a';
import { GEAR_THEM_B } from './trang-bi-them-b';
import { GEAR_THEM_C } from './trang-bi-them-c';

export const GEAR_THEM: Record<string, GearDef> = {
  ...GEAR_THEM_A,
  ...GEAR_THEM_B,
  ...GEAR_THEM_C,
};

export const PASSIVES_THEM: Record<string, PassiveDef> = {
  ...PASSIVES_THEM_A,
  ...PASSIVES_THEM_B,
  ...PASSIVES_THEM_C,
};
