// Bài kiểm bộ đòn bốn trùm bí cảnh Tinh Không Cổ Chiến Trường (T100): lo_kiem_linh, khoang_chu, han_tuy_vuong, kiep_anh_chu.
// Kiểm đủ bốn đòn mỗi trùm, có vùng đỏ báo trước >= 0,75 giây, đổi nhịp ở nửa máu sau, ăn khớp luật riêng, né được và dọn sạch khi rời khu.
import { afterEach, describe, expect, it } from 'vitest';
import { newRun, secretRun, setSecretRun, spawnGroup } from '../../../src/core/bi-canh-goi';
import { setupRule } from '../../../src/core/bi-canh-luat';
import { calmRuleHoaThan, htRuleState } from '../../../src/core/bi-canh-luat-hoa-than';
import { BUOC_TRUM_HOA_THAN, donTrumHoaThan } from '../../../src/core/bi-canh-trum-hoa-than';
import { enterZone } from '../../../src/core/packs';
import { defaultProgress, setProgress } from '../../../src/core/progress';
import { game } from '../../../src/core/state';
import { isPointInDangerZone } from '../../../src/core/vung-do';
import { world } from '../../../src/core/world';
import { SECRETS } from '../../../src/data/bi-canh';
import type { BiCanhHoaThanId } from '../../../src/data/bi-canh-hoa-than';
import { TRUM_HAN_TUY, TRUM_KHOANG_CHU, TRUM_KIEP_ANH, TRUM_LO_KIEM } from '../../../src/data/bi-canh-trum-hoa-than';
import type { DangerZone, Foe, Point } from '../../../src/types';
import { open, run } from '../san';

const BOSS_CASES: readonly {
  id: BiCanhHoaThanId;
  loai: string;
  every: readonly [number, number];
}[] = [
  { id: 'bc_kiem_lo', loai: 'lo_kiem_linh', every: TRUM_LO_KIEM.every },
  { id: 'bc_tinh_ngan', loai: 'khoang_chu', every: TRUM_KHOANG_CHU.every },
  { id: 'bc_tuy_cung', loai: 'han_tuy_vuong', every: TRUM_HAN_TUY.every },
  { id: 'bc_kiep_dai', loai: 'kiep_anh_chu', every: TRUM_KIEP_ANH.every },
];

const stand = (x: number, y: number) => {
  game.p.x = x;
  game.p.y = y;
  game.p.vx = game.p.vy = 0;
};

/** Giữ luật nền yên tạm để đo sát thương thuần của đòn trùm trong phép thử né */
function quietRule() {
  const st = htRuleState();
  if (!st) return;
  if (st.k === 'nam_cham') {
    st.t = 99;
    st.bao = false;
    st.loTick = 99;
  } else if (st.k === 'nghieng_khoang') {
    st.pha = 'yen';
    st.t = 99;
  } else if (st.k === 'den_tuy') {
    st.t = 99;
    st.lanh = 0;
    st.lanhT = 99;
  } else if (st.k === 'du_anh_loi') {
    st.nhoT = 99;
  }
}

/** Dựng trận đấu trực tiếp với một trong bốn trùm bí cảnh trên mặt sân phẳng 960x640 */
function startBoss(id: BiCanhHoaThanId): { boss: Foe; r: NonNullable<ReturnType<typeof secretRun>> } {
  const def = SECRETS[id];
  setProgress({ ...defaultProgress(), realm: def.band[0], stage: def.band[1] });
  open({ reg: 'tuyet', path: ['linh', 'the', 'hon'] }, 'world', 11);
  enterZone('bc_bang_tinh', 'ra');
  world.w = 960;
  world.h = 640;
  world.block = false;
  world.obs = [];
  game.foes = [];
  game.dangerZones = [];
  const r = newRun(def, true);
  r.phase = 'tru';
  r.wave = def.waves.length;
  r.wait = 999;
  setSecretRun(r);
  setupRule(r);
  const boss = spawnGroup(def, def.boss!, true)[0];
  boss.born = 0;
  boss.slamT = 99;
  boss.x = 480;
  boss.y = 320;
  game.p.max = game.p.hp = 1e6;
  game.p.mp = game.p.mpMax;
  game.p.invulnT = 0;
  stand(480, 410);
  return { boss, r };
}

/** Lấy một điểm chắc chắn nằm bên trong vùng đỏ z */
function pointInside(z: DangerZone): Point {
  if (z.kind === 'circle') return { x: z.x, y: z.y };
  if (z.kind === 'line') {
    const a = z.a ?? 0;
    const u = (z.len ?? 120) * 0.45;
    return { x: z.x + Math.cos(a) * u, y: z.y + Math.sin(a) * u };
  }
  if (z.kind === 'fan') {
    const a = z.a ?? 0;
    return { x: z.x + Math.cos(a) * (z.r * 0.55), y: z.y + Math.sin(a) * (z.r * 0.55) };
  }
  if (z.kind === 'vanh') {
    return { x: z.x + ((z.innerR ?? 0) + z.r) * 0.5, y: z.y };
  }
  const a = (z.a ?? 0) + Math.PI;
  return { x: z.x + Math.cos(a) * (z.r * 0.6), y: z.y + Math.sin(a) * (z.r * 0.6) };
}

/** Tìm một điểm nằm ngoài toàn bộ danh sách vùng đỏ */
function pointOutside(zones: DangerZone[]): Point {
  for (let y = 140; y <= 540; y += 35) {
    for (let x = 130; x <= 830; x += 40) {
      const pt = { x, y };
      if (zones.every((z) => !isPointInDangerZone(pt, z))) {
        return pt;
      }
    }
  }
  return { x: 80, y: 80 };
}

afterEach(() => {
  donTrumHoaThan();
  calmRuleHoaThan();
  setSecretRun(null);
  setProgress(defaultProgress());
});

describe('T100: bốn trùm bí cảnh Tinh Không Cổ Chiến Trường', () => {
  it('đã xuất đủ bốn trùm trong BUOC_TRUM_HOA_THAN', () => {
    for (const c of BOSS_CASES) {
      expect(typeof BUOC_TRUM_HOA_THAN[c.loai], c.loai).toBe('function');
    }
  });

  for (const c of BOSS_CASES) {
    describe(`${c.loai} (${c.id})`, () => {
      it('ra đủ 4 đòn, đòn nào cũng có vùng đỏ báo trước >= 0,75 giây và luôn còn chỗ né', () => {
        const { boss } = startBoss(c.id);
        const kindsSeen = new Set<string>();
        for (let move = 0; move < 4; move++) {
          quietRule();
          game.dangerZones = [];
          boss.x = 480;
          boss.y = 320;
          boss.holdT = 0;
          boss.n = move;
          boss.slamT = 0;
          stand(480, 410);
          run(1 / 60);
          const zs = [...(game.dangerZones ?? [])];
          expect(zs.length, `${c.loai} đòn ${move} phải có vùng đỏ`).toBeGreaterThan(0);
          for (const z of zs) {
            expect(z.endAt - z.createdAt, `${c.loai} đòn ${move} báo >= 0,75s`).toBeGreaterThanOrEqual(0.75);
            kindsSeen.add(z.kind);
          }
          // Luôn tồn tại chỗ đứng ngoài mọi vùng đỏ đang hiện
          const safe = pointOutside(zs);
          expect(zs.every((z) => !isPointInDangerZone(safe, z))).toBe(true);
          // Xả hết nhịp đòn trước khi sang đòn kế
          boss.slamT = 99;
          run(2.4, () => {
            quietRule();
            stand(safe.x, safe.y);
          });
        }
        expect(kindsSeen.size, `${c.loai} dùng nhiều dạng vùng đỏ khác nhau`).toBeGreaterThanOrEqual(2);
      });

      it('đổi nhịp ở nửa máu sau: rút ngắn hồi đòn, bật dấu nổi giận và tăng mật độ đòn', () => {
        const { boss } = startBoss(c.id);
        quietRule();
        boss.n = 0;
        boss.slamT = 0;
        run(1 / 60);
        const cdP1 = boss.slamT!;
        expect(cdP1).toBeCloseTo(c.every[0], 1);
        expect(boss.rg ?? 0).toBe(0);
        boss.slamT = 99;
        run(2.4, () => quietRule());

        // Hạ sinh lực xuống dưới 50%
        boss.hp = boss.max * 0.4;
        boss.n = 0;
        boss.slamT = 0;
        let maxZonesP2 = 0;
        run(1 / 60);
        expect(boss.rg).toBe(1);
        const cdP2 = boss.slamT!;
        expect(cdP2).toBeCloseTo(c.every[1], 1);
        expect(cdP2).toBeLessThan(cdP1);

        // Chạy hết đòn 0 ở nhịp hai, ghi nhận vùng đỏ nối nhịp và báo trước vẫn >= 0,75s
        boss.slamT = 99;
        run(1.8, () => {
          quietRule();
          const zs = game.dangerZones ?? [];
          maxZonesP2 = Math.max(maxZonesP2, zs.length);
          for (const z of zs) {
            expect(z.endAt - z.createdAt).toBeGreaterThanOrEqual(0.75);
          }
        });
        expect(maxZonesP2).toBeGreaterThanOrEqual(2);
      });

      it('đứng trong vùng đỏ mất máu (không chết ngay), đứng ngoài vùng đỏ không mất máu', () => {
        const { boss } = startBoss(c.id);
        const runMove = (dodge: boolean) => {
          quietRule();
          game.dangerZones = [];
          boss.x = 480;
          boss.y = 320;
          boss.holdT = 0;
          boss.n = 0;
          boss.slamT = 0;
          stand(480, 405);
          game.p.hp = game.p.max;
          game.p.invulnT = 0;
          run(1 / 60);
          const zs = [...(game.dangerZones ?? [])];
          expect(zs.length).toBeGreaterThan(0);
          const target = dodge ? pointOutside(zs) : pointInside(zs[0]);
          expect(isPointInDangerZone(target, zs[0])).toBe(!dodge);
          boss.slamT = 99;
          run(1.6, () => {
            quietRule();
            stand(target.x, target.y);
          });
          return game.p.max - game.p.hp;
        };

        const lostIn = runMove(false);
        expect(lostIn, 'đứng trong vùng đỏ phải mất máu').toBeGreaterThan(0);
        expect(lostIn, 'không có đòn chết ngay một phát').toBeLessThan(game.p.max);
        expect(runMove(true), 'đứng ngoài vùng đỏ không mất máu').toBe(0);
      });

      it('ra khỏi bí cảnh giữa lúc đang báo đòn nhịp hai thì dọn sạch vùng đỏ và hẹn giờ', () => {
        const { boss } = startBoss(c.id);
        boss.hp = boss.max * 0.35;
        boss.n = 0;
        boss.slamT = 0;
        run(1 / 60);
        expect((game.dangerZones ?? []).length).toBeGreaterThan(0);

        // Rời khỏi bí cảnh ngay khi còn đòn đang hẹn giờ nối nhịp
        enterZone('bt_thon', null);
        expect(secretRun()).toBeNull();
        expect(htRuleState()).toBeNull();
        expect(game.dangerZones ?? []).toEqual([]);

        const hp0 = game.p.hp;
        run(2.2);
        expect(game.dangerZones ?? []).toEqual([]);
        expect(game.p.hp).toBe(hp0);
      });
    });
  }

  describe('tương tác trực tiếp với luật riêng của từng bí cảnh', () => {
    it('lo_kiem_linh: Từ Lô Chuyển Cực đảo cực từ của nam_cham ngay khi nổ', () => {
      const { boss } = startBoss('bc_kiem_lo');
      const st = htRuleState()!;
      if (st.k !== 'nam_cham') throw new Error('sai luật');
      st.cuc = 1;
      st.t = 9;
      st.bao = false;
      boss.n = 0;
      boss.slamT = 0;
      run(1.2, () => stand(160, 340));
      expect(st.cuc).toBe(-1);
    });

    it('khoang_chu: Pháo Boong Trượt Sóng thúc boong sắp nghiêng và luôn chừa ít nhất 2 cọc xích an toàn', () => {
      const { boss, r } = startBoss('bc_tinh_ngan');
      const st = htRuleState()!;
      const rule = r.def.luat!;
      if (st.k !== 'nghieng_khoang' || rule.k !== 'nghieng_khoang') throw new Error('sai luật');
      st.pha = 'yen';
      st.t = 7;
      boss.n = 0;
      boss.slamT = 0;
      run(1 / 60);
      expect(st.t).toBeLessThanOrEqual(1.25);
      const zs = game.dangerZones ?? [];
      const safePosts = rule.coc.filter(([cx, cy]) => zs.every((z) => !isPointInDangerZone({ x: cx, y: cy }, z)));
      expect(safePosts.length).toBeGreaterThanOrEqual(2);
    });

    it('han_tuy_vuong: Hàn Triều Áp Đèn đánh vào trụ đèn đang sáng, thúc giờ đổi đèn nhưng vẫn chừa phần vòng ấm an toàn', () => {
      const { boss, r } = startBoss('bc_tuy_cung');
      const st = htRuleState()!;
      const rule = r.def.luat!;
      if (st.k !== 'den_tuy' || rule.k !== 'den_tuy') throw new Error('sai luật');
      st.dang = 0;
      st.t = 12;
      const [lx, ly] = rule.den[0];
      stand(lx, ly + 60);
      boss.n = 0;
      boss.slamT = 0;
      run(1 / 60);
      expect(st.t).toBeLessThan(12);
      expect(st.t).toBeGreaterThanOrEqual(3);
      const zs = game.dangerZones ?? [];
      expect(zs.some((z) => z.kind === 'fan' && z.x === lx && z.y === ly)).toBe(true);
      // Phía đối diện của cùng ngọn đèn vẫn ấm và nằm ngoài vùng đỏ
      const safeWarm = { x: lx, y: ly - 60 };
      expect(zs.every((z) => !isPointInDangerZone(safeWarm, z))).toBe(true);
    });

    it('kiep_anh_chu: Gieo Ấn Kiếp Lôi ghi điểm sét vào hàng đợi dư ảnh của du_anh_loi', () => {
      const { boss } = startBoss('bc_kiep_dai');
      const st = htRuleState()!;
      if (st.k !== 'du_anh_loi') throw new Error('sai luật');
      st.ghi.length = 0;
      st.nhoT = 99;
      boss.n = 0;
      boss.slamT = 0;
      run(1.25, () => {
        st.nhoT = 99;
        stand(150, 150);
      });
      expect(st.ghi.length).toBeGreaterThanOrEqual(3);
    });
  });
});
