// Hiệu ứng chiêu theo linh căn (T23, docs/33 mục 1): đủ hình, tô đúng màu, chế độ Gọn, không chồng hình trúng đòn.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { VFX_ANIM, VFX_FRAMES } from '../../../src/assets';
import { VFX_MAX, hasVfx, mixTone, playVfx, setFxLite, toneOf, vfxIndex, vfxTime } from '../../../src/combat/vfx';
import { burstFx, pillarFx } from '../../../src/combat/fx';
import { hitFoe } from '../../../src/core/damage';
import { DAY_LON, addFx } from '../../../src/core/effects';
import { game } from '../../../src/core/state';
import { ELEMENTS } from '../../../src/data/elements';
import { HIT_VFX_GAP, VFX_BURST, VFX_PILLAR, VFX_SPIKE, VFX_TONE } from '../../../src/data/vfx';
import { dummies, ELEMENTS_ALL, open, ROOT, run } from '../san';

/** Mọi tên hiệu ứng viết thẳng trong mã: playVfx('ten' / hasVfx('ten' */
function namesInSource(): string[] {
  const out = new Set<string>();
  const walk = (d: string) => {
    for (const f of readdirSync(d, { withFileTypes: true })) {
      const p = `${d}/${f.name}`;
      if (f.isDirectory()) walk(p);
      else if (f.name.endsWith('.ts')) {
        for (const m of readFileSync(p, 'utf8').matchAll(/(?:playVfx|hasVfx)\('([a-z_]+)'/g)) out.add(m[1]);
      }
    }
  };
  walk(`${ROOT}src`);
  return [...out];
}

describe('hình hiệu ứng ở vfx.webp', () => {
  it('mọi tên dùng trong mã và trong bảng nổ, gai, cột đều có hình', () => {
    const names = [
      ...namesInSource(),
      ...Object.values(VFX_BURST).map((q) => q[0]),
      ...Object.values(VFX_SPIKE).map((q) => q![0]),
      ...Object.values(VFX_PILLAR).map((q) => q![0]),
    ];
    expect(names.length).toBeGreaterThan(20);
    for (const n of names) expect(hasVfx(n), n).toBe(true);
  });

  it('đủ tám linh căn có hình nổ riêng', () => {
    for (const el of ELEMENTS_ALL) expect(hasVfx(VFX_BURST[el][0]), el).toBe(true);
  });

  it('mỗi hiệu ứng đủ khung, khung nằm trong ảnh 1024 x 1396', () => {
    for (const [n, A] of Object.entries(VFX_ANIM)) {
      expect(A[0], n).toBeGreaterThan(1);
      expect(A[1], n).toBeGreaterThan(20);
      for (let i = 0; i < A[0]; i++) {
        const f = VFX_FRAMES[`v/${n}/${i}`];
        expect(f, `${n}/${i}`).toBeTruthy();
        expect(f[0] + f[2], `${n}/${i}`).toBeLessThanOrEqual(1024);
        expect(f[1] + f[3], `${n}/${i}`).toBeLessThanOrEqual(1396);
      }
    }
  });

  it('chạy hết thì đứng ở khung cuối, hiệu ứng lặp thì quay vòng', () => {
    const [n, A] = Object.entries(VFX_ANIM).find((q) => !q[1][2])!;
    expect(vfxIndex(n, 0)).toBe(0);
    expect(vfxIndex(n, 99)).toBe(A[0] - 1);
    expect(vfxIndex(n, vfxTime(n, 2) * 0.99, 2)).toBe(A[0] - 1);
    const loop = Object.entries(VFX_ANIM).find((q) => q[1][2]);
    if (loop) {
      const [m, B] = loop;
      expect(vfxIndex(m, (B[0] * B[1]) / 1000)).toBe(0);
    }
    expect(vfxIndex('khong_co', 0)).toBeNull();
  });
});

describe('tô màu theo linh căn', () => {
  it('mỗi linh căn ra đúng tông hiệu ứng của nó, tám màu khác nhau', () => {
    for (const el of ELEMENTS_ALL) expect(toneOf(el)).toBe(VFX_TONE[el]);
    expect(new Set(ELEMENTS_ALL.map(toneOf)).size).toBe(8);
  });

  it('tông hiệu ứng không quá sáng, để tô overlay không ngả trắng hết', () => {
    for (const el of ELEMENTS_ALL) {
      const c = parseInt(VFX_TONE[el].slice(1), 16);
      const l = (0.3 * (c >> 16) + 0.55 * ((c >> 8) & 255) + 0.15 * (c & 255)) / 255;
      expect(l, el).toBeLessThan(0.75);
    }
  });

  it('hai linh căn gặp nhau: nửa trên màu linh căn trước, nửa dưới màu linh căn sau', () => {
    expect(mixTone('bang', 'thuy')).toEqual([VFX_TONE.bang, VFX_TONE.thuy]);
    expect(mixTone('hoa', 'loi')).toEqual([VFX_TONE.hoa, VFX_TONE.loi]);
  });
});

describe('chế độ Gọn', () => {
  it('bỏ lớp phụ, vẫn giữ hình chính', () => {
    open({}, 'fight');
    try {
      setFxLite(true);
      expect(playVfx('trung', 0, 0, { phu: true })).toBeNull();
      expect(playVfx('no_hoa', 0, 0)).toBeTruthy();
      setFxLite(false);
      expect(playVfx('trung', 0, 0, { phu: true })).toBeTruthy();
    } finally {
      setFxLite(false);
    }
  });
});

describe('trúng đòn liên tục', () => {
  it(`mỗi quái chỉ một bộ hình trúng đòn trong ${HIT_VFX_GAP} giây`, () => {
    open({ root: ['tho'] });
    dummies([[40, 0]]);
    const e = game.foes[0];
    const added = (f: () => void) => {
      const n = game.fx.length;
      f();
      return game.fx.length - n;
    };
    const first = added(() => hitFoe(e, 1, null));
    const again = added(() => {
      for (let i = 0; i < 6; i++) hitFoe(e, 1, null);
    });
    // phát đầu có tia trúng và quầng sáng; sáu phát sau cùng lúc không thêm hai thứ đó
    expect(first).toBeGreaterThanOrEqual(2);
    expect(again).toBeLessThanOrEqual(6 * (first - 2));
    run(HIT_VFX_GAP + 0.05);
    expect(added(() => hitFoe(e, 1, null))).toBe(first);
  });
});

describe('trần số hình cùng lúc', () => {
  const live = () => game.fx.filter((o) => o.vfx);

  it('chiêu dồn dập mấy cũng không quá trần', () => {
    open({});
    game.fx = [];
    for (let i = 0; i < VFX_MAX * 3; i++) playVfx('khoi', i, 0);
    expect(live()).toHaveLength(VFX_MAX);
  });

  it('bỏ lớp phụ cũ nhất trước, hình chính ở lại', () => {
    open({});
    game.fx = [];
    for (let i = 0; i < VFX_MAX; i++) playVfx('khoi', i, 0, { phu: i % 2 == 0 });
    const first = live().find((o) => o.vfx == 1);
    for (let i = 0; i < VFX_MAX / 2; i++) playVfx('khoi', i, 0);
    expect(live()).toHaveLength(VFX_MAX);
    expect(live().some((o) => o.vfx == 2)).toBe(false);
    expect(live()[0]).toBe(first);
  });
});

describe('màn đã dày vật thì hình trang trí thôi nở thêm', () => {
  it('đòn vẫn trúng và trừ máu như thường, chỉ không thêm đốm; vật của chiêu vẫn thêm được', () => {
    open({ wp: ['kiem', 'dao'] });
    dummies([[40, 0]]);
    const e = game.foes[0];
    game.fx = [];
    game.shots = [];
    burstFx(0, 0, 12, 'hoa');
    expect(game.fx.length, 'màn trống thì nở').toBeGreaterThan(0);
    game.fx = [];
    for (let i = 0; i < DAY_LON; i++) addFx({ l: 1 });
    const hp = e.hp;
    burstFx(0, 0, 60, 'hoa');
    pillarFx(0, 0, 'loi');
    hitFoe(e, 1, null, {});
    expect(e.hp).toBeLessThan(hp);
    expect(game.fx).toHaveLength(DAY_LON);
    addFx({ l: 1 });
    expect(game.fx).toHaveLength(DAY_LON + 1);
  });
});
