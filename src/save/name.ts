// Kiểm đạo hiệu: chuẩn hóa chữ, độ dài, ký tự cho phép, tên không được dùng.
import { RESERVED_NAMES, STORY_NAMES } from '../data/ten-cam';
import { NPCS } from '../data/the-gioi/nguoi';

export const NAME_MIN = 2;
export const NAME_MAX = 16;

export type NameResult = { ok: true; name: string } | { ok: false; error: string };

// Tách dấu ra khỏi chữ: chỉ nhận chữ cái la-tinh, đ, và 8 dấu của tiếng Việt (ă â ê ô ơ ư, năm thanh)
const VIET_CHARS = /^(?:[a-zđ][\u0300-\u0303\u0306\u0309\u031b\u0323]{0,2}|[0-9 ])+$/i;
const HAS_LETTER = /[a-zđ]/i;

/** Gộp khoảng trắng và đưa về một cách mã hóa chữ có dấu duy nhất. */
export const tidyName = (raw: string): string => raw.normalize('NFC').replace(/\s+/g, ' ').trim();

/** Khóa để so trùng: hai tên khác hoa thường coi là một. */
export const nameKey = (raw: string): string => tidyName(raw).toLocaleLowerCase('vi');

const blocked = new Set([...RESERVED_NAMES, ...STORY_NAMES, ...Object.values(NPCS).map((n) => n.name)].map(nameKey));

/** Chỉ kiểm dạng chữ. Bản lưu dùng hàm này, để thêm tên cấm về sau không làm hỏng nhân vật đã có. */
export function checkNameForm(raw: string): NameResult {
  const name = tidyName(raw);
  const len = [...name].length;
  if (len === 0) {
    return { ok: false, error: 'Hãy đặt đạo hiệu cho nhân vật.' };
  }
  if (len < NAME_MIN || len > NAME_MAX) {
    return { ok: false, error: `Đạo hiệu dài từ ${NAME_MIN} đến ${NAME_MAX} ký tự.` };
  }
  if (!VIET_CHARS.test(name.normalize('NFD')) || !HAS_LETTER.test(name)) {
    return { ok: false, error: 'Đạo hiệu chỉ gồm chữ cái tiếng Việt, chữ số và khoảng trắng.' };
  }
  return { ok: true, name };
}

/** Kiểm đạo hiệu người chơi vừa gõ: đúng dạng, không thuộc tên cấm, không trùng */
export function checkName(raw: string, taken: string[] = []): NameResult {
  const res = checkNameForm(raw);
  if (res.ok === false) {
    return res;
  }
  const key = nameKey(res.name);
  if (blocked.has(key)) {
    return { ok: false, error: 'Đạo hiệu này không dùng được. Hãy chọn tên khác.' };
  }
  if (taken.some((t) => nameKey(t) === key)) {
    return { ok: false, error: 'Đạo hiệu này đã có nhân vật khác dùng.' };
  }
  return res;
}
