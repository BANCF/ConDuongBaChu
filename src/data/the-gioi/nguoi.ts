// Danh sách nhân vật có tên của Băng Thiên Đại Lục (đúng tên và hình ở docs/09-noi-dung-truyen.md).

export interface NpcProfile {
  id: string;
  name: string;
  role: string;
  /** Mã hình trong atlas ('n/0'..'n/16') */
  art: string;
  zone: string;
}

export const NPCS: Record<string, NpcProfile> = {
  hanbatung: {
    id: 'hanbatung',
    name: 'Hàn Bá Tùng',
    role: 'Trưởng thôn',
    art: 'n/0',
    zone: 'bt_thon',
  },
  thachdainguu: {
    id: 'thachdainguu',
    name: 'Thạch Đại Ngưu',
    role: 'Thợ rèn',
    art: 'n/1',
    zone: 'bt_thon',
  },
  bachtocam: {
    id: 'bachtocam',
    name: 'Bạch Tố Cầm',
    role: 'Thầy thuốc',
    art: 'n/4',
    zone: 'bt_thon',
  },
  tieutuyet: {
    id: 'tieutuyet',
    name: 'Tiểu Tuyết',
    role: 'Cháu gái trưởng thôn',
    art: 'n/9',
    zone: 'bt_thon',
  },
  tomacthu: {
    id: 'tomacthu',
    name: 'Tô Mặc Thư',
    role: 'Giữ Tàng Kinh Các',
    art: 'n/5',
    zone: 'bt_thon',
  },
  thienvanbao: {
    id: 'thienvanbao',
    name: 'Thiên Vạn Bảo',
    role: 'Các chủ Đa Bảo Các',
    art: 'n/16',
    zone: 'bt_thon',
  },
  tieuve: {
    id: 'tieuve',
    name: 'Tiêu Vệ',
    role: 'Lính tuần của Băng Huyền Đế Quốc',
    art: 'n/13',
    zone: 'bt_nguyen',
  },
};
