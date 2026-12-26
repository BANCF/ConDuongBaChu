// Luật Vấn Tâm Tháp (T43, docs/48): tầng gieo theo tuần, mốc và quà tuần, phúc cộng dồn, bóng không rơi đồ, gục hay ra tháp thì sạch dấu, bản lưu 15.
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { ATLAS, WATER_MASK } from '../../../src/assets';
import { exitSpot } from '../../../src/core/bi-canh';
import { kitOf } from '../../../src/core/chua-vung';
import { hurtHero, killFoe } from '../../../src/core/damage';
import { fixNow, nextWeek, weekOf } from '../../../src/core/gio';
import { hasNt } from '../../../src/core/ngoai-trang';
import { GATE_CALM_T, GATE_QUIT_T, checkGateNeed, enterZone } from '../../../src/core/packs';
import { cloneProgress, defaultProgress, prog, setProgress } from '../../../src/core/progress';
import { heroStats } from '../../../src/core/rules';
import { build, game } from '../../../src/core/state';
import { bongCon, chonBia, syncThap, thapBossHp, thapGuide, thapRun, thapStatus } from '../../../src/core/thap';
import { coPhuc, datPhuc, demPhuc, thapBonus, thapPhuc } from '../../../src/core/thap-phuc';
import { TAM_ANH, aiOf, chuaOf, danhOf, laMoc, mauOf, nangOf, tangOf } from '../../../src/core/thap-tang';
import { world } from '../../../src/core/world';
import { LORDS } from '../../../src/data/chua-vung';
import { NGOAI_TRANG } from '../../../src/data/ngoai-trang';
import { QUAI } from '../../../src/data/quai';
import { CONTINENTS, SECRET_ZONES, ZONES } from '../../../src/data/the-gioi/dai-luc';
import { THAP_ZONES, THAP_ZONE_ID } from '../../../src/data/the-gioi/van-tam';
import {
  AI,
  BAY_BONG,
  GUONG,
  NGO_SAU,
  PHUC,
  PHUC_HIEM,
  THAP_DINH,
  THAP_LUC,
  THAP_MOC,
  THAP_NHOANG,
  THAP_NT,
  THAP_QUA,
  THAP_VK,
  TINH_THUC,
} from '../../../src/data/van-tam-thap';
import { WEAPONS } from '../../../src/data/weapons';
import { migrateSave } from '../../../src/save/migrate';
import { SAVE_VERSION } from '../../../src/save/schema';
import { validateThap } from '../../../src/save/thap';
import { ROOT, open, release, run } from '../san';

for (const z of [...Object.keys(THAP_ZONES), 'van_tam']) {
  WATER_MASK[z] = new Uint8Array(readFileSync(`${ROOT}public/assets/nen/van_tam.nuoc.bin`));
}
for (const id of ['bt_thanh', 'un_thanh', 'hs_kim', 'hc_thanh']) {
  WATER_MASK[id] = new Uint8Array(readFileSync(`${ROOT}public/assets/nen/${ZONES[id].bg ?? id}.nuoc.bin`));
}

/** Trưa thứ Tư 30/12/2026 */
const NGAY = new Date(2026, 11, 30, 12).getTime();
const TUAN = 7 * 86_400_000;

afterEach(() => {
  release();
  datPhuc({});
  fixNow(null);
  setProgress(defaultProgress());
});

function vao(zone = 'vt_tuyet') {
  open({ reg: 'tuyet', wp: ['kiem'], root: ['hoa'] }, 'world', 5);
  fixNow(NGAY);
  Object.assign(prog, { realm: 2, stage: 1 });
  enterZone(zone, 'ra');
  return thapRun()!;
}

/** Hạ sạch bóng tới khi qua tầng đang đánh */
function quaTang() {
  const t = thapRun()!.tang;
  for (let i = 0; i < 40 && thapRun()!.tang === t; i++) {
    run(0.5);
    for (const e of bongCon()) killFoe(e);
  }
  expect(thapRun()!.phase).toBe('chon');
}
function leoToi(t: number, id?: string) {
  while (thapRun()!.tang <= t) {
    const r = thapRun()!;
    chonBia(Math.max(0, id ? r.bia.findIndex((b) => b.id === id) : 0));
    quaTang();
  }
}

describe('tầng gieo theo tuần', () => {
  it('cùng tuần thì y như nhau, khác tuần thì khác', () => {
    const tuan = weekOf(NGAY);
    const bo = (w: number) => Array.from({ length: THAP_DINH }, (_, i) => tangOf(w, i + 1));
    expect(bo(tuan)).toEqual(bo(tuan));
    expect(bo(tuan)).not.toEqual(bo(weekOf(NGAY + TUAN)));
  });

  it('hai tầng đầu Tĩnh, trong một chặng năm tầng không ải nào lặp, mốc không có ải', () => {
    for (let w = 0; w < 60; w++) {
      const tuan = 20270104 + w * 7;
      expect(aiOf(tuan, 1)).toBe('tinh');
      expect(aiOf(tuan, 2)).toBe('tinh');
      for (let c = 0; c < 8; c++) {
        const ds = [1, 2, 3, 4].map((k) => aiOf(tuan, c * THAP_MOC + k)).filter((a) => a !== 'tinh');
        expect(new Set(ds).size).toBe(ds.length);
        expect(aiOf(tuan, (c + 1) * THAP_MOC)).toBe('tinh');
      }
    }
  });

  it('mốc 10, 20, 30 gặp Tâm Ảnh; mốc lẻ gặp chúa vùng, một lượt không gặp lại con nào', () => {
    const tuan = weekOf(NGAY);
    for (const t of [10, 20, 30, 40]) expect(chuaOf(tuan, t)).toBe(TAM_ANH);
    const le = Array.from({ length: 12 }, (_, i) => chuaOf(tuan, 5 + i * 10)!);
    expect(new Set(le).size).toBe(12);
    for (const id of le) {
      expect(LORDS[id], id).toBeTruthy();
      expect(id).not.toBe(TAM_ANH);
    }
    expect(chuaOf(tuan, 7)).toBeUndefined();
    expect(laMoc(0)).toBe(false);
  });

  it('đợt nào cũng có bóng, không quá trần, loài có thật; ải Dục thì đông, ải Ái có một bóng tinh anh', () => {
    for (let w = 0; w < 30; w++) {
      for (let t = 1; t <= 44; t++) {
        const d = tangOf(20270104 + w * 7, t);
        if (d.chua) {
          expect(d.dot).toEqual([]);
          continue;
        }
        expect(d.dot).toHaveLength(2);
        for (const ds of d.dot) {
          expect(ds.length).toBeGreaterThanOrEqual(2);
          expect(ds.length).toBeLessThanOrEqual(d.ai === 'duc' ? THAP_LUC.dongToiDa : THAP_LUC.toiDa);
          for (const id of ds) expect(QUAI[id], id).toBeTruthy();
          expect(ds.filter((id) => QUAI[id].elite)).toHaveLength(AI[d.ai].bay === 'lon' ? 1 : 0);
        }
      }
    }
  });

  it('bầy bóng ghép từ loài có hình, loài đi trước và đứng sau không phải tinh anh', () => {
    for (const b of BAY_BONG) {
      for (const id of [...b.truoc, ...b.sau]) {
        expect(QUAI[id], id).toBeTruthy();
        expect(QUAI[id].elite, id).toBeFalsy();
        expect(nangOf(id), id).toBeGreaterThan(0.2);
      }
      expect(QUAI[b.lon].elite, b.lon).toBe(true);
      expect(LORDS[b.lon], b.lon).toBeUndefined();
    }
  });

  it('càng cao càng dày và càng đau, không tụt', () => {
    for (let t = 2; t < 60; t++) {
      expect(mauOf(t)).toBeGreaterThan(mauOf(t - 1));
      expect(danhOf(t)).toBeGreaterThan(danhOf(t - 1));
    }
  });
});

describe('phúc', () => {
  it('mười chín phúc, tên không trùng, có hình, câu gọn', () => {
    const ds = [...Object.values(PHUC), ...Object.values(PHUC_HIEM)];
    expect(new Set(ds.map((d) => d.n)).size).toBe(19);
    for (const d of ds) {
      expect(ATLAS[d.ic], `${d.n}: ${d.ic}`).toBeTruthy();
      expect(d.d.length, d.n).toBeLessThanOrEqual(46);
    }
    for (const a of Object.values(AI)) expect(a.chu.length, a.n).toBeLessThanOrEqual(44);
  });

  it('phúc thường cộng dồn, Ngộ Sâu nhân thêm, vào thẳng chỉ số nhân vật', () => {
    vao();
    const goc = heroStats().atk;
    datPhuc({ chien_y: 3 });
    expect(thapBonus().atk).toBeCloseTo(0.18);
    const ba = heroStats().atk;
    expect(ba).toBeGreaterThan(goc * 1.1);
    datPhuc({ chien_y: 3, ngo_sau: 2 });
    expect(thapBonus().atk).toBeCloseTo(0.18 * (1 + 2 * NGO_SAU));
    expect(heroStats().atk).toBeGreaterThan(ba);
    // sức gốc dùng để đo bóng thì không tính phúc
    expect(heroStats(true).atk).toBeCloseTo(goc);
    expect(demPhuc()).toBe(5);
  });

  it('Gương Hộ Tâm cho khiên đầu tầng, Tỉnh Thức cứu đúng một lần', () => {
    vao();
    datPhuc({ guong_tam: 1, tinh_thuc: 1 });
    chonBia(0);
    expect(game.p.shieldHp).toBeGreaterThan(game.p.max * GUONG.khien * 0.95);
    run(2);
    game.p.shieldHp = 0;
    game.p.invulnT = 0;
    hurtHero(1e9);
    expect(thapRun()).toBeTruthy();
    expect(game.p.hp).toBeCloseTo(game.p.max * TINH_THUC.mau, 0);
    expect(coPhuc('tinh_thuc')).toBe(false);
    run(TINH_THUC.giay + 0.5);
    game.p.invulnT = 0;
    game.p.dodgeT = 0;
    hurtHero(1e9);
    run(1.5);
    expect(thapRun()).toBeNull();
    expect(world.zone?.id).toBe('bt_thanh');
  });
});

describe('một lượt leo', () => {
  it('vào tháp thì mời ba phúc thường khác nhau, đứng lên bia cũng nhận được', () => {
    const r = vao();
    expect(r.phase).toBe('chon');
    expect(new Set(r.bia.map((b) => b.id)).size).toBe(3);
    for (const b of r.bia) expect(PHUC[b.id], b.id).toBeTruthy();
    expect(thapGuide()).toContain('bia');
    const b = r.bia[1];
    // đang ở xa thì bia chưa tính, bước lên mới tính
    run(0.1);
    Object.assign(game.p, { x: b.x, y: b.y });
    run(0.7);
    expect(r.phase).toBe('nghi');
    expect(thapPhuc()).toEqual({ [b.id]: 1 });
  });

  it('hai đợt bóng rồi mới qua tầng; bóng tan không để lại xác, không rơi đồ, không ghi đồ giám', () => {
    const r = vao();
    chonBia(0);
    const giam = JSON.stringify(prog.quai);
    run(1.6);
    expect(r.phase).toBe('danh');
    const mot = bongCon();
    expect(mot).toHaveLength(r.dinh!.dot[0].length);
    expect(thapStatus()).toContain('Tầng 1 / 30: Tĩnh');
    expect(thapStatus()).toContain('và một đợt');
    const roi = game.orbs?.length ?? 0;
    const coin = prog.coin;
    for (const e of mot) killFoe(e);
    run(0.1);
    expect(game.foes.filter((e) => e.bong && !e.dead)).toHaveLength(0);
    run(1.2);
    expect(bongCon()).toHaveLength(r.dinh!.dot[1].length);
    quaTang();
    expect(r.tang).toBe(2);
    expect(game.orbs?.length ?? 0).toBe(roi);
    expect(prog.coin).toBe(coin);
    expect(JSON.stringify(prog.quai)).toBe(giam);
    expect(prog.exp + prog.linhKhi).toBeGreaterThan(0);
  });

  it('qua mốc 5: ghi chỗ, hồi đầy, có quà tuần, mời phúc hiếm; lần sau lên tiếp từ tầng 6', () => {
    vao();
    leoToi(4);
    expect(prog.thap.tang).toBe(0);
    chonBia(0);
    run(1.7);
    expect(thapBossHp()).toBe(1);
    expect(bongCon()).toHaveLength(1);
    game.p.hp = 1;
    const coin = prog.coin;
    quaTang();
    expect(game.p.hp).toBe(game.p.max);
    expect(prog.thap).toMatchObject({ tuan: weekOf(NGAY), tang: 5, cao: 5, ruong: 1, cho: true });
    expect(prog.coin).toBe(coin + THAP_QUA[0].qua.coin! * 2 ** (prog.realm - 1));
    const r = thapRun()!;
    for (const b of r.bia) expect(PHUC_HIEM[b.id], b.id).toBeTruthy();
    const id = r.bia[0].id;
    chonBia(0);
    expect(prog.thap.cho).toBe(false);
    expect(prog.thap.phuc[id]).toBe(1);
    expect(demPhuc(prog.thap.phuc)).toBe(6);

    // ra ngoài rồi vào lại
    enterZone('bt_thanh', 'van_tam');
    expect(thapRun()).toBeNull();
    expect(demPhuc()).toBe(0);
    expect(game.suong).toBeUndefined();
    enterZone('vt_viem', 'ra');
    const lai = thapRun()!;
    expect(lai.phase).toBe('cua');
    expect(lai.bia.map((b) => b.n)).toEqual(['Lên tầng 6', 'Đi lại từ đầu']);
    chonBia(0);
    expect(lai.tang).toBe(6);
    expect(demPhuc()).toBe(6);
  });

  it('thoát lúc chưa kịp chọn phúc hiếm thì lần sau vẫn được chọn', () => {
    vao();
    leoToi(5);
    expect(prog.thap.cho).toBe(true);
    enterZone('bt_thanh', 'van_tam');
    enterZone('vt_tuyet', 'ra');
    chonBia(0);
    const r = thapRun()!;
    expect(r.phase).toBe('chon');
    for (const b of r.bia) expect(PHUC_HIEM[b.id], b.id).toBeTruthy();
    chonBia(0);
    expect(r.phase).toBe('nghi');
    expect(prog.thap.cho).toBe(false);
  });

  it('đi lại từ đầu thì mốc cũ vẫn còn và quà tuần không lấy hai lần', () => {
    vao();
    leoToi(5);
    chonBia(0);
    enterZone('bt_thanh', 'van_tam');
    enterZone('vt_tuyet', 'ra');
    chonBia(1);
    expect(thapRun()!.tang).toBe(1);
    const coin = prog.coin;
    leoToi(5);
    expect(prog.coin).toBe(coin);
    expect(prog.thap).toMatchObject({ tang: 5, ruong: 1 });
  });

  it('sang tuần mới: mốc, phúc, quà về không, tầng cao nhất giữ lại', () => {
    vao();
    leoToi(5);
    chonBia(0);
    fixNow(nextWeek(NGAY) + 1000);
    syncThap();
    expect(prog.thap).toEqual({ tuan: weekOf(NGAY + TUAN), tang: 0, phuc: {}, ruong: 0, cao: 5, cho: false });
  });

  it('Tâm Ảnh mang hệ của người leo; qua tầng 10 lần đầu thì có hiệu Khách Vấn Tâm', () => {
    vao();
    prog.thap = { tuan: weekOf(NGAY), tang: 5, phuc: {}, ruong: 1, cao: 5, cho: false };
    enterZone('bt_thanh', 'van_tam');
    enterZone('vt_tuyet', 'ra');
    chonBia(0);
    quaTang();
    leoToi(9);
    chonBia(0);
    run(1.7);
    const [e] = bongCon();
    expect(e.loai).toBe(TAM_ANH);
    expect(kitOf(e)!.el).toBe('hoa');
    expect(hasNt(THAP_NT[10])).toBe(false);
    quaTang();
    expect(hasNt(THAP_NT[10])).toBe(true);
  });

  it('bóng áp sát bị bỏ xa thì nhoáng tới gần trong sàn, từng con một; bóng bắn xa và mấy tầng đầu thì không', () => {
    const xa = (tang: number) => {
      vao();
      thapRun()!.tang = tang;
      chonBia(0);
      run(3.2);
      const p = game.p;
      const e = bongCon().find((k) => k.k != 'den')!;
      const ban = bongCon().find((k) => k.k == 'den');
      game.foes = [e, ...(ban ? [ban] : [])];
      const thay: number[] = [];
      let truoc = e.x;
      run(5, () => {
        p.invulnT = 1;
        p.hp = p.max;
        // người cứ đứng ở mép này, bóng bị giữ ở mép kia
        Object.assign(p, { x: 760, y: 430 });
        if (Math.abs(e.x - truoc) > 60) {
          thay.push(Math.hypot(e.x - p.x, e.y - p.y));
          expect(e.born).toBeGreaterThan(0);
        }
        if (!(e.born > 0)) Object.assign(e, { x: 330, y: 430 });
        if (ban) Object.assign(ban, { x: 330, y: 500 });
        truoc = e.x;
      });
      return { thay: thay.filter((d) => d < 200), ban };
    };
    expect(xa(THAP_NHOANG.tu - 1).thay).toEqual([]);
    const { thay } = xa(12);
    expect(thay.length).toBeGreaterThanOrEqual(1);
    for (const d of thay) expect(d).toBeLessThanOrEqual(THAP_NHOANG.gan + 12);
  });

  it('sáu vũ khí đều có số đo riêng cho bóng, không lệch quá nửa', () => {
    for (const w of Object.keys(WEAPONS) as (keyof typeof THAP_VK)[]) {
      expect(THAP_VK[w].mau, w).toBeGreaterThan(0.8);
      expect(THAP_VK[w].mau, w).toBeLessThan(1.3);
      expect(THAP_VK[w].danh, w).toBeGreaterThan(0.7);
      expect(THAP_VK[w].danh, w).toBeLessThanOrEqual(1.5);
    }
  });

  it('từ đỉnh trở xuống không bóng thường nào đánh một đòn quá 35% sinh lực, trên đỉnh thì hết trần (T45)', () => {
    const nang = (tang: number, w: keyof typeof WEAPONS) => {
      vao();
      build.wp = [w];
      Object.assign(thapRun()!, { tang, than: 8 });
      chonBia(0);
      run(1.7);
      expect(bongCon().length, w).toBeGreaterThan(0);
      return Math.max(
        ...bongCon().map((e) => {
          Object.assign(game.p, { hp: game.p.max, invulnT: 0, shieldHp: 0 });
          hurtHero(e.at);
          return (game.p.max - game.p.hp) / game.p.max;
        }),
      );
    };
    for (const w of Object.keys(WEAPONS) as (keyof typeof WEAPONS)[]) expect(nang(THAP_DINH - 2, w), w).toBeLessThanOrEqual(0.35);
    expect(nang(THAP_DINH + 2, 'truong')).toBeGreaterThan(0.35);
  });

  it('ải bày đất ngay lúc nghỉ và dọn sạch khi qua tầng', () => {
    vao();
    const tuan = weekOf(NGAY);
    const gap = new Set<string>();
    for (let t = 1; t < 25 && gap.size < 5; t++) {
      const ai = aiOf(tuan, t);
      const d = AI[ai];
      if (gap.has(ai) || laMoc(t)) continue;
      gap.add(ai);
      Object.assign(thapRun()!, {
        tang: t,
        phase: 'chon',
        bia: [{ id: 'chien_y', n: '', d: '', c: '#fff', ic: '', x: 0, y: 0 }],
      });
      chonBia(0);
      expect(game.bayTam ?? []).toHaveLength(d.dat?.so ?? 0);
      expect(game.suong).toBe(d.suong);
      expect(!!game.truot).toBe(!!d.truot);
      quaTang();
      expect(game.bayTam ?? []).toHaveLength(0);
      expect(game.suong).toBeUndefined();
      expect(!!game.truot).toBe(false);
    }
    expect(gap.size).toBe(5);
  });
});

describe('cửa tháp', () => {
  it('bốn đại lục mỗi nơi một cửa trong thành, từ Trúc Cơ mới vào; ra thì về đúng thành', () => {
    for (const c of CONTINENTS) {
      const id = THAP_ZONE_ID[c.region as keyof typeof THAP_ZONE_ID];
      const z = SECRET_ZONES[id];
      expect(z?.thap, c.region).toBe(true);
      const thanh = ZONES[z.gates[0].to];
      const cua = thanh.gates.find((g) => g.to === id)!;
      expect(cua, thanh.id).toMatchObject({ id: 'van_tam', at: 'ra', need: { realm: [2, 1] } });
      // cổng chính của thành vẫn đứng đầu
      expect(thanh.gates[0].id).not.toBe('van_tam');
      // đóng trang lúc đang leo thì mở lại đứng cạnh cửa tháp
      expect(exitSpot(z)).toEqual({ zone: thanh.id, x: cua.x, y: cua.y });
    }
    open({}, 'world');
    expect(checkGateNeed({ realm: [2, 1] })).toContain('Trúc Cơ');
  });

  it('đang đánh mà lỡ chân vào vòng cổng thì chưa bị đưa ra; ngơi tay rồi đứng yên mới ra', () => {
    vao();
    run(0.2);
    const g = world.zone!.gates[0];
    Object.assign(game.p, { x: g.x, y: g.y });
    game.travel!.lockGateId = null;
    run(4, () => {
      game.lastCombatT = game.t;
      Object.assign(game.p, { x: g.x, y: g.y });
    });
    expect(world.zone?.id).toBe('vt_tuyet');
    expect(game.zoneNotice?.text).toContain('mốc đã ghi vẫn còn');
    run(GATE_CALM_T + GATE_QUIT_T + 0.8);
    expect(world.zone?.id).toBe('bt_thanh');
  });
});

describe('bản lưu', () => {
  it('bản 14 lên 15 có sổ tháp trống', () => {
    expect(SAVE_VERSION).toBe(22);
    expect(validateThap(undefined)).toEqual({ ok: true, value: { tuan: 0, tang: 0, phuc: {}, ruong: 0, cao: 0, cho: false } });
    expect(typeof migrateSave).toBe('function');
  });

  it('số sai thì báo lỗi, phúc lạ thì bỏ, tầng lẻ thì lùi về mốc, phúc hiếm không quá số lần', () => {
    const ok = {
      tuan: 20261228,
      tang: 12,
      phuc: { chien_y: 4, la_hoac: 9, ngo_sau: 8, tinh_thuc: 0 },
      ruong: 3,
      cao: 3,
      cho: false,
    };
    expect(validateThap(ok)).toEqual({
      ok: true,
      value: { tuan: 20261228, tang: 10, phuc: { chien_y: 4, ngo_sau: 3 }, ruong: 3, cao: 10, cho: false },
    });
    for (const xau of [{ tang: -5 }, { tuan: 1.5 }, { phuc: null }, { phuc: { chien_y: -1 } }, { cho: 1 }, { ruong: '3' }]) {
      expect(validateThap({ ...ok, ...xau }).ok, JSON.stringify(xau)).toBe(false);
    }
    expect(validateThap(5).ok).toBe(false);
  });

  it('chép tiến độ thì bộ phúc không dính nhau', () => {
    prog.thap.phuc = { chien_y: 1 };
    const b = cloneProgress(prog);
    b.thap.phuc.chien_y = 9;
    expect(prog.thap.phuc.chien_y).toBe(1);
  });

  it('ngoại trang của tháp có thật', () => {
    for (const id of Object.values(THAP_NT)) expect(NGOAI_TRANG[id], id).toBeTruthy();
    expect(THAP_QUA.map((q) => q.tang)).toEqual([5, 10, 15, 20, 25, 30]);
  });
});
