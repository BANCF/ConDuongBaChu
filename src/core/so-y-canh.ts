// Sổ ý cảnh vũ kỹ (T105, docs/111): mã chiêu -> mã ý cảnh đã chọn. Dùng chung cho lõi và bản lưu.
export type SoYCanh = Record<string, string>;
export const ycMoi = (): SoYCanh => ({});
export const chepYc = (s: SoYCanh): SoYCanh => ({ ...s });
