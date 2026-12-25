// Chỉ số quái và các đợt.

export const FOES = {
  truc: {
    n: 'Trúc Tinh',
    hp: 88,
    at: 10,
    df: 10,
    r: 9,
    sp: 52,
  },
  den: {
    n: 'Đăng Linh',
    hp: 70,
    at: 9,
    df: 8,
    r: 9,
    sp: 36,
  },
  da: {
    n: 'U Thạch Trùng',
    hp: 165,
    at: 13,
    df: 16,
    r: 10,
    sp: 30,
  },
  boss: {
    n: '',
    hp: 2900,
    at: 32,
    df: 12,
    r: 24,
    sp: 26,
  },
  coc: {
    n: 'Cọc gỗ',
    hp: 9e9,
    at: 0,
    df: 10,
    r: 7,
    sp: 0,
  },
};

/** Mỗi đợt: loại quái, số lượng, loại quái, số lượng... */
export const WAVES: any[][] = [
  ['truc', 5],
  ['truc', 4, 'den', 2],
  ['da', 3, 'den', 3],
  ['truc', 5, 'den', 3, 'da', 2],
  ['boss', 1, 'truc', 2],
];
/** Quái của từng đợt khỏe và đánh đau gấp chừng này: đợt sau nặng tay hơn đợt trước. Có từ T45, để bù cho hộ thể của kiếm, đao, thương */
export const WAVE_SUC = [1, 1, 1.1, 1.2, 1.3];
