// Lớp vẽ thuần dữ liệu cho 14 hào quang và trận pháp ngoại trang (T63, docs/69). Không đụng DOM hay Phaser.
import type { NtLenh } from './nt-lop';

const TAU = Math.PI * 2;

export function addHao(push: (c: NtLenh) => void, id: string, T: number, shZ: number, thienMul: number, gon: boolean): void {
  const datA = (base: number) => Math.min(0.55, base * thienMul);

  if (id === 'hao_bat_quai') {
    push({ hinh: 'h_bq_ngoai', x: 0, y: 0, z: 0, sx: 1.04, sy: 0.52, xoay: T * 0.42, mo: datA(0.46), sang: false, sau: 'dat' });
    push({ hinh: 'h_bq_ngoai_g', x: 0, y: 0, z: 0, sx: 1.04, sy: 0.52, xoay: T * 0.42, mo: datA(0.42), sang: true, sau: 'dat' });
    push({ hinh: 'h_bq_trong', x: 0, y: 0, z: 0, sx: 1.04, sy: 0.52, xoay: -T * 0.72, mo: datA(0.48), sang: false, sau: 'dat' });
    push({ hinh: 'h_bq_trong_g', x: 0, y: 0, z: 0, sx: 1.04, sy: 0.52, xoay: -T * 0.72, mo: datA(0.38), sang: true, sau: 'dat' });
    return;
  }

  if (id === 'hao_song_long') {
    // Hai rồng (vàng và lam) uốn xoắn 3D liền mạch trọn quanh người, có đầu, sừng, râu, 9 đốt thân nối khít và đuôi
    const segs = gon ? 7 : 10;
    for (let d = 0; d < 2; d++) {
      const tag = d === 0 ? 'v' : 'l';
      const baseA = T * 1.45 + d * Math.PI;
      for (let i = segs; i >= 0; i--) {
        const a = baseA - i * 0.19;
        const rx = 42 + Math.sin(a * 2 + d) * 3;
        const x = Math.cos(a) * rx;
        const sinA = Math.sin(a);
        const y = sinA * 15;
        const z = 14 + ((d === 0 ? 1 : -1) * Math.sin(a + 0.5) * 15 + 15) + Math.cos(a * 2) * 2.5;
        const sau = sinA < 0;
        const mo = sau ? 0.88 : 1;
        const taper = i === 0 ? 1.06 : i === segs ? 0.92 : 1.02 - (i / segs) * 0.22;
        const sc = (sau ? 0.9 : 1.04) * taper;
        const hinh = i === 0 ? `h_rl_${tag}_dau` : i === segs ? `h_rl_${tag}_duoi` : `h_rl_${tag}_than`;
        const vx = -Math.sin(a) * rx;
        const vz = (d === 0 ? 1 : -1) * Math.cos(a + 0.5) * 15;
        const fx = vx < 0;
        const tilt = Math.atan2(-vz * 0.72, Math.abs(vx) + 10) * (fx ? -1 : 1);
        push({ hinh, x, y, z, sx: sc, sy: sc, xoay: tilt, mo, sang: false, sau, fx });
        if (i === 0 && !gon) {
          push({ hinh: hinh + '_g', x, y, z, sx: sc, sy: sc, xoay: tilt, mo: 0.45, sang: true, sau, fx });
        }
      }
    }
    return;
  }

  if (id === 'hao_phap_luan') {
    const z = shZ + 6 + Math.sin(T * 1.6) * 1.5;
    push({ hinh: 'h_pl_ngoai', x: 0, y: -2, z, sx: 1.04, sy: 1.04, xoay: T * 0.45, mo: 0.9, sang: false, sau: true });
    push({ hinh: 'h_pl_ngoai_g', x: 0, y: -2, z, sx: 1.06, sy: 1.06, xoay: T * 0.45, mo: 0.62, sang: true, sau: true });
    push({ hinh: 'h_pl_trong', x: 0, y: -2, z, sx: 1.02, sy: 1.02, xoay: -T * 0.85, mo: 0.94, sang: false, sau: true });
    push({ hinh: 'h_pl_trong_g', x: 0, y: -2, z, sx: 1.04, sy: 1.04, xoay: -T * 0.85, mo: 0.58, sang: true, sau: true });
    return;
  }

  if (id === 'hao_van_kiem') {
    const z0 = shZ + 6;
    push({ hinh: 'h_vk_vong', x: 0, y: -2, z: z0, sx: 1.05, sy: 1.05, xoay: -T * 0.35, mo: 0.55, sang: false, sau: true });
    push({ hinh: 'h_vk_vong_g', x: 0, y: -2, z: z0, sx: 1.05, sy: 1.05, xoay: -T * 0.35, mo: 0.52, sang: true, sau: true });
    const count = gon ? 8 : 12;
    const R = 36;
    for (let i = 0; i < count; i++) {
      const a = T * 0.55 + (i * TAU) / count;
      const x = Math.cos(a) * R;
      const z = z0 + Math.sin(a) * R;
      push({ hinh: 'h_vk_kiem', x, y: -2, z, sx: 0.92, sy: 0.92, xoay: a + Math.PI / 2, mo: 0.94, sang: false, sau: true });
    }
    return;
  }

  if (id === 'hao_hong_lien') {
    const pulse = 1 + Math.sin(T * 2.4) * 0.03;
    push({
      hinh: 'h_hl_ngoai',
      x: 0,
      y: 0,
      z: 0,
      sx: 1.08 * pulse,
      sy: 0.54 * pulse,
      xoay: T * 0.32,
      mo: datA(0.5),
      sang: false,
      sau: 'dat',
    });
    push({
      hinh: 'h_hl_ngoai_g',
      x: 0,
      y: 0,
      z: 0,
      sx: 1.1 * pulse,
      sy: 0.55 * pulse,
      xoay: T * 0.32,
      mo: datA(0.46),
      sang: true,
      sau: 'dat',
    });
    push({ hinh: 'h_hl_trong', x: 0, y: 0, z: 0, sx: 1.06, sy: 0.53, xoay: -T * 0.58, mo: datA(0.52), sang: false, sau: 'dat' });
    push({ hinh: 'h_hl_trong_g', x: 0, y: 0, z: 0, sx: 1.08, sy: 0.54, xoay: -T * 0.58, mo: datA(0.45), sang: true, sau: 'dat' });
    if (!gon) {
      for (let i = 0; i < 6; i++) {
        const a = T * 0.5 + (i * TAU) / 6;
        const flick = 0.72 + 0.28 * Math.sin(T * 7 + i * 2.1);
        push({
          hinh: 'h_hl_lua',
          x: Math.cos(a) * 44,
          y: Math.sin(a) * 21,
          z: 2 + Math.sin(T * 4 + i) * 2,
          sx: 0.75 * flick,
          sy: 0.85 * flick,
          xoay: Math.sin(T * 5 + i) * 0.14,
          mo: 0.78,
          sang: true,
          sau: Math.sin(a) < 0,
        });
      }
    }
    return;
  }

  if (id === 'hao_tinh_ha') {
    push({ hinh: 'h_th_vong', x: 0, y: 0, z: 0, sx: 1.1, sy: 0.54, xoay: T * 0.45, mo: datA(0.48), sang: false, sau: 'dat' });
    push({ hinh: 'h_th_vong_g', x: 0, y: 0, z: 0, sx: 1.12, sy: 0.55, xoay: T * 0.45, mo: datA(0.45), sang: true, sau: 'dat' });
    push({
      hinh: 'h_th_vong_g',
      x: 0,
      y: -2,
      z: shZ + 2,
      sx: 0.92,
      sy: 0.42,
      xoay: -0.35 + T * 0.3,
      mo: 0.52,
      sang: true,
      sau: true,
    });
    const stars = gon ? 4 : 8;
    for (let i = 0; i < stars; i++) {
      const a = T * 1.15 + (i * TAU) / stars;
      const x = Math.cos(a) * 40;
      const sinA = Math.sin(a);
      const z = 14 + Math.sin(a + 0.6) * 22 + shZ * 0.4;
      const sc = 0.55 + 0.3 * Math.sin(T * 4 + i * 1.9);
      push({
        hinh: 'h_th_sao',
        x,
        y: sinA * 12,
        z,
        sx: sc,
        sy: sc,
        xoay: T + i,
        mo: sinA < 0 ? 0.65 : 0.95,
        sang: true,
        sau: sinA < 0,
      });
    }
    return;
  }

  if (id === 'hao_loi_vong') {
    const f = Math.floor(T * 10) % 2;
    push({ hinh: `h_lv_${f}`, x: 0, y: 0, z: 0, sx: 1.06, sy: 0.53, xoay: T * 0.5, mo: datA(0.48), sang: false, sau: 'dat' });
    push({ hinh: `h_lv_${f}_g`, x: 0, y: 0, z: 0, sx: 1.08, sy: 0.54, xoay: T * 0.5, mo: datA(0.48), sang: true, sau: 'dat' });
    push({
      hinh: `h_lv_${1 - f}_g`,
      x: 0,
      y: -1,
      z: shZ - 4,
      sx: 0.78,
      sy: 0.36,
      xoay: -T * 0.85,
      mo: 0.42,
      sang: true,
      sau: true,
    });
    return;
  }

  if (id === 'hao_huyet_nguyet') {
    const z = shZ + 14 + Math.sin(T * 1.1) * 1.5;
    push({ hinh: 'h_hn_trang', x: 0, y: -3, z, sx: 1.06, sy: 1.06, xoay: 0, mo: 0.92, sang: false, sau: true });
    push({ hinh: 'h_hn_trang_g', x: 0, y: -3, z, sx: 1.12, sy: 1.12, xoay: 0, mo: 0.58, sang: true, sau: true });
    const bats = gon ? 2 : 5;
    for (let i = 0; i < bats; i++) {
      const a = T * (1.2 + i * 0.14) + i * 1.4;
      const x = Math.cos(a) * (30 + (i % 2) * 12);
      const bz = z + Math.sin(a * 1.3 + i) * 16;
      const flap = Math.floor(T * 9 + i * 2) % 2;
      push({
        hinh: `h_doi_${flap}`,
        x,
        y: -2,
        z: bz,
        sx: 0.82,
        sy: 0.82,
        xoay: 0,
        mo: 0.92,
        sang: false,
        sau: i < 3,
        fx: Math.sin(a) > 0,
      });
    }
    return;
  }

  // ===== 6 hào quang cũ vẽ lại to và sáng =====
  if (id === 'hao_kiem_anh') {
    const n = gon ? 4 : 6;
    for (let i = 0; i < n; i++) {
      const a = T * 1.45 + (i * TAU) / n;
      const x = Math.cos(a) * 34;
      const sinA = Math.sin(a);
      const y = sinA * 14;
      const z = 24 + Math.sin(T * 2.2 + i) * 4;
      const sau = sinA < 0;
      const tilt = Math.cos(a) * 0.35;
      push({
        hinh: 'h_ka_vet',
        x: x - Math.sin(a) * 6,
        y,
        z,
        sx: 0.9,
        sy: 0.9,
        xoay: Math.atan2(Math.cos(a) * 0.3, -Math.sin(a)),
        mo: 0.58,
        sang: true,
        sau,
      });
      push({ hinh: 'h_ka_kiem', x, y, z, sx: 1.05, sy: 1.05, xoay: tilt, mo: sau ? 0.74 : 1, sang: false, sau });
      if (!gon) {
        push({ hinh: 'h_ka_kiem_g', x, y, z, sx: 1.05, sy: 1.05, xoay: tilt, mo: 0.55, sang: true, sau });
      }
    }
    return;
  }

  if (id === 'hao_dai_sen') {
    const k = 1 + Math.sin(T * 2.1) * 0.035;
    push({
      hinh: 'h_ds_ngoai',
      x: 0,
      y: 0,
      z: 0,
      sx: 1.06 * k,
      sy: 0.53 * k,
      xoay: T * 0.28,
      mo: datA(0.48),
      sang: false,
      sau: 'dat',
    });
    push({
      hinh: 'h_ds_ngoai_g',
      x: 0,
      y: 0,
      z: 0,
      sx: 1.08 * k,
      sy: 0.54 * k,
      xoay: T * 0.28,
      mo: datA(0.45),
      sang: true,
      sau: 'dat',
    });
    push({ hinh: 'h_ds_trong', x: 0, y: 0, z: 0, sx: 1.05, sy: 0.52, xoay: -T * 0.52, mo: datA(0.5), sang: false, sau: 'dat' });
    push({ hinh: 'h_ds_trong_g', x: 0, y: 0, z: 0, sx: 1.07, sy: 0.53, xoay: -T * 0.52, mo: datA(0.42), sang: true, sau: 'dat' });
    return;
  }

  if (id === 'hao_tuyet_vu') {
    push({ hinh: 'h_tv_vong', x: 0, y: 0, z: 0, sx: 1.05, sy: 0.52, xoay: T * 0.75, mo: datA(0.42), sang: false, sau: 'dat' });
    push({ hinh: 'h_tv_vong_g', x: 0, y: 0, z: 0, sx: 1.06, sy: 0.53, xoay: T * 0.75, mo: datA(0.44), sang: true, sau: 'dat' });
    const n = gon ? 4 : 6;
    for (let i = 0; i < n; i++) {
      const a = T * 0.8 + (i * TAU) / n;
      const sinA = Math.sin(a);
      const z = 12 + i * 6 + Math.sin(T * 1.6 + i * 2) * 4;
      push({
        hinh: 'h_tv_bong',
        x: Math.cos(a) * 34,
        y: sinA * 14,
        z,
        sx: 0.95,
        sy: 0.95,
        xoay: T * 0.9 + i,
        mo: sinA < 0 ? 0.72 : 0.96,
        sang: false,
        sau: sinA < 0,
      });
      if (!gon) {
        push({
          hinh: 'h_tv_bong_g',
          x: Math.cos(a) * 34,
          y: sinA * 14,
          z,
          sx: 1,
          sy: 1,
          xoay: T * 0.9 + i,
          mo: 0.5,
          sang: true,
          sau: sinA < 0,
        });
      }
    }
    return;
  }

  if (id === 'hao_lua_xanh') {
    push({ hinh: 'h_lx_vong_g', x: 0, y: 0, z: 0, sx: 1.02, sy: 0.51, xoay: T * 0.4, mo: datA(0.42), sang: true, sau: 'dat' });
    for (let i = 0; i < 4; i++) {
      const a = T * 0.95 + (i * TAU) / 4;
      const sinA = Math.sin(a);
      const f = Math.floor(T * 9 + i) % 3;
      const z = 24 + Math.sin(T * 2.2 + i * 1.7) * 5;
      push({
        hinh: `h_lx_${f}`,
        x: Math.cos(a) * 34,
        y: sinA * 14,
        z,
        sx: 1.05,
        sy: 1.05,
        xoay: 0,
        mo: sinA < 0 ? 0.78 : 1,
        sang: false,
        sau: sinA < 0,
      });
      if (!gon) {
        push({
          hinh: `h_lx_${f}_g`,
          x: Math.cos(a) * 34,
          y: sinA * 14,
          z,
          sx: 1.12,
          sy: 1.12,
          xoay: 0,
          mo: 0.68,
          sang: true,
          sau: sinA < 0,
        });
      }
    }
    return;
  }

  if (id === 'hao_vong_sao') {
    push({ hinh: 'h_vs_vong_g', x: 0, y: 0, z: shZ - 2, sx: 1.05, sy: 0.5, xoay: 0.3, mo: 0.5, sang: true, sau: true });
    const n = gon ? 5 : 9;
    for (let i = 0; i < n; i++) {
      const a = -T * 1.15 + (i * TAU) / n;
      const sinA = Math.sin(a);
      const z = 22 + Math.sin(a + 0.6) * 16;
      const sc = 0.75 + 0.25 * Math.sin(T * 4 + i);
      push({
        hinh: 'h_vs_sao',
        x: Math.cos(a) * 36,
        y: sinA * 14,
        z,
        sx: sc,
        sy: sc,
        xoay: i + T,
        mo: sinA < 0 ? 0.72 : 1,
        sang: false,
        sau: sinA < 0,
      });
      if (!gon && i % 2 === 0) {
        push({
          hinh: 'h_vs_sao_g',
          x: Math.cos(a) * 36,
          y: sinA * 14,
          z,
          sx: sc * 1.1,
          sy: sc * 1.1,
          xoay: i + T,
          mo: 0.58,
          sang: true,
          sau: sinA < 0,
        });
      }
    }
    return;
  }

  if (id === 'hao_trang_long') {
    const z = shZ + 14 + Math.sin(T * 1.3) * 2;
    push({ hinh: 'h_tl_trang', x: 0, y: -3, z, sx: 1.05, sy: 1.05, xoay: 0, mo: 0.94, sang: false, sau: true });
    push({ hinh: 'h_tl_trang_g', x: 0, y: -3, z, sx: 1.14, sy: 1.14, xoay: 0, mo: 0.58, sang: true, sau: true });
    const n = gon ? 2 : 4;
    for (let i = 0; i < n; i++) {
      const a = T * 0.9 + (i * TAU) / n;
      push({
        hinh: 'p_sao',
        x: Math.cos(a) * 29,
        y: -2,
        z: z + Math.sin(a) * 18,
        sx: 0.85,
        sy: 0.85,
        xoay: a,
        mo: 0.55 + 0.35 * Math.sin(T * 3.2 + i * 2),
        sang: true,
        mau: '#e6dcff',
        sau: true,
      });
    }
  }
}
