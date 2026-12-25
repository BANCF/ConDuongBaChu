// Màn tạo nhân vật: đạo hiệu, đại lục, xuất thân, đại đạo, linh căn. Tạo xong thì không đổi được.
import { IMAGES } from '../assets';
import { STAGE_X, STAGE_Y } from '../core/constants';
import { $ } from '../core/env';
import { on } from '../core/events';
import { spawnFoe } from '../core/foes';
import { build, game, newGame, setRunning } from '../core/state';
import { buildMap, world } from '../core/world';
import { ORIGINS, PATHS } from '../data/builds';
import { ELEMENTS, REACTIONS } from '../data/elements';
import { BEASTS, BODIES, ORIGIN_CLOTH } from '../data/ngoai-hinh';
import { REGIONS } from '../data/regions';
import { TEN_GOI_Y } from '../data/ten-goi-y';
import { turnShow } from '../render/hero-pose';
import { resize, showRegion } from '../render/view';
import type { NameResult } from '../save/name';
import { faceOf, followOrigin, pickLook, randomLook, renderLook, resetLook, showBeast } from './chon-ngoai-hinh';
import { openConfirmDialog } from './dialog';
import { setText } from './hud';
import { cropArt, makeIcon } from './icons';

export const optionButton = (k: string, v: string, on: boolean, h: string, c = '', off = false) =>
  `<button type="button" class="op ${c}" id="o-${k}-${v}" data-k="${k}" data-v="${v}" aria-pressed="${on}"${off ? ' disabled' : ''}>${h}</button>`;

export const titleAndDesc = (n, d) => `<b>${n}</b><span>${d}</span>`;

const thumbCache: Record<string, string> = {};

export const regionThumb = (v) =>
  (thumbCache[v] ??= cropArt(64, 44, (g, at) => {
    g.drawImage(IMAGES[v], 560, 420, 64, 44, 0, 0, 64, 44);
    const t = REGIONS[v].tree[0];
    at('p/' + t, 14, 50, 1);
    at('p/' + t, 56, 44, 1);
    at('p/' + REGIONS[v].deco[2], 36, 42, 1);
  }));

const listNames = (ids: string[], dict: Record<string, { n: string }>) => ids.map((v) => dict[v].n).join(', ');

export function renderMenu() {
  const each = (id: string, O: any, k: string, f: (o: any, v: any) => string, c?: string, off?: (o: any) => boolean) =>
    ($(id).innerHTML = Object.entries(O)
      .map(([v, o]) => optionButton(k, v, Array.isArray(build[k]) ? build[k].includes(v) : build[k] == v, f(o, v), c, off?.(o)))
      .join(''));
  each(
    '#regs',
    Object.fromEntries(Object.entries(REGIONS).filter(([, r]) => !r.hoang)),
    'reg',
    (o, v) => `<img src="${regionThumb(v)}" alt=""><div>${titleAndDesc(o.dl, o.dlD)}${o.mo ? '' : '<em>Sắp mở</em>'}</div>`,
    'pic',
    (o) => !o.mo,
  );
  each(
    '#orgs',
    ORIGINS,
    'org',
    (o, v) => `<img src="${faceOf({ ...build.look, cloth: ORIGIN_CLOTH[v] })}" alt=""><div>${titleAndDesc(o.n, o.d)}</div>`,
    'pic',
  );
  renderLook();
  each('#paths', PATHS, 'path', (o) => titleAndDesc(o.n, o.d));
  each(
    '#roots',
    ELEMENTS,
    'root',
    (o, v) => {
      const i = build.root.indexOf(v);
      return `<img src="${makeIcon('bu/E/1', v, 0.5, -0.7)}" alt="">${o.n}${i >= 0 ? `<em>${i + 1}</em>` : ''}`;
    },
    'el',
  );
  const r = [];
  for (let i = 0; i < build.root.length; i++) {
    for (let j = i + 1; j < build.root.length; j++) {
      const q = REACTIONS[[build.root[i], build.root[j]].sort().join('+')];
      if (q) {
        r.push(`<li><b>${ELEMENTS[build.root[i]].n} + ${ELEMENTS[build.root[j]].n}: ${q[0]}</b>, ${q[1]}.</li>`);
      }
    }
  }
  $('#rx').innerHTML =
    r.join('') ||
    (build.root.length > 1
      ? '<li>Các linh căn này chưa có phản ứng khi ghép. Thử Hỏa với Lôi, hoặc Băng với Thủy.</li>'
      : '<li>Đơn linh căn không kích phản ứng. Thêm một linh căn nữa để ghép.</li>');
  setText($('#who'), `${BODIES[build.look.body].n}, ${ORIGINS[build.org].n}, ${build.path.map((p) => PATHS[p].n).join(' và ')}`);
}

// tranh nhân vật tải xong sau khi màn này đã dựng thì vẽ lại các ảnh nhỏ
on('hinhNet', () => ($('#make') as HTMLElement | null)?.hidden === false && renderMenu());

export function setMenuWriteError(hasError: boolean) {
  const el = $('#makeWarn');
  if (el) {
    el.hidden = !hasError;
  }
}

export function openStage() {
  newGame('menu');
  buildMap();
  world.obs = null;
  spawnFoe('coc', STAGE_X + 40, STAGE_Y + 1);
  setRunning(true);
  showRegion();
  resize();
}

function showNameError(text: string) {
  const err = $('#nameErr') as HTMLElement;
  const input = $('#nameInput') as HTMLInputElement;
  err.textContent = text;
  err.hidden = !text;
  input.setAttribute('aria-invalid', String(!!text));
}

/** Mở màn tạo với ô tên trống. Lựa chọn nằm trong build, chưa ghi gì vào bản lưu. */
export function openMaking() {
  ($('#nameInput') as HTMLInputElement).value = '';
  showNameError('');
  resetLook();
  $('#make').hidden = false;
  renderMenu();
  openStage();
  $('#list').scrollTop = 0;
  // màn cảm ứng: không tự bật bàn phím ảo che mất nửa màn hình
  if (!matchMedia('(pointer:coarse)').matches) {
    $('#nameInput').focus();
  }
}

export interface MenuCallbacks {
  onBack: () => void;
  checkName: (raw: string) => NameResult;
  /** Trả về câu báo lỗi thì ở lại màn tạo, null là đã vào game */
  onCreate: (name: string) => Promise<string | null>;
}

export function initMenu(callbacks: MenuCallbacks) {
  const nameInput = $('#nameInput') as HTMLInputElement;
  const createBtn = $('#bCreate') as HTMLButtonElement;
  const createLabel = createBtn.textContent;

  const complain = (text: string) => {
    showNameError(text);
    nameInput.focus();
    nameInput.scrollIntoView({ block: 'center' });
  };

  /** Có tài khoản thì máy chủ giữ đạo hiệu, phải chờ trả lời: khóa nút, xong mới mở lại */
  const create = async (name: string) => {
    const locked = [createBtn, $('#bBack') as HTMLButtonElement, nameInput];
    locked.forEach((b) => (b.disabled = true));
    createBtn.textContent = 'Đang giữ đạo hiệu…';
    const bad = await callbacks.onCreate(name).finally(() => {
      locked.forEach((b) => (b.disabled = false));
      createBtn.textContent = createLabel;
    });
    if (bad) {
      complain(bad);
    }
  };

  const askCreate = () => {
    if (createBtn.disabled) {
      return;
    }
    const res = callbacks.checkName(nameInput.value);
    if (res.ok === false) {
      complain(res.error);
      return;
    }
    showNameError('');
    openConfirmDialog(
      `Tạo ${res.name}?`,
      `${REGIONS[build.reg].dl}\n` +
        `Dáng: ${BODIES[build.look.body].n} (${build.look.sex == 'nam' ? 'nam' : 'nữ'})\n` +
        `Xuất thân: ${ORIGINS[build.org].n}${build.beast ? `, ${BEASTS[build.beast].n}` : ''}\n` +
        `Đại đạo: ${listNames(build.path, PATHS)}\n` +
        `Linh căn: ${listNames(build.root, ELEMENTS)}\n\n` +
        'Tạo xong thì không đổi được tên, dáng người và căn cơ nữa.',
      'Tạo nhân vật',
      'Xem lại',
      () => void create(res.name),
      () => createBtn.focus(),
    );
  };

  // chưa nghĩ ra tên thì bấm lấy một tên, bấm nữa thì tên khác; không trùng người trong truyện hay nhân vật đã có
  ($('#bTenGoi') as HTMLButtonElement).onclick = () => {
    const ok = TEN_GOI_Y.filter((n) => n != nameInput.value && callbacks.checkName(n).ok);
    if (ok.length) {
      nameInput.value = ok[Math.floor(Math.random() * ok.length)];
      showNameError('');
    }
  };
  nameInput.oninput = () => showNameError('');
  nameInput.onkeydown = (e) => {
    if (e.key === 'Enter' && !e.isComposing) {
      e.preventDefault();
      askCreate();
    }
  };
  $('#list').addEventListener('click', (e) => {
    const b = e.target.closest('[data-k]');
    if (!b || b.disabled) {
      return;
    }
    const { k, v } = b.dataset;
    if (pickLook(k, v)) {
      // đã đổi ngoại hình
    } else if (k == 'ngau') {
      randomLook();
    } else if (Array.isArray(build[k])) {
      const a = [...build[k]];
      const i = a.indexOf(v);
      if (i >= 0) {
        if (a.length > 1) {
          a.splice(i, 1);
        }
      } else {
        if (a.length >= 3) {
          a.shift();
        }
        a.push(v);
      }
      build[k] = a;
    } else {
      build[k] = v;
      followOrigin();
    }
    const t = $('#list').scrollTop;
    renderMenu();
    if (k != 'hair' && k != 'cloth' && k != 'skin' && k != 'body' && k != 'sex' && k != 'ngau') {
      openStage();
      if (k == 'org' || k == 'beast') {
        showBeast();
      }
    }
    $('#list').scrollTop = t;
    $('#' + b.id)?.focus({
      preventScroll: true,
    });
  });
  $('#stage').onclick = () => game?.mode == 'menu' && turnShow();
  $('#bBack').onclick = () => callbacks.onBack();
  createBtn.onclick = askCreate;
  $('#bCred').onclick = () => $('#cred').showModal();
}
