# Tách nền hồng, cắt ô, thu nhỏ giữ nét cho các tờ hình vẽ bằng bộ tạo ảnh (T65, docs/71). Các công cụ khác gọi vào đây.
import numpy as np
from PIL import Image


def khoa(im, mem=True):
    """Ảnh RGB nền hồng #FF00FF thành RGBA (0..1), khử ám hồng ở mép"""
    a = np.asarray(im.convert('RGB')).astype(np.float32) / 255
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    # độ hồng: đỏ và lam cùng cao hơn lục
    m = np.minimum(r, b) - g
    can = np.abs(r - b)
    k = np.clip((m - 0.12) / 0.62, 0, 1) * np.clip(1 - (can - 0.18) / 0.3, 0, 1)
    al = 1 - k
    al = np.where(al > 0.94, 1, np.where(al < 0.06, 0, al))
    # c = al*f + (1-al)*hồng  => f
    e = np.maximum(al, 1e-3)[..., None]
    f = np.clip((a - (1 - al)[..., None] * np.array([1, 0, 1], np.float32)) / e, 0, 1)
    # khử ám hồng còn sót ở mép bán trong
    mep = (al < 1) & (al > 0)
    sp = np.clip(np.minimum(f[..., 0], f[..., 2]) - f[..., 1], 0, 1)
    f[..., 0] = np.where(mep, f[..., 0] - sp * 0.85, f[..., 0])
    f[..., 2] = np.where(mep, f[..., 2] - sp * 0.85, f[..., 2])
    return np.dstack([f, al])


def nen_den(im):
    """Ảnh nền đen thành RGBA kiểu cộng sáng: alpha là độ sáng, màu đã chia alpha"""
    a = np.asarray(im.convert('RGB')).astype(np.float32) / 255
    al = a.max(-1)
    al = np.clip((al - 0.03) / 0.97, 0, 1)
    f = np.clip(a / np.maximum(a.max(-1), 1e-3)[..., None], 0, 1)
    return np.dstack([f, al])


def khoi_lien(m):
    """Các khối liền nhau của mặt nạ, trả về nhãn và khung bao (8 hướng), viết bằng quét dòng"""
    h, w = m.shape
    cha = [0]
    nh = np.zeros((h, w), np.int32)

    def tim(x):
        while cha[x] != x:
            cha[x] = cha[cha[x]]
            x = cha[x]
        return x

    truoc = []
    for y in range(h):
        d = np.diff(np.concatenate([[0], m[y].astype(np.int8), [0]]))
        s, e = np.where(d == 1)[0], np.where(d == -1)[0]
        nay = []
        for a, b in zip(s, e):
            L = [q[2] for q in truoc if q[0] <= b and q[1] >= a]
            if L:
                g = min(tim(q) for q in L)
                for q in L:
                    cha[tim(q)] = g
            else:
                g = len(cha)
                cha.append(g)
            nh[y, a:b] = g
            nay.append((a, b, g))
        truoc = nay
    bang = np.array([tim(i) for i in range(len(cha))])
    return bang[nh]


def cat_o(t, cot, hang, le=0.0):
    """Cắt lưới đều; vật lấn sang ô bên thì gom theo khối liền có tâm nằm trong ô"""
    h, w = t.shape[:2]
    m = t[..., 3] > 0.25
    nh = khoi_lien(m)
    n = nh.max() + 1
    ys, xs = np.nonzero(nh)
    v = nh[ys, xs]
    dt = np.bincount(v, minlength=n)
    cx = np.bincount(v, xs, n) / np.maximum(dt, 1)
    cy = np.bincount(v, ys, n) / np.maximum(dt, 1)
    o = np.where(dt > 0, np.clip((cy * hang / h).astype(int), 0, hang - 1) * cot + np.clip((cx * cot / w).astype(int), 0, cot - 1), -1)
    # điểm mờ quanh khối: thuộc ô lưới của nó
    gy, gx = np.mgrid[0:h, 0:w]
    luoi = (gy * hang // h) * cot + gx * cot // w
    cua = np.where(nh > 0, o[nh], luoi)
    ra = []
    for i in range(cot * hang):
        q = t.copy()
        q[..., 3] = np.where(cua == i, q[..., 3], 0)
        ra.append(q)
    return ra


def hop(t, ng=0.2):
    m = t[..., 3] > ng
    if not m.any():
        return 0, 0, 1, 1
    ys, xs = np.nonzero(m)
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1


def thu(t, w, h):
    """Thu nhỏ bằng trung bình vùng trên ảnh nhân alpha"""
    p = t.copy()
    p[..., :3] *= p[..., 3:4]
    ch = [np.asarray(Image.fromarray(p[..., i], 'F').resize((w, h), Image.BOX if t.shape[1] / w > 1.5 else Image.LANCZOS)) for i in range(4)]
    o = np.dstack(ch)
    al = np.clip(o[..., 3], 0, 1)
    f = np.where(al[..., None] > 1e-3, o[..., :3] / np.maximum(al, 1e-3)[..., None], 0)
    return np.dstack([np.clip(f, 0, 1), al])


def net(t, k=0.6):
    """Làm nét nhẹ phần màu"""
    f = t[..., :3]
    al = t[..., 3:4]
    p = np.pad(f * al, ((1, 1), (1, 1), (0, 0)), 'edge')
    q = np.pad(al, ((1, 1), (1, 1), (0, 0)), 'edge')
    s = sum(np.roll(np.roll(p, i, 0), j, 1) for i in (-1, 0, 1) for j in (-1, 0, 1))[1:-1, 1:-1]
    c = sum(np.roll(np.roll(q, i, 0), j, 1) for i in (-1, 0, 1) for j in (-1, 0, 1))[1:-1, 1:-1]
    mo = s / np.maximum(c, 1e-3)
    return np.dstack([np.clip(f + (f - mo) * k, 0, 1), t[..., 3]])


def diem(t, ng=0.5, vien=None):
    """Alpha cứng cho hình điểm ảnh; vien: màu viền tối một điểm bên ngoài"""
    o = t.copy()
    o[..., 3] = (o[..., 3] >= ng).astype(np.float32)
    if vien is not None:
        m = np.pad(o[..., 3] > 0, 1)
        k = (m[:-2, 1:-1] | m[2:, 1:-1] | m[1:-1, :-2] | m[1:-1, 2:]) & ~m[1:-1, 1:-1]
        o[k] = (*vien, 1)
    return o


def anh(t):
    return Image.fromarray((np.clip(t, 0, 1) * 255 + 0.5).astype(np.uint8), 'RGBA')
