// Phúc lợi, kỳ ngộ, lễ hội (T41) và ngoại trang (T42), docs/47: dữ liệu khớp nhau, sang ngày, sang tháng, vặn đồng hồ, bốn kỳ ngộ làm được tới cùng, bản lưu 14.
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ATLAS } from '../../../src/assets';
import { killFoe } from '../../../src/core/damage';
import { clockText, dayOf, dayStart, dayText, fixNow } from '../../../src/core/gio';
import { goKyNgo, knDeny, knDots, knGoal, knTin } from '../../../src/core/ky-ngo';
import { isOpen, isTaken, knPlace, knRun, knThienMul, knZoneOf, luotAt, luotList, luotNow } from '../../../src/core/ky-ngo-lich';
import { addLe, canTrade, doiLeft, leNext, leNow, lePending, mocState, syncLe, takeMoc, tradeLe } from '../../../src/core/le-hoi';
import { dist } from '../../../src/core/math';
import { dressUp, outfitOf } from '../../../src/core/ngoai-hinh';
import { buyNt, canBuyNt, hasNt, heroTitle, hideSlot, onSale, ownNt, shownNt, wearNt } from '../../../src/core/ngoai-trang';
import { dayAt, dayDone, noteDay, syncDay } from '../../../src/core/nhat-khoa';
import { foeClass } from '../../../src/core/loot';
import { enterZone } from '../../../src/core/packs';
import {
  canCheckIn,
  checkCount,
  checkIn,
  dayChest,
  dayPoints,
  kyWaiting,
  monthChest,
  openDayChest,
  openMonthChest,
  plAny,
  quaList,
  takeKyGift,
} from '../../../src/core/phuc-loi';
import { defaultProgress, prog, setProgress } from '../../../src/core/progress';
import { heroStats } from '../../../src/core/rules';
import { build, game } from '../../../src/core/state';
import { clearNews, news } from '../../../src/core/tin';
import { getZone, world } from '../../../src/core/world';
import { DAN } from '../../../src/data/dan-duoc';
import { KN_LINH, KN_MO, KN_NGOC, KN_NHIP, KN_SAO, KN_THU, KY_NGO, type KnId } from '../../../src/data/ky-ngo';
import { LE_DOI, LE_DU, LE_HOI, LE_MOC, LICH_LE } from '../../../src/data/le-hoi';
import { BODIES } from '../../../src/data/ngoai-hinh';
import { NGOAI_TRANG, NT_SLOTS } from '../../../src/data/ngoai-trang';
import { BAY_NGAY, DIEM_DANH, DIEM_DANH_RUONG, DIEM_DANH_SO, NHAT_KHOA, NHAT_KHOA_RUONG } from '../../../src/data/phuc-loi';
import { CH, CW, HeroMaker, toPix, type BodySheet, type Pix } from '../../../src/render/ngoai-hinh';
import { migrateSave } from '../../../src/save/migrate';
import { SAVE_VERSION, cloneProgressSave, createNewSave, validateSave } from '../../../src/save/schema';
import type { BodyId, Build } from '../../../src/types';
import { readPng } from '../png';
import { ROOT, open, release, run } from '../san';

/** Một ngày thường: không lễ nào, 10:10 không có kỳ ngộ đang mở */
const QUIET = new Date(2026, 10, 15, 10, 10).getTime();
const at = (y: number, m: number, d: number, h = 12) => new Date(y, m - 1, d, h).getTime();

function start(b: Partial<Build> = {}, realm = 1, stage = 1, zone = 'bt_thon') {
  setProgress(defaultProgress());
  clearNews();
  open({ reg: 'tuyet', wp: ['kiem', 'truong'], root: ['loi'], path: ['linh'], ...b }, 'world', 7);
  Object.assign(prog, { realm, stage });
  enterZone(zone, null);
}

beforeEach(() => {
  fixNow(QUIET);
  start();
});
afterEach(() => {
  fixNow(null);
  release();
});

describe('dữ liệu', () => {
  const allNt = Object.entries(NGOAI_TRANG);

  it('gói quà nào cũng dùng món có thật và có hình trong atlas', () => {
    fixNow(at(2026, 12, 25));
    const gifts = [...DIEM_DANH, ...BAY_NGAY, ...DIEM_DANH_RUONG, ...NHAT_KHOA_RUONG, ...LE_MOC, ...LE_DOI].map((g) =>
      'qua' in g ? g.qua : g,
    );
    for (const q of gifts) {
      const list = quaList(q);
      expect(list.length).toBeGreaterThan(0);
      for (const id of Object.keys(q.dan ?? {})) {
        expect(DAN[id], id).toBeTruthy();
      }
      if (q.nt) {
        expect(NGOAI_TRANG[q.nt], q.nt).toBeTruthy();
      }
      for (const m of list) {
        expect(ATLAS[m.ic], m.ic).toBeTruthy();
      }
    }
    expect(DIEM_DANH).toHaveLength(DIEM_DANH_SO);
    expect(DIEM_DANH_RUONG.every((r) => r.n <= DIEM_DANH_SO)).toBe(true);
  });

  it('nhật khóa: tổng điểm dư sức mở rương cuối, bỏ vài việc vẫn đủ', () => {
    const d = Object.values(NHAT_KHOA).map((q) => q.diem);
    const top = NHAT_KHOA_RUONG[NHAT_KHOA_RUONG.length - 1].n;
    expect(d.reduce((a, b) => a + b, 0) - Math.max(...d)).toBeGreaterThanOrEqual(top);
  });

  it('ngoại trang: mỗi ô đủ món, món nào cũng có cách lấy, không món nào có chỉ số', () => {
    for (const [o] of NT_SLOTS) {
      expect(allNt.filter(([, d]) => d.o == o).length, o).toBeGreaterThanOrEqual(4);
    }
    const byFeast = Object.values(LE_HOI).flatMap((l) => l.rieng.map(([id]) => id));
    for (const [id, d] of allNt) {
      expect(id.startsWith(d.o + '_'), id).toBe(true);
      expect(d.gia !== undefined || !!d.nguon, id).toBe(true);
      expect(!!d.le, id).toBe(byFeast.includes(id));
      expect(
        Object.keys(d).every((k) => ['n', 'o', 'd', 'ph', 'gia', 'nguon', 'le', 'mac', 'c'].includes(k)),
        id,
      ).toBe(true);
    }
    for (const id of byFeast) {
      expect(NGOAI_TRANG[id], id).toBeTruthy();
    }
    expect(new Set(allNt.map(([, d]) => d.n)).size).toBe(allNt.length);
  });

  it('lịch lễ xếp theo ngày, không đè nhau, lễ dài từ 7 tới 30 ngày', () => {
    for (const [i, l] of LICH_LE.entries()) {
      const days = Math.round((dayStart(l.den) - dayStart(l.tu)) / 86_400_000) + 1;
      expect(days, String(l.tu)).toBeGreaterThanOrEqual(7);
      expect(days).toBeLessThanOrEqual(30);
      expect(dayOf(dayStart(l.tu)), 'ngày có thật').toBe(l.tu);
      if (i) {
        expect(l.tu).toBeGreaterThan(LICH_LE[i - 1].den);
      }
    }
  });

  it('mọi tên mới có trong bảng tên docs/09', () => {
    const doc = readFileSync(`${ROOT}docs/09-noi-dung-truyen.md`, 'utf8');
    const names = [
      ...allNt.map(([, d]) => d.n),
      ...Object.values(KY_NGO).map((k) => k.n),
      ...Object.values(LE_HOI).flatMap((l) => [l.n, l.vat.n]),
      'Duyên Ngọc',
      'Vân Cẩm Các',
    ];
    expect(names.filter((n) => !doc.includes(n))).toEqual([]);
  });
});

describe('điểm danh', () => {
  it('mỗi ngày một lần, nghỉ vài hôm không mất gì, sang tháng tính lại', () => {
    expect(canCheckIn()).toBe(true);
    const coin = prog.coin;
    expect(checkIn()).toBe(true);
    expect(prog.coin).toBeGreaterThan(coin);
    expect([checkCount(), prog.pl.bay]).toEqual([1, 1]);
    expect(checkIn()).toBe(false);
    fixNow(at(2026, 11, 21));
    expect(checkIn()).toBe(true);
    expect(checkCount()).toBe(2);
    fixNow(at(2026, 12, 1));
    expect(checkCount()).toBe(0);
    expect(checkIn()).toBe(true);
    // quà bảy ngày không tính lại theo tháng
    expect([checkCount(), prog.pl.bay]).toEqual([1, 3]);
  });

  it('đủ 28 lần thì mở được cả bốn rương, rương cuối cho danh hiệu', () => {
    for (let d = 1; d <= 31; d++) {
      fixNow(at(2027, 3, d));
      checkIn();
    }
    expect(checkCount()).toBe(28);
    expect(canCheckIn()).toBe(false);
    for (let i = 0; i < DIEM_DANH_RUONG.length; i++) {
      expect(monthChest(i)).toBe('mo');
      expect(openMonthChest(i)).toBe(true);
      expect(openMonthChest(i)).toBe(false);
    }
    expect(hasNt('hieu_can_man') && hasNt('hieu_tan_tu')).toBe(true);
    expect(heroTitle()?.n).toBe(NGOAI_TRANG.hieu_tan_tu.n);
  });

  it('vặn đồng hồ lùi không nhận lại được; máy từng chạy nhầm tương lai thì không bị khóa mãi', () => {
    syncDay();
    checkIn();
    fixNow(QUIET - 86_400_000);
    expect(canCheckIn()).toBe(false);
    fixNow(at(2031, 1, 1));
    syncDay();
    checkIn();
    fixNow(QUIET);
    syncDay();
    expect(canCheckIn()).toBe(false);
    fixNow(QUIET + 86_400_000);
    expect(canCheckIn()).toBe(true);
  });
});

describe('nhật khóa', () => {
  it('đếm tới mức thì thôi, đủ điểm mở rương, qua ngày là sổ mới', () => {
    syncDay();
    expect(dayPoints()).toBe(NHAT_KHOA.vao.diem);
    for (let i = 0; i < 60; i++) {
      noteDay('ha');
    }
    expect(dayAt('ha')).toBe(40);
    expect(prog.pl.viec.ha).toBe(40);
    expect(dayDone('ha')).toBe(true);
    expect(dayChest(0)).toBe('mo');
    expect(plAny()).toBe(true);
    const ngoc = prog.pl.ngoc;
    expect(openDayChest(0)).toBe(true);
    expect(prog.pl.ngoc).toBeGreaterThan(ngoc);
    expect(openDayChest(0)).toBe(false);
    expect(openDayChest(1)).toBe(false);
    fixNow(QUIET + 86_400_000);
    syncDay();
    expect([dayPoints(), dayChest(0)]).toEqual([10, 'chua']);
  });

  it('hạ quái ngoài khu thì tự tính, sân tập thì không', () => {
    start({}, 1, 1, 'bt_nguyen');
    syncDay();
    const e = game.foes.find((f) => !f.dead)!;
    killFoe(e);
    expect(prog.pl.viec.ha).toBe(1);
    open({ reg: 'tuyet', wp: ['kiem'] }, 'train');
    noteDay('ha');
    expect(prog.pl.viec.ha).toBe(1);
  });
});

describe('quà tiến cảnh', () => {
  it('nhân vật có sẵn cảnh giới nhận bù từng phần, không nhận hai lần', () => {
    start({}, 2, 2);
    expect(kyWaiting()).toBe(5);
    for (let i = 0; i < 5; i++) {
      expect(takeKyGift()).toBe(true);
    }
    expect(takeKyGift()).toBe(false);
    expect(prog.pl.ky).toBe(5);
    expect(prog.gear.bag.length).toBeGreaterThanOrEqual(1);
  });
});

describe('lễ hội', () => {
  it('gom vật, nhận mốc, đổi quà; hết lễ phần dư ra Duyên Ngọc và món của lễ mới bày bán', () => {
    expect([leNow(), leNext()!.def.n]).toEqual([null, 'Hội Tuyết Đông Chí']);
    expect(onSale(NGOAI_TRANG.dau_mu_long)).toBe(true);
    fixNow(at(2026, 12, 25));
    syncLe();
    expect(leNow()!.def.n).toBe('Hội Tuyết Đông Chí');
    expect(onSale(NGOAI_TRANG.dau_mu_long)).toBe(false);
    expect(canTrade('dau_mu_long')).toBe(false);
    addLe(400);
    expect(lePending()).toBe(true);
    for (let i = 0; i < LE_MOC.length; i++) {
      expect(mocState(i)).toBe('mo');
      expect(takeMoc(i)).toBe(true);
      expect(takeMoc(i)).toBe(false);
    }
    expect(hasNt('hieu_dong_chi')).toBe(true);
    expect(tradeLe('dau_mu_long')).toBe(true);
    expect(tradeLe('dau_mu_long')).toBe(false);
    const dan = LE_DOI[0];
    for (let i = 0; i < dan.lan; i++) {
      expect(tradeLe(dan.id)).toBe(true);
    }
    expect([doiLeft(dan.id), tradeLe(dan.id)]).toEqual([0, false]);
    const left = prog.pl.le!.co;
    const ngoc = prog.pl.ngoc;
    expect(left).toBe(400 - 120 - dan.gia * dan.lan);
    fixNow(at(2027, 1, 7));
    syncLe();
    expect(prog.pl.le).toBeNull();
    expect(prog.pl.ngoc - ngoc).toBe(Math.floor(left / LE_DU));
    expect(onSale(NGOAI_TRANG.lung_ho_cuu)).toBe(true);
  });

  it('yêu thú rơi vật của lễ, ngoài lễ thì không', () => {
    const kill = () => {
      start({}, 1, 1, 'bt_nguyen');
      game.p.max = game.p.hp = 1e7;
      const all = [...game.foes].sort((a, b) => +(foeClass(b) == 'tinhAnh') - +(foeClass(a) == 'tinhAnh')).slice(0, 25);
      for (const e of all) {
        // đứng ngay chỗ con quái ngã để vật rơi ra là hút về
        Object.assign(game.p, { x: e.x, y: e.y });
        killFoe(e);
        run(1.2);
      }
      return prog.pl.le?.tong ?? 0;
    };
    expect(kill()).toBe(0);
    fixNow(at(2026, 12, 25));
    expect(kill()).toBeGreaterThan(1);
  });
});

/** Mốc mở của một loại kỳ ngộ trong ngày thường */
function when(id: KnId): number {
  let l = luotAt(QUIET);
  while (l.id != id) {
    l = luotAt(l.tu + KN_NHIP);
  }
  return l.tu;
}
/** Vào khu đang mở kỳ ngộ, đủ sức để không chết giữa bài kiểm */
function join(id: KnId, zone = 'bt_nguyen') {
  start({}, 1, 2, zone);
  fixNow(when(id) + 5000);
  const at = knZoneOf(luotAt(when(id)).luot)!;
  if (at != zone) {
    enterZone(at, null);
  }
  game.p.max = game.p.hp = 1e7;
  run(0.2);
  return knRun()!;
}

describe('kỳ ngộ theo giờ', () => {
  it('lịch: 20 phút một lượt, xoay đủ bốn loại, mở 8 phút, báo trước 3 phút', () => {
    const l = luotList(5);
    expect(new Set(l.slice(0, 4).map((x) => x.id)).size).toBe(4);
    for (const [i, x] of l.entries()) {
      expect(x.den - x.tu).toBe(KN_MO);
      if (i) {
        expect(x.tu - l[i - 1].tu).toBe(KN_NHIP);
      }
    }
    expect(luotNow()).toBeNull();
    expect(luotNow(l[0].tu - 2 * 60_000)?.luot).toBe(l[0].luot);
    expect(luotNow(l[0].tu + 60_000)?.luot).toBe(l[0].luot);
    expect(luotNow(l[0].den + 1000)).toBeNull();
  });

  it('khu mở hợp sức người chơi, không bao giờ là làng, bí cảnh, hiểm địa', () => {
    for (const reg of ['tuyet', 'viem', 'truc', 'dao'] as const) {
      for (const ky of [0, 1, 2, 3, 4, 6, 7]) {
        const seen = new Set<string>();
        for (let i = 0; i < 40; i++) {
          const id = knPlace(5_000_000 + i, reg, ky);
          if (!id) {
            continue;
          }
          const z = getZone(id)!;
          expect(z.safe || z.lang || z.hiem || z.instance || z.kiep, id).toBeFalsy();
          const lv = z.packs.filter((p) => p.k != 'boss').map((p) => (p.realm - 1) * 4 + p.stage - 1);
          expect(Math.min(...lv) - ky, `${id} kỳ ${ky}`).toBeLessThanOrEqual(3);
          seen.add(id);
          expect(knPlace(5_000_000 + i, reg, ky)).toBe(id);
        }
        expect(seen.size, reg).toBeGreaterThan(0);
      }
    }
  });

  it('Linh Triều: hứng đủ đốm sáng thì xong, thiền trong khu nhanh gấp đôi', () => {
    const r = join('linh');
    expect([r.id, knThienMul()]).toEqual(['linh', 2]);
    const l = luotNow()!;
    expect(knTin()).toMatchObject({ ten: 'Linh Triều', mo: true });
    let guard = 0;
    while (knRun() && guard++ < 4000) {
      const m = knRun()!.dom[0];
      if (m) {
        Object.assign(game.p, { x: m.x, y: m.y });
      }
      run(1 / 60);
    }
    expect(isTaken(l)).toBe(true);
    expect(r.at).toBe(KN_LINH.can);
    expect([prog.pl.knTong, prog.pl.ngoc, knThienMul()]).toEqual([1, KN_NGOC.n, 1]);
    expect(dayDone('kn')).toBe(true);
    // xong rồi thì tới lượt sau mới lại có
    run(1);
    expect([knRun(), knTin()]).toEqual([null, null]);
  });

  it('Thú Triều: bốn đợt, đứng ngoài vòng thì đợt sau chưa ra', () => {
    const r = join('thu');
    Object.assign(game.p, { x: r.x + KN_THU.tam + 200, y: r.y });
    run(4);
    expect(game.foes.filter((e) => e.packId == 'kn')).toHaveLength(0);
    Object.assign(game.p, { x: r.x, y: r.y });
    const waves: number[] = [];
    let guard = 0;
    while (knRun() && guard++ < 60 * 40) {
      const w = game.foes.filter((e) => e.packId == 'kn' && !e.dead);
      if (w.length) {
        waves.push(w.length);
        w.forEach((e) => {
          e.hp = 0;
          killFoe(e);
        });
      }
      run(1 / 60);
    }
    expect(waves).toHaveLength(KN_THU.dot.length);
    expect(waves.every((n, i) => n >= KN_THU.dot[i])).toBe(true);
    expect(prog.pl.knTong).toBe(1);
  });

  it('Mưa Sao Sa: năm khối rơi lần lượt, đứng cạnh thì lấy được', () => {
    const r = join('sao');
    expect(r.da).toHaveLength(KN_SAO.so);
    let guard = 0;
    while (knRun() && guard++ < 60 * 60) {
      const g = knGoal(knRun()!);
      if (g) {
        Object.assign(game.p, { x: g.x + 12, y: g.y });
      }
      run(1 / 60);
    }
    expect(r.da.every((m) => m.lay)).toBe(true);
    expect(prog.pl.knTong).toBe(1);
  });

  it('Thú Vương: một con to, máu dày, nửa máu thì gọi bầy; hạ được thì tính', () => {
    const r = join('vuong');
    run(1);
    const e = r.vua!;
    expect([e.to, e.them]).toEqual([1.5, 'Vương']);
    const base = game.foes.find((f) => f.loai == e.loai && f != e && f.packId != 'kn');
    if (base) {
      expect(e.max).toBeGreaterThan(base.max * 3);
    }
    Object.assign(game.p, { x: e.x + 60, y: e.y });
    e.aggro = true;
    e.hp = e.max * 0.4;
    run(1);
    expect(r.goi).toBe(true);
    e.hp = 0;
    killFoe(e);
    run(0.2);
    expect([prog.pl.vuong, prog.pl.knTong, knRun()]).toEqual([1, 1, null]);
  });

  it('hết giờ thì tan, không tính; quá năm lần một ngày vẫn có quà nhưng thôi Duyên Ngọc', () => {
    join('thu');
    const l = luotNow()!;
    fixNow(l.den + 1000);
    run(0.2);
    expect([knRun(), prog.pl.knTong, isOpen(l)]).toEqual([null, 0, false]);
    const r = join('sao');
    prog.pl.knNgay = KN_NGOC.lan;
    r.da.forEach((m) => Object.assign(m, { roi: 0, lay: true }));
    r.at = r.can;
    run(0.1);
    expect([prog.pl.knTong, prog.pl.ngoc]).toEqual([1, 0]);
  });

  it('nút Đi tới: khác khu thì sang khu, cùng khu thì lại gần; có vòng trên bản đồ', () => {
    fixNow(when('thu') + 5000);
    start({}, 1, 2, 'bt_thon');
    fixNow(when('thu') + 5000);
    run(0.2);
    const l = luotNow()!;
    expect(knDeny(l)).toBeNull();
    expect(goKyNgo(l)).toBe(true);
    enterZone(knZoneOf(l.luot)!, null);
    run(0.2);
    expect(knDots()).toHaveLength(1);
    const g = knGoal(knRun()!)!;
    const d0 = dist(game.p, g);
    expect(goKyNgo(l)).toBe(true);
    run(3);
    expect(dist(game.p, g)).toBeLessThan(d0);
  });

  it('đồng hồ chưa đặt thì mọi thứ nằm im', () => {
    fixNow(0);
    start({}, 1, 1, 'bt_nguyen');
    run(1);
    expect([knRun(), knTin(), leNow(), canCheckIn(), prog.pl.khoa]).toEqual([null, null, null, false, 0]);
  });
});

describe('ngoại trang', () => {
  it('mua bằng Duyên Ngọc, mặc, cởi, ẩn; chỉ số không đổi', () => {
    const before = JSON.stringify(heroStats());
    expect(canBuyNt('ao_mac_van')).toBe(false);
    prog.pl.ngoc = 300;
    expect(buyNt('ao_mac_van')).toBe(true);
    expect([prog.pl.ngoc, shownNt('ao')]).toEqual([20, 'ao_mac_van']);
    expect(buyNt('ao_mac_van')).toBe(false);
    ownNt('ao_dao_yeu');
    // đang có món mặc rồi thì món mới chỉ vào tủ
    expect(shownNt('ao')).toBe('ao_mac_van');
    wearNt('ao_dao_yeu');
    expect(shownNt('ao')).toBe('ao_dao_yeu');
    hideSlot('ao');
    expect(shownNt('ao')).toBeNull();
    wearNt('ao_mac_van');
    expect(shownNt('ao')).toBe('ao_mac_van');
    wearNt('ao_mac_van');
    expect(shownNt('ao')).toBeNull();
    expect(wearNt('lung_canh_hac')).toBe(false);
    expect(JSON.stringify(heroStats())).toBe(before);
    expect(news.some((n: any) => String(n.s ?? n.text).includes('Mặc Vân Bào'))).toBe(true);
  });

  it('áo thay hình áo, đai, giày; đồ cài thay mũ; đồ treo hông vẫn còn', () => {
    const it = (b: string) => ({ b, g: 0, r: 0, id: 1 }) as any;
    const eq = { ao: it('huyen_quy_giap'), mu: it('truc_lap'), giay: it('tuyet_hai') } as any;
    const base = outfitOf(build, eq);
    const o = dressUp(base, eq, { ao: 'ao_mac_van', dau: 'dau_dai_lua', lung: 'lung_canh_hac' });
    expect(o.wear.slice(-3)).toEqual(['ao_mac_van', 'dau_dai_lua', 'lung_canh_hac']);
    expect(dressUp(base, eq, {}).wear).toEqual(base.wear);
  });

  it('món nào cũng vẽ được lên cả bảy dáng, đủ ba hướng, không tràn khung', () => {
    const dir = `${ROOT}public/assets/hinh/than/`;
    const sheet: BodySheet = JSON.parse(readFileSync(`${dir}than.json`, 'utf8'));
    const read = (n: string) => {
      const p = readPng(`${dir}${n}.png`);
      return toPix(p.rgba, p.w, p.h);
    };
    const bodies: Partial<Record<BodyId, Pix>> = {};
    const mk = new HeroMaker(sheet, (b) => (bodies[b] ??= read(b)), read('do'));
    const count = (p: Pix) => p.d.reduce((n, v) => n + +(v != 0), 0);
    const worn = Object.entries(NGOAI_TRANG).filter(([, d]) => d.mac?.do);
    expect(worn.length).toBeGreaterThanOrEqual(11);
    for (const [id, d] of worn) {
      for (const r of [0, 1, 2]) {
        const f = `${d.mac!.do}/${r}`;
        expect(sheet.do[f], f).toBeTruthy();
        for (const k of [f, `${f}x`].filter((q) => d.o == 'lung' && sheet.do[q])) {
          const [, , w, h, neo] = sheet.do[k];
          // vai nằm quanh dòng 60 của khung 104 x 108; tràn mép trên hay hai bên là bị cắt cụt
          expect(w, k).toBeLessThanOrEqual(CW - 4);
          expect(neo, k).toBeLessThanOrEqual(56);
          expect(h - neo, k).toBeLessThanOrEqual(CH - 62);
        }
      }
      for (const body of Object.keys(BODIES) as BodyId[]) {
        const o = outfitOf({ ...build, look: { ...build.look, body } }, {});
        const on = dressUp(o, {}, { [d.o]: id });
        const [a, b] = [mk.frame(o, o.hold[0], 0, 0), mk.frame(on, on.hold[0], 0, 0)];
        const more = d.o == 'lung' ? 120 : 0;
        expect(count(b) - count(a), `${id} ${body}`).toBeGreaterThanOrEqual(more);
        expect(
          b.d.some((v, i) => v != a.d[i]),
          `${id} ${body}`,
        ).toBe(true);
      }
    }
  });
});

describe('bản lưu 14', () => {
  it('bản 13 lên 14 thêm sổ và tủ trống, giữ nguyên phần cũ', () => {
    const s = createNewSave(1, build, 'Vân Hạc') as any;
    const old = JSON.parse(JSON.stringify(s));
    old.version = 13;
    delete old.progress.pl;
    delete old.progress.nt;
    old.progress.coin = 777;
    const m = migrateSave(old) as any;
    expect(m.status).toBe('ok');
    const r = validateSave(m.save);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value.version).toBe(SAVE_VERSION);
      expect(r.value.progress.coin).toBe(777);
      expect(r.value.progress.pl.ngoc).toBe(0);
      expect(r.value.progress.nt).toEqual({ co: [], mac: {}, an: [] });
    }
  });

  it('lưu rồi đọc lại còn nguyên; món lạ thì bỏ, số âm thì báo lỗi', () => {
    fixNow(at(2026, 12, 25));
    syncDay();
    syncLe();
    addLe(30);
    ownNt('lung_canh_hac');
    const s = createNewSave(1, build, 'Vân Hạc') as any;
    s.progress = cloneProgressSave(prog as any);
    const back = validateSave(JSON.parse(JSON.stringify(s)));
    expect(back.ok).toBe(true);
    if (back.ok) {
      expect(back.value.progress.pl).toEqual(prog.pl);
      expect(back.value.progress.nt).toEqual(prog.nt);
    }
    const odd = JSON.parse(JSON.stringify(s));
    odd.progress.nt.co.push('ao_khong_co');
    odd.progress.nt.mac.ao = 'lung_canh_hac';
    const r = validateSave(odd);
    expect(r.ok && r.value.progress.nt).toEqual({ co: ['lung_canh_hac'], mac: { lung: 'lung_canh_hac' }, an: [] });
    odd.progress.pl.ngoc = -5;
    expect(validateSave(odd).ok).toBe(false);
  });

  it('chữ đồng hồ', () => {
    expect([clockText(65_000), clockText(3_723_000), clockText(3 * 86_400_000 + 4 * 3_600_000), dayText(20261225)]).toEqual([
      '1:05',
      '1:02:03',
      '3 ngày 4 giờ',
      '25/12',
    ]);
    expect(world.zone).toBeTruthy();
  });
});
