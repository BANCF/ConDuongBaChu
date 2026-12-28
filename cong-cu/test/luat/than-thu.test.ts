// Bài kiểm bồi dưỡng linh thú (T84, docs/113): cấp, sao, yêu kỹ, chỉ số thêm cho chủ, thú đánh trận, bản lưu 26.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { WATER_MASK } from '../../../src/assets';
import { spawnFoe } from '../../../src/core/foes';
import { onFoeKilled } from '../../../src/core/loot';
import { enterZone } from '../../../src/core/packs';
import { defaultProgress, prog, setProgress } from '../../../src/core/progress';
import { heroStats, refreshHeroStats } from '../../../src/core/rules';
import { nuoiMoi, thuMoi } from '../../../src/core/so-thu';
import { game } from '../../../src/core/state';
import {
  anCo,
  capTran,
  choAn,
  heSoCua,
  hocGia,
  hocKhoa,
  hocKy,
  khoaKy,
  kyO,
  lenSao,
  linhStat,
  muaPhien,
  saoKhoa,
  saoTiLe,
  capCan,
  heSoThu,
} from '../../../src/core/than-thu';
import { diTheo, stepLinhThu } from '../../../src/core/than-thu-tran';
import { chonThu } from '../../../src/core/thu-cuoi';
import { KY_BAC, LINH_LUC, PHIEN, THU_CAP, THU_DON, THU_SAO, YEU_KY, YEU_KY_IDS } from '../../../src/data/than-thu';
import { ZONES } from '../../../src/data/the-gioi/dai-luc';
import { THU, THU_LINH_IDS, type LinhId } from '../../../src/data/thu-cuoi';
import { migrateSave } from '../../../src/save/migrate';
import { SAVE_VERSION, cloneProgressSave, createNewSave, validateSave } from '../../../src/save/schema';
import { validateThu } from '../../../src/save/thu';
import type { Foe, ZoneId } from '../../../src/types';
import { ROOT, open, run } from '../san';
import { docNuoc } from '../doc-nuoc';

function vao() {
  const z = Object.values(ZONES).find((q) => q.region === 'truc' && !q.instance && q.gates.length)!;
  WATER_MASK[z.id] ??= docNuoc(`${ROOT}public/assets/nen/${z.bg ?? z.id}.nuoc`);
  open({ reg: z.region }, 'world', 5);
  enterZone(z.id as ZoneId, z.gates[0].id);
  game.foes = [];
  game.packs = [];
}
const cho = (id: LinhId, n: Partial<ReturnType<typeof nuoiMoi>> = {}) => {
  prog.thu.co.push(id);
  prog.thu.nuoi[id] = { ...nuoiMoi(), ...n };
  prog.thu.linh = id;
};
/** Một con đứng yên thật dai để đo lực; mồi: đang nhắm vào chủ hay chưa */
function coc(dx: number, aggro = true): Foe {
  const e = spawnFoe('da', game.p.x + dx, game.p.y);
  Object.assign(e, { born: 0, hp: 1e9, max: 1e9, sp: 0, at: 0, aggro });
  return e;
}
afterEach(() => {
  vi.restoreAllMocks();
  setProgress(defaultProgress());
});

describe('dữ liệu', () => {
  it('con nào cũng có chỉ số và một chiêu; con độc quyền nạp thêm nhiều hơn con thường nhưng không quá gấp đôi', () => {
    const tong = (id: LinhId) => Object.values(LINH_LUC[id].st).reduce((a, b) => a + b, 0);
    const nap = THU_LINH_IDS.filter((id) => THU[id].nap);
    const thuong = THU_LINH_IDS.filter((id) => !THU[id].nap);
    expect([nap.length, thuong.length]).toEqual([4, 4]);
    const cao = Math.max(...thuong.map(tong));
    for (const id of nap) {
      expect(tong(id), id).toBeGreaterThan(Math.min(...thuong.map(tong)));
      expect(tong(id), id).toBeLessThanOrEqual(cao * 2);
    }
    for (const id of THU_LINH_IDS) expect(LINH_LUC[id].ch.co > 0 || (LINH_LUC[id].ch.khien ?? 0) > 0, id).toBe(true);
    expect(KY_BAC.reduce((a, b) => a + b.ti, 0)).toBeCloseTo(1);
  });
  it('nuôi hết cỡ thì mỗi chỉ số thêm chưa tới một phần ba, công chưa tới một phần năm', () => {
    vao();
    prog.realm = 8;
    prog.stage = 4;
    for (const id of THU_LINH_IDS) {
      cho(id, { cap: 60, sao: 6, ky: YEU_KY_IDS.slice(0, 4).map((k) => [k, 2, 0]) });
      for (const [k, v] of Object.entries(linhStat(id))) expect(v, id + k).toBeLessThan(k == 'atk' ? 0.2 : 0.33);
    }
  });
});

describe('cấp', () => {
  it('trần theo cảnh giới của chủ, cao nhất 60; hạ yêu thú thì con đang theo lớn lên, tới trần thì dừng', () => {
    vao();
    cho('ngan_ho');
    prog.realm = 1;
    prog.stage = 1;
    expect(capTran()).toBe(THU_CAP.goc);
    for (let i = 0; i < 400; i++) {
      const e = spawnFoe('da', game.p.x + 20, game.p.y);
      e.dead = true;
      onFoeKilled(e);
      game.foes = [];
    }
    expect(prog.thu.nuoi.ngan_ho).toMatchObject({ cap: 4, exp: 0 });
    prog.realm = 8;
    prog.stage = 4;
    expect(capTran()).toBe(60);
  });
  it('cho ăn vừa đủ một cấp, không ăn phí; tới trần thì không ăn nữa', () => {
    vao();
    cho('ngan_ho');
    prog.junk = { 'nanh.1': 1, 'da.1': 5 };
    const can = Math.ceil(capCan(1) / 18);
    expect(anCo(1)).toBe(6);
    expect(choAn('ngan_ho', 1)).toBe(can);
    expect(prog.thu.nuoi.ngan_ho!.cap).toBe(2);
    expect(anCo(1)).toBe(6 - can);
    prog.thu.nuoi.ngan_ho!.cap = capTran();
    expect(choAn('ngan_ho', 1)).toBe(0);
    expect(choAn('au_long', 1)).toBe(0);
  });
});

describe('sao', () => {
  it('đủ cấp, đủ tinh thạch, đủ linh thạch mới lên được; xịt mất nguyên liệu, giữ sao, lần sau dễ hơn', () => {
    vao();
    prog.realm = 5;
    cho('lam_ho', { cap: 11, sao: 1 });
    const q = THU_SAO[1];
    prog.mat.tinhThach = { kim: 5, hoa: 30 };
    prog.coin = q.coin * 3;
    expect(saoKhoa('lam_ho')).toContain('cấp');
    prog.thu.nuoi.lam_ho!.cap = 12;
    expect(saoKhoa('lam_ho')).toBeNull();
    vi.spyOn(Math, 'random').mockReturnValue(0.99);
    expect(lenSao('lam_ho')).toBe('xit');
    expect(prog.thu.nuoi.lam_ho).toMatchObject({ cap: 12, sao: 1, xit: 1 });
    expect(Object.values(prog.mat.tinhThach).reduce((a, b) => a! + b!, 0)).toBe(35 - q.da);
    expect(prog.coin).toBe(q.coin * 2);
    expect(saoTiLe('lam_ho')).toBeCloseTo(q.ti + 0.05);
    vi.spyOn(Math, 'random').mockReturnValue(0.01);
    expect(lenSao('lam_ho')).toBe('len');
    expect(prog.thu.nuoi.lam_ho).toMatchObject({ sao: 2, xit: 0 });
    expect(kyO('lam_ho')).toBe(2);
  });
});

describe('yêu kỹ', () => {
  it('ô trống dùng trước, không ra trùng; hết ô thì đè ô chưa khóa, khóa ô tốn thêm phiến', () => {
    vao();
    cho('kim_dieu', { cap: 10, sao: 2 });
    prog.thu.phien = 200;
    expect([hocKy('kim_dieu'), hocKy('kim_dieu')]).toEqual([0, 1]);
    const g = prog.thu.nuoi.kim_dieu!;
    khoaKy('kim_dieu', 0);
    const giu = [...g.ky[0]];
    expect(hocGia('kim_dieu')).toBe(2);
    for (let i = 0; i < 40; i++) {
      const cu = prog.thu.phien;
      expect(hocKy('kim_dieu')).toBe(1);
      expect(prog.thu.phien).toBe(cu - 2);
      expect(new Set(g.ky.map((k) => k[0])).size).toBe(2);
    }
    expect(g.ky[0]).toEqual(giu);
    khoaKy('kim_dieu', 1);
    expect(hocKhoa('kim_dieu')).not.toBeNull();
    expect(hocKy('kim_dieu')).toBe(-1);
    prog.pl.ngoc = PHIEN.gia;
    expect([muaPhien(), muaPhien(), prog.pl.ngoc]).toEqual([true, false, 0]);
  });
});

describe('thêm chỉ số cho chủ', () => {
  it('chỉ con đang theo mới tính; cho nghỉ thì trả lại như cũ', () => {
    vao();
    prog.realm = 5;
    const goc = heroStats();
    prog.thu.co.push('ngan_ho');
    prog.thu.nuoi.ngan_ho = { ...nuoiMoi(), cap: 20, sao: 2, ky: [['truong_sinh', 2, 0]] };
    expect(heroStats().atk).toBe(goc.atk);
    chonThu('ngan_ho');
    const h = heSoThu(20, 2);
    expect(heSoCua('ngan_ho')).toBeCloseTo(h);
    expect(heroStats().crit).toBeCloseTo(goc.crit + 0.012 * h);
    expect(heroStats().atk).toBeGreaterThan(goc.atk);
    expect(game.p.max).toBeCloseTo(heroStats().max);
    expect(linhStat('ngan_ho').max).toBeCloseTo(YEU_KY.truong_sinh.v * 2.4);
    chonThu('ngan_ho');
    expect(heroStats()).toEqual(goc);
  });
});

describe('đánh trận', () => {
  it('chỉ đánh con đang nhắm vào chủ, không chọc bãi đang yên', () => {
    vao();
    cho('ngan_ho', { cap: 4 });
    const yen = coc(60, false);
    for (let i = 0; i < 120; i++) stepLinhThu(1 / 60);
    expect(yen.hp).toBe(1e9);
    expect(diTheo(game.p).dich).toBeNull();
  });
  it.each([...THU_LINH_IDS])('%s: vào trận thì ra đòn thường và chiêu riêng, đứng gần kẻ địch', (id) => {
    vao();
    cho(id, { cap: 4 });
    const e = coc(70);
    const khien = LINH_LUC[id].ch.khien;
    let cao = 0;
    for (let i = 0; i < 480; i++) {
      Object.assign(e, { x: game.p.x + 70, y: game.p.y, aggro: true, retreat: false });
      game.p.hp = game.p.max;
      run(1 / 60);
      cao = Math.max(cao, game.p.shieldHp);
    }
    expect(e.hp).toBeLessThan(1e9);
    if (khien) expect(cao).toBeCloseTo(game.p.max * khien * heSoCua(id), 0);
    const s = diTheo(game.p);
    expect(Math.hypot(s.x - e.x, s.y - e.y)).toBeLessThan(THU_DON.xa + 60);
  });
  it('sao và cấp cao thì đánh đau hơn; chủ yếu máu thì Hộ Chủ dựng khiên', () => {
    const do1 = (n: Partial<ReturnType<typeof nuoiMoi>>) => {
      vao();
      prog.realm = 8;
      prog.stage = 4;
      cho('ngan_ho', n);
      refreshHeroStats();
      const e = coc(50);
      for (let i = 0; i < 1200; i++) {
        Object.assign(e, { x: game.p.x + 50, y: game.p.y, aggro: true, retreat: false });
        run(1 / 60);
      }
      return 1e9 - e.hp;
    };
    expect(do1({ cap: 60, sao: 6 }) / do1({ cap: 1 })).toBeGreaterThan(2.5);
    vao();
    cho('giap_quy', { ky: [['ho_chu', 2, 0]] });
    game.p.hp = game.p.max * 0.2;
    stepLinhThu(1 / 60);
    expect(game.p.shieldHp).toBeCloseTo(game.p.max * YEU_KY.ho_chu.v * 2.4);
  });
});

describe('bản lưu 26', () => {
  it('bản 25 lên: thú đang có giữ nguyên, sổ nuôi trống', () => {
    expect(SAVE_VERSION).toBe(26);
    const s = createNewSave(1700000000000, undefined, 'Tô Diệp');
    s.progress.thu.co = ['lam_ho'];
    const { nuoi: _n, phien: _p, ...cu } = s.progress.thu;
    const m = migrateSave({ ...s, version: 25, progress: { ...s.progress, thu: cu } });
    expect(m.status == 'ok' && m.save.progress.thu).toEqual({ ...thuMoi(), co: ['lam_ho'] });
  });
  it('ghi ra đọc lại như nhau; số ngoài khung thì báo lỗi, kỹ lạ hay thừa ô thì bỏ; chép không dính bản gốc', () => {
    const p = createNewSave().progress;
    p.thu = {
      ...thuMoi(),
      co: ['lam_ho'],
      linh: 'lam_ho',
      phien: 7,
      nuoi: {
        lam_ho: {
          cap: 13,
          exp: 40,
          sao: 2,
          xit: 1,
          ky: [
            ['hau_bi', 1, 1],
            ['cuong_no', 0, 0],
          ],
        },
      },
    };
    const v = validateSave(JSON.parse(JSON.stringify({ ...createNewSave(), progress: p })));
    expect(v.ok && v.value.progress.thu).toEqual(p.thu);
    const q = cloneProgressSave(p);
    q.thu.nuoi.lam_ho!.ky[0][2] = 0;
    q.thu.nuoi.lam_ho!.cap = 40;
    expect(p.thu.nuoi.lam_ho).toMatchObject({ cap: 13, ky: [['hau_bi', 1, 1], expect.anything()] });
    const nuoi = (n: object) => validateThu({ ...thuMoi(), nuoi: { lam_ho: { ...nuoiMoi(), ...n } } });
    for (const n of [{ cap: 0 }, { cap: 61 }, { sao: 7 }, { exp: -1 }, { ky: [['hau_bi', 3, 0]] }, { ky: 1 }]) {
      expect(nuoi(n).ok, JSON.stringify(n)).toBe(false);
    }
    const la = nuoi({
      ky: [
        ['la', 0, 0],
        ['hau_bi', 0, 0],
        ['thon_phe', 0, 0],
      ],
    });
    expect(la.ok && la.value.nuoi.lam_ho!.ky).toEqual([['hau_bi', 0, 0]]);
  });
});

describe('chủ gục trong tổ (O07B)', () => {
  it('chủ nằm chờ cứu thì thú không đánh thay', () => {
    vao();
    cho('ngan_ho', { cap: 20 });
    const e = coc(50);
    const danh = (buoc: () => void) => {
      const cu = e.hp;
      for (let i = 0; i < 240; i++) {
        Object.assign(e, { x: game.p.x + 50, y: game.p.y, aggro: true, retreat: false });
        buoc();
      }
      return cu - e.hp;
    };
    expect(danh(() => run(1 / 60))).toBeGreaterThan(0);
    game.guc = { t: 0, k: 0 };
    expect(danh(() => stepLinhThu(1 / 60))).toBe(0);
    expect(diTheo(game.p).dich).toBeNull();
    game.guc = null;
    expect(danh(() => run(1 / 60))).toBeGreaterThan(0);
  });
});
