// Trang Vũ kỹ (T31): bên trái là ô chiêu của vũ khí đang xem và đường thuần thục, bên phải là kệ trúc giản.
import { homeName, keeperOf } from '../core/vai-tro';
import { isCommon, linkCode, linkPaths, linkSkill, skillElement, skillsOf } from '../core/rules';
import { build, game } from '../core/state';
import { prog } from '../core/progress';
import {
  isBookSkill,
  linkLearned,
  masteryInfo,
  needsBook,
  offPath,
  setLink,
  skillGrade,
  skillNeedTier,
  skillOpen,
  skillRankInfo,
} from '../core/vu-ky';
import { chonYc, ycMo } from '../core/y-canh';
import { beastKit, beastNeed, beastNeedShort, isBeastSkill } from '../core/yeu-than';
import { MASTERY_TIERS } from '../data/cong-phap';
import { ORIGINS } from '../data/builds';
import { ELEMENTS } from '../data/elements';
import { SKILLS } from '../data/skills';
import { TRAI_DAO_MUL } from '../data/trang-bi';
import { WEAPONS } from '../data/weapons';
import type { WeaponId } from '../types';
import type { BookPage } from './sach';
import {
  bar,
  bookOn,
  cell,
  esc,
  num1,
  shelfRows,
  skillCover,
  skillKind,
  skillLock,
  skillSrc,
  skillTip,
  tenNoi,
} from './sach-mon';
import { lcHtml } from './the-lien-chieu';
import { ycHtml, ycNhan } from './the-y-canh';
import { wornCell, wornTip } from './trang-nhan-vat';

/** Vũ khí đang xem; không có thì theo món đang cầm */
let sel: WeaponId | null = null;
/** Vũ kỹ đang mở bảng ý cảnh; trống thì bên trái là ô chiêu như thường */
let yc: string | null = null;
/** Đang mở danh sách liên chiêu của vũ khí đang xem (T107) */
let lc = false;

const cur = (): WeaponId | null => {
  if (!sel || !build.wp.includes(sel)) {
    sel = build.wp[game?.p.weaponIdx ?? 0] ?? build.wp[0] ?? null;
  }
  return sel;
};

const isLink = (k: string) => skillKind(k) == 'Nối';

/** Các tầng thuần thục và thứ mỗi tầng mở ra */
function ladder(w: WeaponId): string {
  const m = masteryInfo(w);
  const kit = [`${w}_k`, ...build.path.map((p) => `${w}_${p}`), `${w}_h`, ORIGINS[build.org].sk];
  return `<ol class="s-bac">${MASTERY_TIERS.map((t, i) => {
    const got = kit.filter((k) => skillNeedTier(k) == i + 1).map((k) => SKILLS[k].n);
    const text = got.length ? got.join(', ') : `Đòn thường ${WEAPONS[w].t.toLowerCase()} +${Math.round(t.bonus * 100)}%`;
    return `<li class="${m.tier > i ? 'xong' : m.tier == i ? 'toi' : ''}"><b>${esc(t.n)}</b><span>${esc(text)}</span></li>`;
  }).join('')}</ol>`;
}

function left(): string {
  if (yc && ycMo(yc)) {
    return ycHtml(yc);
  }
  const w = cur();
  if (!w) {
    return `<h3>Vũ khí</h3><p class="s-trong">Chưa có vũ khí. Tìm thợ rèn ${keeperOf('ren').name} ở ${homeName()} để nhận món đầu tiên, rồi hạ yêu thú để thuần thục và lĩnh ngộ chiêu.</p>`;
  }
  if (lc) {
    return lcHtml(w);
  }
  const m = masteryInfo(w);
  const list = skillsOf(w);
  const idx = build.wp.indexOf(w);
  const tabs =
    build.wp.length > 1
      ? `<div class="s-loc">${build.wp
          .map(
            (q) =>
              `<button type="button" data-do="vk" data-arg="${q}" class="${q == w ? 'on' : ''}" aria-pressed="${q == w}">${WEAPONS[q].t}</button>`,
          )
          .join('')}</div>`
      : '';
  const slots = list
    .map((k, i) => {
      const link = isLink(k);
      const open = skillOpen(k, w);
      const el = skillElement(k);
      return `<div>${cell({
        src: skillSrc(k),
        g: skillGrade(k),
        k: i + 1,
        key: 'o:' + k,
        drag: link && open ? 'chieu:' + k : undefined,
        drop: link ? 'noi:' + (i - 1) : undefined,
        label: `Ô ${i + 1}: ${SKILLS[k].n}`,
        cls: 'vua' + (open ? '' : ' khoa'),
      })}<small>${skillKind(k)}${el ? ` <b style="color:${ELEMENTS[el].c}">${ELEMENTS[el].n}</b>` : ''}</small></div>`;
    })
    .join('');
  const thu =
    build.org == 'yeu'
      ? `<h3>Yêu thân: ${esc(beastKit().ten)}</h3><div class="s-chieu" style="--n:4">${beastKit()
          .sk.map((k, i) => {
            const el = skillElement(k)!;
            return `<div>${cell({
              src: skillSrc(k),
              g: skillGrade(k),
              k: i + 1,
              key: 'o:' + k,
              label: `Ô ${i + 1} khi hóa hình: ${SKILLS[k].n}`,
              cls: 'vua' + (skillOpen(k) ? '' : ' khoa'),
            })}<small>${skillOpen(k) ? `${skillKind(k)} <b style="color:${ELEMENTS[el].c}">${ELEMENTS[el].n}</b>` : esc(beastNeedShort(k))}</small></div>`;
          })
          .join('')}</div>`
      : '';
  const v = m.to === null ? 1 : (m.pts - m.from) / (m.to - m.from);
  return `<h3>${WEAPONS[w].t} đang luyện</h3>${tabs}<div class="s-vk">${wornCell(idx ? 'wp2' : 'wp', 'lon')}<div><b>${esc(
    m.name,
  )}</b> <span class="s-nhat">tầng ${m.tier}/${MASTERY_TIERS.length}</span>${bar(
    v,
    '#e0a03c',
    m.to === null ? 'Đã tới tầng cao nhất' : `Thuần thục ${num1(m.pts)} / ${m.to}`,
  )}<p class="s-ghi">Hạ yêu thú khi cầm ${WEAPONS[w].t.toLowerCase()} để thuần thục</p></div></div>
<h3>Ô chiêu</h3><div class="s-chieu" style="--n:${list.length}">${slots}</div>
<p class="s-ghi">Kéo chiêu nối ở kệ vào ô nối, hoặc bấm vào chiêu rồi chọn ô</p>
<button type="button" class="s-nut lc-nut" data-do="lcmo">Liên chiêu</button>
${thu}<h3>Đường thuần thục</h3><div class="s-cuon" data-cuon="bac">${ladder(w)}</div>`;
}

function right(): string {
  const w = cur();
  if (!w) {
    return '<h3>Kệ vũ kỹ</h3><p class="s-trong">Kệ còn trống.</p>';
  }
  // chiêu tự lĩnh ngộ trước, rồi vũ kỹ học từ sách: đã học đứng trước, chưa học vẫn bày để biết đường tìm
  const books = Object.keys(SKILLS)
    .filter((k) => isBookSkill(k) && (isCommon(k) || k.startsWith(w + '_')))
    // vũ kỹ trấn phái chỉ bày khi đã học, hoặc là của nơi đang theo (T47)
    .filter((k) => !SKILLS[k].mon || prog.books.includes(k) || SKILLS[k].mon == prog.mon.id)
    .sort((a, b) => +prog.books.includes(b) - +prog.books.includes(a));
  const all = [
    `${w}_k`,
    ...['linh', 'the', 'hon'].map((q) => linkSkill(w, q)),
    `${w}_h`,
    ORIGINS[build.org].sk,
    ...(build.org == 'yeu' ? beastKit().sk : []),
    ...books,
  ];
  const on = skillsOf(w);
  const learned = all.filter((k) => skillOpen(k, w)).length;
  return `<h3>Kệ vũ kỹ <small>đã lĩnh ngộ ${learned}/${all.length}</small></h3><div class="s-ke b3 s-cuon" data-cuon="kevk">${shelfRows(
    all.map((k) => {
      const open = skillOpen(k, w);
      const r = skillRankInfo(k);
      const seg = r.to === null ? 1 : (r.xp - r.from) / (r.to - r.from);
      return bookOn({
        cover: skillCover(k),
        g: skillGrade(k),
        name: SKILLS[k].n,
        key: 'chieu:' + k,
        dim: !open,
        drag: open && isLink(k) ? 'chieu:' + k : undefined,
        mark: on.includes(k) ? `Ô ${on.indexOf(k) + 1}` : undefined,
        sub: open
          ? `${skillKind(k)} · ${r.name}${offPath(k) ? ` · ${Math.round(TRAI_DAO_MUL * 100)}% lực` : ''}${ycNhan(k)}`
          : needsBook(k) && !prog.books.includes(k)
            ? SKILLS[k].mon
              ? `Kho của ${esc(tenNoi(SKILLS[k].mon))}`
              : 'Sách ở Tàng Kinh Các'
            : isBeastSkill(k)
              ? `Cần ${beastNeed(k)}`
              : `Cần ${MASTERY_TIERS[skillNeedTier(k) - 1].n}`,
        foot: (open ? bar(seg, '#4d9db2') : '') + `<small class="s-moTa">${esc(SKILLS[k].d)}</small>`,
      });
    }),
    3,
  )}</div><div class="s-day"><span>Ra chiêu khi có quái gần để chiêu lên cảnh giới</span></div>`;
}

export const skillPage: BookPage = {
  tab: 'Vũ kỹ',
  title: 'Vũ kỹ',
  key: 'L',
  sig: () => [
    cur(),
    yc,
    lc,
    prog.yc,
    prog.coin,
    build,
    prog.mastery,
    prog.skillXp,
    prog.books,
    prog.mon.id,
    prog.arts.chu,
    prog.arts.phu,
    prog.sets,
    prog.gear.eq.wp,
    prog.gear.eq.wp2,
    game.p.weaponIdx,
  ],
  left,
  right,
  tip(k) {
    const [a, b] = k.split(':');
    const w = cur();
    if (a == 'mac' || (a == 'o' && !SKILLS[b])) {
      return wornTip(b as 'wp');
    }
    if (!w || !SKILLS[b]) {
      return null;
    }
    const at = isLink(b) && linkLearned(w, linkCode(b)) ? linkPaths(w).indexOf(linkCode(b)) : -2;
    const acts =
      at == -2
        ? undefined
        : linkPaths(w)
            .map((_, i) => i)
            .filter((i) => i != at)
            .map((i) => [`Đặt vào ô ${i + 2}`, () => setLink(w, i, linkCode(b))] as [string, () => void]);
    const all = acts ?? [];
    if (ycMo(b) && !skillLock(b, w)) {
      all.push([
        'Ý cảnh',
        () => {
          yc = b;
          lc = false;
        },
      ]);
    }
    return { html: skillTip(b, w), acts: all.length ? all : undefined };
  },
  act(name, arg) {
    if (name == 'vk') {
      sel = arg as WeaponId;
      yc = null;
    } else if (name == 'yc' && yc) {
      chonYc(yc, arg);
    } else if (name == 'ycdong') {
      yc = null;
    } else if (name == 'lcmo' || name == 'lcdong') {
      lc = name == 'lcmo';
    }
  },
  drop(from, to) {
    const w = cur();
    if (w && from.startsWith('chieu:') && to.startsWith('noi:')) {
      setLink(w, +to.slice(4), linkCode(from.slice(6)));
    }
  },
  open() {
    sel = null;
    yc = null;
    lc = false;
  },
};
