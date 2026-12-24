"""Sáu bí cảnh của U Nguyên, Hoàng Sa, Hải Châu cho khu_moi.py (T28, docs/32). Chạy: python cong-cu/hinh/khu_moi.py bc [--xem]

Mỗi bí cảnh là một khu kín: chỗ đi được là một mặt nạ, ngoài ra đều chặn (tường dây leo, vách mộ, dung nham, vực biển, vách hang).
Chỗ đặt linh quả, bẫy cát, cột lửa, xương sườn phải khớp src/data/bi-canh-moi.ts.
"""
import math

import numpy as np

from khu_hai_chau import BIEN
from khu_hoang_sa import CAT, XICH
from khu_moi import UNIT, Khu, hx, tn
from khu_u_nguyen import CHIEU, CO_MOC, quang_den

THU_MUC = "u-nguyen"
THU = dict(bc_van_dang="u-nguyen", bc_huyet_nguyet="u-nguyen", bc_sa_tang="hoang-sa", bc_hoa_linh="hoang-sa", bc_than_lau="hai-chau", bc_cu_kinh="hai-chau")
HINH_QUAI = {}


def bi_canh(id, ten, vung, w, h, seed, mau, mo, ra, amb):
    k = Khu(id, ten, vung, w, h, seed, mau, mo, instance=True, amb=amb, vien=[], deco=[], lang=True)
    k.wm = np.zeros((k.H, k.W), bool)
    k.cong("ra", *ra)
    k.spawn = (ra[0], ra[1] - 28)
    return k


def mau_(ds):
    return np.array([hx(c) for c in ds])


def bac(k, ds, lac=2.6, giua=1.4):
    """Chọn tông theo nhiễu, có chấm chuyển màu."""
    c = mau_(ds)
    t = ((k.n3 * 0.55 + k.n2 * 0.45 - 0.5) * lac + giua + k.bay4 * 0.5).astype(int)
    return c[np.clip(t, 0, len(ds) - 1)]


def e_(k, x, y, rx, ry):
    cx, cy = k.px(x, y)
    return np.hypot((k.xx - cx) / (rx * UNIT), (k.yy - cy) / (ry * UNIT))


def loi(k, pts, hw, uon=1.0):
    """Mặt nạ một lối đi quanh co."""
    ux = k.xx + (k.n2 - 0.5) * 30 * uon
    uy = k.yy + (k.n2 - 0.5) * 24 * uon
    d = np.full((k.H, k.W), 1e9, np.float32)
    for a, b in zip(pts, pts[1:]):
        d = np.minimum(d, tn.seg_dist(ux, uy, *k.px(*a), *k.px(*b)))
    return d < hw * UNIT


def o_vuong(k, x0, y0, x1, y1):
    X0, Y0 = k.px(x0, y0)
    X1, Y1 = k.px(x1, y1)
    return (k.xx >= X0) & (k.xx < X1) & (k.yy >= Y0) & (k.yy < Y1)


def bong_vach(k, B, dai=26, dam=0.5):
    """Bóng vách đổ xuống chân, đậm sát mép."""
    d = np.zeros(B.shape, np.float32)
    for i in range(1, dai):
        m = np.zeros_like(B)
        m[i:] = B[:-i]
        d = np.maximum(d, m * (1 - i / dai))
    k.a[~B] *= (1 - dam * d[..., None])[~B]


def lat_gach(k, m, kx, ky, khe="#000000", dam=0.45, lech=True):
    """Kẻ khe gạch chữ nhật lên mặt nạ, mỗi viên sáng tối khác nhau."""
    hang = (k.yy // ky).astype(int)
    x = k.xx + (hang % 2) * kx / 2 * lech
    cot = (x // kx).astype(int)
    sac = np.random.RandomState(k.seed).uniform(0.9, 1.1, (97, 89))[hang % 97, cot % 89]
    k.a[m] = (k.a * sac[..., None])[m]
    q = m & ((k.yy % ky < 2) | (x % kx < 2))
    k.a[q] = k.a[q] * (1 - dam) + hx(khe) * dam
    s = m & ((k.yy % ky >= 2) & (k.yy % ky < 3) | (x % kx >= 2) & (x % kx < 3))
    k.a[s] = np.minimum(255, k.a[s] * 1.12)


# ---------------------------------------------------------------- U Nguyên
QUA = [(170, 400), (580, 150), (990, 400)]


def bc_van_dang():
    k = bi_canh("bc_van_dang", "Vạn Đằng Mê Lộ", "truc", 1160, 880, 2801, CO_MOC, "Bí cảnh Vạn Đằng Mê Lộ (T28): mê lộ dây leo, ba linh quả ở ba ngả, sân Đằng Yêu ở giữa.",
                (580, 790, "un_truc", "bc_van_dang"), 0xA6BCA0)
    vong = [(580, 690), (440, 712), (300, 700), (170, 590), (165, 400), (185, 250), (320, 150), (580, 150), (840, 150), (975, 250), (995, 400), (990, 590), (860, 700), (720, 712), (580, 690)]
    s = loi(k, vong, 47) | loi(k, [(580, 800), (580, 420)], 46, 0.5)
    for q in ([(330, 150), (338, 300)], [(830, 150), (822, 300)], [(300, 700), (344, 560)], [(860, 700), (816, 560)], [(170, 590), (80, 700)], [(990, 590), (1080, 700)]):
        s |= loi(k, q, 42)
    for x, y in QUA:
        s |= e_(k, x, y, 92, 70) + (k.n3 - 0.5) * 0.2 < 1
    s |= e_(k, 580, 420, 176, 134) + (k.n3 - 0.5) * 0.12 < 1
    s &= o_vuong(k, 40, 62, 1120, 846)
    s = tn.bin_open(s, 4)
    k.lop_nen(1.5, 0.08)
    # nền rừng ẩm: đất, rêu, lá mục; giữa lối mòn hơn
    lo = bac(k, ["#3a3a2c", "#474534", "#56523c", "#645f46"])
    k.a[s] = lo[s]
    r = s & (k.n2 > 0.55)
    k.a[r] = k.a[r] * 0.45 + bac(k, ["#2c4a38", "#375a40", "#447048"])[r] * 0.55
    k.dirt = s & (k.n2 < 0.42)
    # sân giữa lát đá cổ nứt vỡ
    e = e_(k, 580, 420, 150, 112)
    d = (e + (k.n3 - 0.5) * 0.3 < 1) & s
    k.a[d] = bac(k, ["#4a5852", "#5a6a62", "#6d7e72", "#82937f"])[d]
    lat_gach(k, d, 46, 30, "#1c2824", 0.6)
    k.a[d & (k.n2 > 0.6)] = k.a[d & (k.n2 > 0.6)] * 0.5 + hx("#3f6a42") * 0.5
    for q in (0.98, 0.62):
        v = s & (np.abs(e - q) < 0.012)
        k.a[v] = hx("#8fc07a") * 0.6 + k.a[v] * 0.4
    # tường dây leo cao: mặt trên là lá, mặt đứng là thân dây xoắn
    M = ~s
    B = k.vach(M, ["#1a3424", "#22452c", "#2f5c36", "#417a40"], ["#121c16", "#1d2c1e", "#2c4228", "#3f5c32", "#56783e"], 36)
    # dây xoắn dọc mặt tường
    mat = B & ~tn.bin_open(tn.bin_close(M, 3), 3)
    x = np.abs(((k.xx + np.sin(k.yy * 0.16 + k.n1 * 20) * 7 + k.n2 * 26) % 21) - 10)
    k.a[mat & (x < 2.6)] = hx("#5e8042")
    k.a[mat & (x >= 2.6) & (x < 3.8)] = hx("#0e1710")
    # tán lá trên đỉnh tường: từng túm lá, hoa tím hồng lốm đốm
    top = np.argwhere(M[8:-10:1, 8:-10:1][::7, ::7]) * 7 + 8
    k.rs.shuffle(top)
    la = [hx(c) for c in ("#2b5a34", "#3a7440", "#54944a", "#7cb45a")]
    for y, x in top[: int(len(top) * 0.9)]:
        y, x = int(y + k.rs.randint(-3, 4)), int(x + k.rs.randint(-3, 4))
        c = la[k.rs.randint(0, 4)]
        n = k.rs.randint(3, 6)
        k.a[y, x : x + n] = c
        k.a[y + 1, x + 1 : x + n + 1] = c * 0.86
        k.a[y + 2, x + 2 : x + n] = c * 0.6
    for y, x in top[:260]:
        c = hx(["#d86a9c", "#b07ae0", "#f0d070"][k.rs.randint(0, 3)])
        k.a[y : y + 3, x - 1 : x + 4] = c
        k.a[y - 1 : y + 4, x : x + 3] = c
        k.a[y + 1, x + 1] = hx("#fff2c0")
    bong_vach(k, B, 30, 0.42)
    # dây leo bò từ chân tường ra lối
    for y, x in np.argwhere((tn.bin_dilate(B, 2) & ~B)[::1, ::1])[:: 97]:
        th = k.rs.uniform(0.3, 2.8)
        for i in range(k.rs.randint(10, 34)):
            th += k.rs.uniform(-0.3, 0.3)
            y2, x2 = int(y + math.sin(th) * i), int(x + math.cos(th) * i)
            if 0 < y2 < k.H - 3 and 0 < x2 < k.W - 3 and not B[y2, x2]:
                k.a[y2 : y2 + 2, x2 : x2 + 2] = hx("#4d7a3c") * (1.1 if i % 5 else 0.7)
    for p, r, c in [((x, y), 120, "#ffb060") for x, y in QUA] + [((580, 420), 190, "#8fe08a")]:
        k.quang(p[0], p[1], r, c, 0.2)
    k.chan = B
    k.spots.append(dict(id="ruong", x=580, y=470, r=30))
    for f, x, y in [("day_gai", 548, 616), ("day_gai", 580, 622), ("day_gai", 612, 616), ("column_reu", 470, 350), ("column_reu", 690, 350), ("column_reu", 448, 470), ("column_reu", 712, 470), ("statue", 338, 290), ("stele", 822, 292), ("ruins_reu", 350, 560),
                    ("shrine", 812, 556), ("mushroom", 128, 384), ("mushroom", 214, 444), ("mushroom", 520, 134), ("mushroom", 640, 190), ("mushroom", 1040, 372), ("mushroom", 950, 452), ("lingzhi", 100, 676), ("lingzhi", 1058, 676), ("mushroom", 420, 742),
                    ("mushroom", 742, 742), ("mushroom", 250, 200), ("mushroom", 906, 206), ("lingzhi", 500, 330), ("lingzhi", 664, 520), ("mushroom", 626, 742), ("mushroom", 534, 742), ("lamp", 544, 776), ("lamp", 616, 776)]:
        k.dat(f, x, y, light=f in ("lamp",))
    quang_den(k, 0.3)
    k.vien_toi(0.45)
    return k


def bc_huyet_nguyet():
    k = bi_canh("bc_huyet_nguyet", "Huyết Nguyệt Lâm", "truc", 960, 720, 2802, CHIEU, "Bí cảnh Huyết Nguyệt Lâm (T28): khoảng rừng chết quanh vũng nước soi trăng đỏ, trụ qua ba phút.",
                (480, 640, "un_chieu", "bc_huyet_nguyet"), 0xB8A0B4)
    s = e_(k, 480, 356, 400, 268) + (k.n2 - 0.5) * 0.24 + (k.n3 - 0.5) * 0.08 < 1
    s |= loi(k, [(480, 560), (480, 690)], 62, 0.6)
    s &= o_vuong(k, 40, 62, 920, 690)
    k.lop_nen(1.6, 0.1)
    k.a[:] = bac(k, ["#1c1a22", "#24202a", "#2c2732", "#352f3a"])
    dat = bac(k, ["#473d42", "#55494d", "#645658", "#746463"])
    k.a[s] = dat[s]
    k.manh(["#4e3038", "#5e3a40"], 0.58, "n2", mask=s, dam=0.65); k.nut("#362a30", 0.007, "n3", s)
    k.dirt = s & (k.n1 > 0.5)
    # mặt trăng đỏ in trong vũng nước nông giữa rừng
    e = e_(k, 480, 350, 132, 96) + (k.n2 - 0.5) * 0.10 + (k.n3 - 0.5) * 0.05
    vung = e < 1
    k.a[vung] = bac(k, ["#1c1424", "#28182c", "#341c34"])[vung]
    m = np.hypot((k.xx - k.px(480, 350)[0]) / (92 * UNIT), (k.yy - k.px(480, 350)[1]) / (66 * UNIT))
    song = m + np.sin(k.yy * 0.42 + k.n2 * 7) * 0.02
    tr = (song < 1) & vung
    k.a[tr] = bac(k, ["#8c2420", "#a8322a", "#c44a36", "#dc6a48"], 2.4, 1.6)[tr]
    hoc = tr & ((np.hypot(k.xx - k.px(446, 336)[0], (k.yy - k.px(446, 336)[1]) * 1.3) < 26) | (np.hypot(k.xx - k.px(512, 368)[0], (k.yy - k.px(512, 368)[1]) * 1.3) < 34) | (np.hypot(k.xx - k.px(506, 318)[0], (k.yy - k.px(506, 318)[1]) * 1.3) < 15))
    k.a[hoc] *= 0.78
    q = tr & ((k.yy.astype(int) + (k.n2 * 30).astype(int)) % 13 < 2)
    k.a[q] = k.a[q] * 0.62 + hx("#f8a880") * 0.38
    mep = vung & ~tn.bin_erode(vung, 3)
    k.a[mep] = hx("#7a5058")
    n = tn.bin_dilate(vung, 5) & ~vung
    k.a[n] = k.a[n] * 0.6
    # đầm lầy tối bao quanh
    k.wm = tn.bin_open(~s, 3)
    k.mau = dict(k.mau, w=["#170f1c", "#22141f", "#331b28", "#6a3440"], shore="#3a2c30", moss="#4a3a40")
    k.ve_nuoc(7, "dam")
    # rễ khô bò trên đất, máu trăng loang
    k.re_cay(200, 250, 80, 8, ("#1a1216", "#2c2024", "#443236", "#5e464a"))
    k.re_cay(770, 440, 80, 8, ("#1a1216", "#2c2024", "#443236", "#5e464a"))
    k.quang(480, 350, 300, "#d83a2c", 0.42)
    k.co(1400, 500, s)
    k.spots.append(dict(id="ruong", x=480, y=452, r=30))
    k.kho_ = []
    cay = [("snag_dam", 130, 300), ("snag_dam", 170, 420), ("snag", 220, 200), ("snag_dam", 320, 140), ("snag", 430, 112), ("snag_dam", 560, 118), ("snag", 660, 150), ("snag_dam", 760, 210), ("snag", 822, 320), ("snag_dam", 800, 440), ("snag", 720, 540),
           ("snag_dam", 250, 520), ("snag", 340, 580), ("snag_dam", 610, 584), ("grave", 300, 230), ("grave", 356, 206), ("grave", 640, 236), ("skull", 250, 330), ("bones", 700, 330), ("stele", 480, 178), ("bones", 370, 480), ("skull", 590, 500),
           ("stump", 210, 330), ("stump", 742, 380), ("lamp", 432, 632), ("lamp", 528, 632), ("thorn", 160, 356), ("thorn", 666, 470), ("thorn", 296, 420), ("grave", 690, 260)]
    for f, x, y in cay:
        k.dat(f, x, y, fx=x > 480, light=f == "lamp")
    k.bong_cay(None, 0.3)
    quang_den(k, 0.3)
    k.vien_toi(0.55)
    return k


# ---------------------------------------------------------------- Hoàng Sa
HO = [(530, 566, 46), (376, 300, 54), (684, 300, 54), (530, 420, 54)]
PHIEN = [(158, 345), (902, 345)]


def bc_sa_tang():
    k = bi_canh("bc_sa_tang", "Sa Táng Địa Cung", "viem", 1060, 760, 2803, CAT, "Bí cảnh Sa Táng Địa Cung (T28): lăng mộ dưới cát, bốn hố cát lún, hai phiến đá tắt bẫy, ngai Thi Vương.",
                (530, 680, "hs_thanh", "bc_sa_tang"), 0xB49A78)
    s = o_vuong(k, 244, 190, 816, 506) | o_vuong(k, 96, 262, 260, 428) | o_vuong(k, 800, 262, 964, 428) | o_vuong(k, 450, 490, 610, 716) | o_vuong(k, 420, 118, 640, 200)
    k.a = bac(k, ["#2a1e18", "#33251c", "#3d2d21"], 2, 1.2).astype(float)
    san = bac(k, ["#8a6c4a", "#9a7b55", "#aa8a61", "#b9996e"], 2.2, 1.5)
    k.a[s] = san[s]
    lat_gach(k, s, 62, 44, "#3e2c1c", 0.6)
    # thảm hoa văn dọc điện: dải viền son, ô vuông lồng nhau
    x0, y0 = k.px(530, 0)
    dai = s & (np.abs(k.xx - x0) < 52 * UNIT) & (k.yy > k.px(0, 130)[1]) & (k.yy < k.px(0, 700)[1])
    k.a[dai] = k.a[dai] * 0.55 + hx("#7a3426") * 0.45
    for q, c in ((52, "#e0b45a"), (47, "#5a2018"), (44, "#e0b45a")):
        v = s & (np.abs(np.abs(k.xx - x0) - q * UNIT) < 1.6) & (k.yy > k.px(0, 130)[1])
        k.a[v] = hx(c)
    o = np.maximum(np.abs(k.xx - x0), np.abs((k.yy % 116) - 58)) if False else np.abs(k.xx - x0) + np.abs((k.yy % 124) - 62)
    v = dai & ((np.abs(o - 50) < 2) | (np.abs(o - 32) < 1.4) | (o < 6))
    k.a[v] = hx("#d8a850") * 0.8 + k.a[v] * 0.2
    # chữ khắc và vết nứt trên gạch
    k.nut("#5e4630", 0.006, "n2", s)
    # miệng hố cát: lòng phễu tối dần, cát tràn quanh
    for x, y, r in HO:
        e = e_(k, x, y, r, r * 0.72) + (k.n3 - 0.5) * 0.14
        tran_ = s & (e < 1.24)
        k.a[tran_] = k.a[tran_] * 0.35 + bac(k, ["#b98f58", "#c99e64", "#d8af74"])[tran_] * 0.65
        lo = s & (e < 1)
        c = mau_(["#6a4a2c", "#8a6238", "#a87c48", "#c49858"])
        k.a[lo] = c[np.clip((e * 4 + np.sin(e * 24 + k.n2 * 5) * 0.4 + k.bay4 * 0.4).astype(int), 0, 3)][lo]
        k.a[s & (np.abs(e - 1) < 0.03)] = hx("#e6c48c")
    # phiến đá tắt bẫy: bệ tròn khắc mặt trời
    for x, y in PHIEN:
        e = e_(k, x, y, 34, 25)
        th = np.arctan2((k.yy - k.px(x, y)[1]) / 0.74, k.xx - k.px(x, y)[0])
        k.a[e < 1.12] = hx("#4c3a28")
        m = e < 1
        k.a[m] = bac(k, ["#7f8a86", "#949f98", "#aab4aa"])[m]
        k.a[m & ((np.abs(e - 0.86) < 0.04) | (np.abs(e - 0.34) < 0.05) | ((e > 0.44) & (e < 0.76) & (np.abs(np.sin(th * 6)) > 0.93)))] = hx("#e8bc58")
    M = ~s
    B = k.vach(M, ["#4a3826", "#584430", "#66503a"], ["#3c2a1c", "#5c422a", "#7c5a38", "#9a744a", "#b48e60"], 46)
    # tường khắc: hàng gạch, băng chữ sơn xanh và son
    M2 = tn.bin_open(tn.bin_close(M, 3), 3)
    mat = B & ~M2
    dd = np.zeros((k.H, k.W), np.int16)
    for i in range(1, 47):
        m = np.zeros_like(M2)
        m[i:] = M2[:-i]
        dd[m & ~M2 & (dd == 0)] = i
    k.a[mat & (dd % 15 < 2)] *= 0.62
    k.a[mat & (((k.xx + (dd // 15) * 17) % 34) < 2)] *= 0.62
    bang = mat & (dd > 15) & (dd < 30)
    k.a[bang] = k.a[bang] * 0.6 + hx("#c8a468") * 0.4
    kh = (k.xx // 11).astype(int)
    chu = np.random.RandomState(5).randint(0, 5, 400)[kh % 400]
    u, w = k.xx % 11, dd - 17
    net = ((chu == 0) & (np.hypot(u - 5, w - 5) < 3.6)) | ((chu == 1) & ((np.abs(u - 5) < 1) | (np.abs(w - 3) < 1) & (np.abs(u - 5) < 4))) | ((chu == 2) & (np.abs(w - 5 - np.sin(u) * 2) < 1.2)) | ((chu == 3) & (np.abs(u - 5) < (w - 1) * 0.5) & (w < 9)) | ((chu == 4) & ((w % 4) < 1.4) & (np.abs(u - 5) < 3.6))
    k.a[bang & net] = np.where((kh % 3 == 0)[..., None], hx("#2f6f86"), np.where((kh % 3 == 1)[..., None], hx("#a03c28"), hx("#4a3220")))[bang & net]
    top = tn.bin_erode(M2, 3)
    k.a[M2 & ~top] = hx("#8c7350")
    bong_vach(k, B, 34, 0.5)
    # xa mép tường thì tối hẳn: lòng đất
    xa = tn.edt(M2[::4, ::4], 40)
    xa = np.kron(xa, np.ones((4, 4)))[: k.H, : k.W]
    k.a *= (1 - np.clip((xa - 4) / 16, 0, 0.86))[..., None]
    k.chan = B
    k.dirt = s
    k.spots.append(dict(id="ruong", x=530, y=300, r=30))
    for f, x, y in [("column_cat", 300, 262), ("column_cat", 760, 262), ("column_cat", 300, 462), ("column_cat", 760, 462), ("column_cat", 452, 262), ("column_cat", 608, 262), ("quan_tai", 330, 232), ("quan_tai_mo", 730, 236), ("quan_tai", 470 - 26, 190 - 8),
                    ("quan_tai_mo", 640 - 20, 186), ("statue_cat", 482, 152 + 6), ("statue_cat", 578, 158), ("tripod", 278, 400), ("tripod", 782, 400), ("lamp", 408, 232), ("lamp", 652, 232), ("lamp", 268, 488), ("lamp", 792, 488), ("lamp", 470, 540),
                    ("lamp", 590, 540), ("lamp", 122, 308), ("lamp", 938, 308), ("vchest", 122, 404), ("vwine", 212, 296), ("vwine", 850, 296), ("vchest", 936, 404), ("skull", 420, 380), ("bones", 640, 392), ("bones", 180, 404), ("skull", 580, 640),
                    ("vwine", 474, 652), ("vwine", 586, 668 - 20)]:
        k.dat(f, x, y, fx=x > 530, light=f == "lamp" and y < 300)
    quang_den(k, 0.42)
    k.vien_toi(0.6)
    return k


COT_NGANG = [230, 318, 406, 494]
COT_DOC = [250, 365, 480, 595, 710]


def bc_hoa_linh():
    k = bi_canh("bc_hoa_linh", "Hỏa Linh Hạp", "viem", 960, 720, 2804, XICH, "Bí cảnh Hỏa Linh Hạp (T28): lòng hẻm giữa sông lửa, khe nứt ngang dọc phun lửa theo nhịp.",
                (480, 640, "hs_thach", "bc_hoa_linh"), 0xB88A7C)
    s = e_(k, 480, 360, 372, 236) + (k.n2 - 0.5) * 0.26 + (k.n3 - 0.5) * 0.1 < 1
    s |= loi(k, [(480, 560), (480, 690)], 62, 0.7)
    s &= o_vuong(k, 40, 62, 920, 690)
    k.lop_nen(1.6, 0.12)
    k.a[s] = bac(k, ["#5a3530", "#69403a", "#7a4c42", "#8c5a4c"])[s]
    k.manh(["#46302e", "#523834"], 0.6, "n2", mask=s, dam=0.75)
    k.nut("#2c1a1c", 0.009, "n3", s)
    k.nut("#2c1a1c", 0.006, "n2", s)
    # khe nứt phun lửa: rãnh đen, lòng than đỏ, mép đá đội lên
    for ds, doc in ((COT_NGANG, 0), (COT_DOC, 1)):
        for v in ds:
            t = k.xx if not doc else k.yy
            tam = (k.px(0, v)[1] if not doc else k.px(v, 0)[0]) + np.sin(t * 0.045 + v) * 6 + np.sin(t * 0.13 + v * 2) * 3
            d = np.abs((k.yy if not doc else k.xx) - tam)
            w = 5.5 + np.sin(t * 0.08 + v) * 2
            trong = s & (e_(k, 480, 360, 350, 216) < 1)
            m = trong & (d < w)
            k.a[trong & (d < w + 5)] *= 0.72
            k.a[trong & (np.abs(d - w - 3) < 1)] = hx("#a8705a")
            k.a[m] = hx("#1c0e10")
            k.a[trong & (d < w - 2.6)] = hx("#a8321a")
            k.a[trong & (d < w - 4.4) & (k.n3 > 0.42)] = hx("#ff8a30")
    # sông lửa hai bên, vách đá đỏ phía bắc
    k.wm = tn.bin_open(~s, 3)
    bac_ = k.wm & (k.yy < k.px(0, 150)[1] + (k.n2 - 0.5) * 60)
    k.wm &= ~bac_
    k.ve_nuoc(7, "dung_nham")
    B = k.vach(bac_, ["#6a3a30", "#7c463a", "#8e5444"], ["#321a1c", "#4a2826", "#66382f", "#844a3a", "#a05e46"], 58)
    k.chan = B
    bong_vach(k, B, 24, 0.4)
    k.dirt = s
    k.spots.append(dict(id="ruong", x=480, y=440, r=30))
    for f, x, y in [("cot_da", 180, 300), ("cot_da_nho", 212, 420), ("cot_da", 770, 280), ("cot_da_nho", 758, 440), ("lava", 300, 186 + 20), ("lava", 650, 204), ("lava", 196, 362), ("lava", 786, 372), ("spike", 330, 560), ("spike", 640, 560), ("spike", 250, 512),
                    ("copper", 716, 500), ("skull", 420, 268), ("bones", 560, 456), ("skull", 300, 366), ("lamp", 432, 630), ("lamp", 528, 630), ("lava", 400, 580), ("lava", 566, 580)]:
        k.dat(f, x, y, fx=x > 480, light=f == "lamp")
    for p in k.props:
        if p["f"] == "lava":
            k.quang(p["x"], p["y"], 60, "#ff7a2c", 0.4)
    quang_den(k, 0.3)
    k.vien_toi(0.5)
    return k


# ---------------------------------------------------------------- Hải Châu
def bc_than_lau():
    k = bi_canh("bc_than_lau", "Thận Lâu Hải Cung", "dao", 960, 720, 2805, BIEN, "Bí cảnh Thận Lâu Hải Cung (T28): sân ngọc của hải cung dưới đáy biển, nước dâng thu hẹp dần.",
                (480, 640, "hc_van", "bc_than_lau"), 0x9CC0D0)
    CX, CY, R = 480, 350, 340
    cx, cy = k.px(CX, CY)
    dx, dy = (k.xx - cx) / UNIT, (k.yy - cy) / UNIT / 0.72
    r, th = np.hypot(dx, dy), np.arctan2(dy, dx)
    # đáy biển: cát lam, rãnh sâu tối dần
    k.a = bac(k, ["#123a56", "#184866", "#205878", "#2a6a88"], 2.6, 1.6).astype(float)
    g = np.abs(((k.yy + k.xx * 0.25 + k.n2 * 90) % 16) - 8) < 1.2
    k.a[g & (k.n3 > 0.4)] *= 1.12
    s = (r < R) | o_vuong(k, 416, 560, 544, 690)
    san = bac(k, ["#3f7f8a", "#4d929a", "#5ea6a8", "#74bab4"], 2.0, 1.5)
    k.a[s] = san[s]
    # sân ngọc lát theo vành, mỗi vành so le
    vanh = ((70, 112, 14), (112, 156, 20), (196, 244, 30), (244, 296, 36), (296, R - 8, 44))
    khe = np.zeros_like(s)
    for i, (r0, r1, n) in enumerate(vanh):
        le = (i % 2) * math.pi / n
        o = np.floor((th + le) * n / (2 * math.pi) + 0.5).astype(int) % n
        sac = np.array([k.rs.uniform(0.88, 1.1) for _ in range(n)])
        m = (r > r0) & (r < r1)
        k.a[m] = (k.a * sac[o][..., None])[m]
        q = np.abs(((th + le) * n / (2 * math.pi)) % 1.0 - 0.5) * 2 * math.pi / n * r
        khe |= m & (q > math.pi / n * r - 0.9)
        khe |= np.abs(r - r0) < 0.9
    k.a[khe & s] = hx("#1f525e")
    # vành sóng khắc vàng 156..196
    m = (r > 158) & (r < 194)
    k.a[m] = k.a[m] * 0.4 + hx("#1d4a66") * 0.6
    t = (th * 18 / (2 * math.pi)) % 1.0
    song = m & ((np.abs(np.hypot((t - 0.45) * 2.4 * 26, r - 172) - 11) < 1.5) & ((t > 0.45) | (r < 176)) | (np.abs(r - 184 - np.sin(t * 2 * math.pi) * 4) < 1.4))
    k.a[song] = hx("#e6c878")
    for q in (70, 156, 196, R - 6):
        k.a[np.abs(r - q) < 1.8] = hx("#e6c878")
        k.a[np.abs(r - q - 2.6) < 0.8] = hx("#1b4450")
    # hoa sen ngọc giữa sân
    canh = np.abs(np.cos(th * 4)) ** 0.7
    m = r < 26 + canh * 36
    k.a[m] = bac(k, ["#b8d8d0", "#d0e8dc", "#e8f6ea"])[m]
    k.a[(np.abs(r - 26 - canh * 36) < 1.5)] = hx("#3a8088")
    m = r < 40 * np.abs(np.cos(th * 4 + math.pi / 2)) ** 0.8
    k.a[m] = bac(k, ["#8cc4c0", "#a8d8cc"])[m]
    k.a[r < 13] = hx("#f0d48a")
    k.a[np.abs(r - 13) < 1.4] = hx("#8a6a2c")
    # bậc nam ra cửa
    b = s & (r >= R - 2)
    k.a[b] = np.where(((k.yy // 13).astype(int) % 2 == 0)[..., None], hx("#5ea6a8"), hx("#4d929a"))[b]
    k.a[b & (k.yy % 13 < 2)] = hx("#a8dcd0")
    # ánh nước lay trên sân
    a1 = np.abs(np.sin(k.xx * 0.036 + k.n2 * 9) + np.sin(k.yy * 0.05 + k.n1 * 9 + k.xx * 0.012))
    c = a1 < 0.055
    k.a[c] = np.minimum(255, k.a[c] * 1.22 + 10)
    k.nut("#2c6470", 0.004, "n2", s)
    # rìa sân: gờ đá rồi vực
    n = tn.bin_dilate(s, 9) & ~s
    k.a[n] = hx("#2c6a78")
    k.a[n & ~tn.bin_dilate(s, 6)] = hx("#1b4858")
    M = ~tn.bin_dilate(s, 9)
    d = np.kron(tn.edt(M[::4, ::4], 60), np.ones((4, 4)))[: k.H, : k.W]
    k.a *= (1 - np.clip(d / 46, 0, 0.55))[..., None]
    k.chan = ~s
    k.dirt = s
    k.spots.append(dict(id="ruong", x=480, y=420, r=30))
    # cột ngọc quanh rìa, san hô, trai ngọc
    for i in range(14):
        a = i * 2 * math.pi / 14 + math.pi / 14
        x, y = CX + math.cos(a) * 322, CY + math.sin(a) * 322 * 0.72
        if abs(x - CX) < 76 and y > CY:
            continue
        k.dat("cot_ngoc_gay" if i in (3, 8, 11) else "cot_ngoc", x, y, r=12, fx=x > CX)
    for f, x, y in [("trai_ngoc", 300, 262), ("trai_ngoc", 664, 262), ("trai_ngoc", 312, 470), ("trai_ngoc", 650, 470), ("san_ho", 238, 330), ("san_ho_tim", 724, 336), ("san_ho_vang", 246, 400), ("san_ho", 712, 412), ("lamp", 428, 628), ("lamp", 532, 628),
                    ("san_ho_tim", 400, 158 + 4), ("san_ho_vang", 560, 162)]:
        k.dat(f, x, y, r=11 if f == "trai_ngoc" else 6, fx=x > 480, light=f == "lamp")
    for p in k.props:
        if p["f"] == "trai_ngoc":
            k.quang(p["x"], p["y"], 60, "#bfe8ff", 0.4)
    k.quang(480, 350, 260, "#8ff0e0", 0.22)
    quang_den(k, 0.26)
    k.vien_toi(0.6)
    return k


SUON = [380, 540, 700, 860, 1020]


def bc_cu_kinh():
    k = bi_canh("bc_cu_kinh", "Cự Kình Cốt Động", "dao", 1360, 620, 2806, BIEN, "Bí cảnh Cự Kình Cốt Động (T28): lòng hang nằm trong bộ xương cá voi, sườn dựng hai hàng chắn đạn.",
                (1235, 330, "hc_dao", "bc_cu_kinh"), 0x8FA6B8)
    k.spawn = (1190, 330)
    # lòng hang thuôn hai đầu
    X, Y = k.px(0, 0)
    ux, uy = (k.xx - X) / UNIT, (k.yy - Y) / UNIT
    rong = 172 * np.clip(1 - ((ux - 690) / 640) ** 4, 0, 1) ** 0.5
    s = np.abs(uy - 330 + (k.n2 - 0.5) * 44 + (k.n3 - 0.5) * 14) < rong
    s &= (ux > 40) & (ux < 1300)
    s |= e_(k, 1215, 330, 96, 78) + (k.n2 - 0.5) * 0.2 < 1
    k.a = bac(k, ["#141a26", "#1a2230", "#222c3c"], 2, 1.2).astype(float)
    k.a[s] = bac(k, ["#3a4650", "#46535c", "#53626a", "#62727a"])[s]
    # cát trắng xương vụn phủ giữa hang, rêu biển hai bên
    k.manh(["#7c8a88", "#8e9c96", "#a2aea4"], 0.52, "n2", mask=s & (np.abs(uy - 330) + (k.n1 - 0.5) * 150 + (k.n3 - 0.5) * 40 < 100), dam=0.55)
    k.manh(["#2c5a58", "#37706a"], 0.6, "n3", mask=s & (np.abs(uy - 330) + (k.n1 - 0.5) * 120 > 96), dam=0.6)
    # xương sống chạy dọc nền hang: từng đốt nhô khỏi cát
    for x in range(250, 1150, 44):
        px, py = k.px(x, 330)
        e = np.hypot((k.xx - px) / 28, (k.yy - py) / 21)
        m = s & (e < 1.12)
        k.a[m] *= 0.72
        m = s & (e < 1)
        c = mau_(["#7f8c88", "#a4b0a6", "#c8d0c0", "#e4e8d6"])
        k.a[m] = c[np.clip((2.6 - (k.yy - py) / 11 - (k.xx - px) / 40 + (k.n3 - 0.5) * 1.6 + k.bay4 * 0.6).astype(int), 0, 3)][m]
        k.a[s & (np.abs(e - 0.55) < 0.05)] = hx("#7a8884")
        for sg in (-1, 1):  # gai ngang hai bên đốt
            q = s & (np.abs(k.xx - px + sg * (k.yy - py) * 0.18) < 4 - np.abs(k.yy - py) * 0.05) & (sg * (k.yy - py) > 19) & (sg * (k.yy - py) < 52)
            k.a[q] = hx("#b4beb0")
            k.a[q & (k.xx - px < -1)] = hx("#8a9690")
    # bóng sườn vắt ngang trần đổ xuống nền
    for x in SUON:
        px = k.px(x, 0)[0]
        d = np.abs(k.xx - px - 26 * np.cos((uy - 330) / 172 * math.pi / 2) * UNIT)
        k.a[s & (d < 15)] *= 0.8
    # vách hang
    M = ~s
    B = k.vach(M, ["#1b2432", "#232e3e", "#2d3a4c"], ["#10161f", "#1a2430", "#283644", "#3a4b5a", "#506472"], 62)
    bong_vach(k, B, 34, 0.5)
    # rong rủ và san hô sáng trên vách
    M2 = tn.bin_open(tn.bin_close(M, 3), 3)
    mep = np.argwhere(np.roll(M2, 1, 0) & ~M2)
    k.rs.shuffle(mep)
    for y, x in mep[:420]:
        L = k.rs.randint(6, 34)
        c = hx(["#2f7a6a", "#3f9a80", "#256058"][k.rs.randint(0, 3)])
        for i in range(L):
            q = int(x + math.sin(i * 0.3 + x) * 1.6)
            if y + i < k.H and 0 < q < k.W - 2:
                k.a[y + i, q : q + 2] = c * (1.05 - i / L * 0.4)
    for y, x in mep[420:444]:
        k.a[y + 14 : y + 18, x - 2 : x + 3] = hx("#8ff0f0")
        k.quang((x - X) / UNIT, (y + 16 - Y) / UNIT, 26, "#4ac0d8", 0.24)
    xa = np.kron(tn.edt(M2[::4, ::4], 40), np.ones((4, 4)))[: k.H, : k.W]
    k.a *= (1 - np.clip((xa - 5) / 20, 0, 0.8))[..., None]
    k.chan = B
    k.dirt = s
    k.spots.append(dict(id="ruong", x=690, y=330, r=30))
    k.dat("dau_kinh", 214, 300, r=26)
    for i, x in enumerate(SUON):
        k.dat("suon", x, 238, r=13)
        k.dat("suon", x + (24 if i % 2 else -24), 436, r=13, fx=i % 2 == 0)
    for f, x, y in [("quartz", 300, 452), ("quartz", 470, 470), ("quartz", 940, 214), ("quartz", 1100, 238), ("quartz", 616, 208), ("quartz", 780, 474), ("quartz", 1110, 440), ("skull", 450, 380), ("bones", 640, 290), ("bones", 830, 390), ("bones", 1080, 380),
                    ("san_ho", 1160, 250), ("san_ho_tim", 330, 200 + 14), ("san_ho", 560, 476), ("san_ho_vang", 1000, 466), ("lamp", 1190, 286), ("lamp", 1190, 388)]:
        k.dat(f, x, y, fx=x > 690, light=f == "lamp" or x in (300, 1100, 616, 780))
    quang_den(k, 0.34)
    k.quang(262, 300, 170, "#4ac0d8", 0.36)
    k.vien_toi(0.5)
    return k


KHU = {f.__name__: f for f in (bc_van_dang, bc_huyet_nguyet, bc_sa_tang, bc_hoa_linh, bc_than_lau, bc_cu_kinh)}
