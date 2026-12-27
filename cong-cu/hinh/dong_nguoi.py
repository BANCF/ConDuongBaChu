# Đóng tấm thân nhân vật nét cao: public/assets/hinh/nguoi/<dáng>.webp (T66, docs/72).
# Mỗi tờ gốc là lưới cột x hàng nền hồng: hàng nhìn trước, nhìn sau, nhìn ngang sang phải; cột đứng, bước trái, bước phải, vung, niệm chú.
# Chạy: python -X utf8 cong-cu/hinh/dong_nguoi.py <thư mục tờ vẽ gốc>
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).parent))
from tach_nen import cat_o, hop, khoa  # noqa: E402

GOC = Path(__file__).resolve().parents[2]
# khung ra: rộng, cao, chân đứng ở (O_X, O_Y); người đứng cao CAO điểm. Trùng src/data/nguoi-net.ts
O_W, O_H, O_X, O_Y, CAO = 176, 184, 88, 172, 150
# thứ tự hàng trong game: 0 nhìn trước, 1 nhìn ngang, 2 nhìn sau
HANG = [0, 2, 1]
# dáng: (tờ, số cột, cột nào cho năm dáng)
TO = {
    # tờ tô sẵn theo mã; tờ vẽ điểm ảnh to thì đã cho qua bộ làm nét của game trước (docs/79)
    'hiep_khach': ('nv-hiep', 4, [0, 1, 3, 1, 0]),
    'tuyet_nu': ('nv-tuyetnu', 4, [0, 1, 2, 3, 3]),
    'vo_tang': ('nv-votang', 4, [0, 1, 2, 3, 3]),
}


# tờ vẽ màu thật thì tự tô lại theo mã (tóc lục, áo lam, viền đỏ): vùng tóc của từng hàng, và hai con mắt phải chừa ra.
# Tọa độ trong ô đầu của hàng, các cột sau lệch đúng một ô
MA = {
    'nv-1': {
        'toc': [
            [(30, 0), (230, 0), (230, 214), (187, 214), (182, 190), (172, 176), (84, 176), (74, 190), (69, 214), (30, 214)],
            [(30, 360), (230, 360), (230, 552), (200, 552), (186, 540), (172, 556), (150, 566), (128, 588), (106, 566), (84, 556), (70, 540), (56, 552), (30, 552)],
            [(20, 700), (240, 700), (240, 846), (150, 846), (122, 852), (100, 862), (90, 880), (78, 896), (74, 914), (20, 914)],
        ],
        'mat': [(90, 108, 117, 144), (140, 108, 168, 144), (150, 784, 174, 822)],
        'giay': [302, 636, 984],
    },
}


def ma_hoa(t, ma, cot):
    h, w = t.shape[:2]
    o_w = w / cot
    vung = Image.new('L', (w, h))
    ve = ImageDraw.Draw(vung)
    mat = np.zeros((h, w), bool)
    for i in range(cot):
        for p in ma['toc']:
            ve.polygon([(x + i * o_w, y) for x, y in p], fill=255)
        for a, b, c, d in ma['mat']:
            mat[b:d, round(a + i * o_w) : round(c + i * o_w)] = True
    vung = np.asarray(vung) > 0
    c = t[..., :3]
    mx = c.max(2)
    r, g, b = c[..., 0], c[..., 1], c[..., 2]
    am = r - b
    vang = (am > 0.1) & (g - b > np.where(b > 0.7, 0.75, 0.62) * am) & (r > 0.3)
    da = (am > 0.06) & ~vang
    giay = np.zeros((h, w), bool)
    for k, y in enumerate(ma['giay']):
        giay[y : round((k + 1) * h / 3)] = True
    giay &= mx < 0.52
    de = da | mat | giay | (t[..., 3] <= 0)
    toc = vung & ~vang & ~de
    ao = ~vung & ~vang & ~de
    # váy và cổ áo lam đậm hơn áo ngoài: hạ sáng để nhuộm màu nào cũng còn hai lớp
    toi = np.where((b - r) / np.maximum(mx, 1e-3) > 0.35, 0.62, 1) * mx
    q = c.copy()
    q[toc] = np.stack([mx * 0.3, mx, mx * 0.3], 2)[toc]
    q[ao] = np.stack([toi * 0.3, toi * 0.3, toi], 2)[ao]
    vg = vang & ~mat
    q[vg] = np.stack([mx, mx * 0.3, mx * 0.3], 2)[vg]
    return np.dstack([q, t[..., 3]])


def anh(t, k):
    q = t.copy()
    q[..., :3] *= q[..., 3:4]
    w, h = max(1, round(t.shape[1] * k)), max(1, round(t.shape[0] * k))
    ch = [np.asarray(Image.fromarray(q[..., i], 'F').resize((w, h), Image.LANCZOS)) for i in range(4)]
    o = np.dstack(ch)
    al = np.clip(o[..., 3], 0, 1)
    f = np.where(al[..., None] > 1e-3, o[..., :3] / np.maximum(al, 1e-3)[..., None], 0)
    return Image.fromarray((np.clip(np.dstack([f, al]), 0, 1) * 255 + 0.5).astype(np.uint8), 'RGBA')


def main():
    nguon = Path(sys.argv[1])
    ra = GOC / 'public/assets/hinh/nguoi'
    ra.mkdir(exist_ok=True)
    for ten, (t, cot, chon) in TO.items():
        goc_ve = khoa(Image.open(nguon / f'{t}.webp'))
        o = cat_o(ma_hoa(goc_ve, MA[t], cot) if t in MA else goc_ve, cot, 3)
        tam = Image.new('RGBA', (O_W * 5, O_H * 3))
        for r, hang in enumerate(HANG):
            goc = o[hang * cot]
            x0, y0, x1, y1 = hop(goc, 0.3)
            k = CAO / (y1 - y0)
            for i, c in enumerate(chon):
                q = o[hang * cot + c]
                a, b, c1, d = hop(q, 0.3)
                # tâm người lấy theo phần thân trên (từ vai tới hông), chân theo mép dưới
                m = q[b + (d - b) * 45 // 100 : b + (d - b) * 70 // 100, :, 3]
                tx = (m.sum(0) * np.arange(m.shape[1])).sum() / max(m.sum(), 1e-3)
                im = anh(q[b:d, a:c1], k)
                tam.paste(im, (round(i * O_W + O_X - (tx - a) * k), r * O_H + O_Y - im.height), im)
        f = ra / f'{ten}.webp'
        # không nén mất màu: nén mất màu làm nhòe mã màu ở các đường viền mảnh
        tam.save(f, 'WEBP', lossless=True, quality=100, method=6)
        print(f.name, tam.size, f.stat().st_size // 1024, 'KB')


if __name__ == '__main__':
    main()
