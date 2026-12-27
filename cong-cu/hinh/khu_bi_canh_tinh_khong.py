"""Bốn bí cảnh Tinh Không Cổ Chiến Trường (T100) cho khu_moi.py. Chạy: python cong-cu/hinh/khu_moi.py bcct [--xem]

Mỗi bí cảnh là một sân kín 960x640; tọa độ spawnPts, bossAt, lò nóng, cọc xích, đèn tủy và trụ thu lôi khớp src/data/bi-canh-hoa-than.ts.
Chỉ dùng mã hình p/... đã có trong src/data/khung-ve.ts; quầng sáng giữ nhẹ (quang_den 0,12..0,16).
"""
import math

import numpy as np

from khu_bi_canh import bac, bi_canh, bong_vach, e_, lat_gach, mau_, o_vuong
from khu_hoang_sa import XICH
from khu_moi import UNIT, hx, tn
from khu_phu_chau import bien_may, bui_sao
from khu_tinh_khong import COT, GIAP, HAM, MON, SAO_HAM, SAO_MON
from khu_u_nguyen import quang_den

THU_MUC = "tinh-khong"
NHOM_MA = "bcct"
HINH_QUAI = {}

# Tọa độ luật riêng khớp chính xác với src/data/bi-canh-hoa-than.ts
LO_TAM = (480, 340)
LO_NONG = [(210, 220, 48), (750, 220, 48), (210, 480, 48), (750, 480, 48)]
COC_XICH = [(300, 260), (660, 260), (300, 440), (660, 440)]
DEN_TUY = [(480, 210), (270, 440), (690, 440)]
TRU_LOI = [(240, 230), (720, 230), (480, 500)]


def _san_bo_goc(k, x0, y0, x1, y1, cat=54):
    """Mặt sân chữ nhật vát bốn góc có thêm bậc cửa ra ở phía nam."""
    X, Y = k.px(0, 0)
    ux = (k.xx - X) / UNIT
    uy = (k.yy - Y) / UNIT
    s = (ux >= x0) & (ux <= x1) & (uy >= y0) & (uy <= y1)
    s &= (ux - x0) + (uy - y0) >= cat
    s &= (x1 - ux) + (uy - y0) >= cat
    s &= (ux - x0) + (y1 - uy) >= cat
    s &= (x1 - ux) + (y1 - uy) >= cat
    s |= o_vuong(k, 410, 520, 550, 606)
    return s


def _vong_khac(k, x, y, r, mau, det=0.72, dam=0.7, day=2.2):
    """Vẽ một vòng tròn khắc sáng nhẹ trên nền đất."""
    cx, cy = k.px(x, y)
    d = np.hypot(k.xx - cx, (k.yy - cy) / det)
    m = np.abs(d - r * UNIT) < day
    k.a[m] = k.a[m] * (1 - dam) + hx(mau) * dam


# ================================================================ 1. Đoạn Kiếm Tàn Lô
def bc_kiem_lo():
    mau_lo = dict(GIAP, w=XICH["w"], shore="#2c1614", vien="#18080a")
    k = bi_canh(
        "bc_kiem_lo",
        "Đoạn Kiếm Tàn Lô",
        "sao",
        960,
        640,
        10001,
        mau_lo,
        "Bí cảnh Đoạn Kiếm Tàn Lô (T100): sàn lò rèn kiếm đỏ rực giữa sông dung nham, bốn góc lò nóng và tâm cực từ ở giữa.",
        (480, 578, "ct_giap", "bc_kiem_lo"),
        0xC89C8C,
    )
    s = _san_bo_goc(k, 104, 102, 856, 572, 46)
    k.lop_nen(1.5, 0.1)
    k.a[s] = bac(k, ["#3a2322", "#472b28", "#553430", "#653e38"], 2.3, 1.5)[s]
    lat_gach(k, s, 56, 38, "#1c0e10", 0.58)
    k.manh(["#2c1b1d", "#362224"], 0.62, "n2", mask=s, dam=0.55)
    k.nut("#9e381c", 0.006, "n3", s)

    # Hai đường rãnh sắt nóng chữ thập nối về tâm cực từ (480, 340)
    tx, ty = k.px(*LO_TAM)
    ranh = s & ((np.abs(k.xx - tx) < 6) | (np.abs(k.yy - ty) < 5))
    k.a[ranh] = k.a[ranh] * 0.5 + hx("#6e2416") * 0.5
    loi_ranh = s & ((np.abs(k.xx - tx) < 2.2) | (np.abs(k.yy - ty) < 2.0))
    k.a[loi_ranh] = hx("#e87834")

    # Vòng cực từ giữa sân: nửa vàng Kim Cực, nửa cam Hỏa Cực
    e_tam = e_(k, *LO_TAM, 62, 46)
    m_tam = s & (e_tam < 1)
    k.a[m_tam] = bac(k, ["#362426", "#462e2e", "#563a36"])[m_tam]
    _vong_khac(k, *LO_TAM, 60, "#e6c070", 0.74, 0.78, 2.6)
    _vong_khac(k, *LO_TAM, 40, "#ff7a38", 0.74, 0.72, 2.0)
    _vong_khac(k, *LO_TAM, 18, "#ffd488", 0.74, 0.8, 2.0)

    # Bốn miệng lò nóng đúng tọa độ loNong
    for lx, ly, lr in LO_NONG:
        e = e_(k, lx, ly, lr, lr * 0.72) + (k.n3 - 0.5) * 0.12
        vanh = s & (e < 1.18) & (e >= 0.94)
        k.a[vanh] = hx("#2e1d1c")
        trong = s & (e < 0.94)
        c = mau_(["#ffdf7a", "#ff9634", "#d9461a", "#782012"])
        k.a[trong] = c[np.clip((e * 4.1 + k.bay4 * 0.35).astype(int), 0, 3)][trong]
        _vong_khac(k, lx, ly, lr, "#b8643c", 0.72, 0.75, 2.2)

    # Sông dung nham vây quanh, vách đá sắt đen phía bắc
    k.wm = tn.bin_open(~s, 3)
    bac_ = k.wm & (k.yy < k.px(0, 86)[1] + (k.n2 - 0.5) * 18)
    k.wm &= ~bac_
    k.ve_nuoc(6, "dung_nham")
    B = k.vach(bac_, ["#341e20", "#422628", "#523032"], ["#1e1012", "#30191c", "#482626", "#643632", "#82483e"], 30)
    bong_vach(k, B, 20, 0.42)
    k.chan = B
    k.dirt = s
    k.spots.append(dict(id="ruong", x=480, y=415, r=30))

    for f, x, y in [
        ("tripod", 340, 145),
        ("tripod", 620, 145),
        ("lava", 145, 220),
        ("lava", 815, 220),
        ("lava", 145, 480),
        ("lava", 815, 480),
        ("lava", 385, 140),
        ("lava", 575, 140),
        ("stele", 275, 142),
        ("stele", 685, 142),
        ("stele", 148, 350),
        ("stele", 812, 350),
        ("cot_rong_gay", 164, 162),
        ("cot_rong_gay", 796, 162),
        ("cot_rong_gay", 126, 540),
        ("cot_rong_gay", 834, 540),
        ("vrack", 312, 168),
        ("vrack", 648, 168),
        ("spike_den", 142, 288),
        ("spike_den", 818, 288),
        ("spike_den", 142, 412),
        ("spike_den", 818, 412),
        ("boulder_den", 260, 548),
        ("boulder_den", 700, 548),
        ("skull", 392, 252),
        ("bones", 568, 438),
        ("lamp", 434, 566),
        ("lamp", 526, 566),
    ]:
        k.dat(f, x, y, fx=x > 480, light=f == "lamp")

    for lx, ly, _ in LO_NONG:
        k.quang(lx, ly, 58, "#ff782e", 0.16)
    k.quang(*LO_TAM, 96, "#e8b464", 0.12)
    quang_den(k, 0.14)
    k.vien_toi(0.46)
    return k


# ================================================================ 2. Tinh Vụ Trầm Khoang
def bc_tinh_ngan():
    mau_khoang = dict(
        HAM,
        g=["#382c26", "#463730", "#55433a", "#665146"],
        d=["#342a28", "#423632", "#52433d"],
        s=["#4a403a", "#64564c", "#827060", "#a69078"],
        vien="#060c18",
    )
    k = bi_canh(
        "bc_tinh_ngan",
        "Tinh Vụ Trầm Khoang",
        "sao",
        960,
        640,
        10002,
        mau_khoang,
        "Bí cảnh Tinh Vụ Trầm Khoang (T100): boong tàu gỗ nẹp đồng trôi giữa sương sao lam, bốn cọc xích bám ở bốn góc khoang.",
        (480, 578, "ct_ham", "bc_tinh_ngan"),
        0xAAC4DE,
    )
    s = _san_bo_goc(k, 106, 106, 854, 570, 52)
    k.lop_nen(1.4, 0.08)

    # Mặt boong ghép ván gỗ ngang, từng tấm ván sáng tối khác nhau
    hang = (k.yy // 14).astype(int)
    cot = ((k.xx + (hang % 2) * 44) // 88).astype(int)
    sac = np.random.RandomState(10002).uniform(0.88, 1.12, (83, 47))[hang % 83, cot % 47]
    go = bac(k, ["#3a2c24", "#49372c", "#594436", "#6b5240"], 2.0, 1.4)
    k.a[s] = (go * sac[..., None])[s]
    khe_van = s & ((k.yy % 14 < 2) | (((k.xx + (hang % 2) * 44) % 88) < 2))
    k.a[khe_van] = k.a[khe_van] * 0.45 + hx("#16100e") * 0.55
    mep_van = s & (k.yy % 14 == 2)
    k.a[mep_van] = np.minimum(235, k.a[mep_van] * 1.12)

    # Dầm đồng ngang và dọc boong tàu có đinh tán sáng
    for y_dam in (190, 350, 505):
        py = k.px(0, y_dam)[1]
        d = np.abs(k.yy - py)
        m = s & (d < 6)
        k.a[m] = hx("#7a5c3a") * 0.72 + k.a[m] * 0.28
        k.a[s & (d < 2)] = hx("#b88e56")
        dinh = s & (d < 2.2) & ((k.xx.astype(int) % 24) < 3)
        k.a[dinh] = hx("#ebd298")
    for x_dam in (200, 480, 760):
        px = k.px(x_dam, 0)[0]
        d = np.abs(k.xx - px)
        m = s & (d < 5)
        k.a[m] = hx("#6e5234") * 0.65 + k.a[m] * 0.35

    # Viền lan can đồng quanh mép boong
    vien_boong = s & ~tn.bin_erode(s, 7)
    k.a[vien_boong] = hx("#7a5c3a")
    k.a[s & ~tn.bin_erode(s, 3)] = hx("#b68d58")

    # Bốn mâm cọc xích bằng đồng tại đúng tọa độ COC_XICH (300/660, 260/440)
    for cx, cy in COC_XICH:
        e = e_(k, cx, cy, 42, 31)
        m = s & (e < 1)
        k.a[m] = k.a[m] * 0.5 + hx("#2d3e4c") * 0.5
        _vong_khac(k, cx, cy, 42, "#c69c5e", 0.74, 0.8, 2.4)
        _vong_khac(k, cx, cy, 24, "#78c8e8", 0.74, 0.75, 2.0)
        _vong_khac(k, cx, cy, 10, "#e6c884", 0.74, 0.85, 2.2)

    # Sương lam phả nhẹ quanh rìa boong
    k.manh(["#264458", "#345b74"], 0.64, "n2", mask=s & ~tn.bin_erode(s, 28), dam=0.45)

    # Biển sương sao lam vây quanh thân tàu
    k.wm = ~s
    bien_may(k, SAO_HAM, ("#162230", "#24364a", "#364d66", "#4c6a88"), 64, sao=True)
    bui_sao(k, 620, ("#9ee6ff", "#dff4ff", "#ffe8a4"))
    k.dirt = s
    k.spots.append(dict(id="ruong", x=480, y=405, r=30))

    # Bốn mấu đồng đặt lệch lên phía bắc cọc 20 đơn vị để đứng đúng tâm cọc không bị vướng
    for cx, cy in COC_XICH:
        k.dat("copper", cx, cy - 20, r=6, fx=cx > 480)

    for f, x, y, r in [
        ("xac_thuyen", 162, 166, 20),
        ("xac_thuyen", 798, 166, 20),
        ("den_gio", 222, 148, 8),
        ("den_gio", 738, 148, 8),
        ("den_gio", 154, 355, 8),
        ("den_gio", 806, 355, 8),
        ("column", 390, 140, 9),
        ("column", 570, 140, 9),
        ("vbarrel", 162, 260, 5),
        ("vbarrel", 798, 260, 5),
        ("vbarrel", 168, 468, 5),
        ("vbarrel", 792, 468, 5),
        ("vbasket", 190, 272, 4),
        ("vbasket", 770, 272, 4),
        ("vchest", 190, 492, 6),
        ("vchest", 770, 492, 6),
        ("luoi", 156, 412, 9),
        ("luoi", 804, 412, 9),
        ("bones", 380, 350, 0),
        ("skull", 580, 350, 0),
        ("vlantern", 434, 566, 4),
        ("vlantern", 526, 566, 4),
    ]:
        k.dat(f, x, y, r=r, fx=x > 480, light=f == "vlantern")

    for p in k.props:
        if p["f"] == "den_gio":
            k.quang(p["x"], p["y"], 48, "#78d4ff", 0.14)
    for cx, cy in COC_XICH:
        k.quang(cx, cy, 42, "#86d0f0", 0.12)
    quang_den(k, 0.14)
    k.vien_toi(0.46)
    return k


# ================================================================ 3. Cự Tủy Hàn Cung
def bc_tuy_cung():
    mau_tuy = dict(
        COT,
        g=["#9e9a92", "#b0aca2", "#c2beb4", "#d4d0c4"],
        d=["#7e7b76", "#928f88", "#a8a49c"],
        s=["#889490", "#9eaba6", "#b6c2bc", "#d2dcd6"],
        vien="#0b141a",
    )
    k = bi_canh(
        "bc_tuy_cung",
        "Cự Tủy Hàn Cung",
        "sao",
        960,
        640,
        10003,
        mau_tuy,
        "Bí cảnh Cự Tủy Hàn Cung (T100): hang tủy xương trắng ngà ánh xanh lạnh, ba bệ đèn tủy sáng luân phiên giữ ấm.",
        (480, 578, "ct_cot", "bc_tuy_cung"),
        0xB6D2D4,
    )
    s = _san_bo_goc(k, 96, 94, 864, 574, 58)
    s = tn.bin_open(s, 3)
    k.lop_nen(1.4, 0.1)
    k.a[s] = bac(k, ["#a6a298", "#b6b2a6", "#c6c2b4", "#d6d2c4"], 2.2, 1.5)[s]
    # Vân tủy băng xanh lạnh rạn trên nền xương trắng ngà
    k.manh(["#688d92", "#7ca4a6"], 0.62, "n2", mask=s, dam=0.38)
    k.nut("#56b8b0", 0.007, "n3", s)
    k.nut("#2f5a64", 0.004, "n2", s)

    # Sống xương lớn chạy dọc giữa lòng hang từ bắc xuống nam
    px_mid = k.px(480, 0)[0]
    for y_dot in range(160, 540, 42):
        _, py = k.px(480, y_dot)
        e = np.hypot((k.xx - px_mid) / 30, (k.yy - py) / 18)
        m = s & (e < 1)
        k.a[m] = k.a[m] * 0.45 + hx("#e2ded0") * 0.55
        k.a[s & (np.abs(e - 0.92) < 0.08)] = hx("#788a88")

    # Ba bệ đèn tủy đúng tọa độ DEN_TUY
    for dx, dy in DEN_TUY:
        e = e_(k, dx, dy, 46, 33)
        m = s & (e < 1)
        k.a[m] = k.a[m] * 0.45 + hx("#68a89c") * 0.55
        _vong_khac(k, dx, dy, 44, "#9ef4cc", 0.72, 0.82, 2.4)
        _vong_khac(k, dx, dy, 22, "#dffef0", 0.72, 0.8, 2.0)

    # Vách hang xương trắng xám phủ băng lạnh bao quanh
    M = ~s
    B = k.vach(M, ["#3b4852", "#4b5a64", "#5d6e78"], ["#26323c", "#3a4c56", "#546972", "#788e94", "#a4b6b6"], 34)
    bong_vach(k, B, 24, 0.44)
    xa = np.kron(tn.edt(tn.bin_open(M, 3)[::4, ::4], 36), np.ones((4, 4)))[: k.H, : k.W]
    k.a *= (1 - np.clip((xa - 5) / 18, 0, 0.76))[..., None]
    k.chan = B
    k.dirt = s
    k.spots.append(dict(id="ruong", x=480, y=405, r=30))

    # Ba trụ đèn đặt lệch 20 đơn vị lên bắc để đứng đúng tâm vòng ấm không vướng chân
    for dx, dy in DEN_TUY:
        k.dat("den_gio", dx, dy - 20, r=6, fx=dx > 480)

    for f, x, y, r in [
        ("so_rong", 355, 148, 18),
        ("dau_kinh", 605, 152, 0),
        ("suon", 156, 220, 12),
        ("suon", 804, 220, 12),
        ("suon", 148, 355, 12),
        ("suon", 812, 355, 12),
        ("suon", 168, 496, 12),
        ("suon", 792, 496, 12),
        ("suon_cat", 242, 152, 11),
        ("suon_cat", 718, 152, 11),
        ("cot_bang", 196, 178, 9),
        ("cot_bang", 764, 178, 9),
        ("cot_bang", 196, 530, 9),
        ("cot_bang", 764, 530, 9),
        ("icicle", 146, 286, 8),
        ("icicle", 814, 286, 8),
        ("icicle", 146, 428, 8),
        ("icicle", 814, 428, 8),
        ("icicle", 348, 540, 8),
        ("icicle", 612, 540, 8),
        ("bones", 340, 310, 0),
        ("skull", 620, 310, 0),
        ("skull", 412, 470, 0),
        ("bones", 548, 470, 0),
        ("lamp", 434, 566, 7),
        ("lamp", 526, 566, 7),
    ]:
        k.dat(f, x, y, r=r, fx=x > 480)

    # xương trắng mà gặp đèn quanh người, đèn vòng trận là cháy trắng: hạ nền xuống, giữ ánh khu sáng
    k.a = k.a * 0.7
    for dx, dy in DEN_TUY:
        k.quang(dx, dy, 74, "#8ff2cc", 0.15)
    quang_den(k, 0.13)
    k.vien_toi(0.45)
    return k


# ================================================================ 4. Đoạn Môn Kiếp Cảnh
def bc_kiep_dai():
    mau_dai = dict(
        MON,
        g=["#1c1828", "#231f34", "#2c2742", "#373054"],
        d=["#221d32", "#2c2640", "#383052"],
        s=["#262238", "#342e4c", "#463e66", "#5c5284"],
        vien="#050410",
    )
    k = bi_canh(
        "bc_kiep_dai",
        "Đoạn Môn Kiếp Cảnh",
        "sao",
        960,
        640,
        10004,
        mau_dai,
        "Bí cảnh Đoạn Môn Kiếp Cảnh (T100): sân đá đen lơ lửng dưới cổng trời vỡ đôi giữa bão sét tím, ba trụ thu lôi xóa dư ảnh.",
        (480, 578, "ct_mon", "bc_kiep_dai"),
        0xB2A2E6,
    )
    s = _san_bo_goc(k, 100, 102, 860, 572, 56)
    k.lop_nen(1.5, 0.09)
    k.a[s] = bac(k, ["#1c1928", "#231f34", "#2c2742", "#363050"], 2.2, 1.5)[s]
    lat_gach(k, s, 58, 40, "#0d0a16", 0.62)
    k.nut("#9e78ec", 0.0055, "n3", s)

    # Trận đồ Thiên Kiếp khắc giữa sân đá đen (480, 330)
    cx, cy = k.px(480, 330)
    d = np.hypot(k.xx - cx, (k.yy - cy) / 0.72)
    th = np.arctan2((k.yy - cy) / 0.72, k.xx - cx)
    _vong_khac(k, 480, 330, 155, "#8f6ee0", 0.72, 0.6, 2.2)
    _vong_khac(k, 480, 330, 112, "#c8a8ff", 0.72, 0.68, 2.0)
    _vong_khac(k, 480, 330, 54, "#e0ccff", 0.72, 0.72, 1.8)
    tia = s & (d > 54 * UNIT) & (d < 155 * UNIT) & (np.abs(((th * 4 / math.pi) % 2) - 1) < 0.06)
    k.a[tia] = k.a[tia] * 0.45 + hx("#b490ff") * 0.55

    # Viền bậc đá sáng quanh sân
    k.a[s & ~tn.bin_erode(s, 6)] = hx("#4a426a")
    k.a[s & ~tn.bin_erode(s, 2)] = hx("#8e7ec0")

    # Ba vòng phù trụ thu lôi đúng tọa độ TRU_LOI
    for tx, ty in TRU_LOI:
        e = e_(k, tx, ty, 36, 26)
        m = s & (e < 1)
        k.a[m] = k.a[m] * 0.5 + hx("#342458") * 0.5
        _vong_khac(k, tx, ty, 34, "#c8a4ff", 0.72, 0.82, 2.2)
        _vong_khac(k, tx, ty, 16, "#f0e2ff", 0.72, 0.8, 1.8)

    # Bầu trời sét tím và sao vây quanh sân đá đen
    k.wm = ~s
    bien_may(k, SAO_MON, ("#140e28", "#241a46", "#3a2a6c", "#584496"), 70, sao=True, chop="#b892ff")
    bui_sao(k, 720, ("#d4b4ff", "#ffe8a4", "#a8dcff"))
    k.dirt = s
    k.spots.append(dict(id="ruong", x=480, y=395, r=30))

    # Cổng trời vỡ đôi ở rìa bắc (không va chạm) và ba trụ thu lôi lệch 20 đơn vị lên bắc
    k.dat("cong_ngoc", 480, 126, r=0)
    k.dat("khe_troi", 480, 144, r=0)
    for tx, ty in TRU_LOI:
        k.dat("tru_loi", tx, ty - 20, r=6, fx=tx > 480)

    for f, x, y, r in [
        ("cot_trang_gay", 365, 134, 9),
        ("cot_trang_gay", 595, 134, 9),
        ("cot_trang_gay", 152, 200, 9),
        ("cot_trang_gay", 808, 200, 9),
        ("cot_ngoc_gay", 152, 465, 10),
        ("cot_ngoc_gay", 808, 465, 10),
        ("stele", 412, 152, 8),
        ("stele", 548, 152, 8),
        ("ruins", 168, 152, 12),
        ("ruins", 792, 152, 12),
        ("spike_den", 144, 330, 8),
        ("spike_den", 816, 330, 8),
        ("spike_den", 280, 138, 8),
        ("spike_den", 680, 138, 8),
        ("spike_den", 285, 545, 8),
        ("spike_den", 675, 545, 8),
        ("manh_ngoc_nho", 188, 535, 5),
        ("manh_ngoc_nho", 772, 535, 5),
        ("skull", 345, 360, 0),
        ("bones", 615, 360, 0),
        ("lamp", 434, 566, 7),
        ("lamp", 526, 566, 7),
    ]:
        k.dat(f, x, y, r=r, fx=x > 480, light=f == "lamp")

    k.quang(480, 144, 96, "#b88cff", 0.18)
    for tx, ty in TRU_LOI:
        k.quang(tx, ty, 46, "#c49cff", 0.14)
    quang_den(k, 0.14)
    k.vien_toi(0.48)
    return k


KHU = {f.__name__: f for f in (bc_kiem_lo, bc_tinh_ngan, bc_tuy_cung, bc_kiep_dai)}
