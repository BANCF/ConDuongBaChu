# Nền Vấn Kiếp Đài và lòng Vấn Tâm Tháp vẽ tay (T101, docs/108): ghép tranh cận cảnh lên tranh toàn cảnh, đúng tâm và bán kính cũ
# nên luật chơi, bậc thang, chỗ đứng không đổi. Mặt nạ nước .nuoc.bin vẫn do khu_kiep.py, khu_thap.py ghi.
#   python -X utf8 cong-cu/hinh/nen_dai_thap.py <thư mục tranh gốc> [--xem <thư mục ra>]
import sys
from pathlib import Path

import numpy as np
from PIL import Image

GOC = Path(__file__).resolve().parents[2]
UNIT, PAD_X, PAD_Y = 1.6, 192, 176


def doc(f):
    return np.asarray(Image.open(f).convert('RGB')).astype(np.float32) / 255


def khoa_luc(a):
    """Nền lục #00FF00 thành trong suốt, khử ám lục ở mép"""
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    al = 1 - np.clip((g - np.maximum(r, b) - 0.1) / 0.5, 0, 1)
    f = a.copy()
    f[..., 1] = np.minimum(g, np.maximum(r, b) + 0.04)
    return np.dstack([f, al])


def dat(a, tam, k, ra, dich):
    """Phóng tranh theo (kx, ky) sao cho điểm tam của tranh rơi đúng điểm dich của khung ra (rộng, cao)"""
    n = a.shape[2]
    q = a.copy()
    if n == 4:
        q[..., :3] *= q[..., 3:]
    w, h = round(a.shape[1] * k[0]), round(a.shape[0] * k[1])
    q = np.dstack([np.asarray(Image.fromarray(q[..., i], 'F').resize((w, h), Image.LANCZOS)) for i in range(n)])
    o = np.zeros((ra[1], ra[0], n), np.float32)
    x, y = round(dich[0] - tam[0] * k[0]), round(dich[1] - tam[1] * k[1])
    x0, y0, x1, y1 = max(0, x), max(0, y), min(ra[0], x + w), min(ra[1], y + h)
    o[y0:y1, x0:x1] = q[y0 - y : y1 - y, x0 - x : x1 - x]
    return o, (x0, y0, x1, y1)


def lap_mep(o, k):
    """Chỗ tranh toàn cảnh không phủ tới: hai bên soi gương, trên dưới lấy dải mây ở mép đối diện, hòa dần 90 điểm"""
    x0, y0, x1, y1 = k
    H, W = o.shape[:2]
    xs = np.arange(W)
    sx = np.clip(np.where(xs < x0, 2 * x0 - xs, np.where(xs >= x1, 2 * x1 - 2 - xs, xs)), x0, x1 - 1)
    o = o[:, sx].copy()
    if y1 < H:
        hoa = 90
        lay = o[y0 : y0 + H - y1 + hoa][:, ::-1]
        t = muot(np.arange(len(lay)), 0, hoa)[:, None, None]
        o[y1 - hoa : H] = o[y1 - hoa : H] * (1 - t) + lay * t
    if y0 > 0:
        o[:y0] = o[y0 : 2 * y0][::-1]
    return o


def net_lai(a, m=0.55):
    """Tranh phóng to thì mềm đi: cộng lại phần nét nhỏ"""
    im = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))
    from PIL import ImageFilter

    mo = np.asarray(im.filter(ImageFilter.GaussianBlur(2.2))).astype(np.float32) / 255
    return np.clip(a + (a - mo) * m, 0, 1)


def muot(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def kiep(nguon):
    W, H = 900 * 1.6 + 384, 720 * 1.6 + 352
    ra = (round(W), round(H))
    cx, cy, R = PAD_X + 450 * UNIT, PAD_Y + 330 * UNIT, 215 * UNIT
    nen, k = dat(doc(nguon / 'kiep_b.jpg'), (574, 442), (1.594, 1.594), ra, (cx, cy))
    nen = net_lai(lap_mep(nen, k))
    s = R / 453
    dai, _ = dat(khoa_luc(doc(nguon / 'dai_a.jpg')), (582, 427), (s, s), ra, (cx, cy))
    yy, xx = np.mgrid[0 : ra[1], 0 : ra[0]].astype(np.float32)
    # chân vách đá tan vào mây của tranh toàn cảnh
    al = dai[..., 3:] * (1 - muot(yy, cy + 262, cy + 322))[..., None]
    o = nen * (1 - al) + dai[..., :3] * (al / np.maximum(dai[..., 3:], 1e-3))
    # bậc thang của tranh toàn cảnh chồng lên trên vách
    thang = (1 - muot(np.abs(xx - cx), 62, 72)) * muot(yy, cy + 240, cy + 252) * (yy < cy + 420)
    return o * (1 - thang[..., None]) + nen * thang[..., None]


def tam(nguon):
    ra = (round(1000 * UNIT) + 384, round(820 * UNIT) + 352)
    cx, cy, R = PAD_X + 500 * UNIT, PAD_Y + 430 * UNIT, 340 * UNIT
    nen, k = dat(doc(nguon / 'tam_a.jpg'), (573, 503), (1.76, 1.76), ra, (cx, cy))
    nen = lap_mep(nen, k)
    # lòng tháp cũ nằm trọn dưới lòng tháp mới: xóa đi trước, kẻo lòi mép
    yy, xx = np.mgrid[0 : ra[1], 0 : ra[0]].astype(np.float32)
    san, _ = dat(khoa_luc(doc(nguon / 'san_a.jpg')), (576, 514), (R / 534, R * 0.75 / 315), ra, (cx, cy))
    d = np.hypot((xx - cx) / 640, (yy - cy + 90) / 700)
    troi = np.array([0.035, 0.03, 0.09], np.float32)
    toi = 1 - muot(d, 0.92, 1.12)
    # dải mây chép ở mép dưới có dính mép tháp cũ
    toi = np.maximum(toi, muot(yy, k[3] - 95, k[3] - 20) * (1 - muot(np.abs(xx - cx), 480, 760)))
    nen = nen * (1 - toi[..., None]) + troi * toi[..., None]
    # hắt sáng tím quanh tháp cho khỏi như dán lên trời
    nen = nen + (np.exp(-(((d - 0.8) / 0.3) ** 2)) * 0.1)[..., None] * np.array([0.55, 0.4, 1.0], np.float32)
    return nen * (1 - san[..., 3:]) + san[..., :3]


def main():
    nguon = Path(sys.argv[1])
    for ten, f in (('van_kiep', kiep), ('van_tam', tam)):
        im = Image.fromarray((np.clip(f(nguon), 0, 1) * 255 + 0.5).astype(np.uint8))
        if '--xem' in sys.argv:
            im.save(Path(sys.argv[-1]) / f'{ten}-moi.png')
            continue
        p = GOC / f'public/assets/nen/{ten}.webp'
        assert Image.open(p).size == im.size, (ten, im.size)
        im.save(p, 'WEBP', quality=80, method=6)
        print(ten, im.size, p.stat().st_size // 1024, 'KB')


if __name__ == '__main__':
    main()
