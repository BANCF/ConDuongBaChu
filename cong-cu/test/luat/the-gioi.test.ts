// Luật dữ liệu thế giới (khu, cổng, bãi quái, ảnh nền, mặt nạ nước): docs/23 và docs/24.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ATLAS } from '../../../src/assets';
import { hurtHero, killFoe } from '../../../src/core/damage';
import { on } from '../../../src/core/events';
import { hoiSinhVeThon, isBangHoiSinh } from '../../../src/core/hoi-sinh';
import {
  GATE_FADE_T,
  GATE_SAFE_R,
  GATE_STAND_T,
  RESPAWN_BORN_T,
  RESPAWN_EACH_T,
  RESPAWN_MIN_DIST,
  checkGateNeed,
  enterZone,
  inSafeZone,
} from '../../../src/core/packs';
import { game } from '../../../src/core/state';
import { buildMap, world } from '../../../src/core/world';
import { SUC_QUAI } from '../../../src/data/canh-gioi';
import { FOES } from '../../../src/data/foes';
import { BANG_THIEN_SECRET_ZONES, BANG_THIEN_ZONES, BANG_THIEN_ZONE_IDS } from '../../../src/data/the-gioi/bang-thien/khu';
import { HIEM_DIA_ZONES } from '../../../src/data/the-gioi/hiem-dia/khu';
import { PHU_CHAU_ZONES } from '../../../src/data/the-gioi/phu-chau/khu';
import { KIEP_ZONES } from '../../../src/data/the-gioi/van-kiep';
import { PAD_X, PAD_Y, UNIT, toPxX, toPxY, worldPxH, worldPxW } from '../../../src/render/view';
import { THAP_ZONES } from '../../../src/data/the-gioi/van-tam';
import { migrateSave } from '../../../src/save/migrate';
import { defaultProgress, prog, setProgress } from '../../../src/core/progress';
import { SAVE_VERSION, createNewSave, validateSave } from '../../../src/save/schema';
import type { Zone } from '../../../src/types';
import { ROOT, open, run } from '../san';
import { webpSize } from '../webp';
import { docNuoc } from '../doc-nuoc';

// khu chính và bí cảnh (T28): cổng Bí Cảnh Môn dẫn vào khu bí cảnh
const ZONES: Record<string, Zone> = {
  ...BANG_THIEN_ZONES,
  ...BANG_THIEN_SECRET_ZONES,
  ...KIEP_ZONES,
  ...HIEM_DIA_ZONES,
  ...PHU_CHAU_ZONES,
  ...THAP_ZONES,
};
const ZONE_LIST = BANG_THIEN_ZONE_IDS.map((id) => ZONES[id]);

function makeWetCheck(z: Zone) {
  const key = z.bg ?? z.id;
  const imgW = worldPxW(z.w);
  const imgH = worldPxH(z.h);
  const cols = imgW >> 3;
  const wb = docNuoc(join(ROOT, 'public/assets/nen', `${key}.nuoc`));
  return (x: number, y: number) => {
    const X = Math.floor(toPxX(x));
    const Y = Math.floor(toPxY(y));
    if (X < 0 || Y < 0 || X >= imgW || Y >= imgH) return true;
    const i = (Y >> 3) * cols + (X >> 3);
    return !!((wb[i >> 3] >> (7 - (i & 7))) & 1);
  };
}

describe('thế giới Băng Thiên', () => {
  it('đủ bốn khu theo bảng docs/24', () => {
    expect(BANG_THIEN_ZONE_IDS).toEqual(['bt_thon', 'bt_nguyen', 'bt_dong', 'bt_nhai']);
    for (const z of ZONE_LIST) {
      expect(z.region).toBe('tuyet');
      expect(z.w).toBeGreaterThan(0);
      expect(z.h).toBeGreaterThan(0);
    }
    expect(ZONES.bt_thon.safe?.r).toBe(430);
    expect(ZONES.bt_thon.packs).toHaveLength(1);
    expect(ZONES.bt_thon.packs[0]).toMatchObject({ k: 'da', n: 3, scale: 1.15 });
    // Tuyết Nguyên đợt 3: 60 con (4x7 sói, 3x5 khôi, 3x2 tuyết viên, 2x5 u hồn, 1 lang vương)
    expect(ZONES.bt_nguyen.packs).toHaveLength(13);
    expect(ZONES.bt_nguyen.packs.reduce((s, p) => s + p.n, 0)).toBe(60);
    expect(ZONES.bt_nguyen.packs.filter((p) => p.k === 'da' && !p.loai && p.n === 7)).toHaveLength(4);
    expect(ZONES.bt_nguyen.packs.filter((p) => p.k === 'truc' && !p.loai && p.n === 5)).toHaveLength(3);
    expect(ZONES.bt_nguyen.packs.filter((p) => p.loai === 'tuyet_vien' && p.n === 2)).toHaveLength(3);
    expect(ZONES.bt_nguyen.packs.filter((p) => p.loai === 'u_hon' && p.n === 5)).toHaveLength(2);
    expect(ZONES.bt_nguyen.packs.filter((p) => p.loai === 'soi_dau_dan' && p.n === 1)).toHaveLength(1);
    // Băng Phách Động đợt 3: 44 con (5x6 huyễn kính, 3x2 thạch sư, 2x4 ngô công)
    expect(ZONES.bt_dong.packs).toHaveLength(10);
    expect(ZONES.bt_dong.packs.reduce((s, p) => s + p.n, 0)).toBe(44);
    expect(ZONES.bt_dong.packs.filter((p) => p.k === 'den' && !p.loai && p.n === 6)).toHaveLength(5);
    expect(ZONES.bt_dong.packs.filter((p) => p.loai === 'thach_su' && p.n === 2)).toHaveLength(3);
    expect(ZONES.bt_dong.packs.filter((p) => p.loai === 'ngo_cong' && p.n === 4)).toHaveLength(2);
    expect(ZONES.bt_nhai.packs).toHaveLength(1);
    expect(ZONES.bt_nhai.packs[0]).toMatchObject({ k: 'boss', loai: 'bach_ho', n: 1 });
  });

  it('mỗi cổng đều có cổng đối ứng và mọi khu tới được từ khu 1', () => {
    for (const z of [...ZONE_LIST, ...Object.values(BANG_THIEN_SECRET_ZONES)]) {
      for (const g of z.gates) {
        const dest = ZONES[g.to];
        expect(dest, `${z.id}.${g.id} -> ${g.to}`).toBeDefined();
        const back = dest.gates.find((o) => o.id === g.at);
        expect(back, `${z.id}.${g.id} cần cổng đối ứng ${g.to}.${g.at}`).toBeDefined();
        expect(back!.to, `${dest.id}.${back!.id}`).toBe(z.id);
        expect(back!.at, `${dest.id}.${back!.id}`).toBe(g.id);
      }
    }
    const visited = new Set<string>(['bt_thon']);
    const queue = ['bt_thon'];
    while (queue.length) {
      const id = queue.shift()!;
      // đường sang Hiểm Địa Tứ Lục, lên Thượng Không Phù Châu thì sang luôn đại lục khác, không đi tiếp
      for (const g of ZONES[id].gates) {
        if (HIEM_DIA_ZONES[g.to] || PHU_CHAU_ZONES[g.to]) continue;
        if (!visited.has(g.to)) {
          visited.add(g.to);
          queue.push(g.to);
        }
      }
    }
    for (const id of BANG_THIEN_ZONE_IDS) expect(visited.has(id), `tới được ${id}`).toBe(true);
  });

  it('không có bãi quái trong 150 đơn vị quanh cổng hoặc chồng lên vùng an toàn', () => {
    for (const z of ZONE_LIST) {
      for (const pk of z.packs) {
        for (const g of z.gates) {
          const d = Math.hypot(pk.x - g.x, pk.y - g.y);
          expect(d - pk.r, `${z.id}: bãi ${pk.id} quá gần cổng ${g.id}`).toBeGreaterThanOrEqual(150);
        }
        if (z.safe) {
          const d = Math.hypot(pk.x - z.safe.x, pk.y - z.safe.y);
          expect(d - pk.r, `${z.id}: bãi ${pk.id} đè vùng an toàn`).toBeGreaterThanOrEqual(z.safe.r);
        }
      }
    }
  });

  it('cỡ ảnh nền và mặt nạ nước khớp cỡ khu cộng viền', () => {
    for (const z of ZONE_LIST) {
      const key = z.bg ?? z.id;
      const anhPath = join(ROOT, 'public/assets/nen', `${key}.webp`);
      const binPath = join(ROOT, 'public/assets/nen', `${key}.nuoc`);
      expect(existsSync(anhPath), anhPath).toBe(true);
      expect(existsSync(binPath), binPath).toBe(true);
      const [imgW, imgH] = webpSize(anhPath);
      const expW = Math.round(z.w * UNIT) + PAD_X * 2;
      const expH = Math.round(z.h * UNIT) + PAD_Y * 2;
      expect([imgW, imgH], `${z.id} (${key}.webp)`).toEqual([expW, expH]);
      expect(imgW % 8, `${key}.webp rộng chia hết cho 8`).toBe(0);
      expect(imgH % 8, `${key}.webp cao chia hết cho 8`).toBe(0);
      const expectedBytes = Math.ceil(((imgW / 8) * (imgH / 8)) / 8);
      expect(docNuoc(binPath).length, `${key}.nuoc`).toBe(expectedBytes);
    }
  });

  it('spawn, cổng, bãi quái và vật thể không nằm ngoài biên hay trên nước, ảnh vật có trong atlas', () => {
    for (const z of ZONE_LIST) {
      const wet = makeWetCheck(z);
      const inBounds = (x: number, y: number) => x >= 40 && x <= z.w - 40 && y >= 50 && y <= z.h - 40;
      expect(inBounds(z.spawn.x, z.spawn.y), `${z.id} spawn trong biên`).toBe(true);
      expect(wet(z.spawn.x, z.spawn.y), `${z.id} spawn trên nước`).toBe(false);

      for (const g of z.gates) {
        expect(inBounds(g.x, g.y), `${z.id} cổng ${g.id} trong biên`).toBe(true);
        expect(wet(g.x, g.y), `${z.id} cổng ${g.id} trên nước`).toBe(false);
      }
      for (const pk of z.packs) {
        expect(inBounds(pk.x, pk.y), `${z.id} bãi ${pk.id} trong biên`).toBe(true);
        expect(wet(pk.x, pk.y), `${z.id} bãi ${pk.id} trên nước`).toBe(false);
      }
      for (const pr of z.props) {
        expect(ATLAS[pr.f], `${z.id} khung hình ${pr.f}`).toBeDefined();
        expect(inBounds(pr.x, pr.y), `${z.id} vật ${pr.f} (${pr.x},${pr.y}) trong biên`).toBe(true);
        expect(wet(pr.x, pr.y), `${z.id} vật ${pr.f} (${pr.x},${pr.y}) trên nước`).toBe(false);
      }
    }
  });

  it('không còn ván đè cầu gỗ và không có vật hay đồ trang trí nào nằm trên mặt cầu ở bt_nguyen', () => {
    const z = ZONES.bt_nguyen;
    expect(z.props.some((pr) => pr.f === 'p/vplank')).toBe(false);
    expect(z.bridges).toEqual([
      { x0: 606, x1: 756, y: 530, r: 32 },
      { x0: 606, x1: 756, y: 805, r: 28 },
    ]);
    buildMap(z);
    const onBridge = (x: number, y: number) =>
      (z.bridges ?? []).some((br) => x >= br.x0 && x <= br.x1 && Math.abs(y - br.y) <= br.r);
    for (const pr of world.props) {
      expect(onBridge(pr.x, pr.y), `vật ${pr.f} (${pr.x}, ${pr.y}) đè lên cầu gỗ`).toBe(false);
    }
    for (const dc of world.deco) {
      expect(onBridge(dc.x, dc.y), `đồ trang trí ${dc.f} (${dc.x}, ${dc.y}) đè lên cầu gỗ`).toBe(false);
    }
  });
});

describe('chế độ world: bãi quái, vùng an toàn, tỉnh lại ở thôn và qua cổng', () => {
  it('vào chế độ world ở giữa vùng an toàn Tuyết Khê Thôn, quái sống sẵn và cách cổng ít nhất 150', () => {
    open({ reg: 'tuyet' }, 'world', 5);
    expect(world.zone?.id).toBe('bt_thon');
    expect(world.w).toBe(1360);
    expect(world.h).toBe(1060);
    expect(inSafeZone(game.p, world.zone)).toBe(true);
    expect(game.foes).toHaveLength(3);
    expect(game.foes[0].max).toBe(Math.round(FOES.da.hp * 1.15 * SUC_QUAI.thuong[0][0]));
    expect(game.foes[0].at).toBe(Math.round(Math.round(FOES.da.at * 1.15) * SUC_QUAI.thuong[0][1]));
    for (const e of game.foes) {
      for (const g of world.zone!.gates) {
        expect(Math.hypot(e.x - g.x, e.y - g.y)).toBeGreaterThanOrEqual(GATE_SAFE_R);
      }
    }
    // có props của thôn mang va chạm
    expect(world.obs!.some((q) => q.f === 'p/thall' && q.r > 0)).toBe(true);
    expect(world.obs!.some((q) => q.f === 'p/vwell' && q.r > 0)).toBe(true);
  });

  it('quái đuổi quá xa (260 đơn vị) thì bỏ cuộc, về bãi và hồi đầy máu', () => {
    open({ reg: 'tuyet' }, 'world', 7);
    enterZone('bt_nguyen', null);
    const pack = ZONES.bt_nguyen.packs[0]; // (315, 235)
    const foe = game.foes.find((e) => e.packId === pack.id)!;
    // đưa người chơi tới gần để quái để ý và hạ máu quái
    foe.hp = Math.round(foe.max * 0.4);
    game.p.x = foe.x + 50;
    game.p.y = foe.y;
    run(0.1);
    expect(foe.aggro).toBe(true);
    // kéo quái vượt quá 260 đơn vị khỏi tâm bãi
    foe.x = pack.x + 275;
    foe.y = pack.y;
    game.p.x = foe.x + 40;
    game.p.y = foe.y;
    run(0.1);
    expect(foe.retreat).toBe(true);
    expect(foe.aggro).toBe(false);
    // chạy mô phỏng để quái quay về bãi và hồi đầy máu
    run(6);
    expect(foe.retreat).toBe(false);
    expect(foe.hp).toBe(foe.max);
    expect(Math.hypot(foe.x - pack.x, foe.y - pack.y)).toBeLessThanOrEqual(40);
  });

  it('quái dừng ở mép vùng an toàn, không vào được và bỏ cuộc khi người chơi chạy vào thôn', () => {
    open({ reg: 'tuyet' }, 'world', 9);
    const safe = ZONES.bt_thon.safe!;
    const wolf = game.foes[0];
    // đặt quái ngay ngoài mép đông vùng an toàn, người chơi ngay ngoài đó để dụ
    const edgeX = safe.x + safe.r + 35;
    wolf.x = edgeX;
    wolf.y = safe.y;
    game.p.x = edgeX - 20;
    game.p.y = safe.y;
    run(0.1);
    expect(wolf.aggro).toBe(true);
    // người chơi bước vào trong vùng an toàn
    game.p.x = safe.x + safe.r - 40;
    game.p.y = safe.y;
    const hpBefore = game.p.hp;
    hurtHero(50);
    expect(game.p.hp).toBe(hpBefore);
    run(0.5);
    // quái không bao giờ vượt vào trong vùng an toàn và đã bỏ cuộc quay về bãi
    expect(Math.hypot(wolf.x - safe.x, wolf.y - safe.y)).toBeGreaterThanOrEqual(safe.r + wolf.r - 0.5);
    expect(wolf.retreat).toBe(true);
  });

  it('hạ một con thì hồi từng con sau 15 giây, cách người chơi ít nhất 160 đơn vị và chui lên 0,8 giây', () => {
    open({ reg: 'tuyet' }, 'world', 11);
    const pack = ZONES.bt_thon.packs[0];
    // Đứng ngay tâm bãi và hạ 1 con sói (2 con còn lại vẫn sống)
    game.p.x = pack.x;
    game.p.y = pack.y;
    const first = game.foes.find((e) => e.packId === pack.id)!;
    killFoe(first);
    run(0.1);
    expect(game.foes.filter((e) => e.packId === pack.id)).toHaveLength(pack.n - 1);
    // Đứng ngay tâm bãi (bán kính bãi 60 < 160 nên bãi không còn chỗ nào cách >= 160) qua 16 giây -> phải đợi
    run(RESPAWN_EACH_T + 1);
    expect(game.foes.filter((e) => e.packId === pack.id)).toHaveLength(pack.n - 1);
    // Đi về giữa thôn (> 160 đơn vị) -> hồi lại đúng 1 con mới với born = 0,8 giây
    game.p.x = ZONES.bt_thon.spawn.x;
    game.p.y = ZONES.bt_thon.spawn.y;
    run(1 / 60);
    const alive = game.foes.filter((e) => e.packId === pack.id);
    expect(alive).toHaveLength(pack.n);
    const reborn = alive.find((e) => e.born > 0)!;
    expect(reborn).toBeDefined();
    expect(reborn.born).toBeGreaterThan(RESPAWN_BORN_T - 0.1);
    expect(Math.hypot(reborn.x - game.p.x, reborn.y - game.p.y)).toBeGreaterThanOrEqual(RESPAWN_MIN_DIST);
  });

  it('gục ở chế độ world thì hiện bảng hồi sinh, chọn Về thôn thì tỉnh ở thôn, đầy máu, không mất gì, không dùng endGame', () => {
    open({ reg: 'tuyet' }, 'world', 13);
    enterZone('bt_dong', null);
    game.kills = 7;
    const potionsBefore = game.p.potions;
    game.p.hp = 10;
    game.p.invulnT = 0;
    hurtHero(9999);
    expect(game.over).toBeNull();
    expect(isBangHoiSinh()).toBe(true);
    expect(hoiSinhVeThon()).toBe(true);
    expect(world.zone?.id).toBe('bt_thon');
    expect(game.p.x).toBe(ZONES.bt_thon.spawn.x);
    expect(game.p.y).toBe(ZONES.bt_thon.spawn.y);
    expect(game.p.hp).toBe(game.p.max);
    expect(game.kills).toBe(7);
    expect(game.p.potions).toBeGreaterThanOrEqual(potionsBefore);
  });

  it('đứng vào vòng cổng 0,4 giây, tối màn 0,25 giây rồi đổi khu đúng cổng đối ứng và hiện tên khu 2 giây', () => {
    open({ reg: 'tuyet' }, 'world', 15);
    const eastGate = ZONES.bt_thon.gates[0];
    const destGate = ZONES.bt_nguyen.gates.find((g) => g.id === eastGate.at)!;
    // bước vào vòng cổng đông của thôn
    game.p.x = eastGate.x;
    game.p.y = eastGate.y;
    // sau 0,3 giây chưa qua cổng
    run(0.3);
    expect(world.zone?.id).toBe('bt_thon');
    expect(game.travel?.fade).toBeUndefined();
    // thêm 0,15 giây (tổng > 0,4s) -> bắt đầu tối màn 0,25 giây
    run(0.15);
    expect(game.travel?.fade?.phase).toBe('out');
    expect(game.travel?.fade?.d).toBe(GATE_FADE_T);
    // thêm 0,26 giây (hết tối màn) -> đã sang bt_nguyen, đứng đúng cổng đối ứng và hiện tên khu 2 giây
    run(0.26);
    expect(world.zone?.id).toBe('bt_nguyen');
    expect(game.p.x).toBe(destGate.x);
    expect(game.p.y).toBe(destGate.y);
    expect(game.zoneBanner?.name).toBe(ZONES.bt_nguyen.name);
    expect(game.zoneBanner?.t).toBeGreaterThan(1.8);
    // đứng yên tại cổng đối ứng thêm 1 giây không bị nảy ngược về thôn
    run(1);
    expect(world.zone?.id).toBe('bt_nguyen');
    // bước ra ngoài vòng cổng rồi quay lại mới qua về thôn được
    game.p.x = destGate.x + 60;
    run(0.1);
    game.p.x = destGate.x;
    run(GATE_STAND_T + GATE_FADE_T + 0.15);
    expect(world.zone?.id).toBe('bt_thon');
    expect(game.p.x).toBe(eastGate.x);
    expect(game.p.y).toBe(eastGate.y);
  });

  it('cổng có need chưa đạt thì không cho qua và hiện rõ cần gì', () => {
    open({ reg: 'tuyet' }, 'world', 17);
    expect(checkGateNeed({ realm: [2, 1] })).toContain('Trúc Cơ');
    expect(checkGateNeed({ done: 'bt4' })).toContain('Hàn tinh');
    // gắn tạm need lên cổng để kiểm luồng đứng cổng
    const gate = ZONES.bt_thon.gates[0];
    gate.need = { realm: [2, 1] };
    try {
      game.p.x = gate.x;
      game.p.y = gate.y;
      run(0.8);
      expect(world.zone?.id).toBe('bt_thon');
      expect(game.zoneNotice?.text).toContain('Trúc Cơ');
      // đạt cảnh giới thì qua được (cảnh giới thật nằm ở tiến trình tu luyện, T02)
      prog.realm = 2;
      run(GATE_STAND_T + GATE_FADE_T + 0.15);
      expect(world.zone?.id).toBe('bt_nguyen');
    } finally {
      delete gate.need;
      setProgress(defaultProgress());
    }
  });

  it('bản lưu version 1 nâng lên version hiện tại: đứng ở Tuyết Khê Thôn, chưa có tên, không mất vũ khí hay số trận', () => {
    expect(SAVE_VERSION).toBe(27);
    const v1 = {
      version: 1,
      createdAt: 1700000000000,
      updatedAt: 1700000100000,
      playSeconds: 420,
      build: {
        reg: 'tuyet',
        org: 'ma',
        path: ['linh', 'the'],
        root: ['bang', 'loi'],
        wp: ['dao', 'cung'],
      },
      progress: { realm: 1, stage: 2, exp: 350, failStreak: 1 },
      stats: { wins: 5, losses: 2, kills: 48, bossKills: 3 },
    };
    const res = migrateSave(v1);
    expect(res.status).toBe('ok');
    if (res.status === 'ok') {
      expect(res.save.version).toBe(SAVE_VERSION);
      // vũ khí cũ giữ đủ chiêu: Đại thành, có sẵn công pháp nhập môn (T29)
      expect(res.save.progress.mastery).toEqual({ dao: 200, cung: 200 });
      expect(res.save.progress.arts.chu).toBe('dan_khi');
      // giữ cảnh giới và tu vi cũ, các phần của T02 bắt đầu từ 0
      expect(res.save.progress).toMatchObject({ realm: 1, stage: 2, exp: 350, failStreak: 1, linhKhi: 0, dropPity: 0 });
      expect(res.save.progress.mach).toEqual({ linh: 0, the: 0, hon: 0 });
      expect(res.save.name).toBe('');
      expect(res.save.world).toEqual({
        zone: 'bt_thon',
        x: ZONES.bt_thon.spawn.x,
        y: ZONES.bt_thon.spawn.y,
      });
      expect(res.save.build.wp).toEqual(['dao', 'cung']);
      expect(res.save.stats).toEqual({ wins: 5, losses: 2, kills: 48, bossKills: 3 });
      expect(res.save.playSeconds).toBe(420);
    }

    // Kiểm chặt khuôn world
    const base = createNewSave(1000);
    expect(validateSave({ ...base, world: undefined }).ok).toBe(false);
    expect(validateSave({ ...base, world: { zone: 'constructor', x: 100, y: 100 } }).ok).toBe(false);
    expect(validateSave({ ...base, world: { zone: 'bt_khong_co', x: 100, y: 100 } }).ok).toBe(false);
    expect(validateSave({ ...base, world: { zone: 'bt_nguyen', x: -1, y: 500 } }).ok).toBe(false);
    expect(validateSave({ ...base, world: { zone: 'bt_nguyen', x: 1400, y: 500 } }).ok).toBe(false);
    expect(validateSave({ ...base, world: { zone: 'bt_nguyen', x: 420, y: Number.NaN } }).ok).toBe(false);
    expect(validateSave({ ...base, world: { zone: 'bt_nguyen', x: 420, y: 530 } }).ok).toBe(true);
  });

  it('khôi phục đúng vị trí khi vào lại khu và phát sự kiện safe khi bước vào vùng an toàn', () => {
    open({ reg: 'tuyet' }, 'world', 21);
    enterZone('bt_nguyen', null, '', { x: 430, y: 530 });
    expect(world.zone?.id).toBe('bt_nguyen');
    expect(game.p.x).toBe(430);
    expect(game.p.y).toBe(530);

    // Khôi phục ngay trên cổng tây của bt_nguyen: khóa cổng để không bị nảy ngược về thôn
    const westGate = ZONES.bt_nguyen.gates.find((g) => g.id === 'tay')!;
    enterZone('bt_nguyen', null, '', { x: westGate.x, y: westGate.y });
    run(1);
    expect(world.zone?.id).toBe('bt_nguyen');

    // Bước từ ngoài vào trong vùng an toàn ở thôn phát sự kiện 'safe'
    let safeEvents = 0;
    on('safe', () => {
      safeEvents += 1;
    });
    enterZone('bt_thon', null, '', { x: 1080, y: 530 });
    expect(game.inSafe).toBe(false);
    game.p.x = ZONES.bt_thon.spawn.x;
    game.p.y = ZONES.bt_thon.spawn.y;
    run(0.1);
    expect(safeEvents).toBe(1);
    run(0.5);
    expect(safeEvents).toBe(1);
  });

  it('đứng trong bãi đã sạch thì quái đợi, không dò chỗ thả mỗi khung hình; bước ra xa thì chúng về ngay', () => {
    open({ reg: 'tuyet' }, 'world', 5);
    enterZone('bt_thon', null, '', { x: 1110, y: 300 });
    const left = () => game.foes.filter((e) => e.packId === 'bt_thon_soi' && !e.dead);
    for (const e of left()) killFoe(e);
    run(RESPAWN_EACH_T + 1);
    game.p.x = 1110;
    game.p.y = 300;
    game.p.hp = game.p.max;
    const real = Math.random;
    let calls = 0;
    Math.random = () => {
      calls++;
      return real();
    };
    run(2);
    Math.random = real;
    expect(left()).toHaveLength(0);
    // ba con cùng đợi: dò mỗi khung hình thì hơn 25.000 lần, nửa giây một lượt thì chỉ hơn một nghìn
    expect(calls).toBeLessThan(3000);
    game.p.x = 800;
    game.p.y = 560;
    run(1);
    expect(left()).toHaveLength(3);
  });
});
