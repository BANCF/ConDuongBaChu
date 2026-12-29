// Trang Nhân vật và Túi đồ (T31): bên trái là người và đồ đang mặc, bên phải là tu vi hoặc túi.
import { fold } from '../core/bag';
import { charSheet, pct, realmName, type SheetRecord } from '../core/char-sheet';
import { danWares, junkWares, matWares } from '../core/da-bao';
import { dangCam } from '../core/dang-binh';
import { activeSets } from '../core/do-bo';
import { eatDan } from '../core/dan-duoc';
import { $ } from '../core/env';
import { cauHinhNguyenAnh, coNguyenAnh, nguyenAnhCd } from '../core/hoi-sinh';
import { prog, type GearItem } from '../core/progress';
import { heldWeapon } from '../core/rules';
import { build, game, heroName } from '../core/state';
import { isMeditating, refiningPath, requestRefine } from '../core/thien';
import { equipGear, gearBonus, gearDef, pct1, slotsFor, sortGear, totalScore, unequipGear, wp2Open } from '../core/trang-bi';
import { DAN } from '../data/dan-duoc';
import { DANG_BINH } from '../data/dang-binh';
import { ELEMENTS } from '../data/elements';
import { GEAR_BAG_CAP, GEAR_SLOTS, type GearSlot } from '../data/trang-bi';
import { HO_THE, WEAPONS } from '../data/weapons';
import type { PathId } from '../types';
import { openBook, type BookPage } from './sach';
import { conKhieu } from '../core/kinh-mach';
import { monLine } from '../core/tong-mon';
import { art, bar, cell, esc, gearTip, rowsHtml, thingTip, tien, vnd, type Tip } from './sach-mon';
import { mountainUrl } from './sach-ve';
import { heroOutfit } from '../core/ngoai-hinh';
import { nguyenAnhNgoiUrl } from '../render/nguyen-anh';
import { bust } from '../render/than-nhan-vat';

let getRecord: () => SheetRecord = () => ({ kills: game?.kills ?? 0, bossKills: game?.bossKills ?? 0, playSeconds: 0 });

/** main.ts cho biết thành tích đã lưu cộng phần đang chơi */
export function setCharRecordSource(fn: () => SheetRecord) {
  getRecord = fn;
}

/** Ô đạo hiệu góc trái trên màn chơi */
export function syncWho() {
  const n = $('#whoName');
  const r = $('#whoRealm');
  if (n) {
    n.textContent = heroName || 'Vô danh';
  }
  if (r) {
    r.textContent = realmName(build.path[0], prog.realm, prog.stage);
  }
}

/** Chân dung trong vòng ngọc: đồ mặc hay dáng đổi thì đổi theo (T65). Ảnh đã giữ sẵn nên gọi mỗi khung cũng nhẹ. */
export function drawWho() {
  const img = $('#whoMat img') as HTMLImageElement;
  const url = bust(heroOutfit(), 36, 36).url;
  if (url && img.getAttribute('src') != url) {
    img.src = url;
  }
}

/* ---------- trang trái: người và đồ đang mặc ---------- */

export function wornCell(id: GearSlot, cls = ''): string {
  const s = GEAR_SLOTS.find((q) => q.id == id)!;
  const i = prog.gear.eq[id];
  const drop = 'o:' + id;
  if (i) {
    const d = gearDef(i);
    return cell({
      ic: d.ic,
      g: i.g,
      n: i.r ? '+' + i.r : '',
      ng: i.ng,
      key: 'mac:' + id,
      drag: 'mac:' + id,
      drop,
      label: `${s.n}: ${d.n}`,
      cls,
    });
  }
  const wait = id == 'wp2' && !wp2Open();
  return cell({ ic: s.ic, key: 'o:' + id, drop, label: `${s.n}: ${wait ? 'mở sau' : 'trống'}`, cls: 'ghost ' + cls });
}

/** Hình nhân vật đang cầm đúng vũ khí, phóng 6 lần */
export function heroFigure(k = 6): string {
  return art(`h/${heldWeapon() == 'tay' ? 0 : game.p.weaponIdx + 1}/0/0`, k, undefined, 's-hinh');
}

export const rootChips = () =>
  build.root.map((e) => `<span style="--c:${ELEMENTS[e].c}">Linh căn ${ELEMENTS[e].n}</span>`).join('');

export function heroLeft(): string {
  const s = charSheet(game.p, getRecord());
  const p = game.p;
  const w = heldWeapon();
  const dang = dangCam();
  const g = gearBonus().stat;
  const plus = (v: number) => (v > 0.0004 ? '+' + pct1(v) : '');
  const sets = activeSets().filter((x) => x.on3);
  const setLine = sets.length
    ? `<p class="bo-dong">Đủ bộ: ${sets.map((x) => `<b>${esc(x.def.n)}</b> (${x.count}/5)`).join(' · ')}</p>`
    : '';
  const naHtml = coNguyenAnh()
    ? `<button type="button" class="s-na-dd${nguyenAnhCd() > 0 ? ' hoi' : ''}" data-tip="na" aria-label="Tiểu Nguyên Anh trong đan điền"><img src="${nguyenAnhNgoiUrl(heroOutfit(), 128)}" alt=""></button>`
    : '';
  return `<div class="s-danh"><b>${esc(s.name)}</b><p>${esc(s.realm)} · ${esc(s.origin)} · ${esc(s.paths)}</p></div>
<div class="s-nguoi"><div class="s-cot">${(['wp', 'wp2', 'gang', 'phapBao'] as GearSlot[]).map((q) => wornCell(q, 'lon')).join('')}</div>
<div class="s-tranh" style="background-image:url(${mountainUrl()})">${heroFigure()}${naHtml}${wornCell('ngoc', 'vua')}<div class="s-an" title="Lực chiến của bộ trang bị đang mặc"><small>Lực chiến</small><b>${vnd(
    totalScore(),
  )}</b></div><div class="s-can">${rootChips()}</div></div>
<div class="s-cot">${(['mu', 'ao', 'dai', 'giay'] as GearSlot[]).map((q) => wornCell(q, 'lon')).join('')}</div></div>
<h3>Thuộc tính</h3>${setLine}<div data-cuon="so" class="s-cuon s-soBox">${rowsHtml([
    ['Công', vnd(Math.round(p.atk)), plus(g.atk)],
    ['Sinh lực', vnd(Math.round(p.max)), plus(g.max)],
    ['Bạo kích', pct(p.crit), plus(g.crit)],
    ['Thủ', vnd(Math.round(p.df)), plus(g.df)],
    ['Vũ khí', w == 'tay' ? 'Tay không' : dang ? DANG_BINH[dang].n : WEAPONS[w].t],
    // đang cầm món gì thì chịu đòn theo món đó, bấm Q đổi món là số này đổi (T45)
    ['Đòn phải chịu', pct(HO_THE[w])],
    ['Xuyên giáp', pct(p.pen), plus(g.pen)],
    ['Hút sinh lực', pct(p.lifesteal), plus(g.ls)],
    ['Giảm hồi chiêu', pct(p.cooldownCut), plus(g.cd)],
    ['Tốc chạy', pct(p.spdMul), plus(g.spd)],
    ['Sát thương chiêu', pct(p.skillMul), plus(g.skill)],
    ['Đòn thường', pct(p.comboMul), plus(g.combo)],
  ])}</div>`;
}

const slotHint: Partial<Record<GearSlot, string>> = {
  wp: 'Tìm thợ rèn ở khu đầu của đại lục để nhận món đầu tiên.',
  wp2: 'Mở ở Luyện Khí Hậu kỳ. Mua một vũ khí loại khác ở Đa Bảo Các rồi mặc vào đây, đổi qua lại bằng phím Q.',
};

export function wornTip(id: GearSlot): Tip | null {
  const i = prog.gear.eq[id];
  if (!i) {
    const s = GEAR_SLOTS.find((q) => q.id == id)!;
    return {
      html: thingTip(
        s.n,
        '#b9a27a',
        s.ic,
        'Ô trang bị đang trống',
        slotHint[id] ?? 'Hạ yêu thú, nhất là tinh anh và trùm, để nhặt trang bị.',
      ),
    };
  }
  return { html: gearTip(i, null, true), acts: [['Tháo ra', () => unequipGear(id)]] };
}

const heroSig = () => [
  prog.gear.eq,
  prog.nt,
  build,
  heroName,
  Math.round(game.p.max),
  Math.round(game.p.atk),
  game.p.weaponIdx,
  prog.realm,
  prog.stage,
  Math.ceil(nguyenAnhCd()),
];

function dropGearOn(from: string, to: string) {
  if (from.startsWith('tui:') && to.startsWith('o:')) {
    equipGear(+from.slice(4), to.slice(2) as GearSlot);
  } else if (from.startsWith('mac:') && to == 'tui') {
    unequipGear(from.slice(4) as GearSlot);
  }
}

const commonTip = (k: string): Tip | null => {
  if (k == 'na' && coNguyenAnh()) {
    const cfg = cauHinhNguyenAnh();
    const cd = Math.ceil(nguyenAnhCd());
    const tt =
      cd > 0
        ? `Đang hồi, còn ${cd >= 60 ? `${Math.floor(cd / 60)} phút ${cd % 60 ? (cd % 60) + ' giây' : ''}`.trim() : `${cd} giây`}`
        : 'Sẵn sàng';
    return {
      html: thingTip(
        'Tiểu Nguyên Anh',
        '#ffe498',
        'i/pearl',
        `Đan điền · ${tt}`,
        `Thân xác gục thì tự thoát ra 6 giây, chạy nhanh thêm 40%, trúng một đòn sẽ tan. Trụ đủ 6 giây thì ngưng tụ lại tại chỗ với ${Math.round(cfg.mau * 100)}% sinh lực (hồi ${cfg.hoi / 60} phút).`,
      ),
    };
  }
  const [a, b] = k.split(':');
  if (a == 'mac' || a == 'o') {
    return wornTip(b as GearSlot);
  }
  return null;
};

/* ---------- trang phải: tu vi ---------- */

function cultivateRight(): string {
  const s = charSheet(game.p, getRecord());
  const t = s.tuVi;
  const sit = isMeditating();
  const paths = s.pathRows
    .map((r) => {
      const can = r.on && r.canRefine && sit;
      const why = !r.on
        ? 'Chưa tu mạch này'
        : t.machTotal >= t.machCap
          ? 'Đã chạm trần tầng của kỳ này'
          : !r.canRefine
            ? `Cần ${t.cost} ${r.itemName.toLowerCase()}`
            : sit
              ? `Tốn ${t.cost} ${r.itemName.toLowerCase()}`
              : 'Ngồi thiền rồi luyện';
      return `<li class="s-mach${r.on ? '' : ' tat'}${refiningPath() == r.id ? ' luyen' : ''}"><div class="s-machTen"><b>${esc(r.name)}</b><span>${
        r.on ? `Tầng ${r.tang}` : 'Chưa chọn'
      }</span></div><div class="s-machChu"><p>${esc(r.on && r.tang ? r.tangFx : r.effects.join(', '))}</p><small>${esc(r.itemName)}: ${r.items} · ${esc(
        why,
      )}</small></div><button type="button" class="s-cong" data-do="luyen" data-arg="${r.id}"${can ? '' : ' disabled'} title="${esc(why)}" aria-label="${esc(
        `Luyện một tầng ${r.name}: ${why}`,
      )}">+</button></li>`;
    })
    .join('');
  return `<h3>Tu vi</h3><p class="s-canh">${esc(s.realm)}</p>
${bar(t.exp / t.need, '#e0a03c', `Tu vi ${vnd(t.exp)} / ${vnd(t.need)}`)}<p class="s-ghi">${
    t.waiting ? 'Viên mãn: chờ đột phá' : `Còn ${vnd(t.need - t.exp)} tu vi để lên ${esc(t.next)}`
  }</p>
${bar(t.linhKhi / Math.max(1, t.cap), '#4d9db2', `Linh khí ${vnd(t.linhKhi)} / ${vnd(t.cap)}`)}<p class="s-ghi">${
    sit ? 'Đang thiền: linh khí đang hóa thành tu vi' : 'Ngồi thiền để hóa linh khí thành tu vi'
  }</p>
<h3>Ba mạch <small>${t.machTotal} / ${t.machCap} tầng</small></h3><ul class="s-machs">${paths}</ul><button type="button" class="s-nut s-km${conKhieu() ? ' cham' : ''}" data-do="kinhmach">Mở kinh mạch đồ${conKhieu() ? ', có khiếu chưa dùng' : ''}</button>
<h3>Thành tích</h3>${rowsHtml([...s.record, ['Quê nhà', s.region], ...(monLine() ? [['Tông môn', monLine()!] as [string, string]] : []), ...t.lenh.map((x) => x.split(': ') as [string, string])])}`;
}

export const heroPage: BookPage = {
  tab: 'Nhân vật',
  title: 'Nhân vật',
  key: 'C',
  sig: () => [
    heroSig(),
    Math.floor(prog.exp),
    Math.floor(prog.linhKhi),
    prog.mach,
    prog.items,
    prog.lenh,
    isMeditating(),
    refiningPath(),
    getRecord().kills,
  ],
  left: heroLeft,
  right: cultivateRight,
  tip: commonTip,
  act(name, arg) {
    if (name == 'luyen') {
      requestRefine(arg as PathId);
    } else if (name == 'kinhmach') {
      openBook('km');
    }
  },
};

/* ---------- trang phải: túi ---------- */

type Filter = 'all' | 'tb' | 'nl' | 'tv';
let filter: Filter = 'all';
let query = '';

export interface Thing {
  key: string;
  name: string;
  n: number;
  ic: string;
  tone?: string;
  c: string;
  sub: string;
  text: string;
  /** giá bán ở Đa Bảo Các */
  sell?: number;
  junk?: boolean;
}

/** Nguyên liệu và vật phẩm không phải trang bị */
export function things(): Thing[] {
  const p = game.p;
  const out: Thing[] = [];
  if (p.potions > 0) {
    out.push({
      key: 'binh',
      name: 'Bình hồi sinh lực',
      n: p.potions,
      ic: 'i/potion',
      c: '#9fe58a',
      sub: 'Đan dược',
      text: 'Uống bằng phím H, hồi 30% sinh lực. Đầy lại khi về thôn.',
    });
  }
  for (const w of [...danWares(), ...matWares(), ...junkWares()]) {
    out.push({ ...w, key: w.key.slice(3), n: w.have, junk: w.key.startsWith('tv:') });
  }
  return out;
}

export const bagCell = (i: GearItem, k: number, o: { drag?: boolean; cls?: string } = {}) => {
  const d = gearDef(i);
  return cell({
    ic: d.ic,
    g: i.g,
    n: i.r ? '+' + i.r : '',
    ng: i.ng,
    key: 'tui:' + k,
    drag: o.drag ? 'tui:' + k : undefined,
    label: d.n,
    cls: o.cls,
  });
};

export const purse = () => tien(prog.coin, undefined, 's-tien');

function bagRight(): string {
  const q = fold(query);
  const gear = prog.gear.bag
    .map((i, k) => [i, k] as const)
    .filter(([i]) => (filter == 'all' || filter == 'tb') && (!q || fold(gearDef(i).n).includes(q)));
  const mats = things().filter(
    (t) => (filter == 'all' || (filter != 'tb' && !!t.junk == (filter == 'tv'))) && (!q || fold(t.name).includes(q)),
  );
  const cells = [
    ...gear.map(([i, k]) => bagCell(i, k, { drag: true })),
    ...mats.map((t) => cell({ ic: t.ic, tone: t.tone, c: t.c, n: t.n, key: 'mon:' + t.key, label: `${t.name}, ${t.n}` })),
  ];
  const total = Math.max(36, Math.ceil(cells.length / 6) * 6);
  while (cells.length < total) {
    cells.push('<div class="o" aria-hidden="true"></div>');
  }
  const tab = (id: Filter, t: string) =>
    `<button type="button" data-do="loc" data-arg="${id}" class="${filter == id ? 'on' : ''}" aria-pressed="${filter == id}">${t}</button>`;
  return `<h3>Túi đồ</h3><div class="s-loc">${tab('all', 'Tất cả')}${tab('tb', 'Trang bị')}${tab('nl', 'Nguyên liệu')}${tab('tv', 'Tạp vật')}<input type="search" data-do="tim" value="${esc(
    query,
  )}" placeholder="Tìm" aria-label="Tìm món trong túi" autocomplete="off"></div>
<div class="s-luoi s-cuon" data-cuon="tui" data-drop="tui">${cells.join('')}</div>
<div class="s-day">${purse()}<span class="s-gian"></span><span>${prog.gear.bag.length}/${GEAR_BAG_CAP} món</span><button type="button" class="s-nut" data-do="xep">Sắp xếp</button></div>`;
}

/** Bảng của một món trong túi: kèm món đang mặc cùng ô để so */
export function bagTip(k: number, acts?: Tip['acts']): Tip | null {
  const i = prog.gear.bag[k];
  if (!i) {
    return null;
  }
  const slots = slotsFor(i);
  const worn = slots.map((s) => prog.gear.eq[s]).find(Boolean) ?? null;
  const wear: Tip['acts'] = slots.length ? [['Mặc vào', () => equipGear(k)]] : [];
  const d = gearDef(i);
  const note = slots.length
    ? ''
    : `<section class="dn">Chưa dùng được: ${
        d.w && build.wp.length
          ? `ô vũ khí phụ cho ${WEAPONS[d.w].t.toLowerCase()} mở ở Luyện Khí Hậu kỳ`
          : 'nhân vật chưa có vũ khí'
      }.</section>`;
  return {
    html: note ? gearTip(i).replace(/<\/div>$/, note + '</div>') : gearTip(i, worn),
    side: worn ? gearTip(worn, null, true) : undefined,
    acts: acts ?? wear,
  };
}

export function thingTipOf(key: string): Tip | null {
  const t = things().find((q) => q.key == key);
  return t
    ? {
        html: thingTip(t.name, t.c, t.ic, t.sub, t.text, t.n, t.tone, t.sell),
        acts: DAN[key]?.sec ? [['Uống', () => eatDan(key)]] : undefined,
      }
    : null;
}

export const bagPage: BookPage = {
  tab: 'Túi đồ',
  title: 'Hành trang',
  key: 'B',
  sig: () => [heroSig(), prog.gear.bag, prog.items, prog.mat, prog.junk, prog.dan, prog.coin, game.p.potions, filter, query],
  left: heroLeft,
  right: bagRight,
  tip(k) {
    const [a, b] = k.split(':');
    return a == 'tui' ? bagTip(+b) : a == 'mon' ? thingTipOf(b) : commonTip(k);
  },
  act(name, arg) {
    if (name == 'loc') {
      filter = arg as Filter;
    } else if (name == 'tim') {
      query = arg;
    } else if (name == 'xep') {
      query = '';
      sortGear();
    }
  },
  drop: dropGearOn,
};
