// Tổ đội đông người và tin bẩn (O07B, docs/58): đủ bốn người, vào cùng lúc, ba người chuyền nhau một con; khuôn tin của tổ không cho thứ gì lạ lọt vào.
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import type { LoSan } from '../../../src/types';
import { CT_MAX, SO_HE } from '../../../src/core/roi-thu';
import { ZONES } from '../../../src/data/the-gioi/dai-luc';
import { TO_CHIA, TO_DU, TO_THU } from '../../../src/data/to-doi';
import { BAN_TIN, docTin, goiMoi, goiTraLoi } from '../../../src/net/tin-khu';
import { CONG_MAX, docTinTo, goiRoiTo, goiSanChung, goiTinhHinh, type TinhHinh } from '../../../src/net/tin-to';
import { Mang, lapTo, vaoKhu, type May } from '../nhieu-may';

const X = 'aaaaaaaaaaaa';
const Y = 'bbbbbbbbbbbb';

describe('năm người', () => {
  const mang = new Mang();
  const TEN = ['Vân Hạc', 'Tô Nguyệt', 'Lâm Phong', 'Mộ Thanh', 'Diệp Trần'];
  let m: May[];
  beforeAll(async () => {
    m = [];
    for (const t of TEN) m.push(await mang.them(t));
  }, 90000);
  afterAll(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
  });
  const SOI = 'bt_nguyen_soi_2#4';
  const ten = (x: May) =>
    x.m.toDoi
      .nguoiTo()
      .map((n) => n.ten)
      .sort();
  const vao = () => {
    mang.xoa();
    for (const x of m) x.kho.clear();
    m.forEach((x, i) => vaoKhu(x, 'bt_nguyen', { x: 520 + i * 40, y: 620 }, { realm: 1, stage: 3 }));
    for (const x of m) x.g.foes = x.g.foes.filter((e) => e.ma === SOI);
    for (const x of m) Object.assign(x.thu(SOI)!, { x: 2000, y: 2000, home: { x: 2000, y: 2000 }, aggro: false });
  };
  const khoe = () => {
    for (const x of m) if (!x.g.guc) x.p.hp = x.p.max;
  };

  it(`tổ có tối đa ${TO_DU} người: đủ rồi thì không mời thêm được; lọt vào người thứ năm thì người vào sau cùng tự rời`, () => {
    vao();
    lapTo(mang, m[0], m[1], m[2], m[3]);
    for (const x of m.slice(0, 4)) expect(ten(x)).toHaveLength(3);
    const id = m[0].m.dongDao.dongDao().find((o) => o.gt.ten === TEN[4])!.id;
    expect(m[0].m.to.denyMoi(id)).toBe(`Tổ đã đủ ${TO_DU} người`);
    // người thứ tư rời rồi hai người cùng vào một lúc
    mang.trong(m[3], () => m[3].m.to.roiTo());
    mang.chay(0.5);
    const to = m[0].m.toDoi.maTo();
    for (const [i, luc] of [
      [3, 1000],
      [4, 2000],
    ]) {
      const x = m[i];
      x.m.state.setHeroName('');
      mang.chay(0.1);
      x.kho.set(
        'lkk_to',
        JSON.stringify({ to, toi: (i === 3 ? 'c' : 'd').repeat(12), ten: TEN[i], vaoLuc: Date.now() + luc, luc: Date.now() }),
      );
      x.m.state.setHeroName(TEN[i]);
    }
    mang.chay(6);
    expect(m[3].m.toDoi.maTo()).toBe(to);
    expect(m[4].m.toDoi.maTo()).toBe('');
    for (const x of m.slice(0, 4))
      expect(ten(x)).toEqual(
        TEN.slice(0, 4)
          .filter((t) => t !== x.ten)
          .sort(),
      );
  });

  it('bốn người cùng đánh một con: luôn đúng một người giữ, máu ai cũng thấy như nhau, gục thì mỗi người 65%', () => {
    vao();
    lapTo(mang, m[0], m[1], m[2], m[3]);
    const to = m.slice(0, 4);
    to.forEach((x, i) => {
      Object.assign(x.thu(SOI)!, { x: 600, y: 480, home: { x: 600, y: 480 }, hp: 90000, max: 90000 });
      x.p.x = 560 + i * 26;
      x.p.y = 520;
    });
    let tong = 0;
    const danh = (x: May, d: number) => {
      tong += d;
      mang.trong(x, () => x.m.damage.applyDamage(x.thu(SOI)!, d));
    };
    mang.chay(1, khoe);
    const giu = () => to.filter((x) => !x.thu(SOI)!.chu && x.thu(SOI)!.aggro);
    const ai = new Set<string>();
    // lần lượt từng người đánh mạnh hơn hẳn người đang bị đuổi, để con thú chuyền tay hết một vòng
    for (const x of to) {
      const con = giu()[0].thu(SOI)!;
      danh(x, Math.ceil(((con.thu?.[''] ?? con.max * 0.02) * TO_THU.hon + con.max * 0.02) * 1.3));
      mang.chay(4.2, khoe);
      expect(giu()).toHaveLength(1);
      ai.add(giu()[0].ten);
      for (const y of to) expect(Math.abs(90000 - y.thu(SOI)!.hp - tong), y.ten).toBeLessThan(2);
    }
    expect(ai.size).toBe(4);
    // người thứ năm không cùng tổ thì con sói bên máy họ chẳng liên quan
    expect([m[4].thu(SOI)!.chu, m[4].thu(SOI)!.hp]).toEqual([undefined, m[4].thu(SOI)!.max]);
    const x = to[1];
    const e = x.thu(SOI)!;
    const cong = mang.trong(x, () =>
      x.m.tienTrinh.killExp(x.m.loot.killInfoOf(e), { org: x.m.state.build.org, roots: x.m.state.build.root.length }),
    );
    const truoc = x.prog.exp + x.prog.linhKhi;
    danh(to[2], 90000);
    mang.chay(0.8, khoe);
    expect(to.map((q) => q.g.kills)).toEqual([1, 1, 1, 1]);
    expect((x.prog.exp + x.prog.linhKhi - truoc) / cong / (x.p.expMul ?? 1)).toBeCloseTo(TO_CHIA[3], 2);
  });
});

describe('khuôn tin của tổ', () => {
  const n: TinhHinh = {
    ten: 'Tô Nguyệt',
    realm: 2,
    stage: 3,
    khu: 'bt_nguyen',
    phien: Y,
    x: 500,
    y: 480,
    hp: 0.52,
    guc: false,
    the: false,
    lau: 1766600000000,
  };
  const san: LoSan = {
    so: 12,
    nghi: false,
    xong: [[Y, 7]],
    quai: [{ ma: 'bt_nguyen_soi_2#4', x: 600.5, y: 480, a: 1.25, hp: 0.1234, co: 5, bac: 2, an: 3, goc: 0, bien: 2 }],
    don: [
      {
        ma: 'bt_nhai_boss#0:soi1',
        d: 0.01234,
        kx: 120,
        ky: -40,
        stun: 0.5,
        slow: 1,
        sunder: 0,
        frozen: 0,
        an: -2,
        keo: undefined,
      },
      {
        ma: 'kn88000.1-3:bt_nguyen_soi_1',
        d: 0,
        kx: 0,
        ky: 0,
        stun: 0,
        slow: 0,
        sunder: 0,
        frozen: 0,
        an: -1,
        keo: [500, 480, 0.4],
      },
    ],
    vung: [
      {
        ma: 'bt_nhai_boss#0',
        kind: 'ring_gap',
        lui: 40,
        bao: 1.05,
        cong: 1.05,
        x: 540,
        y: 430,
        r: 112,
        a: 0.5,
        arc: 0.56,
        len: undefined,
        halfW: undefined,
        innerR: 26,
      },
      {
        ma: 'bt_nhai_boss#0',
        kind: 'line',
        lui: 0,
        bao: 0.9,
        cong: 0,
        x: 540,
        y: 430,
        r: 34,
        a: -2.5,
        arc: undefined,
        len: 240,
        halfW: 34,
        innerR: undefined,
      },
    ],
    dan: [{ ma: 'bt_nguyen_uhon_2#1', lui: 16, x: 600, y: 470, v: 140, l: 3, r: 4, cong: 1, k: 'fire', goc: [0.2, 0.5] }],
    bay: [{ lui: 0, k: 'lua', x: 520, y: 500, r: 30, l: 3 }],
    chet: [{ ma: 'bt_nguyen_soi_2#1', chia: [X, Y] }],
    giao: [{ ma: 'bt_nguyen_soi_2#0', cho: Y, hp: 0.5, bac: 1, n: 2, goi: true }],
    cuu: [Y, 0.4],
    cot: 5,
  };
  const lo = { t: 5000, moc: [{ t: 4990, x: 500, y: 480, a: 0.5, co: 8 }], dong: [] };
  const qua = (v: unknown) => JSON.parse(JSON.stringify(v));

  it('đóng rồi mở lại được y nguyên: tình hình, lô cùng săn, rời tổ, lời mời, trả lời', () => {
    expect(docTinTo(qua(goiTinhHinh(X, n, true)))).toEqual({ k: 't', id: X, hoi: true, n });
    expect(docTinTo(qua(goiSanChung(X, Y, 0.75, lo, san)))).toEqual({ k: 's', id: X, phien: Y, hp: 0.75, lo, san });
    expect(docTinTo(qua(goiRoiTo(X)))).toEqual({ k: 'r', id: X });
    expect(docTin(qua(goiMoi(X, Y, 'cccccccccccc')))).toEqual({ k: 'm', id: X, ai: Y, to: 'cccccccccccc' });
    for (const y of [0, 1, 2] as const)
      expect(docTin(qua(goiTraLoi(X, Y, 'cccccccccccc', y)))).toEqual({ k: 'x', id: X, ai: Y, to: 'cccccccccccc', y });
  });

  it('tin bẩn: sai khuôn, khác bản, số vô cùng, mã lạ, mảng quá dài đều không lọt; sức đòn, sát thương bị kẹp', () => {
    const s = qua(goiSanChung(X, Y, 0.75, lo, san));
    const t = qua(goiTinhHinh(X, n, false));
    for (const v of [
      null,
      1,
      'a',
      [],
      {},
      { ...s, v: BAN_TIN - 1 },
      { ...s, i: '<b>' },
      { ...s, p: '' },
      { ...s, n: -Infinity },
      { ...s, h: 'x' },
      { ...s, m: 'x' },
      { ...t, z: '../x' },
      { ...t, p: 'x' },
      { ...t, r: null },
    ])
      expect(docTinTo(v), JSON.stringify(v)?.slice(0, 90)).toBeNull();
    expect((docTinTo({ ...t, n: '<img src=x>' }) as any).n.ten).toBe('Đạo hữu');
    const doc = (o: object) => (docTinTo({ ...s, ...o }) as any).san as LoSan;
    const q = s.q[0];
    expect(
      doc({
        q: [[...q.slice(0, 1), 1e99, NaN, ...q.slice(3)], ['__proto__', ...q.slice(1)], ['a b', ...q.slice(1)], 'x', null, {}],
      }).quai,
    ).toEqual([]);
    expect(doc({ q: new Array(500).fill(q) }).quai).toEqual([]);
    expect(doc({ q: [[q[0], 9e9, -5, 0, 7, 1e9, 9, 99, 99]] }).quai).toEqual([
      { ma: q[0], x: 4000, y: 0, a: 0, hp: 1, co: CT_MAX, bac: 3, an: SO_HE - 1, goc: 7 },
    ]);
    // một người báo đánh mất hơn cả thanh máu thì cũng chỉ là một thanh
    expect(doc({ o: [[s.o[0][0], 50, 9e9, -9e9, 99, 99, 99, 99, 99]] }).don).toEqual([
      { ma: s.o[0][0], d: 1, kx: 600, ky: -600, stun: 4, slow: 8, sunder: 12, frozen: 4, an: SO_HE - 1, keo: undefined },
    ]);
    const u = s.u[0];
    expect(doc({ u: [[u[0], 0, 0, 99, 1e6, 500, 500, 1e6, null, null, null, null, null]] }).vung[0]).toMatchObject({
      kind: 'circle',
      bao: 5,
      cong: CONG_MAX,
      r: 420,
    });
    expect(
      doc({
        u: [
          [u[0], 9, ...u.slice(2)],
          [u[0], 1.5, ...u.slice(2)],
        ],
      }).vung.map((v) => v.kind),
    ).toEqual(['vanh']);
    expect(
      doc({
        b: [
          [...s.b[0].slice(0, 9), new Array(99).fill(0)],
          [...s.b[0].slice(0, 9), ['x']],
        ],
      }).dan,
    ).toEqual([]);
    expect(doc({ y: [[0, 'lua', 1, 1, 1, 1]] }).bay).toEqual([]);
    expect(doc({ c: [['x#1', [X, 'zz']]], j: [['x#1', 'zz', 1, 1, 0, 0]], e: ['zz', 1], x: [['zz', 1]], w: 'x' })).toMatchObject({
      chet: [],
      giao: [],
      cuu: null,
      xong: [],
      cot: 0,
    });
    for (const [a, o] of [
      ['zz', X],
      [X, '../'],
      [null, X],
    ])
      expect(docTin({ v: BAN_TIN, k: 'm', i: X, a, o })).toBeNull();
    expect(docTin({ v: BAN_TIN, k: 'x', i: X, a: Y, o: Y, y: 3 })).toBeNull();
  });

  it('mã của mọi bãi trong thế giới đều qua được khuôn', () => {
    const ds = Object.values(ZONES).flatMap((z) => z.packs.map((p) => p.id));
    expect(ds.length).toBeGreaterThan(200);
    const s = qua(goiSanChung(X, Y, 1, lo, { ...san, quai: [] }));
    for (let i = 0; i < ds.length; i += 7) {
      const ma = ds.slice(i, i + 7).flatMap((id) => [`${id}#0`, `kn88000.v-0:${id}`]);
      const q = ma.map((m) => [m, 1, 1, 0, 1, 0, 1, -1, -1]);
      expect((docTinTo({ ...s, q }) as any).san.quai.map((e: any) => e.ma)).toEqual(ma);
    }
  });
});
