// Luật bốn bí cảnh Tinh Không Cổ Chiến Trường (T97, docs/104): nam_cham, nghieng_khoang, den_tuy, du_anh_loi.
// Mỗi luật có báo trước >= 0,7 giây, đứng đúng chỗ né được, đứng sai trúng, thắng/chết/rời khu dọn sạch.
import { afterEach, describe, expect, it } from 'vitest';
import { newRun, secretRun, setSecretRun } from '../../../src/core/bi-canh-goi';
import { calmRule, setupRule } from '../../../src/core/bi-canh-luat';
import {
  NAM_CHAM_NO_R,
  calmRuleHoaThan,
  htRuleState,
  secretSpeedMul,
} from '../../../src/core/bi-canh-luat-hoa-than';
import { spawnFoe } from '../../../src/core/foes';
import { enterZone } from '../../../src/core/packs';
import { defaultProgress, setProgress } from '../../../src/core/progress';
import { game } from '../../../src/core/state';
import { world } from '../../../src/core/world';
import { SECRETS } from '../../../src/data/bi-canh';
import {
  QUAI_BI_CANH_HOA_THAN,
  SECRETS_HOA_THAN,
  SECRETS_HOA_THAN_LUAT,
  type BiCanhHoaThanId,
} from '../../../src/data/bi-canh-hoa-than';
import { QUAI } from '../../../src/data/quai';
import { open, run } from '../san';

function enterHtSecret(id: BiCanhHoaThanId) {
  const def = SECRETS[id];
  setProgress({ ...defaultProgress(), realm: def.band[0], stage: def.band[1] });
  open({ reg: 'tuyet', path: ['linh', 'the', 'hon'] }, 'world', 9);
  enterZone('bc_bang_tinh', 'ra');
  // dùng mặt sân phẳng mở rộng để cô lập hoàn toàn luật riêng trước khi có mặt nạ nước của 4 khu mới
  world.block = false;
  world.obs = [];
  game.foes = [];
  game.dangerZones = [];
  const r = newRun(def, true);
  r.phase = 'nghi';
  r.wait = 999;
  setSecretRun(r);
  setupRule(r);
  game.p.max = game.p.hp = 1e6;
  game.p.mp = game.p.mpMax;
  game.p.invulnT = 0;
  return { def, r };
}

const stand = (x: number, y: number) => {
  game.p.x = x;
  game.p.y = y;
  game.p.vx = game.p.vy = 0;
};

afterEach(() => {
  calmRuleHoaThan();
  setSecretRun(null);
  setProgress(defaultProgress());
});

describe('bốn bí cảnh Hóa Thần tới Độ Kiếp', () => {
  it('đã gộp đủ bốn bí cảnh vào SECRETS và bốn trùm cuối vào QUAI, mỗi nơi ba tầng, thời gian báo trước >= 0,7 giây', () => {
    const ids = Object.keys(SECRETS_HOA_THAN) as BiCanhHoaThanId[];
    expect(ids).toHaveLength(4);
    for (const id of ids) {
      const d = SECRETS[id];
      expect(d, id).toBeDefined();
      expect(d.waves, id).toHaveLength(3);
      expect(d.boss?.loai && QUAI[d.boss.loai], id).toBeTruthy();
      expect(SECRETS_HOA_THAN_LUAT[id].bao, id).toBeGreaterThanOrEqual(0.7);
    }
    for (const bossId of Object.keys(QUAI_BI_CANH_HOA_THAN)) {
      expect(QUAI[bossId]?.elite, bossId).toBe(true);
    }
  });

  it('nam_cham (Đoạn Kiếm Tàn Lô): kéo/đẩy theo cực, báo trước 1,5 giây trước khi nổ đảo cực, hất quái vào mép lò thì vỡ giáp', () => {
    const { def } = enterHtSecret('bc_kiem_lo');
    const l = def.luat!;
    if (l.k !== 'nam_cham') throw new Error('sai luật');
    const st = htRuleState()!;
    if (st.k !== 'nam_cham') throw new Error('sai state');

    // cực 1 kéo người chơi về tâm lò
    stand(l.tam[0] + 180, l.tam[1]);
    const x0 = game.p.x;
    run(0.5);
    expect(game.p.x).toBeLessThan(x0 - 10);

    // quái chạm mép lò nóng bị vỡ giáp
    const [lx, ly] = l.loNong[0];
    const foe = spawnFoe('truc', lx, ly, 'toai_giap', [5, 3]);
    foe.secret = true;
    foe.born = 0;
    run(0.1);
    expect(foe.sunder).toBeGreaterThan(0);
    expect(foe.yeuT).toBeGreaterThan(0);

    // pha báo trước 1,5 giây: đứng trong tâm mất máu, đứng ngoài né được, sau đó đảo cực
    for (const inCore of [true, false]) {
      st.cuc = 1;
      st.bao = false;
      st.t = l.bao + 0.05;
      game.p.hp = game.p.max;
      game.p.invulnT = 0;
      const px = inCore ? l.tam[0] : l.tam[0] + NAM_CHAM_NO_R + 70;
      const py = l.tam[1];
      run(0.2, () => stand(px, py));
      expect(st.bao).toBe(true);
      expect((game.dangerZones ?? []).some((z) => z.kind === 'circle')).toBe(true);
      expect(game.p.hp, 'đang báo chưa mất máu').toBe(game.p.max);
      run(l.bao, () => stand(px, py));
      expect(game.p.hp < game.p.max).toBe(inCore);
      expect(st.cuc).toBe(-1);
      expect(game.dangerZones ?? []).toEqual([]);
    }
  });

  it('nghieng_khoang (Tinh Vụ Trầm Khoang): báo trước 2 giây, khi nghiêng bám cọc xích thì không trôi và không mất máu, rời cọc bị đẩy và mất máu', () => {
    const { def } = enterHtSecret('bc_tinh_ngan');
    const l = def.luat!;
    if (l.k !== 'nghieng_khoang') throw new Error('sai luật');
    const st = htRuleState()!;
    if (st.k !== 'nghieng_khoang') throw new Error('sai state');

    // vào pha báo trước 2 giây
    st.t = 0.05;
    stand(480, 350);
    run(0.1);
    expect(st.pha).toBe('bao');
    expect((game.dangerZones ?? []).some((z) => z.kind === 'line')).toBe(true);
    const xBao = game.p.x;
    run(0.5);
    expect(Math.abs(game.p.x - xBao), 'đang báo chưa đẩy').toBeLessThan(2);
    expect(game.p.hp).toBe(game.p.max);

    // sang pha nghiêng: đứng xa cọc bị đẩy theo hướng đông và mất máu
    st.t = 0.05;
    run(0.1);
    expect(st.pha).toBe('nghieng');
    const xStart = game.p.x;
    run(1.2);
    expect(game.p.x).toBeGreaterThan(xStart + 60);
    expect(game.p.hp).toBeLessThan(game.p.max);

    // bám sát cọc xích: đứng yên và không mất máu
    const [cx, cy] = l.coc[0];
    stand(cx, cy);
    game.p.hp = game.p.max;
    game.p.invulnT = 0;
    run(1.2);
    expect(st.bam).toBe(true);
    expect(Math.hypot(game.p.x - cx, game.p.y - cy)).toBeLessThan(4);
    expect(game.p.hp).toBe(game.p.max);
  });

  it('den_tuy (Cự Tủy Hàn Cung): đứng trong vòng đèn thì ấm, đứng ngoài tích lạnh bị chậm và rút máu, hết giờ đổi trụ đèn', () => {
    const { def } = enterHtSecret('bc_tuy_cung');
    const l = def.luat!;
    if (l.k !== 'den_tuy') throw new Error('sai luật');
    const st = htRuleState()!;
    if (st.k !== 'den_tuy') throw new Error('sai state');

    // đứng trong vòng đèn đầu tiên
    const [x0, y0] = l.den[0];
    stand(x0, y0);
    run(2);
    expect(st.lanh).toBe(0);
    expect(secretSpeedMul()).toBe(1);
    expect(game.p.hp).toBe(game.p.max);

    // bước ra ngoài xa vòng ấm -> tích 3 tầng lạnh, chậm chân và mất máu
    stand(690, 440);
    run(3.2, () => stand(690, 440));
    expect(st.lanh).toBeGreaterThanOrEqual(3);
    expect(secretSpeedMul()).toBeLessThan(0.8);
    expect(game.p.hp).toBeLessThan(game.p.max);

    // hết giờ giữ trụ -> đổi sang trụ kế tiếp sau cửa sổ báo 2,5 giây
    st.t = 0.05;
    run(0.1);
    expect(st.dang).toBe(1);
  });

  it('du_anh_loi (Đoạn Môn Kiếp Cảnh): báo 1,1 giây rồi nổ, đứng trong trúng và bước ra né; lặp lại sau 10 giây; phá trụ thu lôi xóa sạch dư ảnh', () => {
    const { def } = enterHtSecret('bc_kiep_dai');
    const l = def.luat!;
    if (l.k !== 'du_anh_loi') throw new Error('sai luật');
    const st = htRuleState()!;
    if (st.k !== 'du_anh_loi') throw new Error('sai state');

    // kích một tia sét tại (480, 340)
    st.nhoT = 0.02;
    stand(480, 340);
    run(0.05, () => stand(480, 340));
    expect(st.no).toHaveLength(1);
    expect(st.ghi).toHaveLength(1);
    expect((game.dangerZones ?? []).length).toBe(1);
    // trong thời gian báo 1,1 giây chưa mất máu
    run(l.bao - 0.15, () => stand(480, 340));
    expect(game.p.hp).toBe(game.p.max);
    // đứng nguyên lúc nổ -> trúng đòn
    run(0.25, () => stand(480, 340));
    expect(game.p.hp).toBeLessThan(game.p.max);

    // sau 10 giây kể từ lúc sét đánh đầu tiên, dư ảnh lặp lại đúng tọa độ (480, 340); đứng xa né sạch
    game.p.hp = game.p.max;
    st.nhoT = 99;
    stand(350, 340);
    run(l.lap - 0.9, () => stand(350, 340));
    expect(st.no.some((o) => o.duAnh)).toBe(true);
    expect((game.dangerZones ?? []).length).toBeGreaterThan(0);
    run(l.bao + 0.2, () => stand(350, 340));
    expect(game.p.hp).toBe(game.p.max);

    // phá Trụ Thu Lôi -> xóa hết dư ảnh và làm yếu quái
    const foe = spawnFoe('truc', 480, 340, 'mon_khoi', [8, 3]);
    foe.secret = true;
    foe.born = 0;
    st.nhoT = 0.02;
    stand(480, 340);
    run(0.05);
    expect(st.ghi.length).toBeGreaterThan(0);
    const [tx, ty] = l.tru[0];
    stand(tx, ty);
    run(0.05);
    expect(st.ghi).toHaveLength(0);
    expect(st.no).toHaveLength(0);
    expect(game.dangerZones ?? []).toEqual([]);
    expect(foe.yeuT).toBeGreaterThan(0);
    expect(foe.sunder).toBeGreaterThan(0);
  });

  it('thắng hoặc rời khu thì dọn sạch trạng thái luật, vùng đỏ và tốc chạy', () => {
    const { r } = enterHtSecret('bc_tuy_cung');
    const st = htRuleState()!;
    if (st.k === 'den_tuy') st.lanh = 4;
    expect(secretSpeedMul()).toBeLessThan(1);
    calmRule(r);
    expect(htRuleState()).toBeNull();
    expect(secretSpeedMul()).toBe(1);

    enterHtSecret('bc_kiep_dai');
    const st2 = htRuleState()!;
    if (st2.k === 'du_anh_loi') st2.nhoT = 0.02;
    run(0.05);
    expect((game.dangerZones ?? []).length).toBeGreaterThan(0);
    enterZone('bt_thon', null);
    expect(htRuleState()).toBeNull();
    expect(secretRun()).toBeNull();
  });
});
