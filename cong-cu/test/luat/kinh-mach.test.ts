// Kinh mạch đồ (T81, docs/89): dữ liệu, xung đại huyệt, khiếu và thiên phú, luật chạy trong trận, bản lưu 20 lên 21.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { hocTp, khieuCon, sapXung, tayGia, tayTp, tenHuyet, tpMach, tpStat, tpVuong, xungTi } from '../../../src/core/kinh-mach';
import { tpChieu, tpChiu, tpDmg, tpLuot, tpToc, tpHa } from '../../../src/core/kinh-mach-luc';
import { spawnFoe } from '../../../src/core/foes';
import { defaultProgress, luyenTang, prog, setProgress } from '../../../src/core/progress';
import { heroStats } from '../../../src/core/rules';
import { build, game } from '../../../src/core/state';
import { ART_STAT_NAME } from '../../../src/data/cong-phap';
import { HINH_NET } from '../../../src/data/hinh-net';
import { KINH_MACH, NHANH, NHANH_IDS, THIEN_PHU, THIEN_PHU_IDS, XUNG, type ThienPhuDef } from '../../../src/data/kinh-mach';
import { migrateSave } from '../../../src/save/migrate';
import { SAVE_VERSION, createNewSave } from '../../../src/save/schema';
import * as math from '../../../src/core/math';
import { open, release } from '../san';

const def = (id: string) => THIEN_PHU[id as keyof typeof THIEN_PHU] as ThienPhuDef;

beforeEach(() => {
  setProgress(defaultProgress());
  open({ reg: 'tuyet', wp: ['kiem'], root: ['hoa'], path: ['linh'] }, 'world', 5);
  build.path = ['linh'];
  prog.realm = 4;
  prog.stage = 4;
  prog.items.yeuDan = 9999;
  game.t = 100;
});

afterEach(() => {
  setProgress(defaultProgress());
  release();
});

describe('dữ liệu kinh mạch', () => {
  it('ba mạch mỗi mạch 12 đại huyệt không trùng tên; chín nhánh đủ bậc 1 tới 4, hình có thật, chữ có số', () => {
    const ten = Object.values(KINH_MACH).flatMap((k) => k.dai.map((d) => d[0]));
    expect(ten).toHaveLength(36);
    expect(new Set(ten).size).toBe(36);
    expect(NHANH_IDS).toHaveLength(9);
    for (const n of NHANH_IDS) {
      expect(THIEN_PHU_IDS.filter((id) => def(id).nh == n).map((id) => def(id).b)).toEqual([1, 2, 3, 4]);
    }
    expect(new Set(THIEN_PHU_IDS.map((id) => def(id).n)).size).toBe(36);
    for (const id of THIEN_PHU_IDS) {
      const d = def(id);
      expect(HINH_NET, id).toContain(d.ic);
      expect(!!d.st !== !!d.v, id).toBe(true);
      expect(d.d.includes('{v}'), id).toBe(!!d.v);
      for (const k of Object.keys(d.st ?? {})) {
        expect(ART_STAT_NAME).toHaveProperty(k);
      }
    }
    XUNG.tiLe.forEach((v, i) => expect(v).toBeLessThanOrEqual(XUNG.tiLe[i - 1] ?? 1));
  });
});

describe('xung huyệt', () => {
  it('huyệt nhỏ luôn thông, đại huyệt đầu chắc chắn, đại huyệt sau có thể hỏng: mất nguyên liệu, giữ tầng, lần sau dễ hơn', () => {
    for (let i = 0; i < 10; i++) {
      expect(luyenTang('linh', ['linh'])).toBe('thong');
    }
    expect(prog.mach.linh).toBe(10);
    expect(tenHuyet('linh', 10)).toBe('Hội Âm');
    for (let i = 0; i < 9; i++) {
      expect(luyenTang('linh', ['linh'])).toBe('thong');
    }
    expect(sapXung('linh')).toBe(true);
    expect(xungTi('linh')).toBeCloseTo(0.85, 6);
    const r = vi.spyOn(math, 'rand').mockReturnValue(0.99);
    const co = prog.items.yeuDan;
    expect(luyenTang('linh', ['linh'])).toBe('hong');
    expect(prog.mach.linh).toBe(19);
    expect(prog.items.yeuDan).toBeLessThan(co);
    expect(xungTi('linh')).toBeCloseTo(0.95, 6);
    luyenTang('linh', ['linh']);
    // cộng dồn tới 100% thì chắc chắn thông dù rút số xấu nhất, rồi đếm lại từ đầu
    expect(xungTi('linh')).toBe(1);
    expect(luyenTang('linh', ['linh'])).toBe('thong');
    expect(prog.km.xit.linh).toBe(0);
    r.mockRestore();
  });
});

describe('khiếu và thiên phú', () => {
  it('mười tầng một khiếu; phải học từ bậc dưới; hết khiếu thì thôi; tẩy lấy lại và tốn linh thạch', () => {
    prog.mach.linh = 9;
    expect(hocTp('hai1')).toBe(false);
    prog.mach.linh = 25;
    expect(khieuCon('linh')).toBe(2);
    expect(tpVuong('hai2')).toContain('trước');
    expect(hocTp('hai2')).toBe(false);
    expect(hocTp('kim1')).toBe(false);
    expect(hocTp('hai1')).toBe(true);
    expect(hocTp('hai1')).toBe(false);
    expect(hocTp('hai2')).toBe(true);
    expect(khieuCon('linh')).toBe(0);
    expect(hocTp('liet1')).toBe(false);
    prog.coin = tayGia() - 1;
    expect(tayTp('linh')).toBe(false);
    prog.coin = tayGia();
    expect(tayTp('linh')).toBe(true);
    expect(prog.coin).toBe(0);
    expect(khieuCon('linh')).toBe(2);
  });

  it('phần chỉ số cộng vào nhân vật, mạch không tu nữa thì không tính', () => {
    const truoc = heroStats();
    prog.mach.linh = 30;
    const nen = heroStats();
    prog.km.tp = ['liet1', 'liet2', 'liet3'];
    expect(tpStat()).toEqual({ skill: 0.04, atk: 0.05 });
    expect(heroStats().atk).toBeGreaterThan(nen.atk);
    expect(heroStats().skillMul).toBeCloseTo(truoc.skillMul + 0.04, 6);
    build.path = ['the'];
    expect(tpStat()).toEqual({});
  });
});

describe('luật chạy trong trận', () => {
  const quai = () => {
    const e = spawnFoe('truc', game.p.x + 40, game.p.y, 'bang');
    e.born = 0;
    e.hp = e.max * 0.5;
    return e;
  };

  it('chưa học gì thì hệ số là 1; Khai Sơn, Cửu Trọng Kình, Linh Hải theo đúng lúc', () => {
    const e = quai();
    expect(tpDmg(e)).toBe(1);
    prog.km.tp = ['liet1', 'liet2', 'liet3', 'liet4'];
    expect(tpDmg(e)).toBe(1);
    e.hp = e.max;
    expect(tpDmg(e)).toBeCloseTo(1.07, 6);
    e.hp = e.max * 0.5;
    for (let i = 0; i < 4; i++) {
      tpChieu();
    }
    expect(tpDmg(e)).toBeCloseTo(1.4, 6);
    game.t += 1.3;
    expect(tpDmg(e)).toBe(1);
  });

  it('Kim Thân đỡ khi dưới nửa máu; Truy Sát và Thừa Phong hết hạn đúng giờ; ngoài thế giới thì không chạy', () => {
    build.path = ['the', 'hon'];
    const e = quai();
    prog.km.tp = ['kim1', 'kim2', 'sat1', 'sat2', 'sat3', 'sat4', 'phong1', 'phong2'];
    game.p.hp = game.p.max;
    expect(tpChiu()).toBe(1);
    game.p.hp = game.p.max * 0.4;
    expect(tpChiu()).toBeCloseTo(0.92, 6);
    tpHa();
    expect(tpToc()).toBeCloseTo(0.12, 6);
    expect(tpDmg(e)).toBeCloseTo(1.1, 6);
    tpLuot();
    expect(tpDmg(e)).toBeCloseTo(1.19, 6);
    game.t += 5;
    expect(tpToc()).toBe(0);
    game.mode = 'fight';
    e.hp = 1;
    expect(tpDmg(e)).toBe(1);
  });
});

describe('bản lưu', () => {
  it('bản 20 lên 21 giữ nguyên tầng mạch và có sẵn khiếu; mã lạ, nhảy bậc, quá khiếu thì gỡ; số sai thì báo lỗi', () => {
    const s = createNewSave(1700000000000, undefined, 'Tô Diệp');
    const cu = structuredClone(s) as any;
    cu.version = 20;
    cu.progress.mach.linh = 23;
    delete cu.progress.km;
    const mo = (raw: unknown) => {
      const m = migrateSave(raw);
      return m.status == 'ok' ? m.save : null;
    };
    const a = mo(cu);
    expect(a?.version).toBe(SAVE_VERSION);
    expect(a?.progress.mach.linh).toBe(23);
    expect(a?.progress.km.tp).toEqual([]);
    const la = structuredClone(s) as any;
    la.progress.mach.linh = 20;
    la.progress.km = { tp: ['khong_co', 'hai2', 'liet2', 'liet1', 'liet3'], xit: { linh: 2, the: 0, hon: 0 } };
    expect(mo(la)?.progress.km).toEqual({ tp: ['liet1', 'liet2'], xit: { linh: 2, the: 0, hon: 0 } });
    la.progress.km = { tp: [], xit: { linh: -1 } };
    expect(migrateSave(la).status).toBe('corrupt');
  });
  it('mỗi thiên phú thuộc đúng mạch của nhánh', () => {
    for (const id of THIEN_PHU_IDS) {
      expect(tpMach(id)).toBe(NHANH[def(id).nh].m);
    }
  });
});
