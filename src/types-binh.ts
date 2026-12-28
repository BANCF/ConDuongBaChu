// Mã các loại vũ khí gốc, mười sáu dạng binh khí và bộ binh khí (T87, T111).
export type WeaponId = 'kiem' | 'dao' | 'thuong' | 'quyen' | 'cung' | 'truong';
/** Thứ đang cầm: một vũ khí, hoặc 'tay' khi chưa có món nào */
export type HeldId = WeaponId | 'tay';

export type DangIdA = 'song_kiem' | 'trong_kiem' | 'phu' | 'liem' | 'con' | 'trao' | 'no' | 'phien';
export type DangIdB = 'nhuyen_kiem' | 'loan_dao' | 'kich' | 'dinh_ba' | 'hoan' | 'phi_dao' | 'cam' | 'phat_tran';
export type DangId = DangIdA | DangIdB;

/** Bộ binh khí: chiêu, khí ấn, thuần thục, sách riêng. Dạng nào chưa có bộ riêng thì dùng bộ của loại gốc (T111). */
export type BoId = WeaponId | DangId;
