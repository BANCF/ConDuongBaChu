// Trang Kinh mạch đồ trong sách (T81, docs/89): bên trái hình người ngồi thiền với các đại huyệt, bên phải ba nhánh thiên phú của mạch đang xem.
import { itemCount, machCap, machTotal, prog, refineCost } from '../core/progress';
import {
  coTp,
  hocTp,
  khieuCon,
  khieuTong,
  sapXung,
  tayGia,
  tayTp,
  tenDai,
  tenHuyet,
  tpDef,
  tpMach,
  tpVuong,
  xungTi,
} from '../core/kinh-mach';
import { build } from '../core/state';
import { isMeditating, refiningPath, requestRefine, toggleThien } from '../core/thien';
import { PATHS } from '../data/builds';
import { HUYET_MOI_KINH, KINH_MACH, NHANH, NHANH_IDS, THIEN_PHU_IDS, XUNG, type ThienPhuId } from '../data/kinh-mach';
import { ITEM_NAMES, MACH_ITEM } from '../data/tu-vi';
import type { PathId } from '../types';
import { openBook, type BookPage } from './sach';
import { art, esc, tien, vnd } from './sach-mon';

const MACH: PathId[] = ['linh', 'the', 'hon'];
let xem: PathId = 'linh';
let chon: ThienPhuId | null = null;
/** Tẩy khiếu phải bấm hai lần */
let hoiTay = false;

type Diem = [number, number];
const doi = ([x, y]: Diem): Diem => [300 - x, y];

/** Hình người ngồi xếp bằng, nét chỉ vàng trên nền đêm; vẽ một lần, các mạch vẽ đè lên */
const NGUOI = `<g class="km-nguoi"><path class="than" d="M150 108C163 113 187 118 199 132C213 149 222 179 230 206C238 225 250 238 262 252C283 262 284 288 262 297C231 309 190 305 150 305C110 305 69 309 38 297C16 288 17 262 38 252C50 238 62 225 70 206C78 179 87 149 101 132C113 118 137 113 150 108Z"/><path class="toc" d="M150 26C158 26 161 33 158 39C171 43 178 56 177 71C176 84 172 93 170 100C174 114 180 124 187 132C171 126 163 118 161 107L139 107C137 118 129 126 113 132C120 124 126 114 130 100C128 93 124 84 123 71C122 56 129 43 142 39C139 33 142 26 150 26Z"/><path class="mat" d="M150 48C164 48 170 58 169 72C168 88 160 101 150 103C140 101 132 88 131 72C130 58 136 48 150 48Z"/><g class="net"><path d="M140 73q-5 3-8 0M160 73q5 3 8 0M146 91q4 3 8 0"/><path d="M137 110L150 150L163 110M150 150L150 206"/><path d="M190 152C193 180 202 205 214 224M110 152C107 180 98 205 86 224"/><path d="M118 206C138 213 162 213 182 206M117 214C138 221 162 221 183 214"/><path d="M60 262C96 246 128 262 156 286M240 262C204 246 172 262 144 286M52 284C92 300 128 298 150 290C172 298 208 300 248 284"/><path d="M225 232q12 0 14 9q-6 7-15 4M75 232q-12 0-14 9q6 7 15 4"/></g></g>`;

const VONG = (() => {
  let s = '<circle cx="150" cy="166" r="146"/><circle cx="150" cy="166" r="136"/>';
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const r = i % 9 ? 141 : 131;
    s += `<path d="M${(150 + Math.cos(a) * r).toFixed(1)} ${(166 + Math.sin(a) * r).toFixed(1)}L${(150 + Math.cos(a) * 146).toFixed(1)} ${(166 + Math.sin(a) * 146).toFixed(1)}"/>`;
  }
  return `<g class="km-vong">${s}</g>`;
})();

const duong = (ds: Diem[]) => ds.map(([x, y], i) => (i ? 'L' : 'M') + x + ' ' + y).join('');

function machSvg(m: PathId, sang: boolean, ben: boolean): string {
  const k = KINH_MACH[m];
  const dai = k.dai.map(([, x, y]): Diem => (ben ? doi([x, y]) : [x, y]));
  const mo = khieuTong(m);
  const co = build.path.includes(m);
  let s = `<path class="nen" d="${duong(dai)}"/>`;
  if (!co) {
    return `<g class="km-mach" style="--c:${k.c}">${s}</g>`;
  }
  const xong = Math.min(mo, dai.length);
  // nhánh đã thông sáng lên tới đúng huyệt nhỏ đang luyện
  const du = xong < dai.length ? (prog.mach[m] % HUYET_MOI_KINH) / HUYET_MOI_KINH : 0;
  const tu: Diem = xong ? dai[xong - 1] : [dai[0][0], dai[0][1] + 13];
  const toi = dai[Math.min(xong, dai.length - 1)];
  const mut: Diem = [tu[0] + (toi[0] - tu[0]) * du, tu[1] + (toi[1] - tu[1]) * du];
  const sangDs = [...dai.slice(0, xong), ...(du ? [mut] : [])];
  if (sangDs.length > 1 || du) {
    s += `<path class="thong" d="${duong(xong ? sangDs : [tu, mut])}"/>`;
  }
  if (sang) {
    dai.forEach(([x, y], i) => {
      const cls = i < mo ? 'mo' : i == mo ? 'ke' : 'tat';
      s += `<g class="km-huyet ${cls}"><title>${esc(tenDai(m, i))}</title><circle class="quang" cx="${x}" cy="${y}" r="9"/><circle class="nhan" cx="${x}" cy="${y}" r="${i == mo ? 5 : 4}"/></g>`;
    });
    if (xong < dai.length) {
      for (let j = 1; j < HUYET_MOI_KINH; j++) {
        const q = j / HUYET_MOI_KINH;
        s += `<circle class="nho${j <= prog.mach[m] % HUYET_MOI_KINH ? ' mo' : ''}" cx="${(tu[0] + (toi[0] - tu[0]) * q).toFixed(1)}" cy="${(tu[1] + (toi[1] - tu[1]) * q).toFixed(1)}" r="1.3"/>`;
      }
      if (!ben) {
        const phai = toi[0] < 175;
        s += `<text x="${phai ? toi[0] + 14 : toi[0] - 14}" y="${toi[1] + 4}" text-anchor="${phai ? 'start' : 'end'}">${esc(tenDai(m, mo))}</text>`;
      }
    }
  }
  return `<g class="km-mach${sang ? ' sang' : ''}" style="--c:${k.c}">${s}</g>`;
}

function doHinh(): string {
  const thuTu = [...MACH.filter((m) => m != xem), xem];
  const mach = thuTu.map((m) => (KINH_MACH[m].doi ? machSvg(m, m == xem, true) : '') + machSvg(m, m == xem, false)).join('');
  const luyen = refiningPath() == xem ? ' dang' : '';
  return `<svg class="km-do${luyen}" viewBox="-4 14 308 306" role="img" aria-label="${esc(
    `${KINH_MACH[xem].n}: đã thông ${khieuTong(xem)} đại huyệt`,
  )}" style="--c:${KINH_MACH[xem].c}"><defs><radialGradient id="kmDem" cx="50%" cy="56%" r="58%"><stop offset="0" stop-color="${KINH_MACH[xem].c}" stop-opacity=".34"/><stop offset=".55" stop-color="${KINH_MACH[xem].c}" stop-opacity=".07"/><stop offset="1" stop-color="${KINH_MACH[xem].c}" stop-opacity="0"/></radialGradient><radialGradient id="kmAo" cx="50%" cy="72%" r="75%"><stop offset="0" stop-color="#3b2f63"/><stop offset=".5" stop-color="#221a3e"/><stop offset="1" stop-color="#130e24"/></radialGradient><radialGradient id="kmDan"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".25" stop-color="${KINH_MACH[xem].c}" stop-opacity=".6"/><stop offset="1" stop-color="${KINH_MACH[xem].c}" stop-opacity="0"/></radialGradient></defs><circle cx="150" cy="166" r="150" fill="url(#kmDem)"/>${VONG}${NGUOI}<circle class="km-dan" cx="150" cy="262" r="24" fill="url(#kmDan)"/>${mach}</svg>`;
}

function luyenBox(): string {
  const m = xem;
  if (!build.path.includes(m)) {
    return `<p class="s-trong">Đạo hữu chưa tu mạch ${esc(PATHS[m].n)}.</p>`;
  }
  const mon = ITEM_NAMES[MACH_ITEM[m]];
  const co = itemCount(MACH_ITEM[m]);
  const can = refineCost();
  const tran = machTotal() >= machCap();
  const dai = sapXung(m);
  const ti = Math.round(xungTi(m) * 100);
  const luyen = refiningPath() !== null;
  const nut = luyen
    ? '<button type="button" class="s-nut son" disabled>Đang vận khí</button>'
    : tran
      ? '<button type="button" class="s-nut" disabled>Chạm trần kỳ này</button>'
      : co < can
        ? `<button type="button" class="s-nut" disabled>Thiếu ${esc(mon.toLowerCase())}</button>`
        : !isMeditating()
          ? '<button type="button" class="s-nut son" data-do="thien">Ngồi thiền để luyện</button>'
          : `<button type="button" class="s-nut son" data-do="luyen">${dai ? `Xung huyệt ${ti}%` : 'Thông huyệt'}</button>`;
  const ghi = tran
    ? `Ba mạch đã đủ ${vnd(machCap())} tầng của kỳ này, lên kỳ để luyện tiếp.`
    : dai
      ? ti < 100
        ? `Hỏng thì mất nguyên liệu và ${Math.round(XUNG.mau * 100)}% sinh lực, lần sau thêm ${Math.round(XUNG.them * 100)}% cơ hội.`
        : 'Đại huyệt đã sẵn sàng, xung là thông.'
      : 'Huyệt nhỏ luôn thông. Thông đại huyệt được một khiếu.';
  return `<div class="km-luyen${dai && !tran ? ' dai' : ''}"><div class="km-ke"><small>Tầng ${prog.mach[m] + 1}</small><b>${esc(tenHuyet(m, prog.mach[m] + 1))}</b><p>${ghi}</p></div><div class="km-gia"><span class="${co < can ? 'thieu' : ''}">${esc(mon)} <b>${vnd(co)}/${vnd(can)}</b></span>${nut}</div></div>`;
}

function left(): string {
  const the = MACH.map((m) => {
    const co = build.path.includes(m);
    return `<button type="button" class="s-nut km-the${m == xem ? ' on' : ''}${co && khieuCon(m) ? ' cham' : ''}" data-do="mach" data-arg="${m}" aria-pressed="${m == xem}" style="--c:${KINH_MACH[m].c}"><span>${esc(PATHS[m].n)}</span><small>${co ? `${prog.mach[m]} tầng` : 'chưa tu'}</small></button>`;
  }).join('');
  return `<div class="km-hang">${the}</div><div class="km-khung">${doHinh()}</div>${luyenBox()}`;
}

function nut(id: ThienPhuId): string {
  const d = tpDef(id);
  const co = coTp(id);
  const mo = !tpVuong(id);
  return `<button type="button" class="km-nut${co ? ' co' : mo ? ' mo' : ''}${chon == id ? ' chon' : ''}${d.b == 4 ? ' dinh' : ''}" data-do="xem" data-arg="${id}" aria-pressed="${chon == id}" aria-label="${esc(d.n)}"><span class="km-ic">${art(d.ic, 1)}</span><small>${esc(d.n)}</small></button>`;
}

const cau = (id: ThienPhuId): string => {
  const d = tpDef(id);
  const v = d.v ?? 0;
  const so = id == 'nhiep2' ? String(v).replace('.', ',') : `${Math.round(v * 100)}%`;
  return d.d.replace('{v}', so);
};

function right(): string {
  const ds = NHANH_IDS.filter((n) => NHANH[n].m == xem);
  if (!chon || tpMach(chon) != xem) {
    chon = THIEN_PHU_IDS.find((id) => tpMach(id) == xem && !tpVuong(id)) ?? THIEN_PHU_IDS.find((id) => tpMach(id) == xem)!;
  }
  const cot = ds
    .map((n) => {
      const ids = THIEN_PHU_IDS.filter((id) => tpDef(id).nh == n);
      const so = ids.filter(coTp).length;
      return `<div class="km-nhanh"><b>${esc(NHANH[n].n)}</b><small>${esc(NHANH[n].d)}</small><div class="km-cay" data-so="${so}">${ids.map(nut).join('')}</div></div>`;
    })
    .join('');
  const d = tpDef(chon);
  const vuong = tpVuong(chon);
  const con = build.path.includes(xem) ? khieuCon(xem) : 0;
  const daHoc = THIEN_PHU_IDS.some((id) => tpMach(id) == xem && coTp(id));
  const duTien = prog.coin >= tayGia();
  const tay = daHoc
    ? `<button type="button" class="s-nut${hoiTay ? ' son' : ''}" data-do="tay"${duTien ? '' : ' disabled'}>${hoiTay ? 'Chắc chắn tẩy' : 'Tẩy khiếu'} ${tien(tayGia())}</button>`
    : '';
  return `<h3>Thiên phú ${esc(KINH_MACH[xem].n)}<small class="km-khieu${con ? ' con' : ''}">${con ? `${con} khiếu chưa dùng` : `${khieuTong(xem)} khiếu`}</small></h3><div class="s-cuon km-nhanhs" data-cuon="km" style="--c:${KINH_MACH[xem].c}">${cot}</div><div class="km-ta" style="--c:${KINH_MACH[xem].c}"><span class="km-ic to">${art(d.ic, 1)}</span><div><b>${esc(d.n)}</b><small>${esc(NHANH[d.nh].n)} · bậc ${d.b}/4</small><p>${esc(cau(chon))}</p></div></div><div class="s-day km-day">${tay}<button type="button" class="s-nut son" data-do="hoc"${vuong ? ' disabled' : ''}>${esc(vuong || 'Khai khiếu')}</button></div>`;
}

export const kinhMachPage: BookPage = {
  tab: 'Kinh mạch',
  title: 'Kinh mạch đồ',
  sig: () => [xem, chon, hoiTay, prog.mach, prog.km, prog.items, prog.coin, machCap(), isMeditating(), refiningPath()],
  left,
  right,
  tip: () => null,
  open() {
    if (!build.path.includes(xem)) {
      xem = build.path[0];
    }
    xem = build.path.find((m) => khieuCon(m) > 0) ?? xem;
    hoiTay = false;
  },
  act(name, arg) {
    if (name != 'tay') {
      hoiTay = false;
    }
    if (name == 'mach') {
      xem = arg as PathId;
    } else if (name == 'xem') {
      chon = arg as ThienPhuId;
    } else if (name == 'luyen') {
      requestRefine(xem);
    } else if (name == 'thien') {
      toggleThien();
    } else if (name == 'hoc' && chon) {
      hocTp(chon);
    } else if (name == 'tay') {
      if (hoiTay) {
        tayTp(xem);
      }
      hoiTay = !hoiTay;
    } else if (name == 've') {
      openBook('nv');
    }
  },
};
