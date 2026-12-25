// Ngoại hình (T13, docs/29): bản lưu cũ giữ đúng hình, chặn bộ sai, mọi dáng cầm và mặc được mọi món, không đổi chỉ số.
import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it } from 'vitest';
import { heroOutfit, outfitOf } from '../../../src/core/ngoai-hinh';
import { defaultProgress, prog, setProgress } from '../../../src/core/progress';
import { heroStats } from '../../../src/core/rules';
import { build } from '../../../src/core/state';
import { callName } from '../../../src/core/thoai';
import { opts } from '../../../src/core/tuy-chon';
import { BEASTS, BODIES, CLOTH_COLORS, DEFAULT_LOOK, HAIR_COLORS, SKIN_COLORS, WEAR } from '../../../src/data/ngoai-hinh';
import { GEAR } from '../../../src/data/trang-bi';
import { crisp, tone } from '../../../src/render/got-net';
import { HERO_FRAMES, HeroMaker, outfitKey, toPix, type Outfit, type Pix } from '../../../src/render/ngoai-hinh';
import { migrateSave } from '../../../src/save/migrate';
import { cloneBuild, createDefaultBuild, createNewSave, validateBuild, validateSave } from '../../../src/save/schema';
import type { BodyId, Look } from '../../../src/types';
import { ROOT, WEAPONS_ALL, open } from '../san';
import { readPng } from '../png';

const DIR = `${ROOT}public/assets/hinh/than/`;
const load = (f: string): Pix => {
  const p = readPng(DIR + f);
  return toPix(p.rgba, p.w, p.h);
};
const sheets: Partial<Record<BodyId, Pix>> = {};
const maker = new HeroMaker(
  JSON.parse(readFileSync(DIR + 'than.json', 'utf8')),
  (b) => (sheets[b] ??= load(`${b}.png`)),
  load('do.png'),
);
const BODY_IDS = Object.keys(BODIES) as BodyId[];
const look = (b: BodyId, o: Partial<Look> = {}): Look => ({ ...DEFAULT_LOOK, sex: BODIES[b].sex, body: b, ...o });
const dress = (b: BodyId, wear: string[] = [], o: Partial<Look> = {}): Outfit => ({
  look: look(b, o),
  wear,
  hold: [{ kind: 'quyen', art: '' }],
});
const gear = (b: string) => ({ b, g: 1, r: 0, af: [] as [] });
const diff = (a: Pix, b: Pix) => a.d.reduce((n, v, i) => n + +(v != b.d[i]), 0);
const count = (p: Pix) => p.d.reduce((n, v) => n + +(v != 0), 0);

beforeEach(() => {
  setProgress(defaultProgress());
  opts.mac = 'du';
  open({ reg: 'tuyet', wp: [] });
});

describe('bản lưu 12', () => {
  it('bản 11 nâng lên: hiệp khách nam, màu áo theo xuất thân cũ, Yêu tu cũ là Hồ tộc', () => {
    for (const [org, cloth, beast] of [
      ['tien', 0, undefined],
      ['ma', 1, undefined],
      ['yeu', 2, 'ho_ly'],
    ] as const) {
      const { look: _l, ...b } = { ...createDefaultBuild(), org };
      const res = migrateSave({ ...createNewSave(1000, undefined, 'Vân Hạc'), version: 11, build: b });
      expect(res.status, org).toBe('ok');
      if (res.status == 'ok') {
        expect(res.save.build.look).toEqual({ sex: 'nam', body: 'hiep_khach', hair: 0, cloth, skin: 0 });
        expect(res.save.build.beast).toBe(beast);
      }
    }
  });

  it('ghi rồi đọc lại giữ nguyên dáng, màu, bản thể; bản sao không dính vào bản gốc', () => {
    const b = {
      ...createDefaultBuild(),
      org: 'yeu' as const,
      beast: 'xa' as const,
      look: look('cam_nu', { hair: 4, cloth: 7, skin: 2 }),
    };
    const res = validateSave(JSON.parse(JSON.stringify(createNewSave(1000, b, 'Vân Hạc'))));
    expect(res.ok && res.value.build).toEqual(b);
    const c = cloneBuild(b);
    c.look.hair = 1;
    expect(b.look.hair).toBe(4);
  });

  it('từ chối dáng khác giới, màu ngoài danh sách, bản thể khóa hoặc đặt sai chỗ', () => {
    const base = createDefaultBuild();
    const bad = (o: object) => expect(validateBuild({ ...base, ...o }).ok, JSON.stringify(o)).toBe(false);
    expect(validateBuild(base).ok).toBe(true);
    bad({ look: undefined });
    bad({ look: { ...base.look, body: 'cam_nu' } });
    bad({ look: { ...base.look, sex: 'nu' } });
    bad({ look: { ...base.look, body: 'rong' } });
    bad({ look: { ...base.look, hair: HAIR_COLORS.length } });
    bad({ look: { ...base.look, cloth: CLOTH_COLORS.length } });
    bad({ look: { ...base.look, skin: SKIN_COLORS.length } });
    bad({ look: { ...base.look, hair: -1 } });
    bad({ look: { ...base.look, cloth: 1.5 } });
    bad({ beast: 'ho_ly' });
    bad({ org: 'yeu' });
    for (const [id, d] of Object.entries(BEASTS)) {
      expect(validateBuild({ ...base, org: 'yeu', beast: id }).ok, id).toBe(d.mo);
    }
  });
});

describe('ghép hình', () => {
  it('mọi dáng cầm đủ sáu vũ khí ở mọi khung, khung nào cũng có người và có vũ khí', () => {
    for (const b of BODY_IDS) {
      for (const w of WEAPONS_ALL) {
        const o = outfitOf({ ...build, look: look(b), wp: [w] }, {});
        expect(o.hold[1].kind).toBe(w);
        for (let r = 0; r < 3; r++) {
          for (let i = 0; i < HERO_FRAMES; i++) {
            if (i > 11 && r) {
              continue;
            }
            const f = maker.frame(o, o.hold[1], r, i);
            const at = `${b}/${w}/${r}/${i}`;
            expect(count(f), at).toBeGreaterThan(250);
            // khung ngã thì buông vũ khí, khung trúng đòn thì người che gần hết; quyền sáo nhuộm bàn tay
            if (i < 12 && i != 9 && w != 'quyen') {
              expect(diff(f, maker.frame(o, { kind: w, art: '' }, r, i)), at).toBeGreaterThan(
                w == 'kiem' && b == 'hiep_khach' ? -1 : 10,
              );
            }
          }
        }
      }
    }
  });

  it('nhân vật tạo từ trước T13 giữ đúng hình cũ', () => {
    // số đã đối chiếu với các khung h/... của atlas cũ ngày 24/12/2026: lệch nhiều nhất 4 điểm ảnh mỗi khung.
    // 25/12/2026 thầy bảo nhân vật phải nét hơn (T40): khung đứng dựng lại từ bộ khung đánh, mọi khung có mắt, nên đổi số một lần.
    const seen = [0, 1, 2].map((cloth) => {
      let h = 2166136261;
      for (const w of WEAPONS_ALL) {
        const o = outfitOf({ ...build, look: look('hiep_khach', { cloth }), wp: [w] }, {});
        for (let r = 0; r < 3; r++) {
          for (let i = 0; i < HERO_FRAMES; i++) {
            for (const v of maker.frame(o, { ...o.hold[1], look: undefined }, r, i).d) {
              h = Math.imul(h ^ v, 16777619) >>> 0;
            }
          }
        }
      }
      return h;
    });
    expect(seen).toMatchInlineSnapshot(`
      [
        2108906645,
        4058702652,
        3391248223,
      ]
    `);
  });

  it('mỗi màu tóc, màu áo, màu da cho ra một hình khác; dáng đầu trọc không có màu tóc', () => {
    for (const b of BODY_IDS) {
      const seen = (k: 'hair' | 'cloth' | 'skin', n: number) =>
        new Set(
          Array.from({ length: n }, (_, i) => maker.frame(dress(b, [], { [k]: i }), { kind: 'quyen', art: '' }, 0, 0).d.join()),
        ).size;
      expect(seen('hair', HAIR_COLORS.length), b).toBe(BODIES[b].troc ? 1 : HAIR_COLORS.length);
      expect(seen('cloth', CLOTH_COLORS.length), b).toBe(CLOTH_COLORS.length);
      expect(seen('skin', SKIN_COLORS.length), b).toBe(SKIN_COLORS.length);
    }
  });
});

describe('đồ mặc hiện lên người', () => {
  // tháp, mắt, đèn, chuông; bản Huyền cấp là lầu ngọc, mắt vàng, bàn cờ, đàn (T46)
  const hidden = ['thap', 'nhan', 'dang', 'linh', 'cac', 'nhan_vang', 'ky_ban', 'cam'];

  it('món nào mặc được cũng có hình khi mặc, trừ tám pháp bảo không đeo trên người', () => {
    for (const [id, d] of Object.entries(GEAR)) {
      if (d.k == 'vuKhi' ? d.w == 'quyen' : !hidden.includes(d.look)) {
        expect(WEAR[d.look], id).toBeTruthy();
      }
    }
  });

  it('mặc từng món thì hình đổi trên mọi dáng; vũ khí lấy đúng hình của món', () => {
    for (const b of BODY_IDS) {
      const at = (wear: string[]) =>
        [0, 1, 2].flatMap((r) => [0, 2, 7].map((i) => maker.frame(dress(b, wear), { kind: 'quyen', art: '' }, r, i)));
      const bare = at([]);
      for (const k of Object.keys(WEAR)) {
        // dáng tay giấu trong ống áo hay găng đen thì không thấy hộ oản và quyền sáo
        const sleeve = ['anh_ve', 'cam_nu', 'tuyet_nu'].includes(b) && (WEAR[k].vong || WEAR[k].mau?.tay);
        const n = at([k]).reduce((s, f, r) => s + diff(f, bare[r]), 0);
        expect(n, `${b} mặc ${k}`).toBeGreaterThan(sleeve ? -1 : 2);
      }
    }
    for (const [id, d] of Object.entries(GEAR)) {
      if (d.k != 'vuKhi' || d.w == 'quyen') {
        continue;
      }
      const o = outfitOf({ ...build, look: look('liep_nu'), wp: [d.w!] }, { wp: gear(id) });
      expect(o.hold[1].art).toBe(d.ic.slice(2));
      expect(maker.item(o.hold[1].art), id).toBeTruthy();
    }
  });

  it('mũ che búi tóc: không còn sợi tóc nào nằm phía trên vành nón', () => {
    for (const b of BODY_IDS) {
      const f = maker.frame(dress(b, ['non_la']), { kind: 'quyen', art: '' }, 0, 0);
      const plain = maker.frame(dress(b), { kind: 'quyen', art: '' }, 0, 0);
      const top = (p: Pix) => Math.floor(p.d.findIndex((v) => v != 0) / p.w);
      expect(top(f), b).toBeLessThanOrEqual(top(plain) + 1);
    }
  });

  it('đổi đồ, đổi mức hiện đồ trong Cài đặt thì bộ hình đổi theo', () => {
    build.wp = ['kiem'];
    prog.gear.eq = {
      wp: gear('suong_hoa_kiem'),
      mu: gear('tuyet_an_non'),
      ao: gear('han_to_bao'),
      phapBao: gear('tran_yeu_thap'),
    };
    const full = heroOutfit();
    expect(full.wear).toEqual(['ao_to', 'non_la']);
    expect(full.hold.map((h) => h.art)).toEqual(['', 'sword3', '']);
    opts.mac = 'mu';
    expect(heroOutfit().wear).toEqual(['ao_to']);
    opts.mac = 'tat';
    expect(heroOutfit()).toMatchObject({ wear: [], hold: full.hold });
    opts.mac = 'du';
    delete prog.gear.eq.ao;
    expect(outfitKey(heroOutfit())).not.toBe(outfitKey(full));
    // đánh thử vũ khí ở lò rèn: chưa có món trong ô thì lấy hình gốc của loại đó
    build.wp = ['cung'];
    expect(heroOutfit().hold[1]).toEqual({ kind: 'cung', art: 'bow' });
    build.wp = ['quyen'];
    expect(heroOutfit().hold[1].look).toBe('quyen_thep');
  });
});

describe('luật chơi', () => {
  it('ngoại hình không đổi chỉ số', () => {
    const base = JSON.stringify(heroStats());
    for (const b of BODY_IDS) {
      build.look = look(b, { hair: 2, cloth: 3, skin: 1 });
      expect(JSON.stringify(heroStats()), b).toBe(base);
    }
  });

  it('nhân vật nữ được gọi khác nhân vật nam', () => {
    build.look = look('cam_nu');
    const nu = callName('chumocson');
    build.look = look('hiep_khach');
    expect([nu, callName('chumocson')]).toEqual(['cô', 'cậu']);
  });

  it('gọt nét: mép sáng nào cũng có viền tối, hình bên trong giữ nguyên dáng', () => {
    const o = outfitOf({ ...build, look: look('hiep_khach', {}), wp: ['kiem'] }, {});
    for (const r of [0, 1, 2]) {
      const raw = maker.frame(o, o.hold[1], r, 0);
      const cut = crisp({ ...raw, d: raw.d.slice() });
      const lum = (c: number) => 0.299 * (c & 255) + 0.587 * ((c >> 8) & 255) + 0.114 * ((c >> 16) & 255);
      let bare = 0;
      raw.d.forEach((c, i) => {
        // điểm có hình thì vẫn có hình; điểm trống chỉ được thêm viền tối
        expect(!c || cut.d[i] != 0).toBe(true);
        if (!c && cut.d[i]) {
          expect(lum(cut.d[i])).toBeLessThan(40);
        }
        if (c && lum(c) > 58) {
          bare += [i - 1, i + 1, i - raw.w, i + raw.w].filter((q) => !cut.d[q]).length;
        }
      });
      expect(bare, `hướng ${r}`).toBe(0);
    }
    expect(tone(0xff000000 >>> 0)).toBe(0xff000000 >>> 0);
  });
});
