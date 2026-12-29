// Thanh máu, linh lực, khí ấn và hàng nút chiêu.
import { anCua, boCam, boPhu, dangCuaO } from '../core/bo-binh';
import { GEAR } from '../data/trang-bi';
import { SEAL_MAX, sealCount } from '../combat/seals';
import { khiLine } from '../core/linh-khi';
import { danDienCap, expNeed, prog } from '../core/progress';
import { secretBossHp, secretStatus } from '../core/bi-canh';
import { thapBossHp, thapStatus } from '../core/thap';
import { kiepStatus } from '../core/thien-kiep';
import { wakeAudio } from '../core/audio';
import { spareHeal } from '../core/dan-duoc';
import { dangCam } from '../core/dang-binh';
import { $ } from '../core/env';
import { foeDisplayName } from '../core/foes';
import { dodgeRoll, drinkPotion, swapWeapon } from '../core/hero-actions';
import { isHoiSinhChan } from '../core/hoi-sinh';
import { heldPads, setHeldPads } from '../core/input';
import { tonChieu } from '../core/linh-luc';
import { clamp } from '../core/math';
import { inSafeZone } from '../core/packs';
import { capNoi, quenNoi } from './noi-nut';
import { castSlots, heldWeapon, rootAt, skillElement, spareWeapon } from '../core/rules';
import { beastKit, beastNeedShort, dodgeCd, isBeastSkill } from '../core/yeu-than';
import { build, game } from '../core/state';
import { currentRegion, world } from '../core/world';
import { COMBOS } from '../data/combos';
import { DANG_BINH } from '../data/dang-binh';
import { ELEMENTS } from '../data/elements';
import { WAVES } from '../data/foes';
import { HEAVY_ICON, WEAPON_ICON } from '../data/icons';
import { REGIONS } from '../data/regions';
import { SKILLS } from '../data/skills';
import { HEAVY_TEXT, WEAPONS } from '../data/weapons';
import type { BeastId, ElementId, BoId } from '../types';
import { heroBeast } from '../core/ngoai-hinh';
import { inChuPhim, keyLabel, opts } from '../core/tuy-chon';
import { bareIcon, oChieu, oSkill } from './icons';
import { skillTip } from './sach-mon';
import { RONG_CUM, choNut, coCum } from './cung-nut';
import { catNhan } from './nhan-nut';
import { hideTip, showTip, tipKey } from './sach-tip';
import { glowUntil, skillCdMul, skillMpMul, skillNeedTier, skillOpen, skillRankInfo } from '../core/vu-ky';
import { drawHudExtras } from './hud-phu';
import { initBangHoiSinh } from './bang-hoi-sinh';
import { minimapOn } from './minimap';
import { hinhNgoc, hinhVongO } from './ngoc';

export let padButtons: any = [];

/** Hình đòn thường lúc hóa hình, theo bản thể */
const BEAST_HIT: Record<BeastId, string> = { ho_ly: 'ho', ho: 'ho', xa: 'ran', ung: 'ung', quy: 'quy' };

let vongO = '';

/** Hình món đang mặc ở ô vũ khí thứ i: dạng binh khí mới thì nút đánh mang đúng hình món ấy (T111) */
const hinhMon = (i: number) => GEAR[prog.gear.eq[i ? 'wp2' : 'wp']!.b].ic;
const tenO = (i: number) => {
  const d = dangCuaO(i);
  return d ? DANG_BINH[d].n : WEAPONS[build.wp[i]].t;
};

export function buildPads() {
  const p = game.p;
  const f = p.form > 0;
  const ks = castSlots();
  const w = heldWeapon();
  const w2 = spareWeapon();
  const b2 = boPhu();
  const dang = dangCam();
  const goc = rootAt(0);
  const L: any[] = [
    [
      'atk',
      'KeyJ',
      f
        ? oChieu(
            'k/don_' + BEAST_HIT[heroBeast()],
            beastKit().doc ? 'y/ran/1' : 'i/claw',
            build.root[0],
            beastKit().doc ? 0 : 1,
            beastKit().doc ? -0.6 : 0,
          )
        : oChieu(
            dang ? hinhMon(p.weaponIdx) : 'k/atk_' + (w == 'tay' ? 'quyen' : w),
            WEAPON_ICON[w == 'tay' ? 'quyen' : w],
            w == 'tay' ? null : goc,
          ),
      f ? beastKit().don : w == 'tay' ? 'Tay không' : dang ? DANG_BINH[dang].n : WEAPONS[w].t,
      goc,
    ],
    ...(f || w == 'tay'
      ? []
      : [
          [
            'hv',
            'KeyK',
            oChieu('k/hv_' + w, HEAVY_ICON[w][0], rootAt(1), HEAVY_ICON[w][1], HEAVY_ICON[w][2]),
            dang ? DANG_BINH[dang].trongTen : HEAVY_TEXT[w][0],
            rootAt(1),
          ],
        ]),
    ...ks.map((k, i) => ['s' + i, 'Digit' + (i + 1), oSkill(k, skillElement(k)), SKILLS[k].n, skillElement(k)]),
    ['dash', 'Space', oChieu('k/dash', 'i/boot', 'phong'), 'Lướt né', 'phong'],
    ...(w2 && b2
      ? [
          [
            'swap',
            'KeyQ',
            oChieu(dangCuaO(p.weaponIdx ^ 1) ? hinhMon(p.weaponIdx ^ 1) : 'k/atk_' + w2, WEAPON_ICON[w2], null),
            'Đổi: ' + tenO(p.weaponIdx ^ 1),
            null,
          ],
        ]
      : []),
    ['pot', 'KeyH', oChieu('k/pot', 'i/potion', 'moc'), 'Hồi sinh lực', 'moc'],
  ];
  const steps = dang ? DANG_BINH[dang].buoc : COMBOS[w];
  $('#pad').innerHTML = L.map(
    ([id, k, h, n, el]) =>
      `<button class="sk" id="${id}" aria-label="${n}" data-nhan="${n}" data-nhan-phim="${k}"${el ? ` style="--c:${ELEMENTS[el as ElementId].c}"` : ''}><kbd>${keyLabel(k)}</kbd><div class="ic"><img src="${h}" alt=""><s></s><q></q>${id == 'atk' && !f ? `<u>${steps.map(() => '<i></i>').join('')}</u>` : ''}${id[0] == 's' && id != 'swap' ? '<b class="lk" hidden></b>' : ''}</div></button>`,
  ).join('');
  padButtons = L.map(([id]) => ({
    id,
    el: $('#' + id),
    s: $('#' + id + ' s'),
    q: $('#' + id + ' q'),
    lk: $('#' + id + ' .lk'),
  }));
  if (!vongO) {
    vongO = hinhVongO();
    $('#pad').style.setProperty('--vong-o', `url(${vongO})`);
  }
  hideTip();
  padButtons.forEach((b) => b.id[0] == 's' && b.id != 'swap' && watchSkill(b.el));
  placePads();
  quenNoi();
  setHeldPads({});
}

export function placePads() {
  if (!document.body.classList.contains('touch')) {
    return;
  }
  const nut = coCum(opts.nut, window.innerWidth, window.innerHeight);
  document.body.style.setProperty('--nut', String(nut));
  // thẻ mặc nhanh nằm bên trái cụm nút: cụm rộng ra thì thẻ co lại
  document.body.style.setProperty('--cum-nut', `${Math.ceil(RONG_CUM * nut + 22)}px`);
  padButtons.forEach((b) => {
    const { right, bottom, d } = choNut(b.id);
    b.el.style.right = right + 'px';
    b.el.style.bottom = bottom + 'px';
    b.el.style.setProperty('--d', d + 'px');
  });
}

let tipWait = 0;

/** Rê chuột lên ô chiêu một lúc thì mở bảng thuộc tính của chiêu, cùng kiểu với cuốn sách (T31) */
function watchSkill(el: HTMLElement) {
  el.addEventListener('pointerenter', (e: PointerEvent) => {
    const k = el.dataset.k;
    const w = boCam();
    if (e.pointerType != 'mouse' || !k || w == 'tay' || !SKILLS[k]) {
      return;
    }
    clearTimeout(tipWait);
    // tên hiện ngay trong nhãn; nán lại thêm một chút thì mở cả bảng
    tipWait = window.setTimeout(() => {
      catNhan();
      showTip('hud:' + k, { html: skillTip(k, w) }, el);
    }, 420);
  });
  el.addEventListener('pointerleave', () => {
    clearTimeout(tipWait);
    if (tipKey().startsWith('hud:')) {
      hideTip();
    }
  });
}

export const setText = (e, s) => {
  if (e.textContent !== s) {
    e.textContent = s;
  }
};

// Trạng thái vệt trắng tụt theo sau và hiệu ứng hiện/ẩn mượt cho thanh máu trùm #boss (T70)
let bossRef: unknown = null;
let bossTrail = 1;
let bossTrailHold = 0;
let bossHideAt = 0;
let bossLastMs = 0;

export function drawHud() {
  if (game.mode == 'menu') {
    return;
  }
  const p = game.p;
  const b = (id, v) => ($(id + ' i').style.transform = `scaleX(${clamp(v, 0, 1)})`);
  b('#hp', p.hp / p.max);
  b('#mp', p.mp / p.mpMax);
  b('#sh', p.shieldHp / (p.max * 0.6));
  const xpBar = $('#xp') as HTMLElement;
  xpBar.hidden = game.mode != 'world';
  if (game.mode == 'world') {
    b('#xp', prog.exp / expNeed());
    // linh khí trong đan điền: vạch lam chạy cùng thanh, sáng lên khi đầy
    const lk = $('#lk') as HTMLElement;
    const r = clamp(prog.linhKhi / Math.max(1, danDienCap()), 0, 1);
    lk.style.transform = `scaleX(${r})`;
    lk.classList.toggle('full', r >= 1);
  }
  // bí cảnh: tên, đợt, giờ còn lại (T28)
  const sb = $('#secretBar') as HTMLElement;
  const st = game.mode == 'world' ? (secretStatus() ?? kiepStatus() ?? thapStatus()) : null;
  sb.hidden = !st;
  if (st) {
    setText(sb, st);
    // trùm bí cảnh: vạch máu chạy dưới dòng chữ
    const hp = secretBossHp() ?? thapBossHp();
    sb.classList.toggle('trum', hp !== null);
    sb.style.setProperty('--mau', String(hp ?? 0));
  }
  setText($('#hp u'), Math.min(Math.round(p.max), Math.ceil(p.hp)) + ' / ' + Math.round(p.max));
  setText($('#mp u'), Math.floor(p.mp) + ' / ' + p.mpMax);
  if (game.mode == 'world') {
    const nhan = `Linh lực. ${khiLine()}`;
    const mp = $('#mp') as HTMLElement;
    if (mp.dataset.nhan != nhan) {
      mp.dataset.nhan = nhan;
    }
  }
  // chữ phím chỉ cho người mới hoặc người tự bật (T76); rê chuột lên ô thì nhãn vẫn ghi phím
  const anPhim = !inChuPhim(prog.realm, prog.stage);
  if ($('#pad').classList.contains('an-phim') !== anPhim) {
    $('#pad').classList.toggle('an-phim', anPhim);
  }
  const ks = castSlots();
  for (const q of padButtons) {
    let t = 0;
    let m = 1;
    let no = false;
    if (q.id[0] == 's' && q.id != 'swap') {
      const i = +q.id[1];
      const k = ks[i];
      // vừa đổi hình mà hàng nút chưa kịp dựng lại
      if (!k) {
        continue;
      }
      t = p.cd[k] || 0;
      m = SKILLS[k].cd * (1 - p.cooldownCut) * skillCdMul(k) * (game.mode == 'train' ? 0.5 : 1);
      // chưa lĩnh ngộ (T29): phủ khóa, ghi tầng cần; vừa mở hoặc vừa lên cảnh giới thì sáng 3 giây
      const open = skillOpen(k);
      q.el.classList.toggle('lock', !open);
      q.el.classList.toggle('new', (glowUntil[k] ?? 0) > game.t);
      if (q.lk) {
        q.lk.hidden = open;
        if (!open) {
          setText(q.lk, isBeastSkill(k) ? beastNeedShort(k) : 'Tầng ' + skillNeedTier(k));
        }
      }
      q.el.dataset.k = k;
      no = !open || p.mp < tonChieu(k) * skillMpMul(k) || (k.endsWith('_h') && sealCount(boCam() as BoId) < 3);
    } else if (q.id == 'dash') {
      t = p.dodgeT;
      m = dodgeCd();
    } else if (q.id == 'hv') {
      t = p.heavyT;
      m = 1.4;
    } else if (q.id == 'atk') {
      const n = game.t > (p.last || 0) + 0.75 ? 0 : p.step;
      q.el.querySelectorAll('u i').forEach((e, i) => e.classList.toggle('on', i < n));
    } else if (q.id == 'pot') {
      t = p.potionT;
      m = 6;
      no = p.potions + spareHeal() < 1;
    } else if (q.id == 'swap') {
      no = p.form > 0;
    }
    // bóng tối phủ lòng ô, quét theo vòng như kim đồng hồ; hồi xong thì ô lóe lên một nhịp (T65)
    const h = Math.round(clamp(t / m, 0, 1) * 200) / 200;
    if (q.h !== h) {
      if (q.h > 0 && !h && m > 0.8) {
        q.el.classList.remove('xong');
        void q.el.offsetWidth;
        q.el.classList.add('xong');
      }
      q.h = h;
      q.s.style.setProperty('--h', String(h));
      q.s.style.visibility = h ? 'visible' : 'hidden';
    }
    setText(
      q.q,
      t > 0.05 && q.id != 'dash' && q.id != 'hv'
        ? String(Math.ceil(t))
        : q.id == 'pot' && game.mode != 'train'
          ? '×' + (p.potions + spareHeal())
          : '',
    );
    q.el.classList.toggle('no', no || isHoiSinhChan());
    q.el.classList.toggle('dem', q.id == 'pot' && t <= 0.05);
  }
  capNoi(padButtons);
  const ow = boCam();
  const on = ow == 'tay' ? 0 : sealCount(ow);
  const ok2 = ow + on;
  $('#ob').hidden = ow == 'tay';
  if (ow != 'tay' && padButtons.seals !== ok2) {
    // viên vừa sáng thì lóe một nhịp; đủ sáu viên thì cả dải cùng thở
    const cu = padButtons.seals?.startsWith(ow) ? +padButtons.seals.slice(ow.length) : on;
    padButtons.seals = ok2;
    $('#ob').classList.toggle('du', on >= SEAL_MAX);
    const an = anCua(ow);
    Object.assign($('#ob').dataset, { nhan: an.n, phu: an.d });
    $('#ob').innerHTML =
      `<img src="${bareIcon(30, an.ic, rootAt(0), ow == 'thuong' ? 0.7 : ow == 'dao' ? 0.8 : 1, ow == 'kiem' || ow == 'thuong' || ow == 'dao' ? -0.8 : 0)}" alt="">${Array.from(
        {
          length: SEAL_MAX,
        },
        (_, i) => `<i class="${i < on ? 'on' : ''}${i < on && i >= cu ? ' moi' : ''}${i == 2 ? ' m' : ''}"></i>`,
      ).join('')}`;
    const mau = ELEMENTS[rootAt(0)].c;
    $('#ob').style.setProperty('--tat', `url(${hinhNgoc('')})`);
    $('#ob').style.setProperty('--sang', `url(${hinhNgoc(mau)})`);
  }
  const M = $('#mid');
  let s = '';
  let u = '';
  if (game.mode == 'train') {
    const d = game.dmgLog.reduce((a, q) => a + q[1], 0) / 5;
    s = d > 1 ? Math.round(d) + ' sát thương mỗi giây' : 'Đánh thử vào cọc gỗ';
    u = 'Trung bình 5 giây gần nhất. Hồi chiêu nhanh gấp đôi.';
    setText($('#inf'), REGIONS[build.reg].n);
  } else if (game.mode == 'world') {
    const z = world.zone;
    if (game.zoneBanner && game.zoneBanner.t > 0) {
      s = game.zoneBanner.name;
      u = game.zoneBanner.sub;
    } else if (game.zoneNotice && game.zoneNotice.t > 0) {
      s = game.zoneNotice.ten ?? 'Chưa thể qua cổng';
      u = game.zoneNotice.text;
    }
    // bản đồ nhỏ đã ghi tên khu, chỉ máy đang cất bản đồ mới cần dòng này
    setText($('#inf'), minimapOn() ? '' : z ? z.name + (inSafeZone(p, z) ? ' · Vùng an toàn' : '') : REGIONS[currentRegion()].n);
  } else if (!game.over) {
    if (!game.foes.length) {
      s = game.wave < 0 ? 'Chuẩn bị' : game.wave + 1 < WAVES.length ? 'Đợt ' + (game.wave + 2) + ' sắp tới' : '';
    }
    setText($('#inf'), 'Đợt ' + Math.max(1, game.wave + 1) + '/' + WAVES.length + ' · hạ ' + game.kills);
  }
  if (M.dataset.s !== s + u) {
    M.dataset.s = s + u;
    M.innerHTML = s + (u ? `<small>${u}</small>` : '');
  }
  const fadeEl = $('#fade');
  if (fadeEl) {
    const tr = game.travel;
    if (game.mode == 'world' && tr?.fade) {
      const f = tr.fade;
      const alpha = f.phase === 'out' ? clamp(f.t / f.d, 0, 1) : tr.loading ? 1 : 1 - clamp(f.t / f.d, 0, 1);
      fadeEl.hidden = false;
      fadeEl.style.opacity = String(alpha);
    } else {
      fadeEl.hidden = true;
    }
  }
  drawHudExtras();
  const bo = game.foes.find((e) => e.k == 'boss');
  const bossEl = $('#boss') as HTMLElement;
  const nowMs = performance.now();
  const bossDt = bossLastMs > 0 ? clamp((nowMs - bossLastMs) / 1000, 0, 0.05) : 1 / 60;
  bossLastMs = nowMs;
  if (bo) {
    const ratio = clamp(bo.hp / Math.max(1, bo.max), 0, 1);
    if (bossRef !== bo) {
      bossRef = bo;
      bossTrail = ratio;
      bossTrailHold = 0;
    } else if (ratio < bossTrail - 0.008) {
      if (bossTrailHold <= 0) {
        bossTrailHold = 0.09;
      }
      if (bossTrailHold > 0) {
        bossTrailHold = Math.max(0, bossTrailHold - bossDt);
      } else {
        bossTrail += (ratio - bossTrail) * (1 - Math.exp(-bossDt * 5.8));
      }
    } else {
      bossTrail = ratio;
      bossTrailHold = 0;
    }
    bossHideAt = 0;
    bossEl.hidden = false;
    bossEl.classList.remove('an');
    bossEl.classList.add('hien');
    setText($('#boss b'), foeDisplayName(bo));
    bossEl.classList.toggle('phased', bo.phase !== undefined);
    bossEl.classList.toggle('no-gian', !!bo.rg || (bo.phase ?? 1) >= 2);
    b('#boss', ratio);
    const barEl = $('#boss .bar') as HTMLElement;
    barEl.style.setProperty('--trail', String(clamp(bossTrail, ratio, 1)));
  } else {
    bossRef = null;
    if (!bossEl.hidden) {
      bossEl.classList.remove('hien');
      bossEl.classList.add('an');
      if (bossHideAt === 0) {
        bossHideAt = nowMs + 260;
      }
      if (nowMs >= bossHideAt) {
        bossEl.hidden = true;
        bossEl.classList.remove('an');
        bossHideAt = 0;
      }
    }
  }
}

export function initHud() {
  initBangHoiSinh();
  $('#pad').addEventListener('pointerdown', (e) => {
    const b = e.target.closest('.sk');
    if (!b) {
      return;
    }
    e.preventDefault();
    wakeAudio();
    if (b.id == 'dash') {
      dodgeRoll();
    } else if (b.id == 'swap') {
      swapWeapon();
    } else if (b.id == 'pot') {
      drinkPotion();
    } else {
      heldPads[b.id] = 1;
      const id = b.id;
      const up = (v) => {
        if (v.pointerId == e.pointerId) {
          delete heldPads[id];
          removeEventListener('pointerup', up);
          removeEventListener('pointercancel', up);
        }
      };
      addEventListener('pointerup', up);
      addEventListener('pointercancel', up);
    }
  });
}
