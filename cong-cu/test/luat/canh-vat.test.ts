// Bài kiểm luật T20 đợt 2: cảnh vật 4 khu, độ dày, chống đè, lối đi rộng >= 60, dân làng, thú, shy 90 và nhân vật có tên.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ATLAS } from '../../../src/assets';
import { buildMap, world } from '../../../src/core/world';
import { BANG_THIEN_ZONES, BANG_THIEN_ZONE_IDS } from '../../../src/data/the-gioi/bang-thien/khu';
import { NPCS } from '../../../src/data/the-gioi/nguoi';
import { FOLK_SPEED, getFolkLivePositions, resetFolkRuntime, stepFolkAgents, syncZoneFolk } from '../../../src/render/dan-lang';
import { PAD_X, PAD_Y, UNIT, toPxX, toPxY, worldPxH, worldPxW } from '../../../src/render/view';
import type { Zone } from '../../../src/types';
import { drawMapDots } from '../../../src/ui/ban-do-nen';
import { ROOT, open } from '../san';

function makeWetCheck(z: Zone) {
  const key = z.bg ?? z.id;
  const imgW = worldPxW(z.w);
  const imgH = worldPxH(z.h);
  const cols = imgW >> 3;
  const wb = readFileSync(join(ROOT, 'public/assets/nen', `${key}.nuoc.bin`));
  return (x: number, y: number) => {
    const X = Math.floor(toPxX(x));
    const Y = Math.floor(toPxY(y));
    if (X < 0 || Y < 0 || X >= imgW || Y >= imgH) return true;
    const i = (Y >> 3) * cols + (X >> 3);
    return !!((wb[i >> 3] >> (7 - (i & 7))) & 1);
  };
}

function footRadius(f: string): number {
  if (f === 'p/varch' || f === 'p/vdock' || f === 'p/tgate') return 10;
  if (
    [
      'p/thall',
      'p/tsmith',
      'p/tteahouse',
      'p/tinn',
      'p/thut',
      'p/thome',
      'p/tbarn',
      'p/tstable',
      'p/ttavern',
      'p/ttower',
      'p/tstage',
    ].includes(f)
  ) {
    return 30;
  }
  if (['p/tfood', 'p/tfish', 'p/tcloth', 'p/tawning', 'p/tlookout', 'p/vtent'].includes(f)) return 18;
  if (f === 'p/vwall' || f === 'p/vfence') return 11;
  if (f === 'p/ruins' || f === 'p/altar' || f === 'p/shrine') return 16;
  if (f === 'p/fir' || f === 'p/pine' || f === 'p/pear' || f === 'p/snag') return 14;
  if (
    ['p/vtable', 'p/vbench', 'p/vcart', 'p/vhay', 'p/vmill', 'p/vwell', 'p/vdrum', 'p/vdummy', 'p/vrack', 'p/vboard'].includes(f)
  ) {
    return 9;
  }
  if (['p/vbasket', 'p/vbarrel', 'p/vwine', 'p/vchest', 'p/lamp', 'p/vlantern', 'p/vbanner', 'p/vcamp', 'p/vsign'].includes(f)) {
    return 6;
  }
  return 10;
}

describe('T20 đợt 2: số lượng, cụm cảnh và nhân vật có tên bốn khu', () => {
  it('đủ số lượng vật, dân làng, thú và nhân vật có tên ở cả bốn khu theo docs/30', () => {
    const thon = BANG_THIEN_ZONES.bt_thon;
    const nguyen = BANG_THIEN_ZONES.bt_nguyen;
    const dong = BANG_THIEN_ZONES.bt_dong;
    const nhai = BANG_THIEN_ZONES.bt_nhai;

    expect(thon.props.length).toBeGreaterThanOrEqual(150);
    expect(nguyen.props.length).toBeGreaterThanOrEqual(130);
    expect(dong.props.length).toBeGreaterThanOrEqual(70);
    expect(nhai.props.length).toBeGreaterThanOrEqual(20);

    // Tuyết Khê Thôn: 4 người có tên, >= 18 dân làng (ít nhất 1 nửa có path >= 2), >= 10 thú
    expect(thon.npcs).toHaveLength(4);
    const thonDan = thon.folk.filter((f) => f.kind !== 'thu');
    const thonThu = thon.folk.filter((f) => f.kind === 'thu');
    expect(thonDan.length).toBeGreaterThanOrEqual(18);
    expect(thonDan.filter((f) => f.path.length >= 2).length).toBeGreaterThanOrEqual(Math.ceil(thonDan.length / 2));
    expect(thonThu.length).toBeGreaterThanOrEqual(10);

    // Hàn Uyên Tuyết Nguyên: Tiêu Vệ, >= 3 lữ khách, >= 12 thú hoang
    expect(nguyen.npcs).toHaveLength(1);
    expect(nguyen.npcs[0].id).toBe('tieuve');
    expect(nguyen.folk.filter((f) => f.kind !== 'thu').length).toBeGreaterThanOrEqual(3);
    expect(nguyen.folk.filter((f) => f.kind === 'thu').length).toBeGreaterThanOrEqual(12);

    // Động và Nhai không có người
    expect(dong.npcs).toEqual([]);
    expect(dong.folk).toEqual([]);
    expect(nhai.npcs).toEqual([]);
    expect(nhai.folk).toEqual([]);
  });

  it('đủ mọi cụm cảnh bắt buộc theo bảng docs/30 và không dùng Khách áo tím n/14', () => {
    const count = (z: Zone, ...fs: string[]) => z.props.filter((p) => fs.includes(p.f)).length;

    const thon = BANG_THIEN_ZONES.bt_thon;
    expect(count(thon, 'p/thall')).toBeGreaterThanOrEqual(1);
    expect(count(thon, 'p/vbanner')).toBeGreaterThanOrEqual(2);
    expect(count(thon, 'p/vlantern')).toBeGreaterThanOrEqual(4);
    expect(count(thon, 'p/tfood', 'p/tfish', 'p/tcloth', 'p/tawning')).toBeGreaterThanOrEqual(5);
    expect(count(thon, 'p/tteahouse')).toBeGreaterThanOrEqual(1);
    expect(count(thon, 'p/vtable')).toBeGreaterThanOrEqual(3);
    expect(count(thon, 'p/vbench')).toBeGreaterThanOrEqual(6);
    expect(count(thon, 'p/tsmith')).toBeGreaterThanOrEqual(1);
    expect(count(thon, 'p/vdummy')).toBeGreaterThanOrEqual(2);
    expect(count(thon, 'p/tstage')).toBeGreaterThanOrEqual(1);
    expect(count(thon, 'p/vdrum')).toBeGreaterThanOrEqual(1);
    expect(count(thon, 'p/tbarn')).toBeGreaterThanOrEqual(1);
    expect(count(thon, 'p/vmill')).toBeGreaterThanOrEqual(1);
    expect(count(thon, 'p/vhay')).toBeGreaterThanOrEqual(3);
    expect(count(thon, 'p/vfence')).toBeGreaterThanOrEqual(5);
    expect(count(thon, 'p/vdock')).toBeGreaterThanOrEqual(1);
    expect(count(thon, 'p/vwall')).toBeGreaterThanOrEqual(6);
    expect(count(thon, 'p/tlookout')).toBeGreaterThanOrEqual(2);
    expect(count(thon, 'p/fir', 'p/pine')).toBeGreaterThanOrEqual(20);

    const nguyen = BANG_THIEN_ZONES.bt_nguyen;
    expect(count(nguyen, 'p/vtent')).toBeGreaterThanOrEqual(2);
    expect(count(nguyen, 'p/vcamp')).toBeGreaterThanOrEqual(1);
    expect(count(nguyen, 'p/ruins')).toBeGreaterThanOrEqual(2);
    expect(count(nguyen, 'p/column')).toBeGreaterThanOrEqual(3);
    expect(count(nguyen, 'p/grave')).toBeGreaterThanOrEqual(3);
    expect(count(nguyen, 'p/shrine')).toBeGreaterThanOrEqual(1);
    expect(count(nguyen, 'p/bones', 'p/skull')).toBeGreaterThanOrEqual(5);
    expect(count(nguyen, 'p/ttower')).toBeGreaterThanOrEqual(1);
    expect(count(nguyen, 'p/fir', 'p/pine')).toBeGreaterThanOrEqual(25);

    const dong = BANG_THIEN_ZONES.bt_dong;
    expect(count(dong, 'p/quartz')).toBeGreaterThanOrEqual(15);
    expect(count(dong, 'p/icicle')).toBeGreaterThanOrEqual(6);
    expect(count(dong, 'p/altar')).toBeGreaterThanOrEqual(2);
    expect(count(dong, 'p/vcart')).toBeGreaterThanOrEqual(2);
    expect(count(dong, 'p/copper')).toBeGreaterThanOrEqual(2);
    expect(count(dong, 'p/bones', 'p/skull')).toBeGreaterThanOrEqual(5);

    const nhai = BANG_THIEN_ZONES.bt_nhai;
    expect(count(nhai, 'p/statue')).toBeGreaterThanOrEqual(2);
    expect(count(nhai, 'p/vbanner')).toBeGreaterThanOrEqual(2);
    expect(count(nhai, 'p/bones', 'p/skull')).toBeGreaterThanOrEqual(4);

    // Không dùng Khách áo tím (n/14) trong đợt 2
    for (const id of BANG_THIEN_ZONE_IDS) {
      for (const fk of BANG_THIEN_ZONES[id].folk) {
        expect(fk.art, `${id} không dùng n/14`).not.toBe('n/14');
        expect(ATLAS[fk.art], `${id} folk ${fk.art} có trong atlas`).toBeDefined();
      }
    }
  });

  it('tên và hình 5 nhân vật có tên khớp docs/09 từng chữ', () => {
    expect(Object.keys(NPCS).sort()).toEqual(['bachtocam', 'hanbatung', 'thachdainguu', 'tieutuyet', 'tieuve']);
    expect(NPCS.hanbatung).toMatchObject({ name: 'Hàn Bá Tùng', role: 'Trưởng thôn', art: 'n/0' });
    expect(NPCS.thachdainguu).toMatchObject({ name: 'Thạch Đại Ngưu', role: 'Thợ rèn', art: 'n/1' });
    expect(NPCS.bachtocam).toMatchObject({ name: 'Bạch Tố Cầm', role: 'Thầy thuốc', art: 'n/4' });
    expect(NPCS.tieutuyet).toMatchObject({ name: 'Tiểu Tuyết', role: 'Cháu gái trưởng thôn', art: 'n/9' });
    expect(NPCS.tieuve).toMatchObject({ name: 'Tiêu Vệ', role: 'Lính tuần của Băng Huyền Đế Quốc', art: 'n/13' });
    for (const profile of Object.values(NPCS)) {
      expect(ATLAS[profile.art], profile.art).toBeDefined();
    }
    for (const id of BANG_THIEN_ZONE_IDS) {
      for (const npc of BANG_THIEN_ZONES[id].npcs) {
        const ref = NPCS[npc.id];
        expect(ref, `NPC ${npc.id}`).toBeDefined();
        expect(npc.name).toBe(ref.name);
        expect(npc.role).toBe(ref.role);
      }
    }
  });
});

describe('T20 đợt 2: mật độ, chống đè vật, lối đi rộng >= 60 và đường đi folk sạch', () => {
  it('không vật nào đè lên vật khác; lối đi chính giữa các cổng rộng >= 60 không vật cản', () => {
    for (const id of BANG_THIEN_ZONE_IDS) {
      const z = BANG_THIEN_ZONES[id];
      for (let i = 0; i < z.props.length; i++) {
        for (let j = i + 1; j < z.props.length; j++) {
          const a = z.props[i];
          const b = z.props[j];
          if (a.f === 'p/vwall' && b.f === 'p/vwall' && Math.abs(a.x - b.x) < 4 && Math.abs(a.y - b.y) >= 24) continue;
          if (a.f === 'p/vfence' && b.f === 'p/vfence' && Math.abs(a.y - b.y) < 4 && Math.abs(a.x - b.x) >= 26) continue;
          let minD = footRadius(a.f) + footRadius(b.f) - 4;
          if ((a.f === 'p/vtable' && b.f === 'p/vbench') || (a.f === 'p/vbench' && b.f === 'p/vtable')) minD = 12;
          if (
            (a.f === 'p/vlantern' || b.f === 'p/vlantern' || a.f === 'p/vbanner' || b.f === 'p/vbanner') &&
            (a.f.startsWith('p/t') || b.f.startsWith('p/t'))
          ) {
            minD = Math.max(minD - 6, 18);
          }
          const d = Math.hypot(a.x - b.x, (a.y - b.y) * 1.15);
          expect(d, `${id}: ${a.f}(${a.x},${a.y}) đè ${b.f}(${b.x},${b.y})`).toBeGreaterThanOrEqual(minD);
        }
      }

      // Kiểm lối đi chính rộng >= 60 (bán kính 30 từ tim đường) không có vật cản r > 0 (kể cả sau buildMap)
      buildMap(z);
      const checkCorridor = (x0: number, y0: number, x1: number, y1: number) => {
        const dx = x1 - x0;
        const dy = y1 - y0;
        const l2 = dx * dx + dy * dy + 1e-9;
        for (const pr of world.props) {
          if (!pr.r) continue;
          const t = Math.max(0, Math.min(1, ((pr.x - x0) * dx + (pr.y - y0) * dy) / l2));
          const d = Math.hypot(pr.x - (x0 + t * dx), pr.y - (y0 + t * dy));
          expect(d - pr.r, `${id}: vật cản ${pr.f}(${pr.x},${pr.y}) chắn lối đi`).toBeGreaterThanOrEqual(30);
        }
      };
      if (id === 'bt_thon') {
        checkCorridor(640, 530, 1275, 530);
      } else if (id === 'bt_nguyen') {
        checkCorridor(85, 530, 1275, 530);
      } else if (id === 'bt_dong') {
        checkCorridor(85, 410, 1275, 410);
      } else if (id === 'bt_nhai') {
        checkCorridor(360, 495, 360, 350);
      }
    }
  });

  it('mức vừa 1920x1080: đứng bất kỳ đâu đi tới được (trừ mặt hồ) đều thấy >= 6 vật', () => {
    // Mức vừa 1920x1080 -> zoom 2 -> khung 960x540 px = 600x337.5 đơn vị logic
    const halfW = 300;
    const halfH = 168.75;
    const step = 20;
    for (const id of BANG_THIEN_ZONE_IDS) {
      const z = BANG_THIEN_ZONES[id];
      const wet = makeWetCheck(z);
      const startKey = `${Math.floor(z.spawn.x / step)},${Math.floor(z.spawn.y / step)}`;
      const seen = new Set<string>([startKey]);
      const q: [number, number][] = [[Math.floor(z.spawn.x / step), Math.floor(z.spawn.y / step)]];
      while (q.length > 0) {
        const [gx, gy] = q.pop()!;
        for (const [dx, dy] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]) {
          const nx = gx + dx;
          const ny = gy + dy;
          const k = `${nx},${ny}`;
          if (seen.has(k)) continue;
          const px = nx * step + step / 2;
          const py = ny * step + step / 2;
          if (px < 45 || px > z.w - 45 || py < 70 || py > z.h - 40) continue;
          if (wet(px, py)) continue;
          seen.add(k);
          q.push([nx, ny]);
        }
      }
      let minVis = Infinity;
      for (const k of seen) {
        const [gx, gy] = k.split(',').map(Number);
        const x = gx * step + step / 2;
        const y = gy * step + step / 2;
        const cx = Math.max(halfW - PAD_X / UNIT, Math.min(z.w + PAD_X / UNIT - halfW, x));
        const cy = Math.max(halfH - PAD_Y / UNIT, Math.min(z.h + PAD_Y / UNIT - halfH, y));
        let vis = 0;
        for (const pr of z.props) {
          if (Math.abs(pr.x - cx) <= halfW + 15 && Math.abs(pr.y - cy) <= halfH + 15) vis++;
        }
        if (vis < minVis) minVis = vis;
      }
      expect(minVis, `${id} mật độ tối thiểu`).toBeGreaterThanOrEqual(6);
    }
  });

  it('đường đi của dân làng và thú không cắt qua nhà hay nước', () => {
    for (const id of BANG_THIEN_ZONE_IDS) {
      const z = BANG_THIEN_ZONES[id];
      const wet = makeWetCheck(z);
      const houses = z.props.filter((p) => p.r >= 24);
      for (let idx = 0; idx < z.folk.length; idx++) {
        const fk = z.folk[idx];
        const pts = fk.path;
        expect(pts.length).toBeGreaterThanOrEqual(1);
        for (let i = 0; i < pts.length; i++) {
          const [x0, y0] = pts[i];
          const [x1, y1] = pts.length > 1 ? pts[(i + 1) % pts.length] : [x0, y0];
          const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 8));
          for (let s = 0; s <= steps; s++) {
            const t = s / steps;
            const px = x0 + (x1 - x0) * t;
            const py = y0 + (y1 - y0) * t;
            expect(wet(px, py), `${id} folk[${idx}] bước xuống nước tại (${px.toFixed(0)},${py.toFixed(0)})`).toBe(false);
            for (const h of houses) {
              const d = Math.hypot(px - h.x, (py - h.y) * 1.35);
              expect(d, `${id} folk[${idx}] cắt qua nhà ${h.f}`).toBeGreaterThanOrEqual(h.r + 3);
            }
          }
        }
      }
    }
  });
});

describe('T20 đợt 2: tốc độ dân/trẻ/thú, thú shy 90 bỏ chạy 20s và chấm bản đồ dùng vị trí thật', () => {
  it('dân đi 22, trẻ 55, thú 30; thú shy 90 bỏ chạy khi người chơi lại gần và quay về sau 20 giây; bản đồ lấy vị trí thật', () => {
    expect(FOLK_SPEED).toEqual({ dan: 22, tre: 55, thu: 30 });
    open({ reg: 'tuyet' }, 'world', 41);
    const thon = BANG_THIEN_ZONES.bt_thon;
    resetFolkRuntime();
    syncZoneFolk(thon);

    // Chạy 4 giây trong khi người chơi đứng xa thú -> dân làng đi khỏi path[0]
    for (let i = 0; i < 240; i++) {
      stepFolkAgents(1 / 60, 640, 555);
    }
    const live = getFolkLivePositions('bt_thon')!;
    expect(live).not.toBeNull();
    // Tìm 1 dân làng có path >= 2 và kiểm vị trí thật đã di chuyển khác path[0]
    const movingIdx = thon.folk.findIndex((f) => f.kind === 'tre' && f.path.length >= 2);
    expect(movingIdx).toBeGreaterThanOrEqual(0);
    const p0 = thon.folk[movingIdx].path[0];
    const movedDist = Math.hypot(live[movingIdx].x - p0[0], live[movingIdx].y - p0[1]);
    expect(movedDist, 'trẻ con chạy quanh giếng phải rời khỏi path[0]').toBeGreaterThan(5);

    // Kiểm tra drawMapDots chấm đúng vị trí đang đứng thật (không còn path[0])
    const fakeCtx = {
      font: '',
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 1,
      lineJoin: 'round',
      textAlign: 'left',
      textBaseline: 'middle',
      save() {},
      restore() {},
      translate() {},
      rotate() {},
      beginPath() {},
      moveTo() {},
      lineTo() {},
      closePath() {},
      arc() {},
      fill() {},
      stroke() {},
      fillRect() {},
      strokeRect() {},
      strokeText() {},
      fillText() {},
      measureText(t: string) {
        return { width: t.length * 7 };
      },
    } as unknown as CanvasRenderingContext2D;
    const dots = drawMapDots(fakeCtx, thon, { toX: (x) => x, toY: (y) => y, cw: thon.w, ch: thon.h });
    const childDot = dots.find((d) => d.kind === 'folk' && d.id === `folk_${movingIdx}`)!;
    expect(childDot).toBeDefined();
    expect(Math.hypot(childDot.x - live[movingIdx].x, childDot.y - live[movingIdx].y)).toBeLessThan(0.01);
    expect(Math.hypot(childDot.x - p0[0], childDot.y - p0[1])).toBeGreaterThan(5);

    // Kiểm thú shy 90 (thỏ trắng s/0 ở bt_thon): lại gần < 90 -> chạy ra xa; rời đi 23 giây -> quay về
    const shyIdx = thon.folk.findIndex((f) => (f.shy ?? 0) === 90);
    expect(shyIdx).toBeGreaterThanOrEqual(0);
    const beforeX = live[shyIdx].x;
    const beforeY = live[shyIdx].y;
    for (let i = 0; i < 90; i++) {
      stepFolkAgents(1 / 60, beforeX + 20, beforeY);
    }
    const fledDist = Math.hypot(live[shyIdx].x - (beforeX + 20), live[shyIdx].y - beforeY);
    expect(fledDist, 'thú shy 90 phải chạy ra xa người chơi').toBeGreaterThan(80);
    // Người chơi rời đi rất xa: 16 giây sau (chưa đủ 20 giây) vẫn còn trốn ở xa
    const home = thon.folk[shyIdx].path[0];
    for (let i = 0; i < 60 * 16; i++) {
      stepFolkAgents(1 / 60, 1200, 120);
    }
    expect(Math.hypot(live[shyIdx].x - home[0], live[shyIdx].y - home[1]), 'chưa qua 20 giây chưa quay về').toBeGreaterThan(80);
    // Thêm 14 giây nữa (đã qua 20 giây chờ + thời gian đi bộ về 30 đv/s): đã về lại quanh điểm gốc
    for (let i = 0; i < 60 * 14; i++) {
      stepFolkAgents(1 / 60, 1200, 120);
    }
    expect(Math.hypot(live[shyIdx].x - home[0], live[shyIdx].y - home[1]), 'thú quay về sau 20 giây').toBeLessThan(45);
    resetFolkRuntime();
  });
});
