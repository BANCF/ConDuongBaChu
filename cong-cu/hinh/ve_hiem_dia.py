"""Vật cảnh của Hiểm Địa Tứ Lục (T35 bước 3, docs/42): tơ nhện giăng, kén tơ, cột mốc đường, khe trời trên Phùng Thiên Đài. Tự vẽ bằng khung Ve của ve_vat.py.

dong-goi-atlas.py gọi sprites(). Chạy thẳng file này thì ra ảnh kiểm cong-cu/hinh/ra/vat-hiem-dia.png.
"""
import math
import os

import numpy as np
from PIL import Image

from ve_mo_rong import DA
from ve_vat import Ve

GO = ["#2a2028", "#453640", "#66545a", "#8c7876"]
TO = ["#8f9ab8", "#c2cbe0", "#eef2fb", "#ffffff"]
DO = ["#4a1016", "#8c2020", "#cc4434", "#f08c64"]
KHE = ["#12061e", "#3a1460", "#7a34b8", "#c47cf4", "#ffe4ff"]


def _canh_kho(v, x0, y0, x1, y1, w):
    """Cành khô thuôn dần về ngọn."""
    n = 18
    for i in range(n):
        a, b = i / n, (i + 1) / n
        cong = math.sin(a * 3.1) * 3
        m = v.net(x0 + (x1 - x0) * a + cong, y0 + (y1 - y0) * a, x0 + (x1 - x0) * b + math.sin(b * 3.1) * 3, y0 + (y1 - y0) * b, w * (1 - 0.72 * a) + 0.4)
        v.to(m, GO, 0.75 - (v.xx - x0 - (x1 - x0) * a) / (w * 3) + (v.n - 0.5) * 0.5)


def to_nhen(so=1):
    """Tơ giăng giữa hai cành khô: tám nan, sáu vòng, vài giọt sương."""
    W, H = 78, 66
    v = Ve(W, H)
    _canh_kho(v, 9, 61, 15 if so == 1 else 5, 3, 4)
    _canh_kho(v, 68, 61, 62 if so == 1 else 71, 5, 4)
    _canh_kho(v, 13, 26, 24, 9, 2)
    _canh_kho(v, 66, 24, 57, 8, 2)
    tam = (39, 31 if so == 1 else 34)
    neo = [(14, 7), (39, 4), (63, 8), (66, 31), (64, 52), (39, 57), (13, 52), (12, 30)]
    lop = v.a[..., 3] > 0
    toa = np.zeros((H, W), bool)
    for x, y in neo:
        toa |= v.net(*tam, x, y, 0.62)
    for r in range(1, 7):
        k = r / 6.6
        pts = [(tam[0] + (x - tam[0]) * k, tam[1] + (y - tam[1]) * k) for x, y in neo]
        for i in range(8):
            (ax, ay), (bx, by) = pts[i], pts[(i + 1) % 8]
            mx, my = (ax + bx) / 2 * 0.93 + tam[0] * 0.07, (ay + by) / 2 * 0.93 + tam[1] * 0.07 + 0.8
            toa |= v.net(ax, ay, mx, my, 0.55) | v.net(mx, my, bx, by, 0.55)
    toa &= ~lop
    v.vien()
    lop = v.a[..., 3] > 0
    toa &= ~lop
    c = np.array([[int(x[i : i + 2], 16) for i in (1, 3, 5)] for x in TO])
    q = np.clip(((1 - np.hypot(v.xx - tam[0], v.yy - tam[1]) / 46) * 3.4).astype(int), 0, 3)
    v.a[toa] = np.concatenate([c[q], np.full((H, W, 1), 210)], -1)[toa]
    for x, y in ((27, 20), (52, 24), (31, 44), (48, 42), (39, 14)):  # sương đọng
        v.a[(np.abs(v.xx - x) <= 0.6) & (np.abs(v.yy - y) <= 0.6)] = (255, 255, 255, 255)
    return v.anh()


def ken_to(hat=1):
    """Kén tơ dựng đứng, quấn chéo, bên trong thấp thoáng bóng đồ vật."""
    W, H = 30, 42
    v = Ve(W, H)
    c, cy = W / 2, 21
    m = ((v.xx - c) / 11) ** 2 + ((v.yy - cy) / 17.5) ** 2 < 1
    v.to(m, ["#6a7088", "#9aa2ba", "#ccd3e4", "#f6f8fd"], 0.86 - (v.xx - c) / 20 - (v.yy - 4) / 70)
    for i in range(9):
        y = 5 + i * 4
        d = np.abs(v.yy - y - (v.xx - c) * (0.34 if i % 2 else -0.28))
        v.to(m & (d < 0.8), ["#8088a2", "#ffffff"], 0.9 - (v.xx - c) / 14 + 0 * v.yy)
    if hat == 1:
        v.to(m & (v.net(c - 2, 16, c + 3, 30, 1.5)), ["#5a4a50", "#8a7470"], np.full((H, W), 0.4))  # chuôi kiếm lộ qua lớp tơ
    else:
        v.to(m & (np.hypot(v.xx - c, v.yy - 20) < 3.2), ["#5a4a50", "#b8a070"], np.full((H, W), 0.7))
    v.vien((40, 38, 58, 255))
    for a in (-0.9, -0.4, 0.5, 1.0):  # tơ neo xuống đất
        t = v.net(c + a * 8, 35, c + a * 15, 40, 0.6) & (v.a[..., 3] == 0)
        v.a[t] = (214, 220, 236, 220)
    return v.anh()


def moc_duong(gay=False):
    """Cột mốc đường: bia đá vuông cạnh, vạch son đếm dặm."""
    W, H = 34, 48
    v = Ve(W, H)
    dinh = 18 if gay else 5
    than = v.da_giac([(8, dinh + 3), (11, dinh), (22, dinh - (0 if not gay else 6)), (25, dinh + 3), (26, 41), (7, 41)])
    v.to(than, DA, 0.86 - (v.xx - 6) / 34 - (v.yy - 5) / 110 + (v.n - 0.5) * 0.3)
    v.to(than & (v.xx > 22), DA, 0.3 + (v.n - 0.5) * 0.3)
    v.to((v.xx > 3) & (v.xx < 30) & (v.yy >= 40) & (v.yy < 45), DA, 0.72 - (v.xx - 4) / 50)
    for i, y in enumerate(range(dinh + 8, 37, 5)):
        dai = (9, 6, 9, 4, 8, 6)[i % 6]
        v.to((np.abs(v.yy - y) < 1.1) & (v.xx > 10) & (v.xx < 10 + dai), DO, np.full((H, W), 0.72))
    v.to(than & (v.yy > 36) & (v.n > 0.5), ["#3a4a34", "#5c7048", "#8a9c62"], v.n)
    return v.vien().anh()


def khe_troi(khau=False):
    """Khe trời: cổng đá gãy ôm một vết rách đứng, sáng tím; khâu rồi thì vết rách khép lại, chỉ bạc bắt chéo."""
    W, H = 168, 176
    v = Ve(W, H)
    c = W / 2
    # hai trụ đá và mảnh vòm gãy
    for s in (-1, 1):
        x = c + s * 58
        tru = (np.abs(v.xx - x) < 13 + np.clip((v.yy - 120) / 12, 0, 4)) & (v.yy > (34 if s < 0 else 52)) & (v.yy < 164)
        v.to(tru, DA, 0.78 - (v.xx - x) / 34 - (v.yy - 30) / 260 + (v.n - 0.5) * 0.34)
        for y in range(58, 160, 21):
            v.to(tru & (np.abs(v.yy - y) < 1.0), DA, np.full((H, W), 0.08))
        v.to((np.abs(v.xx - x) < 19) & (v.yy >= 160) & (v.yy < 170), DA, 0.8 - (v.xx - x) / 60)
        v.to(tru & (v.yy > 128) & (v.n > 0.56), ["#4a3c5a", "#6c5684", "#9a7cb4"], v.n)
    d, th = np.hypot((v.xx - c), (v.yy - 62) * 1.05), np.arctan2(v.yy - 62, v.xx - c)
    vom = (d < 72) & (d > 48) & (v.yy < 50) & ((th < -2.02) | ((th > -1.1) & (th < -0.62)))
    v.to(vom, DA, 0.9 - (v.yy - 0) / 90 - (v.xx - c) / 240 + (v.n - 0.5) * 0.3)
    v.to(vom & (np.abs(d - 60) < 1.3), DA, np.full((H, W), 0.1))
    for x, y, r in ((c - 4, 12, 7), (c + 10, 22, 5), (c - 18, 26, 4)):  # đá vòm lơ lửng, chưa rơi hẳn
        k = v.da_giac([(x - r, y), (x - r * 0.3, y - r), (x + r, y - r * 0.4), (x + r * 0.7, y + r * 0.8), (x - r * 0.5, y + r)])
        v.to(k, DA, 0.9 - (v.yy - y + r) / (3 * r))
    v.vien()
    da = v.a[..., 3] > 0
    # vết rách
    u = np.clip((v.yy - 30) / 128, 0, 1)
    giua = c + np.sin(v.yy * 0.085) * 6 + np.sin(v.yy * 0.21) * 2.4
    rong = np.sin(u * math.pi) ** 0.8 * (3.2 if khau else 17) + (0 if khau else np.sin(v.yy * 0.55) * 1.6)
    trong = (np.abs(v.xx - giua) < rong) & (v.yy > 30) & (v.yy < 158) & ~da
    t = np.abs(v.xx - giua) / np.maximum(rong, 0.5)
    if khau:
        v.to(trong, KHE, 0.5 + 0.3 * (1 - t))
    else:
        v.to(trong, KHE, 0.02 + t**2.6 * 0.9 + (v.n - 0.5) * 0.22)
        for x, y in ((c - 3, 64), (c + 5, 88), (c - 6, 108), (c + 2, 126), (c + 1, 74), (c - 1, 98)):  # sao xa bên kia khe
            v.a[(np.abs(v.xx - x - 0.0) < 0.9) & (np.abs(v.yy - y) < 0.9) & trong] = (244, 226, 255, 255)
    # quầng mờ hai mép
    mep = (np.abs(v.xx - giua) < rong + (5 if khau else 7)) & (v.yy > 28) & (v.yy < 160) & ~trong & (v.a[..., 3] == 0)
    v.a[mep] = (196, 124, 244, 70)
    if khau:
        for i, y in enumerate(range(40, 152, 11)):  # mũi khâu bắt chéo
            gx = c + math.sin(y * 0.085) * 6 + math.sin(y * 0.21) * 2.4
            for s in (1, -1):
                m = v.net(gx - 10 * s, y - 4, gx + 10 * s, y + 5, 1.15)
                v.to(m, TO, 0.95 - np.abs(v.xx - gx) / 22)
    return v.anh()


def co_kho(im):
    """Cổ thụ chết khô: lấy cây cổ thụ sẵn có, tán lá thành đám tơ xám, giăng thêm mấy sợi từ tán xuống gốc."""
    a = np.array(im.convert("RGBA")).astype(float)
    H, W = a.shape[:2]
    yy, xx = np.mgrid[0:H, 0:W].astype(float)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    lum = r * 0.3 + g * 0.6 + b * 0.1
    la = (g > r * 1.02) & (a[..., 3] > 0)
    T = np.array([[int(x[i : i + 2], 16) for i in (1, 3, 5)] for x in ("#2c2832", "#55505f", "#8a8698", "#c4c2d2", "#eceaf4")], float)
    q = np.clip(lum / 175, 0, 0.999) * 4
    i = q.astype(int)
    f = (q - i)[..., None]
    a[la, :3] = (T[i] * (1 - f) + T[np.minimum(i + 1, 4)] * f)[la]
    go = ~la & (a[..., 3] > 0)
    a[go, :3] = (a[..., :3] * 0.45 + lum[..., None] * np.array([0.52, 0.48, 0.52]))[go]
    than = a[..., 3] > 0
    for k in range(9):  # tơ buông từ mép tán
        x0 = W * (0.1 + 0.1 * k)
        cot = than[:, int(x0)]
        if not cot.any():
            continue
        y0 = np.nonzero(cot)[0].max() if x0 < W * 0.3 or x0 > W * 0.7 else H * 0.5
        dai = H * (0.18 + 0.07 * (k * 7 % 4))
        s = (np.abs(xx - x0 - np.sin((yy - y0) * 0.09 + k) * 1.4) < 0.6) & (yy > y0 - 6) & (yy < min(H - 8, y0 + dai))
        a[s] = (222, 220, 236, 205)
    return Image.fromarray(np.clip(a, 0, 255).astype("uint8"))


def sprites():
    out = []

    def add(n, im, duoi=5):
        b = im.getbbox()
        out.append(("p/" + n, im, im.width / 2, b[3] - duoi + 1))

    add("to_nhen", to_nhen(), 5)
    add("to_nhen_hai", to_nhen(2), 5)
    add("ken_to", ken_to(), 4)
    add("ken_to_hai", ken_to(2), 4)
    add("moc_duong", moc_duong(), 6)
    add("moc_duong_gay", moc_duong(True), 6)
    add("khe_troi", khe_troi(), 12)
    add("khe_troi_khau", khe_troi(True), 12)
    return out


if __name__ == "__main__":
    ds = sprites()
    o = Image.new("RGB", (sum(d[1].width + 12 for d in ds) + 12, 196), (86, 88, 92))
    x = 12
    for _, im, _, _ in ds:
        o.paste(im, (x, 188 - im.height), im)
        x += im.width + 12
    o.resize((o.width * 2, o.height * 2), Image.NEAREST).save(os.path.join(os.path.dirname(os.path.abspath(__file__)), "ra", "vat-hiem-dia.png"))
