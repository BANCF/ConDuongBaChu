// Bài kiểm luật cho lớp hiệu ứng chiêu thức nét cao (T64): ánh xạ VFX_ANIM, bảng màu 8 hệ, tọa độ, fallback và tách biệt rand().
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { VFX_ANIM } from '../../../src/assets';
import { ringFx } from '../../../src/combat/fx';
import { playVfx, setFxLite } from '../../../src/combat/vfx';
import { game } from '../../../src/core/state';
import { ELEMENTS } from '../../../src/data/elements';
import {
  BANG_MAU_HE,
  BoDieuChinhChatLuong,
  HU_ANH_CUA_HE,
  VFX_MAP,
  bienTheTuHe,
  laGpuPhanMem,
  layMau,
  net,
  tinhCoDem,
  worldLenToPx,
  worldToScreenPx,
  type KhungNhin,
} from '../../../src/render/net';
import { PAD_X, PAD_Y, UNIT, gfx, toPxX, toPxY } from '../../../src/render/view';
import type { ElementId } from '../../../src/types';
import { ELEMENTS_ALL, open, ROOT } from '../san';

function walkTs(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      out.push(...walkTs(full));
    } else if (name.endsWith('.ts')) {
      out.push(full);
    }
  }
  return out;
}

describe('lớp hiệu ứng nét cao (T64)', () => {
  it('mọi tên trong VFX_ANIM đều có ánh xạ sang phần tử nét cao', () => {
    const names = Object.keys(VFX_ANIM);
    expect(names.length).toBeGreaterThan(25);
    for (const n of names) {
      expect(VFX_MAP[n], `thiếu ánh xạ VFX_MAP cho ${n}`).toBeDefined();
    }
  });

  it('đủ mọi linh căn trong ELEMENTS có bảng ba màu, biến thể và hư ảnh', () => {
    const ids = Object.keys(ELEMENTS) as ElementId[];
    expect(ids).toEqual(expect.arrayContaining(ELEMENTS_ALL));
    for (const el of ids) {
      const pal = BANG_MAU_HE[el];
      expect(pal, el).toBeDefined();
      expect(pal.loi).toHaveLength(3);
      expect(pal.sang).toHaveLength(3);
      expect(pal.dam).toHaveLength(3);
      expect(layMau(el)).toEqual(pal);
      expect(bienTheTuHe(el)).toBeGreaterThan(0);
      expect(HU_ANH_CUA_HE[el]).toBeGreaterThanOrEqual(0);
      expect(HU_ANH_CUA_HE[el]).toBeLessThanOrEqual(8);
    }
  });

  it('đổi tọa độ thế giới sang điểm ảnh khớp với view.ts ở nhiều zoom, dpr và rung màn', () => {
    const cases = [
      { zoom: 1, dpr: 1, camX: 120, camY: 85, wx: 360, wy: 280, z: 0 },
      { zoom: 2, dpr: 1.5, camX: 213.5, camY: 147.25, wx: 512.4, wy: 198.6, z: 18 },
      { zoom: 3, dpr: 2, camX: -14, camY: 44, wx: 100, wy: 400, z: 32 },
      { zoom: 4, dpr: 3, camX: 412, camY: 311, wx: 640, wy: 510, z: 12 },
    ];
    for (const c of cases) {
      const vp: KhungNhin = {
        padX: PAD_X,
        padY: PAD_Y,
        unit: UNIT,
        camX: c.camX,
        camY: c.camY,
        zoom: c.zoom,
        dpr: c.dpr,
        screenW: Math.round(1600 * c.dpr),
        screenH: Math.round(900 * c.dpr),
      };
      const got = worldToScreenPx(c.wx, c.wy, c.z, vp);
      const expX = (toPxX(c.wx) - c.camX) * c.zoom;
      const expY = (toPxY(c.wy) - c.z - c.camY) * c.zoom;
      expect(got.x).toBeCloseTo(expX, 6);
      expect(got.y).toBeCloseTo(expY, 6);
      expect(worldLenToPx(40, vp)).toBeCloseTo(40 * UNIT * c.zoom, 6);
    }
  });

  it('cỡ khung đệm kẹp trong 1920x1080 và tự hạ chất lượng 1 -> 0.75 -> 0.5 khi chậm', () => {
    expect(tinhCoDem(1280, 720, 1, 1)).toEqual({ w: 1280, h: 720 });
    expect(tinhCoDem(1600, 900, 2, 1)).toEqual({ w: 1920, h: 1080 });
    expect(tinhCoDem(1920, 1080, 2, 0.75)).toEqual({ w: 1440, h: 810 });
    expect(tinhCoDem(1920, 1080, 2, 0.5)).toEqual({ w: 960, h: 540 });

    const scaler = new BoDieuChinhChatLuong();
    expect(scaler.scale).toBe(1);
    for (let i = 0; i < 80; i++) {
      scaler.ghiNhan(32);
    }
    expect(scaler.scale).toBe(0.75);
    for (let i = 0; i < 80; i++) {
      scaler.ghiNhan(32);
    }
    expect(scaler.scale).toBe(0.5);
  });

  it('hết chậm thì nâng lại độ nét từng bậc; vừa nâng đã chậm lại thì lần sau chờ lâu hơn', () => {
    const scaler = new BoDieuChinhChatLuong();
    const chay = (ms: number, giay: number) => {
      for (let t = 0; t < giay * 1000; t += ms) scaler.ghiNhan(ms);
    };
    const toiNet = () => {
      let t = 0;
      while (scaler.scale < 1 && t < 200000) {
        scaler.ghiNhan(16.7);
        t += 16.7;
      }
      return t;
    };
    chay(32, 2.5);
    expect(scaler.scale).toBe(0.75);
    const lan1 = toiNet();
    expect(scaler.scale).toBe(1);
    chay(32, 2.5);
    expect(scaler.scale).toBe(0.75);
    const lan2 = toiNet();
    expect(scaler.scale).toBe(1);
    expect(lan2).toBeGreaterThan(lan1 * 1.5);
    // máy chậm đều thì ở nguyên bậc thấp
    chay(32, 5);
    expect(scaler.scale).toBe(0.5);
    chay(22, 60);
    expect(scaler.scale).toBe(0.5);
  });

  it('nhận diện đúng GPU phần mềm để tự tắt', () => {
    expect(laGpuPhanMem('ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device))')).toBe(true);
    expect(laGpuPhanMem('llvmpipe (LLVM 15.0.7, 256 bits)')).toBe(true);
    expect(laGpuPhanMem('Microsoft Basic Render Driver')).toBe(true);
    expect(laGpuPhanMem('ANGLE (NVIDIA, NVIDIA GeForce RTX 4060 Direct3D11)')).toBe(false);
    expect(laGpuPhanMem('ANGLE (Intel, Intel(R) Iris(R) Xe Graphics Direct3D11)')).toBe(false);
  });

  it('khi tắt lớp nét cao hoặc bật Gọn thì đường vẽ cũ vẫn được gọi', () => {
    open({}, 'fight');
    net.datTatThuCong(true);
    setFxLite(true);
    try {
      expect(net.bat()).toBe(false);
      const spyRing = vi.spyOn(gfx, 'ring').mockImplementation(() => undefined);
      ringFx(100, 120, 40, '#ff7a1e', 0.35, 1);
      const fx = game.fx[game.fx.length - 1];
      fx.t = 0.05;
      fx.draw?.();
      expect(spyRing).toHaveBeenCalled();
      spyRing.mockRestore();

      const vfxObj = playVfx('no_hoa', 100, 100, { el: 'hoa' });
      expect(vfxObj).toBeTruthy();
    } finally {
      setFxLite(false);
      net.datTatThuCong(false);
    }
  });

  it('lớp vẽ nét cao không gọi rand() của luật chơi, không import phaser, và core không phụ thuộc render/net', () => {
    const netFiles = walkTs(join(ROOT, 'src', 'render', 'net'));
    expect(netFiles.length).toBeGreaterThanOrEqual(6);
    for (const f of netFiles) {
      const text = readFileSync(f, 'utf8');
      const code = text.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
      expect(code, f).not.toMatch(/\bfrom\s+['"]phaser['"]/);
      expect(code, f).not.toMatch(/core\/math/);
      expect(code, f).not.toMatch(/\brand\s*\(/);
      expect(text.split('\n').length, f).toBeLessThan(700);
      expect(text.trimStart().slice(0, 2), f).toBe('//');
    }

    const coreFiles = walkTs(join(ROOT, 'src', 'core'));
    for (const f of coreFiles) {
      const text = readFileSync(f, 'utf8');
      expect(text, f).not.toMatch(/render\/net/);
    }
  });
});
