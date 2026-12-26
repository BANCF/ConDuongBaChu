// Săn và luyện hóa dị vật thiên địa (T58, docs/86): lần dấu vết trong khu, dị tượng hiện, đấu hình hóa của nó, thắng được tinh hoa.
// Phần tính sức ở di-vat-luc.ts, phần vẽ ở render/di-vat.ts.
import { burstFx, pillarFx, ringFx } from '../combat/fx';
import { DI_IDS, DI_LUYEN, DI_SAN, DI_VAT, LORDS_DI, type DiId } from '../data/di-vat';
import { ELEMENTS } from '../data/elements';
import { TINH_THACH } from '../data/trang-bi';
import type { Foe, MinimapMarker, Point, ZoneId } from '../types';
import { playSound } from './audio';
import { diTang } from './di-vat-luc';
import { addSparks, shakeScreen } from './effects';
import { emit, on } from './events';
import { spawnFoe } from './foes';
import { dist, rand } from './math';
import { kyIndex, prog, type FoeClass } from './progress';
import { refreshHeroStats } from './rules';
import { game } from './state';
import { pushNews } from './tin';
import { walkToPoint, walkToZone } from './tu-di';
import { getZone, world } from './world';

/** Dị vật ở khu này, không có thì undefined */
export const diO = (zone: ZoneId | undefined): DiId | undefined => DI_IDS.find((id) => DI_VAT[id].zone === zone);

export interface DiRun extends Point {
  id: DiId;
  /** giây từ lúc dị tượng hiện */
  t: number;
  /** hình hóa, chưa hiện thì null */
  vua: Foe | null;
}
let run: DiRun | null = null;
export const diRun = (): DiRun | null => run;
on('mode', () => {
  run = null;
});

const PACK = 'di';
const mau = (id: DiId) => LORDS_DI[id].c;

/** Thắng: thu một phần tinh hoa, dấu vết lần lại từ đầu */
function thu(id: DiId, at: Point): void {
  const p = game.p;
  run = null;
  delete prog.di.dau[id];
  prog.di.phan[id] = (prog.di.phan[id] ?? 0) + 1;
  const D = DI_VAT[id];
  game.zoneBanner = {
    name: `Thu được ${D.n}`,
    sub: diTang(id) ? 'Thêm một phần tinh hoa' : 'Mở trang Công pháp để luyện hóa',
    t: 3,
  };
  pushNews(`Thu một phần tinh hoa ${D.n}`, mau(id), D.ic);
  burstFx(at.x, at.y - 20, 70, D.el);
  ringFx(p.x, p.y, 60, mau(id), 0.8, 0);
  addSparks(p.x, p.y - 20, mau(id), 30, 160, { up: 60 });
  playSound('level_up', 1, 0.6);
  emit('progress');
}

/** Hạ một con trong khu có dị vật: tích thêm dấu vết. Hạ chính hình hóa thì thu tinh hoa. */
export function noteDi(e: Foe, cls: FoeClass): void {
  const id = diO(world.zone?.id);
  if (!id) {
    return;
  }
  if (e.loai === id) {
    thu(id, e);
    return;
  }
  const { can, diem, bao } = DI_SAN;
  const cu = prog.di.dau[id] ?? 0;
  if (cu >= can || run) {
    return;
  }
  const moi = Math.min(can, cu + diem[cls]);
  prog.di.dau[id] = moi;
  const D = DI_VAT[id];
  if (!cu) {
    pushNews(`Quanh đây có dấu vết của ${D.n}`, mau(id), D.ic);
  } else if (bao.some((k) => cu < can * k && moi >= can * k)) {
    pushNews(`Dấu vết ${D.n}: ${moi}/${can}`, mau(id), D.ic);
  }
}

function hienTuong(id: DiId): void {
  const D = DI_VAT[id];
  // chọn một chỗ còn ở xa người, để phải đi tìm
  const xa = D.cho.map(([x, y]) => ({ x, y })).sort((a, b) => dist(b, game.p) - dist(a, game.p));
  const at = xa[Math.floor(rand(Math.min(2, xa.length)))];
  run = { id, x: at.x, y: at.y, t: 0, vua: null };
  game.zoneBanner = { name: 'Dị tượng hiện', sub: D.hien, t: 3 };
  pushNews(`${D.n} đã lộ diện, theo dấu trên bản đồ`, mau(id), D.ic);
  playSound('magic_cast', 0.7, 0.5);
}

/** Dị vật hóa hình. Mạnh theo cảnh giới của khu, người tới cao hơn thì nó theo người. Dấu vết mất ngay một phần, thua thì phải lần lại. */
export function hoaHinh(r: DiRun): Foe {
  const D = DI_VAT[r.id];
  const rs: [number, number] = kyIndex(prog.realm, prog.stage) > kyIndex(...D.rs) ? [prog.realm, prog.stage] : [...D.rs];
  prog.di.dau[r.id] = Math.floor(DI_SAN.can * DI_SAN.giu);
  const e = spawnFoe('truc', r.x, r.y, r.id, rs);
  e.born = 1.1;
  e.bornDur = 1.1;
  e.packId = PACK;
  e.packR = 200;
  e.nep = 'canh';
  e.home = { x: r.x, y: r.y };
  e.aggro = false;
  r.vua = e;
  pillarFx(r.x, r.y, D.el, 2);
  burstFx(r.x, r.y - 20, 80, D.el);
  shakeScreen(8);
  playSound('boss_roar', 0.8, 0.6);
  game.zoneBanner = { name: D.n, sub: 'Dị vật hóa hình', t: 2.4 };
  return e;
}

/** Gọi mỗi bước, sau khi quái đã đi */
export function stepDi(dt: number): void {
  const z = world.zone;
  if (!z || game.travel?.fade) {
    return;
  }
  const id = diO(z.id);
  if (run && (run.id !== id || (run.vua && !game.foes.includes(run.vua)))) {
    // gục hoặc rời khu giữa trận: dị vật lặn mất, chỉ còn lại một phần dấu vết
    if (run.vua) {
      pushNews(
        `${DI_VAT[run.id].n} lặn mất, còn ${prog.di.dau[run.id] ?? 0}/${DI_SAN.can} dấu vết`,
        '#c3b6a4',
        DI_VAT[run.id].ic,
      );
      for (const e of game.foes) {
        if (e.packId == PACK) {
          e.dead = true;
        }
      }
    }
    run = null;
  }
  if (!id || game.over) {
    return;
  }
  if (!run) {
    if ((prog.di.dau[id] ?? 0) >= DI_SAN.can && !z.instance) {
      hienTuong(id);
    }
    return;
  }
  run.t += dt;
  if (!run.vua && run.t > 1 && dist(game.p, run) < DI_SAN.gan) {
    hoaHinh(run);
  }
}

// ===== Luyện hóa =====

/** Cần gì cho tầng kế: [phần tinh hoa, tinh thạch]; đã trọn thì null */
export const diCan = (id: DiId): readonly [number, number] | null => DI_LUYEN[diTang(id)] ?? null;

/** Vì sao chưa luyện được; null là luyện được */
export function diKhoa(id: DiId): string | null {
  const c = diCan(id);
  if (!c) {
    return 'Đã luyện trọn';
  }
  if ((prog.di.phan[id] ?? 0) < c[0]) {
    return `Thiếu ${c[0] - (prog.di.phan[id] ?? 0)} phần tinh hoa`;
  }
  const el = DI_VAT[id].el;
  const thieu = c[1] - (prog.mat.tinhThach[el] ?? 0);
  return thieu > 0 ? `Thiếu ${thieu} ${TINH_THACH.n.toLowerCase()} ${ELEMENTS[el].n}` : null;
}

function doi(): void {
  refreshHeroStats();
  emit('arts');
  emit('progress');
}

/** Luyện hóa hoặc nâng một tầng. Lần đầu mà trong người chưa mang gì thì mang luôn. */
export function luyenDi(id: DiId): boolean {
  if (diKhoa(id) !== null) {
    return false;
  }
  const [phan, da] = diCan(id)!;
  const { el, n, ic } = DI_VAT[id];
  const di = prog.di;
  di.phan[id] = di.phan[id]! - phan;
  if (!di.phan[id]) {
    delete di.phan[id];
  }
  if (da) {
    prog.mat.tinhThach[el] = prog.mat.tinhThach[el]! - da;
    if (!prog.mat.tinhThach[el]) {
      delete prog.mat.tinhThach[el];
    }
  }
  di.tang[id] = diTang(id) + 1;
  di.dung ??= id;
  pushNews(di.tang[id] == 1 ? `Luyện hóa ${n}` : `${n} lên tầng ${di.tang[id]}`, mau(id), ic);
  ringFx(game.p.x, game.p.y, 70, mau(id), 0.9, 0);
  addSparks(game.p.x, game.p.y - 20, mau(id), 24, 130, { up: 70 });
  playSound('level_up', 1.1, 0.5);
  doi();
  return true;
}

/** Thân thể chỉ chứa nổi một dị vật: đổi thứ đang mang, hoặc thu lại (null) */
export function mangDi(id: DiId | null): boolean {
  if (id && !diTang(id)) {
    return false;
  }
  prog.di.dung = id;
  doi();
  return true;
}

// ===== Cho giao diện =====

/** Đi tới nơi có dị vật: khác khu thì sang khu, dị tượng đã hiện thì lại gần nó */
export function goDi(id: DiId): boolean {
  if (world.zone?.id !== DI_VAT[id].zone) {
    return walkToZone(DI_VAT[id].zone);
  }
  return run?.id === id ? walkToPoint(run.vua ?? run, DI_VAT[id].n, 130) : false;
}

export const diCho = (id: DiId): string => getZone(DI_VAT[id].zone)!.name;

/** Chấm trên hai bản đồ */
export function diDots(): MinimapMarker[] {
  if (!run || world.zone?.id !== DI_VAT[run.id].zone) {
    return [];
  }
  const at = run.vua ?? run;
  return [{ kind: 'spot', label: DI_VAT[run.id].n, x: at.x, y: at.y, color: mau(run.id) }];
}
