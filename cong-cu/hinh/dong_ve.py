# Đóng hình vẽ lại nét cao: public/assets/hinh/ve/<tờ>.webp và src/data/khung-ve.ts (T72, docs/79).
# Tờ vẽ dựa trên tờ mẫu của mau_ve.py nên mỗi dáng nằm đúng chỗ cũ; ở đây dò lại độ lệch, độ to rồi giữ nguyên điểm neo của khung gốc.
# Món nào trong atlas chỉ là bản đổi màu hoặc thu nhỏ của món đã vẽ thì tự suy ra, khỏi vẽ.
# Chạy: python -X utf8 cong-cu/hinh/dong_ve.py <thư mục tờ vẽ> <thư mục tờ mẫu>
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).parent))
from mau_ve import con_cua  # noqa: E402
from tach_nen import cat_o, khoa  # noqa: E402

GOC = Path(__file__).resolve().parents[2]
NET_IT = 1.35
# bản đổi màu không theo quy ước tên <gốc>_<đuôi>
DOI_MAU = {'p/tdabao': 'p/ttavern'}


def mau_theo(goc, moi):
    """Học phép đổi màu từ cặp khung điểm ảnh cùng dáng: trả về hàm đổi màu cho hình nét cao"""
    a, b = (np.asarray(x.convert('RGBA')).astype(np.float32) / 255 for x in (goc, moi))
    m = (a[..., 3] > 0.9) & (b[..., 3] > 0.9)
    A, D = a[m][:, :3], b[m][:, :3] - a[m][:, :3]
    n = 17
    luoi = np.zeros((n, n, n, 4), np.float32)
    q = np.clip((A * (n - 1)).round().astype(int), 0, n - 1)
    np.add.at(luoi, (q[:, 0], q[:, 1], q[:, 2]), np.concatenate([D, np.ones((len(D), 1), np.float32)], 1))
    tong, he = np.zeros_like(luoi), 1.0
    lop = luoi
    # loang dần ra các màu chưa gặp; vòng ngoài nhẹ hơn nhiều nên không át màu đã học
    for _ in range(12):
        tong += lop * he
        he *= 0.02
        for t in range(3):
            lop = (np.roll(lop, 1, t) + 2 * lop + np.roll(lop, -1, t)) / 4
    bang = tong[..., :3] / np.maximum(tong[..., 3:], 1e-30)

    def doi(im):
        v = np.asarray(im).astype(np.float32) / 255
        c = v[..., :3] * (n - 1)
        i = np.clip(np.floor(c).astype(int), 0, n - 2)
        f = c - i
        r = 0
        for x in (0, 1):
            for y in (0, 1):
                for z in (0, 1):
                    w = (f[..., 0] if x else 1 - f[..., 0]) * (f[..., 1] if y else 1 - f[..., 1]) * (f[..., 2] if z else 1 - f[..., 2])
                    r = r + w[..., None] * bang[i[..., 0] + x, i[..., 1] + y, i[..., 2] + z]
        v = np.dstack([np.clip(v[..., :3] + r, 0, 1), v[..., 3]])
        return Image.fromarray((v * 255 + 0.5).astype(np.uint8), 'RGBA')

    return doi


def ho_hang(khung, atlas, f, da_ve):
    """Các khung chưa vẽ mà là bản đổi màu ('mau') hay thu nhỏ ('nho') của khung f"""
    ra = []
    x, y, w, h = khung[f][:4]
    a = atlas.crop((x, y, x + w, y + h))
    for g, q in khung.items():
        goc = DOI_MAU.get(g) or (f if g.startswith(f + '_') else None)
        if g in da_ve or goc != f:
            continue
        if q[2:4] == [w, h]:
            b = atlas.crop((q[0], q[1], q[0] + w, q[1] + h))
            m, n = (np.asarray(t)[..., 3] > 128 for t in (a, b))
            if (m & n).sum() / max(1, (m | n).sum()) > 0.985:
                ra.append((g, 'mau', b, a))
        elif g.endswith('_nho') and abs(q[2] / q[3] / (w / h) - 1) < 0.05:
            ra.append((g, 'nho', None, None))
    return ra




def no_ra(m, n):
    for _ in range(n):
        p = np.pad(m, 1)
        m = p[1:-1, 1:-1] | p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]
    return m


def tach(im):
    """Tách nền hồng nhưng giữ đặc phần thân: màu tím, hồng trong thân không bị ăn mòn"""
    a = np.asarray(im.convert('RGB')).astype(np.float32) / 255
    t = khoa(im)
    nen = (np.minimum(a[..., 0], a[..., 2]) - a[..., 1] > 0.62) & (np.abs(a[..., 0] - a[..., 2]) < 0.3)
    gan = no_ra(nen, 3)
    t[..., 3] = np.where(gan, t[..., 3], 1)
    t[..., :3] = np.where(gan[..., None], t[..., :3], a)
    return t


def thu_nho(m, k):
    h, w = m.shape
    return m[: h // k * k, : w // k * k].reshape(h // k, k, w // k, k).mean((1, 3))


def do_lech(ve, mau):
    """Độ to và độ lệch (điểm ảnh tờ) để mặt nạ mẫu khớp mặt nạ hình vẽ nhất"""
    ys, xs = np.nonzero(mau > 0.5)
    yv, xv = np.nonzero(ve > 0.5)
    if not len(ys) or not len(yv):
        return 1.0, 0.0, 0.0, 0.0

    def khung(a):
        return np.percentile(a, 1), np.percentile(a, 99)

    (mx0, mx1), (my0, my1) = khung(xs), khung(ys)
    (vx0, vx1), (vy0, vy1) = khung(xv), khung(yv)
    k0 = np.sqrt(max(1, (vx1 - vx0) * (vy1 - vy0)) / max(1, (mx1 - mx0) * (my1 - my0)))
    tot = (-1.0, 1.0, 0.0, 0.0)
    h, w = ve.shape
    for k in sorted({1.0, round(float(k0), 3), *(round(float(k0) * q, 3) for q in (0.95, 0.975, 1.025, 1.05))}):
        cx, cy = (vx0 + vx1) / 2 - k * (mx0 + mx1) / 2, vy1 - k * my1
        for dy in range(-6, 7, 2):
            for dx in range(-6, 7, 2):
                X = np.clip((xs * k + cx + dx).round().astype(int), 0, w - 1)
                Y = np.clip((ys * k + cy + dy).round().astype(int), 0, h - 1)
                trung = (ve[Y, X] > 0.5).sum()
                iou = trung / (len(ys) + len(yv) / (k * k) - trung)
                if iou > tot[0]:
                    tot = (float(iou), k, cx + dx, cy + dy)
    return tot[1], tot[2], tot[3], tot[0]


def main(ve, mau):
    ve, mau = Path(ve), Path(mau)
    so = json.loads((mau / 'to_ve.json').read_text(encoding='utf-8'))
    a = json.loads((GOC / 'public/assets/hinh/atlas.json').read_text(encoding='utf-8'))
    khung = a.get('frames', a)
    atlas = Image.open(GOC / 'public/assets/hinh/atlas.webp').convert('RGBA')
    ra = GOC / 'public/assets/hinh/ve'
    ra.mkdir(exist_ok=True)
    # khung có ở nhiều tờ thì lấy tờ sau cùng đã vẽ; khung vẽ quá nhỏ (không hơn NET_IT lần hình cũ) thì bỏ, giữ hình cũ
    co_to = {t for t in so if any((ve / f'{t}{d}').exists() for d in ('.webp', '.png'))}
    o_to = {f: t for t, v in so.items() if t in co_to for f in v['o']}
    da_ve = {f for v in so.values() for f in v['o']}
    dong, to = [], []
    for ten, v in so.items():
        f = next((ve / f'{ten}{d}' for d in ('.webp', '.png') if (ve / f'{ten}{d}').exists()), None)
        if not f:
            continue
        goc = Image.open(f).convert('RGB')
        ty = goc.width / 1024
        t = tach(goc)
        tm = khoa(Image.open(mau / f'{ten}.png'))
        o_ve, o_mau = cat_o(t, v['cot'], v['hang']), cat_o(tm, v['cot'], v['hang'])
        con = {}
        for i, (kh, (px, py, w, h, k)) in enumerate(v['o'].items()):
            m = o_ve[i]
            nho = 2 if ty < 1.5 else 4
            s, dx, dy, iou = do_lech(thu_nho(m[..., 3], nho), thu_nho(o_mau[i][..., 3], 2))
            q = nho / 2 * s  # điểm tờ mẫu -> điểm tờ vẽ
            dx, dy = dx * nho, dy * nho
            con[kh] = (m, q, dx, dy, iou, px, py, k)
        # một con thì một độ to: lấy trung vị của các dáng, dáng nào lệch xa trung vị thì theo trung vị
        nhom = {}
        for kh, c in con.items():
            nhom.setdefault(con_cua(kh), []).append(c[1])
        manh = []
        for kh, (m, q, dx, dy, iou, px, py, k) in con.items():
            if o_to[kh] != ten:
                continue
            gx, gy = khung[kh][4], khung[kh][5]
            tv = float(np.median(nhom[con_cua(kh)]))
            if abs(q / tv - 1) > 0.12:
                q = tv
            nx, ny = (px + gx * k) * q + dx, (py + gy * k) * q + dy  # điểm neo trên tờ vẽ
            ys, xs = np.nonzero(m[..., 3] > 0.1)
            x0, y0, x1, y1 = max(0, xs.min() - 1), max(0, ys.min() - 1), xs.max() + 2, ys.max() + 2
            if k * q < NET_IT:
                print('  nét ít, giữ hình cũ', kh, round(k * q, 2))
                continue
            manh.append((kh, Image.fromarray((np.clip(m[y0:y1, x0:x1], 0, 1) * 255 + 0.5).astype(np.uint8), 'RGBA'), nx - x0, ny - y0, k * q, iou))
            if iou < 0.75:
                print('  lệch', kh, round(iou, 2))
        # bản đổi màu gom theo đuôi (_cat, _reu...) thành tờ riêng: vùng nào dùng đuôi nào thì chỉ nạp tờ ấy
        them, nho_ = {}, []
        for p in manh:
            for g, kieu, b, a0 in ho_hang(khung, atlas, p[0], da_ve):
                if kieu == 'mau':
                    them.setdefault(g.rsplit('_', 1)[-1] if '_' in g else 'khac', []).append((g, mau_theo(a0, b)(p[1]), *p[2:]))
                else:
                    nho_.append((g, p[0]))
        xep(ra, to, dong, ten, manh, 88)
        co = {d[0]: d[1] for d in dong}
        for g, b in nho_:
            q = list(co[b])
            q[7] = round(q[7] * khung[b][2] / khung[g][2], 3)
            dong.append((g, q))
        for duoi, l in them.items():
            xep(ra, to, dong, f'{ten}-{duoi}', l, 82)
    ghi(to, dong)


def xep(ra, to, dong, ten, manh, q):
    """Xếp các mảnh vào một tờ, cao xếp trước"""
    manh = sorted(manh, key=lambda p: -p[1].height)
    W = 1024
    x = y = cao = 0
    cho = []
    for p in manh:
        w, h = p[1].size
        if x + w + 2 > W:
            x, y, cao = 0, y + cao + 2, 0
        cho.append((x, y))
        x += w + 2
        cao = max(cao, h)
    tam = Image.new('RGBA', (W, y + cao))
    for p, (x, y) in zip(manh, cho):
        tam.paste(p[1], (x, y))
    f = ra / f'{ten}.webp'
    tam.save(f, 'WEBP', quality=q, method=6, alpha_quality=90)
    n = len(to)
    to.append(ten)
    for (kh, im, nx, ny, k, _), (x, y) in zip(manh, cho):
        dong.append((kh, [n, x, y, im.width, im.height, round(nx / im.width, 3), round(ny / im.height, 3), round(k, 3)]))
    print(ten, tam.size, f.stat().st_size // 1024, 'KB', 'khớp', round(float(np.mean([p[5] for p in manh])), 2))


def ghi(to, dong):
    dong.sort()
    with open(GOC / 'src/data/khung-ve.ts', 'w', encoding='utf-8', newline='\n') as g:
        g.write('// Hình vẽ lại nét cao (T72, docs/79): khung gốc trong atlas -> [tờ, x, y, rộng, cao, neo ngang, neo dọc, hệ số to]. Do cong-cu/hinh/dong_ve.py ghi ra.\n')
        g.write(f'export const TO_VE: readonly string[] = {json.dumps(to)};\n\n')
        g.write('export type KhungVe = readonly [number, number, number, number, number, number, number, number];\n\n')
        g.write('export const KHUNG_VE: Readonly<Record<string, KhungVe>> = {\n')
        for kh, v in dong:
            g.write(f"  '{kh}': {json.dumps(v)},\n")
        g.write('};\n')
    print(len(to), 'tờ', len(dong), 'khung')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
