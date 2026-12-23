// Quy chuẩn kiến trúc: docs/01-kien-truc.md
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOT } from '../san';

const walk = (d: string): string[] =>
  readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : [join(d, n)]));
const files = walk(join(ROOT, 'src'))
  .filter((f) => f.endsWith('.ts'))
  .map((f) => ({ name: relative(join(ROOT, 'src'), f).replaceAll('\\', '/'), text: readFileSync(f, 'utf8') }));
const imports = (t: string) => [...t.matchAll(/^import (?!type).*?from '([^']+)'/gm)].map((m) => m[1]);
const inside = (...dirs: string[]) => files.filter((f) => dirs.some((d) => f.name.startsWith(d + '/')));

describe('kiến trúc', () => {
  it('luật chơi không gọi giao diện, báo qua core/events', () => {
    for (const f of inside('core', 'combat', 'skills'))
      for (const i of imports(f.text)) expect(i, f.name).not.toMatch(/\/ui(\/|$)/);
  });

  it('luật chơi không import lớp lưu (save/)', () => {
    for (const f of inside('core', 'combat', 'skills'))
      for (const i of [...f.text.matchAll(/^import .*?from '([^']+)'/gm)].map((m) => m[1]))
        expect(i, f.name).not.toMatch(/\/save(\/|$)/);
  });

  it('luật chơi không import lớp mạng (net/)', () => {
    for (const f of inside('core', 'combat', 'skills'))
      for (const i of [...f.text.matchAll(/^import .*?from '([^']+)'/gm)].map((m) => m[1]))
        expect(i, f.name).not.toMatch(/\/net(\/|$)/);
  });

  it('chỉ main.ts và render/scene.ts được dùng phaser', () => {
    const users = files.filter((f) => imports(f.text).includes('phaser')).map((f) => f.name);
    expect(users.sort()).toEqual(['main.ts', 'render/scene.ts']);
  });

  it('data/ chỉ chứa dữ liệu, chỉ được import nội bộ từ data/', () => {
    for (const f of inside('data')) {
      for (const spec of imports(f.text)) {
        const resolved = join(dirname(f.name), spec).replaceAll('\\', '/');
        expect(spec.startsWith('.') && resolved.startsWith('data/'), `${f.name} import ${spec}`).toBe(true);
      }
      expect(f.text, f.name).not.toMatch(/=>|function /);
    }
  });

  it('luật chơi chỉ lấy ngẫu nhiên qua rand() để mô phỏng lặp lại được', () => {
    for (const f of inside('core', 'combat', 'skills'))
      if (f.name != 'core/math.ts') expect(f.text, f.name).not.toContain('Math.random');
  });

  it('luật chơi không đọc đồng hồ máy', () => {
    for (const f of inside('core', 'combat', 'skills'))
      expect(f.text, f.name).not.toMatch(/Date\.now|performance\.now|setTimeout|setInterval/);
  });

  it('mỗi file dưới 750 dòng và mở đầu bằng lời mô tả', () => {
    for (const f of files) {
      expect(f.text.split('\n').length, f.name).toBeLessThan(750);
      expect(f.text.trimStart().slice(0, 2), f.name).toBe('//');
    }
  });
});
