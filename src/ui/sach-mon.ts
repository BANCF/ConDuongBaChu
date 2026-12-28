// Mảnh ghép dùng chung của cuốn sách (T31): ô đồ, quyển sách trên kệ, thanh, bảng thuộc tính của từng loại món.
import { boCam, boCua, boTen, meCua } from '../core/bo-binh';
import { HO_CHU, KHI_LINH } from '../data/ban-menh';
import { ARTS, ART_GRADES, SKILL_RANKS, MASTERY_TIERS } from '../data/cong-phap';
import { DANG_BINH } from '../data/dang-binh';
import { ELEMENTS } from '../data/elements';
import { LINH_THACH } from '../data/gia';
import { NGOC_KHAM, type NgocId } from '../data/ngoc-kham';
import { CAP } from '../data/pham-cap';
import { REALM_NAMES } from '../data/realms';
import { SKILLS } from '../data/skills';
import {
  GEAR,
  GEAR_KIND_NAME,
  HOP_EL,
  HOP_PASSIVE,
  PASSIVES,
  PHAP_BAO_NHOM,
  REN,
  REN_HAO,
  TRAI_DAO_MUL,
  type GearStat,
} from '../data/trang-bi';
import { WEAPONS } from '../data/weapons';
import type { ElementId, BoId } from '../types';
import { bmStep, trongName } from '../core/ban-menh';
import { takenText } from '../core/char-sheet';
import { artFitsRoot, artLines, artMaxTier, artNeed, artSlotOf, powerValue } from '../core/cong-phap';
import { banTrangBi, ghiGia } from '../core/gia';
import { boCuaMon, setFiveVal, setThreeVal, wornSetIds } from '../core/do-bo';
import { ngocCapTran, ngocEffBac, ngocSlots, ngocVal } from '../core/ngoc-kham';
import { monPhai } from '../core/tong-mon-bac';
import { monName } from '../core/tong-mon';
import { doiKy } from '../core/ky-tran';
import { binhTran, truyenThua, vuTran } from '../core/truyen-thua';
import { capFit, capForRealm, capOf, gradeColor, gradeName, phamOf } from '../core/pham-cap';
import { cuongSuc, thieuKy, tonChieu, tonCuong, tonThan, tuViCan } from '../core/linh-luc';
import { linhLucMax, prog, type GearItem } from '../core/progress';
import { beastKit, beastNeed, beastOpen, isBeastSkill, isBeastUlt } from '../core/yeu-than';
import { ORIGINS } from '../data/builds';
import { build, game } from '../core/state';
import {
  bmAtk,
  bmLevel,
  gearAffix,
  gearDef,
  gearElBonus,
  gearHop,
  gearMain,
  gearScore,
  passiveAwake,
  passivePower,
  pct1,
  renTier,
  statName,
} from '../core/trang-bi';
import { needsBook, offPath, skillGrade, skillNeedTier, skillOpen, skillMpMul, skillRankInfo } from '../core/vu-ky';
import { isCommon, skillElement } from '../core/rules';
import { POWERS, POWER_SIDE, POWER_WHEN } from '../data/than-thong';
import { CONG_HUONG, KY_DOI, type KyDoi } from '../data/ky-tran';
import { TRUYEN_THUA } from '../data/tran-phai';
import { skillArt } from './icons';
import { cutIcon, iconSize } from './sach-ve';
import { lcTip } from './the-lien-chieu';
import { ycTip } from './the-y-canh';

export const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
export const num1 = (v: number) => (Math.round(v * 10) / 10).toString().replace('.', ',');
export const vnd = (v: number) => Math.floor(v).toLocaleString('vi-VN');

export interface Tip {
  html: string;
  /** bảng món đang mặc, hiện cạnh để so */
  side?: string;
  /** nút hiện khi bảng được ghim: [chữ, việc] */
  acts?: [string, () => void][];
}

/** Hình món phóng số lần nguyên */
export function art(f: string, k: number, tone?: string, cls = ''): string {
  const [w, h] = iconSize(f);
  return `<img alt="" draggable="false" class="${cls}" src="${cutIcon(f, tone)}" width="${w * k}" height="${h * k}">`;
}

/** Số linh thạch: tách ra bốn phẩm kèm hình từng phẩm. ph: ghi trọn bằng phẩm đó nếu chia hết */
export const tien = (n: number, ph?: number, cls = '') =>
  `<span class="s-lt ${cls}">${ghiGia(n, ph)
    .map(([k, p]) => {
      const d = LINH_THACH.pham[p];
      return `<span title="${k} viên linh thạch ${d.n}">${art(d.ic, 1)}<b>${vnd(k)}</b></span>`;
    })
    .join('')}</span>`;

export interface CellOpts {
  /** khung hình trong atlas */
  ic?: string;
  /** ảnh đã ghép sẵn, dùng thay cho khung hình */
  src?: string;
  tone?: string;
  /** bậc phẩm cấp, cho màu viền và đinh góc */
  g?: number;
  c?: string;
  /** số ở góc dưới */
  n?: string | number;
  /** phím ở góc trên */
  k?: string | number;
  /** chấm màu ngọc đã khảm (T83) */
  ng?: [NgocId, number][];
  /** mã để mở bảng thuộc tính và làm việc khi bấm */
  key?: string;
  label: string;
  cls?: string;
  drag?: string;
  drop?: string;
}

/** Ô đồ. Không có key thì chỉ là ô trống nằm im. Món từ +7 trở lên tự hiện viền và thẻ cường hóa tương ứng (T82). */
export function cell(o: CellOpts): string {
  const src = o.src ?? (o.ic ? cutIcon(o.ic, o.tone) : '');
  const full = !!src && !/ghost/.test(o.cls ?? '');
  const c = o.g !== undefined ? gradeColor(o.g) : (o.c ?? '');
  const pham = o.g !== undefined && full ? ` p${phamOf(o.g)}` : '';
  const renNum = o.g !== undefined && full && typeof o.n == 'string' && /^\+\d+$/.test(o.n) ? +o.n.slice(1) : 0;
  const tier = renTier(renNum);
  const chCls = tier ? ` ch-b${tier}` : '';
  const studs = o.g !== undefined && capOf(o.g) ? `<s>${'◆'.repeat(capOf(o.g))}</s>` : '';
  const gems =
    full && o.ng?.length
      ? `<span class="o-ngoc" aria-hidden="true">${o.ng.map(([id]) => `<b style="--gc:${NGOC_KHAM[id].c}"></b>`).join('')}</span>`
      : '';
  const attr =
    (o.key ? ` role="button" tabindex="0" data-tip="${esc(o.key)}"` : '') +
    (o.drag ? ` draggable="true" data-drag="${esc(o.drag)}"` : '') +
    (o.drop ? ` data-drop="${esc(o.drop)}"` : '');
  return `<div class="o${full ? ' co' : ''}${pham}${chCls} ${o.cls ?? ''}"${c ? ` style="--c:${c}"` : ''}${attr} aria-label="${esc(o.label)}">${
    src ? `<img alt="" draggable="false" src="${src}">` : ''
  }${gems}${o.n !== undefined && o.n !== '' ? `<i>${o.n}</i>` : ''}${o.k !== undefined ? `<em>${o.k}</em>` : ''}${studs}</div>`;
}

export const bar = (v: number, c = '#e0a03c', label = '') =>
  `<div class="s-bar" style="--c:${c}"><i style="width:${(Math.max(0, Math.min(1, v)) * 100).toFixed(1)}%"></i>${label ? `<span>${label}</span>` : ''}</div>`;

export const rowsHtml = (list: [string, string, string?][]) =>
  `<dl class="s-so">${list
    .map(([a, b, x]) => `<div><dt>${esc(a)}</dt><dd><b>${esc(b)}</b>${x ? ` <u>${esc(x)}</u>` : ''}</dd></div>`)
    .join('')}</dl>`;

/* Hình bìa của công pháp, vũ kỹ */
export const artCover = (id: string) => `bk/${ARTS[id].el ?? 'khong'}/${ARTS[id].g}`;
export const skillCover = (k: string) => `tg/${boCua(k) ? meCua(boCua(k)!) : 'khac'}/${skillGrade(k)}`;

export const skillKind = (k: string) => {
  if (isBeastSkill(k)) {
    return isBeastUlt(k) ? 'Tuyệt kỹ' : 'Yêu thân';
  }
  const q = k.split('_')[1];
  return !q ? 'Xuất thân' : q == 'k' ? 'Khởi' : q == 'h' ? 'Hợp' : 'Nối';
};

/** Quyển sách hoặc trúc giản đứng trên kệ */
export function bookOn(o: {
  cover: string;
  k?: number;
  g: number;
  name: string;
  sub?: string;
  key: string;
  dim?: boolean;
  on?: boolean;
  drag?: string;
  mark?: string;
  foot?: string;
}): string {
  return `<div class="s-quyen${o.dim ? ' mo' : ''}${o.on ? ' on' : ''}" style="--c:${gradeColor(o.g)}" role="button" tabindex="0" data-tip="${esc(
    o.key,
  )}"${o.drag ? ` draggable="true" data-drag="${esc(o.drag)}"` : ''} aria-label="${esc(o.name)}"><span class="s-bia">${art(o.cover, o.k ?? 2)}${
    o.mark ? `<b class="s-dau">${esc(o.mark)}</b>` : ''
  }</span><p>${esc(o.name)}</p>${o.sub ? `<small>${o.sub}</small>` : ''}${o.foot ?? ''}</div>`;
}

/** Xếp sách lên kệ, chèn chỗ trống cho đủ hàng để ván kệ chạy hết bề ngang */
export const shelfRows = (books: string[], cols: number, min = 1) =>
  books.join('') +
  '<div class="s-quyen trong" aria-hidden="true"><span class="s-bia"></span></div>'.repeat(
    Math.max(min * cols, Math.ceil(books.length / cols) * cols) - books.length,
  );

/* ---------- bảng thuộc tính ---------- */

const head = (c: string, name: string, sub: string, img: string, tag = '') =>
  `<header>${tag ? `<span class="s-mac">${tag}</span>` : ''}<div><h4>${esc(name)}</h4><p>${sub}</p></div><div class="s-tipIc">${img}</div></header>`;
const wrap = (c: string, body: string) => `<div class="s-tip" style="--c:${c}">${body}</div>`;
export const line = (a: string, b: string, cls = '') => `<div class="dg ${cls}"><span>${esc(a)}</span><span>${b}</span></div>`;

/** Bảng chú thích đủ đầu và thân, cho các trang tự dựng nội dung (T58) */
export const tipBox = (c: string, name: string, sub: string, img: string, body: string) =>
  wrap(c, head(c, name, sub, img) + body);

const diff = (v: number, old: number) => {
  const k = Math.round((v - old) * 1000) / 1000;
  return k ? ` <span class="${k > 0 ? 'up' : 'dn'}">${k > 0 ? '▲' : '▼'}${pct1(Math.abs(k))}</span>` : '';
};

export function passiveText(i: GearItem, hop?: boolean): string {
  const p = PASSIVES[gearDef(i).p];
  const v = passivePower(i, hop);
  return p.d.replace('{v}', pct1(v)).replace('{w}', pct1(((p.phu?.v ?? 0) * v) / p.v));
}

/** Đôi kỳ trân: hai món cần mang, đủ thì cộng hưởng (T56 đợt 3) */
function doiSection(ky: KyDoi): string {
  const doi = doiKy(ky);
  const du = doi.every((m) => m.co);
  return `<section class="tran"><b>Kỳ trân: ${KY_DOI[ky]}</b>${doi
    .map((m) => line(`${m.co ? '✓' : '✗'} ${GEAR[m.b].n}`, '', m.co ? '' : 'mo'))
    .join(
      '',
    )}<span class="${du ? 'up' : 'mo'}">${du ? 'Đang cộng hưởng' : 'Mang đủ đôi'}: mọi sát thương +${pct1(CONG_HUONG)}</span></section>`;
}

const elName = (e: ElementId) => ELEMENTS[e].n;

/** Tên một nơi theo mã trong MON_PHAI */
export const tenNoi = (id: string) => monName(monPhai(id)!);

/** Binh khí, công pháp trấn phái: cùng nơi thì vũ kỹ trấn phái mạnh thêm (T47) */
const tranSection = (mon: string, v: number, khi: string) =>
  `<section class="tran"><b>Trấn phái: ${esc(tenNoi(mon))}</b><br>${khi} thì vũ kỹ ${esc(SKILLS[vuTran(mon)].n)} mạnh thêm ${pct1(v)}.</section>`;

/** Hai điều của truyền thừa trong bảng vũ kỹ trấn phái, đạt rồi thì đánh dấu */
function truyenSection(k: string): string {
  const t = truyenThua(k);
  if (!t) {
    return '';
  }
  const dong = (ok: boolean, chu: string, v: number) =>
    line(`${ok ? '✓' : '✗'} ${chu}`, `<span class="${ok ? 'up' : ''}">+${pct1(v)}</span>`, ok ? '' : 'mo');
  return `<section class="tran"><b>Truyền thừa: ${esc(tenNoi(t.mon))}</b>${dong(t.binh, `Cầm ${GEAR[binhTran(t.mon)].n}`, TRUYEN_THUA.binh)}${dong(
    t.art,
    `Vận ${ARTS[monPhai(t.mon)!.art].n}`,
    TRUYEN_THUA.art,
  )}</section>`;
}

/** Tên các đại cảnh giới hợp với cấp của món */
const capRealms = (g: number) => {
  const [a, b] = CAP[capOf(g)].realm;
  const names = REALM_NAMES[build.path[0] == 'the' ? 'the' : 'linh'];
  return a == b ? names[a - 1] : `${names[a - 1]}, ${names[b - 1]}`;
};

const sellLine = (v: number) => `<section class="s-ban"><span>Đa Bảo Các mua</span>${tien(v)}</section>`;

/** Dòng bản mệnh trong bảng món: linh tính, lực công cho chủ (T10) */
function bmSection(i: GearItem): string {
  if (i.bm === undefined) {
    return '';
  }
  const lv = bmLevel(i);
  const s = bmStep(i);
  return `<section class="bm"><b>Vũ khí bản mệnh · Linh tính ${trongName(lv)}</b><br>Lực công +${pct1(bmAtk(i))}${
    lv >= KHI_LINH.trong ? ', khí linh ra đòn' : ''
  }${lv >= HO_CHU.trong ? ', khí linh hộ chủ' : ''}. ${s ? `Tu vi ${vnd(Math.floor(s[0]))}/${vnd(s[1])}` : 'Đã tới Cửu trọng'}</section>`;
}

/** Khối ngọc đã khảm trên món (T83) */
function ngocSection(i: GearItem): string {
  const slots = ngocSlots(i);
  const cur = i.ng ?? [];
  if (!slots && !cur.length) {
    return '';
  }
  if (!cur.length) {
    return `<section class="mo">Ngọc khảm: 0/${slots} lỗ trống. Mang tới lò rèn để khảm.</section>`;
  }
  const tran = ngocCapTran();
  const rows = cur
    .map(([id, bac]) => {
      const gd = NGOC_KHAM[id];
      const capped = bac > tran;
      const val = ngocVal(id, bac);
      return `<div class="ng-tip-dong" style="--gc:${gd.c}"><span>${esc(gd.n)} bậc ${bac}${
        capped ? ` (tính bậc ${ngocEffBac(bac)})` : ''
      }</span><span>${esc(statName(gd.s))} +${pct1(val)}</span></div>`;
    })
    .join('');
  return `<section class="ng-tip"><b>Ngọc khảm (${cur.length}/${slots})</b>${rows}</section>`;
}

/** Khối thưởng đủ bộ trong thẻ món (T83): tên bộ, 5 món (món đang mặc sáng), hai nấc 3/5 (nấc đang chạy sáng) */
function boSection(b: string): string {
  const bo = boCuaMon(b);
  if (!bo) {
    return '';
  }
  const worn = wornSetIds();
  const count = bo.mon.filter((m) => worn.has(m)).length;
  const p5 = PASSIVES[bo.nam];
  const v3 = setThreeVal(bo);
  const v5 = setFiveVal(bo);
  const desc5 = p5.d.replace('{v}', pct1(v5));
  const items = bo.mon
    .map((m) => `<div class="${worn.has(m) ? 'co' : 'mo'}">${worn.has(m) ? '✓' : '✗'} ${esc(GEAR[m].n)}</div>`)
    .join('');
  return `<section class="bo-tip"><b>Bộ: ${esc(bo.n)} (${count}/5)</b><div class="bo-mon">${items}</div><div class="bo-nac ${
    count >= 3 ? 'on' : 'mo'
  }">(3 món) ${esc(statName(bo.ba[0]))} +${pct1(v3)}</div><div class="bo-nac ${count >= 5 ? 'on' : 'mo'}">(5 món) ${esc(
    p5.n,
  )}: ${esc(desc5)}</div></section>`;
}

/** worn: đang mặc, hoặc chưa phải của mình (mac là chữ trên thẻ), nên không ghi giá bán */
export function gearTip(i: GearItem, old?: GearItem | null, worn = false, mac = 'Đang mặc'): string {
  const d = gearDef(i);
  const c = gradeColor(i.g);
  const dang = d.dang ? DANG_BINH[d.dang] : null;
  const kind = d.w
    ? dang
      ? `${dang.n} (${WEAPONS[d.w].t})`
      : WEAPONS[d.w].t
    : d.nhom
      ? `Pháp bảo · ${PHAP_BAO_NHOM[d.nhom]}`
      : GEAR_KIND_NAME[d.k];
  const prev: Partial<Record<GearStat, number>> = {};
  for (const [s, v] of old ? [gearMain(old), ...gearAffix(old)] : []) {
    prev[s] = (prev[s] ?? 0) + v;
  }
  const cmp = (s: GearStat, v: number) => (old ? diff(v, prev[s] ?? 0) : '');
  const [ms, mv] = gearMain(i);
  const hop = gearHop(i);
  const el = i.el ? ELEMENTS[i.el] : null;
  const fit = capFit(i.g, prog.realm);
  const cCap = capOf(i.g);
  const meCap = capForRealm(prog.realm);
  const score = gearScore(i);
  const ds = old ? score - gearScore(old) : 0;
  return wrap(
    c,
    head(c, d.n + (i.r ? ` +${i.r}` : ''), `${gradeName(i.g)}<br>${esc(kind)}`, art(d.ic, 2), worn ? mac : '') +
      `<section class="s-luc"><span>Lực chiến</span><b>${vnd(score)}${ds ? ` <span class="${ds > 0 ? 'up' : 'dn'}">${ds > 0 ? '▲' : '▼'}${Math.abs(ds)}</span>` : ''}</b></section>` +
      `<section>${`<div class="chinh"><span>${statName(ms)}</span><span>+${pct1(mv)}${cmp(ms, mv)}</span></div>`}${gearAffix(i)
        .map(([s, v]) => line(statName(s), `+${pct1(v)}${cmp(s, v)}`))
        .join('')}${d.w ? `<div class="mo">${takenText(d.w)}</div>` : ''}</section>` +
      (dang ? `<section class="dang"><b>Dạng: ${esc(dang.n)}</b><br>${esc(dang.d)}</section>` : '') +
      (passiveAwake(i)
        ? `<section class="nt"><b>Nội tại: ${esc(PASSIVES[d.p].n)}</b><br>${esc(passiveText(i))}</section>`
        : `<section class="mo"><b>Nội tại: ${esc(PASSIVES[d.p].n)}</b><br>Thức tỉnh từ Thượng phẩm.</section>`) +
      (el
        ? `<section class="hop" style="--h:${el.c}"><b>Tương hợp ${el.n}</b><br><span class="${hop ? '' : 'mo'}">Sát thương ${el.n} +${pct1(
            gearElBonus(i),
          )}${passiveAwake(i) ? `, nội tại mạnh thêm ${Math.round((HOP_PASSIVE - 1) * 100)}%` : ''}${hop ? '' : ` (cần linh căn ${el.n})`}</span></section>`
        : `<section class="mo">Tương hợp: chưa khai. ${
            phamOf(i.g) >= REN.hop.pham ? `Mang ${REN.hop.tinhThach} tinh thạch tới lò rèn.` : 'Cần từ Trung phẩm.'
          }${d.el ? ` Hợp nhất với hệ ${elName(d.el)}.` : ''}</section>`) +
      bmSection(i) +
      ngocSection(i) +
      boSection(i.b) +
      (d.mon ? tranSection(d.mon, TRUYEN_THUA.binh, 'Cầm món này') : '') +
      (d.ky ? doiSection(d.ky) : '') +
      `<section><span class="sao">${'◆'.repeat(i.r)}<s>${'◆'.repeat(REN.max - i.r)}</s></span> <span class="mo">Cường hóa ${i.r}/${REN.max}${
        renTier(i.r) ? ` · <b style="color:${REN_HAO[renTier(i.r) - 1].c}">${REN_HAO[renTier(i.r) - 1].ten}</b>` : ''
      }</span><br>${
        cCap < meCap
          ? `<span class="dn">Thấp cấp hơn cảnh giới, chỉ còn ${Math.round(fit * 100)}% tác dụng</span>`
          : cCap > meCap
            ? `<span class="dn">Vượt cảnh giới: hiện phát huy ${Math.round(fit * 100)}%</span>`
            : `<span class="mo">Hợp cảnh giới ${esc(capRealms(i.g))}</span>`
      }</section>` +
      `<section class="loi">${esc(d.d)}</section>` +
      (worn
        ? ''
        : i.bm !== undefined
          ? '<section class="mo">Đã nhận chủ, không bán, không phân giải</section>'
          : sellLine(banTrangBi(i))),
  );
}

/** Thuộc tính món ghi thẳng lên trang giấy, có chênh so với món đang mặc. Trên điện thoại không có chuột để mở bảng. */
export function gearRows(i: GearItem, old?: GearItem | null): string {
  const prev: Partial<Record<GearStat, number>> = {};
  for (const [s, v] of old ? [gearMain(old), ...gearAffix(old)] : []) {
    prev[s] = (prev[s] ?? 0) + v;
  }
  const d = gearDef(i);
  const dang = d.dang ? DANG_BINH[d.dang] : null;
  const P = PASSIVES[d.p];
  return `<dl class="s-so">${[gearMain(i), ...gearAffix(i)]
    .map(([s, v]) => `<div><dt>${statName(s)}</dt><dd><b>+${pct1(v)}</b>${old ? diff(v, prev[s] ?? 0) : ''}</dd></div>`)
    .join(
      '',
    )}</dl>${dang ? `<p class="s-ghi trai"><b>Dạng ${esc(dang.n)}:</b> ${esc(dang.d)}</p>` : ''}<p class="s-ghi trai"><b>Nội tại ${esc(P.n)}:</b> ${
    passiveAwake(i) ? esc(passiveText(i)) : 'thức tỉnh từ Thượng phẩm.'
  }${old ? `<br>So với ${esc(gearDef(old).n)} đang mặc.` : ''}</p>`;
}

/** Dòng nói vì sao chiêu chưa dùng được, hoặc rỗng */
export function skillLock(k: string, w: BoId): string {
  if (skillOpen(k, w)) {
    return '';
  }
  if (isBeastSkill(k)) {
    return `Chiêu của yêu thân, mở ở ${beastNeed(k)}.`;
  }
  const need = skillNeedTier(k);
  const t = MASTERY_TIERS[need - 1].n;
  if (SKILLS[k].mon && !prog.books.includes(k)) {
    return `Đổi bằng công ở kho của ${tenNoi(SKILLS[k].mon)}, rồi thuần thục ${boTen(w).toLowerCase()} tới ${t}.`;
  }
  if (needsBook(k) && !prog.books.includes(k)) {
    return `${offPath(k) ? 'Trái đại đạo: cần' : 'Cần'} học sách ở Tàng Kinh Các, và thuần thục ${t}.`;
  }
  return k == ORIGINS[build.org].sk ? `Mở khi một vũ khí tới ${t}.` : `Mở khi thuần thục ${boTen(w).toLowerCase()} tới ${t}.`;
}

/** Bản thể đang có: nét riêng và bốn chiêu khi hóa hình (T19) */
const beastSection = () =>
  `<section><b class="vang">${esc(beastKit().ten)}</b><br>${esc(beastKit().net)}${beastKit()
    .sk.map(
      (q) =>
        `<br><span class="${beastOpen(q) ? '' : 'mo'}">${esc(SKILLS[q].n)}${beastOpen(q) ? '' : ` (${esc(beastNeed(q))})`}</span>`,
    )
    .join('')}</section>`;

/** "42 (28% khí hải)" */
export const linhLucChieu = (k: string): string => {
  const v = tonChieu(k) * skillMpMul(k);
  return `${Math.ceil(v)} (${Math.round((v / linhLucMax(prog.realm, prog.stage)) * 100)}% khí hải)`;
};

export function skillTip(k: string, w: BoId): string {
  const D = SKILLS[k];
  const g = skillGrade(k);
  const c = gradeColor(g);
  const r = skillRankInfo(k);
  const S = SKILL_RANKS[r.rank];
  const lock = skillLock(k, w);
  const el = skillElement(k);
  const cut = game?.p.cooldownCut ?? 0;
  const seg = r.to === null ? 1 : (r.xp - r.from) / (r.to - r.from);
  return wrap(
    c,
    head(
      c,
      D.n,
      `Vũ kỹ · ${gradeName(g)}<br>Chiêu ${skillKind(k).toLowerCase()} · ${esc(ORIGINS[k] ? ORIGINS[k].n : isBeastSkill(k) ? `${beastKit().ten}, khi hóa hình` : isCommon(k) ? 'Mọi vũ khí' : boTen(boCua(k) ?? w))}`,
      `<img alt="" src="${skillSrc(k)}" width="80" height="80">`,
    ) +
      `<section>${esc(D.d)}</section>` +
      (k == 'yeu' ? beastSection() : '') +
      `<section>${line('Hồi chiêu', `${num1(D.cd * (1 - cut) * S.cd)} giây`)}${line('Linh lực', linhLucChieu(k))}${D.g === undefined ? '' : line('Tu vi cần', tuViCan(D.g), thieuKy(D.g) ? 'dn' : '')}${
        el ? line('Hệ', `<span style="color:${ELEMENTS[el].c}">${ELEMENTS[el].n}</span>`) : ''
      }${S.dmg ? line('Sát thương thêm', `+${Math.round(S.dmg * 100)}%`) : ''}${
        offPath(k) ? line('Trái đại đạo', `còn ${Math.round(TRAI_DAO_MUL * 100)}% sát thương`, 'dn') : ''
      }</section>` +
      truyenSection(k) +
      (lock ? '' : ycTip(k)) +
      lcTip(k) +
      (lock
        ? `<section class="dn">${esc(lock)}</section>`
        : `<section>Cảnh giới vũ kỹ: <b class="vang">${S.n}</b>${bar(seg, '#7fb8ff')}<span class="mo">${
            r.to === null ? 'Đã Viên mãn' : `${r.xp} / ${r.to} lần dùng tới ${SKILL_RANKS[r.rank + 1].n}`
          }</span></section>`),
  );
}

/** Hình chiêu theo hệ của linh căn */
export const skillSrc = (k: string) => skillArt(k, skillElement(k) ?? build.root[0]);

/** Câu mô tả thần thông với độ mạnh hiện tại */
export const powerText = (id: string) => POWERS[id].d.replaceAll('{v}', pct1(powerValue(id, artSlotOf(id))));

/** Lúc chạy và giờ hồi của thần thông */
export const powerWhen = (id: string) => {
  const d = POWERS[id];
  return (
    POWER_WHEN[d.when] +
    (d.every ? ` lần thứ ${d.every}` : '') +
    (d.cd ? ` · hồi ${num1(d.cd)} giây` : '') +
    (d.nap ? '' : ` · tốn ${Math.ceil(tonThan(ARTS[id].g, d.cd))} linh lực`)
  );
};

/** Khối thần thông trong bảng thuộc tính và trang sách */
export function powerHtml(id: string): string {
  const slot = artSlotOf(id);
  const el = ARTS[id].el;
  return `<section class="nt than" style="--h:${el ? ELEMENTS[el].c : '#ffe6a0'}"><b>Thần thông: ${esc(POWERS[id].n)}</b><br>${esc(powerText(id))}<br><span class="mo">${esc(
    powerWhen(id),
  )}${slot === 0 || slot === 1 ? ` · phụ tu còn ${Math.round(POWER_SIDE * 100)}% lực` : ''}</span></section>`;
}

/** Tu vi cần của công pháp; chưa đủ thì nói rõ cái giá của việc cưỡng vận (T85) */
export function tuViSection(g: number): string {
  const d = thieuKy(g);
  return `<section class="${d ? 'dn' : ''}">${line('Tu vi cần', tuViCan(g))}${
    d
      ? `Còn thiếu ${d} kỳ. Cưỡng vận thì chỉ ra ${Math.round(cuongSuc(g) * 100)}% sức, mọi chiêu tốn thêm ${Math.round(tonCuong(g) * 100)}% linh lực, không lên tầng, cạn khí thì phản phệ.`
      : ''
  }</section>`;
}

export function artTip(id: string, note = ''): string {
  const d = ARTS[id];
  const k = prog.arts.known[id];
  const c = gradeColor(d.g);
  const el = d.el ? ELEMENTS[d.el] : null;
  const fit = artFitsRoot(id);
  const slot = artSlotOf(id);
  const max = artMaxTier(id);
  const lines = k
    ? artLines(id, slot)
    : (Object.entries(d.fx) as [GearStat, number][]).map(
        ([s, v]) => `${(s as string) == 'el' && el ? `Sát thương hệ ${el.n}` : statName(s)} +${pct1(v)}`,
      );
  return wrap(
    c,
    head(
      c,
      d.n,
      `Công pháp · ${ART_GRADES[d.g].n}<br>${k ? `Tầng ${k.t}/${max}` : `Tối đa ${max} tầng`}`,
      art(artCover(id), 1.3),
    ) +
      `<section>${lines
        .map((s) => {
          const j = s.lastIndexOf(' ');
          return line(s.slice(0, j), s.slice(j + 1));
        })
        .join('')}<span class="mo">${k && slot !== null ? 'Đang vận' : 'Tính khi làm chủ tu'}</span></section>` +
      tuViSection(d.g) +
      (d.bo
        ? `<section class="${boCam() == d.bo ? '' : 'mo'}">Thần thông vận khi cầm <b class="vang">${boTen(d.bo)}</b></section>`
        : '') +
      powerHtml(id) +
      (d.mon ? tranSection(d.mon, TRUYEN_THUA.art, 'Đang vận') : '') +
      (el
        ? `<section class="hop" style="--h:${el.c}"><b>Hệ ${el.n}</b><br><span class="${fit ? '' : 'mo'}">${
            fit ? 'Hợp linh căn: mạnh thêm 25%, luyện nhanh thêm 20%' : `Cần linh căn ${el.n} để được cộng thêm`
          }</span></section>`
        : '') +
      (k
        ? `<section>${bar(k.t >= max ? 1 : k.x / artNeed(id, k.t), c)}<span class="mo">${
            k.t >= max ? 'Đã luyện tới tầng cao nhất' : `${vnd(k.x)} / ${vnd(artNeed(id, k.t))} tu vi tới tầng ${k.t + 1}`
          }</span></section>`
        : `<section class="dn">Chưa có. Lấy ở: ${esc(d.src)}</section>`) +
      `<section class="loi">${esc(d.d)}</section>${note}`,
  );
}

/** Nguyên liệu và vật phẩm thường */
export function thingTip(
  name: string,
  c: string,
  ic: string,
  sub: string,
  text: string,
  n?: number,
  tone?: string,
  sell?: number,
): string {
  return wrap(
    c,
    head(c, name, sub, art(ic, 2, tone)) +
      `<section>${esc(text)}</section>${n !== undefined ? `<section class="mo">Đang có ${vnd(n)}</section>` : ''}${sell ? sellLine(sell) : ''}`,
  );
}

export { HOP_EL };
