// Phần Ngoại hình và Bản thể của màn tạo nhân vật (T13, docs/29): giới, dáng, màu tóc áo da, nút Ngẫu nhiên.
import { BODY_SHEET } from '../assets';
import { beastRise } from '../combat/yeu-hinh';
import { $ } from '../core/env';
import { rand } from '../core/math';
import { build, game } from '../core/state';
import {
  BEASTS,
  BODIES,
  CLOTH_COLORS,
  HAIR_COLORS,
  ORIGIN_CLOTH,
  PIXEL_GROUP,
  SKIN_COLORS,
  type BeastDef,
  type BodyDef,
} from '../data/ngoai-hinh';
import { DA_TRANH, NGUOI_NET } from '../data/nguoi-net';
import { hasHair } from '../render/ngoai-hinh';
import { bust } from '../render/than-nhan-vat';
import type { BeastId, BodyId, Look } from '../types';
import { cutIcon } from './sach-ve';

/** Người chơi đã tự chọn màu áo thì đổi xuất thân không đổi màu áo nữa */
let clothPicked = false;

const COLORS = [
  { k: 'hair', n: 'Màu tóc', list: HAIR_COLORS, g: PIXEL_GROUP.toc },
  { k: 'cloth', n: 'Màu áo', list: CLOTH_COLORS, g: PIXEL_GROUP.ao },
  { k: 'skin', n: 'Màu da', list: SKIN_COLORS, g: PIXEL_GROUP.da },
] as const;

const bodiesOf = (sex: Look['sex']) => (Object.entries(BODIES) as [BodyId, BodyDef][]).filter(([, b]) => b.sex == sex);

/** Ảnh tới ngang người của dáng, đúng màu đang chọn */
export const faceOf = (look: Look): string => bust({ look, wear: [], hold: [{ kind: 'quyen', art: '' }] }, 22, 22).url;

/** Màu gốc của dáng để tô ô đầu tiên: lấy bậc giữa của dải */
function baseColor(g: number): string {
  const n = NGUOI_NET[build.look.body];
  if (n) {
    return g === PIXEL_GROUP.toc ? n.toc[3] : g === PIXEL_GROUP.ao ? n.ao[3] : DA_TRANH;
  }
  const s = BODY_SHEET.dang[build.look.body].mau[g]?.[0] ?? '';
  const at = Math.floor(s.length / 12) * 6;
  return s ? '#' + s.slice(at, at + 6) : '#888888';
}

const pressed = (on: boolean) => `aria-pressed="${on}"`;

export function renderLook() {
  const { look } = build;
  $('#nhGioi').innerHTML = (['nam', 'nu'] as const)
    .map(
      (s) =>
        `<button type="button" class="op gon" id="o-sex-${s}" data-k="sex" data-v="${s}" ${pressed(look.sex == s)}><b>${s == 'nam' ? 'Nam' : 'Nữ'}</b></button>`,
    )
    .join('');
  $('#nhDang').innerHTML = bodiesOf(look.sex)
    .map(
      ([id, b]) =>
        `<button type="button" class="op pic" id="o-body-${id}" data-k="body" data-v="${id}" ${pressed(look.body == id)}><img src="${faceOf({ ...look, body: id })}" alt=""><div><b>${b.n}</b><span>${b.d}</span></div></button>`,
    )
    .join('');
  $('#nhMau').innerHTML = COLORS.filter((c) => c.k != 'hair' || hasHair(look.body))
    .map(
      ({ k, n, list, g }) =>
        `<div class="nh-mau" role="group" aria-label="${n}"><span>${n}: <b>${list[look[k]][0]}</b></span><div>${list
          .map(
            ([name, c], i) =>
              `<button type="button" class="nh-o" id="o-${k}-${i}" data-k="${k}" data-v="${i}" ${pressed(look[k] == i)} title="${name}" aria-label="${n}: ${name}" style="--c:${c || baseColor(g)}"></button>`,
          )
          .join('')}</div></div>`,
    )
    .join('');
  const yeu = build.org == 'yeu';
  ($('#nhBanThe') as HTMLElement).hidden = !yeu;
  if (yeu) {
    $('#nhThu').innerHTML = (Object.entries(BEASTS) as [BeastId, BeastDef][])
      .map(([id, b]) => {
        const pic = b.mo ? `<img src="${cutIcon(`${b.art}/0/0`)}" alt="">` : '<i aria-hidden="true">?</i>';
        return `<button type="button" class="op pic thu" id="o-beast-${id}" data-k="beast" data-v="${id}" ${pressed(build.beast == id)}${b.mo ? '' : ' disabled'}>${pic}<div><b>${b.n}</b>${b.mo ? `<span>${b.d}</span>` : '<em>Sắp có</em>'}</div></button>`;
      })
      .join('');
  }
}

/** Xuất thân đổi thì áo và bản thể đổi theo */
export function followOrigin() {
  if (!clothPicked) {
    build.look.cloth = ORIGIN_CLOTH[build.org];
  }
  build.beast = build.org == 'yeu' ? (build.beast ?? 'ho_ly') : undefined;
}

/** Chọn Yêu tu hoặc đổi bản thể: nhân vật trên sân khấu hóa hình cho xem rồi trở lại */
export function showBeast() {
  if (build.org == 'yeu') {
    game.p.form = 5.5;
    beastRise(BEASTS[build.beast ?? 'ho_ly'].hu, build.root[0]);
  }
}

/** Mở màn tạo lần mới */
export function resetLook() {
  clothPicked = false;
}

/** Bấm một ô của phần Ngoại hình. Trả về false nếu ô đó không thuộc phần này. */
export function pickLook(k: string, v: string): boolean {
  const { look } = build;
  if (k == 'sex') {
    if (look.sex != v) {
      look.sex = v as Look['sex'];
      look.body = bodiesOf(look.sex)[0][0];
    }
  } else if (k == 'body') {
    look.body = v as BodyId;
  } else if (k == 'hair' || k == 'cloth' || k == 'skin') {
    look[k] = +v;
    clothPicked ||= k == 'cloth';
  } else if (k == 'beast') {
    build.beast = v as BeastId;
  } else {
    return false;
  }
  return true;
}

const any = (n: number) => Math.min(n - 1, Math.floor(rand(n)));

export function randomLook() {
  const all = Object.keys(BODIES) as BodyId[];
  const body = all[any(all.length)];
  build.look = {
    sex: BODIES[body].sex,
    body,
    hair: any(HAIR_COLORS.length),
    cloth: any(CLOTH_COLORS.length),
    skin: any(SKIN_COLORS.length),
  };
  clothPicked = true;
}
