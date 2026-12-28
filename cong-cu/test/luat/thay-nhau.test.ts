// Thấy nhau trong khu (O07A, docs/55): ván dựng lại của người khác không đụng tới ván của mình, tin bẩn bị bỏ, đường đi phát lại mượt, càng đông gửi càng thưa.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  CO,
  DUNG_HINH,
  IM_LANG_MS,
  TOI_DA,
  anDongDao,
  dongDao,
  dongDaoNoi,
  dongDaoRoi,
  gapDongDao,
  hienLaiHet,
  nhanLo,
  quenDongDao,
  stepDongDao,
  timDongDao,
  type GioiThieu,
} from '../../../src/core/dong-dao';
import { on } from '../../../src/core/events';
import { spawnFoe } from '../../../src/core/foes';
import { DONG, batGhi, datGioGhi, layDong } from '../../../src/core/ghi-dong';
import { dodgeRoll } from '../../../src/core/hero-actions';
import { keys } from '../../../src/core/input';
import { enterZone } from '../../../src/core/packs';
import { cloneProgress, defaultProgress, prog, setProgress } from '../../../src/core/progress';
import { build, game, setHeroName, trongVan } from '../../../src/core/state';
import { opts } from '../../../src/core/tuy-chon';
import { COMBOS } from '../../../src/data/combos';
import { LOI_NOI } from '../../../src/data/loi-noi';
import { SKILLS } from '../../../src/data/skills';
import type { KenhKhu } from '../../../src/net/kenh-khu';
import { moKenhMang } from '../../../src/net/kenh-khu';
import { dungKenh, nhipGui, noiCau, tickKhu } from '../../../src/net/noi-khu';
import { BAN_TIN, docTin, goiGioiThieu, goiHoi, goiLo, goiNoi, goiRoi, maPhien } from '../../../src/net/tin-khu';
import { cloneBuild, createDefaultBuild } from '../../../src/save/schema';
import { SKILL_CAST, castNow } from '../../../src/skills';
import type { Build } from '../../../src/types';
import { WEAPONS_ALL, dummies, open, release, run } from '../san';

const A = 'aaaaaaaaaaaa';
const B = 'bbbbbbbbbbbb';
const gt = (over: Partial<GioiThieu> = {}, b: Partial<Build> = {}): GioiThieu => ({
  ten: 'Lâm Phong',
  build: { ...createDefaultBuild(), wp: ['kiem', 'cung'], root: ['hoa', 'loi'], path: ['linh', 'the'], ...b },
  realm: 3,
  stage: 2,
  eq: { wp: 'tinh_lac_kiem' },
  nt: {},
  mon: null,
  thu: { ky: null, linh: null },
  ...over,
});
const moc = (t: number, x: number, y: number, co = 0, a = 0) => ({ t, x, y, a, co });
const giay = (s: number, tu = 0, f?: (t: number) => void) => {
  for (let i = 1; i <= s * 60; i++) {
    const t = tu + (i * 1000) / 60;
    f?.(t);
    stepDongDao(t, 1 / 60);
  }
};

beforeEach(() => {
  setProgress({ ...defaultProgress(), realm: 2, stage: 1 });
  open({ wp: ['kiem', 'truong'], root: ['bang'] }, 'world', 7);
  enterZone('bt_nguyen', null, '', { x: 600, y: 480 });
  quenDongDao();
  hienLaiHet();
});
afterEach(() => {
  dungKenh(null);
  quenDongDao();
  batGhi(false);
  setHeroName('');
  opts.nguoi = 'du';
  release();
  setProgress(defaultProgress());
});

describe('ván dựng lại của người khác', () => {
  it('mọi chiêu của mọi vũ khí chạy trong ván đó đều không đụng tới ván, tiến trình, bộ nhân vật của mình, không báo gì cho giao diện', () => {
    dummies([
      [40, 0],
      [60, 20],
    ]);
    const nghe = vi.fn();
    for (const k of ['loadout', 'hurt', 'quest', 'progress', 'over', 'gear']) on(k, nghe);
    const chup = () =>
      JSON.stringify({
        f: game.foes.map((e) => [e.x, e.y, e.hp, e.mark, e.burn, e.stun]),
        p: { ...game.p },
        s: game.seals.length,
        fx: game.fx.length,
        d: game.shots.length,
        sh: game.shake,
        st: game.stop,
        k: game.kills,
        pr: cloneProgress(prog),
        b: cloneBuild(build),
      });
    const truoc = chup();
    for (const w of WEAPONS_ALL) {
      gapDongDao(A, gt({}, { wp: [w] }), 0);
      const o = timDongDao(A)!;
      nhanLo(A, { t: 1000, moc: [moc(1000, 640, 480)], dong: [] }, 1000);
      stepDongDao(1600, 1 / 60);
      const ks = Object.keys(SKILLS).filter(
        (k) => k in SKILL_CAST && (k.startsWith(w + '_') || !WEAPONS_ALL.some((q) => k.startsWith(q + '_'))),
      );
      expect(ks.length).toBeGreaterThan(5);
      for (const k of ks) {
        trongVan(o.van, () => {
          if (!game.foes.length) spawnFoe('coc', 670, 480);
          castNow(k, game.foes[0]);
        });
        for (let i = 0; i < 200; i++) stepDongDao(1600 + i * 16, 1 / 60);
      }
      quenDongDao();
    }
    expect(chup()).toBe(truoc);
    expect(nghe).not.toHaveBeenCalled();
  }, 60000);

  it('hàm bên trong ném lỗi thì vẫn trả lại đúng ván của mình', () => {
    gapDongDao(A, gt(), 0);
    const [g, b, p] = [game, build, prog];
    expect(() =>
      trongVan(timDongDao(A)!.van, () => {
        expect(game).not.toBe(g);
        throw new Error('hỏng');
      }),
    ).toThrow('hỏng');
    expect([game === g, build === b, prog === p]).toEqual([true, true, true]);
  });

  it('đủ sáu vũ khí: đòn thường, trọng kích, lướt, chiêu gửi sang đều dựng lại được trong ván kia', () => {
    for (const w of WEAPONS_ALL) {
      quenDongDao();
      gapDongDao(A, gt({}, { wp: [w] }), 0);
      const o = timDongDao(A)!;
      const dong = [
        ...COMBOS[w].map((_, i) => ({ t: 1000 + i * 420, k: DONG.danh, v: i, a: 0, x: 40, y: 0 })),
        { t: 3200, k: DONG.trong, v: 2, a: 0, x: 40, y: 0 },
        { t: 3900, k: DONG.luot, v: 0, a: 1, x: 0, y: 0 },
        { t: 4100, k: DONG.danh, v: 9, a: 0, x: 40, y: 0 },
        { t: 4600, k: DONG.chieu, v: `${w}_h`, a: 0, x: 60, y: 10 },
      ];
      nhanLo(A, { t: 900, moc: [moc(900, 640, 480)], dong: [] }, 900);
      let vung = 0;
      let hieu = 0;
      let luot = 0;
      for (let t = 900; t < 7000; t += 1000 / 60) {
        if (Math.floor(t / 200) !== Math.floor((t - 1000 / 60) / 200)) {
          nhanLo(A, { t, moc: [moc(t, 640, 480)], dong: dong.filter((d) => d.t > t - 200 && d.t <= t) }, t);
        }
        stepDongDao(t, 1 / 60);
        if (o.van.game.p.swing) vung++;
        if (o.van.game.p.dash) luot++;
        hieu = Math.max(hieu, o.van.game.fx.length);
      }
      expect(vung, `${w} vung vũ khí`).toBeGreaterThan(30);
      expect(luot, `${w} lướt`).toBeGreaterThan(5);
      expect(hieu, `${w} có hiệu ứng`).toBeGreaterThan(3);
    }
  });
});

describe('phát lại đường đi', () => {
  it('tin tới giật cục, sai thứ tự mà người vẫn đi đều, không nhảy, dừng đúng chỗ', () => {
    gapDongDao(A, gt(), 0);
    // người kia đi thẳng sang phải 96 đơn vị mỗi giây trong 3 giây, mỗi 100 ms một mốc, gửi mỗi 200 ms, đường truyền trễ 80 tới 180 ms
    const lo: { toi: number; t: number; ms: number[] }[] = [];
    for (let t = 200; t <= 3000; t += 200) lo.push({ toi: t + 80 + ((t / 200) % 3) * 50, t, ms: [t - 100, t] });
    lo.sort((a, b) => a.toi - b.toi);
    const xs: number[] = [];
    let i = 0;
    for (let t = 0; t < 4600; t += 1000 / 60) {
      while (i < lo.length && lo[i].toi <= t) {
        const q = lo[i++];
        nhanLo(A, { t: q.t, moc: q.ms.map((m) => moc(m, 400 + m * 0.096, 480)), dong: [] }, t);
      }
      stepDongDao(t, 1 / 60);
      const o = timDongDao(A)!;
      if (o.moc.length && o.hien > 0.3) xs.push(o.van.game.p.x);
    }
    const buoc = xs.slice(1).map((x, k) => x - xs[k]);
    expect(Math.max(...buoc), 'không nhảy cóc').toBeLessThan(6);
    expect(Math.min(...buoc), 'không giật lùi').toBeGreaterThan(-0.01);
    expect(xs.at(-1)).toBeCloseTo(400 + 288, 0);
  });

  it('đứng yên rồi mới đi thì không trượt từ từ; hóa hình, thiền, đổi vũ khí đi theo cờ', () => {
    gapDongDao(A, gt({}, { org: 'yeu', beast: 'ho' }), 0);
    const o = timDongDao(A)!;
    nhanLo(A, { t: 0, moc: [moc(0, 500, 480)], dong: [] }, 0);
    giay(1, 0, (t) => Math.floor(t / 200) !== Math.floor((t - 17) / 200) && nhanLo(A, { t, moc: [], dong: [] }, t));
    expect(o.van.game.p.x).toBe(500);
    expect(o.van.game.p.moving).toBe(false);
    nhanLo(A, { t: 1100, moc: [moc(1050, 500, 480), moc(1100, 505, 480, CO.yeu | CO.phu)], dong: [] }, 1100);
    giay(0.9, 1100);
    expect(o.van.game.p.form).toBeGreaterThan(0);
    expect(o.van.game.p.weaponIdx).toBe(1);
    nhanLo(A, { t: 2100, moc: [moc(2100, 505, 480, 0)], dong: [] }, 2100);
    giay(1.2, 2100);
    expect(o.van.game.p.form).toBeLessThanOrEqual(0);
    expect(o.van.game.p.weaponIdx).toBe(0);
  });

  it('im lặng quá lâu, rời khu, hoặc bị ẩn thì biến mất; ẩn rồi thì tin sau không gọi về được', () => {
    for (const id of [A, B]) {
      gapDongDao(id, gt(), 0);
      nhanLo(id, { t: 0, moc: [moc(0, 500, 480)], dong: [] }, 0);
    }
    giay(2);
    expect(dongDao().map((o) => o.hien > 0.9)).toEqual([true, true]);
    dongDaoRoi(A);
    giay(1.2, 2000);
    expect(dongDao().map((o) => o.id)).toEqual([B]);
    giay(2, IM_LANG_MS);
    expect(dongDao()).toHaveLength(0);
    gapDongDao(B, gt(), 20000);
    anDongDao(B);
    gapDongDao(B, gt(), 20100);
    expect(nhanLo(B, { t: 1, moc: [], dong: [] }, 20200)).toBe(true);
    expect(dongDao()).toHaveLength(0);
    // sang khu khác thì mã phiên của người đó đổi, vẫn phải ẩn
    quenDongDao();
    gapDongDao(A, gt(), 21000);
    expect(dongDao()).toHaveLength(0);
    gapDongDao(A, gt({ ten: 'Tô Nguyệt' }), 21000);
    expect(dongDao()).toHaveLength(1);
  });

  it(`theo dõi tối đa ${TOI_DA} người, dựng hình ${DUNG_HINH} người gần nhất, mỗi người một bộ khung riêng`, () => {
    for (let i = 0; i < 40; i++) {
      const id = `nguoi${String(i).padStart(6, '0')}`;
      gapDongDao(id, gt(), 0);
      nhanLo(id, { t: 0, moc: [moc(0, 600 + i * 20, 480)], dong: [] }, 0);
    }
    giay(1);
    expect(dongDao()).toHaveLength(TOI_DA);
    const gan = dongDao().filter((o) => o.gan);
    expect(gan).toHaveLength(DUNG_HINH);
    expect(Math.max(...gan.map((o) => o.xa))).toBeLessThan(
      Math.min(
        ...dongDao()
          .filter((o) => !o.gan)
          .map((o) => o.xa),
      ) + 0.01,
    );
    expect(new Set(gan.map((o) => o.van.game.khung)).size).toBe(DUNG_HINH);
    expect(game.others).toHaveLength(TOI_DA);
  });
});

describe('khuôn tin', () => {
  it('đóng rồi mở lại được y nguyên: giới thiệu, lô, câu nói, hỏi, rời', () => {
    const g = gt({ nt: {}, mon: 'bach_hoa' });
    expect(docTin(JSON.parse(JSON.stringify(goiGioiThieu(A, g, true))))).toEqual({ k: 'n', id: A, hoi: true, gt: g });
    const lo = {
      t: 5000,
      moc: [moc(4900, 100.5, 200, CO.thien, 1.25), moc(5000, 110, 200)],
      dong: [
        { t: 4950, k: DONG.chieu, v: 'kiem_h', a: 0.5, x: 40, y: -10 },
        { t: 4980, k: DONG.danh, v: 2, a: 0.5, x: 40, y: -10 },
        { t: 4990, k: DONG.bay, v: 1.2, a: 0, x: 300, y: -200 },
      ],
    };
    expect(docTin(JSON.parse(JSON.stringify(goiLo(A, lo))))).toEqual({ k: 'd', id: A, lo });
    expect(docTin(goiNoi(A, 2))).toEqual({ k: 'l', id: A, cau: 2 });
    expect(docTin(goiHoi(A, B))).toEqual({ k: 'h', id: A, ai: B });
    expect(docTin(goiRoi(A))).toEqual({ k: 'r', id: A });
  });

  it('tin bẩn: sai khuôn, khác bản, mã lạ, số vô cùng, chữ chèn mã đều không lọt', () => {
    for (const x of [
      null,
      1,
      'a',
      [],
      {},
      { v: BAN_TIN },
      { v: BAN_TIN, k: 'n', i: 'x' },
      { v: BAN_TIN + 1, k: 'r', i: A },
      { v: BAN_TIN, k: 'zz', i: A },
    ])
      expect(docTin(x), JSON.stringify(x)).toBeNull();
    const g = goiGioiThieu(A, gt(), false) as any;
    expect(docTin({ ...g, g: { ...g.g, build: { ...g.g.build, root: ['x'] } } })).toBeNull();
    expect(docTin({ ...g, g: { ...g.g, realm: NaN } })).toBeNull();
    const ban = docTin({
      ...g,
      g: {
        ...g.g,
        ten: '<img src=x onerror=alert(1)>',
        eq: { wp: 'khong_co', mu: 'tinh_lac_kiem', ao: '__proto__' },
        nt: { ao: 'constructor' },
        mon: 'zz',
        thu: { ky: 'lam_ho', linh: 'constructor' },
      },
    }) as any;
    expect([ban.gt.ten, ban.gt.eq, ban.gt.nt, ban.gt.mon]).toEqual(['Đạo hữu', {}, {}, null]);
    // linh thú không cưỡi được, mã lạ thì bỏ (T59)
    expect(ban.gt.thu).toEqual({ ky: null, linh: null });
    const cuoi = docTin(goiGioiThieu(A, gt({ thu: { ky: 'tu_su', linh: 'lam_ho' } }), false)) as any;
    expect(cuoi.gt.thu).toEqual({ ky: 'tu_su', linh: 'lam_ho' });
    const lo = docTin({
      v: BAN_TIN,
      k: 'd',
      i: A,
      t: 1000,
      m: [[0, 1e99, 5, 0, 0], [0, Infinity, 5, 0, 0], 'x', [0, 5, 5, 0, 99]],
      d: [
        [0, DONG.chieu, 'toString', 0, 0, 0],
        [0, DONG.chieu, 'kiem_h', 0, 9e9, 0],
        [0, 77, 1, 0, 0, 0],
      ],
    }) as any;
    expect(lo.lo.moc.map((m: any) => [m.x, m.y, m.co])).toEqual([
      [4000, 5, 0],
      [5, 5, CO.yeu | CO.thien | CO.phu | CO.cuoi | CO.guc],
    ]);
    expect(lo.lo.dong.map((d: any) => [d.v, d.x])[0]).toEqual(['kiem_h', 420]);
    expect(docTin({ v: BAN_TIN, k: 'd', i: A, t: 1, m: new Array(500).fill([0, 1, 1, 0, 0]), d: [] })).toBeNull();
    for (const c of [-1, 1.5, LOI_NOI.length, 'a', NaN]) expect(docTin({ v: BAN_TIN, k: 'l', i: A, c }), String(c)).toBeNull();
    expect(new Set(Array.from({ length: 200 }, maPhien)).size).toBe(200);
  });
});

describe('nối trong khu', () => {
  /** Hai đầu nối thẳng với nhau, ghi lại mọi tin đã gửi */
  function duong() {
    const gui: any[] = [];
    let nhan: (t: unknown) => void = () => {};
    let khu = '';
    let dong = 0;
    const mo = (k: string, f: (t: unknown) => void): KenhKhu => {
      khu = k;
      nhan = f;
      return { thong: () => true, gui: (t) => gui.push(JSON.parse(JSON.stringify(t))), dong: () => dong++ };
    };
    return {
      mo,
      gui,
      den: (t: unknown) => nhan(t),
      get khu() {
        return khu;
      },
      get dong() {
        return dong;
      },
    };
  }
  const chay = (s: number, f?: () => void) => {
    for (let i = 0; i < s * 60; i++) {
      f?.();
      run(1 / 60);
      tickKhu(1 / 60);
    }
  };

  it('vào khu thì chào và hỏi ai đang ở đây; người khác hỏi thì trả lời; sang khu khác thì báo rời và mở kênh mới', () => {
    const d = duong();
    setHeroName('Vân Hạc');
    dungKenh(d.mo);
    game.foes = [];
    chay(0.2);
    expect(d.khu).toBe('bt_nguyen');
    expect([d.gui[0].k, d.gui[0].h]).toEqual(['n', 1]);
    expect(docTin(d.gui[0])).toMatchObject({ gt: { ten: 'Vân Hạc', realm: 2 } });
    const truoc = d.gui.length;
    d.den(goiGioiThieu(A, gt(), true));
    chay(1);
    expect(d.gui.slice(truoc).some((t) => t.k === 'n' && t.h === 0)).toBe(true);
    expect(dongDao()).toHaveLength(1);
    enterZone('bt_thon', null);
    chay(0.2);
    expect(d.khu).toBe('bt_thon');
    expect(d.dong).toBe(1);
    expect(d.gui.some((t) => t.k === 'r')).toBe(true);
    expect(dongDao()).toHaveLength(0);
  });

  it('đang đứng yên mà có người mới vào thì gửi ngay chỗ mình đứng kèm lời chào, không bắt họ chờ nhịp báo 4 giây', () => {
    const d = duong();
    setHeroName('Vân Hạc');
    dungKenh(d.mo);
    game.foes = [];
    chay(0.6);
    d.den(goiGioiThieu(A, gt(), true));
    chay(0.1 / 6);
    d.gui.length = 0;
    chay(0.8);
    const chao = d.gui.findIndex((t) => t.k === 'n');
    expect(chao).toBeGreaterThanOrEqual(0);
    expect(d.gui[chao + 1]?.k, 'chào xong phải có chỗ đứng').toBe('d');
    const lo = docTin(d.gui[chao + 1]) as any;
    expect(lo.lo.moc[0]).toMatchObject({ x: Math.round(game.p.x * 10) / 10, y: Math.round(game.p.y * 10) / 10 });
  });

  it('gửi đúng động tác vừa làm; người lạ gửi lô mà chưa chào thì hỏi tên, mỗi ba giây một lần', () => {
    const d = duong();
    setHeroName('Vân Hạc');
    dungKenh(d.mo);
    dummies([[40, 0]]);
    chay(0.2);
    d.den(goiGioiThieu(A, gt(), false));
    keys.KeyJ = 1;
    chay(1.5);
    release();
    dodgeRoll();
    castNow('kiem_k', game.foes[0]);
    chay(0.6);
    const dong = d.gui.filter((t) => t.k === 'd').flatMap((t) => t.d);
    expect(dong.filter((q) => q[1] === DONG.danh).length).toBeGreaterThan(2);
    expect(dong.some((q) => q[1] === DONG.luot)).toBe(true);
    expect(dong.some((q) => q[1] === DONG.chieu && q[2] === 'kiem_k')).toBe(true);
    d.gui.length = 0;
    for (let i = 0; i < 20; i++) {
      d.den(goiLo(B, { t: 100 + i * 100, moc: [moc(100, 1, 1)], dong: [] }));
      chay(0.1);
    }
    expect(d.gui.filter((t) => t.k === 'h' && t.a === B)).toHaveLength(1);
  });

  it('càng đông gửi càng thưa: tổng số tin mỗi giây trong khu luôn dưới trần của gói miễn phí', () => {
    // một tin đi tới n - 1 người và tính thêm lượt gửi: n người, mỗi người 1000/nhịp tin mỗi giây
    for (let n = 2; n <= 20; n++) {
      const tong = n * (1000 / nhipGui(n)) * n;
      expect(tong, `${n} người`).toBeLessThan(n <= 9 ? 101 : 340);
    }
    expect(nhipGui(2)).toBeLessThan(200);
    const d = duong();
    setHeroName('Vân Hạc');
    dungKenh(d.mo);
    game.foes = [];
    chay(0.2);
    d.gui.length = 0;
    keys.KeyD = 1;
    chay(8);
    release();
    expect(d.gui.length, 'một mình thì chỉ báo còn đây').toBeLessThanOrEqual(3);
  });

  it('bí cảnh là chỗ riêng, tắt trong Cài đặt là không nối; câu nói phải nghỉ mới nói tiếp', () => {
    const d = duong();
    setHeroName('Vân Hạc');
    dungKenh(d.mo);
    chay(0.2);
    d.den(goiGioiThieu(A, gt(), false));
    expect(noiCau(0)).toBe(LOI_NOI[0]);
    expect(noiCau(1)).toBeNull();
    chay(2.1);
    expect(noiCau(1)).toBe(LOI_NOI[1]);
    d.den(goiNoi(A, 3));
    expect(timDongDao(A)!.noi!.chu).toBe(LOI_NOI[3]);
    opts.nguoi = 'tat';
    chay(0.1);
    expect(d.dong).toBe(1);
    expect(dongDao()).toHaveLength(0);
    opts.nguoi = 'du';
    enterZone('vt_tuyet', null);
    chay(0.2);
    expect(d.dong).toBe(1);
    expect(d.khu).toBe('bt_nguyen');
  });

  it('một người gửi dồn dập thì phần quá mức bị bỏ', () => {
    const d = duong();
    setHeroName('Vân Hạc');
    dungKenh(d.mo);
    chay(0.2);
    d.den(goiGioiThieu(A, gt(), false));
    for (let i = 0; i < 500; i++) d.den(goiNoi(A, i % LOI_NOI.length));
    dongDaoNoi(A, 'chốt');
    for (let i = 0; i < 50; i++) d.den(goiNoi(A, 0));
    expect(timDongDao(A)!.noi!.chu).toBe('chốt');
  });

  it('kênh Supabase: nối xong mới gửi, đóng thì gỡ kênh, không nối được thì im lặng', async () => {
    let trangThai: (s: string) => void = () => {};
    let nhanTin: (m: { payload?: unknown }) => void = () => {};
    const gui: any[] = [];
    let go = 0;
    const kenh: any = {
      on: (_: string, __: unknown, f: any) => ((nhanTin = f), kenh),
      subscribe: (f: any) => ((trangThai = f), kenh),
      send: async (m: any) => void gui.push(m),
    };
    const may: any = { channel: vi.fn(() => kenh), removeChannel: async () => void go++ };
    const den: unknown[] = [];
    const k = moKenhMang(async () => may)('bt_thon', (t) => den.push(t));
    k.gui({ a: 1 });
    await Promise.resolve();
    await Promise.resolve();
    expect([k.thong(), gui.length]).toEqual([false, 0]);
    trangThai('SUBSCRIBED');
    k.gui({ a: 2 });
    nhanTin({ payload: { b: 1 } });
    expect(gui).toEqual([{ type: 'broadcast', event: 't', payload: { a: 2 } }]);
    expect(den).toEqual([{ b: 1 }]);
    k.dong();
    k.gui({ a: 3 });
    expect([gui.length, go, k.thong()]).toEqual([1, 1, false]);
    const hong = moKenhMang(async () => Promise.reject(new Error('mạng')))('x', () => {});
    await Promise.resolve();
    expect(hong.thong()).toBe(false);
  });
});

it('ghi động tác: không ai xem thì không ghi, trong ván người khác thì không ghi', () => {
  dummies([[40, 0]]);
  castNow('kiem_k', game.foes[0]);
  expect(layDong()).toEqual([]);
  batGhi(true);
  datGioGhi(123);
  castNow('kiem_k', game.foes[0]);
  expect(layDong()).toMatchObject([{ t: 123, k: DONG.chieu, v: 'kiem_k', x: 40, y: 0 }]);
  gapDongDao(A, gt(), 0);
  const o = timDongDao(A)!;
  nhanLo(A, { t: 0, moc: [moc(0, 500, 480)], dong: [{ t: 0, k: DONG.chieu, v: 'kiem_k', a: 0, x: 30, y: 0 }] }, 0);
  giay(1);
  expect(o.van.game.casts).toBe(1);
  expect(layDong()).toEqual([]);
});
