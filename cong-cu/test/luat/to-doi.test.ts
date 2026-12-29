// Tổ đội, cùng săn (O07B, docs/58): mỗi "máy" là một bản mã riêng nối qua đường truyền giả có độ trễ.
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { KN_NHIP, KN_THU, KN_THU_TU, KN_VUONG, type KnId } from '../../../src/data/ky-ngo';
import { TO_CHIA, TO_CUU, TO_DU, TO_MANG, TO_MOI, TO_TRUM, TO_XA } from '../../../src/data/to-doi';
import type { Foe } from '../../../src/types';
import { Mang, lapTo, vaoKhu, type May } from '../nhieu-may';

const mang = new Mang();
let A: May;
let B: May;
beforeAll(async () => {
  A = await mang.them('Vân Hạc');
  B = await mang.them('Tô Nguyệt');
}, 60000);
afterAll(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

const SOI = 'bt_nguyen_soi_2#4';
const SOI2 = 'bt_nguyen_soi_2#3';
const ten = (x: May) => x.m.toDoi.nguoiTo().map((n) => n.ten);
const tin = (x: May) => x.m.tin.news.map((n) => n.s);
const khoe = () => {
  for (const x of mang.may) if (x.g && !x.g.guc) x.p.hp = x.p.max;
};
const dat = (x: May, px: number, py: number) => {
  x.p.x = px;
  x.p.y = py;
};
/** Chỉ để lại mấy con này trong khu, đứng đúng chỗ, chưa để ý tới ai */
function chiCon(con: Record<string, [number, number]>) {
  for (const x of mang.may) {
    if (!x.g) continue;
    x.g.foes = x.g.foes.filter((e) => e.ma! in con);
    for (const e of x.g.foes) {
      const [ex, ey] = con[e.ma!];
      Object.assign(e, { x: ex, y: ey, home: { x: ex, y: ey }, vx: 0, vy: 0, aggro: false, waitChase: false });
    }
  }
}
const giu = (x: May, ma: string) => !!x.thu(ma) && !x.thu(ma)!.chu && !!x.thu(ma)!.aggro;
const theo = (x: May, y: May, ma: string) => x.thu(ma)?.chu === y.phien;
const danh = (x: May, ma: string, d: number) => mang.trong(x, () => x.m.damage.applyDamage(x.thu(ma)!, d));

/** Hai người cùng tổ ở Tuyết nguyên; con sói cạnh A, B đứng xa ngoài tầm nó để ý */
function cung(o: { tre?: number; b?: [number, number] } = {}) {
  mang.xoa();
  mang.tre = o.tre ?? 80;
  mang.lech = 0;
  for (const x of mang.may) x.kho.clear();
  vaoKhu(A, 'bt_nguyen', { x: 560, y: 480 });
  vaoKhu(B, 'bt_nguyen', { x: 800, y: 480 });
  chiCon({ [SOI]: [2000, 2000] });
  lapTo(mang, A, B);
  chiCon({ [SOI]: [600, 480] });
  dat(A, 560, 480);
  dat(B, ...(o.b ?? [760, 520]));
}

describe('mời và vào tổ', () => {
  beforeEach(() => {
    mang.xoa();
    mang.tre = 80;
    for (const x of mang.may) x.kho.clear();
    vaoKhu(A, 'bt_nguyen', { x: 560, y: 480 });
    vaoKhu(B, 'bt_nguyen', { x: 640, y: 480 });
    for (const x of [A, B]) x.g.foes = [];
    mang.chay(1.2);
  });
  const idB = () => A.m.dongDao.dongDao().find((o) => o.gt.ten === B.ten)!.id;
  const moi = () => mang.trong(A, () => A.m.to.moiVaoTo(idB()));

  it('mời, nhận lời thì hai bên thấy nhau trong tổ; rời thì người kia quên', () => {
    expect(A.m.toDoi.maTo()).toBe('');
    expect(moi()).toBe(true);
    expect(A.m.to.denyMoi(idB())).toBe('Đang chờ trả lời');
    mang.chay(0.3);
    expect(B.m.to.loiMoi()?.ten).toBe('Vân Hạc');
    mang.trong(B, () => B.m.to.traLoiMoi(true));
    mang.chay(1);
    expect([ten(A), ten(B)]).toEqual([['Tô Nguyệt'], ['Vân Hạc']]);
    expect(A.m.toDoi.maTo()).toBe(B.m.toDoi.maTo());
    expect(tin(A)).toContain('Tô Nguyệt vào tổ');
    // nhân vật Trúc Cơ được trao danh hiệu lúc vào khu (T108), tin đó không thuộc phần tổ đội
    expect(tin(B).filter((q) => !q.startsWith('Ngoại trang mới'))).toEqual(['Đã vào tổ của Vân Hạc']);
    expect(A.m.to.denyMoi(idB())).toBe('Đang cùng tổ');
    expect([A.g.others![0].to, A.m.toDoi.nguoiTo()[0].khu]).toEqual([true, 'bt_nguyen']);
    mang.trong(B, () => B.m.to.roiTo());
    mang.chay(0.5);
    expect([ten(A), ten(B), B.m.toDoi.maTo()]).toEqual([[], [], '']);
    expect(tin(A)).toContain('Tô Nguyệt rời tổ');
    expect(A.g.others![0].to).toBe(false);
    // còn một mình thì tổ tự tan
    mang.chay(TO_MANG.tan + 1);
    expect(A.m.toDoi.maTo()).toBe('');
  });

  it('từ chối thì một phút sau mới mời lại được; không trả lời thì lời mời tự hết', () => {
    moi();
    mang.chay(0.3);
    mang.trong(B, () => B.m.to.traLoiMoi(false));
    mang.chay(0.5);
    expect(tin(A)).toContain('Tô Nguyệt chưa muốn vào tổ');
    expect(A.m.to.denyMoi(idB())).toMatch(/^Mời lại sau \d+ giây$/);
    expect(moi()).toBe(false);
    mang.chay(TO_MOI.chan);
    expect(moi()).toBe(true);
    mang.chay(0.3);
    expect(B.m.to.loiMoi()).not.toBeNull();
    mang.chay(TO_MOI.cho + 0.5);
    expect(B.m.to.loiMoi()).toBeNull();
    expect(tin(A)).toContain('Tô Nguyệt không trả lời');
    expect(A.m.to.denyMoi(idB())).toBeNull();
  });

  it('về màn chọn nhân vật hoặc tải lại trang rồi vào lại thì vẫn ở trong tổ; nhân vật khác, tắt chơi chung, để quá lâu thì không', () => {
    lapTo(mang, A, B);
    const ma = A.m.toDoi.maTo();
    const doi = (t: string) => {
      B.m.state.setHeroName('');
      mang.chay(0.5);
      expect([ten(A), B.m.toDoi.maTo()]).toEqual([[], '']);
      B.m.state.setHeroName(t);
      mang.chay(1.5);
    };
    doi('Tô Nguyệt');
    expect([ten(A), B.m.toDoi.maTo()]).toEqual([['Tô Nguyệt'], ma]);
    doi('Người Khác');
    expect([ten(A), B.m.toDoi.maTo()]).toEqual([[], '']);
    doi('Tô Nguyệt');
    expect(ten(A)).toEqual(['Tô Nguyệt']);
    const so = JSON.parse(B.kho.get('lkk_to')!);
    B.m.state.setHeroName('');
    mang.chay(0.2);
    B.kho.set('lkk_to', JSON.stringify({ ...so, luc: Date.now() - (TO_MANG.nho + 1) * 1000 }));
    B.m.state.setHeroName('Tô Nguyệt');
    mang.chay(1.5);
    expect(B.m.toDoi.maTo()).toBe('');
    lapTo(mang, A, B);
    B.m.tuyChon.opts.nguoi = 'tat';
    mang.chay(0.5);
    B.m.tuyChon.opts.nguoi = 'du';
    expect([ten(A), B.m.toDoi.maTo(), B.kho.size]).toEqual([[], '', 0]);
  });

  it('thẻ nhân đôi mang cùng mã thì tự lấy mã mới, không coi nhau là một người', () => {
    lapTo(mang, A, B);
    // B mở lại bằng đúng mã của A trong tổ
    const so = JSON.parse(A.kho.get('lkk_to')!);
    B.m.state.setHeroName('');
    mang.chay(0.3);
    B.kho.set('lkk_to', JSON.stringify({ ...so, ten: 'Tô Nguyệt', luc: Date.now() }));
    B.m.state.setHeroName('Tô Nguyệt');
    mang.chay(5);
    expect([ten(A), ten(B)]).toEqual([['Tô Nguyệt'], ['Vân Hạc']]);
  });
});

describe('một con thú, hai máy', () => {
  it('ai bị đuổi thì máy đó giữ, máy kia dựng lại đúng chỗ, đúng máu, đúng ấn', () => {
    cung();
    mang.chay(1, khoe);
    expect([giu(A, SOI), theo(B, A, SOI)]).toEqual([true, true]);
    const [a, b] = [A.thu(SOI)!, B.thu(SOI)!];
    expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeLessThan(40);
    danh(A, SOI, 60);
    mang.chay(0.5, khoe);
    expect([a.max - a.hp, b.max - b.hp].map(Math.round)).toEqual([60, 60]);
    // B đánh: máu trên máy B tụt ngay, máy A trừ sau một nhịp mạng
    danh(B, SOI, 40);
    expect(b.max - b.hp).toBeCloseTo(100, 0);
    expect(a.max - a.hp).toBeCloseTo(60, 0);
    mang.chay(0.5, khoe);
    expect([a.max - a.hp, b.max - b.hp].map(Math.round)).toEqual([100, 100]);
    // B đóng ấn, làm chậm: máy A cũng thấy; hết giờ thì tắt ở cả hai
    b.mark = { el: 'hoa', t: 4 };
    b.slow = 1.2;
    mang.chay(0.4, khoe);
    expect([a.mark?.el, a.slow > 0]).toEqual(['hoa', true]);
    a.mark = null;
    mang.chay(1.8, khoe);
    expect([b.mark, b.slow > 0]).toEqual([null, false]);
  });

  it('thủ lĩnh biến dị: máy kia đổi theo máy giữ, cùng phần máu; sang tay nhau vẫn là nó; máy kia tưởng biến dị mà không phải thì về con thường', () => {
    cung();
    const [a, b] = [A.thu(SOI)!, B.thu(SOI)!];
    const goc = { max: b.max, at: b.at, r: b.r };
    mang.trong(A, () => A.m.bienDi.hoaBien(a, 'cuong'));
    mang.chay(1, khoe);
    expect(theo(B, A, SOI)).toBe(true);
    expect([b.bien?.id, b.max, b.at]).toEqual(['cuong', a.max, a.at]);
    // dưới ngưỡng thì chỉ máy giữ nổi cuồng, máu hai bên vẫn khớp
    danh(A, SOI, a.max * 0.5);
    danh(B, SOI, b.max * 0.12);
    mang.chay(0.6, khoe);
    expect([theo(B, A, SOI), a.bien?.no]).toEqual([true, true]);
    expect(b.hp / b.max).toBeCloseTo(a.hp / a.max, 2);
    mang.trong(B, () => B.m.bienDi.doiBien(b, 0));
    expect(b.bien).toBeUndefined();
    expect([b.max, Math.round(b.at * 100), Math.round(b.r * 100)]).toEqual([
      goc.max,
      Math.round(goc.at * 100),
      Math.round(goc.r * 100),
    ]);
    mang.chay(0.4, khoe);
    expect(b.bien?.id).toBe('cuong');
  });

  it('ai gây thù nhiều hơn hẳn thì nó quay sang người đó; đánh ngang nhau thì không đổi qua đổi lại', () => {
    cung({ b: [700, 500] });
    const s = B.thu(SOI)!;
    for (const x of [A, B]) x.thu(SOI)!.hp = x.thu(SOI)!.max = 6000;
    dat(B, 740, 490);
    mang.chay(1, khoe);
    expect([giu(A, SOI), theo(B, A, SOI)]).toEqual([true, true]);
    danh(A, SOI, 400);
    for (let i = 0; i < 4; i++) {
      danh(B, SOI, 100);
      danh(A, SOI, 100);
      mang.chay(1, khoe);
    }
    expect([giu(A, SOI), theo(B, A, SOI)]).toEqual([true, true]);
    danh(B, SOI, 1500);
    mang.chay(1.2, khoe);
    expect([giu(B, SOI), theo(A, B, SOI)]).toEqual([true, true]);
    expect(A.thu(SOI)!.hp).toBeCloseTo(s.hp, 0);
    expect(6000 - s.hp).toBeCloseTo(400 + 800 + 1500, 0);
  });

  it('hai người cùng kéo một con một lúc: chỉ một máy giữ, phần cả hai đã đánh đều được tính', () => {
    for (let i = 0; i < 3; i++) {
      cung({ b: [640, 500] });
      for (const x of [A, B]) x.thu(SOI)!.hp = x.thu(SOI)!.max = 6000;
      A.thu(SOI)!.aggro = B.thu(SOI)!.aggro = true;
      mang.chay(1 / 60);
      danh(A, SOI, 300);
      danh(B, SOI, 500);
      mang.chay(1, khoe);
      expect([giu(A, SOI), giu(B, SOI)].filter(Boolean)).toHaveLength(1);
      expect(6000 - A.thu(SOI)!.hp).toBeCloseTo(800, 0);
      expect(6000 - B.thu(SOI)!.hp).toBeCloseTo(800, 0);
    }
  });
});

/** Tu vi một mình được hưởng khi hạ con này, tính trên máy x với cảnh giới lúc này */
const congMotMinh = (x: May, e: Foe) => {
  const { state, tienTrinh, loot } = x.m;
  const k = loot.killInfoOf(e);
  return mang.trong(x, () => tienTrinh.killExp(k, { org: state.build.org, roots: state.build.root.length })) * (x.p.expMul ?? 1);
};
/** Tổng tu vi đã nhận, kể cả phần vào đan điền */
const tuVi = (x: May) => x.prog.exp + x.prog.linhKhi;

describe('hạ chung', () => {
  /** Ngang sức với con sói để hạ nó còn được tu vi */
  const ngangSuc = () => {
    for (const x of [A, B]) Object.assign(x.prog, { realm: 1, stage: 3 });
  };
  it('con thú gục đúng một lần ở cả hai máy, ai đứng gần cũng có phần 80%, đếm một con, có đồ của riêng mình', () => {
    cung();
    ngangSuc();
    mang.chay(1, khoe);
    danh(A, SOI, 60);
    mang.chay(0.4, khoe);
    const cong = [A, B].map((x) => congMotMinh(x, x.thu(SOI)!));
    const truoc = [A, B].map(tuVi);
    const e = B.thu(SOI)!;
    danh(B, SOI, 999);
    // người đánh cú cuối thấy còn 1 máu tới khi người giữ xác nhận
    expect([!!e.dead, Math.round(e.hp)]).toEqual([false, 1]);
    mang.chay(0.6, khoe);
    expect([A.thu(SOI), B.thu(SOI)]).toEqual([undefined, undefined]);
    expect([A.g.kills, B.g.kills]).toEqual([1, 1]);
    [A, B].forEach((x, i) => expect((tuVi(x) - truoc[i]) / cong[i]).toBeCloseTo(TO_CHIA[1], 2));
    // bãi hồi lại ở cả hai máy, và lại dùng đúng mã đó
    for (const x of [A, B]) expect(x.g.packs!.find((p) => p.pack.id === 'bt_nguyen_soi_2')!.pendingRespawns).toHaveLength(1);
    mang.chay(4, khoe);
    expect([A.g.kills, B.g.kills]).toEqual([1, 1]);
  });

  it(`đứng quá ${TO_XA} đơn vị thì không có phần, không đếm, chỉ thấy nó biến mất`, () => {
    cung();
    ngangSuc();
    mang.chay(1, khoe);
    danh(A, SOI, 60);
    dat(B, 600 + TO_XA + 80, 480);
    mang.chay(1, khoe);
    const cong = congMotMinh(A, A.thu(SOI)!);
    const truoc = [A, B].map(tuVi);
    danh(A, SOI, 999);
    mang.chay(0.6, khoe);
    expect(B.thu(SOI)).toBeUndefined();
    expect([A.g.kills, B.g.kills]).toEqual([1, 0]);
    expect((tuVi(A) - truoc[0]) / cong, 'một mình đánh thì đủ phần').toBeCloseTo(1, 2);
    expect(tuVi(B)).toBeCloseTo(truoc[1], 5);
  });

  it('con vừa gục thì con hồi sinh ngay sau đó mang số khác, để máy bạn không tưởng tin báo gục là tin cũ', () => {
    cung();
    for (const x of [A, B]) {
      x.g.foes = [];
      x.g.kills = 0;
      dat(x, 1400, 1400);
      const bai = x.g.packs!.find((q) => q.pack.id === 'bt_nguyen_soi_2')!;
      bai.pendingRespawns = [0.05];
    }
    const con = () => A.g.foes.find((e) => !e.dead && e.packId === 'bt_nguyen_soi_2');
    const maDa: string[] = [];
    for (let i = 0; i < 3; i++) {
      expect(mang.cho_(1, () => !!con() && con()!.born <= 0)).toBe(true);
      const e = con()!;
      maDa.push(e.ma!);
      for (const x of [A, B]) {
        dat(x, e.x + 200, e.y);
        x.g.packs!.find((q) => q.pack.id === 'bt_nguyen_soi_2')!.pendingRespawns = [];
      }
      danh(A, e.ma!, 9e9);
      dat(A, 1400, 1400);
      dat(B, 1400, 1400);
      mang.chay(0.4);
      A.g.packs!.find((q) => q.pack.id === 'bt_nguyen_soi_2')!.pendingRespawns = [0.05];
    }
    expect(new Set(maDa).size, maDa.join(' ')).toBe(3);
  }, 20000);

  it('yêu thú cao hơn mình nhiều thì người yếu chỉ được tính như nó cao hơn bốn kỳ', () => {
    cung();
    A.prog.realm = 2;
    B.prog.realm = 1;
    B.prog.stage = 1;
    for (const x of [A, B]) Object.assign(x.thu(SOI)!, { realm: 3, stage: 2 });
    mang.chay(1, khoe);
    danh(A, SOI, 60);
    const vuaTam = congMotMinh(B, { ...B.thu(SOI)!, realm: 2, stage: 1 } as Foe);
    expect(congMotMinh(B, B.thu(SOI)!)).toBeGreaterThan(vuaTam);
    const truoc = tuVi(B);
    danh(A, SOI, 999);
    mang.chay(0.6, khoe);
    expect((tuVi(B) - truoc) / vuaTam).toBeCloseTo(TO_CHIA[1], 2);
  });
});

describe('người giữ không giữ được nữa', () => {
  const dangDanh = () => {
    cung({ b: [700, 500] });
    for (const x of [A, B]) x.thu(SOI)!.hp = x.thu(SOI)!.max = 6000;
    mang.chay(1, khoe);
    danh(A, SOI, 900);
    danh(B, SOI, 600);
    mang.chay(0.6, khoe);
    expect([giu(A, SOI), theo(B, A, SOI)]).toEqual([true, true]);
  };

  it('sang khu khác: người đang đánh nhận giữ tiếp, máu còn nguyên; không ai đánh thì nó về bãi', () => {
    dangDanh();
    mang.trong(A, () => A.m.packs.enterZone('bt_thon', null));
    mang.chay(1.6, khoe);
    expect(giu(B, SOI)).toBe(true);
    expect(6000 - B.thu(SOI)!.hp).toBeCloseTo(1500, 0);
    expect(A.m.toDoi.nguoiTo()[0].khu).toBe('bt_nguyen');
    expect(B.m.toDoi.nguoiTo()[0].khu).toBe('bt_thon');
    // lần này B chỉ đứng xem
    cung();
    mang.chay(1, khoe);
    danh(A, SOI, 60);
    mang.chay(0.5, khoe);
    mang.trong(A, () => A.m.packs.enterZone('bt_thon', null));
    mang.chay(4, khoe);
    const e = B.thu(SOI)!;
    expect([!!e.chu, !!e.aggro, e.hp]).toEqual([false, false, e.max]);
  });

  it('thẻ của người giữ bị ngủ: ba giây sau người kia giữ; tỉnh lại thì nhường chứ không giành', () => {
    dangDanh();
    A.ngu = true;
    mang.chay(3.2, khoe);
    expect(giu(B, SOI)).toBe(true);
    danh(B, SOI, 700);
    mang.chay(2, khoe);
    A.ngu = false;
    mang.chay(1.2, khoe);
    expect([giu(B, SOI), theo(A, B, SOI)]).toEqual([true, true]);
    expect(6000 - A.thu(SOI)!.hp).toBeCloseTo(2200, 0);
    expect(6000 - B.thu(SOI)!.hp).toBeCloseTo(2200, 0);
  });

  it('người giữ tạm dừng hoặc nói chuyện: con thú quay sang đồng đội; mở lại thì không bị dội đòn cũ', () => {
    dangDanh();
    A.dung = true;
    mang.chay(1.5, khoe);
    expect([giu(B, SOI), theo(A, B, SOI)]).toEqual([true, true]);
    mang.chay(3, khoe);
    const mau = A.p.hp;
    A.dung = false;
    mang.chay(0.5);
    expect(A.p.hp).toBe(mau);
    expect(6000 - A.thu(SOI)!.hp).toBeCloseTo(1500, 0);
  });

  it('đứt mạng: hai bên đánh riêng như một mình; nối lại thì lại về một con', () => {
    dangDanh();
    A.mat = B.mat = true;
    mang.chay(1, khoe);
    expect([!!A.thu(SOI)!.chu, !!B.thu(SOI)!.chu]).toEqual([false, false]);
    danh(A, SOI, 100);
    danh(B, SOI, 200);
    mang.chay(2, khoe);
    A.mat = B.mat = false;
    mang.chay(1.5, khoe);
    expect([giu(A, SOI), giu(B, SOI)].filter(Boolean)).toHaveLength(1);
    expect(A.thu(SOI)!.hp).toBeCloseTo(B.thu(SOI)!.hp, 0);
    expect(6000 - A.thu(SOI)!.hp).toBeCloseTo(1800, 0);
  });

  it('rời tổ giữa trận: ai đánh nấy, không còn dính nhau', () => {
    dangDanh();
    mang.trong(B, () => B.m.to.roiTo());
    mang.chay(1, khoe);
    expect([!!A.thu(SOI)!.chu, !!B.thu(SOI)!.chu]).toEqual([false, false]);
    danh(A, SOI, 300);
    const mau = B.thu(SOI)!.hp;
    mang.chay(0.6, khoe);
    expect(B.thu(SOI)!.hp).toBe(mau);
  });
});

describe('đòn của con thú', () => {
  /** Con sói ở A không tự làm gì, chỉ ra đòn khi bài kiểm bảo */
  const imLang = () => {
    cung({ b: [640, 560] });
    mang.chay(1, khoe);
    danh(A, SOI, 60);
    const e = A.thu(SOI)!;
    A.lam = () => {
      e.t = 9;
      e.st = 'win';
    };
    mang.chay(0.5, khoe);
    return e;
  };
  const vung = (x: May) => (x.g.dangerZones ?? []).map((z) => [z.kind, Math.round(z.x), Math.round(z.y), z.r]);

  it('vùng đỏ hiện ở cả hai máy; ai đứng trong lúc nó nổ trên máy mình thì người đó trúng', () => {
    const e = imLang();
    let no = 0;
    const thu = (b: [number, number]) => {
      khoe();
      dat(A, 560, 480);
      dat(B, ...b);
      A.p.invulnT = B.p.invulnT = 0;
      mang.trong(A, () => A.m.vungDo.warnStrike(e, { kind: 'circle', x: 700, y: 500, r: 60 }, 1, 1, () => no++));
      expect(vung(A)).toEqual([['circle', 700, 500, 60]]);
      mang.chay(0.6);
      expect(vung(B)).toEqual([['circle', 700, 500, 60]]);
    };
    thu([700, 500]);
    mang.chay(1.2);
    expect([no, A.p.hp === A.p.max, B.p.hp < B.p.max]).toEqual([1, true, true]);
    expect([vung(A), vung(B)]).toEqual([[], []]);
    // máy A nổ trước, B vẫn còn đứng trong đó, nhưng trên máy B thì B kịp bước ra
    thu([700, 500]);
    mang.chay(0.45);
    expect([no, vung(A).length, vung(B).length]).toEqual([2, 0, 1]);
    dat(B, 700, 640);
    mang.chay(1);
    expect(B.p.hp).toBe(B.p.max);
    // sức đòn tính theo công của con thú trên máy mình, không theo tin
    B.thu(SOI)!.at = 1;
    thu([700, 500]);
    mang.chay(1.2);
    expect(B.p.max - B.p.hp).toBeLessThan(1);
  });

  it('mạng chậm thì vùng đỏ vẫn hiện đủ lâu để né', () => {
    const e = imLang();
    mang.tre = 900;
    mang.chay(6, khoe);
    dat(B, 700, 500);
    mang.trong(A, () => A.m.vungDo.warnStrike(e, { kind: 'circle', x: 700, y: 500, r: 60 }, 0.8, 1, () => {}));
    let thay = 0;
    mang.chay(4, () => (thay += vung(B).length ? 1 : 0));
    expect(thay / 60).toBeGreaterThan(0.59);
  });

  it('đạn bắn từ máy này bay trên máy kia, ai đứng trên đường đạn thì trúng', () => {
    const e = imLang();
    khoe();
    dat(A, 560, 480);
    dat(B, 760, 500);
    B.p.invulnT = 0;
    A.g.shots.push({ foe: 1, x: 640, y: 488, vx: 170, vy: 0, t: 0, l: 2.2, r: 6, at: e.at, k: 'fire', cua: e, cong: 1 } as any);
    let co = 0;
    mang.chay(2, () => (co = Math.max(co, B.g.shots.length)));
    expect([co, B.p.hp < B.p.max, A.p.hp === A.p.max]).toEqual([1, true, true]);
  });

  it('con thú đổi người giữ giữa chừng thì đòn dở của người cũ không nổ nữa', () => {
    const e = imLang();
    let no = 0;
    mang.trong(A, () => A.m.vungDo.warnStrike(e, { kind: 'circle', x: 560, y: 480, r: 60 }, 1.4, 1, () => no++));
    A.lam = null;
    Object.assign(e, { st: 'go', t: 3 });
    khoe();
    danh(B, SOI, 90);
    mang.chay(2, () => (B.p.hp = B.p.max));
    expect([no, theo(A, B, SOI)]).toEqual([0, true]);
    expect(vung(A)).toEqual([]);
  });
});

describe('gục và cứu', () => {
  const guc = (b: [number, number] = [600, 480]) => {
    cung({ b });
    for (const x of [A, B]) x.g.foes = [];
    dat(A, 560, 480);
    mang.chay(0.5);
    mang.trong(A, () => {
      A.p.invulnT = 0;
      A.m.damage.smiteHero(5);
    });
  };

  it('gục thì nằm lại, đồng đội đứng cạnh ba giây thì dậy với ít máu và chưa trúng đòn ngay', () => {
    guc([760, 480]);
    expect([!!A.g.guc, A.p.hp, A.m.world.world.zone!.id]).toEqual([true, 0, 'bt_nguyen']);
    mang.chay(1);
    expect([B.m.dongDao.dongDao()[0].van.game.p.dead, B.m.toDoi.nguoiTo()[0].guc]).toEqual([1, true]);
    // nằm thì không đi, không đánh, không trúng thêm đòn
    A.m.input.keys.KeyD = 1;
    A.m.input.keys.KeyJ = 1;
    mang.chay(0.5);
    A.m.san.release();
    expect([A.p.x, A.g.casts ?? 0, A.p.swing ?? null]).toEqual([560, 0, null]);
    dat(B, 580, 480);
    mang.chay(TO_CUU.can / 2);
    expect(A.g.guc!.k).toBeGreaterThan(0.2);
    // người cứu trúng đòn thì đếm lại từ đầu
    mang.trong(B, () => {
      B.p.invulnT = 0;
      B.m.damage.smiteHero(0.1);
    });
    mang.chay(0.5);
    expect(A.g.guc!.k).toBeLessThan(0.3);
    mang.chay(TO_CUU.can + 0.4);
    expect(A.g.guc ?? null).toBeNull();
    expect([A.p.hp / A.p.max >= TO_CUU.mau, A.p.dead]).toEqual([true, 0]);
    mang.trong(A, () => expect(A.m.damage.smiteHero(0.2)).toBe(false));
    mang.chay(1);
    expect(B.m.dongDao.dongDao()[0].van.game.p.dead).toBe(0);
  });

  it(`không ai cứu thì ${TO_CUU.nam} giây sau tỉnh lại ở thôn; bấm Về thôn thì về ngay`, () => {
    guc([1000, 480]);
    mang.chay(TO_CUU.nam - 0.5);
    expect(A.m.world.world.zone!.id).toBe('bt_nguyen');
    mang.chay(1);
    expect([A.m.world.world.zone!.id, A.p.hp, A.g.guc ?? null]).toEqual(['bt_thon', A.p.max, null]);
    guc([1000, 480]);
    mang.chay(1);
    mang.trong(A, () => A.m.cuu.veThon());
    expect(A.m.world.world.zone!.id).toBe('bt_thon');
  });

  it('đồng đội ở khu khác, đồng đội cùng gục, hoặc đi một mình thì không nằm chờ cứu mà hiện bảng hồi sinh (T124)', () => {
    cung();
    for (const x of [A, B]) x.g.foes = [];
    mang.trong(B, () => B.m.packs.enterZone('bt_thon', null));
    mang.chay(1.5);
    mang.trong(A, () => ((A.p.invulnT = 0), A.m.damage.smiteHero(5)));
    expect([A.g.guc ?? null, !!A.g.hoiSinh]).toEqual([null, true]);
    guc([760, 480]);
    mang.chay(0.6);
    mang.trong(B, () => ((B.p.invulnT = 0), B.m.damage.smiteHero(5)));
    // B gục khi A đang nằm: B mở bảng hồi sinh (được báo gục), A không còn ai đứng nên về thôn
    expect([B.g.guc ?? null, !!B.g.hoiSinh]).toEqual([null, true]);
    mang.chay(1);
    expect(A.m.world.world.zone!.id).toBe('bt_thon');
    mang.trong(A, () => A.m.to.roiTo());
    vaoKhu(A, 'bt_nguyen', { x: 560, y: 480 });
    A.g.foes = [];
    mang.trong(A, () => ((A.p.invulnT = 0), A.m.damage.smiteHero(5)));
    expect([A.g.guc ?? null, !!A.g.hoiSinh]).toEqual([null, true]);
  });
});

describe('kỳ ngộ', () => {
  /** Lượt kế tiếp của loại này, và khu nó mở ra với nhân vật Luyện Khí tầng ba ở Băng Thiên */
  function hen(id: KnId): string {
    const l0 = Math.floor(new Date(2026, 10, 15, 10, 10).getTime() / KN_NHIP);
    let luot = l0;
    while (KN_THU_TU[luot % KN_THU_TU.length] !== id) luot++;
    mang.that = luot * KN_NHIP + 3000 - mang.t;
    return A.m.knLich.knPlace(luot, 'tuyet', 2)!;
  }
  const vao = (id: KnId) => {
    mang.xoa();
    mang.tre = 80;
    mang.lech = 0;
    for (const x of mang.may) x.kho.clear();
    const khu = hen(id);
    for (const x of [A, B]) {
      vaoKhu(x, khu, { x: 400, y: 400 }, { realm: 1, stage: 3 });
      x.g.foes = [];
    }
    lapTo(mang, A, B);
    const r = A.m.knLich.knRun()!;
    expect([r.id, B.m.knLich.knRun()!.x, B.m.knLich.knRun()!.y]).toEqual([id, r.x, r.y]);
    return r;
  };
  const kn = (x: May) => x.g.foes.filter((e) => !e.dead && e.packId === 'kn');
  const hetBay = () => {
    khoe();
    for (const x of [A, B]) x.g.foes = x.g.foes.filter((e) => e.packId === 'kn');
  };
  afterAll(() => {
    mang.that = 0;
  });

  it('Thú Triều: hai máy cùng một bầy mỗi đợt, hạ hết bốn đợt thì cả hai cùng xong', () => {
    const r = vao('thu');
    dat(A, r.x - 20, r.y);
    dat(B, r.x + 20, r.y + 10);
    const dot = new Set<string>();
    let nhieu = 0;
    const xong = mang.cho_(90, () => {
      hetBay();
      dat(A, r.x - 20, r.y);
      dat(B, r.x + 20, r.y + 10);
      const [a, b] = [kn(A), kn(B)];
      nhieu = Math.max(nhieu, a.length, b.length);
      for (const e of [...a, ...b]) dot.add(e.ma!);
      // mỗi người hạ một nửa bầy
      if (Math.round(mang.t / 16.6667) % 24 === 0) {
        const m = a.find((e) => e.born <= 0);
        const n = b.filter((e) => e.born <= 0).pop();
        if (m) danh(A, m.ma!, 9e5);
        if (n && n.ma !== m?.ma) danh(B, n.ma!, 9e5);
      }
      return !A.m.knLich.knRun() && !B.m.knLich.knRun();
    });
    expect(xong).toBe(true);
    expect([A.prog.pl.knTong, B.prog.pl.knTong]).toEqual([1, 1]);
    // 5 + 6 + 7 + 6 con, thêm một tinh anh ở đợt cuối nếu khu có: không con nào bị thả hai lần
    const so = KN_THU.dot.reduce<number>((s, n) => s + n, 0);
    expect(dot.size).toBeGreaterThanOrEqual(so);
    expect(dot.size).toBeLessThanOrEqual(so + 1);
    expect(nhieu).toBeLessThanOrEqual(Math.max(...KN_THU.dot) + 1);
  }, 40000);

  it('Thú Vương: một con chung, gọi bầy một lần, hạ xong cả hai cùng có quà', () => {
    const r = vao('vuong');
    dat(A, r.x - 60, r.y);
    dat(B, r.x + 60, r.y + 10);
    mang.chay(2, hetBay);
    const [a, b] = [kn(A), kn(B)];
    expect([a.length, b.length, a[0].ma, a[0].max]).toEqual([1, 1, b[0].ma, b[0].max]);
    expect([a[0].them, b[0].them]).toEqual(['Vương', 'Vương']);
    expect([a[0].chu, b[0].chu].filter(Boolean)).toHaveLength(1);
    const ma = a[0].ma!;
    danh(A, ma, a[0].max * 0.4 * (1 / 1));
    danh(B, ma, a[0].max * 0.2);
    mang.chay(3, hetBay);
    const bay = new Set([...kn(A), ...kn(B)].map((e) => e.ma).filter((m) => m !== ma));
    expect(bay.size).toBe(KN_VUONG.goi);
    expect(kn(A).length).toBe(kn(B).length);
    danh(B, ma, 9e6);
    mang.chay(1.5, hetBay);
    expect([A.prog.pl.vuong, B.prog.pl.vuong, A.prog.pl.knTong, B.prog.pl.knTong]).toEqual([1, 1, 1, 1]);
  }, 40000);
});

describe('trận thật, có mạng chập chờn', () => {
  /** Bot né vùng đỏ và đánh con gần nhất, hoặc con mình chỉ định */
  const bot = (x: May, w: 'kiem' | 'cung', san: { x: number; y: number; r: number }, muc: () => Foe | undefined) => {
    let i = 0;
    x.lam = () => {
      x.m.san.release();
      i++;
      if (!x.g.guc) x.m.botNe.bamPhim(muc(), w, san, i, 3, true, { cho: true });
    };
  };
  /** Con gần x nhất; có ban thì chỉ chọn con ở quanh bạn, để hai người đi cùng nhau và luôn trong tầm chia phần */
  const gan = (x: May, ban?: May) => {
    const xa = (e: Foe, y: May) => Math.hypot(e.x - y.p.x, e.y - y.p.y);
    const con = x.g.foes.filter((e) => !e.dead && e.ma);
    const canh = ban ? con.filter((e) => xa(e, ban) < TO_XA * 0.6) : con;
    return canh.length ? canh.sort((a, b) => xa(a, x) - xa(b, x))[0] : con.sort((a, b) => xa(a, ban!) - xa(b, ban!))[0];
  };

  it('hai người quét bầy sói 40 giây: số con hạ khớp nhau, không con nào kẹt vô chủ, tin gọn và thưa', () => {
    mang.xoa();
    mang.tre = 90;
    mang.lech = 80;
    for (const x of mang.may) x.kho.clear();
    vaoKhu(A, 'bt_nguyen', { x: 440, y: 440 }, { realm: 1, stage: 3 });
    vaoKhu(B, 'bt_nguyen', { x: 420, y: 480 }, { realm: 1, stage: 3, b: { wp: ['cung', 'dao'], root: ['loi'] } });
    lapTo(mang, A, B);
    const san = { x: 480, y: 400, r: 4000 };
    bot(A, 'kiem', san, () => gan(A));
    bot(B, 'cung', san, () => gan(B, A));
    for (const x of [A, B]) x.gui.length = 0;
    const voChu = new Map<string, number>();
    let lau = 0;
    mang.chay(40, () => {
      khoe();
      for (const a of A.g.foes) {
        const b = a.ma && !a.dead ? B.thu(a.ma) : undefined;
        const k = a.chu && b?.chu ? (voChu.get(a.ma!) ?? 0) + 1 : 0;
        voChu.set(a.ma!, k);
        lau = Math.max(lau, k);
      }
    });
    expect(A.g.kills).toBeGreaterThan(25);
    expect(lau / 60, 'lúc giao qua lại thì vô chủ không quá nửa giây').toBeLessThan(0.5);
    for (const x of [A, B]) {
      const to = x.gui.filter((q) => q.kenh.startsWith('to:'));
      expect(to.length / 40, 'lô mỗi giây').toBeLessThan(7);
      expect(Math.max(...to.map((q) => q.chu.length)), 'lô nặng nhất').toBeLessThan(3000);
      expect(x.gui.length - to.length, 'kênh khu gần như im').toBeLessThan(20);
    }
    // ngừng tay một giây cho tin báo gục cuối cùng tới nơi
    for (const x of [A, B]) {
      x.lam = null;
      x.m.san.release();
    }
    mang.chay(1, khoe);
    // tên của cung bay xa: con gục cách bạn hơn tầm chia thì chỉ người hạ được tính, trừ ra rồi mới so
    const rieng = (x: May) => {
      const ma = x.gui
        .filter((q) => q.kenh.startsWith('to:'))
        .flatMap((q) => (JSON.parse(q.chu).c ?? []) as [string, string[]][])
        .filter(([, chia]) => chia.length === 1);
      return ma.length / 2; // mỗi con báo hai lần
    };
    expect(Math.abs(A.g.kills - rieng(A) - (B.g.kills - rieng(B)))).toBeLessThanOrEqual(2);
    // bỏ chạy hết thì đâu lại vào đấy: con đang đuổi phải chạy hết 260 đơn vị rồi mới quay về, mất tới chín giây
    for (const x of [A, B]) {
      dat(x, 3000, 2600);
      x.g.foes = x.g.foes.filter((e) => Math.hypot(e.x - 3000, e.y - 2600) > 300);
    }
    mang.chay(22, khoe);
    for (const x of [A, B])
      expect(x.g.foes.filter((e) => e.chu || (e.aggro && Math.hypot(e.x - x.p.x, e.y - x.p.y) > 400))).toEqual([]);
  }, 40000);

  it('hạ Hàn Uyên Bạch Hổ cùng nhau: cùng giai đoạn, cùng cột vỡ, cùng bầy sói, trùm dai gấp 1,6, cả hai được tính', () => {
    mang.xoa();
    mang.tre = 90;
    mang.lech = 80;
    for (const x of mang.may) x.kho.clear();
    vaoKhu(A, 'bt_nhai', { x: 550, y: 470 }, { realm: 1, stage: 4 });
    vaoKhu(B, 'bt_nhai', { x: 500, y: 470 }, { realm: 1, stage: 4, b: { wp: ['cung', 'dao'], root: ['loi'] } });
    lapTo(mang, A, B);
    const { BACH_HO_ARENA_CX: x0, BACH_HO_ARENA_CY: y0 } = A.m.bachHo;
    const trum = (x: May) => x.g.foes.find((e) => !e.dead && e.loai === 'bach_ho');
    for (const [x, w] of [
      [A, 'kiem'],
      [B, 'cung'],
    ] as const)
      bot(x, w, { x: x0, y: y0, r: 188 }, () => x.g.foes.find((e) => !e.dead && e.summonedByBoss && e.born <= 0) ?? trum(x));
    const bac = new Set<string>();
    const cot = [0, 0];
    let soi = 0;
    const xong = mang.cho_(280, () => {
      khoe();
      const [a, b] = [trum(A), trum(B)];
      if (a && b) {
        bac.add(`${a.phase}${b.phase}`);
        cot[0] |= A.m.bachHo.vetCot();
        cot[1] |= B.m.bachHo.vetCot();
        soi = Math.max(soi, ...[A, B].map((x) => x.g.foes.filter((e) => e.summonedByBoss && !e.dead).length));
      }
      return A.g.bossKills > 0 && B.g.bossKills > 0;
    });
    expect(xong, 'cả hai cùng thấy trùm gục').toBe(true);
    expect([A.g.bossKills, B.g.bossKills]).toEqual([1, 1]);
    // hai máy qua giai đoạn 1, 2, 3 cùng nhau, lệch nhau nhiều nhất một nhịp mạng
    for (const k of ['11', '22', '33']) expect([...bac]).toContain(k);
    for (const k of ['13', '31']) expect([...bac]).not.toContain(k);
    expect(cot[0]).toBe(cot[1]);
    expect(soi, 'hai con sói chứ không phải bốn').toBeLessThanOrEqual(2);
    expect([A, B].every((x) => x.m.world.world.zone!.id === 'bt_nhai')).toBe(true);
  }, 60000);

  it('trùm dai thêm 60% khi có đồng đội đứng gần, quái thường thì không; một mình thì như cũ', () => {
    mang.xoa();
    for (const x of mang.may) x.kho.clear();
    vaoKhu(A, 'bt_nhai', { x: 550, y: 640 });
    vaoKhu(B, 'bt_nhai', { x: 500, y: 640 });
    const trum = A.g.foes.find((e) => e.loai === 'bach_ho')!;
    const he = () => mang.trong(A, () => A.m.toDoi.heTrum(trum));
    expect(he()).toBe(1);
    lapTo(mang, A, B);
    expect(he()).toBeCloseTo(1 + TO_TRUM, 5);
    const thuong = A.g.foes.find((e) => e.k !== 'boss');
    if (thuong) expect(mang.trong(A, () => A.m.toDoi.heTrum(thuong))).toBe(1);
    const mau = trum.hp;
    danh(A, trum.ma!, 160);
    expect(mau - trum.hp).toBeCloseTo(100, 3);
    B.p.x = 500 + TO_XA * 2;
    mang.chay(0.5, khoe);
    expect(he()).toBe(1);
  });
});
