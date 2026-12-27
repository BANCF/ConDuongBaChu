// Bài kiểm tọa kỵ và linh thú (T59, docs/87): hai đường có được, gom duyên theo đại lục, lên xuống lưng thú, tốc chạy, công năng, bản lưu 19, tin mạng.
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { WATER_MASK } from '../../../src/assets';
import { spawnFoe } from '../../../src/core/foes';
import { onFoeKilled } from '../../../src/core/loot';
import { enterZone } from '../../../src/core/packs';
import { defaultProgress, prog, setProgress } from '../../../src/core/progress';
import { phucThu } from '../../../src/core/phuc-thu';
import { thuMoi } from '../../../src/core/so-thu';
import { keys } from '../../../src/core/input';
import { game } from '../../../src/core/state';
import { absorbRate } from '../../../src/core/thien';
import { batCuoi, chonThu, coThu, cuoiToc, doiDuoc, doiThu, duyenThu, kyDuoc, kyThu, noteThu } from '../../../src/core/thu-cuoi';
import { ZONES } from '../../../src/data/the-gioi/dai-luc';
import { BAY_DUOI, BAY_NHIP } from '../../../src/data/thu-bay';
import { CUOI_YEN, THU, THU_IDS, THU_KY_IDS, THU_LINH_IDS, THU_PHUC, type ThuId } from '../../../src/data/thu-cuoi';
import { THU_GHE, THU_MOT, THU_TAM } from '../../../src/data/thu-tam';
import { migrateSave } from '../../../src/save/migrate';
import { SAVE_VERSION, cloneProgressSave, createNewSave, validateSave } from '../../../src/save/schema';
import { validateThu } from '../../../src/save/thu';
import type { RegionId, ZoneId } from '../../../src/types';
import { ROOT, open, run } from '../san';

/** Vào một khu thường của đại lục đó, dọn quái cho yên */
function vao(dat: RegionId) {
  const z = Object.values(ZONES).find((q) => q.region === dat && !q.instance && q.gates.length)!;
  WATER_MASK[z.id] ??= new Uint8Array(readFileSync(`${ROOT}public/assets/nen/${z.bg ?? z.id}.nuoc.bin`));
  open({ reg: z.region }, 'world', 5);
  enterZone(z.id as ZoneId, z.gates[0].id);
  game.foes = [];
  game.packs = [];
  return z;
}
function ha(k: 'da' | 'boss' = 'da') {
  const e = spawnFoe(k, game.p.x + 20, game.p.y);
  e.dead = true;
  onFoeKilled(e);
  game.foes = game.foes.filter((q) => q !== e);
}
const co = (...l: ThuId[]) => {
  prog.thu.co.push(...l);
};
afterEach(() => {
  delete keys.KeyD;
  setProgress(defaultProgress());
});

describe('dữ liệu thú', () => {
  it('con nào cũng có đủ hai đường, trừ con độc quyền nạp; bậc cao hơn thì đắt hơn, lâu hơn; tọa kỵ bậc cao chạy nhanh hơn', () => {
    expect(THU_IDS).toHaveLength(THU_KY_IDS.length + THU_LINH_IDS.length);
    for (const loai of [THU_KY_IDS, THU_LINH_IDS]) {
      const l = loai
        .map((id) => THU[id])
        .filter((d) => !d.nap)
        .sort((a, b) => a.ph - b.ph || a.gia - b.gia);
      l.forEach((d, i) => {
        expect(d.gia, d.n).toBeGreaterThan(0);
        expect(d.can, d.n).toBeGreaterThan(0);
        expect(d.le, d.n).toBeGreaterThan(0);
        if (i && d.ph > l[i - 1].ph) {
          expect(d.gia, d.n).toBeGreaterThan(l[i - 1].gia);
          expect(d.can, d.n).toBeGreaterThan(l[i - 1].can);
          expect(d.toc ?? 1, d.n).toBeGreaterThanOrEqual(l[i - 1].toc ?? 1);
        }
      });
    }
    expect(new Set(THU_IDS.map((id) => THU[id].n)).size).toBe(THU_IDS.length);
  });
  it('tọa kỵ chỉ thêm tốc chạy, không quá một nửa; mỗi linh thú một công năng', () => {
    for (const id of THU_KY_IDS) {
      expect(THU[id].toc, id).toBeGreaterThan(0);
      expect(THU[id].toc, id).toBeLessThanOrEqual(0.5);
      expect(THU[id].phuc, id).toBeUndefined();
      // ba hướng, con chỉ có tranh nhìn nghiêng thì một
      expect(THU_GHE[id], id).toHaveLength(THU_MOT.includes(id) ? 1 : 3);
      for (const r of THU_GHE[id]!) expect(r, id).toHaveLength(BAY_NHIP[id] ?? 5);
    }
    expect(new Set(THU_LINH_IDS.map((id) => THU[id].phuc![0])).size).toBe(Object.keys(THU_PHUC).length);
    for (const id of THU_IDS) expect(THU_TAM[id], id).toHaveLength(4);
  });
});

describe('Bắc Minh Băng Côn (T88): tọa kỵ bay, chỉ có qua cửa nạp', () => {
  it('không gom được duyên, không ký, không đổi bằng Duyên Ngọc; có sẵn thì vẫn chọn cưỡi được', () => {
    setProgress(defaultProgress());
    prog.pl.ngoc = 1e6;
    prog.coin = 1e6;
    noteThu('trum');
    expect(duyenThu('bang_con')).toBe(0);
    expect(kyDuoc('bang_con')).toBe(false);
    expect(kyThu('bang_con')).toBe(false);
    expect(doiDuoc('bang_con')).toBe(false);
    expect(doiThu('bang_con')).toBe(false);
    expect(prog.pl.ngoc).toBe(1e6);
    co('bang_con');
    expect(chonThu('bang_con')).toBe(true);
    expect(prog.thu.ky).toBe('bang_con');
  });
  it('mười hai nhịp nối vòng: chót đuôi và chỗ ngồi không nhảy giữa hai nhịp liền nhau, kể cả từ nhịp cuối về nhịp đầu', () => {
    for (const bang of [BAY_DUOI.bang_con!, THU_GHE.bang_con!]) {
      expect(bang).toHaveLength(1);
      for (const r of bang) {
        expect(r).toHaveLength(BAY_NHIP.bang_con!);
        r.forEach(([x, z], i) => {
          const [x2, z2] = r[(i + 1) % r.length];
          expect(Math.hypot(x2 - x, z2 - z)).toBeLessThan(5);
        });
      }
    }
  });
});

describe('hai đường có được một con', () => {
  it('hạ yêu thú thì gom duyên với đúng những con của đại lục đó; đủ thì ký khế ước, mất linh thạch làm lễ', () => {
    vao('tuyet');
    ha();
    expect(duyenThu('tuyet_ung')).toBe(1);
    expect(duyenThu('o_van')).toBe(1);
    expect(duyenThu('viem_lan')).toBe(0);
    ha('boss');
    expect(duyenThu('tuyet_ung')).toBeGreaterThan(5);
    prog.thu.duyen.tuyet_ung = THU.tuyet_ung.can - 1;
    prog.coin = 1e6;
    expect(kyDuoc('tuyet_ung')).toBe(false);
    expect(kyThu('tuyet_ung')).toBe(false);
    ha();
    ha();
    expect(duyenThu('tuyet_ung')).toBe(THU.tuyet_ung.can);
    const coin = prog.coin;
    expect(kyThu('tuyet_ung')).toBe(true);
    expect(prog.coin).toBe(coin - THU.tuyet_ung.le);
    expect([coThu('tuyet_ung'), prog.thu.ky, prog.thu.cuoi, duyenThu('tuyet_ung')]).toEqual([true, 'tuyet_ung', true, 0]);
    // đã có thì thôi gom, không ký được lần nữa
    ha();
    expect(duyenThu('tuyet_ung')).toBe(0);
    expect(kyThu('tuyet_ung')).toBe(false);
  });
  it('đổi Duyên Ngọc: đủ ngọc mới đổi được, trừ đúng giá, không đổi được hai lần', () => {
    vao('tuyet');
    prog.pl.ngoc = THU.lam_ho.gia - 1;
    expect(doiThu('lam_ho')).toBe(false);
    prog.pl.ngoc = THU.lam_ho.gia + 7;
    expect(doiDuoc('lam_ho')).toBe(true);
    expect(doiThu('lam_ho')).toBe(true);
    expect([prog.pl.ngoc, prog.thu.linh]).toEqual([7, 'lam_ho']);
    prog.pl.ngoc = 9999;
    expect(doiThu('lam_ho')).toBe(false);
    expect(prog.pl.ngoc).toBe(9999);
  });
  it('đủ duyên mà thiếu linh thạch thì chưa ký được và không mất gì', () => {
    vao('tuyet');
    prog.thu.duyen.o_van = THU.o_van.can;
    prog.coin = THU.o_van.le - 1;
    expect(kyThu('o_van')).toBe(false);
    expect([prog.coin, duyenThu('o_van')]).toEqual([THU.o_van.le - 1, THU.o_van.can]);
  });
});

describe('cưỡi', () => {
  const di = (giay: number) => {
    keys.KeyD = 1;
    const x = game.p.x;
    run(giay);
    delete keys.KeyD;
    return game.p.x - x;
  };
  const batDau = () => {
    vao('tuyet');
    co('tu_su');
    prog.thu.ky = 'tu_su';
    Object.assign(game.p, { x: 560, y: 470 });
  };
  it('bấm phím là lên ngay, chạy nhanh hơn đúng mức của con đó; bấm lại thì xuống', () => {
    batDau();
    const bo = di(0.5);
    Object.assign(game.p, { x: 560, y: 470 });
    batCuoi();
    run(0.05);
    expect(game.cuoi).toBe(true);
    expect(cuoiToc()).toBeCloseTo(1 + THU.tu_su.toc!);
    expect(di(0.5) / bo).toBeCloseTo(1 + THU.tu_su.toc!, 1);
    batCuoi();
    run(0.05);
    expect([!!game.cuoi, prog.thu.cuoi]).toEqual([false, false]);
    expect(cuoiToc()).toBe(1);
  });
  it('lướt, trúng đòn hay bị yêu thú nhắm thì xuống; yên một lúc thì tự lên lại', () => {
    batDau();
    batCuoi();
    run(0.05);
    game.p.dash = { a: 0, v: 200, t: 0.1 } as typeof game.p.dash;
    run(0.03);
    expect(!!game.cuoi).toBe(false);
    run(CUOI_YEN * 0.6);
    expect(!!game.cuoi).toBe(false);
    run(CUOI_YEN);
    expect(game.cuoi).toBe(true);
    const e = spawnFoe('da', game.p.x + 90, game.p.y);
    e.aggro = true;
    run(0.03);
    expect(!!game.cuoi).toBe(false);
    run(CUOI_YEN * 1.5);
    expect(!!game.cuoi).toBe(false);
    expect(prog.thu.cuoi).toBe(true);
  });
  it('chưa có tọa kỵ, trong bí cảnh hay đang hóa yêu thân thì không cưỡi được', () => {
    vao('tuyet');
    batCuoi();
    run(0.1);
    expect([!!game.cuoi, prog.thu.cuoi]).toEqual([false, false]);
    batDau();
    game.p.form = 9;
    batCuoi();
    run(0.1);
    expect(!!game.cuoi).toBe(false);
    game.p.form = 0;
    run(CUOI_YEN + 0.1);
    expect(game.cuoi).toBe(true);
  });
  it('chọn lại đúng con đang cưỡi thì cho nghỉ; con chưa có thì không chọn được', () => {
    batDau();
    expect(chonThu('o_van')).toBe(false);
    chonThu('tu_su');
    expect([prog.thu.ky, prog.thu.cuoi]).toEqual([null, false]);
    chonThu('tu_su');
    expect([prog.thu.ky, prog.thu.cuoi]).toEqual(['tu_su', true]);
  });
});

describe('linh thú theo người', () => {
  it('mỗi con chỉ lo đúng việc của nó, và số đo được đổi theo', () => {
    vao('tuyet');
    co(...THU_LINH_IDS);
    const goc = absorbRate();
    for (const id of THU_LINH_IDS) {
      prog.thu.linh = id;
      const [k, v] = THU[id].phuc!;
      expect(phucThu(k), id).toBeCloseTo(1 + v);
      for (const q of Object.keys(THU_PHUC) as (keyof typeof THU_PHUC)[]) if (q !== k) expect(phucThu(q), id + q).toBe(1);
    }
    prog.thu.linh = 'lam_ho';
    expect(absorbRate() / goc).toBeCloseTo(1 + THU.lam_ho.phuc![1]);
    game.p.hp = 1;
    prog.thu.linh = null;
    run(1);
    const cham = game.p.hp;
    game.p.hp = 1;
    prog.thu.linh = 'giap_quy';
    run(1);
    expect(game.p.hp).toBeGreaterThan(cham);
  });
});

describe('bản lưu', () => {
  it('bản 18 lên bản 19 thì sổ thú trống, còn lại giữ nguyên', () => {
    expect(SAVE_VERSION).toBe(26);
    const s = createNewSave(1700000000000, undefined, 'Tô Diệp');
    s.progress.coin = 77;
    const { thu: _thu, ...cu } = s.progress;
    const m = migrateSave({ ...s, version: 18, progress: cu });
    expect(m.status == 'ok' && m.save.progress.thu).toEqual(thuMoi());
    expect(m.status == 'ok' && m.save.progress.coin).toBe(77);
    s.progress.thu = {
      co: ['o_van', 'lam_ho'],
      duyen: { tu_su: 12 },
      ky: 'o_van',
      linh: 'lam_ho',
      cuoi: true,
      nuoi: {},
      phien: 0,
    };
    const v = validateSave(JSON.parse(JSON.stringify(s)));
    expect(v.ok && v.value.progress.thu).toEqual(s.progress.thu);
  });
  it('mã lạ thì bỏ, chọn con chưa có thì gỡ, số sai thì báo lỗi; chép ra không dính bản gốc', () => {
    const t = validateThu({
      co: ['o_van', 'o_van', 'la'],
      duyen: { o_van: 9, tu_su: 1e9, la: 3 },
      ky: 'tu_su',
      linh: 'o_van',
      cuoi: true,
    });
    expect(t).toEqual({
      ok: true,
      value: { co: ['o_van'], duyen: { tu_su: THU.tu_su.can }, ky: null, linh: null, cuoi: false, nuoi: {}, phien: 0 },
    });
    for (const x of [{ ...thuMoi(), duyen: { o_van: -1 } }, { ...thuMoi(), co: [3] }, { ...thuMoi(), ky: 4 }, 'a', null]) {
      expect(validateThu(x).ok, JSON.stringify(x)).toBe(false);
    }
    const p = createNewSave().progress;
    p.thu.co.push('o_van');
    const q = cloneProgressSave(p);
    q.thu.co.push('tu_su');
    expect(p.thu.co).toEqual(['o_van']);
  });
});
