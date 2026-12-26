// Cảnh rèn ở trang Cường hóa (T82, docs/90): lò lửa, đe, búa lớn, món nằm trên đe. Một hình SVG vẽ bằng nét, chuyển động nằm ở styles/cuong-hoa.css.
import { gradeColor } from '../core/pham-cap';
import { renTier } from '../core/trang-bi';
import { REN_HAO } from '../data/trang-bi';
import { cutIcon } from './sach-ve';

/** cho: đang bày món; bua: búa đang nện; các chữ còn lại là kết quả của lần đập vừa xong */
export type CanhRen = 'cho' | 'bua' | 'len' | 'giu' | 'tut' | 'vo';
export interface MonTrenDe {
  ic: string;
  g: number;
  r: number;
}

/** Ô đặt món trên khung 460 x 190 */
const O = { x: 187, y: 20, s: 96 };
/** Tám mảnh khi vỡ: đa giác trên ô 0..100, hướng bay, góc xoay */
const MANH: [string, number, number, number][] = [
  ['0,0 46,0 52,44', -96, 132, -150],
  ['46,0 100,0 52,44', 74, 136, 130],
  ['100,0 100,52 52,44', 128, 112, 210],
  ['100,52 100,100 60,56', 96, 84, -120],
  ['100,100 48,100 60,56', 44, 60, 160],
  ['48,100 0,100 40,60', -58, 62, -190],
  ['0,100 0,46 40,60', -112, 92, 140],
  ['0,46 0,0 52,44 60,56 40,60', -30, 112, -80],
];

const NEN = `<defs><linearGradient id="drTuong" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b1d26"/><stop offset="1" stop-color="#130c14"/></linearGradient><radialGradient id="drLo"><stop offset="0" stop-color="#ffb24a" stop-opacity=".95"/><stop offset=".45" stop-color="#ff6a1e" stop-opacity=".45"/><stop offset="1" stop-color="#ff4a10" stop-opacity="0"/></radialGradient><linearGradient id="drSat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#aab3c2"/><stop offset=".16" stop-color="#6c7484"/><stop offset="1" stop-color="#272b35"/></linearGradient><linearGradient id="drGo" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4a2c18"/><stop offset=".45" stop-color="#7d4f2a"/><stop offset="1" stop-color="#3a2112"/></linearGradient><linearGradient id="drCan" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b87d45"/><stop offset="1" stop-color="#5b3216"/></linearGradient><linearGradient id="drBua" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d5dbe6"/><stop offset=".4" stop-color="#7f8898"/><stop offset="1" stop-color="#363b47"/></linearGradient><radialGradient id="drLoe"><stop offset="0" stop-color="#fffdf0"/><stop offset=".3" stop-color="var(--kq)" stop-opacity=".85"/><stop offset="1" stop-color="var(--kq)" stop-opacity="0"/></radialGradient><radialGradient id="drHao"><stop offset="0" stop-color="var(--h)" stop-opacity=".75"/><stop offset=".5" stop-color="var(--h)" stop-opacity=".24"/><stop offset="1" stop-color="var(--h)" stop-opacity="0"/></radialGradient></defs><rect x="-120" y="-40" width="700" height="240" fill="url(#drTuong)"/><path d="M-120 22H580M-120 58H580M-120 94H580M-120 130H580M-40 -14V22M120 -14V22M260 -14V22M390 -14V22M500 -14V22M-80 22V58M170 22V58M330 22V58M450 22V58M-20 58V94M140 58V94M280 58V94M410 58V94M530 58V94M-80 94V130M180 94V130M340 94V130M460 94V130" stroke="#0007" stroke-width="1.4" fill="none"/><path d="M-120 166H580V240H-120Z" fill="#0e090f"/><path d="M-120 166H580" stroke="#5a4030" stroke-width="1.2"/><g><path d="M6 168V84C6 42 34 20 68 20S130 42 130 84V168Z" fill="#3a2a2c" stroke="#120a0c" stroke-width="2"/><path d="M6 84C6 42 34 20 68 20S130 42 130 84" fill="none" stroke="#5e4644" stroke-width="7"/><path d="M12 62L24 68M26 40L36 49M48 26L53 38M88 26L83 38M110 40L100 49M124 62L112 68" stroke="#120a0c" stroke-width="2"/><path d="M26 168V92C26 62 44 46 68 46S110 62 110 92V168Z" fill="#1a0a08"/><g class="dr-lua"><path d="M34 166C28 138 44 132 46 108C58 122 56 98 68 74C76 100 88 104 86 122C94 116 96 108 96 100C110 126 108 148 102 166Z" fill="#e5481a"/><path d="M44 166C40 144 54 142 56 122C64 132 64 112 70 96C76 118 84 122 82 138C88 134 90 130 90 126C98 144 94 156 92 166Z" fill="#ff9428"/><path d="M54 166C52 150 62 148 64 134C70 142 70 130 72 122C80 140 84 152 80 166Z" fill="#ffe08a"/></g><path d="M22 168C30 156 40 160 46 155C56 160 62 152 70 157C80 151 86 160 94 155C104 158 110 162 114 168Z" fill="#2a1512" stroke="#ff7a2c" stroke-width="1"/><circle class="dr-am" cx="68" cy="116" r="120" fill="url(#drLo)"/></g><g stroke="#0b0709" stroke-width="1.5"><path d="M352 28H446" stroke="#6b4a2c" stroke-width="6"/><path d="M366 30V92L359 104M366 92L373 104" stroke="#7b8494" stroke-width="3.4" fill="none"/><path d="M396 30V66M388 66H404V84L396 116L388 84Z" fill="#59606e"/><path d="M426 30V78" stroke="#8a5a30" stroke-width="4.4"/><path d="M412 78H440V94H412Z" fill="#59606e"/></g><path d="M176 172L182 142H288L294 172C294 180 176 180 176 172Z" fill="url(#drGo)" stroke="#170c06" stroke-width="1.6"/><path d="M180 152H291" stroke="#1d1a1f" stroke-width="5"/><path d="M180 151H291" stroke="#8b8f9b" stroke-width="1.2"/><path d="M130 112C146 109 160 107 172 107H306V119C306 125 292 128 280 129C268 130 266 138 272 145H200C206 138 204 130 192 128C166 125 142 122 130 112Z" fill="url(#drSat)" stroke="#12141a" stroke-width="1.8"/><path d="M136 111.500C150 109 160 108 172 108H305" stroke="#e9eef6" stroke-width="1.6" fill="none"/>`;

const BUA = `<g class="dr-bua"><path d="M-118 -5H0C7 -5 7 6 0 6H-118Z" fill="url(#drCan)" stroke="#1b0e06" stroke-width="1.5"/><path d="M-34 -5L-28 6M-25 -5L-19 6M-16 -5L-10 6M-7 -5L-1 6" stroke="#2c1608" stroke-width="2.2"/><path d="M-138 -30L-134 -35H-98L-94 -30V29L-98 34H-134L-138 29Z" fill="url(#drBua)" stroke="#14161c" stroke-width="1.8"/><path d="M-138 -19H-94M-138 18H-94" stroke="#e0a94a" stroke-width="4"/><path d="M-131 -12L-131 12" stroke="#fff9" stroke-width="2.4" stroke-linecap="round"/></g>`;

/** Ba chùm tia lửa, mỗi chùm bung ra đúng một nhát búa */
function tia(nhanh: boolean): string {
  let s = '';
  for (let b = nhanh ? 2 : 0; b < 3; b++) {
    let t = '';
    const n = b == 2 ? 13 : 8;
    for (let k = 0; k < n; k++) {
      const a = Math.PI * (1.04 + (0.92 * k) / (n - 1));
      const r = (b == 2 ? 92 : 62) * (0.72 + 0.28 * ((k * 7) % 5) * 0.25);
      t += `<g transform="rotate(${((a * 180) / Math.PI).toFixed(0)})"><path class="tia" style="--r:${r.toFixed(0)}px" d="M4 0L22 -1.300L26 0L22 1.300Z"/></g>`;
    }
    s += `<g class="dr-tia n${b}" transform="translate(236 102)">${t}</g>`;
  }
  return s;
}

const anh = (src: string, them = '') =>
  `<image href="${src}" x="${O.x}" y="${O.y}" width="${O.s}" height="${O.s}"${src.includes('#') ? '' : ' class="diem"'}${them}/>`;

export function canhRen(m: MonTrenDe, tt: CanhRen, nhanh = false): string {
  const src = cutIcon(m.ic);
  const tier = renTier(m.r);
  const hao = tier ? REN_HAO[tier - 1].c : gradeColor(m.g);
  const kq = { len: '#ffd458', giu: '#8fd8ff', tut: '#e69244', vo: '#ff5a3c', cho: '#ffd458', bua: '#ffd458' }[tt];
  const [cx, cy] = [O.x + O.s / 2, O.y + O.s / 2];
  let mon = `<ellipse class="dr-hao" cx="${cx}" cy="${cy + 8}" rx="${74 + tier * 7}" ry="${58 + tier * 5}" fill="url(#drHao)" opacity="${0.45 + tier * 0.13}"/><g class="dr-mon">${anh(src)}</g>`;
  let truoc = '';
  if (tt == 'vo') {
    const s = O.s / 100;
    mon = MANH.map(
      ([d, x, y, r], k) =>
        `<clipPath id="drM${k}"><polygon transform="translate(${O.x} ${O.y}) scale(${s})" points="${d}"/></clipPath><g class="dr-manh" style="--x:${x}px;--y:${y}px;--r:${r}deg">${anh(src, ` clip-path="url(#drM${k})"`)}</g>`,
    ).join('');
    truoc = `<g class="dr-khoi" fill="#1c1418"><circle cx="${cx - 24}" cy="${cy + 26}" r="26"/><circle cx="${cx + 22}" cy="${cy + 22}" r="30"/><circle cx="${cx}" cy="${cy}" r="28"/></g>`;
  }
  if (tt == 'bua') {
    truoc = tia(nhanh) + `<g transform="translate(362 74)">${BUA}</g>`;
  } else if (tt != 'cho') {
    const tiaSang = Array.from({ length: 12 }, (_, k) => `<path d="M0 0L-5 -104L5 -104Z" transform="rotate(${k * 30})"/>`).join(
      '',
    );
    truoc =
      (tt == 'len' ? `<g transform="translate(${cx} ${cy})"><g class="dr-nan" fill="#ffe9a0">${tiaSang}</g></g>` : '') +
      truoc +
      `<circle class="dr-loe" cx="${cx}" cy="${cy}" r="112" fill="url(#drLoe)"/>` +
      (tt == 'giu'
        ? `<circle class="dr-khien" cx="${cx}" cy="${cy}" r="62" fill="#8fd8ff22" stroke="#c9efff" stroke-width="2.500"/>`
        : '');
  }
  return `<svg class="dr ${tt}${nhanh ? ' nhanh' : ''}" viewBox="0 0 460 190" preserveAspectRatio="xMidYMax slice" aria-hidden="true" style="--h:${hao};--kq:${kq}">${NEN}${mon}${truoc}</svg>`;
}
