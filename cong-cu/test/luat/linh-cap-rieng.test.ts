// Bài kiểm luật cho sáu thần thông Linh cấp (T121): đủ điều kiện thì ra, đúng tổng sát thương như trước, tự dọn hết, đổi khu thì sạch và đốm trúng đòn gọn nhanh.
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { burstFx, noTrung } from '../../../src/combat/fx';
import { equipArt, powerValue, unequipArt } from '../../../src/core/cong-phap';
import { enterZone } from '../../../src/core/packs';
import { defaultProgress, prog, setProgress } from '../../../src/core/progress';
import { refreshHeroStats } from '../../../src/core/rules';
import { game } from '../../../src/core/state';
import { ARTS } from '../../../src/data/cong-phap';
import { TU_VI_CAN } from '../../../src/data/linh-luc';
import { POWERS } from '../../../src/data/than-thong';
import { gfx, spritePool } from '../../../src/render/view';
import { firePowers, powerState } from '../../../src/skills/than-thong';
import { area, hurt } from '../../../src/skills/than-thong-chung';
import { damageDuring, dummies, open, release, run } from '../san';

const SAU_MA = [
  'khai_thien',
  'thanh_tieu_loi_dien',
  'tinh_ha',
  'han_tuy_nguyet_dien',
  'kim_o_huy_dien',
  'hao_kim_phap_kinh',
] as const;

const BAY_COC: [number, number][] = [
  [36, 0],
  [54, 16],
  [54, -16],
  [-32, 12],
];

let netVe = 0;
const anhGia: object = new Proxy(
  {},
  {
    get: (_, k) => (k == 'fr' || k == 'tk' ? undefined : k == 'visible' ? true : () => (k == 'setTexture' && netVe++, anhGia)),
    set: () => true,
  },
);
const beCu = Object.getPrototypeOf(spritePool);

beforeAll(() => {
  Object.setPrototypeOf(
    spritePool,
    new Proxy(Array.prototype, { get: (t, k) => (/^\d+$/.test(String(k)) ? anhGia : Reflect.get(t, k)) }),
  );
  for (const k of ['line', 'ring', 'ell', 'glow', 'light'] as const) {
    vi.spyOn(gfx, k).mockImplementation(() => void netVe++);
  }
});

afterAll(() => {
  Object.setPrototypeOf(spritePool, beCu);
  vi.restoreAllMocks();
});

/** Dựng sân thử sạch tại Tuyết Nguyên với công pháp Linh cấp đang vận và chỉ số cố định */
function dungSan(id: string | null, coc: [number, number][] = BAY_COC, hat = 11) {
  setProgress(defaultProgress());
  open({ wp: ['kiem', 'dao'], path: ['linh', 'the', 'hon'], root: ['hoa', 'bang', 'loi'], org: 'tien' }, 'world', hat);
  enterZone('bt_nguyen', null);
  game.shots = [];
  game.seals = [];
  game.fx = [];
  dummies(coc);
  const [r, s] = id ? TU_VI_CAN[ARTS[id].g] : TU_VI_CAN[6];
  prog.realm = Math.max(8, r);
  prog.stage = s;
  refreshHeroStats(true);
  if (id) {
    prog.arts.known[id] = { t: 1, x: 0 };
    equipArt(id, 'chu');
  }
  Object.assign(game.p, { atk: 100, crit: -0.5, comboMul: 1, skillMul: 1, elMul: {}, pen: 0, mp: game.p.mpMax });
  game.p.moving = false;
  game.p.shieldHp = 0;
  game.p.shieldT = 0;
  game.p.link = 0;
  run(0.05);
  game.fx = [];
  Object.assign(powerState(), { ready: {}, fired: {}, n: {}, orbit: {} });
}

/** Chạy mô phỏng và gọi vẽ cho mọi hiệu ứng đang sống (kiểm luôn bản tắt lớp nét cao) */
function buoc(sec: number) {
  run(sec, () => {
    for (const o of game.fx) {
      if (o.t >= 0) {
        o.draw?.();
      }
    }
  });
}

/** Gọi kích hoạt đúng cửa của thần thông */
function kich(id: (typeof SAU_MA)[number]) {
  const e = game.foes[0];
  const d = POWERS[id];
  const q = e ? { e, x: e.x, y: e.y, a: 0 } : { x: game.p.x + 40, y: game.p.y, a: 0 };
  if (id == 'thanh_tieu_loi_dien') {
    firePowers('ha', { x: e ? e.x : game.p.x + 40, y: e ? e.y : game.p.y, a: 0 });
  } else {
    firePowers(d.when, q);
  }
}

afterEach(() => {
  release();
  setProgress(defaultProgress());
});

describe('Phần A: đốm trúng đòn dùng chung gọn và tan nhanh', () => {
  it('noTrung và burstFx cỡ nhỏ có tuổi thọ dưới 0,25 giây và tự dọn sạch', () => {
    dungSan(null, [[36, 0]]);
    const e = game.foes[0];
    noTrung(e, 18, 'kim', 0.9);
    expect(game.fx.length).toBeGreaterThan(0);
    for (const f of game.fx) {
      expect(f.l).toBeLessThan(0.25);
    }
    buoc(0.3);
    expect(game.fx.length).toBe(0);

    burstFx(e.x, e.y, 18, 'kim', 0.9);
    expect(game.fx.length).toBeGreaterThan(0);
    for (const f of game.fx) {
      expect(f.l).toBeLessThan(0.25);
    }
    buoc(0.3);
    expect(game.fx.length).toBe(0);
  });
});

describe('Phần B: sáu thần thông Linh cấp riêng dáng (T121)', () => {
  it('không đủ điều kiện thì không phát chiêu', () => {
    // thanh_tieu_loi_dien: không có quái quanh điểm hạ trong bán kính 145
    dungSan('thanh_tieu_loi_dien', []);
    kich('thanh_tieu_loi_dien');
    expect(powerState().fired.thanh_tieu_loi_dien ?? 0).toBe(0);

    // tinh_ha: không có quái trong bán kính 205
    dungSan('tinh_ha', []);
    kich('tinh_ha');
    expect(powerState().fired.tinh_ha ?? 0).toBe(0);

    // han_tuy_nguyet_dien: đang di chuyển và quanh mình ít hơn 2 quái trong bán kính 82
    dungSan('han_tuy_nguyet_dien', [[36, 0]]);
    game.p.moving = true;
    kich('han_tuy_nguyet_dien');
    expect(powerState().fired.han_tuy_nguyet_dien ?? 0).toBe(0);

    // kim_o_huy_dien: dưới 2 quái trong vùng
    dungSan('kim_o_huy_dien', [[36, 0]]);
    kich('kim_o_huy_dien');
    expect(powerState().fired.kim_o_huy_dien ?? 0).toBe(0);

    // hao_kim_phap_kinh: dưới 2 quái trong vùng
    dungSan('hao_kim_phap_kinh', [[36, 0]]);
    kich('hao_kim_phap_kinh');
    expect(powerState().fired.hao_kim_phap_kinh ?? 0).toBe(0);
  });

  for (const id of SAU_MA) {
    it(`${id}: đủ điều kiện thì phát chiêu, vẽ được cả khi tắt nét cao, tự dọn hết và đổi khu thì sạch`, () => {
      dungSan(id);
      netVe = 0;
      kich(id);
      expect(powerState().fired[id] ?? 0, `${id} phải chạy`).toBe(1);
      expect(game.fx.length, `${id} phải tạo hiệu ứng`).toBeGreaterThan(0);

      // Gỡ công pháp sau khi đã kích để kiểm toàn bộ hiệu ứng của chiêu (kể cả tinh hoàn nếu có) đều tự dọn sạch
      unequipArt('chu');
      buoc(4.2);
      expect(netVe, `${id} phải vẽ được khi net.bat() sai`).toBeGreaterThan(0);
      expect(game.fx.length, `${id} phải tự dọn sạch game.fx`).toBe(0);
      expect(game.shots.length, `${id} phải tự dọn sạch game.shots`).toBe(0);

      // Đổi khu giữa lúc chiêu đang chạy (nhịp Bung) phải dọn sạch ngay và không sót hẹn giờ nào
      dungSan(id);
      kich(id);
      buoc(0.5);
      expect(game.fx.length).toBeGreaterThan(0);
      unequipArt('chu');
      enterZone('bt_thon', null);
      expect(game.fx.length, `${id} đổi khu phải sạch fx`).toBe(0);
      expect(game.shots.length, `${id} đổi khu phải sạch shots`).toBe(0);
      buoc(2.5);
      expect(game.fx.length, `${id} sau đổi khu không được đẻ thêm fx`).toBe(0);
    });
  }

  it('khai_thien: đúng tổng sát thương hai nhịp như bản cũ (0,45 chí mạng + 0,55)', () => {
    const coc: [number, number][] = [
      [40, 0],
      [64, 12],
    ];
    dungSan('khai_thien', coc, 21);
    const v = powerValue('khai_thien', 'chu');
    const that = damageDuring(() => {
      kich('khai_thien');
      buoc(2.5);
    });

    dungSan('khai_thien', coc, 21);
    const goc = damageDuring(() => {
      for (const e of game.foes) {
        hurt(e, v * 0.45, null, { a: Math.PI / 2, stun: 0.85, crit: 1 });
      }
      area(game.foes[0].x, game.foes[0].y, 114, v * 0.55, null, { stun: 0.9 });
    });
    expect(that).toBeCloseTo(goc, 4);
  });

  it('thanh_tieu_loi_dien: đúng tổng sát thương gồm đòn sét (có nhân +45% khi choáng) và phần 0,25 từ vụ giáng', () => {
    const coc: [number, number][] = [
      [36, 0],
      [56, 16],
      [56, -16],
    ];
    // Bản thường
    dungSan('thanh_tieu_loi_dien', coc, 22);
    const v = powerValue('thanh_tieu_loi_dien', 'chu');
    const thuong = damageDuring(() => {
      kich('thanh_tieu_loi_dien');
      buoc(2.2);
    });
    dungSan('thanh_tieu_loi_dien', coc, 22);
    const gocThuong = damageDuring(() => {
      for (const e of game.foes) {
        hurt(e, v, 'loi', { stun: 0.6 });
      }
      area(game.foes[0].x, game.foes[0].y, 98, 0.25, 'loi');
    });
    expect(thuong).toBeCloseTo(gocThuong, 4);

    // Bản có điều kiện +45% (quái đang choáng)
    dungSan('thanh_tieu_loi_dien', coc, 22);
    game.foes[0].stun = 1.5;
    const manh = damageDuring(() => {
      kich('thanh_tieu_loi_dien');
      buoc(2.2);
    });
    dungSan('thanh_tieu_loi_dien', coc, 22);
    const gocManh = damageDuring(() => {
      game.foes.forEach((e, i) => hurt(e, v * (i == 0 ? 1.45 : 1), 'loi', { stun: 0.6 }));
      area(game.foes[0].x, game.foes[0].y, 98, 0.25, 'loi');
    });
    expect(manh).toBeCloseTo(gocManh, 4);
  });

  it('tinh_ha: đúng tổng sát thương bảy ngôi sao (6 x 0,12 + 0,28 = 1,00 v)', () => {
    const coc: [number, number][] = [[44, 0]];
    dungSan('tinh_ha', coc, 23);
    const v = powerValue('tinh_ha', 'chu');
    const that = damageDuring(() => {
      kich('tinh_ha');
      buoc(2.8);
    });

    dungSan('tinh_ha', coc, 23);
    const goc = damageDuring(() => {
      for (let i = 0; i < 7; i++) {
        area(game.foes[0].x, game.foes[0].y, i == 6 ? 84 : 44, v * (i == 6 ? 0.28 : 0.12), null, {
          stun: i == 6 ? 0.55 : 0.14,
        });
      }
    });
    expect(that).toBeCloseTo(goc, 4);
  });

  it('han_tuy_nguyet_dien: đúng khiên 18%, tổng sát thương hệ băng, cộng +45% khi máu dưới 60% và đóng băng quái', () => {
    const coc: [number, number][] = [
      [36, 0],
      [-36, 0],
    ];
    dungSan('han_tuy_nguyet_dien', coc, 24);
    const v = powerValue('han_tuy_nguyet_dien', 'chu');
    game.p.hp = game.p.max * 0.5;
    const that = damageDuring(() => {
      kich('han_tuy_nguyet_dien');
      buoc(0.5);
    });
    expect(game.p.shieldHp).toBeCloseTo(game.p.max * 0.18 * 1.45, 2);
    expect(game.foes[0].frozen).toBeGreaterThan(0.5);
    expect(game.foes[0].slow).toBeGreaterThan(2.5);

    dungSan('han_tuy_nguyet_dien', coc, 24);
    const goc = damageDuring(() => {
      area(game.p.x, game.p.y, 92, v * 1.45, 'bang', { stun: 0.6, knockback: 120 });
    });
    expect(that).toBeCloseTo(goc, 4);
  });

  it('kim_o_huy_dien: đúng tổng sát thương hệ hỏa, nhân +45% khi đang nối ấn và đốt cháy quái', () => {
    const coc: [number, number][] = [
      [42, 0],
      [62, 12],
    ];
    dungSan('kim_o_huy_dien', coc, 25);
    const v = powerValue('kim_o_huy_dien', 'chu');
    game.p.link = 1;
    const that = damageDuring(() => {
      kich('kim_o_huy_dien');
      buoc(0.56);
    });
    expect(game.foes[0].burn).toBeGreaterThan(3.5);

    dungSan('kim_o_huy_dien', coc, 25);
    const goc = damageDuring(() => {
      area(392, 336, 90, v * 1.45, 'hoa', { stun: 0.55 });
    });
    expect(that).toBeCloseTo(goc, 4);
  });

  it('hao_kim_phap_kinh: đúng tổng sát thương hai nhịp khép chưởng (0,45 + 0,55 x hệ số)', () => {
    const coc: [number, number][] = [
      [42, 0],
      [58, 8],
    ];
    dungSan('hao_kim_phap_kinh', coc, 26);
    const v = powerValue('hao_kim_phap_kinh', 'chu');
    game.p.shieldHp = 50;
    const that = damageDuring(() => {
      kich('hao_kim_phap_kinh');
      buoc(1.5);
    });

    dungSan('hao_kim_phap_kinh', coc, 26);
    const cx = (game.foes[0].x + game.foes[1].x) / 2;
    const cy = (game.foes[0].y + game.foes[1].y) / 2;
    const goc = damageDuring(() => {
      area(cx - 18, cy + 6, 70, v * 0.45, 'kim', { stun: 0.25 });
      area(cx + 14, cy - 4, 88, v * 0.55 * 1.45, 'kim', { stun: 0.6 });
    });
    expect(that).toBeCloseTo(goc, 4);
  });
});
