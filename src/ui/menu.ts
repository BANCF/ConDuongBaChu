// Màn tạo nhân vật.
import { IMAGES } from '../assets';
import { STAGE_X, STAGE_Y } from '../core/constants';
import { askDemo } from '../core/demo';
import { $ } from '../core/env';
import { spawnFoe } from '../core/foes';
import { rootAt, skillElement, skillsOf } from '../core/rules';
import { build, game, newGame, setRunning, startMode } from '../core/state';
import { buildMap, world } from '../core/world';
import { ORIGINS, PATHS } from '../data/builds';
import { ELEMENTS, ELEMENT_TITLE, REACTIONS } from '../data/elements';
import { HEAVY_ICON, WEAPON_ICON } from '../data/icons';
import { REGIONS } from '../data/regions';
import { SKILLS } from '../data/skills';
import { FINISHER_TEXT, HEAVY_TEXT, SEAL_INFO, WEAPONS, WEAPON_TITLE } from '../data/weapons';
import { resize, showRegion } from '../render/view';
import { setText } from './hud';
import { cropArt, makeIcon, skillIcon } from './icons';

export const optionButton = (k: string, v: string, on: boolean, h: string, c = '') =>
  `<button class="op ${c}" id="o-${k}-${v}" data-k="${k}" data-v="${v}" aria-pressed="${on}">${h}</button>`;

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

export const originFace = (v) => (thumbCache[v] ??= cropArt(40, 44, (g, at) => at(`h/kiem/${v}/0/0`, 20, 86, 2)));

export function renderMenu() {
  const each = (id: string, O: any, k: string, f: (o: any, v: any) => string, c?: string) =>
    ($(id).innerHTML = Object.entries(O)
      .map(([v, o]) => optionButton(k, v, Array.isArray(build[k]) ? build[k].includes(v) : build[k] == v, f(o, v), c))
      .join(''));
  each('#regs', REGIONS, 'reg', (o, v) => `<img src="${regionThumb(v)}" alt=""><div>${titleAndDesc(o.n, o.d)}</div>`, 'pic');
  each('#orgs', ORIGINS, 'org', (o, v) => `<img src="${originFace(v)}" alt=""><div>${titleAndDesc(o.n, o.d)}</div>`, 'pic');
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
  each(
    '#weps',
    WEAPONS,
    'wp',
    (o, v) => {
      const i = build.wp.indexOf(v);
      return `<img src="${makeIcon(WEAPON_ICON[v], null)}" alt=""><div><b>${o.n}</b><span>${o.t}. ${o.d}</span>${i >= 0 ? ` <em>Món ${i + 1}</em>` : ''}</div>`;
    },
    'pic',
  );
  const row = (id, at, ic, tag, n, d) =>
    `<button class="k" id="${id}" ${at}><img src="${ic}" alt=""><div><em>${tag}</em><b>${n}</b><br>${d}</div></button>`;
  const hx = (e) => (e ? ` Hệ ${ELEMENTS[e].n}.` : '');
  $('#hop').innerHTML =
    build.wp
      .map((w, i) => {
        const e0 = rootAt(0);
        const e1 = rootAt(1);
        const e2 = rootAt(2);
        const D = (k) => `data-n="${k}" data-w="${i}"`;
        return (
          `<div class="wh"><img src="${makeIcon(WEAPON_ICON[w], e0)}" alt=""><div><h3>${WEAPONS[w].n}</h3><p><b>${SEAL_INFO[w].n}.</b> ${SEAL_INFO[w].d}</p></div></div>` +
          row(
            `h-${i}-combo`,
            D('combo'),
            makeIcon(WEAPON_ICON[w], e0),
            'Đòn kết',
            ELEMENT_TITLE[e0] + ' ' + WEAPON_TITLE[w],
            FINISHER_TEXT[e0][w] + ` Thêm 1 ${SEAL_INFO[w].n.toLowerCase()}.` + hx(e0),
          ) +
          row(
            `h-${i}-heavy`,
            D('heavy'),
            makeIcon(HEAVY_ICON[w][0], e1, HEAVY_ICON[w][1], HEAVY_ICON[w][2]),
            'Trọng kích',
            ELEMENT_TITLE[e1] + ' ' + HEAVY_TEXT[w][0].toLowerCase(),
            HEAVY_TEXT[w][1] + hx(e1),
          ) +
          skillsOf(w)
            .slice(0, -1)
            .map((k, j, A) =>
              row(
                `h-${i}-${k}`,
                D(k),
                skillIcon(k, skillElement(k)),
                j == 0 ? '1. Khởi' : j == A.length - 1 ? `${j + 1}. Hợp` : `${j + 1}. Nối, ${PATHS[k.split('_')[1]].n}`,
                SKILLS[k].n,
                SKILLS[k].d + hx(skillElement(k)),
              ),
            )
            .join('')
        );
      })
      .join('') +
    `<div class="wh"><div><h3>${ORIGINS[build.org].n}</h3></div></div>` +
    row(
      'h-org',
      `data-n="${ORIGINS[build.org].sk}" data-w="0"`,
      skillIcon(ORIGINS[build.org].sk, null),
      build.path.length + 3 + '. Xuất thân',
      SKILLS[ORIGINS[build.org].sk].n,
      SKILLS[ORIGINS[build.org].sk].d,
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
  setText($('#who'), ORIGINS[build.org].n + ', ' + build.path.map((p) => PATHS[p].n).join(' và '));
}

export function setMenuSlotLabel(slot: number) {
  const el = $('#slotTag');
  if (el) {
    setText(el, `Ô lưu ${slot}`);
  }
}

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
  spawnFoe('coc', STAGE_X + 56, STAGE_Y + 1);
  spawnFoe('coc', STAGE_X + 92, STAGE_Y - 18);
  setRunning(true);
  showRegion();
  resize();
}

export interface MenuCallbacks {
  onBuildChange?: () => void;
  onSwitchSlot?: () => void;
  onStartWorld?: () => void;
}

export function initMenu(callbacks?: MenuCallbacks) {
  $('#list').addEventListener('click', (e) => {
    const kb = e.target.closest('.k');
    if (kb) {
      askDemo({
        k: kb.dataset.n,
        w: +kb.dataset.w,
      });
      return;
    }
    const b = e.target.closest('.op');
    if (!b) {
      return;
    }
    const { k, v } = b.dataset;
    if (Array.isArray(build[k])) {
      const a = [...build[k]];
      const i = a.indexOf(v);
      if (k == 'wp') {
        if (i < 0) {
          build.wp = [a[1], v];
        }
      } else if (i >= 0) {
        if (a.length > 1) {
          a.splice(i, 1);
          build[k] = a;
        }
      } else {
        if (a.length >= 3) {
          a.shift();
        }
        a.push(v);
        build[k] = a;
      }
    } else {
      build[k] = v;
    }
    const t = $('#list').scrollTop;
    renderMenu();
    openStage();
    if (k == 'wp') {
      game.dt = build.wp.indexOf(v) == 1 ? 4.2 : 0;
    }
    $('#list').scrollTop = t;
    $('#' + b.id)?.focus({
      preventScroll: true,
    });
    callbacks?.onBuildChange?.();
  });
  $('#bSlots').onclick = () => callbacks?.onSwitchSlot?.();
  $('#bTrain').onclick = () => startMode('train');
  $('#bFight').onclick = () => {
    if (build.reg === 'tuyet') {
      if (callbacks?.onStartWorld) {
        callbacks.onStartWorld();
      } else {
        startMode('world');
      }
    } else {
      startMode('fight');
    }
  };
  $('#bCred').onclick = () => $('#cred').showModal();
}
