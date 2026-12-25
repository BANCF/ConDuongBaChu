// Lớp vẽ thuần dữ liệu cho 14 hào quang, đài sen 3D, rồng atlas ro/... và trận pháp phẳng xoay trước ép dẹt (T63 vòng 2, docs/69).
import type { NtLenh } from './nt-lop';

const TAU = Math.PI * 2;

/** Chỉ số khung của trận xoay-ép-dẹt (đối xứng sym lần, bước 3 độ), luôn vẽ với xoay = 0 */
function flatFrame(ang: number, sym: number, stepDeg = 3): number {
  const frames = Math.max(1, Math.round(360 / sym / stepDeg));
  const period = TAU / sym;
  const wrapped = ((ang % period) + period) % period;
  return Math.floor((wrapped / period) * frames) % frames;
}

/** Vị trí trên đường xoắn 3D quanh người cho Song Long Hộ Thể (pixel gốc từ chân): phía trước lượn thấp không che mặt, phía sau vươn cao qua vai và đầu */
function dragonSpot(d: number, zAng: number): { x: number; y: number; z: number; front: boolean } {
  const rx = 42 + Math.sin(zAng * 2 + d) * 3;
  const x = Math.cos(zAng) * rx;
  const sinA = Math.sin(zAng);
  const y = sinA * 15;
  // sinA > 0 (trước mặt): hạ thấp ngang hông/đầu gối (z ~ 10..17); sinA <= 0 (sau lưng): vươn cao (z ~ 38..52)
  const z = 29 - sinA * 17 + Math.sin(zAng * 2 + d * 2.2) * 5;
  return { x, y, z, front: sinA > 0 };
}

export function addHao(push: (c: NtLenh) => void, id: string, T: number, shZ: number, thienMul: number, gon: boolean): void {
  const datA = (base: number) => Math.min(0.55, base * thienMul);

  // 1. Bát Quái Trận Đồ: xoay trước ép dẹt, hai vòng xoay ngược, xoay luôn = 0
  if (id === 'hao_bat_quai') {
    const f1 = flatFrame(T * 0.45, 1);
    const f2 = flatFrame(-T * 0.72, 1);
    push({ hinh: `fs_bq_ngoai_${f1}`, x: 0, y: 0, z: 0, sx: 1.04, sy: 1.04, xoay: 0, mo: datA(0.48), sang: false, sau: 'dat' });
    push({ hinh: `fs_bq_ngoai_${f1}_g`, x: 0, y: 0, z: 0, sx: 1.04, sy: 1.04, xoay: 0, mo: datA(0.38), sang: true, sau: 'dat' });
    push({ hinh: `fs_bq_trong_${f2}`, x: 0, y: 0, z: 0, sx: 1.04, sy: 1.04, xoay: 0, mo: datA(0.5), sang: false, sau: 'dat' });
    push({ hinh: `fs_bq_trong_${f2}_g`, x: 0, y: 0, z: 0, sx: 1.04, sy: 1.04, xoay: 0, mo: datA(0.36), sang: true, sau: 'dat' });
    return;
  }

  // 5. Song Long Hộ Thể: dùng thẳng bộ rồng atlas ro/kim/... và ro/thuy/... ghép khít như aura.ts, thu vừa cỡ nhân vật, lượn thấp phía trước không che mặt
  if (id === 'hao_song_long') {
    const joints = gon ? 8 : 18; // 19 đốt + 2 chân mỗi con cho mình (42 lệnh <= 60), 9 đốt mỗi con cho đồng đạo (18 lệnh <= 24)
    const GAP = 3.8;
    const BASE_SC = 0.64;
    for (let d = 0; d < 2; d++) {
      const el = d === 0 ? 'kim' : 'thuy';
      const u0 = T * 1.45 + d * Math.PI;
      let z = u0 + 0.1 * Math.sin(2 * u0);
      const spots: { x: number; y: number; z: number; front: boolean }[] = [];
      for (let j = 0; j <= joints; j++) {
        const s = dragonSpot(d, z);
        spots.push(s);
        const q = dragonSpot(d, z - 0.05);
        const step = Math.max(0.8, Math.hypot(q.x - s.x, q.y - q.z - (s.y - s.z)));
        z -= (0.05 * GAP) / step;
      }
      const put = (f: string, j: number, sc: number, aMul = 1) => {
        const s = spots[j];
        const next = spots[Math.max(0, j - 1)];
        const back = spots[Math.min(joints, j + 1)];
        const r = Math.atan2(next.y - next.z - (back.y - back.z), next.x - back.x);
        const left = Math.cos(r) < 0;
        push({
          hinh: f,
          x: s.x,
          y: s.y,
          z: s.z,
          sx: sc * BASE_SC,
          sy: sc * BASE_SC,
          xoay: left ? r + Math.PI : r,
          mo: (s.front ? 0.92 : 0.98) * aMul,
          sang: false,
          sau: !s.front,
          fx: left,
        });
      };
      // vẽ từ đuôi lên đầu để đầu đè lên cổ và thân chồng khít tự nhiên
      put(`ro/${el}/duoi`, joints, 0.96, 0.94);
      for (let j = joints - 1; j > 0; j--) {
        const u = j / joints;
        const size = u > 0.84 ? 3 : u > 0.62 ? 2 : u > 0.34 || j < 3 ? 1 : 0;
        const s = spots[j];
        const pPrev = spots[j - 1];
        const steep = Math.abs(s.x - pPrev.x) < Math.abs(s.y - s.z - (pPrev.y - pPrev.z)) * 0.75;
        put(`ro/${el}/${steep ? 'lung' : 'than'}${size}`, j, 1);
        if (!gon && (j === Math.round(joints * 0.26) || j === Math.round(joints * 0.6))) {
          put(`ro/${el}/chan`, j, 0.94);
        }
      }
      const mouth = Math.sin(T * 2.6 + d * 2) > 0.65 ? 1 : 0;
      put(`ro/${el}/dau${mouth}`, 0, 1.04, 1);
    }
    return;
  }

  // 3. Kim Quang Pháp Luân (đứng thẳng sau vai nên xoay 2D bình thường)
  if (id === 'hao_phap_luan') {
    const z = shZ + 6 + Math.sin(T * 1.6) * 1.5;
    push({ hinh: 'h_pl_ngoai', x: 0, y: -2, z, sx: 1.04, sy: 1.04, xoay: T * 0.45, mo: 0.9, sang: false, sau: true });
    push({ hinh: 'h_pl_ngoai_g', x: 0, y: -2, z, sx: 1.05, sy: 1.05, xoay: T * 0.45, mo: 0.42, sang: true, sau: true });
    push({ hinh: 'h_pl_trong', x: 0, y: -2, z, sx: 1.02, sy: 1.02, xoay: -T * 0.85, mo: 0.94, sang: false, sau: true });
    push({ hinh: 'h_pl_trong_g', x: 0, y: -2, z, sx: 1.03, sy: 1.03, xoay: -T * 0.85, mo: 0.4, sang: true, sau: true });
    return;
  }

  // 4. Kiếm Luân Quy Nhất: 12 thanh kiếm thật mũi chỉ RA NGOÀI (xoay = PI/2 - a)
  if (id === 'hao_van_kiem') {
    const z0 = shZ + 6;
    push({ hinh: 'h_vk_vong', x: 0, y: -2, z: z0, sx: 1.05, sy: 1.05, xoay: -T * 0.35, mo: 0.55, sang: false, sau: true });
    push({ hinh: 'h_vk_vong_g', x: 0, y: -2, z: z0, sx: 1.05, sy: 1.05, xoay: -T * 0.35, mo: 0.38, sang: true, sau: true });
    const count = gon ? 8 : 12;
    const R = 36;
    for (let i = 0; i < count; i++) {
      const a = T * 0.52 + (i * TAU) / count;
      const x = Math.cos(a) * R;
      const z = z0 + Math.sin(a) * R;
      // vector ra ngoài trên màn hình là (cos(a), -sin(a)), mũi kiếm vốn hướng (0, -1) nên xoay PI/2 - a
      push({ hinh: 'h_vk_kiem', x, y: -2, z, sx: 0.94, sy: 0.94, xoay: Math.PI / 2 - a, mo: 0.96, sang: false, sau: true });
    }
    return;
  }

  // 2. Hồng Liên Nghiệp Hỏa: đài sen 3D nhìn chéo, người đứng giữa hoa, không xoay, thở nhẹ + lửa liếm + tàn bay lên
  if (id === 'hao_hong_lien') {
    const br = Math.sin(T * 2.2);
    const sx = 1 + br * 0.035;
    const sy = 1 + br * 0.04;
    const f = Math.floor(T * 7) % 3;
    push({ hinh: 'h_hl_dat', x: 0, y: 0, z: 0, sx: 1.04 * sx, sy: 1.04 * sy, xoay: 0, mo: datA(0.46), sang: true, sau: 'dat' });
    push({ hinh: `h_hl_sau_${f}`, x: 0, y: -2, z: 0, sx, sy, xoay: 0, mo: 0.96, sang: false, sau: true });
    push({ hinh: `h_hl_sau_${f}_g`, x: 0, y: -2, z: 0, sx, sy, xoay: 0, mo: 0.38, sang: true, sau: true });
    push({ hinh: `h_hl_truoc_${f}`, x: 0, y: 3, z: 0, sx, sy, xoay: 0, mo: 0.95, sang: false, sau: false });
    push({ hinh: `h_hl_truoc_${f}_g`, x: 0, y: 3, z: 0, sx, sy, xoay: 0, mo: 0.34, sang: true, sau: false });
    if (!gon) {
      for (let i = 0; i < 6; i++) {
        const u = (T * 0.65 + i / 6) % 1;
        const x = Math.cos(i * 2.1 + T * 0.5) * 28 + Math.sin(T * 3 + i) * 5;
        push({
          hinh: 'p_lua',
          x,
          y: i % 2 ? 2 : -2,
          z: 5 + u * 34,
          sx: 0.72 * (1 - u * 0.3),
          sy: 0.72 * (1 - u * 0.3),
          xoay: 0,
          mo: Math.sin(u * Math.PI) * 0.85,
          sang: true,
          sau: i % 2 === 0,
        });
      }
    }
    return;
  }

  // 1. Tinh Hà Tuyền: cả vòng dưới đất lẫn vành ngang đều xoay trước ép dẹt (xoay = 0)
  if (id === 'hao_tinh_ha') {
    const f1 = flatFrame(T * 0.45, 2);
    const f2 = flatFrame(-T * 0.35, 2);
    push({ hinh: `fs_th_vong_${f1}`, x: 0, y: 0, z: 0, sx: 1.06, sy: 1.06, xoay: 0, mo: datA(0.48), sang: false, sau: 'dat' });
    push({ hinh: `fs_th_vong_${f1}_g`, x: 0, y: 0, z: 0, sx: 1.06, sy: 1.06, xoay: 0, mo: datA(0.42), sang: true, sau: 'dat' });
    push({ hinh: `fs_th_ngang_${f2}_g`, x: 0, y: -2, z: shZ + 2, sx: 0.9, sy: 0.9, xoay: 0, mo: 0.44, sang: true, sau: true });
    const stars = gon ? 4 : 8;
    for (let i = 0; i < stars; i++) {
      const a = T * 1.15 + (i * TAU) / stars;
      const x = Math.cos(a) * 40;
      const sinA = Math.sin(a);
      const z = 14 + Math.sin(a + 0.6) * 20 + shZ * 0.4;
      const sc = 0.55 + 0.28 * Math.sin(T * 4 + i * 1.9);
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

  // 1. Lôi Võng Hoàn: cả vòng dưới đất lẫn vành ngang đều xoay trước ép dẹt (xoay = 0)
  if (id === 'hao_loi_vong') {
    const v = Math.floor(T * 8) % 2;
    const f1 = flatFrame(T * 0.52, 6);
    const f2 = flatFrame(-T * 0.85, 6);
    push({ hinh: `fs_lv_${v}_${f1}`, x: 0, y: 0, z: 0, sx: 1.04, sy: 1.04, xoay: 0, mo: datA(0.5), sang: false, sau: 'dat' });
    push({ hinh: `fs_lv_${v}_${f1}_g`, x: 0, y: 0, z: 0, sx: 1.04, sy: 1.04, xoay: 0, mo: datA(0.42), sang: true, sau: 'dat' });
    push({ hinh: `fs_lv_ngang_${f2}_g`, x: 0, y: -1, z: shZ - 4, sx: 0.78, sy: 0.78, xoay: 0, mo: 0.38, sang: true, sau: true });
    return;
  }

  // Huyết Nguyệt Lâm Không
  if (id === 'hao_huyet_nguyet') {
    const z = shZ + 14 + Math.sin(T * 1.1) * 1.5;
    push({ hinh: 'h_hn_trang', x: 0, y: -3, z, sx: 1.04, sy: 1.04, xoay: 0, mo: 0.92, sang: false, sau: true });
    push({ hinh: 'h_hn_trang_g', x: 0, y: -3, z, sx: 1.08, sy: 1.08, xoay: 0, mo: 0.42, sang: true, sau: true });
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

  // ===== 6 hào quang cũ nâng cấp =====

  // 4. Kiếm Ảnh Hoàn: 6 thanh kiếm thật sắc lẹm bay vòng + vệt sáng kéo sau
  if (id === 'hao_kiem_anh') {
    const n = gon ? 4 : 6;
    for (let i = 0; i < n; i++) {
      const a = T * 1.45 + (i * TAU) / n;
      const x = Math.cos(a) * 34;
      const sinA = Math.sin(a);
      const y = sinA * 14;
      const z = 25 + Math.sin(T * 2.2 + i) * 4;
      const sau = sinA < 0;
      const tilt = Math.cos(a) * 0.28;
      push({
        hinh: 'h_ka_vet',
        x: x - Math.sin(a) * 6,
        y,
        z,
        sx: 0.88,
        sy: 0.88,
        xoay: Math.atan2(Math.cos(a) * 0.3, -Math.sin(a)),
        mo: 0.45,
        sang: true,
        sau,
      });
      push({ hinh: 'h_ka_kiem', x, y, z, sx: 0.96, sy: 0.96, xoay: tilt, mo: sau ? 0.78 : 1, sang: false, sau });
      if (!gon) {
        push({ hinh: 'h_ka_kiem_g', x, y, z, sx: 0.96, sy: 0.96, xoay: tilt, mo: 0.34, sang: true, sau });
      }
    }
    return;
  }

  // 2. Đài Sen Sáng: đài sen 3D nhìn chéo, người đứng giữa hoa, không xoay, thở nhẹ + hạt sáng từ nhụy
  if (id === 'hao_dai_sen') {
    const br = Math.sin(T * 2.0);
    const sx = 1 + br * 0.032;
    const sy = 1 + br * 0.038;
    push({ hinh: 'h_ds_dat', x: 0, y: 0, z: 0, sx: 1.02 * sx, sy: 1.02 * sy, xoay: 0, mo: datA(0.45), sang: true, sau: 'dat' });
    push({ hinh: 'h_ds_sau', x: 0, y: -2, z: 0, sx, sy, xoay: 0, mo: 0.95, sang: false, sau: true });
    push({ hinh: 'h_ds_sau_g', x: 0, y: -2, z: 0, sx, sy, xoay: 0, mo: 0.32, sang: true, sau: true });
    push({ hinh: 'h_ds_truoc', x: 0, y: 3, z: 0, sx, sy, xoay: 0, mo: 0.94, sang: false, sau: false });
    push({ hinh: 'h_ds_truoc_g', x: 0, y: 3, z: 0, sx, sy, xoay: 0, mo: 0.28, sang: true, sau: false });
    if (!gon) {
      for (let i = 0; i < 5; i++) {
        const u = (T * 0.55 + i / 5) % 1;
        const x = Math.cos(i * 2.4 + T * 0.4) * 24 + Math.sin(T * 2.2 + i) * 4;
        push({
          hinh: 'p_nang',
          x,
          y: i % 2 ? 2 : -2,
          z: 5 + u * 34,
          sx: 0.65 * (1 - u * 0.25),
          sy: 0.65 * (1 - u * 0.25),
          xoay: 0,
          mo: Math.sin(u * Math.PI) * 0.82,
          sang: true,
          mau: '#ffe694',
          sau: i % 2 === 0,
        });
      }
    }
    return;
  }

  // 1. Tuyết Vũ Hoàn: vòng gió xoay trước ép dẹt (xoay = 0) + bông tuyết tinh thể
  if (id === 'hao_tuyet_vu') {
    const f = flatFrame(T * 0.75, 3);
    push({ hinh: `fs_tv_vong_${f}`, x: 0, y: 0, z: 0, sx: 1.04, sy: 1.04, xoay: 0, mo: datA(0.42), sang: false, sau: 'dat' });
    push({ hinh: `fs_tv_vong_${f}_g`, x: 0, y: 0, z: 0, sx: 1.04, sy: 1.04, xoay: 0, mo: datA(0.38), sang: true, sau: 'dat' });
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
        sx: 0.92,
        sy: 0.92,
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
          sx: 0.96,
          sy: 0.96,
          xoay: T * 0.9 + i,
          mo: 0.38,
          sang: true,
          sau: sinA < 0,
        });
      }
    }
    return;
  }

  // 1 & 3. Lam Diễm Hoàn: vòng phẳng dưới chân (xoay = 0) + 4 ngọn lửa thật 4 khung uốn chữ S
  if (id === 'hao_lua_xanh') {
    const fg = flatFrame(T * 0.45, 4);
    push({ hinh: `fs_lx_vong_${fg}_g`, x: 0, y: 0, z: 0, sx: 1.02, sy: 1.02, xoay: 0, mo: datA(0.42), sang: true, sau: 'dat' });
    for (let i = 0; i < 4; i++) {
      const a = T * 0.95 + (i * TAU) / 4;
      const sinA = Math.sin(a);
      const f = Math.floor(T * 10 + i) % 4;
      const z = 22 + Math.sin(T * 2.2 + i * 1.7) * 5;
      push({
        hinh: `h_lx_${f}`,
        x: Math.cos(a) * 34,
        y: sinA * 14,
        z,
        sx: 1.0,
        sy: 1.0,
        xoay: 0,
        mo: sinA < 0 ? 0.8 : 1,
        sang: false,
        sau: sinA < 0,
      });
      if (!gon) {
        push({
          hinh: `h_lx_${f}_g`,
          x: Math.cos(a) * 34,
          y: sinA * 14,
          z,
          sx: 1.04,
          sy: 1.04,
          xoay: 0,
          mo: 0.42,
          sang: true,
          sau: sinA < 0,
        });
      }
    }
    return;
  }

  // 1. Vòng Sao Đêm: dải sáng phẳng (xoay = 0) + 9 ngôi sao
  if (id === 'hao_vong_sao') {
    const fg = flatFrame(-T * 0.6, 4);
    push({ hinh: `fs_vs_vong_${fg}_g`, x: 0, y: 0, z: shZ - 2, sx: 1.02, sy: 1.02, xoay: 0, mo: 0.42, sang: true, sau: true });
    const n = gon ? 5 : 9;
    for (let i = 0; i < n; i++) {
      const a = -T * 1.15 + (i * TAU) / n;
      const sinA = Math.sin(a);
      const z = 22 + Math.sin(a + 0.6) * 16;
      const sc = 0.72 + 0.22 * Math.sin(T * 4 + i);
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
          sx: sc * 1.06,
          sy: sc * 1.06,
          xoay: i + T,
          mo: 0.4,
          sang: true,
          sau: sinA < 0,
        });
      }
    }
    return;
  }

  // 8. Trăng Trong Lòng: trăng có khối cầu + hồ sẫm + 2 vòng quầng dịu, không cháy trắng
  if (id === 'hao_trang_long') {
    const z = shZ + 11 + Math.sin(T * 1.3) * 1.8;
    push({ hinh: 'h_tl_trang', x: 0, y: -3, z, sx: 1, sy: 1, xoay: 0, mo: 0.97, sang: false, sau: true });
    push({ hinh: 'h_tl_trang_g', x: 0, y: -3, z, sx: 1.02, sy: 1.02, xoay: 0, mo: 0.16, sang: true, sau: true });
    const n = gon ? 2 : 4;
    for (let i = 0; i < n; i++) {
      const a = T * 0.9 + (i * TAU) / n;
      push({
        hinh: 'p_sao',
        x: Math.cos(a) * 31,
        y: -2,
        z: z + Math.sin(a) * 19,
        sx: 0.8,
        sy: 0.8,
        xoay: a,
        mo: 0.5 + 0.35 * Math.sin(T * 3.2 + i * 2),
        sang: true,
        mau: '#d8d0ff',
        sau: true,
      });
    }
  }
}
