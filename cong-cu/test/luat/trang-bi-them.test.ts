// Bài kiểm luật T92: chỉ tiêu từng loại/nhóm/cấp, không trùng mã và tên, kiểm từng nội tại (đủ điều kiện thì có, thiếu thì không), đồ bộ 3/5 món.
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { ATLAS } from '../../../src/assets';
import { activeSets, boCuaMon, setBonuses, setPassives } from '../../../src/core/do-bo';
import { hurtHero } from '../../../src/core/damage';
import { spawnFoe } from '../../../src/core/foes';
import {
  activePassives,
  onCastPassive,
  onCrit,
  onDodgePassive,
  onHurtPassive,
  onKillPassive,
  onPerfectDodge,
  onSwapPassive,
  onUltPassive,
  passiveDmg,
  passiveSpeed,
  passiveTakeMul,
} from '../../../src/core/noi-tai';
import { defaultProgress, prog, setProgress, type GearItem } from '../../../src/core/progress';
import { build, game } from '../../../src/core/state';
import { addGear, equipGear, unequipGear } from '../../../src/core/trang-bi';
import { DO_BO } from '../../../src/data/do-bo';
import { DO_BO_THEM, PASSIVES_BO_THEM } from '../../../src/data/do-bo-them';
import type { DkChienThuat } from '../../../src/data/khuon-moi';
import { CAP } from '../../../src/data/pham-cap';
import { GEAR, PASSIVES, PHAP_BAO_NHOM, type GearKind, type PassiveDef } from '../../../src/data/trang-bi';
import { GEAR_THEM, PASSIVES_THEM } from '../../../src/data/trang-bi-them';
import { gfx, spritePool } from '../../../src/render/view';
import type { Foe } from '../../../src/types';
import { damageDuring, ELEMENTS_ALL, open, release, run } from '../san';
import { danhRaMoi } from '../../../src/core/noi-tai-them';

/** Các cấp đã triển khai xong (tăng dần từ Mẻ 1 tới Mẻ 5) */
const CAPS_DONE: readonly number[] = [0, 1, 2, 3, 4];
const WEAR_KINDS: GearKind[] = ['mu', 'ao', 'gang', 'giay', 'dai', 'ngoc'];
const PB_NHOM = Object.keys(PHAP_BAO_NHOM) as (keyof typeof PHAP_BAO_NHOM)[];

let netLog: string[] = [];
const anhGia: object = new Proxy(
  {},
  {
    get: (_, k) =>
      k == 'fr' || k == 'tk'
        ? undefined
        : k == 'visible'
          ? true
          : (...a: unknown[]) => (k == 'setTexture' && netLog.push(String(a[1])), anhGia),
    set: () => true,
  },
);
const beCu = Object.getPrototypeOf(spritePool);
beforeAll(() => {
  Object.setPrototypeOf(
    spritePool,
    new Proxy(Array.prototype, { get: (t, k) => (/^\d+$/.test(String(k)) ? anhGia : Reflect.get(t, k)) }),
  );
  for (const k of ['line', 'ring', 'ell', 'glow', 'light'] as const)
    vi.spyOn(gfx, k).mockImplementation(() => void netLog.push(k));
});
afterAll(() => {
  Object.setPrototypeOf(spritePool, beCu);
  vi.restoreAllMocks();
});
afterEach(() => {
  setProgress(defaultProgress());
  release();
});

function macMon(b: string): GearItem {
  const d = GEAR[b];
  const realm = CAP[d.cap].realm[0];
  setProgress(defaultProgress());
  Object.assign(prog, { realm, stage: 1 });
  open({ reg: 'tuyet', wp: ['kiem', 'dao'] as typeof build.wp, path: ['linh', 'the'], root: ['kim'], org: 'tien' }, 'world', 11);
  Object.assign(prog, { realm, stage: 1 });
  Object.assign(game.p, { x: 1130, y: 520, aim: 0, crit: 0, hp: game.p.max, mp: game.p.mpMax * 0.55, shieldHp: 0 });
  game.foes = [];
  const item: GearItem = { b, g: d.cap * 4 + 3, r: 0, af: [] };
  addGear(item);
  expect(equipGear(0), b).toBe(true);
  return item;
}

function quai(...at: [number, number][]): Foe[] {
  return at.map(([dx, dy]) => {
    const e = spawnFoe('coc', game.p.x + dx, game.p.y + dy);
    e.hp = e.max = 1e9;
    e.born = 0;
    return e;
  });
}

function ve(): string[] {
  netLog = [];
  for (const o of game.fx) {
    if (o.t >= 0) o.draw?.();
  }
  return netLog;
}

function kich(when: PassiveDef['when'], e: Foe): void {
  if (when === 'bao') onCrit(e);
  else if (when === 'ha') onKillPassive(e);
  else if (when === 'biDanh') onHurtPassive();
  else if (when === 'luot') onDodgePassive();
  else if (when === 'chieu') onCastPassive();
  else if (when === 'hop') onUltPassive();
  else if (when === 'neDung') onPerfectDodge();
  else if (when === 'doiVuKhi') onSwapPassive();
}

/** Dựng sân đúng hoặc thiếu điều kiện chiến thuật dk */
function datDk(dk: DkChienThuat | undefined, du: boolean, foes: Foe[]): void {
  const p = game.p;
  const e = foes[0];
  if (!dk) return;
  if (dk === 'giuXa') {
    for (let i = 0; i < game.foes.length; i++) {
      game.foes[i].x = p.x + (du ? 132 + i * 24 : 28 + i * 12);
    }
  } else if (dk === 'apSat') {
    for (let i = 0; i < game.foes.length; i++) {
      game.foes[i].x = p.x + (du ? 24 + i * 6 : 132 + i * 20);
    }
  } else if (dk === 'tuKhi') {
    if (du) {
      run(1.25);
    } else {
      p.moving = true;
      p.x += 4;
      run(0.05);
      p.moving = false;
    }
  } else if (dk === 'duoiNua') {
    p.hp = p.max * (du ? 0.35 : 0.9);
  } else if (dk === 'sauLung') {
    // e.a = 0 (quay sang phải); người đứng bên trái (e.x > p.x) -> sau lưng!
    e.a = du ? 0 : Math.PI;
    e.x = p.x + 36;
  } else if (dk === 'donBay') {
    if (du) {
      while (game.foes.length < 3) {
        const q = spawnFoe('coc', p.x + 30 + game.foes.length * 10, p.y + 8);
        q.hp = q.max = 1e9;
        q.born = 0;
      }
    } else {
      game.foes = [e];
    }
  } else if (dk === 'haTinhAnh') {
    e.k = 'coc';
    e.loai = du ? 'soi_dau_dan' : 'soi_tuyet';
  } else if (dk === 'linhDay') {
    p.mp = p.mpMax * (du ? 0.9 : 0.4);
  } else if (dk === 'linhCan') {
    p.mp = p.mpMax * (du ? 0.2 : 0.85);
  } else if (dk === 'coKhien') {
    p.shieldHp = du ? p.max * 0.12 : 0;
    p.shieldT = du ? 5 : 0;
  } else if (dk === 'dichTrangThai') {
    e.slow = du ? 2 : 0;
    e.burn = 0;
    e.stun = 0;
    e.sunder = 0;
  } else if (dk === 'luotKep') {
    if (du) {
      onDodgePassive();
      game.t += 0.6;
    } else {
      game.t += 3.0;
    }
  } else if (dk === 'sauDoiVuKhi') {
    if (du) {
      onSwapPassive();
    } else {
      game.t += 5.0;
    }
  } else if (dk === 'sauNeDung') {
    if (du) {
      onPerfectDodge();
    } else {
      game.t += 5.0;
    }
  }
}

describe('chỉ tiêu dữ liệu T92', () => {
  it('đủ số món từng loại, từng nhóm pháp bảo và 3 bộ mới cho mọi cấp đã làm; không trùng mã, tên và hợp quy chuẩn', () => {
    const allNewIds = Object.keys(GEAR_THEM);
    expect(allNewIds).toHaveLength(CAPS_DONE.length * 18);
    expect(Object.keys(PASSIVES_THEM)).toHaveLength(CAPS_DONE.length * 18);
    expect(DO_BO_THEM).toHaveLength(CAPS_DONE.length * 3);
    expect(Object.keys(PASSIVES_BO_THEM)).toHaveLength(CAPS_DONE.length * 3);

    for (const cap of CAPS_DONE) {
      const ofCap = allNewIds.filter((b) => GEAR_THEM[b].cap === cap);
      expect(ofCap, `tổng món cấp ${cap}`).toHaveLength(18);
      for (const k of WEAR_KINDS) {
        expect(
          ofCap.filter((b) => GEAR_THEM[b].k === k),
          `cấp ${cap} loại ${k}`,
        ).toHaveLength(2);
      }
      const pbs = ofCap.filter((b) => GEAR_THEM[b].k === 'phapBao');
      expect(pbs, `cấp ${cap} pháp bảo`).toHaveLength(6);
      for (const nhom of PB_NHOM) {
        expect(
          pbs.filter((b) => GEAR_THEM[b].nhom === nhom),
          `cấp ${cap} nhóm ${nhom}`,
        ).toHaveLength(1);
      }
      const boCap = DO_BO_THEM.filter((bo) => bo.cap === cap);
      expect(boCap, `số bộ cấp ${cap}`).toHaveLength(3);
      for (const bo of boCap) {
        expect(bo.mon).toHaveLength(5);
        const kinds = new Set<GearKind>();
        for (const m of bo.mon) {
          expect(GEAR_THEM[m], `${bo.id} phải lấy từ món mới`).toBeTruthy();
          expect(GEAR_THEM[m].cap, m).toBe(cap);
          expect(kinds.has(GEAR_THEM[m].k), `${bo.id} trùng ô`).toBe(false);
          kinds.add(GEAR_THEM[m].k);
        }
      }
    }

    // Không trùng tên trong toàn bộ GEAR, PASSIVES và DO_BO
    const gearNames = Object.values(GEAR).map((d) => d.n);
    const passiveNames = Object.values(PASSIVES).map((p) => p.n);
    const setNames = DO_BO.map((b) => b.n);
    expect(new Set(gearNames).size).toBe(gearNames.length);
    expect(new Set(passiveNames).size).toBe(passiveNames.length);
    expect(new Set(setNames).size).toBe(setNames.length);

    for (const b of allNewIds) {
      const d = GEAR_THEM[b];
      expect(ATLAS[d.ic], `${b}: ${d.ic}`).toBeTruthy();
      expect(PASSIVES_THEM[d.p], `${b} phải có nội tại riêng`).toBeTruthy();
      expect(d.d.length, b).toBeLessThanOrEqual(110);
      expect(d.d.endsWith('.'), b).toBe(true);
      expect(d.d, b).not.toMatch(/[–—]/);
    }

    // Khi đủ cả 5 cấp: kiểm phân bổ 8 hệ >= 10 món/hệ, tối đa 40 dùng nguyên khuôn cũ, >= 45 đổi cách đánh
    if (CAPS_DONE.length === 5) {
      for (const el of ELEMENTS_ALL) {
        expect(allNewIds.filter((b) => GEAR_THEM[b].el === el).length, `hệ ${el}`).toBeGreaterThanOrEqual(10);
      }
      const oldOnly = Object.values(PASSIVES_THEM).filter((p) => !!p.khuon && !p.moi).length;
      expect(oldOnly).toBeLessThanOrEqual(40);
      const tactical = Object.values(PASSIVES_THEM).filter(
        (p) => !!p.moi?.dk || p.when === 'neDung' || p.when === 'doiVuKhi' || p.moi?.k === 'luatLinh',
      ).length;
      expect(tactical).toBeGreaterThanOrEqual(45);
    }
  });
});

describe('từng nội tại mới chạy đúng mô tả (đủ điều kiện thì có, thiếu thì không)', () => {
  for (const [b, g] of Object.entries(GEAR_THEM)) {
    const def = PASSIVES_THEM[g.p];
    it(`${def.n} (${b}): chạy đúng tác dụng và tôn trọng điều kiện`, () => {
      macMon(b);
      const foes = quai([36, 0], [64, 16]);
      const p = game.p;
      const m = def.moi;

      // 1. Nếu có điều kiện chiến thuật dk -> kiểm tra THIẾU điều kiện thì KHÔNG chạy
      if (m?.dk) {
        datDk(m.dk, false, foes);
        if (m.k === 'donThem') {
          expect(passiveDmg(foes[0]), `${g.p} thiếu dk ${m.dk}`).toBe(1);
        } else {
          game.lastCombatT = game.t;
          const hp0 = p.hp;
          const mp0 = p.mp;
          const sh0 = p.shieldHp;
          const spd0 = passiveSpeed();
          let hpSau = hp0;
          let mpSau = mp0;
          const dmg0 = damageDuring(() => {
            kich(def.when, foes[0]);
            hpSau = p.hp;
            mpSau = p.mp;
            run(0.5);
          });
          expect(dmg0, `${g.p} thiếu dk ${m.dk} không được gây sát thương`).toBe(0);
          expect(p.shieldHp, `${g.p} thiếu dk không tạo khiên`).toBe(sh0);
          expect(passiveSpeed(), `${g.p} thiếu dk không tăng tốc`).toBe(spd0);
          if (m.hoTro === 'hoi') expect(hpSau, `${g.p} thiếu dk không hồi máu`).toBe(hp0);
          if (m.hoTro === 'linh') expect(mpSau, `${g.p} thiếu dk không hồi linh`).toBe(mp0);
        }
      }

      // 2. Dựng sân ĐỦ điều kiện -> kiểm tra CÓ tác dụng thật và có nét vẽ
      macMon(b);
      const foes2 = quai([36, 0], [64, 16]);
      const p2 = game.p;
      const thay = new Set<string>();
      const quetVe = () => {
        for (const q of ve()) thay.add(q);
      };

      if (m?.dk) {
        datDk(m.dk, true, foes2);
      }

      if (m?.k === 'donThem' || (m?.k === 'luatLinh' && m.luat === 'sauLungBao')) {
        if (m.luat === 'sauLungBao') {
          datDk('sauLung', false, foes2);
          expect(passiveDmg(foes2[0]), `${g.p} đánh trước mặt`).toBe(1);
          datDk('sauLung', true, foes2);
        }
        expect(passiveDmg(foes2[0]), `${g.p} đủ dk phải tăng sát thương`).toBeGreaterThan(1);
        run(0.2, quetVe);
        expect(thay.size, `${g.p} phải có hình vẽ`).toBeGreaterThan(0);
        return;
      }

      if (m?.k === 'hoTroMoi') {
        p2.hp = Math.min(p2.hp, p2.max * 0.45);
        if (m.dk !== 'linhDay') p2.mp = Math.min(p2.mp, p2.mpMax * 0.3);
        const hp0 = p2.hp;
        const mp0 = p2.mp;
        p2.shieldHp = 0;
        let mpSau = mp0;
        const dmg = damageDuring(() => {
          kich(def.when, foes2[0]);
          mpSau = p2.mp;
          run(0.4, quetVe);
        });
        if (m.hoTro === 'khien') expect(p2.shieldHp, g.p).toBeGreaterThan(0);
        else if (m.hoTro === 'hoi') expect(p2.hp, g.p).toBeGreaterThan(hp0);
        else if (m.hoTro === 'linh') expect(mpSau, g.p).toBeGreaterThan(mp0);
        else if (m.hoTro === 'nhanh') expect(passiveSpeed(), g.p).toBeGreaterThan(1);
        else if (m.hoTro === 'giam') expect(passiveTakeMul(), g.p).toBeLessThan(1);
        else if (m.hoTro === 'tang') expect(passiveDmg(foes2[0]), g.p).toBeGreaterThan(1);
        if (m.hoTroV) expect(dmg, g.p).toBeGreaterThan(0);
        expect(thay.size, `${g.p} phải có hình vẽ`).toBeGreaterThan(0);
        return;
      }

      if (def.khuon && !m) {
        const k = def.khuon;
        p2.hp = p2.max * 0.4;
        p2.mp = 0;
        p2.shieldHp = 0;
        const hp0 = p2.hp;
        const dmg = damageDuring(() => {
          kich(def.when, foes2[0]);
          run(1.5, quetVe);
        });
        if (k.k === 'hoi') expect(p2.hp, g.p).toBeGreaterThan(hp0);
        else if (k.k === 'khien') expect(p2.shieldHp, g.p).toBeGreaterThan(0);
        else if (k.k === 'linh') expect(p2.mp, g.p).toBeGreaterThan(0);
        else if (k.k === 'nhanh') expect(passiveSpeed(), g.p).toBeGreaterThan(1);
        else if (k.k === 'tang' || k.k === 'an') expect(passiveDmg(foes2[0]), g.p).toBeGreaterThan(1);
        else if (k.k === 'giam') {
          Object.assign(p2, { hp: p2.max, invulnT: 0, shieldHp: 0 });
          hurtHero(50);
          expect(p2.max - p2.hp).toBeGreaterThan(0);
        } else expect(dmg, g.p).toBeGreaterThan(0);
        expect(thay.size, `${g.p} phải có hình vẽ`).toBeGreaterThan(0);
        return;
      }

      // Các khuôn mới còn lại (trangKhuyet, thuyMac, setNhanh, tanTro, vatDat, haiNhip, luatLinh)
      if (m?.k === 'vatDat' && m.phe === 'hoTro') {
        p2.hp = p2.max * 0.4;
        p2.mp = p2.mpMax * 0.2;
        p2.shieldHp = 0;
        const hp0 = p2.hp;
        const mp0 = p2.mp;
        kich(def.when, foes2[0]);
        run(1.2, quetVe);
        if (m.hoTro === 'hoi') expect(p2.hp, g.p).toBeGreaterThan(hp0);
        else if (m.hoTro === 'linh') expect(p2.mp, g.p).toBeGreaterThan(mp0);
        else if (m.hoTro === 'khien') expect(p2.shieldHp, g.p).toBeGreaterThan(0);
        else if (m.hoTro === 'tang') expect(passiveDmg(foes2[0]), g.p).toBeGreaterThan(1);
        else if (m.hoTro === 'nhanh') expect(passiveSpeed(), g.p).toBeGreaterThan(1);
        expect(thay.size, `${g.p} phải có hình vẽ`).toBeGreaterThan(0);
        return;
      }

      if (m?.k === 'haiNhip') {
        const buffOnly = (k?: string) => !!k && ['khien', 'hoi', 'linh', 'nhanh', 'giam', 'tang', 'an'].includes(k);
        if (buffOnly(m.nhip1?.k) && buffOnly(m.nhip2?.k)) {
          p2.hp = p2.max * 0.4;
          p2.mp = p2.mpMax * 0.2;
          p2.shieldHp = 0;
          const hp0 = p2.hp;
          const mp0 = p2.mp;
          kich(def.when, foes2[0]);
          const mpSau = p2.mp;
          run(0.9, quetVe);
          if (m.nhip1?.k === 'linh') expect(mpSau, g.p).toBeGreaterThan(mp0);
          if (m.nhip2?.k === 'hoi') expect(p2.hp, g.p).toBeGreaterThan(hp0);
          if (m.nhip2?.k === 'khien') expect(p2.shieldHp, g.p).toBeGreaterThan(0);
          expect(thay.size, `${g.p} phải có hình vẽ`).toBeGreaterThan(0);
          return;
        }
      }

      if (m?.luat === 'baBaoKhacAn') {
        // Cần 3 lần bạo kích trên cùng 1 con mới nổ Khắc Mệnh
        const d1 = damageDuring(() => {
          onCrit(foes2[0]);
          onCrit(foes2[0]);
          run(0.2, quetVe);
        });
        expect(d1).toBe(0);
        const d3 = damageDuring(() => {
          onCrit(foes2[0]);
          run(0.4, quetVe);
        });
        expect(d3).toBeGreaterThan(0);
        expect(foes2[0].sunder).toBeGreaterThan(0);
        return;
      }

      if (m?.luat === 'resetLuot') {
        p2.dodgeT = 0.8;
        const dmg = damageDuring(() => {
          kich(def.when, foes2[0]);
          run(0.4, quetVe);
        });
        expect(p2.dodgeT).toBe(0);
        expect(dmg).toBeGreaterThan(0);
        return;
      }

      if (m?.luat === 'doatHonHoiChieu') {
        p2.cd.kiem_k = 10;
        const dmg = damageDuring(() => {
          kich(def.when, foes2[0]);
          run(0.4, quetVe);
        });
        expect(p2.cd.kiem_k).toBeLessThan(8);
        expect(dmg).toBeGreaterThan(0);
        return;
      }

      if (m?.luat === 'doatMenhGan') {
        foes2[0].hp = foes2[0].max * 0.25;
      }

      const dmg = damageDuring(() => {
        kich(def.when, foes2[0]);
        run(1.6, () => {
          p2.invulnT = 1;
          quetVe();
        });
      });
      expect(dmg, g.p).toBeGreaterThan(0);
      expect(thay.size, `${g.p} phải có hình vẽ`).toBeGreaterThan(0);
    });
  }
});

describe('nội tại mới tốn linh lực đúng luật T85', () => {
  const chay = (b: string, mp: number) => {
    macMon(b);
    const foes = quai([36, 0], [64, 16]);
    const p = game.p;
    const def = PASSIVES_THEM[GEAR_THEM[b].p];
    if (def.moi?.dk) datDk(def.moi.dk, true, foes);
    p.mp = p.mpMax * mp;
    const truoc = p.mp;
    let sau = truoc;
    const dmg = damageDuring(() => {
      kich(def.when, foes[0]);
      sau = p.mp;
      run(0.6);
    });
    return { dmg, ton: (truoc - sau) / p.mpMax };
  };
  it('Địa, Thiên, Linh cấp đánh ra thì rút khí hải, cạn khí thì nằm yên; Hoàng, Huyền cấp và nội tại giữ mình không tốn', () => {
    let co = 0;
    for (const [b, g] of Object.entries(GEAR_THEM)) {
      const m = PASSIVES_THEM[g.p].moi;
      if (!m || m.k === 'donThem' || m.luat === 'sauLungBao' || m.dk === 'linhCan') continue;
      const { ton } = chay(b, 1);
      if (g.cap < 2 || !danhRaMoi(m)) {
        if (m.luat !== 'loiXaLinh') expect(ton, b).toBeLessThanOrEqual(0.0001);
        continue;
      }
      if (ton <= 0) continue;
      co++;
      if (m.dk !== 'linhDay') expect(chay(b, 0.001).dmg, `${b} cạn khí`).toBe(0);
    }
    expect(co).toBeGreaterThan(20);
  });
});

describe('đồ bộ mới: thưởng 3 món và nội tại 5 món', () => {
  for (const bo of DO_BO_THEM) {
    it(`bộ ${bo.n} (cấp ${bo.cap}): 2 món chưa chạy, 3 món cộng chỉ số, 5 món bật và chạy nội tại bộ, tháo ra mất`, () => {
      const realm = CAP[bo.cap].realm[0];
      setProgress(defaultProgress());
      prog.realm = realm;
      open({ reg: 'tuyet', wp: ['kiem'], root: ['hoa'], path: ['linh'] }, 'world', 9);
      prog.realm = realm;
      Object.assign(game.p, { x: 1130, y: 520, aim: 0 });
      game.foes = [];

      const mac = (m: string) => {
        addGear({ b: m, g: GEAR[m].cap * 4, r: 0, af: [] });
        expect(equipGear(0), m).toBe(true);
      };

      mac(bo.mon[0]);
      mac(bo.mon[1]);
      expect(boCuaMon(bo.mon[0])?.id).toBe(bo.id);
      expect(setBonuses()).toEqual({});
      expect(setPassives().size).toBe(0);

      mac(bo.mon[2]);
      expect(activeSets()[0]).toMatchObject({ count: 3, on3: true, on5: false });
      expect(setBonuses()[bo.ba[0]]).toBeCloseTo(bo.ba[1], 6);

      mac(bo.mon[3]);
      mac(bo.mon[4]);
      expect(activeSets()[0]).toMatchObject({ count: 5, on3: true, on5: true });
      expect(activePassives().get(bo.nam)).toBeCloseTo(PASSIVES[bo.nam].v, 6);

      const foes = quai([36, 0], [64, 14]);
      const pDef = PASSIVES[bo.nam];
      const dmg = damageDuring(() => {
        kich(pDef.when, foes[0]);
        run(1.4);
      });
      if (!pDef.moi?.hoTro && !['khien', 'giam', 'hoi', 'linh', 'nhanh', 'tang', 'an'].includes(pDef.khuon?.k ?? '')) {
        expect(dmg, bo.id).toBeGreaterThan(0);
      }

      expect(unequipGear(GEAR[bo.mon[4]].k as any)).toBe(true);
      expect(activePassives().has(bo.nam)).toBe(false);
    });
  }
});
